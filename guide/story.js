/* Draws the town, tells the story and keeps the student's place. */
const $ = (sel, root = document) => root.querySelector(sel);

// ---------- Characters ----------
const FACES = {
  mayor: `<path d="M12 100q0-34 38-34t38 34z" fill="#7a3f9d"/><path d="M30 73l20 16 20-16-7 27H37z" fill="#ffb84d"/>
    <circle cx="50" cy="44" r="25" fill="#c98a5e"/><path d="M24 44q-3-32 26-32t26 32q-8-15-26-15T24 44z" fill="#3a2540"/><circle cx="50" cy="10" r="9" fill="#3a2540"/>
    <circle cx="41" cy="45" r="3" fill="#23264a"/><circle cx="59" cy="45" r="3" fill="#23264a"/><path d="M42 56q8 6 16 0" stroke="#23264a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  pip: `<path d="M50 6v12" stroke="#23264a" stroke-width="4"/><circle cx="50" cy="7" r="5" fill="#e4572e"/>
    <rect x="26" y="18" width="48" height="58" rx="18" fill="#ffb84d" stroke="#23264a" stroke-width="4"/><rect x="33" y="32" width="34" height="22" rx="10" fill="#23264a"/>
    <circle cx="43" cy="43" r="4" fill="#fff"/><circle cx="58" cy="43" r="4" fill="#fff"/><path d="M42 64q8 6 16 0" stroke="#23264a" stroke-width="3" fill="none"/><path d="M38 77l-5 16M62 77l5 16" stroke="#23264a" stroke-width="5"/>`,
  argo: `<rect x="20" y="16" width="60" height="44" rx="10" fill="#e4572e" stroke="#23264a" stroke-width="4"/><circle cx="38" cy="38" r="9" fill="#fff"/><circle cx="62" cy="38" r="9" fill="#fff"/>
    <circle cx="39" cy="39" r="4" fill="#23264a"/><circle cx="61" cy="39" r="4" fill="#23264a"/><path d="M38 53h24" stroke="#23264a" stroke-width="3"/>
    <rect x="28" y="62" width="44" height="32" rx="6" fill="#f08a63" stroke="#23264a" stroke-width="4"/><path d="M36 70h12v16H36zM52 70h12v16H52z" fill="#fff7e6" stroke="#23264a" stroke-width="2"/>`,
  guard: `<path d="M14 100q0-32 36-32t36 32z" fill="#1f7a8c"/><circle cx="50" cy="46" r="23" fill="#e8b48c"/><path d="M24 40q2-28 26-28t26 28z" fill="#8a94b8" stroke="#23264a" stroke-width="3"/>
    <path d="M50 12V2" stroke="#e4572e" stroke-width="7"/><circle cx="42" cy="48" r="3" fill="#23264a"/><circle cx="58" cy="48" r="3" fill="#23264a"/><path d="M35 58q15-10 30 0-6 9-15 3-9 6-15-3z" fill="#5a3825"/>`,
  shade: `<path d="M14 98q-4-84 36-86t36 86q-9-12-18 0-9-12-18 0-9-12-18 0-9-12-18 0z" fill="#463a68"/><path d="M30 40l16 7-14 5zM70 40l-16 7 14 5z" fill="#ffb84d"/><path d="M36 64q14 11 28 0" stroke="#ffb84d" stroke-width="3" fill="none"/>`,
  keeper: `<path d="M12 100q0-32 38-32t38 32z" fill="#e9b949"/><circle cx="50" cy="46" r="24" fill="#8d5a3b"/><path d="M22 40q4-26 28-26t28 26l6 5H16z" fill="#e9b949" stroke="#23264a" stroke-width="3"/>
    <circle cx="42" cy="47" r="3" fill="#fff"/><circle cx="58" cy="47" r="3" fill="#fff"/><path d="M30 54q20 30 40 0-8 6-20 6t-20-6z" fill="#fff"/>`,
};
const NAMES = { mayor: "The mayor", pip: "Pip", argo: "Argo", guard: "Trivy, the harbour guard", shade: "The Shade", keeper: "The lighthouse keeper" };
const face = (who) => `<svg viewBox="0 0 100 100" role="img" aria-label="${NAMES[who]}">${FACES[who]}</svg>`;
const small = (who, x, y, size) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100">${FACES[who]}</svg>`;

// ---------- The living town ----------
const shop = (id, x, awning) => `<g id="${id}" class="thing off"><g>
  <rect x="${x}" y="188" width="84" height="74" fill="#f6d9a8"/><path d="M${x - 8} 190l14-30h72l14 30z" fill="${awning}"/>
  <path class="detail" d="M${x + 12} 160l-6 30h16l3-30zM${x + 42} 160l-3 30h16l-1-30zM${x + 66} 160l5 30h16l-9-30z" fill="#fff" opacity=".75"/>
  <rect class="lamp" x="${x + 10}" y="204" width="32" height="26" rx="3" fill="#ffd27a"/><rect x="${x + 52}" y="206" width="22" height="56" rx="3" fill="#7b4a2d"/>
  <circle class="detail" cx="${x + 70}" cy="236" r="2" fill="#ffd27a"/></g></g>`;
const stars = [[40, 30], [95, 64], [150, 22], [214, 52], [262, 18], [322, 44], [382, 20], [430, 60], [500, 26], [548, 58], [590, 20], [30, 96], [186, 90], [350, 82], [470, 94]]
  .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.5 : 2.4}"/>`).join("");

