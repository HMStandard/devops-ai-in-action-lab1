/* Draws the hospital, runs the guide and keeps the student's place. */
const $ = (sel, root = document) => root.querySelector(sel);

// ---------- The hospital team ----------
const eyes = `<circle cx="42" cy="46" r="3" fill="#16323a"/><circle cx="58" cy="46" r="3" fill="#16323a"/>`;
const smile = `<path d="M42 57q8 6 16 0" stroke="#16323a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
const FACES = {
  desk: `<path d="M12 100q0-34 38-34t38 34z" fill="#0b6e78"/><path d="M38 68l12 14 12-14z" fill="#fff"/><circle cx="50" cy="44" r="24" fill="#c98a5e"/><path d="M23 62q-6-52 27-52t27 52q-5-4-6-24-20 2-34-10-6 12-8 14 0 14-6 20z" fill="#3b2a26"/>${eyes}${smile}<rect x="62" y="80" width="16" height="10" rx="2" fill="#fff"/>`,
  director: `<path d="M12 100q0-34 38-34t38 34z" fill="#2d4a6b"/><path d="M40 67l10 12 10-12v33H40z" fill="#fff"/><path d="M47 78h6l3 22H44z" fill="#a62f22"/><circle cx="50" cy="44" r="24" fill="#8d5a3b"/><path d="M26 40q0-28 24-28t24 28q-6-12-24-12t-24 12z" fill="#b9bec4"/><g fill="none" stroke="#16323a" stroke-width="2.5"><circle cx="41" cy="46" r="7"/><circle cx="59" cy="46" r="7"/><path d="M48 46h4"/></g>${eyes}<path d="M42 59q8 5 16 0" stroke="#16323a" stroke-width="2.5" fill="none"/>`,
  security: `<path d="M12 100q0-34 38-34t38 34z" fill="#28343c"/><path d="M62 78l9 3v7q-1 6-9 9-8-3-9-9v-7z" fill="#e39b1c"/><circle cx="50" cy="46" r="23" fill="#e8b48c"/><path d="M24 36q2-22 26-22t26 22z" fill="#28343c"/><path d="M22 36h56v6H22z" fill="#16323a"/><circle cx="50" cy="27" r="5" fill="#e39b1c"/>${eyes}${smile}`,
  oncall: `<path d="M12 100q0-34 38-34t38 34z" fill="#6a4c93"/><circle cx="50" cy="44" r="24" fill="#f0c6a0"/><path d="M26 42q-2-30 24-30t24 30q-10-6-14-16-14 12-34 16z" fill="#a5552a"/>${eyes}${smile}<path d="M25 46q0-32 25-32t25 32" fill="none" stroke="#16323a" stroke-width="4"/><rect x="20" y="42" width="9" height="16" rx="4" fill="#16323a"/><rect x="71" y="42" width="9" height="16" rx="4" fill="#16323a"/><path d="M24 58q4 12 18 11" fill="none" stroke="#16323a" stroke-width="3"/>`,
  ai: `<path d="M12 20q0-10 10-10h56q10 0 10 10v42q0 10-10 10H46L28 90V72h-6q-10 0-10-10z" fill="#6a4c93"/><path d="M50 20l6 15 15 6-15 6-6 15-6-15-15-6 15-6z" fill="#fff"/>`,
};
const NAMES = { desk: "Front desk manager", director: "IT director", security: "Security officer", oncall: "On-call engineer", ai: "AI assistant" };
const face = (who) => `<svg viewBox="0 0 100 100" role="img" aria-label="${NAMES[who]}">${FACES[who]}</svg>`;
const small = (who, x, y, size) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100">${FACES[who]}</svg>`;

