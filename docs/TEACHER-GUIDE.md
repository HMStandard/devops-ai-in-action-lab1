# Teacher guide: Lab 1

## How the pieces fit

| In the picture | What it is | Where |
|---|---|---|
| Booking desks 1 and 2 | Two copies (pods) of the booking app | `app/`, `k8s/`, on a one-node kind cluster |
| Patient records | A practice EHR with a small FHIR R4 style API and invented patients | `ehr/`, `cluster/ehr.yaml` |
| Release control | Argo CD | `gitops/`, `cluster/argocd/` |
| Monitoring | Prometheus and Grafana | `cluster/monitoring/` |
| Way out | Outgoing network policy | `k8s/networkpolicy.yaml` |
| Documents, Reminders, App packages | S3, SQS and ECR, built by Terraform | `infra/`, running on [Moto](https://github.com/getmoto/moto), a free AWS simulator |
| Checks on GitHub | GitHub Actions: tests, Checkov, Trivy | `.github/workflows/` |

The full picture is in the [system map](ARCHITECTURE.md). Students can open the same map from the end of the chapter bar. If you change `guide/map.js`, update that page too.

A booking travels like this: website → booking app → patient records system (`GET /Slot`, `POST /Appointment`) → reminder in the SQS queue. The practice EHR covers only `Patient`, `Slot` and `Appointment`, keeps bookings in memory, and is not a certified FHIR server: for example, a real system usually cancels by changing the appointment’s status, and reports errors as an `OperationOutcome`. Cancelling also leaves the reminder in the queue. The booking website has no login, so anyone who opens it sees every invented patient. A real one needs a login and access rules. Students do not change it, just as they could not change a vendor's system at work.

The lab guide (`guide/`) reads the real state of the lab every few seconds. **Check my work** runs `scripts/check.sh`, which tests results, not clicks. You can run the same check in a student's terminal: `make check STEP=4`.

## Before each group

1. **Do the whole lab yourself in a new Codespace**, a day or two before. Security scanners learn about new weaknesses every day, so the image scan can turn red without any change from you. Usually the fix is a newer version in `app/requirements.txt`.
   - If it turns red **during** a class, check that the weakness does not matter for a practice lab, then have students add its code (for example `CVE-2026-12345`) on a new line in `.trivyignore`, and commit it. The checks, `make release` and GitHub Actions all respect that file.
2. Check that the repository is a **template** (Settings → General → Template repository) and that students can see it.
3. Ask students to create their GitHub accounts in advance.
4. Ask them to open the lab at the start of the session. The first start takes about 10 minutes, so use that time to introduce Rite Group Hospital (RGH) and its three systems.

## Things to know

- **Students must use “Use this template”, not “Fork”.** GitHub switches Actions off in new forks, so chapter 5 would not work.
- **Prebuilds do not help here.** They belong to one repository, and every student has their own copy. A prebuild also cannot contain the running cluster, because GitHub only includes the early setup commands.
- **Cost.** GitHub's free personal plan includes 120 core-hours and 15 GB-months of storage a month. The lab uses a 2-core machine, so that is 60 hours. Remind students to stop their lab, and to delete it at the end. Free use does not apply to codespaces paid for by an organization.
- **The free AI chat in Codespaces has a monthly limit.** If a student reaches it, any other AI chat works. The `solutions/` folder has an answer for every AI task.
- **Invented patients only.** Tell students never to type real patient details into the lab or into an AI chat. The lab shows good habits, but it is not a HIPAA-compliant system.
- **AI answers differ.** That is part of the lesson. The checks accept any correct solution, not one exact text.
- **Real AWS.** `infra/` can also target a real account with `terraform apply -var use_sandbox=false`. That costs money and needs real credentials. Do not use it with a class without budgets and clean-up in place.

## Questions worth discussing

- Chapter 1: Why is a test better than checking by hand? Whose job is it to refuse a past date: the app or the records system?
- Chapter 2: What would happen if two people changed the infrastructure by hand?
- Chapter 4: Why does the reminder contain no patient name?
- Chapter 4: Argo CD restored the booking app. When could automatic repair be a problem?
- Chapter 5: Everything was green, but data could leave the hospital. What else could the scanners miss? The solution still allows port 5000 to any address, because the AWS simulator is outside the cluster. How would you close that?
- Chapter 6: Why revert first and investigate later? When would a revert not be enough?

## What the lab installs

Most versions are fixed in `scripts/install-tools.sh`, `cluster/`, `app/requirements*.txt` and `.checkov.yaml`. Command-line downloads, except the AWS CLI, are checked against the publisher's SHA-256. Two things follow the latest version: the AWS CLI and the `python:3.13-slim` base image. The same script installs the scanners in GitHub Actions, so students and CI see the same result.

All logins in this lab (`test`, `practice-token`, `devops-lab`) are practice values. Codespaces keeps the web pages private to each student's GitHub account.
