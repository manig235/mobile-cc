"use strict";

/* ------------------------------------------------------------ basics */
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const coarse = matchMedia("(pointer: coarse)").matches;
const NAME_RE = /^[A-Za-z0-9_-]{1,40}$/;

const svg = (d, extra = "") => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
const I = {
  chevronR: svg('<path d="M9.5 6l6 6-6 6"/>'),
  back: svg('<path d="M15 5l-7 7 7 7"/>'),
  refresh: svg('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4h-4"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  more: svg('<circle cx="5.5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.4" fill="currentColor" stroke="none"/>'),
  clip: svg('<path d="M20.5 11.2l-8.3 8.3a5 5 0 0 1-7.1-7.1l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/>'),
  send: svg('<path d="M12 19V5.5M6 11l6-6 6 6"/>', 'stroke-width="2.2"'),
  terminal: svg('<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M7.5 10l3 2.5-3 2.5M13 15.5h4"/>'),
  sparkle: svg('<path d="M12 3.5l1.7 5.2 5.3 1.8-5.3 1.8L12 17.5l-1.7-5.2L5 10.5l5.3-1.8z" fill="currentColor" stroke="none"/><path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" stroke="none"/>'),
  fontDown: svg('<path d="M3.5 18l4-11 4 11M5 14h5"/><path d="M15 12.5h6"/>'),
  fontUp: svg('<path d="M3.5 18l4-11 4 11M5 14h5"/><path d="M15 12.5h6M18 9.5v6"/>'),
  trash: svg('<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l.8 11.2A2 2 0 0 0 9.3 20h5.4a2 2 0 0 0 2-1.8L17.5 7M9 7V4.5h6V7"/>'),
  open: svg('<path d="M14 4.5h5.5V10M19.5 4.5L11 13"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>'),
  text: svg('<path d="M4.5 6h15M4.5 10h15M4.5 14h10M4.5 18h7"/>'),
  check: svg('<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="M8 12.3l2.7 2.7L16 9.7" stroke="#1b1c1e" stroke-width="2"/>'),
  upload: svg('<path d="M12 15.5V4.5M7 9l5-5 5 5"/><path d="M4.5 15v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V15"/>'),
  down: svg('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  folder: svg('<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'),
  file: svg('<path d="M13.5 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z"/><path d="M13.5 3.5V9H19"/>'),
  image: svg('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 15.5l-4.5-4.5-8.5 8.5"/>'),
  android: svg('<path d="M5.5 16.5v-4a6.5 6.5 0 0 1 13 0v4z"/><path d="M8 7.5L6.5 5M16 7.5L17.5 5"/><circle cx="9.5" cy="12.5" r=".9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12.5" r=".9" fill="currentColor" stroke="none"/>'),
  alert: svg('<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="M12 7.5v5.5M12 16.2v.3" stroke="#1b1c1e" stroke-width="2.2"/>'),
};

function setIcon(sel, icon) { $(sel).innerHTML = icon; }
setIcon("#btn-refresh", I.refresh);
setIcon("#btn-files", I.folder);
setIcon("#btn-files-back", I.back);
setIcon("#btn-files-refresh", I.refresh);
setIcon("#btn-files-upload", I.upload);
setIcon("#btn-back", I.back);
setIcon("#btn-font-down", I.fontDown);
setIcon("#reader-bottom", I.down);
setIcon("#btn-font-up", I.fontUp);
setIcon("#btn-term-more", I.more);
setIcon("#btn-attach", I.clip);
setIcon("#btn-send", I.send);
$("#btn-new").innerHTML = I.plus + "<span>New session</span>";

const state = {
  sessions: [],
  accounts: null,
  current: null,
  fromHome: false,
  fontSize: Math.min(20, Math.max(9, +localStorage.getItem("fontSize") || (coarse ? 12 : 14))),
  pendingShare: null,
  reader: localStorage.getItem("view") === "reader",
};

async function api(path, opts = {}) {
  const headers = opts.body && !(opts.body instanceof FormData) ? { "Content-Type": "application/json" } : {};
  const res = await fetch(path, { ...opts, headers: { ...headers, ...(opts.headers || {}) } });
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) throw new Error((data && data.detail) || `${res.status} ${res.statusText}`);
  return data;
}

function ago(t) {
  const s = Date.now() / 1000 - t;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function buzz() { if (navigator.vibrate) navigator.vibrate(8); }

/* keep layout matched to the visible viewport (soft keyboard) */
function setAppHeight() {
  const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  document.documentElement.style.setProperty("--app-h", `${Math.round(h)}px`);
  window.scrollTo(0, 0);
}
(window.visualViewport || window).addEventListener("resize", setAppHeight);
setAppHeight();

/* ------------------------------------------------------------ toast */
let toastTimer;
function toast(msg, kind = "normal", ms = 2600) {
  const el = $("#toast");
  el.className = kind;
  el.innerHTML = (kind === "positive" ? I.check : kind === "negative" || kind === "cautionary" ? I.alert : "") + "<span></span>";
  $("span", el).textContent = msg;
  requestAnimationFrame(() => el.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), ms);
}

/* ------------------------------------------------------------ sheets */
let openSheetEl = null;
function openSheet(el) {
  closeSheet(true);
  openSheetEl = el;
  el.style.transform = "";
  $("#scrim").classList.add("open");
  requestAnimationFrame(() => el.classList.add("open"));
}
function closeSheet(instant) {
  if (!openSheetEl) return;
  const el = openSheetEl;
  openSheetEl = null;
  el.classList.remove("open");
  el.style.transform = "";
  $("#scrim").classList.remove("open");
  if (instant) el.style.transition = "none", requestAnimationFrame(() => (el.style.transition = ""));
}
$("#scrim").addEventListener("click", () => closeSheet());
document.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeSheet(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && openSheetEl) closeSheet(); });

