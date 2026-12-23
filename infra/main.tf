resource "random_id" "suffix" {
  byte_length = 4
}

# 1. Private, encrypted, versioned S3 bucket for patient documents
resource "aws_s3_bucket" "documents" {
  bucket        = "rgh-patient-documents-${random_id.suffix.hex}"
  force_destroy = true
}

resource "aws_s3_bucket_versioning" "documents" {
  bucket = aws_s3_bucket.documents.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "documents" {
  bucket = aws_s3_bucket.documents.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "documents" {
  bucket                  = aws_s3_bucket.documents.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# Clean up what nobody needs, so storage costs do not creep up
resource "aws_s3_bucket_lifecycle_configuration" "documents" {
  bucket = aws_s3_bucket.documents.id
  rule {
    id     = "clean-up"
    status = "Enabled"
    filter {}
    noncurrent_version_expiration {
      noncurrent_days = 30
    }
    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }
}

# 2. Encrypted SQS queue for appointment reminders
resource "aws_sqs_queue" "reminders" {
  name                    = "appointment-reminders"
  sqs_managed_sse_enabled = true
}

# 3. Container registry with fixed tags and scan-on-push
resource "aws_ecr_repository" "app" {
  name                 = "appointment-api"
  image_tag_mutability = "IMMUTABLE"
  force_delete         = true
  image_scanning_configuration {
    scan_on_push = true
  }
}