$("#town").innerHTML = `<svg viewBox="0 38 800 272" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Cloudhaven, showing the state of your lab">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2148"/><stop offset=".7" stop-color="#4a4a93"/><stop offset="1" stop-color="#d98a6a"/></linearGradient><linearGradient id="glow"><stop offset="0" stop-color="#ffe39a" stop-opacity="0"/><stop offset="1" stop-color="#ffe39a" stop-opacity=".6"/></linearGradient><linearGradient id="glowRed"><stop offset="0" stop-color="#ff4b2b" stop-opacity="0"/><stop offset="1" stop-color="#ff4b2b" stop-opacity=".8"/></linearGradient></defs>
  <rect width="800" height="310" fill="url(#sky)"/><g fill="#fff3d0">${stars}</g>
  <circle cx="118" cy="66" r="25" fill="#fff3d0"/><circle cx="108" cy="60" r="22" fill="#262c5a"/>
  <path d="M0 214q110-76 240-18t250-26 310 40v100H0z" fill="#343c78"/><path d="M0 238q160-42 340-8t290 4v76H0z" fill="#3f6b6a"/>
  <path d="M600 246h200v64H590z" fill="#1f7a8c"/><g class="sway" stroke="#7fc4cf" stroke-width="3" stroke-linecap="round"><path d="M625 284h26M690 298h34M750 280h24"/></g>
  <path d="M0 262h612l-18 48H0z" fill="#d9b98a"/><path d="M0 262h612l-3 8H0z" fill="#b8956a"/>

  <g id="beam" class="hide"><path class="beam" d="M728 92L380 42v84z" fill="url(#glow)"/></g>
  <g id="light" class="thing off"><path d="M708 246l9-138h26l9 138z" fill="#fff7e6"/><path class="detail" d="M714 164h31l2 24h-35zM710 214h40l2 22h-44z" fill="#e4572e"/><rect id="lens" x="714" y="84" width="32" height="24" rx="3" fill="#ffd27a"/><path d="M708 84l22-19 22 19z" fill="#23264a"/></g>

  <g id="s3" class="thing off"><path d="M58 262v-66l52-28 52 28v66z" fill="#b5523b"/><path d="M50 200l60-36 60 36-6 8-54-32-54 32z" fill="#6f2f2a"/><rect x="84" y="214" width="52" height="48" fill="#f6d9a8"/><path class="detail" d="M84 214l52 48M136 214l-52 48" stroke="#6f2f2a" stroke-width="4"/><text x="110" y="200" font-size="14" text-anchor="middle" fill="#fff" font-weight="bold">S3</text></g>
  <g id="sqs" class="thing off"><rect x="207" y="230" width="8" height="32" fill="#23264a"/><path d="M190 232v-20q0-13 13-13h18q13 0 13 13v20z" fill="#e4572e"/><rect class="detail" x="198" y="212" width="28" height="4" fill="#23264a"/></g>
  <g id="letter" class="hide"><rect x="198" y="176" width="30" height="20" rx="2" fill="#fff"/><path d="M198 177l15 11 15-11" fill="none" stroke="#23264a" stroke-width="2"/><circle cx="231" cy="176" r="10" fill="#ffb84d"/><text id="letters" x="231" y="180" font-size="12" font-weight="bold" text-anchor="middle" fill="#23264a">0</text></g>
  ${shop("shop1", 268, "#1f7a8c")}${shop("shop2", 372, "#7a3f9d")}
  <g id="argo" class="thing off"><svg x="466" y="204" width="60" height="60" viewBox="0 0 100 100">${FACES.argo}</svg></g>
  <g id="hammer" class="hide"><g class="hammering"><rect x="520" y="206" width="5" height="32" fill="#7b4a2d"/><rect x="511" y="198" width="23" height="12" rx="2" fill="#cfd6ee"/></g></g>
  <g id="shade" class="thing"><g class="sway">${small("shade", 4, 214, 46)}</g></g>
  <g id="gate"><path d="M44 262v-44h6v44z" fill="#5a3825"/><g id="gateOpen"><path d="M6 262v-40l-6-2v46z" fill="#8a5a36"/></g><g id="gateShut" class="hide"><rect x="0" y="216" width="46" height="46" fill="#8a5a36"/><path d="M0 230h46M0 248h46M15 216v46M31 216v46" stroke="#5a3825" stroke-width="3"/><circle cx="38" cy="239" r="5" fill="#ffb84d"/></g></g>
  <g id="ecr" class="thing off"><path d="M560 262h64v10h-64z" fill="#7b4a2d"/><path d="M586 262V176h8v86zM548 176h84v7h-84z" fill="#e9b949"/><path class="detail" d="M556 183v24" stroke="#23264a" stroke-width="2"/></g>
  <g id="box" class="hide"><rect x="536" y="206" width="40" height="27" rx="2" fill="#2b8fd0" stroke="#17324d" stroke-width="2"/><path d="M546 206v27M556 206v27M566 206v27" stroke="#17324d" stroke-width="1.5"/></g>
  <g id="lanterns" class="hide" fill="#ffb84d">${[[60, 130], [168, 118], [240, 92], [322, 118], [410, 96], [500, 130], [560, 100], [640, 128], [300, 60], [450, 50]].map(([x, y]) => `<rect x="${x}" y="${y}" width="13" height="17" rx="5"/>`).join("")}</g>
</svg>`;

