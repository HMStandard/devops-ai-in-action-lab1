"""The living lab guide: serves the guide and tells it what the lab is doing.

It only reads the lab. The one thing it runs is scripts/check.sh, with a step
number from 1 to 6. It listens on localhost; Codespaces keeps the port private.
"""

import json
import os
import subprocess
import threading
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/story.css": ("story.css", "text/css; charset=utf-8"),
    "/story.js": ("story.js", "text/javascript; charset=utf-8"),
    "/map.html": ("map.html", "text/html; charset=utf-8"),
    "/map.js": ("map.js", "text/javascript; charset=utf-8"),
    "/chapters.js": ("chapters.js", "text/javascript; charset=utf-8"),
}
PORTS = {"website": (8000, "/"), "ehr": (8090, "/docs"), "argo": (8080, "/applications/argocd/appointment-api"),
         "grafana": (3000, "/d/appointment-api"), "prometheus": (9090, "/alerts")}
P95 = "histogram_quantile(0.95, sum(rate(booking_duration_seconds_bucket[2m])) by (le))"

pool = ThreadPoolExecutor(8)
check_lock = threading.Lock()
state_lock = threading.Lock()
cache = {"at": 0.0, "lab": {}}


def kubectl(*args):
    out = subprocess.run(["kubectl", "--request-timeout=3s", *args, "-o", "json"],
                         capture_output=True, text=True, timeout=6)
    return json.loads(out.stdout) if out.returncode == 0 else None


def http_ok(url):
    try:
        with urllib.request.urlopen(url, timeout=2) as res:
            return res.status == 200
    except OSError:
        return False


def prom(query):
    url = "http://localhost:9090/api/v1/query?" + urllib.parse.urlencode({"query": query})
    try:
        with urllib.request.urlopen(url, timeout=2) as res:
            rows = json.load(res)["data"]["result"]
        value = float(rows[0]["value"][1]) if rows else None
        return None if value is None or value != value else value  # drop NaN
    except (OSError, ValueError, KeyError):
        return None


def aws(service, call, pick, **kwargs):
    try:
        import boto3
        from botocore.config import Config
        client = boto3.client(service, region_name="us-east-1", endpoint_url="http://localhost:4566",
                              aws_access_key_id="test", aws_secret_access_key="test",
                              config=Config(connect_timeout=1, read_timeout=2, retries={"total_max_attempts": 1}))
        return pick(getattr(client, call)(**kwargs))
    except Exception:  # not created yet, or the sandbox is still starting
        return None


def image_built():
    out = subprocess.run(["docker", "image", "inspect", "appointment-api:v1.0.0"], capture_output=True, timeout=5)
    return out.returncode == 0


def setup_progress():
    log = Path("/tmp/lab-up.log")
    text = log.read_text(errors="replace") if log.exists() else ""
    steps = [line for line in text.splitlines() if line.startswith("===")]
    return {
        "ready": Path("/dev/shm/lab-ready").exists(),
        "failed": Path("/dev/shm/lab-failed").exists(),
        "progress": steps[-1].strip("= ") if steps else "",
    }


