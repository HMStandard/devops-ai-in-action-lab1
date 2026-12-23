terraform {
  required_version = ">= 1.6.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }
}

variable "use_sandbox" {
  type        = bool
  default     = true
  description = "true = free AWS sandbox in this Codespace. false = a real AWS account (costs money)."
}

locals {
  sandbox_url = var.use_sandbox ? "http://localhost:4566" : null
}

provider "aws" {
  region                      = "us-east-1"
  access_key                  = var.use_sandbox ? "test" : null
  secret_key                  = var.use_sandbox ? "test" : null
  skip_credentials_validation = var.use_sandbox
  skip_metadata_api_check     = var.use_sandbox
  skip_requesting_account_id  = var.use_sandbox
  s3_use_path_style           = var.use_sandbox

  endpoints {
    s3  = local.sandbox_url
    sqs = local.sandbox_url
    ecr = local.sandbox_url
    iam = local.sandbox_url
    sts = local.sandbox_url
  }
}
