# Add to the end of app/test_main.py
def test_rejects_a_time_in_the_past():
    res = client.post("/api/appointments", json={"patient_id": "patient-1", "slot_id": "slot-yesterday"})  # noqa: F821
    assert res.status_code == 400
