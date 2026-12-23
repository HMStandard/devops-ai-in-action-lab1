// The guide. Each action is one small thing to do.
// where: "terminal" | "editor" | "browser" | "ai"
// who:   "desk" | "director" | "security" | "oncall"
const CHAPTERS = [
  {
    title: "Your first day at Rite Group Hospital",
    short: "Start",
    who: "director",
    says: "Welcome to the IT team. Patients still book by phone, and many give up while they wait. Online booking must go live this week, and you are going to take it there.",
    tale: `<p>Rite Group Hospital, or <b>RGH</b>, is a practice hospital. Its patients are invented, but the tools and the work are the same as in a real one.</p>
      <p>Three systems matter to you:</p>
      <ul><li><b>The booking website.</b> Patients choose a doctor and a time. This is the app <b>you</b> look after.</li>
      <li><b>The patient records system</b>, called an <b>EHR</b> (electronic health record). It holds the patients and the doctors’ free times.</li>
      <li><b>Reminders.</b> Every booking puts a reminder in a queue, ready to be sent.</li></ul>
      <p>The picture above shows <b>your real lab</b>. Dashed outlines do not exist yet. When you build something, it appears.</p>
      <p>Want to see how all the parts connect, and why each one is there? Open the <a href="map.html">system map</a>. You can also find it at the end of the chapter bar, at any time.</p>`,
    means: "Real hospitals use EHR systems such as Oracle Health (Cerner) or Epic. They share data in a standard format called FHIR. Our practice EHR uses the same style, but it is not connected to any vendor or hospital.",
    picture: "arrive",
    actions: [
      { t: "Find your terminal", where: "terminal", do: "In the browser tab with your files, look at the bottom of the window. The box with a blinking cursor is the <b>terminal</b>. You type a command there and press <kbd>Enter</kbd>. Cannot see it? Press <kbd>Ctrl</kbd> + <kbd>`</kbd> (the key above Tab).", see: "A line that ends with <code>$</code>. It means “ready for your command”." },
      { t: "Wait until the hospital systems are running", where: "terminal", do: "Click <b>Copy</b>, click inside the terminal, paste with <kbd>Ctrl</kbd> + <kbd>V</kbd> (<kbd>Cmd</kbd> + <kbd>V</kbd> on a Mac) and press <kbd>Enter</kbd>. If the browser asks to allow pasting, choose <b>Allow</b>.", cmd: "make wait", see: "Progress lines, then <code>The lab is ready.</code> The first time takes 5 to 6 minutes. Watch the upper floor of the hospital come to life." },
      { t: "Look inside the patient records system", where: "browser", link: "ehr", do: "This page lists the questions that other programs may ask the EHR. First sign in: click <b>Authorize</b>, type <code>practice-token</code>, click <b>Authorize</b> again, then <b>Close</b>. Now click <b>GET /Patient</b>, then <b>Try it out</b>, then <b>Execute</b>.", see: "Under “Response body”, a list of invented patients such as Aisha Sample. This format is FHIR." },
      { t: "Open your AI assistant", where: "ai", do: "Go back to the tab with your files. Click the <b>chat icon</b> at the top to open the AI chat, and sign in if it asks. AI is fast and helpful, and sometimes wrong while sounding sure. In a hospital, you always check it.", see: "A chat box where you can type. No chat icon? Any AI chat works: paste your question and the file into it. Never paste real patient data into an AI chat." },
    ],
  },
  {
    title: "A patient was booked for yesterday",
    short: "Test",
    check: 1,
    who: "desk",
    says: "In our old system, a patient was booked for a day that had already passed. The patient took time off work and came here for nothing. The new system must never do that.",
    tale: `<p>The booking app already refuses times in the past. But next month somebody will change the code. How will we know that the rule still works?</p>
      <p>We write a <b>test</b>: a tiny program that tries to book yesterday, every time the code changes, and raises an alarm if it succeeds.</p>`,
    means: "The EHR accepts any date, so checking it is our app’s job. Many real problems happen exactly there: between two systems, where each one thinks the other is checking.",
    picture: "test",
    guess: { q: "Somebody tries to book an appointment for yesterday. What should the app answer?", a: ["“Booked”", "“That request is not valid”", "Nothing at all"], right: 1, why: "Web programs answer with number codes. A mistake in the request is <b>400</b>. A successful booking is <b>201</b>, “created”." },
    actions: [
      { t: "Check the system that runs the apps", where: "terminal", do: "<b>Kubernetes</b> starts the hospital’s apps and keeps them running. Ask whether it is ready.", cmd: "kubectl get nodes", see: "One line that says <code>Ready</code>." },
      { t: "Run the tests we already have", where: "terminal", cmd: "python -m pytest app", do: "Three tests exist. One of them checks that two patients can never get the same time.", see: "Green text: <code>3 passed</code>." },
      { t: "Open the app and its tests", where: "terminal", cmd: "code app/main.py app/test_main.py", do: "This opens both files as tabs. In <code>main.py</code>, press <kbd>Ctrl</kbd> + <kbd>F</kbd> (<kbd>Cmd</kbd> + <kbd>F</kbd> on a Mac) and search for <code>already passed</code>. That is the rule we want to protect.", see: "Two new tabs, and the rule highlighted." },
      { t: "Ask AI to write the missing test", where: "ai", cmd: "Read app/main.py, app/conftest.py and app/test_main.py. Write one pytest test that books the slot \"slot-yesterday\" for \"patient-1\" with POST /api/appointments and expects status 400. Follow the style of the other tests. Explain each line for a beginner.", do: "Paste this into the chat.", see: "A short piece of Python that starts with <code>def test_</code>." },
      { t: "Add the test to the file", where: "editor", do: "Copy only the <b>new</b> test. Paste it at the very end of <code>app/test_main.py</code>, starting at the left edge. The file saves itself.", see: "Your new test below the line “AI Checkpoint 1”." },
      { t: "Prove that it works", where: "terminal", cmd: "python -m pytest app", do: "Run all the tests again.", see: "<code>4 passed</code>. If it is red, copy the message to your AI assistant and ask what is wrong." },
      { t: "Save your work in Git", where: "terminal", cmd: "git add app\ngit commit -m \"Test that past times are refused\"\ngit push", do: "<b>Git</b> records who changed what, and when. <code>add</code> picks your changes, <code>commit</code> records them and <code>push</code> sends them to GitHub.", see: "The last line ends with <code>main -> main</code>." },
    ],
  },
  {
    title: "Set up the cloud services",
    short: "Cloud",
    check: 2,
    who: "director",
    says: "We need safe storage for documents, a queue for reminders and a place for our app packages. The last person set these up by clicking around, then left. Nobody can repeat it.",
    tale: `<p>So you will not click. You will <b>write down</b> what the hospital needs, and a tool called <b>Terraform</b> will create it. If something is lost, you run it again and get exactly the same result.</p>`,
    means: "This is called infrastructure as code. Auditors like it too: Git shows who changed what. You use a free AWS simulator inside your lab, so there is nothing to pay.",
    picture: "blueprint",
    guess: { q: "You run Terraform twice with the same file. What happens the second time?", a: ["It creates everything again", "It gives an error", "Nothing, because everything already matches"], right: 2, why: "The file describes the <b>result</b> you want. If the cloud already looks like that, there is nothing to do." },
    actions: [
      { t: "Scan the plans for security mistakes", where: "terminal", cmd: "make scan-code", do: "<b>Checkov</b> reads the files before anything is created. It looks for mistakes such as storage that anyone on the internet could open.", see: "<code>Failed checks: 0</code> in every part." },
      { t: "Go to the infrastructure folder", where: "terminal", cmd: "cd infra", do: "<code>cd</code> means “go into this folder”.", see: "The line before your cursor now contains <code>/infra</code>." },
      { t: "Prepare Terraform", where: "terminal", cmd: "terraform init", do: "Terraform downloads what it needs. You do this once.", see: "<code>Terraform has been successfully initialized!</code>" },
      { t: "Read the plan first", where: "terminal", cmd: "terraform plan", do: "This changes nothing. It shows what <i>would</i> happen. Engineers always read it, because mistakes here can delete real data.", see: "Near the end, a line like <code>Plan: 8 to add, 0 to change, 0 to destroy.</code>" },
      { t: "Create the services", where: "terminal", cmd: "terraform apply", do: "Terraform asks if you are sure. Type <code>yes</code> and press <kbd>Enter</kbd>. It takes about a minute.", see: "<code>Apply complete!</code> Documents, Reminders and App packages light up in the cloud." },
      { t: "Ask AI to protect the reminders", where: "ai", cmd: "In infra/main.tf, add a dead-letter queue for aws_sqs_queue.reminders. After 5 failed reads a message should move there. Keep encryption on and keep the existing queue name. Show me the full new code for both queues.", do: "If a reminder keeps failing, it must not disappear, or a patient will miss an appointment. A <b>dead-letter queue</b> keeps failed messages so that staff can look at them.", see: "Two <code>aws_sqs_queue</code> blocks." },
      { t: "Put the code into the file", where: "editor", do: "Open <code>infra/main.tf</code> from the file list on the left. Replace the old <code>aws_sqs_queue</code> block with the two new blocks.", see: "Two queue blocks. One of them is still named <code>\"reminders\"</code>." },
      { t: "Check the AI’s work, then apply it", where: "terminal", cmd: "terraform apply", do: "Read the plan before you type <code>yes</code>. It must say <b><code>0 to destroy</code></b>. If not, type <code>no</code> and ask the AI why. This takes a minute or two, so <code>Still modifying…</code> is normal.", see: "<code>1 added, 1 changed, 0 destroyed.</code>" },
      { t: "Save your work", where: "terminal", cmd: "cd ..\ngit add infra\ngit commit -m \"Keep failed reminders\"\ngit push", do: "<code>cd ..</code> means “go back one folder”.", see: "The last line ends with <code>main -> main</code>." },
    ],
  },
  {
    title: "Package the booking app",
    short: "Package",
    check: 3,
    who: "security",
    says: "Nothing runs in this hospital until we know what is inside it. One old library with a security hole could expose every patient we have.",
    tale: `<p>The booking app needs the right version of Python and the right libraries. On another computer, one of them may be missing, and the app fails.</p>
      <p>So you will pack the app <b>with everything it needs</b> into one package. Then a scanner called <b>Trivy</b> compares every part with public lists of known security holes.</p>`,
    means: "The package is a container image, made with Docker. It runs the same way on your laptop, on a test system and in the hospital.",
    picture: "box",
    guess: { q: "Suppose an attacker breaks into the booking app. Which account should the app be using?", a: ["The administrator, who can do everything", "An account with almost no rights"], right: 1, why: "Then the attacker can do very little. That is why the Dockerfile says <code>USER 10001</code> and not <code>root</code>, the administrator." },
    actions: [
      { t: "Read the packing list", where: "terminal", cmd: "code app/Dockerfile", do: "A <b>Dockerfile</b> lists the steps for making the package, from top to bottom. Find <code>USER 10001</code>.", see: "The file opens in a tab." },
      { t: "Build the package", where: "terminal", cmd: "docker build -t appointment-api:v1.0.0 app", do: "The name is <code>appointment-api</code> and the version is <code>v1.0.0</code>. This takes a minute or so.", see: "The prompt comes back with no red error." },
      { t: "Scan it for security holes", where: "terminal", cmd: "make scan-image", do: "The scan fails if there is a serious hole that already has a fix.", see: "A table with <code>0</code> next to each part. New holes are discovered every week, so if Trivy finds one, you did nothing wrong. Show your teacher the code that starts with <code>CVE-</code>." },
      { t: "Copy it into the hospital’s system", where: "terminal", cmd: "kind load docker-image appointment-api:v1.0.0 --name devops-lab", do: "Now Kubernetes can start the app. It is there, but it is not running yet.", see: "The prompt comes back with no error." },
    ],
  },
  {
    title: "Go live, and survive a failure",
    short: "Go live",
    check: 4,
    who: "director",
    says: "Go-live day. I have two questions. Can patients book? And if the app stops at three in the morning, who fixes it?",
    tale: `<p>You will not start the app by hand. You will give a tool called <b>Argo CD</b> the address of your Git repository. Your files there say “run two copies of the booking app”, so Argo CD runs two copies.</p>
      <p>Then you will answer the second question by breaking it on purpose.</p>`,
    means: "This is called GitOps. Git holds the plan, and Argo CD keeps the real system the same as the plan, day and night. Two copies mean that patients can still book if one stops.",
    picture: "loop",
    guess: { q: "At 3 a.m. the whole booking app is deleted by mistake. Nobody is awake. What happens?", a: ["Booking is down until the morning", "Argo CD starts it again", "Git deletes its copy too"], right: 1, why: "Git still says “two copies”. Argo CD sees the difference and repairs the system. You will watch this happen." },
    actions: [
      { t: "Connect Argo CD to your repository", where: "terminal", cmd: "make gitops\ngit add gitops\ngit commit -m \"Connect Argo CD\"\ngit push", do: "This tells Argo CD the address of <b>your</b> GitHub repository, and saves that setting in Git.", see: "<code>Argo CD now deploys the k8s/ folder of …</code> In a minute or two, both booking desks light up. Online booking is live!" },
      { t: "Book an appointment as a patient", where: "browser", link: "website", do: "Choose a patient, a department and a free time. Click <b>Book this time</b>.", see: "“Booked”, and the appointment in the list on the right. In the picture, Reminders shows a number." },
      { t: "Try to book twice", where: "browser", link: "website", do: "Look for the time you just booked in the same department.", see: "It is gone from the free times. The records system gives each time to one patient only." },
      { t: "Read the reminder", where: "terminal", cmd: "awslocal sqs receive-message --queue-url http://localhost:4566/123456789012/appointment-reminders", do: "Your booking put a message in the AWS queue you made in chapter 2.", see: "After <code>Body</code>: an appointment number and a time, but <b>no patient name</b>. Private data only goes where it is needed. Empty answer? Wait 30 seconds and try again: a message hides for a moment after someone reads it." },
      { t: "Get the passwords", where: "terminal", cmd: "make urls", do: "This prints the web addresses and passwords of all your systems.", see: "A list. Next to Argo CD is a user name and a password." },
      { t: "See what Argo CD sees", where: "browser", link: "argo", do: "Sign in with <code>admin</code> and the Argo CD password from the terminal.", see: "Your app with green labels: <b>Healthy</b> and <b>Synced</b>." },
      { t: "Cause the 3 a.m. failure", where: "terminal", cmd: "kubectl delete deployment appointment-api -n hospital", do: "Keep your eyes on the hospital picture when you press <kbd>Enter</kbd>.", see: "Both booking desks go dark, and Release control starts working. Soon both desks are back, and you did nothing." },
    ],
  },
  {
    title: "Protect the patients’ data",
    short: "Protect",
    check: 5,
    who: "security",
    says: "Stolen patient records are worth a lot of money, so hospitals are attacked all the time. Show me two things. Does a dangerous change get stopped? And can data leave the building?",
    tale: `<p>First, you will make a dangerous change on purpose and see whether the automatic checks stop it.</p>
      <p>Then you will stand where an attacker would stand, inside the booking app, and try to send data out.</p>`,
    means: "Privacy laws, such as HIPAA in the United States, expect hospitals to protect patient data with technical measures. You are about to test two of them. A real booking site also needs a login, so that each patient sees only their own data. Our practice site has none.",
    picture: "gate",
    guess: { q: "All the security scanners are green. Is the system safe?", a: ["Yes, green means safe", "Not always"], right: 1, why: "A scanner only finds what it has a rule for. In this chapter you will find a real gap that every scanner missed." },
    actions: [
      { t: "Make a separate draft", where: "terminal", cmd: "git switch -c risky-change", do: "A <b>branch</b> is a draft copy. The live system does not change while you work on it.", see: "<code>Switched to a new branch 'risky-change'</code>" },
      { t: "Make a dangerous change", where: "terminal", cmd: "sed -i 's/^USER 10001/USER root/' app/Dockerfile\ngit commit -am \"Run as root\"\ngit push -u origin risky-change", do: "The app would now run as the administrator. If someone breaks in, they get full control of it.", see: "A few lines that end with <code>risky-change</code>." },
      { t: "Ask to make it live", where: "browser", do: "Open your repository on GitHub. Click the green button <b>Compare &amp; pull request</b>, then <b>Create pull request</b>. If GitHub asks which repository to use as <i>base</i>, choose your own.", see: "A list of checks. In a minute or two, <b>Security gate - code</b> turns red. The dangerous change was caught." },
      { t: "Ask AI to explain the problem", where: "ai", cmd: "My security check failed with the message below. In simple words: what is the danger for a hospital, and what is the smallest fix?\n\n(paste the failed check here)", do: "Click the red check on GitHub, find the lines with <code>FAILED</code> and paste them under your question.", see: "It should say that the app runs as root, and suggest a normal user." },
      { t: "Fix it", where: "terminal", cmd: "sed -i 's/^USER root/USER 10001/' app/Dockerfile\ngit commit -am \"Run as a normal user again\"\ngit push", do: "The same pull request checks your new version by itself.", see: "All three checks turn green on GitHub." },
      { t: "Accept the change", where: "browser", do: "On the pull request page, click <b>Merge pull request</b>, then <b>Confirm merge</b>.", see: "A purple <b>Merged</b> label." },
      { t: "Bring the change into your lab", where: "terminal", cmd: "git switch main\ngit pull", do: "You leave the draft and get the newest version.", see: "<code>Switched to branch 'main'</code> and a short summary." },
      { t: "Now think like an attacker", where: "terminal", cmd: "kubectl -n hospital exec deploy/appointment-api -- python -c \"import socket; socket.create_connection(('1.1.1.1',443),4); print('CONNECTED: patient data could leave')\"", do: "This runs inside the booking app and tries to reach the internet.", see: "<code>CONNECTED: patient data could leave</code>. Every scanner was green, and still nobody had locked the way out." },
      { t: "Ask AI for a rule", where: "ai", cmd: "Here is k8s/networkpolicy.yaml. It only controls incoming traffic. Add Egress rules that allow only: DNS to the kube-system namespace on port 53 (UDP and TCP), the ehr namespace on TCP port 8090, and TCP port 5000 for our AWS sandbox. Keep the name, the namespace and the Ingress rule. Show me the full file.", do: "Attach or paste <code>k8s/networkpolicy.yaml</code> with your question. The app needs three things: to look up names, the patient records and the AWS services. Everything else should be blocked. (Our AWS simulator is outside the cluster, so the rule allows port 5000 to any address. A real system would limit the address too.)", see: "A file whose <code>policyTypes</code> has both <code>Ingress</code> and <code>Egress</code>." },
      { t: "Put the rule into the file", where: "terminal", cmd: "code k8s/networkpolicy.yaml", do: "Replace everything in the file with the new version. Not sure? Compare it with <code>solutions/step5_networkpolicy.yaml</code>.", see: "The new rules in your file." },
      { t: "Make it live through Git", where: "terminal", cmd: "git add k8s\ngit commit -m \"Lock outgoing traffic\"\ngit push", do: "Wait about a minute. Argo CD checks Git every 30 seconds.", see: "The way out changes from <b>Open</b> to <b>Locked</b> in the picture." },
      { t: "Make sure patients can still book", where: "browser", link: "website", do: "A security rule that stops the hospital from working is also a problem. Book one more appointment.", see: "“Booked”. Safe, and still working." },
    ],
  },
  {
    title: "Monday, 8 a.m.: booking is slow",
    short: "Respond",
    check: 6,
    who: "oncall",
    says: "Monday morning is our busiest time. If booking slows down, I want to know before the patients start calling. Right now, nothing would tell us.",
    tale: `<p>You will create an alert. Then you will release a new version with an insurance check that looks harmless but makes every booking a second slower.</p>
      <p>You will see it happen, and fix it the calm way: by going back to the version that worked.</p>`,
    means: "Prometheus collects numbers, Grafana draws them, and an alert calls the person on duty. Undoing a release with <code>git revert</code> is one of the safest ways to recover, because the working version is already known.",
    picture: "graph",
    guess: { q: "Booking became slow right after a new release. What do you do first?", a: ["Search the code for the mistake", "Go back to the last good version", "Restart everything"], right: 1, why: "Help the patients first. Go back to the version that worked, <i>then</i> look for the cause without the pressure." },
    actions: [
      { t: "Ask AI for an alert", where: "ai", cmd: "Write a Kubernetes PrometheusRule named appointment-api in namespace monitoring with the label release: monitoring. Add one alert called SlowBookings that fires when the 95th percentile of booking_duration_seconds_bucket, using rate over 2 minutes and summed by le, stays above 0.5 seconds for 2 minutes. Explain it for a beginner.", do: "“95th percentile above 0.5 seconds” means that at least 5 of every 100 patients wait longer than half a second.", see: "A YAML file with <code>kind: PrometheusRule</code>." },
      { t: "Save the alert", where: "terminal", cmd: "code k8s/prometheusrule.yaml", do: "A new empty tab opens. Paste the YAML into it and press <kbd>Ctrl</kbd> + <kbd>S</kbd> (<kbd>Cmd</kbd> + <kbd>S</kbd> on a Mac).", see: "<code>prometheusrule.yaml</code> in the <code>k8s</code> folder on the left." },
      { t: "Make it live through Git", where: "terminal", cmd: "git add k8s\ngit commit -m \"Alert on slow bookings\"\ngit push", do: "The same three commands as always.", see: "The last line ends with <code>main -> main</code>." },
      { t: "Send in some patients", where: "terminal", cmd: "make traffic SECS=180", do: "For three minutes, practice patients book and cancel appointments. <b>Leave it running</b> and go to the next step.", see: "<code>Patients are booking for 180 seconds...</code> The number on Reminders grows, because every booking adds a reminder." },
      { t: "Look at the dashboard", where: "browser", link: "grafana", do: "Sign in with <code>admin</code> and <code>devops-lab</code>. You see bookings and waiting time, live. The first numbers take up to a minute.", see: "A waiting time far below 0.5 seconds. This is a healthy system." },
      { t: "Prepare version 1.1.0", where: "terminal", cmd: "make release VERSION=1.1.0", do: "Wait until the terminal shows <code>Booked:</code> with a number and <code>Failed: 0</code>. Then run this. It tests, packages and scans the new version, then writes it into the plan.", see: "<code>Version 1.1.0 is ready, but not released yet.</code>" },
      { t: "Switch on the insurance check", where: "terminal", cmd: "sed -i '/INSURANCE_CHECK_SECONDS/{n;s/\"0\"/\"1\"/}' k8s/deployment.yaml\ngit --no-pager diff k8s", do: "The new check takes one second per booking. The second command shows your changes: red lines are old, green lines are new.", see: "A green line with <code>value: \"1\"</code>." },
      { t: "Release it", where: "terminal", cmd: "git add k8s\ngit commit -m \"Release v1.1.0\"\ngit push", do: "Wait until Argo CD shows <b>Synced</b> and <b>Healthy</b> again, about a minute or two.", see: "The booking website shows <b>Version 1.1.0</b> at the bottom after a reload." },
      { t: "Monday, 8 a.m.", where: "terminal", cmd: "make traffic SECS=300", do: "Five minutes of patients. While it runs, watch the hospital, Grafana and the alerts page. Try to book an appointment yourself, too.", link: "prometheus", see: "Patients queue at the desks. The alert goes to <i>Pending</i>, then <i>Firing</i>, usually within three minutes." },
      { t: "Go back to the version that worked", where: "terminal", cmd: "git revert --no-edit HEAD\ngit push", do: "If patients are still running in the terminal, press <kbd>Ctrl</kbd> + <kbd>C</kbd> first. <code>HEAD</code> means your last commit, which must be “Release v1.1.0”. <b>Revert</b> adds a new change that undoes it, so the history stays complete.", see: "After a minute or two, the booking website shows <b>Version 1.0.0</b> when you reload it. Wait for that before the next step." },
      { t: "Confirm that patients are fine", where: "terminal", cmd: "make traffic SECS=180", do: "Never assume that a fix worked. Send more patients and watch the waiting time.", see: "The queue disappears, and the monitoring line is green again." },
    ],
  },
];

const EPILOGUE = {
  title: "Online booking is live",
  tale: `<p>Patients book in seconds. Reminders are ready to go out. The way out is locked. When something breaks, the system repairs itself or calls the right person.</p>
    <p>You did this with the same kinds of tools that hospital, bank and software teams use every day.</p>`,
  learned: [
    "Protect a business rule with an automatic test",
    "Create cloud services from code with Terraform",
    "Package and scan an app with Docker and Trivy",
    "Release with GitOps using Kubernetes and Argo CD",
    "Stop risky changes, and find what scanners miss",
    "Detect a slow release and roll it back",
    "Use AI as a helper, and check what it says",
  ],
};