// ---------- The live hospital picture ----------
const room = (x, y, label, tech) => `<rect x="${x}" y="${y}" width="158" height="104" fill="#f4faf9" stroke="#9dbfc1" stroke-width="2"/><text x="${x + 8}" y="${y + 19}" font-size="15" font-weight="bold" fill="#16323a">${label}</text><text x="${x + 8}" y="${y + 35}" font-size="13" fill="#4c666b">${tech}</text>`;
const person = (x, y, c) => `<circle cx="${x}" cy="${y}" r="7" fill="#c98a5e"/><path d="M${x - 10} ${y + 26}q0-17 10-17t10 17z" fill="${c}"/>`;
const desk = (id, x) => `<g id="${id}" class="thing off">${person(x + 38, 218, "#0b6e78")}<rect x="${x + 16}" y="240" width="72" height="22" fill="#b98a5a"/><rect class="screen" x="${x + 58}" y="219" width="27" height="19" rx="2" fill="#0b6e78"/><rect class="detail" x="${x + 69}" y="238" width="5" height="3" fill="#16323a"/>${person(x + 112, 226, "#e39b1c")}</g>`;
const row = (y, label, tech) => `<rect x="596" y="${y}" width="190" height="52" rx="8" fill="#fff" stroke="#b7c9dd" stroke-width="2"/><text x="650" y="${y + 23}" font-size="15" font-weight="bold" fill="#16323a">${label}</text><text x="650" y="${y + 41}" font-size="13" fill="#4c666b">${tech}</text>`;

$("#town").innerHTML = `<svg viewBox="0 0 800 292" preserveAspectRatio="xMidYMax meet" font-family="Segoe UI, system-ui, sans-serif" role="img" aria-label="Rite Group Hospital (RGH), showing the live state of your lab">
  <path d="M0 270h800v22H0z" fill="#a9c9a4"/>
  <rect x="22" y="46" width="506" height="226" fill="#d5e6e6" stroke="#5f8f93" stroke-width="3"/>
  <rect x="112" y="4" width="326" height="42" rx="4" fill="#0b6e78"/><path d="M136 14h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#fff"/><text x="292" y="32" font-size="20" font-weight="bold" fill="#fff" text-anchor="middle">Rite Group Hospital (RGH)</text>
  ${room(32, 54, "Monitoring", "Grafana")}${room(196, 54, "Release control", "Argo CD")}${room(360, 54, "Patient records", "EHR system")}
  ${room(32, 163, "Booking desk 1", "Your app, copy 1")}${room(196, 163, "Booking desk 2", "Your app, copy 2")}${room(360, 163, "Way out", "Outgoing network")}

  <g id="grafana" class="thing off"><rect x="52" y="96" width="118" height="52" rx="4" fill="#16323a"/><path id="pulse" class="detail" d="M58 124h24l7-16 11 30 8-22 6 8h50" fill="none" stroke="#6fe0b0" stroke-width="3" stroke-linejoin="round"/></g>
  <g id="argo" class="thing off"><g id="gear"><circle cx="275" cy="122" r="21" fill="none" stroke="#d9623b" stroke-width="8" stroke-dasharray="98 34"/><path d="M296 106l3 18-18-3z" fill="#d9623b"/></g></g>
  <g id="ehr" class="thing off"><rect x="384" y="96" width="110" height="54" rx="3" fill="#b98a5a"/><g class="detail"><path d="M392 102h16v19h-16zM430 102h12v19h-12zM466 102h20v19h-20zM404 127h20v19h-20zM446 127h14v19h-14z" fill="#0b6e78"/><path d="M411 102h16v19h-16zM446 102h16v19h-16zM392 127h9v19h-9zM428 127h14v19h-14zM464 127h22v19h-22z" fill="#fff"/></g></g>
  ${desk("desk1", 32)}${desk("desk2", 196)}
  <g id="queue" class="hide">${person(168, 226, "#a62f22")}${person(332, 226, "#a62f22")}${person(16, 240, "#6a4c93")}</g>
  <path d="M436 204h46v58h-46z" fill="#fff" stroke="#16323a" stroke-width="3"/>
  <g id="exitOpen"><path d="M436 204l-24 9v56l24-7z" fill="#b98a5a" stroke="#16323a" stroke-width="2"/><path d="M446 236h52m-13-10l14 10-14 10" fill="none" stroke="#a62f22" stroke-width="5"/><text x="371" y="240" font-size="14" font-weight="bold" fill="#a62f22">Open</text></g>
  <g id="exitLocked" class="hide"><rect x="438" y="206" width="42" height="54" fill="#0b6e78"/><rect x="449" y="231" width="20" height="16" rx="3" fill="#ffd27a"/><path d="M453 231v-6q0-6 6-6t6 6v6" fill="none" stroke="#ffd27a" stroke-width="3"/><text x="371" y="240" font-size="14" font-weight="bold" fill="#1f6b48">Locked</text></g>

  <path d="M530 150h52" stroke="#5b7fa8" stroke-width="4" stroke-dasharray="7 6"/>
  <path d="M590 268q-22 0-22-24V92q0-26 28-26 8-36 48-36 26 0 40 20 16-12 36-6 24 6 24 30 50 0 50 32v138q0 24-24 24z" fill="#dbe7f5" stroke="#5b7fa8" stroke-width="3"/>
  <text x="678" y="72" font-size="16" font-weight="bold" fill="#2d4a6b" text-anchor="middle">AWS cloud</text>
  ${row(84, "Documents", "S3 storage")}${row(143, "Reminders", "SQS queue")}${row(202, "App packages", "ECR registry")}
  <g id="s3" class="thing off"><path d="M606 98h13l4 5h17v23h-34z" fill="#e39b1c"/></g>
  <g id="sqs" class="thing off"><rect x="606" y="158" width="34" height="24" rx="2" fill="#0b6e78"/><path class="detail" d="M606 160l17 12 17-12" fill="none" stroke="#fff" stroke-width="2.5"/></g>
  <g id="mail" class="hide"><circle cx="764" cy="169" r="14" fill="#a62f22"/><text id="reminders" x="764" y="174" font-size="13" font-weight="bold" text-anchor="middle" fill="#fff">0</text></g>
  <g id="ecr" class="thing off"><path d="M606 220l17-7 17 7v18l-17 8-17-8z" fill="#5b7fa8"/><path class="detail" d="M606 220l17 7 17-7M623 227v19" fill="none" stroke="#fff" stroke-width="2"/></g>
</svg>`;

