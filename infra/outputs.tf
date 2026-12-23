output "ecr_repository_url" {
  value = aws_ecr_repository.app.repository_url
}

output "sqs_queue_url" {
  value = aws_sqs_queue.reminders.url
}

output "s3_bucket_name" {
  value = aws_s3_bucket.documents.id
}
