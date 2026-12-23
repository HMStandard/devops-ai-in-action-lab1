"""A tiny stand-in for the patient records system, so tests need no network."""

from datetime import datetime, timedelta, timezone

import pytest
from fastapi import HTTPException

import main

NOW = datetime.now(timezone.utc)


def make_slot(slot_id, start):
    return {"id": slot_id, "start": start.isoformat(), "schedule": {"display": "Dr. Heartwell"},
            "specialty": [{"text": "Cardiology"}]}


SLOTS = {
    "slot-tomorrow": make_slot("slot-tomorrow", NOW + timedelta(days=1)),
    "slot-yesterday": make_slot("slot-yesterday", NOW - timedelta(days=1)),
    "slot-taken": make_slot("slot-taken", NOW + timedelta(days=2)),
}


@pytest.fixture(autouse=True)
def fake_ehr(monkeypatch):
    def answer(method, path, **kwargs):
        if method == "GET" and path.startswith("/Slot/"):
            slot_id = path.removeprefix("/Slot/")
            if slot_id not in SLOTS:
                raise HTTPException(404, "Slot not found")
            return SLOTS[slot_id]
        if method == "POST" and path == "/Appointment":
            slot_id = kwargs["json"]["slot"][0]["reference"].removeprefix("Slot/")
            if slot_id == "slot-taken":
                raise HTTPException(409, "This slot is already taken")
            return {"id": "appointment-1", "start": SLOTS[slot_id]["start"], "description": "Cardiology with Dr. Heartwell"}
        raise AssertionError(f"Unexpected request: {method} {path}")

    monkeypatch.setattr(main, "ehr", answer)