// drag the handle / header down to dismiss
document.querySelectorAll(".sheet").forEach((sheet) => {
  let y0 = null, dy = 0;
  const start = (e) => { y0 = e.touches[0].clientY; dy = 0; sheet.style.transition = "none"; };
  const move = (e) => {
    if (y0 === null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    sheet.style.transform = `translateY(${dy}px)`;
  };
  const end = () => {
    if (y0 === null) return;
    y0 = null;
    sheet.style.transition = "";
    if (dy > 90) closeSheet(); else sheet.style.transform = "";
  };
  for (const part of sheet.querySelectorAll(".handle, .sheet-head")) {
    part.addEventListener("touchstart", start, { passive: true });
    part.addEventListener("touchmove", move, { passive: true });
    part.addEventListener("touchend", end);
  }
});

/** Generic menu / confirm sheet. items: [{icon,label,negative,onClick}], actions: [{label,cls,onClick}] */
function menu({ title, desc = "", items = [], actions = [], bodyHTML = "" }) {
  $("#menu-title").textContent = title;
  $("#menu-desc").textContent = desc;
  $("#menu-desc").hidden = !desc;
  const body = $("#menu-body");
  body.innerHTML = bodyHTML;
  items.forEach((it) => {
    const b = document.createElement("button");
    b.className = "cell pressable" + (it.negative ? " negative" : "");
    b.innerHTML = `<div class="lead">${it.icon || ""}</div><div class="body"><div class="label"><span></span></div>${it.desc ? '<div class="desc"></div>' : ""}</div>`;
    $(".label span", b).textContent = it.label;
    if (it.desc) $(".desc", b).textContent = it.desc;
    b.addEventListener("click", () => { closeSheet(true); it.onClick(); });
    body.appendChild(b);
  });
  const act = $("#menu-actions");
  act.innerHTML = "";
  act.hidden = !actions.length;
  actions.forEach((a) => {
    const b = document.createElement("button");
    b.className = `btn lg ${a.cls || "outlined assistive"}`;
    b.textContent = a.label;
    b.addEventListener("click", () => (a.onClick ? a.onClick(b) : closeSheet()));
    act.appendChild(b);
  });
  openSheet($("#sheet-menu"));
}

/* ------------------------------------------------------------ home */
async function loadSessions() {
  try {
    const { sessions } = await api("/api/sessions");
    state.sessions = sessions;
    renderSessions();
    updateTermSubtitle();
  } catch (err) {
    $("#sessions").innerHTML = `<div class="empty"><div class="t-headline2">Can't reach the server</div><div class="t-body2"></div></div>`;
    $("#sessions .t-body2").textContent = err.message;
  }
}

function renderSessions() {
  const box = $("#sessions");
  if (!state.sessions.length) {
    box.innerHTML = `<div class="list"><div class="empty"><div class="t-headline2">No sessions yet</div><div class="t-body2">Start one with “New session”.</div></div></div>`;
    return;
  }
  box.innerHTML = `<div class="list">${state.sessions.map((s) => {
    const isClaude = s.command === "claude";
    const st = isClaude && s.status ? s.status : null;
    const desc = [s.path, s.command, ago(st && st.state !== "running" ? st.ts : s.activity)].filter(Boolean).map(esc).join(" · ");
    const STATUS = {
      running: ['<span class="badge running"><i></i>Running</span>'],
      done: ['<span class="badge positive">Done</span>'],
      waiting: ['<span class="badge cautionary">Needs approval</span>'],
      idle: ['<span class="badge neutral">Stopped</span>'],
    };
    const badge = st && STATUS[st.state] ? STATUS[st.state][0] : "";
    const preview = st && st.message && (st.state === "done" || st.state === "waiting") ? `<div class="preview">${esc(st.message)}</div>` : "";
    return `<div class="cell pressable" role="button" tabindex="0" data-name="${esc(s.name)}">
      <div class="lead${isClaude ? " claude" : ""}">${isClaude ? I.sparkle : I.terminal}</div>
      <div class="body">
        <div class="label"><span>${esc(s.name)}</span>${badge}${s.attached ? `<span class="badge neutral">${s.attached > 1 ? `${s.attached} attached` : "Attached"}</span>` : ""}</div>
        <div class="desc">${desc}</div>${preview}
      </div>
      <button class="icon-btn trail" data-more aria-label="Options for ${esc(s.name)}">${I.more}</button>
    </div>`;
  }).join("")}</div>`;
}

$("#sessions").addEventListener("click", (e) => {
  const cell = e.target.closest(".cell[data-name]");
  if (!cell) return;
  const name = cell.dataset.name;
  if (e.target.closest("[data-more]")) sessionMenu(name);
  else openSession(name);
});
$("#sessions").addEventListener("keydown", (e) => {
  const cell = e.target.closest(".cell[data-name]");
  if (cell && e.key === "Enter") openSession(cell.dataset.name);
});

function sessionMenu(name) {
  const s = state.sessions.find((x) => x.name === name);
  menu({
    title: name,
    desc: s ? `${s.path} · ${s.command}` : "",
    items: [
      { icon: I.open, label: "Open", onClick: () => openSession(name) },
      { icon: I.trash, label: "End session", negative: true, onClick: () => confirmKill(name) },
    ],
  });
}

function confirmKill(name) {
  menu({
    title: `End “${name}”?`,
    desc: "This kills the tmux session and everything running in it, including Claude. It can't be undone.",
    actions: [
      { label: "Cancel" },
      {
        label: "End session", cls: "solid negative",
        onClick: async (btn) => {
          btn.classList.add("loading");
          try {
            await api(`/api/sessions/${encodeURIComponent(name)}`, { method: "DELETE" });
            closeSheet();
            toast(`Ended ${name}`, "positive");
            if (state.current === name) goHome(); else loadSessions();
          } catch (err) {
            btn.classList.remove("loading");
            toast(err.message, "negative");
          }
        },
      },
    ],
  });
}

async function loadAccounts() {
  try {
    const { accounts } = await api("/api/accounts");
    state.accounts = accounts;
  } catch { state.accounts = []; }
  renderAccounts();
}

function meter(label, pct) {
  if (pct == null) return "";
  const cls = pct >= 90 ? "full" : pct >= 70 ? "warn" : "";
  return `<span class="meter ${cls}">${label} <i><b style="width:${Math.min(100, pct)}%"></b></i> ${Math.round(pct)}%</span>`;
}

function renderAccounts() {
  const list = state.accounts || [];
  $("#accounts").hidden = $("#accounts-label").hidden = !list.length;
  $("#accounts").innerHTML = list.map((a) => `
    <div class="cell">
      <div class="lead${a.active ? " claude" : ""}"><span class="t-label1" style="font-weight:700">${a.number}</span></div>
      <div class="body">
        <div class="label"><span>${esc(a.label)}</span>${a.plan ? `<span class="badge neutral">${esc(a.plan)}</span>` : ""}${a.active ? '<span class="badge brand">Active</span>' : ""}</div>
        <div class="usage">${meter("5h", a.fiveHour)}${meter("7d", a.sevenDay)}</div>
      </div>
    </div>`).join("");
}

$("#btn-refresh").addEventListener("click", () => { buzz(); loadSessions(); loadAccounts(); });

/* ------------------------------------------------------------ new session */
const form = { dir: $("#new-dir"), name: $("#new-name"), nameTouched: false, account: "auto" };

const baseName = (p) => p.replace(/\/+$/, "").split("/").pop().replace(/^~$/, "").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

function uniqueName(n) {
  if (!n) return "";
  const taken = new Set(state.sessions.map((s) => s.name));
  if (!taken.has(n)) return n;
  for (let i = 2; i < 100; i++) if (!taken.has(`${n}-${i}`)) return `${n}-${i}`;
  return n;
}

function validateNew() {
  const name = form.name.value.trim();
  const msg = $("#new-name-msg");
  const field = $("#new-name-field");
  let ok = NAME_RE.test(name);
  msg.className = "message";
  field.classList.remove("invalid");
  if (name && !ok) {
    msg.textContent = "Letters, numbers, - and _ only (max 40).";
    msg.classList.add("negative"); field.classList.add("invalid");
  } else if (state.sessions.some((s) => s.name === name)) {
    ok = false;
    msg.textContent = "A session with this name already exists.";
    msg.classList.add("negative"); field.classList.add("invalid");
  } else {
    msg.textContent = "Letters, numbers, - and _ only.";
  }
  $("#btn-create").disabled = !ok || !form.dir.value.trim();
  return ok;
}

function renderAccountChips() {
  const opts = [{ id: "auto", label: "Claude", meta: "auto account" }];
  (state.accounts || []).forEach((a) => opts.push({ id: String(a.number), label: `Claude #${a.number}`, meta: a.label }));
  opts.push({ id: "shell", label: "Shell only" });
  $("#account-chips").innerHTML = opts.map((o) => `<button type="button" class="chip" data-acc="${esc(o.id)}" aria-pressed="${o.id === form.account}">${esc(o.label)}${o.meta ? ` <span class="meta">${esc(o.meta)}</span>` : ""}</button>`).join("");
  const hint = {
    auto: "Runs cswap run: the folder's mapped account, or your default.",
    shell: "A plain login shell, no Claude.",
  };
  $("#account-msg").textContent = hint[form.account] || `Runs cswap run ${form.account}.`;
}
$("#account-chips").addEventListener("click", (e) => {
  const chip = e.target.closest("[data-acc]");
  if (!chip) return;
  form.account = chip.dataset.acc;
  renderAccountChips();
});

function setDir(dir) {
  form.dir.value = dir;
  if (!form.nameTouched) form.name.value = uniqueName(baseName(dir));
  validateNew();
}

async function openNewSession() {
  form.nameTouched = false;
  form.account = "auto";
  form.dir.value = "~";
  form.name.value = "";
  renderAccountChips();
  validateNew();
  $("#dir-chips").innerHTML = "";
  openSheet($("#sheet-new"));
  try {
    const { dirs } = await api("/api/dirs");
    $("#dir-chips").innerHTML = dirs.map((d) => `<button type="button" class="chip" data-dir="${esc(d)}">${esc(d)}</button>`).join("");
  } catch { /* chips are optional */ }
  if (state.accounts === null) loadAccounts().then(renderAccountChips);
}

$("#btn-new").addEventListener("click", openNewSession);
$("#dir-chips").addEventListener("click", (e) => { const c = e.target.closest("[data-dir]"); if (c) setDir(c.dataset.dir); });
form.dir.addEventListener("input", () => { if (!form.nameTouched) form.name.value = uniqueName(baseName(form.dir.value)); validateNew(); });
form.name.addEventListener("input", () => { form.nameTouched = form.name.value.length > 0; validateNew(); });
$("#form-new").addEventListener("submit", (e) => { e.preventDefault(); if (!$("#btn-create").disabled) createSession(); });

async function createSession() {
  if (!validateNew()) return;
  const btn = $("#btn-create");
  btn.classList.add("loading");
  try {
    const { name } = await api("/api/sessions", {
      method: "POST",
      body: JSON.stringify({ name: form.name.value.trim(), dir: form.dir.value.trim(), account: form.account }),
    });
    closeSheet();
    await loadSessions();
    openSession(name);
  } catch (err) {
    toast(err.message, "negative", 4000);
  } finally {
    btn.classList.remove("loading");
  }
}
$("#btn-create").addEventListener("click", createSession);

/* ------------------------------------------------------------ terminal */
let term = null, fit = null, ws = null, retry = 0, retryTimer = null, wantConnected = false, scrolled = false;

const fontsReady = Promise.race([
  Promise.all([document.fonts.load("14px D2Coding"), document.fonts.load("bold 14px D2Coding")]),
  new Promise((r) => setTimeout(r, 2500)),
]);

function initTerm() {
  if (term) return;
  term = new Terminal({
    fontFamily: '"D2Coding", ui-monospace, "SF Mono", Menlo, monospace',
    fontSize: state.fontSize,
    lineHeight: 1.05,
    cursorBlink: false,
    scrollback: 0,
    allowProposedApi: true,
    macOptionIsMeta: true,
    theme: {
      background: "#171719", foreground: "#E1E2E4", cursor: "#3385FF", cursorAccent: "#171719",
      selectionBackground: "rgba(51,133,255,0.35)",
      black: "#292A2D", red: "#FF6363", green: "#1ED45A", yellow: "#FFA938",
      blue: "#3385FF", magenta: "#B98CFF", cyan: "#2BC4E0", white: "#DBDCDF",
      brightBlack: "#70737C", brightRed: "#FF8C8C", brightGreen: "#49E57D", brightYellow: "#FFC06E",
      brightBlue: "#69A5FF", brightMagenta: "#D3B5FF", brightCyan: "#72DCF0", brightWhite: "#F7F7F8",
    },
  });
  fit = new FitAddon.FitAddon();
  term.loadAddon(fit);
  term.open($("#term"));
  // On phones, typing goes through the composer (proper IME for Korean etc.).
  // Tapping the terminal must not pop the soft keyboard; hardware keyboards still work.
  if (coarse && term.textarea) term.textarea.setAttribute("inputmode", "none");
  term.onData((d) => { exitScroll(); send({ t: "i", d }); });
  term.onResize(({ cols, rows }) => send({ t: "r", cols, rows }));
  new ResizeObserver(() => fitSoon()).observe($("#term-wrap"));
  initScrollGesture();
}

let fitRaf = 0;
function fitSoon() {
  if (!term || !$("#view-term").classList.contains("active")) return;
  cancelAnimationFrame(fitRaf);
  fitRaf = requestAnimationFrame(() => { try { fit.fit(); } catch { /* hidden */ } });
}

function send(msg) { if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg)); }
function sendInput(d) { exitScroll(); send({ t: "i", d }); if (state.reader) setTimeout(() => loadReader(), 250); }

