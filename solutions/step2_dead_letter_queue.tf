# Replace the "reminders" queue in infra/main.tf with these two resources.
resource "aws_sqs_queue" "reminders_failed" {
  name                      = "appointment-reminders-failed"
  sqs_managed_sse_enabled   = true
  message_retention_seconds = 1209600 # 14 days
}

resource "aws_sqs_queue" "reminders" {
  name                    = "appointment-reminders"
  sqs_managed_sse_enabled = true
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.reminders_failed.arn
    maxReceiveCount     = 5
  })
}
