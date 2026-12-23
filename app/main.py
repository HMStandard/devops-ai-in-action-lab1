"""CloudOrder: accepts orders, puts them on an SQS queue, exposes metrics."""

import json
import os
import time
import uuid
from functools import lru_cache

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import FastAPI, HTTPException
from prometheus_client import Counter, Histogram, make_asgi_app
from pydantic import BaseModel

VERSION = os.getenv("APP_VERSION", "dev")

# A fixed catalogue keeps the "item" metric label to a few known values.
# Labels taken straight from user input can overload Prometheus.
CATALOGUE = {"gpu-node", "k8s-cluster", "db-server"}

app = FastAPI(title="CloudOrder Service", version=VERSION)

ORDERS_CREATED = Counter("orders_created_total", "Orders accepted", ["item"])
# Prometheus estimates percentiles from these ranges, so keep them narrow
# around the times we care about.
ORDER_LATENCY = Histogram(
    "order_processing_seconds",
    "Time taken to create an order",
    buckets=(0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 0.75, 1, 1.1, 1.25, 1.5, 2, 3, 5),
)
app.mount("/metrics", make_asgi_app())


class OrderRequest(BaseModel):
    item: str
    quantity: int


@lru_cache
def sqs_client():
    return boto3.client(
        "sqs",
        region_name=os.getenv("AWS_DEFAULT_REGION", "us-east-1"),
        endpoint_url=os.getenv("AWS_ENDPOINT_URL"),
        config=Config(connect_timeout=2, read_timeout=2, retries={"total_max_attempts": 2}),
    )


@app.get("/health")
def health():
    return {"status": "healthy", "version": VERSION}


@app.post("/orders", status_code=201)
def create_order(order: OrderRequest):
    if order.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be positive")
    if order.item not in CATALOGUE:
        raise HTTPException(status_code=404, detail=f"Unknown item. Try: {sorted(CATALOGUE)}")

    with ORDER_LATENCY.time():
        # Used in Step 6 to simulate a slow release. Normally 0.
        time.sleep(float(os.getenv("SIMULATED_DELAY_SECONDS", "0")))

        result = {"order_id": str(uuid.uuid4()), "item": order.item, "quantity": order.quantity}
        queue_url = os.getenv("SQS_QUEUE_URL")
        if queue_url:
            try:
                sqs_client().send_message(QueueUrl=queue_url, MessageBody=json.dumps(result))
            except (BotoCoreError, ClientError) as exc:
                raise HTTPException(status_code=503, detail="Order queue unavailable") from exc

    ORDERS_CREATED.labels(item=order.item).inc()
    return {**result, "status": "queued" if queue_url else "accepted"}
