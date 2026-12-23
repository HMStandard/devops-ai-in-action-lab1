"""Practice patient records system (EHR) with a FHIR R4 style API.

It stands in for hospital systems such as Oracle Health (Cerner) or Epic. It is
NOT connected to them and covers only a small part of the FHIR standard.
Every patient in here is invented.
"""

import os
import threading
import uuid
from datetime import datetime, timedelta, timezone

from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

TOKEN = os.getenv("EHR_TOKEN", "practice-token")
NOTE = "Practice system with invented patients. Not connected to any real hospital or vendor."
app = FastAPI(title="Practice EHR - FHIR R4 style API", description=NOTE, version="1.0.0")


bearer = HTTPBearer(auto_error=False, description="The practice token is: practice-token")


def signed_in(login: HTTPAuthorizationCredentials | None = Depends(bearer)):
    if login is None or login.credentials != TOKEN:
        raise HTTPException(401, "Missing or wrong access token")


PATIENTS = {
    f"patient-{n}": {
        "resourceType": "Patient", "id": f"patient-{n}", "gender": gender, "birthDate": born,
        "name": [{"family": family, "given": [given]}],
    }
    for n, (given, family, gender, born) in enumerate([
        ("Aisha", "Sample", "female", "1988-04-12"), ("Daniel", "Example", "male", "1975-11-02"),
        ("Mei", "Testwell", "female", "2016-06-30"), ("Carlos", "Demo", "male", "1959-01-21"),
        ("Fatima", "Practice", "female", "1994-09-08"), ("John", "Placeholder", "male", "2001-02-17"),
    ], start=1)
}
DOCTORS = {
    "cardiology": ("Dr. Heartwell", "Cardiology"),
    "pediatrics": ("Dr. Littleton", "Pediatrics"),
    "orthopedics": ("Dr. Bonner", "Orthopedics"),
}
HOURS = (9, 10, 11, 13, 14, 15, 16)
appointments: dict[str, dict] = {}
lock = threading.Lock()


def bundle(items):
    return {"resourceType": "Bundle", "type": "searchset", "total": len(items),
            "entry": [{"resource": item} for item in items]}


def slot(slot_id: str):
    """Slots are worked out from their id, for example cardiology-2027010509."""
    try:
        clinic, stamp = slot_id.rsplit("-", 1)
        start = datetime.strptime(stamp, "%Y%m%d%H").replace(tzinfo=timezone.utc)
    except ValueError:
        return None
    if stamp != f"{start:%Y%m%d%H}":  # one slot, one id
        return None
    if clinic not in DOCTORS or start.hour not in HOURS or start.weekday() > 4:
        return None
    busy = any(a["status"] == "booked" and a["slot"][0]["reference"] == f"Slot/{slot_id}"
               for a in appointments.values())
    doctor, specialty = DOCTORS[clinic]
    return {
        "resourceType": "Slot", "id": slot_id, "status": "busy" if busy else "free",
        "schedule": {"reference": f"Schedule/{clinic}", "display": doctor},
        "specialty": [{"text": specialty}],
        "start": start.isoformat(), "end": (start + timedelta(minutes=30)).isoformat(),
    }


@app.get("/health", tags=["system"])
def health():
    return {"status": "healthy", "note": NOTE}


@app.get("/Patient", dependencies=[Depends(signed_in)], tags=["FHIR"])
def search_patients(name: str = ""):
    wanted = name.lower()
    return bundle([p for p in PATIENTS.values()
                   if wanted in f"{p['name'][0]['given'][0]} {p['name'][0]['family']}".lower()])


@app.get("/Patient/{patient_id}", dependencies=[Depends(signed_in)], tags=["FHIR"])
def read_patient(patient_id: str):
    if patient_id not in PATIENTS:
        raise HTTPException(404, "Patient not found")
    return PATIENTS[patient_id]


@app.get("/Slot", dependencies=[Depends(signed_in)], tags=["FHIR"])
def search_slots(status: str = "free"):
    today = datetime.now(timezone.utc)
    with lock:
        found = [slot(f"{clinic}-{(today + timedelta(days=day)):%Y%m%d}{hour:02}")
                 for day in range(1, 8) for hour in HOURS for clinic in DOCTORS]
    return bundle([s for s in found if s and s["status"] == status])


@app.get("/Slot/{slot_id}", dependencies=[Depends(signed_in)], tags=["FHIR"])
def read_slot(slot_id: str):
    with lock:
        found = slot(slot_id)
    if not found:
        raise HTTPException(404, "Slot not found")
    return found


@app.get("/Appointment", dependencies=[Depends(signed_in)], tags=["FHIR"])
def search_appointments(status: str = "booked"):
    with lock:
        return bundle([a for a in appointments.values() if a["status"] == status])


@app.post("/Appointment", status_code=201, dependencies=[Depends(signed_in)], tags=["FHIR"])
def create_appointment(body: dict):
    try:
        slot_id = body["slot"][0]["reference"].removeprefix("Slot/")
        patient_id = body["participant"][0]["actor"]["reference"].removeprefix("Patient/")
    except (KeyError, IndexError, TypeError, AttributeError) as exc:
        raise HTTPException(400, "An appointment needs a slot and a patient") from exc
    if patient_id not in PATIENTS:
        raise HTTPException(404, "Patient not found")
    with lock:  # two people must never get the same slot
        wanted = slot(slot_id)
        if not wanted:
            raise HTTPException(404, "Slot not found")
        if wanted["status"] == "busy":
            raise HTTPException(409, "This slot is already taken")
        made = {
            "resourceType": "Appointment", "id": str(uuid.uuid4()), "status": "booked",
            "slot": [{"reference": f"Slot/{slot_id}"}], "start": wanted["start"], "end": wanted["end"],
            "description": f"{wanted['specialty'][0]['text']} with {wanted['schedule']['display']}",
            "participant": [{"actor": {"reference": f"Patient/{patient_id}"}, "status": "accepted"}],
        }
        appointments[made["id"]] = made
    return made


@app.delete("/Appointment/{appointment_id}", status_code=204, dependencies=[Depends(signed_in)], tags=["FHIR"])
def delete_appointment(appointment_id: str):
    with lock:
        if appointments.pop(appointment_id, None) is None:
            raise HTTPException(404, "Appointment not found")
