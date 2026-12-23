from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200


def test_book_a_free_slot():
    res = client.post("/api/appointments", json={"patient_id": "patient-1", "slot_id": "slot-tomorrow"})
    assert res.status_code == 201


def test_no_double_booking():
    res = client.post("/api/appointments", json={"patient_id": "patient-1", "slot_id": "slot-taken"})
    assert res.status_code == 409


# AI Checkpoint 1: add your test for "slot-yesterday" below.