let before = {};
function show(id, on) {
  const el = $("#" + id);
  if (el.classList.contains("thing")) el.classList.toggle("off", !on); else el.classList.toggle("hide", !on);
  if (on && before[id] === false) { el.classList.remove("pop"); void el.getBoundingClientRect(); el.classList.add("pop"); }
  before[id] = !!on;
}

function caption(s) {
  if (s.failed) return "The lab could not start. Type “make up” in the terminal to repair it.";
  if (s.s3 === undefined) return "Connecting to your lab…";
  if (!s.ready) return "The hospital systems are starting. " + (s.progress ? "Now: " + s.progress.replace(/^\[.*?\]\s*/, "") : "This takes a few minutes.");
  if (s.alert) return "ALERT: booking is too slow" + (s.p95 ? `, ${s.p95.toFixed(1)} seconds each.` : ".") + " Patients are waiting.";
  if (s.connected && s.desks < Math.max(s.wanted, 2)) return `Argo CD is restoring the booking app: ${s.desks} of ${s.wanted || 2} copies running.`;
  if (s.p95 > 0.5) return `Booking is slow: ${s.p95.toFixed(1)} seconds each. Patients are waiting.`;
  if (s.desks) return `Online booking is live. ${s.desks} copies running. Outgoing network: ${s.exitLocked ? "locked" : "open"}.`;
  if (s.image) return "The booking app is packaged, but not live yet.";
  if (s.s3) return "The cloud services are ready. The booking app is not live yet.";
  return "Records, release control and monitoring are running. Online booking does not exist yet.";
}