function setStatus(text, dotColor) {
  const el = $("#term-status");
  el.classList.toggle("show", !!text);
  if (text) $("#term-status-text").textContent = text;
  $(".dot", el).style.background = dotColor || "#ffa938";
}

function connect(name) {
  clearTimeout(retryTimer);
  if (ws) { const old = ws; ws = null; old.close(); }
  wantConnected = true;
  try { fit.fit(); } catch { /* not laid out yet */ }
  const proto = location.protocol === "https:" ? "wss" : "ws";
  const sock = new WebSocket(`${proto}://${location.host}/ws/${encodeURIComponent(name)}?cols=${term.cols}&rows=${term.rows}`);
  sock.binaryType = "arraybuffer";
  ws = sock;
  setStatus(retry ? "Reconnecting…" : "Connecting…");
  sock.onopen = () => {
    if (ws !== sock) return;
    retry = 0;
    scrolled = false;
    setStatus(null);
    term.reset();
    send({ t: "r", cols: term.cols, rows: term.rows });
  };
  sock.onmessage = (e) => { if (ws === sock) term.write(new Uint8Array(e.data)); };
  sock.onclose = async (e) => {
    if (ws !== sock) return;
    ws = null;
    if (!wantConnected || state.current !== name) return;
    if (e.code === 4404 || e.code === 4000) {
      await loadSessions();
      if (!state.sessions.some((s) => s.name === name)) {
        toast(`Session “${name}” has ended`, "cautionary");
        goHome();
        return;
      }
    }
    const delay = Math.min(1000 * 2 ** retry, 10000);
    retry++;
    setStatus("Disconnected · tap to retry", "#ff6363");
    retryTimer = setTimeout(() => state.current === name && connect(name), delay);
  };
}

