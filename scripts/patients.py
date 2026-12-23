"""Plays the patients. Usage: patients.py once | patients.py traffic [seconds]

Each patient books a free time and then cancels it, so times never run out.
"""

import json
import random
import sys
import time
import urllib.request

SITE = "http://localhost:8000/api/"


def call(method, path, body=None):
    request = urllib.request.Request(SITE + path, method=method, headers={"Content-Type": "application/json"},
                                     data=json.dumps(body).encode() if body else None)
    with urllib.request.urlopen(request, timeout=15) as res:
        text = res.read()
    return json.loads(text) if text else None


def visit(slots, people):
    booked = call("POST", "appointments", {"patient_id": random.choice(people)["id"], "slot_id": random.choice(slots)["id"]})
    call("DELETE", "appointments/" + booked["id"])
    return booked


def traffic(seconds):
    print(f"Patients are booking for {seconds} seconds...", flush=True)
    good = bad = 0
    slots = people = None
    end = time.time() + seconds
    while time.time() < end:
        try:
            if not slots or good % 50 == 0:
                slots, people = call("GET", "slots"), call("GET", "patients")
            visit(slots, people)
            good += 1
        except OSError:  # includes refused, slow and failed requests
            bad += 1
            slots = None
        time.sleep(0.2)
    print(f"Booked: {good}   Failed: {bad}")
    return good > 0


if __name__ == "__main__":
    if sys.argv[1:2] == ["traffic"]:
        sys.exit(not traffic(int(sys.argv[2]) if len(sys.argv) > 2 else 60))
    booking = visit(call("GET", "slots"), call("GET", "patients"))
    print(json.dumps(booking))
    sys.exit(booking["reminder"] != "queued")
