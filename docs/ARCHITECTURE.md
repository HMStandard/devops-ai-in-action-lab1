# System map: what connects to what, and why

![System map of the RGH booking system](images/architecture.svg)

An arrow points from the part that starts the conversation to the part that answers. Teal, 1 to 4: a patient books. Orange, 5 to 10: you build and release. Purple dashes, 11 and 12: the system is watched. Everything here runs in your Codespace, except the web browser, GitHub and GitHub Actions. This is the finished lab: some parts do not exist until you build them, and the Chapter column shows where.

## What connects to what

1. **Patient → Booking app.** The patient opens the website and chooses a time.
2. **Booking app → Patient records.** The app asks for patients and free times, then saves the booking there.
3. **Booking app → Reminders queue.** After each booking, the app leaves a short message: an appointment number and a time. No name. This lab has no program that sends the reminders: you read one yourself in chapter 4.
4. **Reminders queue → Failed reminders.** A message that is read 5 times but never finished moves here, so it is not lost. You build this in chapter 2.
5. **You → GitHub.** `git push` sends your changes to GitHub.
6. **GitHub → GitHub Actions.** Every push to `main`, and every pull request, starts the tests and two security scans.
7. **Argo CD → GitHub.** Argo CD reads the plan in your `k8s/` folder every 30 seconds.
8. **Argo CD → Booking app.** It makes the running app match the plan. If someone deletes the app, Argo CD puts it back. The network policy and the alert are in the plan too.
9. **You → Docker → Kubernetes.** You pack the app with Docker, scan it with Trivy, and load the package into Kubernetes.
10. **You → Terraform → AWS simulator.** Terraform reads your `infra/` folder and creates the cloud services.
11. **Prometheus → Booking app.** Every 10 seconds, Prometheus asks the app how many bookings it made and how long they took.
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
| **GitHub Actions** | A robot that checks your changes. | It runs the tests, and scans with Checkov and Trivy. In a pull request, a dangerous change turns red before you accept it. Argo CD does not wait for these checks, so look at them before you merge. | A mistake is found by patients instead of by you. | 5 |
| **Docker package** | The app together with everything it needs, in one container image. | The same package runs the same way on every computer, and Trivy can scan all of it. | “It works on my computer”, but not in the hospital. | 3 |
| **App packages (ECR)** | Storage for app packages, in the cloud. | A real hospital keeps its packages here. **In this lab you only create it.** The simulator does not run a real package store, so you load the package straight into Kubernetes. | Nobody is sure which package is the approved one. | 2 |
| **Terraform** | A tool that builds cloud services from text files. | The services can be built again, exactly the same, at any time. | One person clicked it together, and nobody can repeat it. | 2 |
| **Argo CD** | A tool that keeps the real system the same as the plan in Git. | It releases new versions and repairs damage, day and night. | Someone must wake up at 3 a.m. and start the app by hand. | 4 |
| **Kubernetes** | The system that runs the apps. | It starts the copies, checks their health and shares the patients between them. | You start and watch every program yourself. | 1, 4 |

### For protection and watching

| Part | What it is | Why it is here | Without it | Chapter |
|---|---|---|---|---|
| **Network policy** | A lock on the booking app’s network. | At first, it only controls the traffic coming in. In chapter 5 you also lock the way out, so a hacked app cannot open a normal website to send data out. | An attacker inside the app can send patient data anywhere. | 5 |
| **Documents (S3)** | Private, encrypted file storage, in the cloud. | It is ready for patient documents such as letters and forms. **The booking app does not use it yet.** You create it to learn how private storage is built safely. | Files end up in unsafe places, open to the internet. | 2 |
| **Prometheus** | A collector of numbers. It also holds your alert. | It notices that booking is slow, before patients complain. In this lab, you see the alert on the Prometheus page. A real hospital would also call someone. | The first alarm is an angry phone call. | 6 |
| **Grafana** | A screen with live graphs. | You can see in seconds when a problem started, and whether your fix worked. | You must guess. | 6 |
| **AWS simulator (Moto)** | A small copy of some AWS services, inside your lab. | You practise with the real AWS commands, with no account and nothing to pay. | You need a bank card, and a mistake can cost money. | 2 |

### Your tools

| Part | What it is | Why it is here | Without it | Chapter |
|---|---|---|---|---|
| **Codespace** | A computer in the cloud, used from your browser. | Every student gets the same computer with the same tools, and nothing to install. | The first lesson is lost on installing programs. | All |
| **Checkov and Trivy** | Two security scanners. | Checkov reads your files and finds unsafe settings. Trivy looks inside the package for known security holes. You run them yourself, and GitHub Actions runs them again. | Nobody notices a known weakness until it is used in an attack. | 2, 3, 5 |
| **AI assistant** | A chat that helps you write and understand code. | It gives you a fast first version. You check it before it goes live. | You can still do everything: the `solutions` folder has the answers. | 1, 2, 5, 6 |