let before = {};
function show(id, on, key) {
  const el = $("#" + id);
  if (el.classList.contains("thing")) el.classList.toggle("off", !on); else el.classList.toggle("hide", !on);
  if (on && before[key ?? id] === false && el.firstElementChild) {
    el.classList.remove("pop"); void el.getBoundingClientRect(); el.classList.add("pop");
  }
  before[key ?? id] = !!on;
}

function caption(s) {
  if (s.failed) return "The lab could not start. Type “make up” in the terminal to repair it.";
  if (s.s3 === undefined) return "Looking out of the window…";
  if (!s.ready) return "The town is waking up. " + (s.progress ? "Now: " + s.progress.replace(/^\[.*?\]\s*/, "") : "This takes a few minutes.");
  if (s.alert) return "ALARM! Orders are too slow" + (s.p95 ? `: ${s.p95.toFixed(1)} seconds each.` : ".");
  if (s.connected && s.shops < Math.max(s.wanted, 2)) return `Argo is rebuilding! ${s.shops} of ${s.wanted || 2} shops are open.`;
  if (s.p95 > 0.5) return `The shop is slow: ${s.p95.toFixed(1)} seconds for an order.`;
  if (s.shops) return `${s.shops} shops are open. ` + (s.backGateShut ? "The back gate is locked." : "Something is moving near the back gate…");
  if (s.image) return "A packed box is waiting in the harbour.";
  if (s.s3) return "The warehouse stands. The shops are still missing.";
  return "The lighthouse and the robot are awake. The rest of the town is waiting for you.";
}

