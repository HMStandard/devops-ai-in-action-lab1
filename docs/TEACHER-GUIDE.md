# Teacher guide: Lab 1

## How the pieces fit

| In the story | In real life | Where |
|---|---|---|
| The Town Book | Git and GitHub | your students' own copy of this repository |
| Warehouse, letter box, harbour | S3, SQS, ECR, built by Terraform | `infra/`, running on [Moto](https://github.com/getmoto/moto), a free AWS simulator |
| A shop in a box, and Trivy | Docker image and vulnerability scan | `app/` |
| Two shops | Two Kubernetes pods | `k8s/`, on a one-node kind cluster |
| Argo | Argo CD | `gitops/`, `cluster/argocd/` |
| Front gate | GitHub Actions: tests, Checkov, Trivy | `.github/workflows/` |
| Back gate | Outgoing network policy | `k8s/networkpolicy.yaml` |
| Lighthouse | Prometheus and Grafana | `cluster/monitoring/` |
| Pip | Copilot, or any AI assistant | |

The storybook (`guide/`) reads the real state of the lab every few seconds. **Check my work** runs `scripts/check.sh`, which tests results, not clicks. You can run the same check in a student's terminal: `make check STEP=4`.

## Before each group

1. **Do the whole lab yourself in a new Codespace**, a day or two before. Security scanners learn about new weaknesses every day, so the image scan can turn red without any change from you. Usually the fix is a newer version in `app/requirements.txt`.
   - If it turns red **during** a class, check that the weakness does not matter for a practice lab, then have students add its code (for example `CVE-2026-12345`) on a new line in `.trivyignore`, and commit it. The checks, `make release` and GitHub Actions all respect that file.
2. Check that the repository is a **template** (Settings → General → Template repository) and that students can see it.
3. Ask students to create their GitHub accounts in advance.
4. Ask them to open the lab at the start of the session. The first start takes several minutes, so use that time to introduce the story.

## Things to know

- **Students must use “Use this template”, not “Fork”.** GitHub switches Actions off in new forks, so chapter 5 would not work.
- **Prebuilds do not help here.** They belong to one repository, and every student has their own copy. A prebuild also cannot contain the running cluster, because GitHub only includes the early setup commands.
- **Cost.** GitHub's free personal plan includes 120 core-hours and 15 GB-months of storage a month. The lab uses a 2-core machine, so that is 60 hours. Remind students to stop their lab, and to delete it at the end. Free use does not apply to codespaces paid for by an organization.
- **Copilot Free has a monthly limit.** If a student reaches it, any other AI chat works. The `solutions/` folder has an answer for every AI task.
- **AI answers differ.** That is part of the lesson. The checks accept any correct solution, not one exact text.
- **Real AWS.** `infra/` can also target a real account with `terraform apply -var use_sandbox=false`. That costs money and needs real credentials. Do not use it with a class without budgets and clean-up in place.

## Questions worth discussing

- Chapter 1: Why is a test better than checking by hand?
- Chapter 2: What would happen if two people changed the infrastructure by hand?
- Chapter 4: Argo repaired the shops. When could automatic repair be a problem?
- Chapter 5: Everything was green, but the back gate was open. What else could the scanners miss?
- Chapter 6: Why revert first and investigate later? When would a revert not be enough?

## What the lab installs

Most versions are fixed in `scripts/install-tools.sh`, `cluster/`, `app/requirements*.txt` and `.checkov.yaml`. Command-line downloads, except the AWS CLI, are checked against the publisher's SHA-256. Two things follow the latest version: the AWS CLI and the `python:3.13-slim` base image. The same script installs the scanners in GitHub Actions, so students and CI see the same result.

All logins in this lab (`test`, `devops-lab`) are practice values. Codespaces keeps the web pages private to each student's GitHub account.
