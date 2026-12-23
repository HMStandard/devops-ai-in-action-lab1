// The system map: what connects to what, and why each part is there.
// docs/ARCHITECTURE.md and docs/images/architecture.svg come from this file.
const COLORS = { patient: "#0b6e78", release: "#b4491f", watch: "#6a4c93" };

const CONNECTIONS = [
  ["patient", "Patient → Booking app", "The patient opens the website and chooses a time."],
  ["patient", "Booking app → Patient records", "The app asks for patients and free times, then saves the booking there."],
  ["patient", "Booking app → Reminders queue", "After each booking, the app leaves a short message: an appointment number and a time. No name. This lab has no program that sends the reminders: you read one yourself in chapter 4."],
  ["patient", "Reminders queue → Failed reminders", "A message that is read 5 times but never finished moves here, so it is not lost. You build this in chapter 2."],
  ["release", "You → GitHub", "<code>git push</code> sends your changes to GitHub."],
  ["release", "GitHub → GitHub Actions", "Every push to <code>main</code>, and every pull request, starts the tests and two security scans."],
  ["release", "Argo CD → GitHub", "Argo CD reads the plan in your <code>k8s/</code> folder every 30 seconds."],
  ["release", "Argo CD → Booking app", "It makes the running app match the plan. If someone deletes the app, Argo CD puts it back. The network policy and the alert are in the plan too."],
  ["release", "You → Docker → Kubernetes", "You pack the app with Docker, scan it with Trivy, and load the package into Kubernetes."],
  ["release", "You → Terraform → AWS simulator", "Terraform reads your <code>infra/</code> folder and creates the cloud services."],
  ["watch", "Prometheus → Booking app", "Every 10 seconds, Prometheus asks the app how many bookings it made and how long they took."],
  ["watch", "Grafana → Prometheus", "Grafana asks Prometheus for the numbers and draws them as graphs."],
];

// name, what it is, why RGH needs it, what goes wrong without it, chapter
const RESOURCES = [
  ["For the patients", [
    ["Booking app", "The website and its program. Two copies run at the same time.", "Patients can book at any hour, without a phone call. With two copies, booking still works if one stops.", "Patients wait on the phone, and many give up.", "1, 4"],
    ["Patient records (EHR)", "A practice system with invented patients, in the style of Cerner.", "It is the one place that knows every patient, doctor and free time. So two patients can never get the same time.", "Each program keeps its own list, and the lists stop matching.", "0"],
    ["Reminders queue (SQS)", "A waiting line for messages, in the cloud.", "The app does not wait until a reminder is sent. It leaves a message and serves the next patient.", "If the reminder system is slow, booking is slow too.", "2, 4"],
    ["Failed reminders (dead-letter queue)", "A second queue for messages that keep failing.", "Staff can see which reminders failed, and act.", "A reminder disappears, and a patient misses an appointment.", "2"],
  ]],
  ["For safe releases", [
    ["GitHub", "The home of your code, and its full history.", "Everybody can see who changed what, and when. You can go back to any older version.", "Nobody knows which version is the right one.", "1"],
    ["GitHub Actions", "A robot that checks your changes.", "It runs the tests, and scans with Checkov and Trivy. In a pull request, a dangerous change turns red before you accept it. Argo CD does not wait for these checks, so look at them before you merge.", "A mistake is found by patients instead of by you.", "5"],
    ["Docker package", "The app together with everything it needs, in one container image.", "The same package runs the same way on every computer, and Trivy can scan all of it.", "“It works on my computer”, but not in the hospital.", "3"],
    ["App packages (ECR)", "Storage for app packages, in the cloud.", "A real hospital keeps its packages here. <b>In this lab you only create it.</b> The simulator does not run a real package store, so you load the package straight into Kubernetes.", "Nobody is sure which package is the approved one.", "2"],
    ["Terraform", "A tool that builds cloud services from text files.", "The services can be built again, exactly the same, at any time.", "One person clicked it together, and nobody can repeat it.", "2"],
    ["Argo CD", "A tool that keeps the real system the same as the plan in Git.", "It releases new versions and repairs damage, day and night.", "Someone must wake up at 3 a.m. and start the app by hand.", "4"],
    ["Kubernetes", "The system that runs the apps.", "It starts the copies, checks their health and shares the patients between them.", "You start and watch every program yourself.", "1, 4"],
  ]],
  ["For protection and watching", [
    ["Network policy", "A lock on the booking app’s network.", "At first, it only controls the traffic coming in. In chapter 5 you also lock the way out, so a hacked app cannot open a normal website to send data out.", "An attacker inside the app can send patient data anywhere.", "5"],
    ["Documents (S3)", "Private, encrypted file storage, in the cloud.", "It is ready for patient documents such as letters and forms. <b>The booking app does not use it yet.</b> You create it to learn how private storage is built safely.", "Files end up in unsafe places, open to the internet.", "2"],
    ["Prometheus", "A collector of numbers. It also holds your alert.", "It notices that booking is slow, before patients complain. In this lab, you see the alert on the Prometheus page. A real hospital would also call someone.", "The first alarm is an angry phone call.", "6"],
    ["Grafana", "A screen with live graphs.", "You can see in seconds when a problem started, and whether your fix worked.", "You must guess.", "6"],
    ["AWS simulator (Moto)", "A small copy of some AWS services, inside your lab.", "You practise with the real AWS commands, with no account and nothing to pay.", "You need a bank card, and a mistake can cost money.", "2"],
  ]],
  ["Your tools", [
    ["Codespace", "A computer in the cloud, used from your browser.", "Every student gets the same computer with the same tools, and nothing to install.", "The first lesson is lost on installing programs.", "All"],
    ["Checkov and Trivy", "Two security scanners.", "Checkov reads your files and finds unsafe settings. Trivy looks inside the package for known security holes. You run them yourself, and GitHub Actions runs them again.", "Nobody notices a known weakness until it is used in an attack.", "2, 3, 5"],
    ["AI assistant", "A chat that helps you write and understand code.", "It gives you a fast first version. You check it before it goes live.", "You can still do everything: the <code>solutions</code> folder has the answers.", "1, 2, 5, 6"],
  ]],
];