function draw(s) {
  show("s3", s.s3); show("sqs", s.sqs); show("ecr", s.ecr); show("box", s.image);
  show("letter", s.sqs && s.letters > 0); $("#letters").textContent = s.letters > 99 ? "99" : s.letters;
  show("shop1", s.shops > 0); show("shop2", s.shops > 1);
  show("argo", s.argo); show("hammer", s.connected && s.shops < Math.max(s.wanted, 2));
  show("light", s.grafana); show("beam", s.grafana);
  show("gateShut", s.backGateShut); show("gateOpen", !s.backGateShut);
  $("#shade").style.opacity = s.backGateShut ? 0 : 1;
  const slow = s.alert || s.p95 > 0.5;
  $("#lens").setAttribute("fill", slow ? "#ff4b2b" : "#ffd27a");
  $("#beam path").setAttribute("fill", slow ? "url(#glowRed)" : "url(#glow)");
  document.querySelectorAll(".lamp").forEach((l) => l.setAttribute("fill", slow ? "#e4572e" : "#ffd27a"));
  const text = caption(s), box = $("#caption");
  if (box.textContent !== text) box.textContent = text;
}

let misses = 0;
async function poll() {
  if (!document.hidden) {
    try { draw(await (await fetch("api/state")).json()); misses = 0; }
    catch { if (++misses > 2) $("#caption").textContent = "The storybook lost touch with the lab. Reload this page. Still lost? Type “make up” in the terminal."; }
  }
  setTimeout(poll, 3000);
}

