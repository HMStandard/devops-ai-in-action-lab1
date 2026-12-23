# System map: what connects to what, and why

![System map of the BH booking system](images/architecture.svg)

An arrow points from the part that starts the conversation to the part that answers. Teal: a patient books. Orange: you build and release. Purple, dashed: the system is watched. Everything here runs in your Codespace, except the web browser, GitHub and GitHub Actions. All of it is defined in this repository.

## What connects to what

1. **Patient → Booking app.** The patient opens the website and chooses a time.
2. **Booking app → Patient records.** The app asks for patients and free times, then saves the booking there.
3. **Booking app → Reminders queue.** After each booking, the app leaves a short message: an appointment number and a time. No name.
4. **Reminders queue → Failed reminders.** A message that fails 5 times moves here, so it is not lost. You build this in chapter 2.
5. **You → GitHub.** `git push` sends your changes to GitHub.
6. **GitHub → GitHub Actions.** Every push starts the tests and two security scans.
7. **Argo CD → GitHub.** Argo CD reads the plan in your `k8s/` folder every 30 seconds.
8. **Argo CD → Booking app.** It makes the running app match the plan. If a copy is missing, it starts a new one.
9. **You → Docker → Kubernetes.** You pack the app with Docker, scan it with Trivy, and load the package into Kubernetes.
10. **You → Terraform → AWS simulator.** Terraform reads your `infra/` folder and creates the cloud services.
11. **Prometheus → Booking app.** Every few seconds, Prometheus asks the app how many bookings it made and how long they took.
12. **Grafana → Prometheus.** Grafana asks Prometheus for the numbers and draws them as graphs.

## Why each part is here

### For the patients

| Part | What it is | Why it is here | Without it | Chapter |
|---|---|---|---|---|
| **Booking app** | The website and its program. Two copies run at the same time. | Patients can book at any hour, without a phone call. With two copies, booking still works if one stops. | Patients wait on the phone, and many give up. | 1, 4 |
| **Patient records (EHR)** | A practice system with invented patients, in the style of Cerner. | It is the one place that knows every patient, doctor and free time. So two patients can never get the same time. | Each program keeps its own list, and the lists stop matching. | 0 |
| **Reminders queue (SQS)** | A waiting line for messages, in the cloud. | The app does not wait until a reminder is sent. It leaves a message and serves the next patient. | If the reminder system is slow, booking is slow too. | 2, 4 |
| **Failed reminders (dead-letter queue)** | A second queue for messages that keep failing. | Staff can see which reminders failed, and act. | A reminder disappears, and a patient misses an appointment. | 2 |

### For safe releases

| Part | What it is | Why it is here | Without it | Chapter |
|---|---|---|---|---|
| **GitHub** | The home of your code, and its full history. | Everybody can see who changed what, and when. You can go back to any older version. | Nobody knows which version is the right one. | 1 |
| **GitHub Actions** | A robot that checks every push. | It runs the tests, and scans with Checkov and Trivy. Dangerous changes turn red before they go live. | A mistake is found by patients instead of by you. | 5 |
| **Docker package** | The app together with everything it needs. | The same package runs the same way on every computer, and Trivy can scan all of it. | “It works on my computer”, but not in the hospital. | 3 |
| **App packages (ECR)** | Storage for app packages, in the cloud. | A real hospital keeps its packages here. **In this lab you only create it.** You load the package straight into Kubernetes, because it is faster. | Nobody is sure which package is the approved one. | 2 |
| **Terraform** | A tool that builds cloud services from text files. | The services can be built again, exactly the same, at any time. | One person clicked it together, and nobody can repeat it. | 2 |
| **Argo CD** | A tool that keeps the real system the same as the plan in Git. | It releases new versions and repairs damage, day and night. | Someone must wake up at 3 a.m. and start the app by hand. | 4 |
| **Kubernetes** | The system that runs the apps. | It starts the copies, checks their health and shares the patients between them. | You start and watch every program yourself. | 1, 4 |

### For protection and watching

| Part | What it is | Why it is here | Without it | Chapter |
|---|---|---|---|---|
| **Network policy** | A lock on the booking app’s network. | The app may only talk to the systems it needs. After chapter 5, a stolen app cannot open a normal website to send data out. | An attacker inside the app can send patient data anywhere. | 5 |
| **Documents (S3)** | Private, encrypted file storage, in the cloud. | It is ready for patient documents such as letters and forms. **The booking app does not use it yet.** You create it to learn how private storage is built safely. | Files end up in unsafe places, open to the internet. | 2 |
| **Prometheus** | A collector of numbers. It also holds your alert. | It notices that booking is slow, before patients complain. | The first alarm is an angry phone call. | 6 |
| **Grafana** | A screen with live graphs. | You can see in seconds when a problem started, and whether your fix worked. | You must guess. | 6 |
| **AWS simulator (Moto)** | A small copy of some AWS services, inside your lab. | You practise with the real AWS commands, with no account and nothing to pay. | You need a bank card, and a mistake can cost money. | 2 |