function architecture() {
  const font = `font-family="Segoe UI, system-ui, sans-serif"`;
  const box = (x, y, w, h, title, lines, c = "#16323a") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#fff" stroke="${c}" stroke-width="2.5"/><text x="${x + w / 2}" y="${y + 27}" font-size="17" font-weight="bold" text-anchor="middle" fill="#16323a">${title}</text>${lines.map((l, i) => `<text x="${x + w / 2}" y="${y + 48 + i * 18}" font-size="14" text-anchor="middle" fill="#3f5a60">${l}</text>`).join("")}`;
  const group = (x, y, w, h, title, fill, line) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" stroke="${line}" stroke-width="2.5"/><text x="${x + 16}" y="${y + 27}" font-size="17" font-weight="bold" fill="#16323a">${title}</text>`;
  const link = (n, d, x, y) => { const k = CONNECTIONS[n - 1][0]; return `${d.split(/(?=M)/).map((part) => `<path d="${part}" fill="none" stroke="${COLORS[k]}" stroke-width="3.5" ${k === "watch" ? 'stroke-dasharray="8 5"' : ""} marker-end="url(#a-${k})"/>`).join("")}<circle cx="${x}" cy="${y}" r="13" fill="${COLORS[k]}"/><text x="${x}" y="${y + 5}" font-size="14" font-weight="bold" text-anchor="middle" fill="#fff">${n}</text>`; };
  const c = COLORS;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 690" ${font} role="img" aria-label="System map of the RGH booking system. The numbered connections are explained in the list below.">
  <defs>${Object.entries(c).map(([k, v]) => `<marker id="a-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0l10 5-10 5z" fill="${v}"/></marker>`).join("")}</defs>
  <rect width="1040" height="690" rx="14" fill="#fbfdfd"/>
  ${group(226, 30, 494, 426, "Kubernetes: runs the apps", "#e8f3f3", "#5f8f93")}
  ${group(766, 30, 246, 426, "AWS simulator (Moto)", "#e4edf8", "#5b7fa8")}
  <rect x="242" y="68" width="210" height="134" rx="10" fill="none" stroke="#a62f22" stroke-width="2.5" stroke-dasharray="9 6"/><text x="256" y="87" font-size="14" font-weight="bold" fill="#a62f22">Network policy</text>

  ${box(28, 96, 140, 70, "Patient", ["web browser"], c.patient)}
  ${box(256, 96, 182, 88, "Booking app", ["website, 2 copies", "port 8000"], c.patient)}
  ${box(524, 96, 180, 88, "Patient records", ["practice EHR, FHIR style", "port 8090"], c.patient)}
  ${box(256, 344, 182, 86, "Argo CD", ["keeps the app the same", "as the plan in Git"], c.release)}
  ${box(524, 258, 180, 72, "Prometheus", ["numbers and alert"], c.watch)}
  ${box(524, 368, 180, 72, "Grafana", ["live graphs"], c.watch)}
  ${box(784, 70, 210, 66, "Documents (S3)", ["not used by the app"])}
  ${box(784, 176, 210, 66, "Reminders queue", ["SQS"], c.patient)}
  ${box(784, 280, 210, 66, "Failed reminders", ["dead-letter queue"], c.patient)}
  ${box(784, 372, 210, 66, "App packages (ECR)", ["not used by the app"])}
  ${box(28, 320, 140, 94, "Docker", ["packs the app;", "Trivy scans it"], c.release)}
  ${box(28, 556, 140, 70, "You", ["terminal, editor"], c.release)}
  ${box(256, 546, 182, 90, "GitHub", ["your code, the plan", "and the history"], c.release)}
  ${box(524, 546, 180, 90, "GitHub Actions", ["tests, Checkov, Trivy"], c.release)}
  ${box(784, 546, 210, 90, "Terraform", ["creates the four", "cloud services"], c.release)}

  ${link(1, "M168 131H254", 200, 131)}
  ${link(2, "M438 122H522", 487, 122)}
  ${link(3, "M414 184V228H740V209H782", 610, 228)}
  ${link(4, "M889 242V278", 912, 260)}
  ${link(5, "M168 591H254", 212, 591)}
  ${link(6, "M438 591H522", 480, 591)}
  ${link(7, "M347 430V544", 347, 510)}
  ${link(8, "M300 344V186", 300, 290)}
  ${link(9, "M98 556V417M168 367H224", 98, 510)}
  ${link(10, "M98 626V662H889V639M889 546V458", 640, 662)}
  ${link(11, "M524 294H376V186", 440, 294)}
  ${link(12, "M614 368V332", 637, 350)}
</svg>`;
}
const LEGEND = [["patient", "1 to 4: a patient books"], ["release", "5 to 10: you build and release"], ["watch", "11 and 12: the system is watched"]];