// ---------- Chapter pictures ----------
const T = (x, y, text, size = 17, fill = "#23264a") => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${fill}" font-weight="bold" font-family="Trebuchet MS, sans-serif">${text}</text>`;
const arrow = (x1, y1, x2, y2, c = "#23264a") => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="5" marker-end="url(#tip)" fill="none"/>`;
const mini = (x, y, c = "#1f7a8c") => `<g><rect x="${x}" y="${y}" width="60" height="48" fill="#f6d9a8"/><path d="M${x - 6} ${y + 2}l10-22h52l10 22z" fill="${c}"/><rect x="${x + 8}" y="${y + 12}" width="20" height="16" fill="#ffb84d"/><rect x="${x + 36}" y="${y + 14}" width="15" height="34" fill="#7b4a2d"/></g>`;
const book = (x, y) => `<g><path d="M${x} ${y}q26-12 52 0 26-12 52 0v66q-26-12-52 0-26-12-52 0z" fill="#fff" stroke="#23264a" stroke-width="3.5"/><path d="M${x + 52} ${y}v66M${x + 12} ${y + 18}h28M${x + 12} ${y + 32}h22M${x + 64} ${y + 18}h28M${x + 64} ${y + 32}h20" stroke="#23264a" stroke-width="3"/></g>`;
const PICTURES = {
  arrive: ["You type a command, and the town changes", "#cfe3e6", `<rect x="50" y="62" width="180" height="112" rx="12" fill="#151a38"/><text x="68" y="104" font-size="20" fill="#ffe6b8" font-family="Consolas, monospace">$ make wait</text><rect x="68" y="122" width="13" height="20" fill="#ffb84d"/>${T(140, 206, "You type")}${arrow(250, 118, 330, 118)}${mini(365, 100)}${mini(445, 100, "#7a3f9d")}${T(435, 206, "The town changes")}${small("pip", 570, 72, 104)}${T(622, 206, "Pip helps")}`],
  test: ["A good order passes. A silly order is stopped", "#f3dfe4", `<rect x="40" y="38" width="150" height="58" rx="8" fill="#fff" stroke="#23264a" stroke-width="3"/>${T(115, 74, "2 lanterns", 20)}<rect x="40" y="136" width="150" height="58" rx="8" fill="#fff" stroke="#e4572e" stroke-width="3"/>${T(115, 172, "−3 lanterns", 20, "#b83a16")}${arrow(200, 67, 290, 90)}${arrow(200, 165, 290, 142)}${small("pip", 305, 58, 120)}${T(365, 206, "The test")}${arrow(438, 90, 520, 67)}${arrow(438, 142, 520, 165)}<circle cx="586" cy="66" r="34" fill="#2f7d5b"/>${T(586, 73, "201", 22, "#fff")}<circle cx="586" cy="166" r="34" fill="#c9431c"/>${T(586, 173, "400", 22, "#fff")}${T(666, 73, "Yes!")}${T(666, 173, "No!")}`],
  blueprint: ["Words on a page become buildings", "#d5def3", `<rect x="40" y="40" width="190" height="140" rx="6" fill="#2b4a9b"/><g stroke="#8fb0ff" stroke-width="1" opacity=".5"><path d="M40 75h190M40 110h190M40 145h190M87 40v140M135 40v140M182 40v140"/></g><g font-family="Consolas, monospace" font-size="17" fill="#fff"><text x="56" y="80">1 warehouse</text><text x="56" y="112">1 letter box</text><text x="56" y="144">1 harbour</text></g>${T(135, 210, "What you want")}${arrow(248, 110, 318, 110)}<path d="M340 150l18-62 22 34 26-52 12 80z" fill="#7a5bd0"/>${T(380, 210, "Terraform")}${arrow(438, 110, 506, 110)}<path d="M530 160v-44l32-20 32 20v44z" fill="#b5523b"/><path d="M618 160v-46q0-10 10-10h12q10 0 10 10v46z" fill="#e4572e"/><path d="M682 160V80h6v80zM662 80h48v6h-48z" fill="#b98616"/>${T(616, 210, "What you get")}`],
  box: ["One box holds the whole shop, and the guard scans it", "#f6e3b9", `${mini(48, 104)}${T(78, 206, "The shop")}${arrow(130, 122, 190, 122)}<rect x="214" y="58" width="190" height="112" rx="6" fill="#2b8fd0" stroke="#17324d" stroke-width="4"/><g fill="#d7eefc"><rect x="228" y="72" width="162" height="22" rx="4"/><rect x="228" y="102" width="162" height="22" rx="4"/><rect x="228" y="132" width="162" height="22" rx="4"/></g>${T(309, 88, "The program", 14)}${T(309, 118, "Its parts", 14)}${T(309, 148, "Python", 14)}${T(309, 206, "One box")}${arrow(420, 122, 484, 122)}${small("guard", 500, 58, 118)}${T(560, 206, "Trivy scans it")}<circle cx="668" cy="116" r="32" fill="#2f7d5b"/><path d="M653 116l11 12 20-25" stroke="#fff" stroke-width="7" fill="none"/>`],
  loop: ["Argo reads the book and repairs the town, again and again", "#dcebdc", `${book(48, 76)}${T(100, 206, "The book says 2")}${arrow(172, 92, 262, 92)}${T(216, 76, "reads", 15)}${small("argo", 284, 50, 126)}${T(347, 206, "Argo compares")}${arrow(432, 92, 520, 92)}${T(474, 76, "repairs", 15)}${mini(548, 92)}<g stroke="#23264a" stroke-width="3" stroke-dasharray="6 5" fill="none"><rect x="636" y="92" width="60" height="48"/><path d="M630 94l10-22h52l10 22z"/></g>${T(622, 206, "The town has 1")}<path d="M548 158Q420 192 400 158" stroke="#23264a" stroke-width="4" fill="none" stroke-dasharray="3 8" marker-end="url(#tip)"/>`],
  gate: ["A guarded front gate, and an open back gate", "#dbd3ea", `${small("guard", 40, 70, 104)}<path d="M160 176V84q0-22 24-22t24 22v92z" fill="#5a3825"/><path d="M172 100h24M172 126h24M172 152h24" stroke="#ffb84d" stroke-width="4"/>${T(124, 208, "Front gate: guarded")}<path d="M216 176h100v-64H216zM468 176h72v-64h-72z" fill="#a79bbd"/>${mini(362, 118)}<path d="M316 176h152" stroke="#23264a" stroke-width="4"/><path d="M540 176V84q0-22 24-22t24 22v92" fill="none" stroke="#5a3825" stroke-width="7"/>${arrow(440, 146, 600, 146, "#c9431c")}${small("shade", 616, 72, 104)}${T(622, 208, "Back gate: wide open", 17, "#b83a16")}`],
  graph: ["When waiting time crosses the line, the alarm rings", "#fbdfcc", `<path d="M60 34v140h430" stroke="#23264a" stroke-width="4" fill="none"/><path d="M60 104h430" stroke="#c9431c" stroke-width="3" stroke-dasharray="9 7"/>${T(126, 96, "0.5 seconds", 15, "#b83a16")}<path d="M62 160q80-6 130-6t70-60 60-44 70 0" stroke="#1f7a8c" stroke-width="6" fill="none"/><path d="M392 50q34 2 46 60t50 48" stroke="#2f7d5b" stroke-width="6" fill="none"/>${T(190, 200, "New version")}${T(440, 200, "Turn back a page")}<circle cx="392" cy="50" r="9" fill="#23264a"/>${small("keeper", 548, 48, 130)}${T(614, 206, "“Too slow!”")}`],
};
const picture = (key) => {
  const [label, bg, body] = PICTURES[key];
  return `<div class="picture"><svg viewBox="0 0 740 226" role="img" aria-label="${label}"><defs><marker id="tip" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0l10 5-10 5z" fill="#23264a"/></marker></defs><rect width="740" height="226" fill="${bg}"/>${body}</svg></div>`;
};