function disconnect() {
  wantConnected = false;
  clearTimeout(retryTimer);
  if (ws) { const old = ws; ws = null; old.close(); }
}

$("#term-status").addEventListener("click", () => {
  if (scrolled) { exitScroll(); return; }
  if (state.current && !ws) { retry = 0; connect(state.current); }
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (state.current && wantConnected && (!ws || ws.readyState > WebSocket.OPEN)) { retry = 0; connect(state.current); }
  if (!state.current) { loadSessions(); }
});

/* swipe on the terminal = scroll tmux history (copy mode) */
function initScrollGesture() {
  const wrap = $("#term-wrap");
  let y = null, acc = 0, pending = 0, timer = null;
  const flush = () => { timer = null; if (pending) send({ t: "s", n: pending }); pending = 0; };
  wrap.addEventListener("touchstart", (e) => { y = null; if (!state.reader && e.touches.length === 1) { y = e.touches[0].clientY; acc = 0; } }, { passive: true });
  wrap.addEventListener("touchmove", (e) => {
    if (y === null || e.touches.length !== 1) return;
    const ny = e.touches[0].clientY;
    acc += ny - y;
    y = ny;
    const lineH = state.fontSize * 1.25;
    const n = Math.trunc(acc / lineH);
    if (n) {
      acc -= n * lineH;
      pending += n;
      if (n > 0 && !scrolled) { scrolled = true; setStatus("Viewing history · tap to return", "#3385ff"); }
      if (!timer) timer = setTimeout(flush, 50);
    }
    e.preventDefault();
  }, { passive: false });
  wrap.addEventListener("touchend", () => { y = null; });
}

