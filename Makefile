.DEFAULT_GOAL := help
.PHONY: help up wait urls check scan-code scan-image gitops release traffic reset

help: ## Show these commands
	@grep -E '^[a-z-]+:.*## ' Makefile | awk -F':.*## ' '{printf "make %-12s %s\n", $$1, $$2}'
up: ## Start or repair the lab
	@bash scripts/lab-up.sh
wait: ## Wait until the lab is ready
	@bash scripts/wait.sh
urls: ## Show web addresses and passwords
	@bash scripts/urls.sh
check: ## Check your work: make check STEP=1
	@bash scripts/check.sh $(STEP)
scan-code: ## Scan Terraform, Dockerfile and Kubernetes files
	@bash scripts/scan-code.sh
scan-image: ## Scan the container image: make scan-image TAG=v1.0.0
	@bash scripts/scan-image.sh appointment-api:$(or $(TAG),v1.0.0)
gitops: ## Connect Argo CD to your repository
	@bash scripts/gitops.sh
release: ## Build a new version: make release VERSION=1.1.0
	@bash scripts/release.sh $(VERSION)
traffic: ## Send patients: make traffic SECS=60
	@python3 scripts/patients.py traffic $(or $(SECS),60)
reset: ## Delete the cluster and sandbox, then rebuild them
	-@kind delete cluster --name devops-lab
	-@docker rm -f aws-sandbox
	@rm -rf infra/terraform.tfstate infra/terraform.tfstate.backup
	@bash scripts/lab-up.sh