def collect():
    queue = "http://localhost:4566/123456789012/appointment-reminders"
    jobs = {
        "s3": lambda: aws("s3", "list_buckets",
                          lambda r: any("rgh-patient-documents" in b["Name"] for b in r["Buckets"])),
        "queue": lambda: aws("sqs", "get_queue_attributes",
                             lambda r: int(r["Attributes"]["ApproximateNumberOfMessages"]),
                             QueueUrl=queue, AttributeNames=["ApproximateNumberOfMessages"]),
        "ecr": lambda: aws("ecr", "describe_repositories", lambda r: len(r["repositories"]) > 0),
        "image": image_built,
        "deploy": lambda: kubectl("-n", "hospital", "get", "deployment", "appointment-api"),
        "policy": lambda: kubectl("-n", "hospital", "get", "networkpolicy", "appointment-api"),
        "app": lambda: kubectl("-n", "argocd", "get", "application", "appointment-api"),
        "argo": lambda: http_ok("http://localhost:8080/healthz"),
        "ehr": lambda: http_ok("http://localhost:8090/health"),
        "grafana": lambda: http_ok("http://localhost:3000/api/health"),
        "p95": lambda: prom(P95),
        "booked": lambda: prom("sum(appointments_booked_total)"),
        "alert": lambda: prom('count(ALERTS{alertname="SlowBookings",alertstate="firing"})'),
    }
    futures = {name: pool.submit(job) for name, job in jobs.items()}
    raw = {}
    for name, future in futures.items():
        try:
            raw[name] = future.result(timeout=8)
        except Exception:
            raw[name] = None

    deploy, app, policy = raw["deploy"], raw["app"] or {}, raw["policy"] or {}
    status = app.get("status", {})
    return {
        "s3": bool(raw["s3"]), "sqs": raw["queue"] is not None, "reminders": raw["queue"] or 0,
        "ecr": bool(raw["ecr"]), "image": bool(raw["image"]),
        "argo": bool(raw["argo"]), "connected": bool(app),
        "sync": status.get("sync", {}).get("status", ""),
        "health": status.get("health", {}).get("status", ""),
        "desks": (deploy or {}).get("status", {}).get("readyReplicas", 0) or 0,
        "wanted": (deploy or {}).get("spec", {}).get("replicas", 0),
        "exitLocked": "Egress" in policy.get("spec", {}).get("policyTypes", []),
        "ehr": bool(raw["ehr"]), "grafana": bool(raw["grafana"]), "p95": raw["p95"],
        "booked": int(raw["booked"] or 0), "alert": bool(raw["alert"]),
    }


def refresh():
    try:
        cache["lab"] = collect()
        cache["at"] = time.time()
    finally:
        state_lock.release()


def get_state():
    """Answer at once with the last known state, and look again in the background."""
    if time.time() - cache["at"] > 2 and state_lock.acquire(blocking=False):
        threading.Thread(target=refresh, daemon=True).start()
    return {**cache["lab"], **setup_progress()}


def links():
    name = os.getenv("CODESPACE_NAME")
    domain = os.getenv("GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN", "app.github.dev")
    base = (lambda port: f"https://{name}-{port}.{domain}") if name else (lambda port: f"http://localhost:{port}")
    return {key: base(port) + path for key, (port, path) in PORTS.items()}


def run_check(step):
    if not check_lock.acquire(blocking=False):
        return {"error": "A check is already running. Give it a moment."}
    try:
        out = subprocess.run(["bash", "scripts/check.sh", str(step)], cwd=ROOT,
                             capture_output=True, text=True, timeout=180)
        results = []
        for line in out.stdout.splitlines():
            line = line.strip()
            if line.startswith(("PASS", "FAIL")):
                results.append({"ok": line.startswith("PASS"), "text": line[4:].strip(), "hint": ""})
            elif line.startswith("Hint:") and results:
                results[-1]["hint"] = line[5:].strip()
        return {"passed": out.returncode == 0, "results": results}
    except subprocess.TimeoutExpired:
        return {"error": "The check took too long. Try again, or run it in the terminal."}
    finally:
        check_lock.release()


class Handler(BaseHTTPRequestHandler):
    def send(self, code, body, kind="application/json"):
        data = body if isinstance(body, bytes) else json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        try:
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError):
            pass  # the student closed or reloaded the page

    def do_GET(self):
        path = urllib.parse.urlparse(self.path).path
        if path in FILES:
            name, kind = FILES[path]
            self.send(200, (HERE / name).read_bytes(), kind)
        elif path == "/api/state":
            self.send(200, get_state())
        elif path == "/api/links":
            self.send(200, links())
        else:
            self.send(404, {"error": "not found"})

    def do_POST(self):
        # Other websites cannot add this header, so they cannot start checks
        if self.headers.get("X-Lab-Guide") != "1":
            return self.send(403, {"error": "forbidden"})
        step = self.path.removeprefix("/api/check/")
        if step not in {"1", "2", "3", "4", "5", "6"}:
            return self.send(404, {"error": "not found"})
        self.send(200, run_check(int(step)))

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 7000), Handler).serve_forever()
