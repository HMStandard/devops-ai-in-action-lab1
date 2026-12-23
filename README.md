# Rite Group Hospital (RGH): your first week in hospital IT

![Rite Group Hospital in the lab guide: monitoring, release control, patient records, two booking desks and the AWS cloud services](docs/images/hospital.svg)

**Patients at Rite Group Hospital (RGH) still book by phone, and many give up while they wait. You have just joined the IT team, and online booking must go live this week.**

This is Lab 1 of **DevOps + AI in Action** by **TrainingRite**. You take a real appointment booking app from code to live service, protect it, and rescue it when a release goes wrong. The hospital picture in the guide shows your real lab: when you build something, it appears. When something breaks, you see that too.

- **Nothing to install.** Everything runs in your browser.
- **No experience needed.** You take one small step at a time.
- **No AWS account and no bank card.** The lab has its own practice version of AWS.
- **Time:** about 3 to 4 hours. You can stop and continue on another day.

> Rite Group Hospital is not a real hospital, and every patient is invented. The patient records system in this lab is a practice system in the style of the FHIR standard. It is not connected to Oracle Health (Cerner), Epic or any other vendor. Never put real patient data in this lab.

---

## Open the lab

You do steps 1 to 3 only once.

**1. Get a free GitHub account.**
Go to [github.com/signup](https://github.com/signup). If you already have one, sign in. Use a computer with Chrome, Edge or Firefox, not a phone.

**2. Make your own copy of this lab.**
At the top of this page, click the green button **Use this template**, then **Create a new repository**.

- **Repository name:** type `devops-lab1`
- **Public or Private:** choose **Public**
- Click **Create repository**

**3. Start your lab computer.**
You are now on the page of *your* copy. Check that your own name is at the top. Then:

- Click the green **Code** button
- Click the **Codespaces** tab
- Click **Create codespace on main**

A new browser tab opens, and a computer is built for you. **The first time takes about 10 minutes** (about 4 to build the computer and 6 to start the hospital systems). Time for a cup of tea!

**4. Open the lab guide.**
- Click the **Ports** tab at the bottom of the window
- Find **Lab guide (start here)**
- Move your mouse over its address and click the small **globe** (Open in Browser)

It may already have opened by itself in a new browser tab. That is fine too.

You should see Rite Group Hospital. The guide leads you from here, one step at a time.

> **Tip:** put the guide in its own window, next to the lab. Then you can watch the hospital while you type.

---

## Stop, and come back later

**To stop:** go to [github.com/codespaces](https://github.com/codespaces), click the **three dots** next to your lab, then **Stop codespace**. If you forget, it stops by itself after about 30 minutes without activity.

**To continue:** go to the same page and click your lab. Type `make wait` in the terminal and wait until it says `The lab is ready`. Then open the lab guide from the **Ports** tab again. Your work is still there.

**When you finish the course:** use the same three dots to **delete** the codespace, so it stops using your free storage. Your code stays safe on GitHub.

**Is it free?** GitHub gives every personal account [120 core-hours and 15 GB-months of storage](https://docs.github.com/en/billing/concepts/product-billing/github-codespaces) a month for free. This lab uses 2 cores, so that is 60 hours. Always stop your lab when you take a break.

## Help!

| What you see | What to do |
|---|---|
| A page does not open, or something looks broken | Type `make up` in the terminal. It repairs the lab and does not delete your work |
| `make: *** No rule to make target` | You are in the wrong folder. Type `cd ..` and try again |
| The hospital picture does not change, or “lost contact” | Wait 10 seconds, then reload the guide |
| Argo CD shows the old version | Check that you typed `git push`, then wait one minute |
| The booking desks stay dark (`ImagePullBackOff` or `ErrImageNeverPull`) | Do “Copy it into the hospital’s system” in chapter 3 again |
| The website says the patient records system is not answering | Type `make up`. If you are in chapter 5, compare your rule with `solutions/step5_networkpolicy.yaml` |
| Your bookings are gone after a break | That is normal. The practice records system forgets bookings when it restarts |
| Terraform is lost after a break | Type `make up`, which rebuilds it for you. If it cannot, type `cd infra`, then `terraform apply`, then `cd ..` |
| You are stuck in a chapter | Look in the `solutions` folder, or ask your AI assistant |
| You want to start again | Type `make reset`, then start from chapter 2. If Git says “nothing to commit”, that is fine: your code is already saved. In `k8s/deployment.yaml`, the image must end with `v1.0.0` |

How does it all fit together? See the [system map](docs/ARCHITECTURE.md): what connects to what, and why each part is there.

Prefer short steps without the guide? See the [quick reference](docs/QUICK-REFERENCE.md). Teachers: see the [teacher guide](docs/TEACHER-GUIDE.md).
