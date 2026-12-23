"""Online appointment booking for BH.

Patients and time slots live in the hospital's records system (the EHR). This
service checks each request, books the slot there and queues a reminder.
"""

import json
import logging
import os
import time
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path

import boto3
import httpx
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from prometheus_client import Counter, Histogram, make_asgi_app
from pydantic import BaseModel, Field

VERSION = os.getenv("APP_VERSION", "dev")
log = logging.getLogger("uvicorn.error")
app = FastAPI(title="Appointment Booking", version=VERSION)

BOOKED = Counter("appointments_booked_total", "Appointments booked", ["department"])
# Prometheus estimates percentiles from these ranges, so keep them narrow
# around the times we care about.
BOOKING_TIME = Histogram(
    "booking_duration_seconds",
    "Time taken to book an appointment",
    buckets=(0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 0.75, 1, 1.1, 1.25, 1.5, 2, 3, 5),
)
app.mount("/metrics", make_asgi_app())


class BookingRequest(BaseModel):
    patient_id: str = Field(pattern=r"^[a-z0-9-]{1,40}$")
    slot_id: str = Field(pattern=r"^[a-z0-9-]{1,40}$")


@lru_cache
def ehr_client():
    return httpx.Client(
        base_url=os.getenv("EHR_URL", "http://localhost:8090"),
        headers={"Authorization": f"Bearer {os.getenv('EHR_TOKEN', '')}"},
        timeout=5,
    )


def ehr(method: str, path: str, **kwargs):
    """Ask the records system. Pass on its clear refusals, hide everything else."""
    try:
        res = ehr_client().request(method, path, **kwargs)
    except httpx.HTTPError as exc:
        raise HTTPException(502, "The patient records system is not answering") from exc
    if res.status_code in (404, 409):
        raise HTTPException(res.status_code, res.json()["detail"])
    if res.is_error:
        raise HTTPException(502, "The patient records system refused the request")
    return res.json() if res.content else None


def resources(answer):
    return [entry["resource"] for entry in answer["entry"]]


@lru_cache
def sqs_client():
    return boto3.client(
        "sqs",
        region_name=os.getenv("AWS_DEFAULT_REGION", "us-east-1"),
        endpoint_url=os.getenv("AWS_ENDPOINT_URL"),
        config=Config(connect_timeout=2, read_timeout=2, retries={"total_max_attempts": 2}),
    )


def queue_reminder(appointment):
    queue_url = os.getenv("REMINDER_QUEUE_URL")
    if not queue_url:
        return "off"
    # Privacy: send only the ids, never a name or a medical detail
    message = {"appointment_id": appointment["id"], "start": appointment["start"]}
    try:
        sqs_client().send_message(QueueUrl=queue_url, MessageBody=json.dumps(message))
        return "queued"
    except (BotoCoreError, ClientError):
        log.exception("Reminder not queued for appointment %s", appointment["id"])
        return "failed"  # the booking itself is safe in the EHR


@app.get("/", include_in_schema=False)
def website():
    return FileResponse(Path(__file__).with_name("website.html"))


@app.get("/health")
def health():
    return {"status": "healthy", "version": VERSION}


@app.get("/api/patients")
def patients(name: str = ""):
    return [{"id": p["id"], "name": f"{p['name'][0]['given'][0]} {p['name'][0]['family']}", "born": p["birthDate"]}
            for p in resources(ehr("GET", "/Patient", params={"name": name}))]


@app.get("/api/slots")
def free_slots():
    return [{"id": s["id"], "start": s["start"], "doctor": s["schedule"]["display"], "department": s["specialty"][0]["text"]}
            for s in resources(ehr("GET", "/Slot", params={"status": "free"}))]


@app.get("/api/appointments")
def booked_appointments():
    return [{"id": a["id"], "start": a["start"], "description": a["description"],
             "patient_id": a["participant"][0]["actor"]["reference"].removeprefix("Patient/")}
            for a in resources(ehr("GET", "/Appointment"))]


@app.post("/api/appointments", status_code=201)
def book(request: BookingRequest):
    with BOOKING_TIME.time():
        slot = ehr("GET", f"/Slot/{request.slot_id}")

        # The records system accepts any date, so this rule is our job
        if datetime.fromisoformat(slot["start"]) <= datetime.now(timezone.utc):
            raise HTTPException(status_code=400, detail="This time has already passed")

        # Used in Step 6: a new insurance check that turns out to be slow. Normally 0.
        time.sleep(float(os.getenv("INSURANCE_CHECK_SECONDS", "0")))

        appointment = ehr("POST", "/Appointment", json={
            "resourceType": "Appointment",
            "status": "booked",
            "slot": [{"reference": f"Slot/{request.slot_id}"}],
            "participant": [{"actor": {"reference": f"Patient/{request.patient_id}"}, "status": "accepted"}],
        })
        reminder = queue_reminder(appointment)

    BOOKED.labels(department=slot["specialty"][0]["text"]).inc()
    return {"id": appointment["id"], "start": appointment["start"],
            "description": appointment["description"], "reminder": reminder}


@app.delete("/api/appointments/{appointment_id}", status_code=204)
def cancel(appointment_id: str):
    ehr("DELETE", f"/Appointment/{appointment_id}")
