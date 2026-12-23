# Replace the "orders" queue in infra/main.tf with these two resources.
resource "aws_sqs_queue" "orders_dlq" {
  name                      = "cloud-orders-dlq"
  sqs_managed_sse_enabled   = true
  message_retention_seconds = 1209600 # 14 days
}

resource "aws_sqs_queue" "orders" {
  name                    = "cloud-orders-queue"
  sqs_managed_sse_enabled = true
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.orders_dlq.arn
    maxReceiveCount     = 5
  })
}