// ---------- The student's place in the story ----------
const KEY = "cloudhaven-lab1";
let me = { chapter: 0, step: {}, done: {}, guess: {}, name: "" };
try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* start fresh */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch { /* private window */ } };
let links = {};
// Inside a VS Code panel, links and printing are blocked
const FRAMED = window.self === window.top ? "" : `<p class="win">Please open this storybook in its own browser tab. Links do not work in here. Click the <b>Ports</b> tab at the bottom of the window, then the <b>globe</b> next to “Storybook”.</p>`;
const WHERE = { terminal: "In the terminal", editor: "In the editor", browser: "In your browser", ai: "Ask Pip (AI chat)" };
const LINK_TEXT = { shop: "Open the shop", argo: "Open Argo CD", grafana: "Open Grafana", prometheus: "Open the alarm page" };
const escape = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

function drawPath() {
  $("#path").innerHTML = CHAPTERS.map((c, i) => `<button data-go="${i}" class="${me.done[i] ? "done" : ""}" ${me.chapter === i ? 'aria-current="page"' : ""}>${i}. ${c.short}</button>`).join("")
    + `<button data-go="${CHAPTERS.length}" ${me.chapter === CHAPTERS.length ? 'aria-current="page"' : ""}>Festival</button>`;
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
  if (!c.check) return `<div class="win">The town is awake, and so are you.</div><div class="row"><button class="go" data-go="${i + 1}">Turn the page</button></div>`;
  return `<h2>Ask the town if it worked</h2><p>This looks at your real lab, not at what you clicked.</p>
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
  $("#guess").innerHTML = `<h2>Take a guess</h2><p>${g.q}</p>${g.a.map((a, k) => `<button data-guess="${k}" ${done ? "disabled" : ""} class="${done && k === g.right ? "right" : done && k === picked ? "wrong" : ""}">${a}</button>`).join("")}
    ${done ? `<div class="why"><b>${picked === g.right ? "Yes!" : "Good try."}</b> ${g.why}</div>` : ""}`;
}

function drawPage(focus) {
  drawPath();
  const i = me.chapter, page = $("#page");
  show("lanterns", i === CHAPTERS.length);
  if (i === CHAPTERS.length) return drawFestival(focus);
  const c = CHAPTERS[i];
  page.innerHTML = `${FRAMED}<h1>${c.title}</h1><div class="says">${face(c.who)}<div class="bubble">${c.says}</div></div><div class="tale">${c.tale}</div>${picture(c.picture)}
    <p class="means"><b>In real life:</b> ${c.means}</p><div id="guess" class="guess"></div><h2>Your turn</h2><div id="actions"></div>`;
  drawGuess(); drawActions();
  if (focus) { page.focus({ preventScroll: true }); scrollTo(0, 0); }
}

function drawFestival(focus) {
  const missing = CHAPTERS.map((c, i) => (c.check && !me.done[i] ? i : 0)).filter(Boolean);
  $("#page").innerHTML = `<h1>${EPILOGUE.title}</h1><div class="tale">${EPILOGUE.tale}</div>` + (missing.length
    ? `<p class="win">Almost there. Pass the check in chapter ${missing.join(", ")} to receive your certificate.</p><div class="row"><button class="go" data-go="${missing[0]}">Go to chapter ${missing[0]}</button></div>`
    : `<h2>Your certificate</h2><label>Your name<input id="name" maxlength="60" autocomplete="name"></label>
      <div class="cert"><p>TrainingRite · DevOps + AI in Action · Lab 1</p><div class="name" id="certName"></div><p>kept Cloudhaven running through festival night, and can now:</p><p>${EPILOGUE.learned.join("<br>")}</p><p id="certDate"></p></div>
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
  button.disabled = true; button.textContent = "Looking around the town…"; box.textContent = "";
  let r;
  try { r = await (await fetch("api/check/" + button.dataset.check, { method: "POST", headers: { "X-Storybook": "1" } })).json(); }
  catch { r = { error: "The storybook could not reach the lab. Type “make up” in the terminal, then try again." }; }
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
    box.insertAdjacentHTML("beforeend", `<div class="win">It worked, and the town proves it.</div><div class="row"><button class="go" data-go="${i + 1}">Turn the page</button></div>`);
  } else box.insertAdjacentHTML("beforeend", `<p>Not yet, and that is normal. Fix the ✗ lines, or copy one to Pip and ask for help.</p>`);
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
  const move = (n) => { me.step[i] = n; if (i === 0 && n >= CHAPTERS[0].actions.length) me.done[0] = true; save(); drawActions(); drawPath(); ($("#action") || $("#actions .row"))?.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
  if ("go" in d) { me.chapter = +d.go; save(); drawPage(true); }
  else if ("next" in d) move((me.step[i] || 0) + 1);
  else if ("back" in d) move((me.step[i] || 0) - 1);
  else if ("step" in d) move(+d.step);
  else if ("guess" in d) { me.guess[i] = +d.guess; save(); drawGuess(); }
  else if ("copy" in d) copy(b);
  else if ("check" in d) check(b);
  else if ("print" in d) print();
});

drawPage();
fetch("api/links").then((r) => r.json()).then((l) => { links = l; if (me.chapter < CHAPTERS.length && (me.step[me.chapter] || 0) < CHAPTERS[me.chapter].actions.length) drawActions(); }).catch(() => {});
poll();