function draw(s) {
  show("s3", s.s3); show("sqs", s.sqs); show("ecr", s.ecr); show("ehr", s.ehr); show("argo", s.argo); show("grafana", s.grafana);
  show("mail", s.sqs && s.reminders > 0); $("#reminders").textContent = s.reminders > 99 ? "99+" : s.reminders;
  show("desk1", s.desks > 0); show("desk2", s.desks > 1);
  $("#gear").classList.toggle("turning", !!s.connected && s.desks < Math.max(s.wanted, 2));
  show("exitLocked", s.exitLocked); show("exitOpen", !s.exitLocked);
  const slow = s.alert || s.p95 > 0.5;
  show("queue", slow && s.desks > 0);
  $("#pulse").style.stroke = slow ? "#ff6b57" : "";
  document.querySelectorAll(".screen").forEach((x) => x.setAttribute("fill", slow ? "#a62f22" : "#0b6e78"));
  const text = caption(s), box = $("#caption");
  box.classList.toggle("alarm", !!(slow || s.failed));
  if (box.textContent !== text) box.textContent = text;
  // Screen readers hear a change of situation, not every new number
  const news = text.replace(/[:,]? ?[\d.]+ seconds each/, "");
  if ($("#announce").textContent !== news) $("#announce").textContent = news;
}

let misses = 0;
async function poll() {
  if (!document.hidden) {
    try { draw(await (await fetch("api/state")).json()); misses = 0; }
    catch { if (++misses > 2) $("#caption").textContent = "This page lost contact with the lab. Reload it. Still lost? Type “make up” in the terminal."; }
  }
  setTimeout(poll, 3000);
}