function exitScroll() {
  if (!scrolled) return;
  scrolled = false;
  send({ t: "s", n: 0 });
  if ($("#term-status-text").textContent.startsWith("Viewing")) setStatus(null);
}

/* key bar */
const KEYS = [
  ["Esc", "\x1b"], ["⇧Tab", "\x1b[Z"], ["↑", "\x1b[A"], ["↓", "\x1b[B"], ["⏎", "\r", "accent"],
  ["←", "\x1b[D"], ["→", "\x1b[C"], ["Tab", "\t"], ["^C", "\x03"],
  ["1", "1"], ["2", "2"], ["3", "3"], ["/", "/"], ["^O", "\x0f"], ["^R", "\x12"],
];
$("#keybar").innerHTML = KEYS.map(([label, , cls], i) => `<button class="key ${cls || ""}" data-key="${i}">${esc(label)}</button>`).join("");
// keep focus (and the soft keyboard) in the composer while tapping keys
for (const sel of ["#keybar", "#btn-send"]) {
  $(sel).addEventListener("pointerdown", (e) => e.preventDefault());
  $(sel).addEventListener("mousedown", (e) => e.preventDefault());
}
$("#keybar").addEventListener("click", (e) => {
  const k = e.target.closest("[data-key]");
  if (!k) return;
  buzz();
  sendInput(KEYS[+k.dataset.key][1]);
});

/* composer */
const compose = $("#compose");
function growCompose() {
  compose.style.height = "auto";
  compose.style.height = `${Math.min(compose.scrollHeight, 132)}px`;
}
compose.addEventListener("input", () => {
  growCompose();
  if (state.current) localStorage.setItem(`draft:${state.current}`, compose.value);
});
compose.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing && !coarse) { e.preventDefault(); sendCompose(true); }
});

function sendCompose(withEnter) {
  const text = compose.value;
  if (text) {
    // bracketed paste: newlines stay in the prompt, image paths become attachments
    sendInput(`\x1b[200~${text}\x1b[201~`);
    compose.value = "";
    growCompose();
    if (state.current) localStorage.removeItem(`draft:${state.current}`);
  }
  if (withEnter) setTimeout(() => sendInput("\r"), text ? 80 : 0);
  buzz();
}

// tap = send with Enter, hold = insert without Enter
(() => {
  const btn = $("#btn-send");
  let holdTimer = null, held = false;
  btn.addEventListener("pointerdown", () => {
    held = false;
    holdTimer = setTimeout(() => {
      held = true;
      if (compose.value) { sendCompose(false); toast("Inserted without sending"); }
    }, 500);
  });
  const cancel = () => clearTimeout(holdTimer);
  btn.addEventListener("pointerup", cancel);
  btn.addEventListener("pointerleave", cancel);
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
  btn.addEventListener("click", () => { if (!held) sendCompose(true); held = false; });
})();

function insertAtCursor(text) {
  const start = compose.selectionStart ?? compose.value.length;
  const end = compose.selectionEnd ?? compose.value.length;
  const before = compose.value.slice(0, start);
  const pad = before && !/\s$/.test(before) ? " " : "";
  compose.value = before + pad + text + compose.value.slice(end);
  const pos = (before + pad + text).length;
  compose.setSelectionRange(pos, pos);
  growCompose();
  if (state.current) localStorage.setItem(`draft:${state.current}`, compose.value);
}

/* attachments */
async function shrinkImage(file) {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type) || !window.createImageBitmap) return file;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const max = 2048;
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 3.5e6 && file.type !== "image/heic" && file.type !== "image/heif") return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.88));
    if (!blob) return file;
    return new File([blob], (file.name || "image").replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch { return file; }
}

async function uploadFiles(files) {
  const list = [...files];
  for (const [i, raw] of list.entries()) {
    toast(list.length > 1 ? `Uploading ${i + 1} of ${list.length}…` : "Uploading…", "normal", 60000);
    try {
      const file = await shrinkImage(raw);
      const fd = new FormData();
      fd.append("file", file, file.name || "pasted.png");
      const { path } = await api("/api/upload", { method: "POST", body: fd });
      insertAtCursor(path + " ");
    } catch (err) {
      toast(err.message, "negative", 4000);
      return;
    }
  }
  toast(list.length > 1 ? `${list.length} files attached` : "Attached · path added to your message", "positive");
}

$("#btn-attach").addEventListener("click", () => $("#file-input").click());
$("#file-input").addEventListener("change", (e) => { if (e.target.files.length) uploadFiles(e.target.files); e.target.value = ""; });
compose.addEventListener("paste", (e) => {
  const files = [...(e.clipboardData?.files || [])];
  if (files.length) { e.preventDefault(); uploadFiles(files); }
});

/* font size */
function setFont(size) {
  state.fontSize = Math.min(20, Math.max(9, size));
  localStorage.setItem("fontSize", state.fontSize);
  if (term) { term.options.fontSize = state.fontSize; fitSoon(); }
  $("#reader").style.fontSize = `${state.fontSize}px`;
}
$("#btn-font-down").addEventListener("click", () => setFont(state.fontSize - 1));
$("#btn-font-up").addEventListener("click", () => setFont(state.fontSize + 1));

