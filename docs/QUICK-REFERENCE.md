# Lab 1 quick reference

The same lab as the storybook, in short form: for teachers, for revision, or if you prefer plain steps.

| Step | You will | Tools |
|---|---|---|
| 1 | Open the lab and review the code with AI | Git, Codespaces, Copilot |
| 2 | Create cloud resources from code | AWS, Terraform, Checkov |
| 3 | Build and scan a container | Docker, Trivy |
| 4 | Deploy from Git and watch it repair itself | Kubernetes, Argo CD |
| 5 | Break a security gate, then fix it with AI | GitHub Actions, network policies |
| 6 | Cause a slow release, detect it, roll it back | Prometheus, Grafana |

---

To open the lab, follow the [README](../README.md).

## Step 1: Explore the lab and review code with AI

```bash
kubectl get nodes
docker ps
terraform version
```

You should see one Kubernetes node that is `Ready`, and two containers: the cluster and the AWS sandbox.

Read `app/main.py` and `app/Dockerfile`, then run the tests:

```bash
python -m pytest app
```

**AI Checkpoint 1.** Ask:

> Read app/Dockerfile and app/main.py. Explain why `USER 10001` and the multi-stage build reduce the attack surface. Then write a pytest test that sends zero and negative quantities to POST /orders and expects status 400.

Add the test to the end of `app/test_main.py`, then check your work:

```bash
make check STEP=1
```

Save it to Git:

```bash
git add app && git commit -m "Test bad quantities" && git push
```

---

## Step 2: Create AWS resources with Terraform

Scan the code **before** creating anything:

```bash
make scan-code
```

You want `Failed checks: 0` in every part. Open `.checkov.yaml` to see which rules are skipped and why.

Create an S3 bucket, an SQS queue and a container registry (ECR):

```bash
cd infra
terraform init
terraform plan
terraform apply
cd ..
```

Read the plan, then type `yes` when `apply` asks. Queues take about 30 seconds each, so `Still creating...` is normal.

Look at what you made. `awslocal` is the normal AWS command line, pointed at the sandbox:

```bash
awslocal s3 ls
awslocal sqs list-queues
awslocal ecr describe-repositories
```

**AI Checkpoint 2.** Ask:

> In infra/main.tf, add a dead-letter queue for aws_sqs_queue.orders. Messages should move there after 5 failed reads. Keep encryption on.

Run `terraform plan` again. Before you apply, make sure you can explain each change. Nothing should be destroyed.

```bash
make check STEP=2
git add infra && git commit -m "Add dead-letter queue" && git push
```

---

## Step 3: Build and scan the container

```bash
docker build -t order-api:v1.0.0 app
make scan-image
```

The scan fails if the image has serious vulnerabilities that already have a fix.

Copy the image into the cluster:

```bash
kind load docker-image order-api:v1.0.0 --name devops-lab
make check STEP=3
```

---

## Step 4: Deploy from Git with Argo CD

With GitOps, Git is the source of truth. You do not deploy by hand: Argo CD reads your repository and makes the cluster match it.

```bash
make gitops
git add gitops && git commit -m "Connect Argo CD" && git push
```

Run `make urls`, open **Argo CD**, sign in and click **order-api**. Wait for **Synced** and **Healthy**, usually within a minute or two.

Place an order and find it in the queue:

```bash
curl -s -X POST localhost:8000/orders -H "Content-Type: application/json" -d '{"item":"gpu-node","quantity":2}'
awslocal sqs receive-message --queue-url http://localhost:4566/123456789012/cloud-orders-queue
```

You can also try the API in the browser at the **Order API** address.

**Break it on purpose.** Delete the deployment and watch Argo CD bring it back:

```bash
kubectl delete deployment order-api -n devops-prod
kubectl get pods -n devops-prod --watch
```

Press Ctrl+C when two pods are `Running` and `1/1`.

```bash
make check STEP=4
```

---

## Step 5: Break a security gate, then fix it with AI

### Part A: the gate

Make a risky change on a branch:

```bash
git switch -c risky-change
sed -i 's/^USER 10001/USER root/' app/Dockerfile
git commit -am "Run as root" && git push -u origin risky-change
```

On your repository's GitHub page, click **Compare & pull request → Create pull request**. After a minute or two, **Security gate - code** turns red. Open it and find the failed rule.

**AI Checkpoint 3.** Copy the error into the chat and ask:

> This CI check failed. What is the risk, and what is the smallest fix?

Apply the fix and push. The pull request turns green:

```bash
git commit -am "Run as non-root" && git push
```

Merge the pull request on GitHub, then return to `main`:

```bash
git switch main && git pull
```

### Part B: a gap the scanners missed

**AI Checkpoint 4.** Ask:

> Read k8s/deployment.yaml and k8s/networkpolicy.yaml. If an attacker runs code inside this container, can they write to /usr/local/bin? Can they open a connection out to the internet?

Test the second answer yourself:

```bash
kubectl -n devops-prod exec deploy/order-api -- python -c "import socket; socket.create_connection(('1.1.1.1',443),4); print('CONNECTED: data could leak out')"
```

It connects. The policy only controls **incoming** traffic. Ask:

> Add egress rules to k8s/networkpolicy.yaml. Allow only DNS to kube-system on port 53 (UDP and TCP), and TCP port 5000 for the AWS sandbox. Block everything else.

Release the change through Git, and wait about a minute for Argo CD:

```bash
git add k8s && git commit -m "Restrict outgoing traffic" && git push
make check STEP=5
```

---

## Step 6: Detect an incident and roll it back

### Create an alert

**AI Checkpoint 5.** Ask:

> Write a PrometheusRule named order-api in namespace monitoring with the label release: monitoring. Fire an alert called HighOrderLatency when the 95th percentile of order_processing_seconds_bucket, over 2 minutes, stays above 0.5 seconds for 2 minutes.

Save it as `k8s/prometheusrule.yaml` and release it:

```bash
git add k8s && git commit -m "Add latency alert" && git push
```

### See normal traffic

```bash
make traffic
```

Run `make urls` and open **Grafana**. The Order API dashboard shows orders per second and latency.

### Cause the incident

Build version 1.1.0:

```bash
make release VERSION=1.1.0
```

Now make this release slow. In `k8s/deployment.yaml`, change the `SIMULATED_DELAY_SECONDS` value from `"0"` to `"1"`. Then release it:

```bash
git add k8s && git commit -m "Release v1.1.0" && git push
```

Wait until Argo CD shows **Synced** and **Healthy**, then send traffic for five minutes:

```bash
make traffic SECS=300
```

Watch latency climb in Grafana. In **Prometheus → Alerts**, `HighOrderLatency` goes from *Pending* to *Firing*.

**AI Checkpoint 6.** Ask:

> Orders became slow right after our last release. Here is the output of `git show HEAD`. What is the likely cause, and what is the safest way to recover?

### Roll back with Git

```bash
git revert --no-edit HEAD && git push
```

Argo CD returns the service to the last good version. Send traffic again to confirm that latency has dropped, then:

```bash
make check STEP=6
```

**You have finished Lab 1.**
