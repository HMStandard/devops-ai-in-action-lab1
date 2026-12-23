from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"


def test_create_order():
    res = client.post("/orders", json={"item": "gpu-node", "quantity": 2})
    assert res.status_code == 201
    assert res.json()["item"] == "gpu-node"


def test_metrics_count_orders():
    client.post("/orders", json={"item": "db-server", "quantity": 1})
    assert 'orders_created_total{item="db-server"}' in client.get("/metrics/").text


# AI Checkpoint 1: add your test for zero and negative quantities below.