/* terminal "more" menu */
function screenText() {
  const buf = term.buffer.active;
  const lines = [];
  for (let i = 0; i < buf.length; i++) lines.push(buf.getLine(i)?.translateToString(true) ?? "");
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  return lines.join("\n");
}

$("#btn-term-more").addEventListener("click", () => {
  const name = state.current;
  menu({
    title: name,
    items: [
      {
        icon: I.text, label: "Screen text", desc: "Select and copy what's on screen",
        onClick: () => {
          const text = screenText();
          menu({
            title: "Screen text",
            bodyHTML: `<pre style="font-family:var(--mono);font-size:12px;line-height:16px;white-space:pre-wrap;word-break:break-all;user-select:text;-webkit-user-select:text;background:var(--surface-tertiary);border-radius:12px;padding:12px;margin:0 0 8px">${esc(text)}</pre>`,
            actions: [
              { label: "Close" },
              {
                label: "Copy all", cls: "solid primary",
                onClick: async () => {
                  try { await navigator.clipboard.writeText(text); toast("Copied", "positive"); closeSheet(); }
                  catch { toast("Clipboard needs HTTPS. Select the text instead.", "cautionary"); }
                },
              },
            ],
          });
        },
      },
      { icon: I.trash, label: "End session", negative: true, onClick: () => confirmKill(name) },
    ],
  });
});

function updateTermSubtitle() {
  if (!state.current) return;
  const s = state.sessions.find((x) => x.name === state.current);
  $("#term-sub").textContent = s ? `${s.path} · ${s.command}` : "";
}

/* ------------------------------------------------------------ reader view */
// tmux capture-pane text (with SGR colors) rendered as HTML. The terminal stays connected
// underneath so the pane keeps the phone's width and input still goes through the websocket.
const PAL = ["#292A2D", "#FF6363", "#1ED45A", "#FFA938", "#3385FF", "#B98CFF", "#2BC4E0", "#DBDCDF",
  "#70737C", "#FF8C8C", "#49E57D", "#FFC06E", "#69A5FF", "#D3B5FF", "#72DCF0", "#F7F7F8"];
