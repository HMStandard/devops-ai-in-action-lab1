# Add to the end of app/test_main.py (put the import at the top of the file).
import pytest


@pytest.mark.parametrize("quantity", [0, -1, -100])
def test_rejects_bad_quantity(quantity):
    res = client.post("/orders", json={"item": "gpu-node", "quantity": quantity})  # noqa: F821
    assert res.status_code == 400