// ---------- Chapter pictures ----------
const T = (x, y, text, size = 17, fill = "#16323a") => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${fill}" font-weight="bold" font-family="Segoe UI, system-ui, sans-serif">${text}</text>`;
const arrow = (x1, y1, x2, y2, c = "#16323a") => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="5" marker-end="url(#tip)" fill="none"/>`;
const site = (x, y, w = 110) => `<g><rect x="${x}" y="${y}" width="${w}" height="76" rx="6" fill="#fff" stroke="#16323a" stroke-width="3"/><path d="M${x} ${y + 6}q0-6 6-6h${w - 12}q6 0 6 6v11H${x}z" fill="#0b6e78"/><path d="M${x + 12} ${y + 31}h${w - 24}M${x + 12} ${y + 43}h${w - 44}" stroke="#9dbfc1" stroke-width="5"/><rect x="${x + 12}" y="${y + 53}" width="42" height="14" rx="3" fill="#0b6e78"/></g>`;
const files = (x, y) => `<g><rect x="${x}" y="${y}" width="84" height="84" rx="4" fill="#b98a5a"/><path d="M${x + 8} ${y + 10}h30v18H${x + 8}zM${x + 46} ${y + 10}h30v18H${x + 46}zM${x + 8} ${y + 34}h68v18H${x + 8}zM${x + 8} ${y + 58}h30v18H${x + 8}zM${x + 46} ${y + 58}h30v18H${x + 46}z" fill="#fff"/></g>`;
const page = (x, y, lines) => `<g><rect x="${x}" y="${y}" width="150" height="112" rx="5" fill="#2d4a6b"/><g font-family="Consolas, monospace" font-size="16" fill="#fff">${lines.map((l, i) => `<text x="${x + 14}" y="${y + 32 + i * 28}">${l}</text>`).join("")}</g></g>`;
const mark = (x, y, ok, text) => `<circle cx="${x}" cy="${y}" r="32" fill="${ok ? "#1f6b48" : "#a62f22"}"/>${T(x, y + 7, text, 20, "#fff")}`;
const PICTURES = {
  arrive: ["A patient uses the booking website, which talks to the patient records system", "#e8f3f3", `<g transform="translate(-144 -128) scale(2.8)">${person(80, 76, "#e39b1c")}</g>${T(80, 200, "Patient")}${arrow(110, 112, 180, 112)}${site(202, 74)}${T(257, 200, "Booking website")}${T(257, 60, "You look after this", 15, "#0b6e78")}${arrow(326, 112, 400, 112)}${files(424, 70)}${T(466, 200, "Patient records")}${arrow(522, 112, 590, 112)}<rect x="612" y="88" width="70" height="48" rx="4" fill="#0b6e78"/><path d="M612 92l35 24 35-24" fill="none" stroke="#fff" stroke-width="4"/>${T(647, 200, "Reminder")}`],
  test: ["A booking for tomorrow is accepted. A booking for yesterday is refused", "#f7ede4", `<rect x="40" y="34" width="170" height="60" rx="8" fill="#fff" stroke="#16323a" stroke-width="3"/>${T(125, 71, "Tomorrow, 10:00", 18)}<rect x="40" y="130" width="170" height="60" rx="8" fill="#fff" stroke="#a62f22" stroke-width="3"/>${T(125, 167, "Yesterday, 10:00", 18, "#a62f22")}${arrow(222, 64, 296, 90)}${arrow(222, 160, 296, 134)}${site(318, 74)}${T(373, 200, "Your test tries both")}${arrow(442, 90, 520, 64)}${arrow(442, 134, 520, 160)}${mark(574, 62, true, "201")}${mark(574, 160, false, "400")}${T(660, 69, "Booked")}${T(660, 167, "Refused")}`],
  blueprint: ["A text file describes the cloud services, and Terraform creates them", "#dbe7f5", `${page(48, 44, ["documents", "reminders", "app packages"])}${T(123, 200, "What you want")}${arrow(212, 100, 300, 100)}<path d="M326 140V70l32 18v70zM364 92l32 18v36l-32-18zM402 70l32-18v36l-32 18z" fill="#6a4c93"/>${T(380, 200, "Terraform")}${arrow(452, 100, 532, 100)}<path d="M560 52h18l5 7h25v32h-48z" fill="#e39b1c"/><rect x="636" y="56" width="50" height="35" rx="3" fill="#0b6e78"/><path d="M636 59l25 18 25-18" fill="none" stroke="#fff" stroke-width="3"/><path d="M598 118l26-10 26 10v28l-26 12-26-12z" fill="#5b7fa8"/>${T(624, 200, "What you get")}`],
  box: ["The app and everything it needs go into one package, which is then scanned", "#f7ede4", `${site(36, 74)}${T(91, 200, "Your app")}${arrow(158, 112, 214, 112)}<rect x="236" y="52" width="180" height="120" rx="6" fill="#5b7fa8" stroke="#2d4a6b" stroke-width="4"/><g fill="#eaf2fb"><rect x="250" y="66" width="152" height="26" rx="4"/><rect x="250" y="99" width="152" height="26" rx="4"/><rect x="250" y="132" width="152" height="26" rx="4"/></g>${T(326, 84, "Your program", 15)}${T(326, 117, "Its libraries", 15)}${T(326, 150, "Python", 15)}${T(326, 200, "One package")}${arrow(430, 112, 490, 112)}<circle cx="548" cy="106" r="34" fill="none" stroke="#16323a" stroke-width="8"/><path d="M573 131l26 28" stroke="#16323a" stroke-width="11" stroke-linecap="round"/>${T(556, 200, "Security scan")}${mark(668, 110, true, "OK")}`],
  loop: ["Git says two copies. Argo CD compares and starts the missing one", "#e8f3f3", `${page(44, 48, ["booking app", "copies: 2", "version: 1.0"])}${T(119, 200, "The plan, in Git")}${arrow(206, 104, 280, 104)}${T(242, 86, "reads", 15)}<circle cx="344" cy="104" r="36" fill="none" stroke="#d9623b" stroke-width="12" stroke-dasharray="170 56"/><path d="M382 74l4 32-31-6z" fill="#d9623b"/>${T(344, 200, "Argo CD compares")}${arrow(408, 104, 482, 104)}${T(444, 86, "repairs", 15)}${site(502, 66, 96)}<rect x="616" y="66" width="96" height="76" rx="6" fill="none" stroke="#16323a" stroke-width="3" stroke-dasharray="7 6"/>${T(664, 111, "missing", 15)}${T(607, 200, "The real system")}`],
  gate: ["Changes coming in are checked. Data going out is not", "#f7e4e0", `${small("security", 30, 56, 96)}<path d="M150 168V72h14v96z" fill="#1f6b48"/>${T(100, 200, "Changes in: checked", 17, "#1f6b48")}${arrow(174, 116, 238, 116)}<rect x="258" y="52" width="224" height="120" fill="#fff" stroke="#5f8f93" stroke-width="4"/>${site(274, 80, 84)}${files(384, 72)}${T(370, 200, "RGH")}${arrow(492, 116, 610, 116, "#a62f22")}<path d="M632 120q0-28 26-28 8-18 28-12 18 4 16 22 16 4 12 20-2 12-18 12h-50q-14 0-14-14z" fill="#8b98a3"/>${T(640, 200, "Data out: open", 17, "#a62f22")}${T(668, 64, "Internet", 15)}`],
  graph: ["Waiting time rises after a release, crosses the limit, and falls after a rollback", "#e8f3f3", `<path d="M60 30v142h440" stroke="#16323a" stroke-width="4" fill="none"/><path d="M60 104h440" stroke="#a62f22" stroke-width="3" stroke-dasharray="9 7"/>${T(142, 96, "Limit: 0.5 seconds", 15, "#a62f22")}<path d="M62 158q80-6 130-6t70-60 60-44 70 0" stroke="#a62f22" stroke-width="6" fill="none"/><path d="M392 48q34 2 46 60t54 46" stroke="#1f6b48" stroke-width="6" fill="none"/>${T(214, 200, "New release")}${T(436, 200, "Roll back")}<circle cx="392" cy="48" r="9" fill="#16323a"/>${small("oncall", 556, 44, 124)}${T(618, 200, "The alert calls you")}`],
};
const picture = (key) => {
  const [label, bg, body] = PICTURES[key];
  return `<div class="picture"><svg viewBox="0 0 740 220" role="img" aria-label="${label}"><defs><marker id="tip" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0l10 5-10 5z" fill="context-stroke"/></marker></defs><rect width="740" height="220" fill="${bg}"/>${body}</svg></div>`;
};