const ESC_RE = /\x1b\[([0-9;:]*)m|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b\[[0-9;?]*[ -\/]*[@-~]|\x1b[()][0-9A-Za-z]|\x1b./g;
const RULE_RE = /^\s*[─━═╌┄▔▁-]{8,}\s*$/;

function c256(n) {
  if (n < 16) return PAL[n];
  if (n < 232) { n -= 16; const v = [0, 95, 135, 175, 215, 255]; return `rgb(${v[Math.floor(n / 36)]},${v[Math.floor(n / 6) % 6]},${v[n % 6]})`; }
  const g = 8 + (n - 232) * 10;
  return `rgb(${g},${g},${g})`;
}

function applySGR(st, params) {
  const p = params === "" ? [0] : params.split(/[;:]/).map((x) => +x || 0);
  for (let i = 0; i < p.length; i++) {
    const x = p[i];
    if (x === 0) Object.assign(st, { fg: null, bg: null, b: 0, d: 0, it: 0, u: 0, inv: 0 });
    else if (x === 1) st.b = 1;
    else if (x === 2) st.d = 1;
    else if (x === 3) st.it = 1;
    else if (x === 4) st.u = 1;
    else if (x === 7) st.inv = 1;
    else if (x === 22) st.b = st.d = 0;
    else if (x === 23) st.it = 0;
    else if (x === 24) st.u = 0;
    else if (x === 27) st.inv = 0;
    else if (x >= 30 && x <= 37) st.fg = PAL[x - 30];
    else if (x >= 90 && x <= 97) st.fg = PAL[x - 82];
    else if (x >= 40 && x <= 47) st.bg = PAL[x - 40];
    else if (x >= 100 && x <= 107) st.bg = PAL[x - 92];
    else if (x === 39) st.fg = null;
    else if (x === 49) st.bg = null;
    else if (x === 38 || x === 48) {
      let c = null;
      if (p[i + 1] === 5) { c = c256(p[i + 2] || 0); i += 2; }
      else if (p[i + 1] === 2) { c = `rgb(${p[i + 2] || 0},${p[i + 3] || 0},${p[i + 4] || 0})`; i += 4; }
      if (x === 38) st.fg = c; else st.bg = c;
    }
  }
}

function span(t, st) {
  if (!t) return "";
  let fg = st.fg, bg = st.bg;
  if (st.inv) [fg, bg] = [bg || "#171719", fg || "#E1E2E4"];
  const css = [];
  if (fg) css.push(`color:${fg}`);
  if (bg) css.push(`background:${bg}`);
  if (st.b) css.push("font-weight:700");
  if (st.d) css.push("opacity:.6");
  if (st.it) css.push("font-style:italic");
  if (st.u) css.push("text-decoration:underline");
  return css.length ? `<span style="${css.join(";")}">${esc(t)}</span>` : esc(t);
}

function ansiToHtml(text) {
  const st = { fg: null, bg: null, b: 0, d: 0, it: 0, u: 0, inv: 0 };
  return text.split("\n").map((line) => {
    let html = "", last = 0;
    for (const m of line.matchAll(ESC_RE)) {
      html += span(line.slice(last, m.index), st);
      last = m.index + m[0].length;
      if (m[1] !== undefined) applySGR(st, m[1]);
    }
    html += span(line.slice(last), st);
    return RULE_RE.test(line.replace(ESC_RE, "")) ? '<div class="rule"></div>' : `<div class="ln">${html}</div>`;
  }).join("");
}

let readerHash = "", readerBusy = false;
const reader = $("#reader");
const readerAtBottom = () => reader.scrollHeight - reader.scrollTop - reader.clientHeight < 48;

async function loadReader(force) {
  const name = state.current;
  if (!name || !state.reader || readerBusy) return;
  // don't wipe a selection the user is making
  const sel = getSelection();
  if (!force && sel && !sel.isCollapsed && reader.contains(sel.anchorNode)) return;
  readerBusy = true;
  try {
    const data = await api(`/api/sessions/${encodeURIComponent(name)}/text?since=${force ? "" : readerHash}`);
    if (name !== state.current || data.same) return;
    readerHash = data.hash;
    const stick = force || readerAtBottom();
    reader.innerHTML = ansiToHtml(data.text);
    if (stick) reader.scrollTop = reader.scrollHeight;
    $("#reader-bottom").hidden = readerAtBottom();
  } catch { /* the terminal's own status pill reports connection problems */ }
  finally { readerBusy = false; }
}

function setView(readerOn) {
  state.reader = readerOn;
  localStorage.setItem("view", readerOn ? "reader" : "term");
  reader.hidden = !readerOn;
  reader.style.fontSize = `${state.fontSize}px`;
  setIcon("#btn-view", readerOn ? I.terminal : I.text);
  $("#btn-view").setAttribute("aria-label", readerOn ? "Switch to terminal view" : "Switch to reader view");
  if (readerOn) { exitScroll(); readerHash = ""; loadReader(true); }
  else { $("#reader-bottom").hidden = true; fitSoon(); }
}
$("#btn-view").addEventListener("click", () => { buzz(); setView(!state.reader); });
reader.addEventListener("scroll", () => { $("#reader-bottom").hidden = readerAtBottom(); }, { passive: true });
$("#reader-bottom").addEventListener("click", () => { reader.scrollTo({ top: reader.scrollHeight, behavior: "smooth" }); });
setInterval(() => { if (document.visibilityState === "visible" && state.current && state.reader) loadReader(); }, 1000);

/* ------------------------------------------------------------ shared files */
const files = { path: null, root: "~/shared", sig: "" };
const encPath = (p) => p.split("/").filter(Boolean).map(encodeURIComponent).join("/");

function size(n) {
  if (n < 1024) return `${n} B`;
  const u = ["KB", "MB", "GB"];
  let i = -1;
  do { n /= 1024; i++; } while (n >= 1024 && i < u.length - 1);
  return `${n < 10 ? n.toFixed(1) : Math.round(n)} ${u[i]}`;
}

function fileIcon(name) {
  const ext = name.split(".").pop().toLowerCase();
  if (ext === "apk") return ["apk", I.android];
  if (/^(png|jpe?g|gif|webp|heic|svg)$/.test(ext)) return ["", I.image];
  return ["", I.file];
}

async function loadFiles(quiet) {
  if (files.path === null) return;
  const asked = files.path;
  try {
    const data = await api(`/api/files?path=${encodeURIComponent(asked)}`);
    if (files.path !== asked) return;
    files.root = data.root;
    const sig = JSON.stringify(data.entries);
    if (quiet && sig === files.sig) return; // nothing changed: keep the DOM (and scroll) as is
    files.sig = sig;
    renderFiles(data.entries);
  } catch (err) {
    if (quiet) return;
    $("#files").innerHTML = `<div class="list"><div class="empty"><div class="t-headline2">Can't open this folder</div><div class="t-body2"></div></div></div>`;
    $("#files .t-body2").textContent = err.message;
  }
}

function renderFiles(entries) {
  const path = files.path;
  $("#files-title").textContent = path ? path.split("/").pop() : "Files";
  $("#files-sub").textContent = path ? `${files.root}/${path}` : files.root;
  if (!entries.length) {
    $("#files").innerHTML = `<div class="list"><div class="empty"><div class="t-headline2">Empty folder</div><div class="t-body2">Files saved to ${esc(files.root)} show up here.</div></div></div>`;
    return;
  }
  const now = Date.now() / 1000;
  $("#files").innerHTML = `<div class="list">${entries.map((e) => {
    const rel = path ? `${path}/${e.name}` : e.name;
    const fresh = !e.dir && now - e.mtime < 900;
    const [cls, icon] = e.dir ? ["", I.folder] : fileIcon(e.name);
    const desc = (e.dir ? [ago(e.mtime)] : [size(e.size), ago(e.mtime)]).join(" · ");
    const label = `<div class="label"><span>${esc(e.name)}</span>${fresh ? '<span class="badge new">New</span>' : ""}</div>`;
    const inner = `<div class="lead ${cls}">${icon}</div><div class="body">${label}<div class="desc">${esc(desc)}</div></div>`;
    return e.dir
      ? `<a class="cell pressable" href="#/f/${encPath(rel)}">${inner}<span class="trail">${I.chevronR}</span></a>`
      : `<a class="cell pressable" href="/files/${encPath(rel)}" download="${esc(e.name)}" data-file>${inner}</a>`;
  }).join("")}</div>`;
}

$("#files").addEventListener("click", (e) => {
  const a = e.target.closest("a[data-file]");
  if (!a) return;
  buzz();
  toast(`Downloading ${a.getAttribute("download")}`, "normal", 2000);
});

$("#btn-files").addEventListener("click", () => { location.hash = "#/f"; });
$("#btn-files-refresh").addEventListener("click", () => { buzz(); loadFiles(false); });
$("#btn-files-back").addEventListener("click", () => {
  const p = files.path || "";
  location.hash = p ? `#/f/${encPath(p.split("/").slice(0, -1).join("/"))}`.replace(/\/$/, "") : "#/";
});

$("#btn-files-upload").addEventListener("click", () => $("#files-input").click());
$("#files-input").addEventListener("change", async (e) => {
  const list = [...e.target.files];
  e.target.value = "";
  if (!list.length) return;
  const where = files.path ? `${files.root}/${files.path}` : files.root;
  for (const [i, f] of list.entries()) {
    try {
      await uploadShared(f, (pct) => toast(`${list.length > 1 ? `${i + 1}/${list.length} · ` : ""}Uploading ${f.name} · ${pct}%`, "normal", 60000));
    } catch (err) {
      toast(err.message, "negative", 4000);
      loadFiles(true);
      return;
    }
  }
  toast(list.length > 1 ? `${list.length} files uploaded to ${where}` : `Uploaded to ${where}`, "positive");
  loadFiles(false);
});

// XHR instead of fetch for upload progress (APKs and videos can be large)
function uploadShared(file, onProgress) {
  return new Promise((resolve, reject) => {
    const fd = new FormData();
    fd.append("file", file, file.name);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/files/upload?path=${encodeURIComponent(files.path || "")}`);
    let last = -1;
    xhr.upload.onprogress = (e) => {
      if (!e.lengthComputable) return;
      const pct = Math.floor((e.loaded / e.total) * 100);
      if (pct !== last) { last = pct; onProgress(pct); }
    };
    xhr.onload = () => {
      let data = null;
      try { data = JSON.parse(xhr.responseText); } catch { /* not json */ }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error((data && data.detail) || `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Upload failed: connection lost"));
    xhr.send(fd);
  });
}

function showFiles(path) {
  disconnect();
  closeSheet(true);
  state.current = null;
  if (files.path !== path) { files.sig = ""; $("#files").innerHTML = ""; $("#view-files main").scrollTop = 0; }
  files.path = path;
  activate("view-files");
  loadFiles(false);
}

/* ------------------------------------------------------------ routing */
function activate(id) {
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === id));
  const offset = id === "view-term" ? $("#keybar").offsetHeight + $(".composer").offsetHeight : 76;
  document.documentElement.style.setProperty("--toast-offset", `${offset}px`);
}

function openSession(name) {
  state.fromHome = !state.current;
  location.hash = `#/s/${encodeURIComponent(name)}`;
}

function goHome() {
  if (state.fromHome && history.length > 1) { state.fromHome = false; history.back(); }
  else location.hash = "#/";
}
$("#btn-back").addEventListener("click", goHome);

async function showTerm(name) {
  closeSheet(true);
  state.current = name;
  activate("view-term");
  $("#term-title").textContent = name;
  updateTermSubtitle();
  if (!state.sessions.length) loadSessions();
  compose.value = localStorage.getItem(`draft:${name}`) || "";
  if (state.pendingShare) {
    const { paths, text } = state.pendingShare;
    state.pendingShare = null;
    if (text) insertAtCursor(text + " ");
    paths.forEach((p) => insertAtCursor(p + " "));
    if (paths.length) toast(`${paths.length} shared file${paths.length > 1 ? "s" : ""} added to your message`, "positive");
  }
  growCompose();
  reader.innerHTML = "";
  setView(state.reader);
  await fontsReady;
  initTerm();
  term.reset();
  activate("view-term"); // recompute toast offset now that the composer is laid out
  requestAnimationFrame(() => { retry = 0; connect(name); });
}

function showHome() {
  disconnect();
  state.current = null;
  files.path = null;
  activate("view-home");
  loadSessions();
}

function route() {
  const m = location.hash.match(/^#\/s\/(.+)$/);
  const f = location.hash.match(/^#\/f(?:\/(.*))?$/);
  if (m) { files.path = null; showTerm(decodeURIComponent(m[1])); }
  else if (f) showFiles((f[1] || "").split("/").filter(Boolean).map(decodeURIComponent).join("/"));
  else showHome();
}
window.addEventListener("hashchange", route);

// poll: home every 4s, terminal subtitle every 10s
let tick = 0;
setInterval(() => {
  if (document.visibilityState !== "visible") return;
  tick++;
  if (files.path !== null) return;
  if (!state.current || tick % 3 === 0) loadSessions();
}, 4000);
// files view: re-list every 2s so new files appear almost at once
setInterval(() => { if (document.visibilityState === "visible" && files.path !== null) loadFiles(true); }, 2000);
setInterval(() => { if (document.visibilityState === "visible" && !state.current) loadAccounts(); }, 60000);

/* share target: /share redirects to #shared=<json> */
function handleShare() {
  const m = location.hash.match(/^#shared=(.+)$/);
  if (!m) return false;
  try { state.pendingShare = JSON.parse(decodeURIComponent(m[1])); } catch { state.pendingShare = null; }
  history.replaceState(null, "", "#/");
  return !!state.pendingShare;
}

async function pickSessionForShare() {
  await loadSessions();
  const n = state.pendingShare.paths.length;
  if (!state.sessions.length) {
    toast("Create a session first. The shared file is waiting.", "cautionary", 4000);
    openNewSession();
    return;
  }
  menu({
    title: "Send to which session?",
    desc: n ? `${n} file${n > 1 ? "s" : ""} saved to ~/inbox` : "",
    items: state.sessions.map((s) => ({
      icon: s.command === "claude" ? I.sparkle : I.terminal,
      label: s.name, desc: `${s.path} · ${s.command}`,
      onClick: () => openSession(s.name),
    })),
    actions: [{ label: "Cancel", onClick: () => { state.pendingShare = null; closeSheet(); } }],
  });
}

/* ------------------------------------------------------------ boot */
const shared = handleShare();
route();
loadAccounts();
if (shared) pickSessionForShare();
if ("serviceWorker" in navigator && window.isSecureContext) navigator.serviceWorker.register("sw.js").catch(() => {});