// ---------- The student's place in the guide ----------
const KEY = "rgh-lab1";
let me = { chapter: 0, step: {}, done: {}, guess: {}, name: "" };
try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* start fresh */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* private window */ } };
let links = {};
// Inside a VS Code panel, links and printing are blocked
const FRAMED = window.self === window.top ? "" : `<p class="win">Please open this guide in its own browser tab. Links do not work in here. Click the <b>Ports</b> tab at the bottom of the window, then the <b>globe</b> next to “Lab guide”.</p>`;
const WHERE = { terminal: "In the terminal", editor: "In the editor", browser: "In your browser", ai: "Ask your AI assistant" };
const LINK_TEXT = { website: "Open the booking website", ehr: "Open the patient records system", argo: "Open Argo CD", grafana: "Open Grafana", prometheus: "Open the alerts page" };
const escape = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

function drawPath() {
  $("#path").innerHTML = CHAPTERS.map((c, i) => `<button data-go="${i}" class="${me.done[i] ? "done" : ""}" ${me.chapter === i ? 'aria-current="page"' : ""}>${i}. ${c.short}</button>`).join("")
    + `<button data-go="${CHAPTERS.length}" ${me.chapter === CHAPTERS.length ? 'aria-current="page"' : ""}>Finish</button><a href="map.html">System map</a>`;
  $("#path [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
}

function actionHtml(c, n) {
  const a = c.actions[n];
  if (!a) return "";
  return `<section class="action" id="action"><span class="where ${a.where}">${WHERE[a.where]}</span><h3>${a.t}</h3><p>${a.do}</p>
    ${a.cmd ? `<div class="cmd"><pre>${escape(a.cmd)}</pre><button data-copy>Copy</button></div>` : ""}
    ${a.link ? `<p><a class="open" href="${links[a.link] || "#"}" target="_blank" rel="noopener">${LINK_TEXT[a.link]} ↗</a></p>` : ""}
    <p class="see"><b>You should see:</b> ${a.see}</p>
    <div class="row"><button class="go" data-next>I see it. Next</button>${n ? `<button class="quiet" data-back>Back</button>` : ""}<span class="count">${n + 1} of ${c.actions.length}</span></div></section>`;
}

function endHtml(i) {
  const c = CHAPTERS[i];
  if (!c.check) return `<div class="win">You are set up and ready to work.</div><div class="row"><button class="go" data-go="${i + 1}">Next chapter</button></div>`;
  return `<h2>Check your work</h2><p>This looks at your real lab, not at what you clicked.</p>
    <div class="row"><button class="go" data-check="${c.check}">Check my work</button><button class="quiet" data-go="${i + 1}">Skip to the next chapter</button></div><div id="results" aria-live="polite"></div>`;
}

function drawActions() {
  const i = me.chapter, c = CHAPTERS[i], n = Math.min(me.step[i] || 0, c.actions.length);
  $("#actions").innerHTML = `<ul class="finished">${c.actions.slice(0, n).map((a, k) => `<li><button data-step="${k}">${a.t}</button></li>`).join("")}</ul>` + (n < c.actions.length ? actionHtml(c, n) : endHtml(i));
}

function drawGuess() {
  const c = CHAPTERS[me.chapter], g = c.guess, picked = me.guess[me.chapter];
  if (!g) return;
  const done = picked !== undefined;
  $("#guess").innerHTML = `<h2>What do you think?</h2><p>${g.q}</p>${g.a.map((a, k) => `<button data-guess="${k}" ${done ? "disabled" : ""} class="${done && k === g.right ? "right" : done && k === picked ? "wrong" : ""}">${a}</button>`).join("")}
    ${done ? `<div class="why"><b>${picked === g.right ? "Yes!" : "Not quite."}</b> ${g.why}</div>` : ""}`;
}

function drawPage(focus) {
  drawPath();
  const i = me.chapter, page = $("#page");
  if (i === CHAPTERS.length) return drawFestival(focus);
  const c = CHAPTERS[i];
  page.innerHTML = `${FRAMED}<h1>${c.title}</h1><div class="says">${face(c.who)}<div class="bubble"><b class="role">${NAMES[c.who]}</b>${c.says}</div></div><div class="tale">${c.tale}</div>${picture(c.picture)}
    <p class="means"><b>In real life:</b> ${c.means}</p><div id="guess" class="guess"></div><h2>Your turn</h2><div id="actions"></div>`;
  drawGuess(); drawActions();
  if (focus) { page.focus({ preventScroll: true }); scrollTo(0, 0); }
}

function drawFestival(focus) {
  const missing = CHAPTERS.map((c, i) => (c.check && !me.done[i] ? i : 0)).filter(Boolean);
  $("#page").innerHTML = `<h1>${EPILOGUE.title}</h1><div class="tale">${EPILOGUE.tale}</div>` + (missing.length
    ? `<p class="win">Almost there. Pass the check in chapter ${missing.join(", ")} to receive your certificate.</p><div class="row"><button class="go" data-go="${missing[0]}">Go to chapter ${missing[0]}</button></div>`
    : `<h2>Your certificate</h2><label>Your name<input id="name" maxlength="60" autocomplete="name"></label>
      <div class="cert"><p>TrainingRite · DevOps + AI in Action · Lab 1</p><div class="name" id="certName"></div><p>took the Rite Group Hospital (RGH) appointment system from code to live service, and can now:</p><p>${EPILOGUE.learned.join("<br>")}</p><p id="certDate"></p></div>
      <div class="row"><button class="go" data-print>Print or save as PDF</button></div>`);
  if (!missing.length) {
    const input = $("#name"), name = () => { $("#certName").textContent = me.name || "Your name"; };
    input.value = me.name; name(); $("#certDate").textContent = new Date().toLocaleDateString(undefined, { dateStyle: "long" });
    input.oninput = () => { me.name = input.value; save(); name(); };
  }
  if (focus) { $("#page").focus({ preventScroll: true }); scrollTo(0, 0); }
}

async function check(button) {
  const i = me.chapter, box = $("#results");
  button.disabled = true; button.textContent = "Checking the real system…"; box.textContent = "";
  let r;
  try { r = await (await fetch("api/check/" + button.dataset.check, { method: "POST", headers: { "X-Lab-Guide": "1" } })).json(); }
  catch { r = { error: "This page could not reach the lab. Type “make up” in the terminal, then try again." }; }
  if (me.chapter !== i || !box.isConnected) return;
  button.disabled = false; button.textContent = "Check again";
  if (r.error) { box.textContent = r.error; return; }
  const list = document.createElement("ul"); list.className = "results";
  for (const x of r.results) {
    const li = document.createElement("li"); li.className = x.ok ? "" : "bad"; li.textContent = x.text;
    if (!x.ok) { const s = document.createElement("small"); s.textContent = "Try: " + x.hint; li.append(s); }
    list.append(li);
  }
  box.append(list);
  if (r.passed) {
    me.done[i] = true; save(); drawPath();
    box.insertAdjacentHTML("beforeend", `<div class="win">Confirmed: it works in the real system.</div><div class="row"><button class="go" data-go="${i + 1}">Next chapter</button></div>`);
  } else box.insertAdjacentHTML("beforeend", `<p>Not yet, and that is normal. Fix the ✗ lines, or copy one to your AI assistant and ask for help.</p>`);
}

async function copy(button) {
  const text = $("pre", button.parentElement).textContent;
  try { await navigator.clipboard.writeText(text); }
  catch { // some editor previews block the clipboard
    const area = document.createElement("textarea"); area.value = text; document.body.append(area); area.select();
    const ok = document.execCommand("copy"); area.remove();
    if (!ok) { getSelection().selectAllChildren($("pre", button.parentElement)); button.textContent = "Press Ctrl+C"; return; }
  }
  button.textContent = "Copied"; setTimeout(() => { button.textContent = "Copy"; }, 1500);
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset, i = me.chapter;
  const move = (n) => { me.step[i] = n; if (i === 0 && n >= CHAPTERS[0].actions.length) me.done[0] = true; save(); drawActions(); drawPath(); ($("#action") || $("#actions .row"))?.scrollIntoView({ block: "nearest", behavior: "smooth" }); const h = $("#actions h3") || $("#actions .row button"); if (h) { h.tabIndex = h.matches("h3") ? -1 : 0; h.focus({ preventScroll: true }); } };
  if ("go" in d) { me.chapter = +d.go; save(); drawPage(true); }
  else if ("next" in d) move((me.step[i] || 0) + 1);
  else if ("back" in d) move((me.step[i] || 0) - 1);
  else if ("step" in d) move(+d.step);
  else if ("guess" in d) { me.guess[i] = +d.guess; save(); drawGuess(); const why = $("#guess .why"); why.tabIndex = -1; why.focus({ preventScroll: true }); }
  else if ("copy" in d) copy(b);
  else if ("check" in d) check(b);
  else if ("print" in d) print();
});

drawPage();
fetch("api/links").then((r) => r.json()).then((l) => { links = l; if (me.chapter < CHAPTERS.length && (me.step[me.chapter] || 0) < CHAPTERS[me.chapter].actions.length) drawActions(); }).catch(() => {});
poll();
