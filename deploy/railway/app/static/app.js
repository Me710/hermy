/* Hermy v12 — interface (vanilla JS, aucune dépendance) */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
};
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const mq = {
  desktop: matchMedia("(min-width: 900px)"),
  reduce: matchMedia("(prefers-reduced-motion: reduce)"),
  dark: matchMedia("(prefers-color-scheme: dark)"),
};
const isDesktop = () => mq.desktop.matches;

const svg = (d, w = 1.8) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  prev: svg('<path d="m14.5 6-6 6 6 6"/>', 2),
  next: svg('<path d="m9.5 6 6 6-6 6"/>', 2),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>', 2),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>'),
  moon: svg('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>'),
  auto: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/>'),
  refresh: svg('<path d="M20 12a8 8 0 1 1-2.35-5.65"/><path d="M20 4.5v4h-4"/>'),
  settings: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  play: svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>'),
  stop: svg('<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none"/>'),
  voice: svg('<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>'),
  lock: svg('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
  chip: svg('<rect x="6" y="6" width="12" height="12" rx="2.5"/><path d="M9.5 9.5h5v5h-5zM9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>'),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
  send: svg('<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>', 2.2),
  teams: svg('<rect x="3" y="7" width="12" height="10" rx="2.5"/><path d="m15 10.5 5-2.8v8.6l-5-2.8"/>'),
  write: svg('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'),
  calendar: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
  inbox: svg('<path d="M4 13.5 6.5 5h11L20 13.5V19H4z"/><path d="M4 13.5h5a3 3 0 0 0 6 0h5"/>'),
  chat: svg('<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-5.5 4z"/>'),
  map: svg('<circle cx="12" cy="12" r="2.6"/><circle cx="4.8" cy="6" r="1.9"/><circle cx="19.2" cy="6" r="1.9"/><circle cx="4.8" cy="18" r="1.9"/><circle cx="19.2" cy="18" r="1.9"/><path d="M6.4 7.3 10 10.3M17.6 7.3 14 10.3M6.4 16.7l3.6-3M17.6 16.7 14 13.7"/>'),
  install: svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19.5h14"/>'),
  mic: svg('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>'),
  spark: svg('<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'),
  journal: svg('<path d="M6 4h10.5A2.5 2.5 0 0 1 19 6.5V20H8.5A2.5 2.5 0 0 1 6 17.5z"/><path d="M10 8.5h5M10 12h5M10 15.5h3"/>'),
  shield: svg('<path d="M12 3.5 5 6v5.5c0 4.3 2.9 7.6 7 9 4.1-1.4 7-4.7 7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>'),
  attach: svg('<path d="m20 11.5-8.2 8.2a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8"/>'),
};

/* ------------------------------------------------------------------ Markdown sûr
   Tout est échappé d’abord ; on ne produit ensuite que nos propres balises (aucun HTML de la source).
   Liens : http(s) seulement. Les lignes « MEDIA:/chemin » deviennent une pièce jointe lisible. */

const URL_RE = /https?:\/\/(?:(?!&lt;|&gt;|&quot;)[^\s<])+/g;
function mdInline(s) {
  const keep = [];
  const hold = (h) => `\u0000${keep.push(h) - 1}\u0000`;
  s = s.replace(/`([^`\n]+)`/g, (_, c) => hold(`<code>${c}</code>`));
  s = s.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, t, u) => hold(`<a href="${u}" target="_blank" rel="noopener">${t}</a>`));
  s = s.replace(URL_RE, (u) => {
    const trail = (u.match(/[.,;:!?)\]]+$/) || [""])[0];
    const url = trail ? u.slice(0, -trail.length) : u;
    return hold(`<a href="${url}" target="_blank" rel="noopener">${url}</a>`) + trail;
  });
  s = s.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>").replace(/__([^_\n]+)__/g, "<strong>$1</strong>");
  s = s.replace(/(^|[\s(])\*([^*\s][^*\n]*?)\*(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>");
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[Number(i)]);
}

function md(src) {
  const lines = esc(String(src || "").replace(/\r\n?/g, "\n")).split("\n");
  const out = [];
  let para = [];
  let list = null;
  let code = null;
  const flushPara = () => {
    if (para.length) out.push(`<p>${para.map(mdInline).join("<br>")}</p>`);
    para = [];
  };
  const flushList = () => {
    if (list) out.push(`<${list.type}>${list.items.map((i) => `<li>${mdInline(i)}</li>`).join("")}</${list.type}>`);
    list = null;
  };
  for (const line of lines) {
    if (code) {
      if (/^\s*```/.test(line)) {
        out.push(`<pre><code>${code.join("\n")}</code></pre>`);
        code = null;
      } else code.push(line);
      continue;
    }
    if (/^\s*```/.test(line)) {
      flushPara();
      flushList();
      code = [];
      continue;
    }
    const media = line.match(/^\s*MEDIA:\s*(\S+)/);
    if (media) {
      flushPara();
      flushList();
      out.push(`<p class="attach">${ICON.attach}<span>Pièce jointe · ${media[1].split("/").pop()}</span></p>`);
      continue;
    }
    const h = line.match(/^\s{0,3}#{1,6}\s+(.*)$/);
    if (h) {
      flushPara();
      flushList();
      out.push(`<h4>${mdInline(h[1])}</h4>`);
      continue;
    }
    const li = line.match(/^\s*([-*•]|\d{1,3}[.)])\s+(.*)$/);
    if (li) {
      flushPara();
      const type = /\d/.test(li[1]) ? "ol" : "ul";
      if (!list || list.type !== type) {
        flushList();
        list = { type, items: [] };
      }
      list.items.push(li[2]);
      continue;
    }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      flushPara();
      flushList();
      out.push("<hr>");
      continue;
    }
    if (!line.trim()) {
      flushPara();
      flushList();
      continue;
    }
    if (list && /^\s{2,}\S/.test(line)) {
      list.items[list.items.length - 1] += ` ${line.trim()}`;
      continue;
    }
    flushList();
    para.push(line);
  }
  if (code) out.push(`<pre><code>${code.join("\n")}</code></pre>`);
  flushPara();
  flushList();
  return out.join("");
}

// Aperçus d’une ligne : sans balisage Markdown.
const plain = (s) => String(s || "")
  .replace(/^\s*MEDIA:\s*(\S+)/gm, (_, p) => `[${p.split("/").pop()}]`)
  .replace(/```[\s\S]*?```/g, " ")
  .replace(/`([^`]+)`/g, "$1")
  .replace(/\*\*([^*]+)\*\*/g, "$1")
  .replace(/__([^_]+)__/g, "$1")
  .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
  .replace(/^\s{0,3}#{1,6}\s+/gm, "")
  .replace(/^\s*[-*•]\s+/gm, "• ");

/* ------------------------------------------------------------------ accès : jeton */

const TOKEN_KEY = "hermy.token";
function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}
function setToken(value) {
  try {
    localStorage.setItem(TOKEN_KEY, value);
  } catch {}
}
// Le lien d'accès (?token=…) est mémorisé puis retiré de la barre d'adresse.
(() => {
  const params = new URLSearchParams(location.search);
  const fromUrl = params.get("token");
  if (fromUrl) {
    setToken(fromUrl.trim());
    params.delete("token");
    const qs = params.toString();
    history.replaceState(null, "", location.pathname + (qs ? `?${qs}` : "") + location.hash);
  }
})();

// Activité de la personne : un geste récent, page visible. Seules ces requêtes font glisser la
// session ; les relevés automatiques ne l’empêchent pas de se verrouiller.
const ACT = { last: Date.now(), ping: 0 };
const isActive = () => document.visibilityState === "visible" && Date.now() - ACT.last < 30000;
const authHeaders = (extra = {}) => {
  const h = { Accept: "application/json", ...extra };
  const token = getToken();
  if (token) h.Authorization = `Bearer ${token}`;
  if (isActive()) h["X-Hermy-Active"] = "1";
  return h;
};

const api = async (path) => {
  const r = await fetch(path, { headers: authHeaders() });
  if (r.status === 401) {
    showGate();
    throw new Error("auth");
  }
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
};

/* ------------------------------------------------------------------ dates */

const iso = (d) => {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const parseISO = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (d, n) => {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
};
const fmtLong = new Intl.DateTimeFormat("fr-CA", { weekday: "long", day: "numeric", month: "long" });
const fmtFull = new Intl.DateTimeFormat("fr-CA", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const fmtMonth = new Intl.DateTimeFormat("fr-CA", { month: "long", year: "numeric" });
const fmtShort = new Intl.DateTimeFormat("fr-CA", { weekday: "short", day: "numeric", month: "short" });
const fmtWeekday = new Intl.DateTimeFormat("fr-CA", { weekday: "long" });
const p2 = (n) => String(n).padStart(2, "0");
const hhmm = (d) => `${p2(d.getHours())}:${p2(d.getMinutes())}`;
const toMin = (t) => {
  const [h, m] = String(t || "").split(":").map(Number);
  return Number.isFinite(h) ? h * 60 + (m || 0) : -1;
};
const nowMinutes = () => {
  const n = new Date();
  return n.getHours() * 60 + n.getMinutes();
};
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

function relDay(dateStr) {
  const today = iso(new Date());
  if (dateStr === today) return "Aujourd’hui";
  if (dateStr === iso(addDays(new Date(), -1))) return "Hier";
  if (dateStr === iso(addDays(new Date(), 1))) return "Demain";
  return cap(fmtWeekday.format(parseISO(dateStr)));
}
function relKicker(dateStr) {
  const diff = Math.round((parseISO(dateStr) - parseISO(iso(new Date()))) / 86400000);
  if (diff === -1) return "Hier";
  if (diff === 1) return "Demain";
  if (diff < 0) return `Il y a ${-diff} jours`;
  return `Dans ${diff} jours`;
}
function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Bonne nuit" : h < 12 ? "Bonjour" : h < 18 ? "Bon après-midi" : "Bonsoir";
}
function isNow(ev) {
  if (ev.allDay || !ev.start || !ev.end || ev.date !== iso(new Date())) return false;
  const m = nowMinutes();
  return m >= toMin(ev.start) && m <= toMin(ev.end);
}
const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;

/* ------------------------------------------------------------------ état */

const ORDER = ["hermy", "finances", "pro", "sante", "voiture", "immigration", "detente", "maison", "relations"];
const byOrder = (a, b) => (ORDER.indexOf(a.id) + 1 || 99) - (ORDER.indexOf(b.id) + 1 || 99);

const stored = (key, fallback) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};
const store = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};

const state = {
  view: null,
  day: new Date(),
  month: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  selected: new Date(),
  filter: "all",
  q: "",
  cache: new Map(),
  agents: [],
  feed: [],
  feedState: "idle", // idle | loading | ok | error
  feedTotal: 0,
  journalSel: "",
  jmode: stored("hermy.jmode", "topics"), // topics | feed
  convSel: "",
  openThemes: new Set(),
  focusSearch: false,
  mapFocus: "",
  mapTheme: "",
  mapQ: "",
  hideHolidays: stored("hermy.hideHolidays", "0") === "1",
  calHidden: new Set((() => { try { return JSON.parse(stored("hermy.calHidden", "[]")) || []; } catch { return []; } })()),
  calAlias: (() => { try { return JSON.parse(stored("hermy.calAlias", "{}")) || {}; } catch { return {}; } })(),
  calFamily: (() => { try { return JSON.parse(stored("hermy.calFamily", "{}")) || {}; } catch { return {}; } })(),
  calMerge: stored("hermy.calMerge", "1") === "1",
  voiceFirst: stored("hermy.voiceFirst", "1") === "1", // ⌘K : parler tout de suite
  // Voix de chaque agent : voix naturelles (partagées entre appareils), voix de l’appareil (propres à celui-ci).
  voices: (() => { try { return JSON.parse(stored("hermy.voices", "{}")) || {}; } catch { return {}; } })(),
  deviceVoices: (() => { try { return JSON.parse(stored("hermy.deviceVoices", "{}")) || {}; } catch { return {}; } })(),
  engines: (() => { try { return JSON.parse(stored("hermy.engines", "{}")) || {}; } catch { return {}; } })(), // agent → "ollama:modèle"
  lockMinutes: Number(stored("hermy.lockMinutes", "15")) || 15,
  calMigrated: false,
  theme: document.documentElement.dataset.theme || "system",
  chatAgent: stored("hermy.chatAgent", "hermy"),
  chatOverview: [],
  chatOpen: "",
  chatLastId: 0,
  chatLastDay: "",
  chatTimer: null,
  chatGen: 0, // incrémenté à chaque remise à zéro : invalide les réponses en vol
  chatInflight: false,
  chatAgain: false,
  hiddenAt: 0,
  health: null, // dernière réponse de /api/health (hosted, age_s)
  healthAt: 0,
  sheetReturn: null,
  decisions: [], // boîte de décisions du harness
  decTimer: null,
  harness: null, // registre public : chartes, niveaux
};

/* ------------------------------------------------------------------ petits composants */

function avatarHTML(id, initials, cls = "") {
  const ini = esc(initials || (id || "?").slice(0, 1).toUpperCase());
  return `<span class="avatar ${esc(cls)}"><span class="ini">${ini}</span><img src="/avatars/${esc(id)}.jpg" alt="" loading="lazy"></span>`;
}
const skel = (n = 1) => '<div class="skel"></div>'.repeat(n);
function emptyState(icon, title, text) {
  return el("div", "empty", `${icon}<b>${esc(title)}</b>${text ? `<span>${esc(text)}</span>` : ""}`);
}
function view(cls, html) {
  const v = el("div", `view ${cls}`, html);
  $("#view").replaceChildren(v);
  return v;
}
function announce(text) {
  const a = $("#announce");
  a.textContent = "";
  requestAnimationFrame(() => (a.textContent = text));
}

async function getAgenda(startISO, days) {
  const key = `agenda:${startISO}:${days}`;
  if (state.cache.has(key)) return state.cache.get(key);
  const data = await api(`/api/agenda?start=${startISO}&days=${days}`);
  state.cache.set(key, data);
  return data;
}

// L'hôte ne connaît que la fenêtre poussée par sync.py ; en local, tout est couvert.
const outOfRange = (data, dayISO) => !!data.range && (dayISO < data.range.start || dayISO >= data.range.end);

/* ------------------------------------------------------------------ journal : chargement */

async function loadFeed() {
  state.feedState = "loading";
  try {
    const [f, a] = await Promise.all([api("/api/journal?limit=1000"), api("/api/agents")]);
    state.feed = f.items || [];
    state.feedTotal = f.total || state.feed.length;
    state.agents = (a.agents || []).slice().sort(byOrder);
    state.feedState = "ok";
  } catch {
    state.feedState = state.feed.length ? "ok" : "error";
  }
  if ($("#journal-list")) {
    renderWho();
    renderJournal();
  }
  if ($("#map")) renderMap(true);
}

function refreshBust() {
  state.cache.clear();
  loadFeed();
  refreshHealth();
  navigate(true);
}

/* ------------------------------------------------------------------ routeur + transitions */

const TABS = ["today", "agenda", "journal", "carte", "agents", "chat", "sante"];
const TITLES = { today: "Aujourd’hui", agenda: "Agenda", journal: "Journal", carte: "Carte", agents: "Agents", chat: "Chat", sante: "Santé" };

function parseHash() {
  const [tab, param = ""] = (location.hash || "#/today").replace(/^#\/?/, "").split("/");
  return { tab: TABS.includes(tab) ? tab : "today", param: decodeURIComponent(param) };
}

function markTab(tab) {
  for (const a of $$(".nav")) {
    if (a.dataset.tab === tab) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}

// Changement de vue : fondu flou de la zone principale, la pastille du menu glisse.
function swap(update) {
  if (document.startViewTransition && !mq.reduce.matches && state.view !== null && !document.hidden) {
    const t = document.startViewTransition(update);
    // une transition interrompue (redimensionnement, onglet masqué) n’est pas une erreur
    for (const p of [t.ready, t.finished, t.updateCallbackDone]) p?.catch(() => {});
  } else {
    update();
  }
}

function navigate(force = false) {
  if ($("#gate")) return; // écran d’accès affiché : rien ne se charge derrière
  const ask = (location.hash || "").match(/^#\/ask(?:\/(voix))?/);
  if (ask) {
    // #/ask (raccourcis, Siri, icône de l’app) : accueil + barre centrale ouverte
    history.replaceState(null, "", "#/today");
    if (state.view !== "today") navigate(true);
    openAsk({ voice: !!ask[1] });
    return;
  }
  const { tab, param } = parseHash();
  if (!force && tab === "chat" && state.view === "chat" && $("#convo")) {
    openConversation(param);
    return;
  }
  if (!force && tab === "carte" && state.view === "carte" && $("#map")) {
    if (param !== state.mapFocus) setMapFocus(param);
    return;
  }
  clearInterval(state.chatTimer);
  closeSheet(true);
  swap(() => {
    state.view = tab;
    markTab(tab);
    document.title = `${TITLES[tab]} · Hermy`;
    document.body.dataset.view = tab;
    document.body.classList.remove("in-convo");
    ROUTES[tab](param);
    window.scrollTo(0, 0);
  });
}

/* ------------------------------------------------------------------ vue : Aujourd’hui */

function viewToday() {
  const day = state.day;
  const dayISO = iso(day);
  const isToday = dayISO === iso(new Date());
  view("today", `
    <header class="view-head">
      <div>
        <p class="kicker">${esc(isToday ? `${greeting()}, Christian` : relKicker(dayISO))}</p>
        <h1>${esc(fmtLong.format(day))}</h1>
        <p class="summary" id="today-sum">&nbsp;</p>
      </div>
      <div class="seg" role="group" aria-label="Changer de jour">
        <button type="button" id="prev-day" aria-label="Jour précédent" title="Jour précédent">${ICON.prev}</button>
        <button type="button" id="to-today"${isToday ? ' aria-disabled="true"' : ""}>Aujourd’hui</button>
        <button type="button" id="next-day" aria-label="Jour suivant" title="Jour suivant">${ICON.next}</button>
      </div>
    </header>
    <div class="ask-entry">
      <button class="ask-entry-main" type="button" id="ask-entry">${ICON.spark}<span>Demande quelque chose à Hermy…</span><kbd>${MOD}K</kbd></button>
      <button class="ask-mic" type="button" id="ask-entry-mic" aria-label="Parler à Hermy" title="Parler à Hermy (${MOD}⇧K)">${ICON.mic}</button>
    </div>
    <section class="decide" id="decide" aria-labelledby="h-dec" hidden>
      <div class="pane-head"><h2 id="h-dec">À valider</h2><span class="count" id="dec-count"></span></div>
      <div class="decide-row" id="decide-row"></div>
    </section>
    <div class="panes today-panes">
      <section class="pane" aria-labelledby="h-ag">
        <div class="pane-head"><h2 id="h-ag">Agenda</h2><span class="count" id="ev-count"></span></div>
        <div class="group"><div class="scroll list timeline" id="timeline">${skel()}</div></div>
      </section>
      <section class="pane" aria-labelledby="h-msg">
        <div class="pane-head"><h2 id="h-msg">Messages des agents</h2><a class="link" href="#/journal">Journal ${ICON.next}</a></div>
        <div class="group"><div class="scroll list" id="day-feed">${skel(2)}</div></div>
      </section>
    </div>`);
  const go = (d) => {
    state.day = d;
    navigate(true);
  };
  $("#prev-day").onclick = () => go(addDays(state.day, -1));
  $("#next-day").onclick = () => go(addDays(state.day, 1));
  $("#to-today").onclick = () => !isToday && go(new Date());
  $("#ask-entry").onclick = () => openAsk();
  $("#ask-entry-mic").onclick = () => openAsk({ voice: true });
  renderDecideStrip();
  loadDay(dayISO);
}

async function loadDay(dayISO) {
  try {
    const data = await api(`/api/day?date=${dayISO}`);
    const tl = $("#timeline");
    if (!tl || iso(state.day) !== dayISO) return; // vue quittée entre-temps
    const events = prepEvents(data.events || []);
    const out = outOfRange(data, dayISO);
    renderTimeline(tl, events, dayISO, out);
    $("#ev-count").textContent = events.length ? plural(events.length, "rendez-vous", "rendez-vous") : "";

    const items = data.items || [];
    renderDayFeed($("#day-feed"), items);

    const upcoming = dayISO === iso(new Date())
      ? events.find((e) => !e.allDay && toMin(e.start) > nowMinutes())
      : null;
    $("#today-sum").textContent = [
      events.length ? plural(events.length, "rendez-vous", "rendez-vous") : out ? "Agenda non synchronisé pour ce jour" : "Aucun rendez-vous",
      upcoming ? `prochain à ${upcoming.start}` : null,
      items.length ? plural(buildGroups(items).length, "conversation", "conversations") : null,
    ].filter(Boolean).join(" · ");
  } catch {
    $("#timeline")?.replaceChildren(emptyState(ICON.calendar, "Calendrier indisponible", "Réessaie dans un instant."));
    $("#day-feed")?.replaceChildren(emptyState(ICON.inbox, "Journal indisponible", ""));
  }
}

function renderTimeline(box, events, dayISO, out) {
  box.replaceChildren();
  if (!events.length) {
    box.append(out
      ? emptyState(ICON.calendar, "Hors de la période synchronisée", "Le Mac n’a pas encore envoyé ces jours-là.")
      : emptyState(ICON.calendar, "Journée libre", "Aucun rendez-vous."));
    if (!out) showNext(box, dayISO);
    return;
  }
  const allDay = events.filter((e) => e.allDay);
  const timed = events.filter((e) => !e.allDay);
  if (allDay.length) {
    const w = el("div", "allday");
    for (const e of allDay) w.append(el("span", "", esc(e.title || "(sans titre)")));
    box.append(w);
  }
  const isToday = dayISO === iso(new Date());
  const now = nowMinutes();
  let placed = !isToday;
  timed.forEach((ev, i) => {
    if (!placed && toMin(ev.start) > now) {
      box.append(nowLine());
      placed = true;
    }
    const node = renderEvent(ev, i);
    if (isToday && toMin(ev.end || ev.start) < now) node.classList.add("past");
    box.append(node);
  });
  if (!placed) box.append(nowLine());
}

function nowLine() {
  const n = el("div", "now-line", `Maintenant · ${hhmm(new Date())}`);
  n.setAttribute("role", "separator");
  return n;
}

function renderEvent(ev, i = 0) {
  const node = el("article", "ev rise" + (isNow(ev) ? " is-now" : ""));
  node.style.setProperty("--i", i);
  node.dataset.family = ev.family || "pro";
  const teams = /^https:\/\//i.test(ev.teams || "");
  const loc = teams && /teams/i.test(ev.location || "") ? "" : ev.location; // évite « Microsoft Teams Meeting » + bouton Teams
  const cal = (ev.calendarLabel || ev.calendar || "") + (ev.merged ? ` +${ev.merged}` : "");
  const meta = [cal, loc].filter(Boolean).map(esc).join(" · ");
  node.innerHTML = `
    <div class="ev-time">${ev.allDay ? "<b>Journée</b>" : `<b>${esc(ev.start || "")}</b>${ev.end && ev.end !== ev.start ? esc(ev.end) : ""}`}</div>
    <div class="ev-main">
      <h3>${esc(ev.title || "(sans titre)")}${isNow(ev) ? '<span class="sr-only"> (en cours)</span>' : ""}</h3>
      ${meta ? `<p class="ev-meta">${meta}</p>` : ""}
      ${teams ? `<a class="teams" href="${esc(ev.teams)}" target="_blank" rel="noopener">${ICON.teams}Rejoindre Teams</a>` : ""}
    </div>`;
  return node;
}

async function showNext(container, fromISO) {
  try {
    const data = await getAgenda(fromISO, 21);
    const now = hhmm(new Date());
    const next = prepEvents(data.events || []).find(
      (e) => e.date > fromISO || (e.date === fromISO && !e.allDay && (e.start || "") >= now)
    );
    if (!next || !container.isConnected) return;
    container.querySelector(".next-up")?.remove(); // deux chargements rapprochés : une seule ligne
    container.append(el("div", "next-up",
      `Prochain : <b>${esc(relDay(next.date))}${next.allDay ? "" : ` à ${esc(next.start)}`} · ${esc(next.title)}</b>`));
  } catch {}
}

function renderDayFeed(box, items) {
  if (!box) return;
  if (!items.length) {
    box.replaceChildren(emptyState(ICON.inbox, "Rien de neuf", "Aucun message des agents ce jour-là."));
    return;
  }
  // une rangée par conversation (titre + dernier point), pas une par message
  const groups = buildGroups(items);
  if (!groups.length) {
    box.replaceChildren(emptyState(ICON.inbox, "Rien de neuf", "Aucun message des agents ce jour-là."));
    return;
  }
  const limit = isDesktop() ? groups.length : 5;
  box.replaceChildren(...groups.slice(0, limit).map((g, i) => convRow(g, i)));
  if (groups.length > limit) {
    const more = el("button", "more-row", `Voir les ${groups.length - limit} autres conversations`);
    more.type = "button";
    more.onclick = () => {
      state.filter = "all";
      state.q = "";
      location.hash = "#/journal";
    };
    box.append(more);
  }
}

const itemKey = (i) => `${i.agent}|${i.ts}`;

function msgRow(item, i = 0) {
  const b = el("button", "msg-row rise");
  b.type = "button";
  b.style.setProperty("--i", i);
  b.dataset.key = itemKey(item);
  b.innerHTML = `${avatarHTML(item.agent, item.initials)}
    <span class="row-main">
      <span class="row-top"><b>${esc(item.agentName)}</b><time>${esc(item.time || "")}</time></span>
      <span class="row-text">${esc(plain(item.text))}</span>
    </span>`;
  b.onclick = () => openDetail(item, b);
  return b;
}

/* ------------------------------------------------------------------ détail d’un message */

let detailSeq = 0;

function renderDetail(item, box) {
  const seq = ++detailSeq;
  const wrap = el("article", "detail");
  wrap.innerHTML = `
    <header class="detail-head">${avatarHTML(item.agent, item.initials, "lg")}
      <div><div class="detail-name">${esc(item.agentName)}</div>
      <div class="detail-meta">${esc(item.role || "")} · ${esc(cap(fmtShort.format(parseISO(item.date))))} à ${esc(item.time || "")}</div></div>
    </header>
    <div class="detail-body"><div class="detail-text md">${md(item.text)}</div><div class="detail-thread"></div></div>
    <footer class="detail-foot"></footer>`;
  wrap.querySelector(".detail-foot").append(replyButton(item));
  box.replaceChildren(wrap);
  box.scrollTop = 0;
  if (!item.session) return;
  api(`/api/session?agent=${encodeURIComponent(item.agent)}&session=${encodeURIComponent(item.session)}`)
    .then((data) => {
      const msgs = data.messages || [];
      if (seq !== detailSeq || data.error || msgs.length < 2) return; // hébergé : la session reste sur le Mac
      const thread = wrap.querySelector(".detail-thread");
      thread.append(el("h3", "", `Échange complet · ${msgs.length} messages`));
      const key = item.text.slice(0, 60);
      for (const m of msgs) {
        const mine = m.role === "user";
        const b = el("div", "bubble " + (mine ? "user" : "assistant md") + (!mine && m.text.startsWith(key) ? " hl" : ""));
        b.innerHTML = `<span class="t">${mine ? "Christian" : esc(data.agent)} · ${esc(sessionTime(m.time, item.date))}</span>${mine ? esc(m.text) : md(m.text)}`;
        thread.append(b);
      }
    })
    .catch(() => {});
}

// « 2026-11-20 09:53 » → « 09:53 » le même jour, sinon « ven. 20 nov. · 09:53 »
function sessionTime(t, sameDay) {
  const [d, hm] = String(t || "").split(" ");
  if (!hm || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return t || "";
  return d === sameDay ? hm : `${fmtShort.format(parseISO(d))} · ${hm}`;
}

function replyButton(item) {
  const b = el("a", "btn primary block", `${ICON.write}Répondre à ${esc(item.agentName)}`);
  b.href = `#/chat/${encodeURIComponent(item.agent)}`;
  b.onclick = () => {
    state.chatAgent = item.agent;
    store("hermy.chatAgent", item.agent);
  };
  return b;
}

function openDetail(item, trigger) {
  if (state.view === "journal" && isDesktop() && $("#reader")) {
    selectJournal(item);
    return;
  }
  openSheet(`Message de ${item.agentName}`, (body) => renderDetail(item, body), trigger);
}

/* ------------------------------------------------------------------ feuille / panneau latéral */

const backgroundNodes = () => [$("#view"), $(".rail"), $(".topbar")];

function openSheet(label, render, trigger) {
  const sheet = $("#sheet");
  sheet.setAttribute("aria-label", label);
  render($("#sheet-body"));
  $("#sheet-body").scrollTop = 0;
  if (!sheet.classList.contains("show")) {
    state.sheetReturn = trigger || document.activeElement;
    $("#scrim").classList.add("show");
    sheet.classList.add("show");
    sheet.inert = false;
    for (const n of backgroundNodes()) if (n) n.inert = true;
  }
  requestAnimationFrame(() => $("#sheet-close").focus({ preventScroll: true }));
}

function closeSheet(instant = false) {
  const sheet = $("#sheet");
  if (!sheet.classList.contains("show")) return;
  sheet.classList.remove("show");
  sheet.style.transform = "";
  $("#scrim").classList.remove("show");
  sheet.inert = true;
  for (const n of backgroundNodes()) if (n) n.inert = false;
  if (!instant && state.sheetReturn?.isConnected) state.sheetReturn.focus({ preventScroll: true });
  state.sheetReturn = null;
}

// Glisser la poignée vers le bas ferme la feuille (mobile).
(() => {
  const grip = $("#sheet-grip");
  const sheet = $("#sheet");
  let y0 = null;
  let dy = 0;
  grip.addEventListener("pointerdown", (e) => {
    y0 = e.clientY;
    dy = 0;
    grip.setPointerCapture(e.pointerId);
    sheet.style.transition = "none";
  });
  grip.addEventListener("pointermove", (e) => {
    if (y0 === null) return;
    dy = Math.max(0, e.clientY - y0);
    sheet.style.transform = `translateY(${dy}px)`;
  });
  const end = () => {
    if (y0 === null) return;
    y0 = null;
    sheet.style.transition = "";
    sheet.style.transform = "";
    if (dy > 90) closeSheet();
  };
  grip.addEventListener("pointerup", end);
  grip.addEventListener("pointercancel", end);
})();

/* ------------------------------------------------------------------ vue : Agenda */

function viewAgenda() {
  view("agenda", `
    <header class="view-head">
      <div><p class="kicker">Agenda</p><h1 id="m-label"></h1><p class="summary" id="m-sum">&nbsp;</p></div>
      <div class="seg" role="group" aria-label="Changer de mois">
        <button type="button" id="m-prev" aria-label="Mois précédent" title="Mois précédent">${ICON.prev}</button>
        <button type="button" id="m-today">Aujourd’hui</button>
        <button type="button" id="m-next" aria-label="Mois suivant" title="Mois suivant">${ICON.next}</button>
      </div>
    </header>
    <div class="panes agenda-panes">
      <section class="pane month-pane" aria-label="Mois">
        <div class="group month">
          <div class="grid7" aria-hidden="true">${["lun", "mar", "mer", "jeu", "ven", "sam", "dim"].map((d) => `<div class="dow">${d}</div>`).join("")}</div>
          <div class="grid7" id="month-grid" role="group" aria-label="Jours du mois (flèches pour se déplacer)"></div>
          <div class="month-foot">
            <button class="btn" type="button" data-action="calendars">${ICON.calendar}Calendriers</button>
            <span class="count" id="cal-count"></span>
          </div>
        </div>
      </section>
      <section class="pane" aria-labelledby="sel-label">
        <div class="pane-head"><h2 id="sel-label">Journée</h2><span class="count" id="sel-count"></span></div>
        <div class="group"><div class="scroll list timeline" id="sel-timeline">${skel()}</div></div>
      </section>
    </div>`);

  const setMonth = (d) => {
    state.month = new Date(d.getFullYear(), d.getMonth(), 1);
  };
  $("#m-prev").onclick = () => {
    setMonth(new Date(state.month.getFullYear(), state.month.getMonth() - 1, 1));
    loadMonth();
  };
  $("#m-next").onclick = () => {
    setMonth(new Date(state.month.getFullYear(), state.month.getMonth() + 1, 1));
    loadMonth();
  };
  $("#m-today").onclick = () => {
    state.selected = new Date();
    setMonth(state.selected);
    loadMonth(true);
  };
  $("#month-grid").onkeydown = (e) => {
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!delta) return;
    e.preventDefault();
    state.selected = addDays(state.selected, delta);
    if (state.selected.getMonth() !== state.month.getMonth() || state.selected.getFullYear() !== state.month.getFullYear()) {
      setMonth(state.selected);
    }
    loadMonth(true);
  };
  loadMonth();
}

async function loadMonth(focusSel = false) {
  const m = state.month;
  const first = new Date(m.getFullYear(), m.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7; // lundi = 0
  const gridStart = addDays(first, -offset);
  const last = new Date(m.getFullYear(), m.getMonth() + 1, 0);
  const total = Math.ceil((offset + last.getDate()) / 7) * 7;
  $("#m-label").textContent = fmtMonth.format(m);

  let data;
  try {
    data = await getAgenda(iso(gridStart), total);
  } catch {
    data = { events: [], error: "calendrier indisponible" };
  }
  if (!$("#month-grid")) return;
  const byDay = {};
  const events = prepEvents(data.events || []);
  for (const ev of events) (byDay[ev.date] ||= []).push(ev);

  const today = iso(new Date());
  const selISO = iso(state.selected);
  const cells = [];
  for (let i = 0; i < total; i++) {
    const d = addDays(gridStart, i);
    const ds = iso(d);
    const evs = byDay[ds] || [];
    const b = el("button", "day-cell");
    b.type = "button";
    if (d.getMonth() !== m.getMonth()) b.classList.add("out");
    if (ds === today) {
      b.classList.add("today");
      b.setAttribute("aria-current", "date");
    }
    b.setAttribute("aria-pressed", String(ds === selISO));
    b.tabIndex = ds === selISO ? 0 : -1; // une seule tabulation pour toute la grille
    b.setAttribute("aria-label", `${cap(fmtFull.format(d))}${evs.length ? `, ${plural(evs.length, "rendez-vous", "rendez-vous")}` : ""}`);
    b.innerHTML = `${d.getDate()}<span class="dots">${evs.slice(0, 3).map((e) =>
      `<i class="${e.family === "perso" ? "soft" : e.family === "holiday" ? "mute" : ""}"></i>`).join("")}</span>`;
    b.onclick = () => {
      state.selected = d;
      if (d.getMonth() !== m.getMonth()) state.month = new Date(d.getFullYear(), d.getMonth(), 1);
      loadMonth(true);
    };
    cells.push(b);
  }
  $("#month-grid").replaceChildren(...cells);
  if (!$("#month-grid").querySelector('[tabindex="0"]')) cells[0].tabIndex = 0;
  if (focusSel) $('#month-grid [aria-pressed="true"]')?.focus({ preventScroll: true });

  const inMonth = events.filter((e) => e.date.slice(0, 7) === iso(m).slice(0, 7) && e.family !== "holiday").length;
  const allCals = new Set((data.events || []).map((e) => e.calendar));
  const shownCals = [...allCals].filter((c) => !state.calHidden.has(c)).length;
  $("#cal-count").textContent = allCals.size ? `${shownCals} sur ${allCals.size} affichés` : "";
  $("#m-sum").textContent = inMonth ? `${plural(inMonth, "rendez-vous", "rendez-vous")} ce mois-ci` : " ";

  const selEvents = byDay[selISO] || [];
  $("#sel-label").textContent = `${relDay(selISO)} · ${fmtShort.format(state.selected)}`;
  $("#sel-count").textContent = selEvents.length ? plural(selEvents.length, "rendez-vous", "rendez-vous") : "";
  const tl = $("#sel-timeline");
  if (data.error) tl.replaceChildren(emptyState(ICON.calendar, "Calendrier indisponible", ""));
  else renderTimeline(tl, selEvents, selISO, outOfRange(data, selISO));
  if (focusSel && !isDesktop()) $("#sel-label").scrollIntoView({ block: "nearest", behavior: mq.reduce.matches ? "auto" : "smooth" });
}

/* ------------------------------------------------------------------ vue : Journal */

function viewJournal() {
  view("journal", `
    <header class="view-head">
      <div><h1>Journal</h1><p class="summary" id="j-sum">&nbsp;</p></div>
    </header>
    <div class="panes journal-panes">
      <section class="pane list-pane" aria-label="Messages">
        <div class="toolbar">
          <div class="tool-row">
            <label class="search">${ICON.search}<span class="sr-only">Rechercher</span>
              <input id="q" type="search" placeholder="Rechercher un sujet, une date…" value="${esc(state.q)}" autocomplete="off" enterkeyhint="search">
              <kbd aria-hidden="true">/</kbd></label>
            <div class="seg small" role="group" aria-label="Affichage du journal">
              <button type="button" data-jmode="topics" aria-pressed="${state.jmode === "topics"}">Sujets</button>
              <button type="button" data-jmode="feed" aria-pressed="${state.jmode === "feed"}">Fil</button>
            </div>
          </div>
          <div class="who-filter" id="who" role="group" aria-label="Filtrer par agent"></div>
        </div>
        <div class="group"><div class="scroll list" id="journal-list">${skel(3)}</div></div>
      </section>
      <section class="pane reader" id="reader" aria-label="Lecture"></section>
    </div>`);

  let t;
  $("#q").oninput = (e) => {
    state.q = e.target.value;
    clearTimeout(t);
    t = setTimeout(() => renderJournal(), 200);
  };
  for (const b of $$("[data-jmode]")) {
    b.onclick = () => {
      state.jmode = b.dataset.jmode;
      store("hermy.jmode", state.jmode);
      for (const x of $$("[data-jmode]")) x.setAttribute("aria-pressed", String(x === b));
      renderJournal();
    };
  }
  $("#journal-list").onkeydown = (e) => {
    const dir = e.key === "ArrowDown" || e.key === "j" ? 1 : e.key === "ArrowUp" || e.key === "k" ? -1 : 0;
    if (!dir) return;
    const rows = $$(".msg-row, .conv-row", e.currentTarget);
    const next = rows[rows.indexOf(document.activeElement) + dir];
    if (!next) return;
    e.preventDefault();
    next.focus();
    if (isDesktop()) next.click();
  };
  if (state.focusSearch) {
    state.focusSearch = false;
    requestAnimationFrame(() => $("#q")?.focus());
  }
  renderWho();
  renderJournal();
}

function renderWho() {
  const box = $("#who");
  if (!box) return;
  const counts = {};
  for (const i of state.feed) counts[i.agent] = (counts[i.agent] || 0) + 1;
  const all = el("button", "who", "Tout");
  all.type = "button";
  all.setAttribute("aria-pressed", String(state.filter === "all"));
  all.onclick = () => setFilter("all");
  const pills = state.agents.map((a) => {
    const b = el("button", "who icon", avatarHTML(a.id, a.initials));
    b.type = "button";
    b.title = `${a.name} · ${counts[a.id] || 0}`;
    b.setAttribute("aria-label", `${a.name}, ${counts[a.id] || 0} messages`);
    b.setAttribute("aria-pressed", String(state.filter === a.id));
    b.onclick = () => setFilter(state.filter === a.id ? "all" : a.id);
    return b;
  });
  box.replaceChildren(all, ...pills);
}

function setFilter(id) {
  state.filter = id;
  state.journalSel = "";
  state.convSel = "";
  state.openThemes.clear();
  renderWho();
  renderJournal();
}

const haystack = (i) => `${i.text} ${i.title || ""} ${i.date} ${fmtShort.format(parseISO(i.date))}`.toLowerCase();

let searchSeq = 0;
async function searchServer(q, local) {
  // Le client n’a que les 400 plus récents : on complète avec l’historique côté serveur.
  const seq = ++searchSeq;
  try {
    const params = new URLSearchParams({ q, limit: "200" });
    if (state.filter !== "all") params.set("agent", state.filter);
    const data = await api(`/api/journal?${params}`);
    if (seq !== searchSeq || state.q.trim().toLowerCase() !== q) return;
    const seen = new Set(local.map(itemKey));
    const merged = local.concat((data.items || []).filter((i) => !seen.has(itemKey(i))));
    merged.sort((a, b) => (a.ts < b.ts ? 1 : -1));
    renderJournal(merged);
  } catch {}
}

function renderJournal(override) {
  const box = $("#journal-list");
  if (!box) return;
  const q = state.q.trim().toLowerCase();
  if (!state.feed.length && state.feedState !== "ok") {
    box.replaceChildren(state.feedState === "error" ? emptyState(ICON.inbox, "Journal indisponible", "Réessaie dans un instant.") : el("div", "", skel(3)));
    return;
  }
  if (state.jmode === "topics" && !override) {
    renderTopics(box, state.q.trim());
    return;
  }
  const partial = state.feedTotal > state.feed.length;
  let items = override || state.feed;
  if (!override) {
    if (state.filter !== "all") items = items.filter((i) => i.agent === state.filter);
    if (q) items = items.filter((i) => haystack(i).includes(q));
    if (q && partial) searchServer(q, items);
  }

  const groups = new Map();
  for (const i of items) {
    if (!groups.has(i.date)) groups.set(i.date, []);
    groups.get(i.date).push(i);
  }
  const nodes = [];
  let n = 0;
  for (const [day, list] of groups) {
    nodes.push(el("div", "day-label", `${esc(relDay(day))} <span>${esc(fmtShort.format(parseISO(day)))}</span>`));
    for (const it of list) nodes.push(msgRow(it, n++));
  }
  if (!items.length) {
    nodes.push(q ? emptyState(ICON.search, "Aucun résultat", `Rien pour « ${state.q.trim()} ».`) : emptyState(ICON.inbox, "Aucun message", "Rien pour ce filtre."));
  }
  if (partial && !q && items.length) {
    nodes.push(el("div", "note", `Les ${state.feed.length} messages les plus récents sur ${state.feedTotal}. La recherche couvre tout l’historique.`));
  }
  box.replaceChildren(...nodes);

  const agent = state.agents.find((a) => a.id === state.filter);
  $("#j-sum").textContent = [
    agent ? agent.name : "Tous les agents",
    plural(items.length, "message", "messages") + (q ? " trouvés" : ""),
  ].join(" · ");

  if (isDesktop()) {
    const current = items.find((i) => itemKey(i) === state.journalSel) || items[0];
    if (current) selectJournal(current);
    else $("#reader")?.replaceChildren(emptyState(ICON.inbox, "Rien à lire", ""));
  }
}

function selectJournal(item) {
  state.journalSel = itemKey(item);
  for (const r of $$("#journal-list .msg-row")) {
    if (r.dataset.key === state.journalSel) r.setAttribute("aria-current", "true");
    else r.removeAttribute("aria-current");
  }
  const reader = $("#reader");
  if (reader) renderDetail(item, reader);
}

/* ------------------------------------------------------------------ vue : Agents */

function viewAgents() {
  view("agents", `
    <header class="view-head">
      <div><h1>Agents</h1><p class="summary" id="ag-sum">&nbsp;</p></div>
      <button class="btn ghost" type="button" id="open-activity">${ICON.shield}Activité</button>
    </header>
    <div class="panes agents-panes">
      <section class="pane" aria-label="Agents"><div class="pane-body scroll"><div class="agent-grid" id="agent-grid">${skel(4)}</div></div></section>
    </div>`);
  const ab = $("#open-activity");
  ab.onclick = () => openActivity(ab);
  loadAgents();
}

async function loadAgents() {
  try {
    const { agents } = await api("/api/agents");
    state.agents = (agents || []).slice().sort(byOrder);
    const grid = $("#agent-grid");
    if (!grid) return;
    const week = state.agents.reduce((s, a) => s + (a.week || 0), 0);
    $("#ag-sum").textContent = `${plural(state.agents.length, "agent", "agents")} · ${plural(week, "message", "messages")} cette semaine`;
    grid.replaceChildren(
      ...state.agents.map((a, i) => {
        const card = el("article", "agent-card rise");
        card.style.setProperty("--i", i);
        card.innerHTML = `
          <div class="agent-top">${avatarHTML(a.id, a.initials, "lg")}
            <div><div class="agent-name">${esc(a.name)}</div><div class="agent-role">${esc(a.role)}</div></div></div>
          <div class="agent-stats"><span><b>${Number(a.week) || 0}</b>cette semaine</span><span><b>${Number(a.total) || 0}</b>au total</span></div>
          <div>
            <p class="agent-last">${a.last ? esc(plain(a.last.text)) : "Aucun message pour l’instant."}</p>
            ${a.last ? `<p class="agent-when">${esc(relDay(a.last.date))}</p>` : ""}
          </div>
          <div class="agent-actions">
            <a class="btn" href="#/chat/${encodeURIComponent(a.id)}">${ICON.write}Écrire</a>
            <button class="btn icon-only journal-btn" type="button" aria-label="Journal de ${esc(a.name)}" title="Journal de ${esc(a.name)}">${ICON.journal}</button>
            <button class="btn icon-only charter-btn" type="button" aria-label="Charte de ${esc(a.name)}" title="Charte de ${esc(a.name)}">${ICON.shield}</button>
            <a class="btn icon-only" href="#/carte/${encodeURIComponent(a.id)}" aria-label="Carte de ${esc(a.name)}" title="Carte de ${esc(a.name)}">${ICON.map}</a>
          </div>`;
        card.querySelector("a.btn").onclick = () => {
          state.chatAgent = a.id;
          store("hermy.chatAgent", a.id);
        };
        const cb = card.querySelector(".charter-btn");
        cb.onclick = () => openCharter(a.id, cb);
        card.querySelector(".journal-btn").onclick = () => {
          state.filter = a.id;
          state.q = "";
          state.journalSel = "";
          state.convSel = "";
          state.openThemes.clear();
          location.hash = "#/journal";
        };
        return card;
      })
    );
  } catch {
    $("#agent-grid")?.replaceChildren(emptyState(ICON.inbox, "Agents indisponibles", "Réessaie dans un instant."));
  }
}

/* ------------------------------------------------------------------ vue : Chat */

function chatMeta(id) {
  const list = state.chatOverview.length ? state.chatOverview : state.agents;
  return list.find((a) => a.id === id) || { id, name: id === "hermy" ? "Hermy" : cap(id), role: "", initials: (id || "?")[0].toUpperCase() };
}

// Âge de l'instantané Railway en secondes (0 en local : données lues en direct).
function syncAge() {
  const h = state.health;
  if (!h?.hosted || h.age_s == null) return 0;
  return h.age_s + (Date.now() - state.healthAt) / 1000;
}

function viewChat(param) {
  const v = view("chat-view", `
    <header class="view-head"><div><h1>Chat</h1></div></header>
    <div class="panes chat-panes">
      <section class="pane list-pane" aria-label="Agents">
        <div class="group"><nav class="scroll list chat-list" id="chat-list" aria-label="Choisir un agent">${skel(3)}</nav></div>
      </section>
      <section class="pane convo-pane" aria-label="Conversation">
        <div class="group"><div class="convo" id="convo">
          <header class="convo-head">
            <button class="icon-btn back" type="button" id="convo-back" aria-label="Retour aux agents">${ICON.prev}</button>
            <span id="convo-av"></span>
            <div><h2 class="convo-name" id="convo-name">&nbsp;</h2><div class="convo-status" id="convo-status"></div></div>
          </header>
          <div class="thread" id="chat-thread">${skel(2)}</div>
          <form class="composer" id="composer">
            <label class="sr-only" for="chat-input">Message</label>
            <textarea id="chat-input" rows="1" placeholder="Écrire un message…"></textarea>
            <button type="button" class="ask-mic small" id="chat-mic" aria-label="Dicter" title="Dicter">${ICON.mic}</button>
            <button type="submit" class="send" id="chat-send" aria-label="Envoyer">${ICON.send}</button>
          </form>
        </div></div>
      </section>
    </div>`);
  v.id = "chat-view";
  $("#convo-back").onclick = () => (location.hash = "#/chat");
  $("#composer").onsubmit = (e) => {
    e.preventDefault();
    sendChat();
  };
  $("#chat-mic").onclick = () => dictateInto($("#chat-input"), $("#chat-mic"), () => $("#composer").requestSubmit());

  const ta = $("#chat-input");
  ta.oninput = () => autosize(ta);
  ta.onkeydown = (e) => {
    // Bureau : Entrée envoie, Maj+Entrée va à la ligne. Mobile : Entrée va à la ligne, le bouton envoie.
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(pointer: fine)").matches) {
      e.preventDefault();
      $("#composer").requestSubmit();
    }
  };
  loadChatOverview().then(renderChatList);
  openConversation(param);
}

function openConversation(param) {
  const mobile = !isDesktop();
  let agent = param || (mobile ? "" : state.chatAgent || "hermy");
  const inConvo = !!agent;
  document.body.classList.toggle("in-convo", mobile && inConvo);
  $(".list-pane")?.classList.toggle("mobile-hidden", mobile && inConvo);
  $(".convo-pane")?.classList.toggle("mobile-hidden", mobile && !inConvo);
  $("#chat-view > .view-head")?.toggleAttribute("hidden", mobile && inConvo);
  if (!inConvo) {
    clearInterval(state.chatTimer);
    state.chatOpen = "";
    renderChatList();
    return;
  }
  if (state.chatOpen === agent && $("#chat-thread")?.dataset.agent === agent) return;
  state.chatAgent = agent;
  state.chatOpen = agent;
  store("hermy.chatAgent", agent);
  state.chatLastId = 0;
  state.chatLastDay = "";
  const thread = $("#chat-thread");
  thread.dataset.agent = agent;
  thread.innerHTML = skel(2);
  updateConvoHead();
  renderChatList();
  loadChat(true);
  clearInterval(state.chatTimer);
  state.chatTimer = setInterval(() => {
    if (!document.hidden) loadChat(false);
  }, 2500);
  if (!mobile) requestAnimationFrame(() => $("#chat-input")?.focus({ preventScroll: true }));
}

async function loadChatOverview() {
  try {
    const { agents } = await api("/api/chat/overview");
    state.chatOverview = (agents || []).slice().sort(byOrder);
  } catch {
    if (!state.chatOverview.length) state.chatOverview = state.agents.map((a) => ({ ...a, busy: false }));
  }
}

function renderChatList() {
  const box = $("#chat-list");
  if (!box) return;
  const list = state.chatOverview.length ? state.chatOverview : state.agents;
  if (!list.length) return;
  box.replaceChildren(
    ...list.map((a) => {
      const link = el("a", "chat-pick");
      link.href = `#/chat/${encodeURIComponent(a.id)}`;
      if (a.id === state.chatOpen) link.setAttribute("aria-current", "true");
      const last = a.busy
        ? '<span class="pick-busy">répond…</span>'
        : a.last ? `${a.last.role === "user" ? "Toi : " : ""}${esc(plain(a.last.text))}` : "Aucun échange pour l’instant";
      link.innerHTML = `${avatarHTML(a.id, a.initials)}
        <span class="row-main"><span class="pick-top"><b>${esc(a.name)}</b><span>${esc(a.role || "")}</span></span>
        <span class="pick-last">${last}</span></span>`;
      return link;
    })
  );
}

function updateConvoHead(busy) {
  const meta = chatMeta(state.chatAgent);
  $("#convo-name").textContent = meta.name;
  $("#convo-av").innerHTML = avatarHTML(state.chatAgent, meta.initials);
  $("#convo-status").textContent = busy
    ? syncAge() > 600 ? "en attente du Mac" : "répond…"
    : meta.role || "";
  $("#chat-input").placeholder = state.chatAgent === "hermy" && isDesktop() ? "Écrire à Hermy… (@Félix pour aller direct)" : `Écrire à ${meta.name}…`;
}

function chatDayLabel(dateISO) {
  return dateISO === iso(new Date()) ? "Aujourd’hui" : `${relDay(dateISO)} · ${fmtShort.format(parseISO(dateISO))}`;
}

function renderChatMsg(m, animate) {
  const parts = m.role !== "user" && Array.isArray(m.meta?.parts) ? m.meta.parts : null;
  if (parts && parts.length) return renderParts(m, parts, animate);
  const row = el("div", "msg " + (m.role === "user" ? "me" : "them") + (animate ? " in" : ""));
  let time = m.time || "";
  if (m.ts) {
    const d = new Date(m.ts);
    if (!Number.isNaN(d.getTime())) time = hhmm(d); // heure locale depuis ts, jamais celle du serveur
  }
  const col = m.role === "user"
    ? `<div class="msg-col"><div class="bubble">${esc(m.text)}</div><span class="t">${esc(time)}</span></div>`
    : `<div class="msg-col"><div class="bubble md">${md(m.text)}</div><span class="t">${esc(time)}</span></div>`;
  if (m.role === "user") row.innerHTML = col;
  else row.innerHTML = `${avatarHTML(m.agent, chatMeta(m.agent).initials, "sm")}${col}`;
  return row;
}

// Une réponse passée par le harness : une bulle par agent, avec qui répond et pourquoi,
// puis les actions proposées (cartes d’accord).
function renderParts(m, parts, animate) {
  const group = el("div", "msg-group");
  let time = m.time || "";
  if (m.ts) {
    const d = new Date(m.ts);
    if (!Number.isNaN(d.getTime())) time = hhmm(d);
  }
  const routed = m.agent === "hermy";
  parts.forEach((p, i) => {
    const meta = chatMeta(p.by);
    const row = el("div", "msg them" + (animate ? " in" : ""));
    if (animate) row.style.animationDelay = `${i * 60}ms`;
    const via = routed && (p.by !== "hermy" || parts.length > 1)
      ? `<span class="via"><b>${esc(meta.name)}</b>${p.why ? ` · ${esc(p.why)}` : ""}</span>` : "";
    const bubble = p.status === "error"
      ? `<div class="bubble err" role="alert"><span>${esc(friendlyError(p.error))}</span></div>`
      : `<div class="bubble md">${md(p.text || "")}</div>`;
    row.innerHTML = `${avatarHTML(p.by, meta.initials, "sm")}<div class="msg-col">${via}${bubble}${i === parts.length - 1 ? `<span class="t">${esc(time)}</span>` : ""}</div>`;
    const col = row.querySelector(".msg-col");
    for (const id of p.actions || []) col.insertBefore(decisionSlot(id), col.querySelector(".t"));
    group.append(row);
  });
  return group;
}

function renderTyping() {
  const meta = chatMeta(state.chatAgent);
  const away = syncAge() > 600; // le Mac ne pousse plus : la réponse attendra son réveil
  const row = el("div", "msg them typing");
  row.id = "typing";
  row.innerHTML = `${avatarHTML(state.chatAgent, meta.initials, "sm")}
    <div class="msg-col"><div class="bubble"><span class="dots3" aria-hidden="true"><i></i><i></i><i></i></span>
    ${away ? `En attente du Mac — ${esc(meta.name)} répondra à son réveil` : state.chatAgent === "hermy" ? "Hermy confie ta demande au bon agent…" : `${esc(meta.name)} écrit…`}</div></div>`;
  return row;
}

async function loadChat(reset = false) {
  const thread = $("#chat-thread");
  if (!thread) return;
  if (!reset && state.chatInflight) {
    state.chatAgain = true; // relancé dès la fin du relevé en cours
    return;
  }
  if (reset) state.chatGen++;
  const gen = state.chatGen;
  const agent = state.chatAgent;
  state.chatInflight = true;
  try {
    const data = await api(`/api/chat?agent=${encodeURIComponent(agent)}&after=${reset ? 0 : state.chatLastId}`);
    // Réponse arrivée après un changement d'agent ou une remise à zéro : ignorée,
    // sinon elle injecterait un autre fil et pousserait le curseur au-delà d'un « pending ».
    if (gen !== state.chatGen || agent !== state.chatAgent) return;
    const stick = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 140;
    if (reset) {
      thread.replaceChildren();
      state.chatLastDay = "";
      state.chatLastUser = "";
    }
    $("#typing")?.remove();
    let replies = 0;
    for (const m of data.messages || []) {
      if (m.status === "pending") break; // jamais de curseur au-delà d'une réponse attendue
      state.chatLastId = Math.max(state.chatLastId, m.id);
      if (thread.querySelector(`[data-id="${Number(m.id)}"]`)) continue; // déjà affiché
      const day = m.ts ? iso(new Date(m.ts)) : m.date || "";
      if (day && day !== state.chatLastDay) {
        state.chatLastDay = day;
        thread.append(el("div", "chat-day", esc(chatDayLabel(day))));
      }
      let row;
      if (m.role === "user") state.chatLastUser = m.text;
      const failed = m.status === "error" || (m.role !== "user" && NOISE.test(String(m.text || "").trim()));
      if (failed) {
        row = errorRow(m, state.chatLastUser, !reset);
      } else {
        row = renderChatMsg(m, !reset);
        if (m.role !== "user") replies++;
      }
      row.dataset.id = m.id;
      thread.append(row);
    }
    if (data.busy && (reset || stick)) thread.append(renderTyping());
    updateConvoHead(data.busy);
    if (!thread.querySelector(".msg")) {
      const meta = chatMeta(agent);
      thread.replaceChildren(agent === "hermy"
        ? emptyState(ICON.chat, "Écris à Hermy", "Il confie chaque demande à l’agent qui a le bon contexte. @Félix pour aller direct.")
        : emptyState(ICON.chat, `Écris à ${meta.name}`, "Il garde la mémoire de vos échanges."));
    } else {
      thread.querySelector(".empty")?.remove();
    }
    if (reset || stick) thread.scrollTop = thread.scrollHeight;
    if (!reset && replies) {
      announce(`${chatMeta(agent).name} a répondu.`);
      loadChatOverview().then(renderChatList);
    }
  } catch {
    if (reset && gen === state.chatGen) thread.replaceChildren(emptyState(ICON.chat, "Conversation indisponible", "Réessaie dans un instant."));
  } finally {
    if (gen === state.chatGen) {
      state.chatInflight = false;
      if (state.chatAgain) {
        state.chatAgain = false;
        loadChat(false);
      }
    }
  }
}

// Erreur technique → phrase claire ; le détail reste accessible, et on peut renvoyer le message.
function friendlyError(raw) {
  const r = String(raw || "");
  if (/\b402\b|payment|credit|crédit|quota|billing|insufficient/i.test(r) || NOISE.test(r.trim())) {
    return "Le modèle n’a plus de crédit : la demande n’a pas été traitée. Recharge le fournisseur, puis réessaie.";
  }
  if (/délai|timeout|timed out|trop de temps/i.test(r)) return "L’agent a mis trop de temps à répondre.";
  if (/redémarr|interrompu/i.test(r)) return "Réponse interrompue : le serveur a redémarré.";
  if (/introuvable|not found|no such file|command not found/i.test(r)) return "L’agent est introuvable sur le Mac.";
  if (/agent inconnu/i.test(r)) return "Agent inconnu.";
  return "L’agent n’a pas pu répondre.";
}

function errorRow(m, retryText, animate) {
  const raw = m.error || m.text || "";
  const nice = friendlyError(raw);
  const row = el("div", "msg them" + (animate ? " in" : ""));
  row.innerHTML = `${avatarHTML(state.chatAgent, chatMeta(state.chatAgent).initials, "sm")}
    <div class="msg-col">
      <div class="bubble err" role="alert"><span>${esc(nice)}</span>
        ${raw && raw !== nice ? `<details><summary>Détails techniques</summary><code>${esc(clip(raw, 400))}</code></details>` : ""}</div>
      ${retryText ? '<button class="retry" type="button">Réessayer</button>' : ""}
    </div>`;
  const btn = row.querySelector(".retry");
  if (btn) {
    btn.onclick = async () => {
      btn.disabled = true;
      btn.textContent = "Envoi…";
      const ok = await sendChat(retryText);
      if (ok) btn.remove();
      else {
        btn.disabled = false;
        btn.textContent = "Réessayer";
      }
    };
  }
  return row;
}

function autosize(ta) {
  ta.style.height = "auto";
  ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
}

async function sendChat(retryText) {
  const input = $("#chat-input");
  const btn = $("#chat-send");
  const retry = typeof retryText === "string";
  const text = (retry ? retryText : input?.value || "").trim();
  if (!text) return false;
  if (!retry) {
    input.value = "";
    input.style.height = "";
  }
  btn.disabled = true;
  let ok = false;
  const fail = (msg) => {
    if (!retry) {
      input.value = text; // le brouillon n’est jamais perdu
      autosize(input);
    }
    $("#chat-thread")?.append(el("div", "msg them in", `<div class="msg-col"><div class="bubble err">${esc(msg)}</div></div>`));
    const t = $("#chat-thread");
    if (t) t.scrollTop = t.scrollHeight;
  };
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ agent: state.chatAgent, text }),
    });
    if (res.status === 401) {
      if (!retry) input.value = text;
      showGate();
      return false;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) fail(data.error || "Envoi impossible.");
    else {
      ok = true;
      await loadChat(false);
    }
  } catch {
    fail("Réseau indisponible.");
  } finally {
    btn.disabled = false;
    if (!retry) input?.focus();
    loadChatOverview().then(renderChatList);
  }
  return ok;
}

/* ------------------------------------------------------------------ harness : décisions, chartes, activité
   Les agents proposent, tu décides. Niveau 2 : un geste suffit (et bientôt « oui, vas-y »).
   Niveau 3 : confirmation explicite à l’écran. Les interdits n’arrivent jamais ici. */

const LEVEL_TEXT = { 2: "Réversible", 3: "Sans retour", 4: "Interdit" };
const decById = (id) => state.decisions.find((d) => d.id === id);
const agentInitials = (id) => chatMeta(id).initials || (id || "?")[0].toUpperCase();

function loadDecisions() {
  // Plusieurs cartes inconnues ou appels simultanés : un seul relevé, que tous attendent.
  if (state.decLoading) return state.decLoading;
  state.decLoading = (async () => {
    try {
      const data = await api("/api/decisions");
      state.decisions = data.decisions || [];
      renderDecisionsEverywhere();
    } catch {
      /* hors ligne : on garde l’état connu */
    } finally {
      state.decLoading = null;
      scheduleDecisions();
    }
  })();
  return state.decLoading;
}

function scheduleDecisions() {
  clearTimeout(state.decTimer);
  const moving = state.decisions.some((d) => d.status === "running" || d.status === "queued");
  state.decTimer = setTimeout(() => (document.hidden ? scheduleDecisions() : loadDecisions()), moving ? 2500 : 15000);
}

function upsertDecision(d) {
  if (!d) return;
  const i = state.decisions.findIndex((x) => x.id === d.id);
  if (i >= 0) state.decisions[i] = d;
  else state.decisions.unshift(d);
}

function renderDecisionsEverywhere() {
  const n = state.decisions.filter((d) => d.status === "pending").length;
  for (const b of $$(".nav-badge")) {
    b.hidden = !n;
    b.textContent = n > 9 ? "9+" : String(n);
  }
  for (const nav of $$('.nav[data-tab="today"]')) nav.setAttribute("aria-label", n ? `Aujourd’hui, ${plural(n, "action à valider", "actions à valider")}` : "Aujourd’hui");
  for (const node of $$("[data-decision]")) {
    const d = decById(Number(node.dataset.decision));
    // On ne redessine que ce qui a changé : un bouton armé ou ayant le focus reste en place.
    if (d && node.dataset.status !== d.status && !node.contains(document.activeElement)) node.replaceWith(decisionCard(d, node.classList.contains("compact")));
  }
  renderDecideStrip();
}

function decisionSlot(id) {
  const d = decById(id);
  if (d) return decisionCard(d);
  const ph = el("div", "decision", '<p class="dec-sum">Action proposée…</p>');
  ph.dataset.decision = id;
  ph.dataset.status = "unknown";
  loadDecisions();
  return ph;
}

function decisionCard(d, compact = false) {
  const card = el("article", "decision" + (compact ? " compact" : "") + ` st-${d.status}`);
  card.dataset.decision = d.id;
  card.dataset.status = d.status;
  const lvl = Number(d.level) || 0;
  const foot = {
    pending: `<button class="btn primary" type="button" data-answer="approve">${lvl >= 3 ? "Valider…" : "Valider"}</button><button class="btn" type="button" data-answer="reject">Ignorer</button>`,
    queued: `<span class="dec-state">${d.queuedAnswer === "reject" ? "Refus transmis au Mac…" : "Accord transmis au Mac…"}</span>`,
    running: '<span class="dec-state"><span class="dots3" aria-hidden="true"><i></i><i></i><i></i></span> En cours…</span>',
    done: `<span class="dec-state ok">Fait</span>${d.result ? `<p class="dec-result">${esc(clip(plain(d.result), 220))}</p>` : ""}`,
    error: `<span class="dec-state">Échec</span>${d.result ? `<p class="dec-result">${esc(clip(plain(d.result), 220))}</p>` : ""}`,
    rejected: '<span class="dec-state">Ignorée</span>',
    blocked: `<span class="dec-state">Bloquée par le contrôle</span><p class="dec-result">${esc(d.reason || "")}</p>`,
    free: "",
  }[d.status] ?? "";
  card.innerHTML = `
    <div class="dec-head">${avatarHTML(d.agent, agentInitials(d.agent), "sm")}
      <div class="dec-title"><b>${esc(d.label || d.type)}</b><span>${esc(d.agentName || chatMeta(d.agent).name)}</span></div>
      <span class="dec-lvl lvl-${lvl}">${esc(LEVEL_TEXT[lvl] || "")}</span></div>
    <p class="dec-sum">${esc(d.summary)}</p>
    ${d.details && !compact ? `<details class="dec-more"><summary>Détails</summary><p>${esc(d.details)}</p></details>` : ""}
    <div class="dec-foot" aria-live="polite">${foot}</div>`;
  for (const b of card.querySelectorAll("[data-answer]")) {
    b.onclick = () => onDecisionClick(card, d, b);
  }
  return card;
}

function onDecisionClick(card, d, btn) {
  const answer = btn.dataset.answer;
  if (answer === "approve" && d.level >= 3 && !card.classList.contains("armed")) {
    // Action sans retour : deuxième geste explicite, désarmé au bout de 6 s.
    card.classList.add("armed");
    btn.textContent = "Confirmer";
    btn.setAttribute("aria-describedby", `warn-${d.id}`);
    const warn = el("p", "dec-warn", "Action sans retour : confirme pour l’exécuter.");
    warn.id = `warn-${d.id}`;
    card.querySelector(".dec-foot").append(warn);
    clearTimeout(card._t);
    card._t = setTimeout(() => {
      if (!card.isConnected) return;
      card.classList.remove("armed");
      btn.textContent = "Valider…";
      warn.remove();
    }, 6000);
    return;
  }
  for (const b of card.querySelectorAll("button")) b.disabled = true;
  const armed = card.classList.contains("armed");
  if (answer === "approve" && d.level >= 3 && armed && state.health?.hosted && SEC.passkeys) {
    // Action sans retour : Touch ID ou Face ID, dans le même geste que « Confirmer ».
    passkeyLogin()
      .then(() => answerDecision(d.id, answer, true))
      .catch((err) => {
        announce(passkeyError(err));
        for (const b of card.querySelectorAll("button")) b.disabled = false;
      });
    return;
  }
  answerDecision(d.id, answer, armed);
}

// Point d’entrée unique (écran aujourd’hui, voix à l’étape suivante).
async function answerDecision(id, answer, confirm = false, via = "écran") {
  try {
    const res = await fetch("/api/decision", {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ id, answer, confirm, via }),
    });
    if (res.status === 401) {
      showGate();
      return false;
    }
    const data = await res.json().catch(() => ({}));
    if (res.status === 403 && data.stepup) {
      announce("Confirme avec ta passkey.");
      for (const node of $$(`[data-decision="${Number(id)}"] button`)) node.disabled = false;
      return false;
    }
    upsertDecision(data.decision);
    if (!res.ok) announce(data.error || "Réponse refusée.");
    else announce(answer === "approve" ? "Accord donné." : "Action ignorée.");
    for (const node of $$(`[data-decision="${Number(id)}"]`)) node.dataset.status = "";
    renderDecisionsEverywhere();
    scheduleDecisions();
    return res.ok;
  } catch {
    announce("Réseau indisponible.");
    for (const node of $$(`[data-decision="${Number(id)}"] button`)) node.disabled = false;
    return false;
  }
}

function renderDecideStrip() {
  const box = $("#decide");
  if (!box) return;
  const live = state.decisions.filter((d) => ["pending", "queued", "running"].includes(d.status));
  box.hidden = !live.length;
  if (!live.length) return;
  const pending = live.filter((d) => d.status === "pending").length;
  $("#dec-count").textContent = pending ? plural(pending, "en attente", "en attente") : "en cours";
  const row = $("#decide-row");
  const ids = live.map((d) => `${d.id}:${d.status}`).join(",");
  if (row.dataset.ids === ids || row.contains(document.activeElement)) return;
  row.dataset.ids = ids;
  row.replaceChildren(...live.map((d) => decisionCard(d, true)));
}

async function loadHarness() {
  if (state.harness) return state.harness;
  try {
    state.harness = await api("/api/harness");
  } catch {
    state.harness = null;
  }
  return state.harness;
}

const FORBIDDEN_TEXT = {
  payment: "payer", transfer: "virer de l’argent", purchase: "acheter", trade: "faire une transaction financière",
  credentials: "saisir un mot de passe ou un identifiant", password: "saisir un mot de passe ou un identifiant",
  policy: "modifier leurs propres règles", charter: "modifier leurs propres règles",
};

async function openCharter(id, trigger) {
  const h = await loadHarness();
  const a = h?.agents?.[id];
  const meta = chatMeta(id);
  openSheet(`Charte de ${meta.name}`, (box) => {
    const forbidden = [...new Set((h?.forbidden || []).map((f) => FORBIDDEN_TEXT[f]).filter(Boolean))];
    box.innerHTML = a ? `
      <div class="detail-head">${avatarHTML(id, meta.initials, "lg")}<div><h2>${esc(a.name)}</h2><p class="kicker">${esc(a.role)} · charte</p></div></div>
      <div class="charter">
        <h3>Périmètre</h3><p>${esc(a.sait || "—")}</p>
        <h3>Peut proposer, avec ton accord</h3>
        ${a.outils?.length ? `<ul class="charter-list">${a.outils.map((o) => `<li><span>${esc(o.label)}</span><span class="dec-lvl lvl-${o.level}">${esc(LEVEL_TEXT[o.level] || "")}</span></li>`).join("")}</ul>`
          : "<p>Rien : cet agent répond seulement.</p>"}
        <h3>Ne fait jamais</h3>
        <ul class="charter-never">${(a.jamais || []).map((j) => `<li>${esc(cap(j))}</li>`).join("") || "<li>—</li>"}</ul>
        <h3>Pour tous les agents</h3>
        <p>Bloqué, quoi que tu dises : ${esc(forbidden.join(", "))}.</p>
        <p class="charter-note">Hermy ne connaît de chaque agent que cette charte, jamais sa mémoire. Chaque agent ne reçoit que la partie de ta demande qui le concerne.</p>
      </div>` : emptyState(ICON.shield, "Charte indisponible", "Le Mac n’a pas encore transmis les chartes.").outerHTML;
  }, trigger);
}

function activityText(t) {
  const d = t.detail || {};
  const name = (id) => chatMeta(id).name;
  switch (t.kind) {
    case "orchestrateur": {
      const who = (d.agents || []).map(name).join(", ");
      const how = { direct: "écrit directement", mention: "mention", debut: "demande réservée", mots: "mots-clés", "découpage": "demande découpée", "confié": "confié par Hermy" }[d.method] || d.method;
      return `Demande confiée à ${who} · ${how}`;
    }
    case "agent":
      return d.status === "done" ? `${name(t.agent)} a répondu en ${(d.ms / 1000).toLocaleString("fr-CA", { maximumFractionDigits: 1 })} s` : `${name(t.agent)} n’a pas pu répondre`;
    case "contrôle":
      return d.verdict === "bloqué" ? `${name(t.agent)} : action bloquée (${d.reason || d.type})` : d.verdict === "accord" ? `${name(t.agent)} propose une action : accord demandé` : `${name(t.agent)} : action libre`;
    case "décision":
      return `Action ${d.answer}${d.via === "voix" ? " à la voix" : ""}`;
    case "exécution":
      return d.status === "done" ? `${name(t.agent)} a exécuté l’action approuvée` : `${name(t.agent)} : échec de l’action approuvée`;
    default:
      return t.kind;
  }
}

function openActivity(trigger) {
  openSheet("Activité du harness", (box) => {
    box.innerHTML = `<div class="detail-head"><div><h2>Activité du harness</h2><p class="kicker">Qui a répondu, ce qui a été demandé, bloqué ou approuvé</p></div></div>
      <div class="list activity" id="activity">${skel(3)}</div>`;
    loadActivity();
  }, trigger);
}

async function loadActivity() {
  const box = $("#activity");
  if (!box) return;
  try {
    const { traces } = await api("/api/traces");
    if (!traces?.length) {
      box.replaceChildren(emptyState(ICON.shield, "Rien pour l’instant", "Chaque demande laissera ici une trace : qui a répondu, ce qui a été demandé, bloqué ou approuvé."));
      return;
    }
    box.replaceChildren(...traces.slice(0, 40).map((t) => {
      const row = el("div", "act-row");
      const d = new Date(t.ts);
      row.innerHTML = `${t.agent ? avatarHTML(t.agent, agentInitials(t.agent), "sm") : ""}<span class="row-main">${esc(activityText(t))}</span><span class="act-t">${Number.isNaN(d.getTime()) ? "" : `${esc(relDay(iso(d)))} ${hhmm(d)}`}</span>`;
      return row;
    }));
  } catch {
    box.replaceChildren(emptyState(ICON.shield, "Activité indisponible", "Réessaie dans un instant."));
  }
}

/* ------------------------------------------------------------------ voix : dictée, lecture, accord à la voix
   Deux moteurs de dictée : celui du navigateur (Safari, Chrome, iPhone) et, sinon (Brave, Firefox),
   la dictée locale du Mac (whisper.cpp) : l’audio est enregistré ici en WAV et transcrit sur le Mac. */

const APP_VERSION = "v27";
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const VOICE = { server: null, live: false, tts: false, browserBroken: !!navigator.brave, busy: false, stop: null, cancel: null };
const normWords = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘]/g, "'");
const YES = /^(oui|ouais|vas[- ]?y|go|ok|okay|d'?accord|valide|valider|confirme|c'?est bon|parfait|fais[- ]le|allez)\b/;
const NO = /^(non|annule|annuler|laisse|laisse tomber|stop|pas maintenant|ignore|ignorer|refuse)\b/;

async function voiceCaps(refresh = false, warm = false) {
  if (refresh || VOICE.server === null) {
    try {
      const caps = await api(warm ? "/api/voice?warm=1" : "/api/voice");
      VOICE.server = !!caps.server;
      VOICE.live = !!caps.live;
      VOICE.tts = !!caps.tts;
    } catch {
      VOICE.server = false;
      VOICE.tts = false;
    }
  }
  return { mic: !!navigator.mediaDevices?.getUserMedia, browser: !!SR && !VOICE.browserBroken, server: VOICE.server };
}

function listenBrowser(onText) {
  return new Promise((resolve, reject) => {
    const rec = new SR();
    rec.lang = "fr-CA";
    rec.interimResults = true;
    rec.continuous = false;
    let final = "";
    let settled = false;
    const done = (fn, v) => {
      if (settled) return;
      settled = true;
      VOICE.stop = VOICE.cancel = null;
      fn(v);
    };
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      onText?.(`${final} ${interim}`.trim());
    };
    rec.onerror = (e) => {
      if (e.error === "network" || e.error === "service-not-allowed" || e.error === "language-not-supported") VOICE.browserBroken = true;
      if (e.error === "no-speech" || e.error === "aborted") done(resolve, "");
      else done(reject, Object.assign(new Error(e.error), { code: e.error }));
    };
    rec.onend = () => done(resolve, final.trim());
    VOICE.stop = () => rec.stop();
    VOICE.cancel = () => {
      rec.abort();
      done(resolve, "");
    };
    rec.start();
  });
}

function encodeWav(chunks, rate) {
  const len = chunks.reduce((n, c) => n + c.length, 0);
  const all = new Float32Array(len);
  let o = 0;
  for (const c of chunks) {
    all.set(c, o);
    o += c.length;
  }
  const ratio = rate / 16000;
  const n = Math.floor(len / ratio);
  const pcm = new Int16Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.floor(i * ratio);
    const b = Math.min(len, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = a; j < b; j++) sum += all[j];
    pcm[i] = Math.max(-1, Math.min(1, sum / Math.max(1, b - a))) * 0x7fff;
  }
  const buf = new ArrayBuffer(44 + pcm.length * 2);
  const dv = new DataView(buf);
  const tag = (at, str) => [...str].forEach((c, i) => dv.setUint8(at + i, c.charCodeAt(0)));
  tag(0, "RIFF");
  dv.setUint32(4, 36 + pcm.length * 2, true);
  tag(8, "WAVE");
  tag(12, "fmt ");
  dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true);
  dv.setUint16(22, 1, true);
  dv.setUint32(24, 16000, true);
  dv.setUint32(28, 32000, true);
  dv.setUint16(32, 2, true);
  dv.setUint16(34, 16, true);
  tag(36, "data");
  dv.setUint32(40, pcm.length * 2, true);
  new Int16Array(buf, 44).set(pcm);
  return new Blob([buf], { type: "audio/wav" });
}

async function transcribeWav(blob, { partial = false, signal } = {}) {
  const res = await fetch(partial ? "/api/transcribe?partial=1" : "/api/transcribe", { method: "POST", headers: authHeaders({ "Content-Type": "audio/wav" }), body: blob, signal });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (partial) throw Object.assign(new Error(data.error || "Aperçu indisponible."), { code: "live-off" });
    throw Object.assign(new Error(data.error || "Transcription impossible."), { code: res.status === 503 ? "server-off" : "server", install: data.install });
  }
  return (data.text || "").trim();
}

// Enregistre jusqu’à un silence (1,2 s après avoir parlé), 30 s au plus, puis transcrit sur le Mac.
// Pendant qu’on parle, un aperçu est transcrit environ chaque seconde (si le Mac a un moteur rapide).
async function listenServer(onLevel, onPhase, onText) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") await ctx.resume().catch(() => {});
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  const chunks = [];
  const rate = ctx.sampleRate;
  let spoke = false;
  let silent = 0;
  let total = 0;
  let liveOn = VOICE.live;
  let partialBusy = false;
  let partialAt = 0;
  let partialCtl = null;
  let over = false;
  const preview = () => {
    if (!liveOn || partialBusy || over || !spoke || total > 28) return;
    if (total - partialAt < 0.8) return; // au moins 0,8 s de son nouveau
    partialBusy = true;
    partialAt = total;
    partialCtl = new AbortController();
    transcribeWav(encodeWav(chunks, rate), { partial: true, signal: partialCtl.signal })
      .then((t) => { if (!over && t) onText?.(t); })
      .catch((e) => { if (e.code === "live-off") liveOn = false; })
      .finally(() => { partialBusy = false; });
  };
  return new Promise((resolve, reject) => {
    const finish = async (keep) => {
      if (over) return;
      over = true;
      partialCtl?.abort();
      VOICE.stop = VOICE.cancel = null;
      proc.disconnect();
      src.disconnect();
      stream.getTracks().forEach((t) => t.stop());
      ctx.close().catch(() => {});
      onLevel?.(0);
      if (!keep || !spoke) return resolve("");
      onPhase?.("transcription");
      try {
        resolve(await transcribeWav(encodeWav(chunks, rate)));
      } catch (e) {
        reject(e);
      }
    };
    proc.onaudioprocess = (e) => {
      const data = e.inputBuffer.getChannelData(0);
      chunks.push(new Float32Array(data));
      let sum = 0;
      for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
      const rms = Math.sqrt(sum / data.length);
      onLevel?.(Math.min(1, rms * 12));
      const dt = data.length / rate;
      total += dt;
      if (rms > 0.018) {
        spoke = true;
        silent = 0;
      } else if (spoke) silent += dt;
      if ((spoke && silent > 1.2) || total > 30) finish(true);
      else if (!spoke && total > 8) finish(false);
      else preview();
    };
    src.connect(proc);
    proc.connect(ctx.destination);
    VOICE.stop = () => finish(true);
    VOICE.cancel = () => finish(false);
  });
}

// Une écoute : texte dicté ("" si rien). Choisit le moteur, bascule sur le Mac si le navigateur échoue.
async function listen({ onText, onLevel, onPhase } = {}) {
  const caps = await voiceCaps();
  if (!caps.mic && !caps.browser) throw Object.assign(new Error("micro"), { code: "unsupported" });
  VOICE.busy = true;
  try {
    if (caps.browser) {
      try {
        return await listenBrowser(onText);
      } catch (e) {
        // Micro refusé : inutile d’essayer l’autre moteur. Sinon, la dictée du Mac prend le relais.
        if (!caps.server || e.code === "not-allowed") throw e;
        VOICE.browserBroken = true;
      }
    }
    if (!caps.server) throw Object.assign(new Error("dictée"), { code: caps.browser ? "unsupported" : "server-off" });
    return await listenServer(onLevel, onPhase, onText);
  } finally {
    VOICE.busy = false;
  }
}

function voiceMessage(e) {
  const code = e?.code || e?.name;
  if (code === "not-allowed" || code === "NotAllowedError" || code === "SecurityError") return "Micro refusé. Autorise le micro pour ce site : icône à gauche de l’adresse, puis Micro → Autoriser.";
  if (code === "NotFoundError" || code === "audio-capture") return "Aucun micro détecté.";
  if (code === "server-off" || code === "unsupported")
    return isDesktop()
      ? "Ce navigateur ne dicte pas lui-même : il passe par la dictée de ton Mac, pas encore installée (ou Mac endormi). Lance une fois dans le Terminal : ~/hermy/installer-dictee.sh. En attendant, appuie deux fois sur Fn pour dicter."
      : "La dictée passe par ton Mac, qui n’est pas prêt (dictée pas encore installée, ou Mac endormi). En attendant, utilise la touche micro du clavier.";
  return e?.message || "La dictée a échoué.";
}

// Voix de l’appareil : la plus naturelle installée (Premium, améliorée, « Natural » d’Edge, Google),
// québécoise de préférence ; jamais les voix gadget de macOS.
function pickVoice() {
  const fr = (window.speechSynthesis?.getVoices() || []).filter((v) => /^fr/i.test(v.lang));
  const score = (v) =>
    (/premium|enhanced|amélioré|natural|naturel|neural/i.test(v.name) ? 10 : 0) +
    (/online/i.test(v.name) ? 4 : 0) +
    (/google/i.test(v.name) ? 5 : 0) +
    (/^fr[-_]CA/i.test(v.lang) ? 3 : 0) -
    (/compact|eloquence|grandma|grandpa|grand-m|grand-p|rocko|shelley|sandy|flo\b|reed|eddy|bahh|bells|boing|bubbles|cellos|jester|organ|trinoids|whisper|zarvox|albert|bad news|good news|superstar|wobble/i.test(v.name) ? 20 : 0);
  return fr.sort((a, b) => score(b) - score(a))[0] || null;
}

// Voix naturelle (Google ou Azure, générée par le Mac) : un seul élément audio, « débloqué » par un
// geste (micro, Entrée) pour que l’iPhone le laisse jouer ensuite tout seul.
const TTS = { audio: null, url: null, seq: 0, done: null, unlocked: false };
const SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
function ttsAudio() {
  if (!TTS.audio) {
    TTS.audio = new Audio();
    TTS.audio.preload = "auto";
  }
  return TTS.audio;
}
function unlockAudio() {
  if (TTS.unlocked) return;
  const a = ttsAudio();
  a.muted = true;
  a.src = SILENT_WAV;
  a.play().then(() => { TTS.unlocked = true; }).catch(() => {}).finally(() => { a.muted = false; });
}

// ---- une voix par agent
// Voix naturelles proposées par le Mac (Google ou Azure) ; chaque agent reçoit d’office une voix
// distincte (de son genre), que Réglages › Voix des agents permet de changer.
const AGENT_GENDER = { finances: "homme", pro: "homme", sante: "homme", voiture: "homme", immigration: "femme", detente: "femme", maison: "femme", relations: "homme" };
const AGENT_ORDER = ["hermy", "finances", "pro", "sante", "voiture", "immigration", "detente", "maison", "relations"];
let voiceCatalogP = null;
function voiceCatalog(force = false) {
  if (force || !voiceCatalogP) {
    voiceCatalogP = api("/api/tts/voices")
      .then((c) => (c && Array.isArray(c.voices) ? c : { ready: false, voices: [] }))
      .catch(() => ({ ready: false, voices: [] }));
    voiceCatalogP.then((c) => { if (!c.ready) voiceCatalogP = null; }); // pas prêt : on redemandera
  }
  return voiceCatalogP;
}
function voiceAgentIds() {
  const ids = [...AGENT_ORDER];
  for (const a of state.agents || []) if (!ids.includes(a.id)) ids.push(a.id);
  return ids;
}
function autoVoices(cat) {
  const out = {};
  const all = cat?.voices || [];
  if (!all.length) return out;
  const used = new Set();
  const first = all.find((v) => v.name === cat.default) || all[0];
  out.hermy = first.name;
  used.add(first.name);
  voiceAgentIds().filter((id) => id !== "hermy").forEach((id, i) => {
    const g = AGENT_GENDER[id] || (i % 2 ? "femme" : "homme");
    const pool = all.filter((v) => v.gender === g);
    const list = pool.length ? pool : all;
    const v = list.find((x) => !used.has(x.name)) || list[i % list.length];
    out[id] = v.name;
    used.add(v.name);
  });
  return out;
}
async function naturalVoiceFor(agent) {
  const cat = await voiceCatalog();
  if (!cat.ready) return state.voices[agent] || "";
  const chosen = state.voices[agent];
  if (chosen && cat.voices.some((v) => v.name === chosen)) return chosen;
  return autoVoices(cat)[agent] || cat.default || "";
}
function deviceFrVoices() {
  return (window.speechSynthesis?.getVoices() || []).filter((v) => /^fr/i.test(v.lang));
}
function deviceVoiceFor(agent) {
  const name = state.deviceVoices[agent];
  return (name && deviceFrVoices().find((v) => v.name === name)) || pickVoice();
}

async function speakNatural(text, seq, voice = "") {
  try {
    const res = await fetch("/api/tts", { method: "POST", headers: authHeaders({ "Content-Type": "application/json" }), body: JSON.stringify(voice ? { text, voice } : { text }) });
    if (!res.ok) {
      if (res.status === 503) VOICE.tts = false;
      return false;
    }
    const blob = await res.blob();
    if (seq !== TTS.seq) return true; // arrêtée ou remplacée entre-temps : rester silencieux
    const a = ttsAudio();
    if (TTS.url) URL.revokeObjectURL(TTS.url);
    TTS.url = URL.createObjectURL(blob);
    a.muted = false;
    a.src = TTS.url;
    return await new Promise((resolve) => {
      let started = false;
      const finish = (ok) => {
        a.onended = a.onerror = a.onplaying = null;
        clearTimeout(guard);
        TTS.done = null;
        resolve(ok || started);
      };
      const guard = setTimeout(() => finish(true), 180000);
      TTS.done = () => finish(true);
      a.onplaying = () => { started = true; };
      a.onended = () => finish(true);
      a.onerror = () => finish(false);
      a.play().catch(() => finish(false));
    });
  } catch {
    return false;
  }
}

// Lit un texte avec la voix d’un agent (Hermy par défaut) ; « voice » force une voix précise (essai).
async function speak(text, { agent = "hermy", voice = "" } = {}) {
  if (!text) return;
  if (VOICE.server === null) await voiceCaps();
  stopSpeech();
  const seq = ++TTS.seq;
  if (VOICE.tts) {
    const v = voice || (await naturalVoiceFor(agent));
    if (seq !== TTS.seq) return seq;
    if (await speakNatural(text, seq, v)) return seq;
  }
  if (seq !== TTS.seq) return seq;
  await speakDevice(text, agent, voice);
  return seq; // numéro de cette lecture : s’il a changé, quelqu’un l’a interrompue
}

// Réponse en plusieurs parties (plusieurs agents) : chacun parle avec sa voix.
async function speakParts(parts) {
  for (const p of parts) {
    const seq = await speak(p.text, { agent: p.agent });
    if (seq && TTS.seq !== seq) return; // interrompue (Échap, micro, nouvelle question)
  }
}

function stopSpeech() {
  TTS.seq++;
  if (TTS.audio) TTS.audio.pause();
  TTS.done?.();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}

function speakDevice(text, agent = "hermy", forced = "") {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window) || !text) return resolve();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = (forced && deviceFrVoices().find((x) => x.name === forced)) || deviceVoiceFor(agent);
    u.lang = v?.lang || "fr-CA";
    if (v) u.voice = v;
    u.rate = 1.0;
    // Filet : certains navigateurs n’annoncent jamais la fin (aucune voix installée).
    const guard = setTimeout(resolve, Math.max(2500, text.length * 75));
    u.onend = u.onerror = () => {
      clearTimeout(guard);
      resolve();
    };
    speechSynthesis.speak(u);
  });
}

function stopVoice() {
  VOICE.cancel?.();
  stopSpeech();
}

// Texte à lire : chaque agent nommé si plusieurs ont répondu, coupé proprement s’il est long.
// Ce qu’on lit d’une réponse : une partie par agent, chacune pour la voix de son agent.
function spokenParts(m) {
  const parts = Array.isArray(m.meta?.parts) && m.meta.parts.length ? m.meta.parts : [{ by: m.agent, text: m.text, status: m.status }];
  const done = parts.filter((p) => p.status !== "error" && p.text);
  if (!done.length) return [{ agent: "hermy", text: "Je n’ai pas pu répondre." }];
  return done.map((p) => {
    let t = plain(p.text).replace(/\s+/g, " ").trim();
    if (t.length > 420) t = `${t.slice(0, 420).replace(/[^.!?]*$/, "") || t.slice(0, 420)} La suite est à l’écran.`;
    return { agent: p.by || m.agent || "hermy", text: (done.length > 1 ? `${chatMeta(p.by).name} : ` : "") + t };
  });
}

// Dicter dans un champ (chat) : le texte s’affiche pendant qu’on parle, puis part.
async function dictateInto(input, btn, submit) {
  if (VOICE.busy) {
    VOICE.stop?.();
    return;
  }
  btn.classList.add("listening");
  btn.setAttribute("aria-pressed", "true");
  const before = input.value;
  try {
    const text = await listen({
      onText: (t) => {
        input.value = (before ? `${before} ` : "") + t;
        autosize(input);
      },
      onLevel: (l) => btn.style.setProperty("--lvl", l.toFixed(2)),
      onPhase: () => btn.classList.add("busy"),
    });
    if (text) {
      input.value = (before ? `${before} ` : "") + text;
      autosize(input);
      submit?.();
    } else announce("Je n’ai rien entendu.");
  } catch (e) {
    announce(voiceMessage(e));
    alertBubble(voiceMessage(e));
  } finally {
    btn.classList.remove("listening", "busy");
    btn.setAttribute("aria-pressed", "false");
    btn.style.removeProperty("--lvl");
  }
}

function alertBubble(msg) {
  const t = $("#chat-thread");
  if (!t) return;
  t.append(el("div", "msg them in", `<div class="msg-col"><div class="bubble err" role="alert">${esc(msg)}</div></div>`));
  t.scrollTop = t.scrollHeight;
}

/* ------------------------------------------------------------------ barre centrale « Demande à Hermy »
   Toujours à portée : ⌘K (Ctrl+K) partout dans l’app, ⌘⇧K pour parler tout de suite, #/ask depuis
   un raccourci du Mac ou Siri. Les demandes passent par l’orchestrateur (fil Hermy). */

const MOD = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌘" : "Ctrl+";
const ASK = { open: false, reply: null, timer: null, back: null, spoken: false, lastDecisions: [], typed: false, listening: false, since: 0, acked: false };
const SUGGESTIONS = ["Qu’est-ce que j’ai aujourd’hui ?", "Corrige ce texte : ", "@Félix combien j’ai dépensé ce mois-ci ?", "Propose-moi un film pour ce soir"];

function readSpeakPref() {
  try {
    return localStorage.getItem("hermy.speak") === "1";
  } catch {
    return false;
  }
}

function buildAsk() {
  if ($("#ask")) return $("#ask");
  const box = el("div", "ask");
  box.id = "ask";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Demander à Hermy");
  box.innerHTML = `
    <div class="ask-scrim" data-ask-close></div>
    <section class="ask-panel">
      <form class="ask-bar" id="ask-form">
        <span class="mark" aria-hidden="true"></span>
        <label class="sr-only" for="ask-input">Ta demande à Hermy</label>
        <textarea id="ask-input" rows="1" enterkeyhint="send" placeholder="${isDesktop() ? "Demande à Hermy… (@Félix pour aller direct)" : "Demande à Hermy…"}"></textarea>
        <button class="ask-mic" id="ask-mic" type="button" aria-pressed="false" aria-label="Parler" title="Parler (${MOD}⇧K)">${ICON.mic}</button>
        <button class="send" id="ask-send" type="submit" aria-label="Envoyer">${ICON.send}</button>
      </form>
      <div class="ask-wave" id="ask-wave" aria-hidden="true">${"<i></i>".repeat(36)}</div>
      <p class="ask-live" id="ask-live" aria-live="polite"></p>
      <div class="ask-sugg" id="ask-sugg">${SUGGESTIONS.map((t) => `<button class="chip" type="button">${esc(t)}</button>`).join("")}</div>
      <div class="ask-thread" id="ask-thread"></div>
      <footer class="ask-foot">
        <label class="ask-speak"><input type="checkbox" id="ask-speak"> Lire les réponses</label>
        <span class="ask-keys">${state.voiceFirst ? `<kbd>${MOD}K</kbd> parler · <kbd>${MOD}⇧K</kbd> écrire` : `<kbd>${MOD}K</kbd> écrire · <kbd>${MOD}⇧K</kbd> parler`} · <kbd>Échap</kbd> fermer</span>
        <a class="ask-all" href="#/chat/hermy">Tout le fil</a>
      </footer>
    </section>`;
  document.body.append(box);
  const input = $("#ask-input");
  input.oninput = () => autosize(input);
  input.onkeydown = (e) => {
    if (VOICE.busy && ASK.listening) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        VOICE.stop?.(); // « c’est tout » : on envoie ce qui a été dit
        return;
      }
      // On se met à écrire : l’écoute s’arrête, le texte reste modifiable.
      if (!e.metaKey && !e.ctrlKey && !["Shift", "Alt", "Meta", "Control", "Escape", "CapsLock", "Tab"].includes(e.key)) {
        ASK.typed = true;
        VOICE.cancel?.();
      }
    }
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      $("#ask-form").requestSubmit();
    }
  };
  $("#ask-form").onsubmit = (e) => {
    e.preventDefault();
    submitAsk(input.value, { spoken: false });
  };
  $("#ask-mic").onclick = () => askListen();
  $("#ask-speak").checked = readSpeakPref();
  $("#ask-speak").onchange = (e) => {
    try {
      localStorage.setItem("hermy.speak", e.target.checked ? "1" : "0");
    } catch {
      /* préférence non retenue */
    }
    if (!e.target.checked) stopSpeech();
  };
  for (const c of box.querySelectorAll(".ask-sugg .chip")) {
    c.onclick = () => {
      input.value = c.textContent;
      autosize(input);
      input.focus();
      if (!c.textContent.endsWith(": ")) $("#ask-form").requestSubmit();
    };
  }
  box.querySelector("[data-ask-close]").onclick = () => closeAsk();
  box.querySelector(".ask-all").onclick = () => closeAsk(false);
  return box;
}

function askLive(msg) {
  const p = $("#ask-live");
  if (p) p.textContent = msg || "";
}

// ---- onde d’écoute : suit le niveau du micro (ou respire doucement si le navigateur ne le donne pas)
const WAVE = { raf: 0, level: 0, target: 0, t: 0, sim: false, on: false };
const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
function waveStart(sim) {
  const w = $("#ask-wave");
  if (!w) return;
  WAVE.sim = sim;
  WAVE.on = true;
  w.classList.remove("thinking");
  w.classList.add("on");
  $("#ask")?.classList.add("listening");
  if (!WAVE.raf) WAVE.raf = requestAnimationFrame(waveFrame);
}
function waveLevel(l) {
  WAVE.target = Math.max(WAVE.target, l);
}
function waveThinking() {
  const w = $("#ask-wave");
  if (!w) return;
  WAVE.on = false;
  w.classList.add("thinking");
}
function waveStop() {
  WAVE.on = false;
  $("#ask-wave")?.classList.remove("on", "thinking");
  $("#ask")?.classList.remove("listening");
}
function waveFrame() {
  const w = $("#ask-wave");
  if (!w || (!WAVE.on && WAVE.level < 0.01)) {
    WAVE.raf = 0;
    WAVE.level = 0;
    return;
  }
  WAVE.t += 1 / 60;
  if (WAVE.sim && WAVE.on) WAVE.target = Math.max(WAVE.target, 0.16 + 0.1 * Math.sin(WAVE.t * 2.2));
  if (!WAVE.on) WAVE.target = 0;
  WAVE.level += (WAVE.target - WAVE.level) * 0.3;
  WAVE.target *= 0.9;
  const bars = w.children;
  const n = bars.length;
  const calm = reducedMotion();
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1);
    const env = Math.pow(Math.sin(Math.PI * x), 0.9);
    const wob = calm ? 1 : 0.6 + 0.4 * Math.sin(WAVE.t * 7 + i * 0.8) * Math.cos(WAVE.t * 3.1 + i * 1.7);
    const h = Math.min(1, 0.08 + env * wob * WAVE.level * 1.9);
    bars[i].style.transform = `scaleY(${h.toFixed(3)})`;
  }
  WAVE.raf = requestAnimationFrame(waveFrame);
}

function openAsk({ voice = false, text = "" } = {}) {
  if ($("#gate")) return;
  const box = buildAsk();
  const keys = $(".ask-keys", box);
  if (keys) keys.innerHTML = `${state.voiceFirst ? `<kbd>${MOD}K</kbd> parler · <kbd>${MOD}⇧K</kbd> écrire` : `<kbd>${MOD}K</kbd> écrire · <kbd>${MOD}⇧K</kbd> parler`} · <kbd>Échap</kbd> fermer`;
  if (!ASK.open) {
    ASK.open = true;
    ASK.back = document.activeElement;
    for (const n of document.body.children) if (n !== box && n.id !== "announce" && n.tagName !== "SCRIPT") n.inert = true;
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add("show"));
  }
  const input = $("#ask-input");
  if (text) {
    input.value = text;
    autosize(input);
  }
  input.focus();
  if (voice) askListen();
  else voiceCaps(true, true); // prépare quand même la dictée rapide sur le Mac
}

function closeAsk(restoreFocus = true) {
  const box = $("#ask");
  if (!box || !ASK.open) return;
  ASK.open = false;
  stopVoice();
  box.classList.remove("show");
  for (const n of document.body.children) n.inert = false;
  setTimeout(() => {
    if (!ASK.open) box.hidden = true;
  }, 200);
  if (restoreFocus) ASK.back?.focus?.({ preventScroll: true });
}

async function askListen() {
  const mic = $("#ask-mic");
  unlockAudio();
  if (VOICE.busy) {
    VOICE.stop?.();
    return;
  }
  stopSpeech();
  const input = $("#ask-input");
  ASK.typed = false;
  ASK.listening = true;
  mic.classList.add("listening");
  mic.setAttribute("aria-pressed", "true");
  askLive("Je t’écoute… Entrée pour envoyer, ou tape pour écrire.");
  input.placeholder = "Parle, je t’écoute…";
  await voiceCaps(true, true);
  const sim = !!(SR && !VOICE.browserBroken); // le navigateur transcrit lui-même : pas de niveau du micro
  waveStart(sim);
  try {
    const text = await listen({
      onText: (t) => {
        if (ASK.typed) return;
        input.value = t;
        autosize(input);
        if (sim) waveLevel(0.7);
      },
      onLevel: (l) => {
        mic.style.setProperty("--lvl", l.toFixed(2));
        waveLevel(l);
      },
      onPhase: () => {
        mic.classList.add("busy");
        waveThinking();
        askLive("Je finalise…");
      },
    });
    if (ASK.typed) {
      askLive("");
      return; // on écrit : la suite se fait au clavier
    }
    if (text) {
      input.value = text;
      autosize(input);
      askLive("");
      await submitAsk(text, { spoken: true });
    } else askLive("Je n’ai rien entendu. ⌘K ou le micro pour recommencer.".replace("⌘", MOD));
  } catch (e) {
    askLive(voiceMessage(e));
  } finally {
    ASK.listening = false;
    waveStop();
    input.placeholder = isDesktop() ? "Demande à Hermy… (@Félix pour aller direct)" : "Demande à Hermy…";
    mic.classList.remove("listening", "busy");
    mic.setAttribute("aria-pressed", "false");
    mic.style.removeProperty("--lvl");
  }
}

function askPendingDecision() {
  return ASK.lastDecisions.map((id) => decById(id)).find((d) => d && d.status === "pending");
}

// « oui, vas-y » / « non » : réponse à la dernière action proposée dans la barre (niveau 2 seulement à la voix).
async function answerByWord(text, spoken) {
  const d = askPendingDecision();
  if (!d) return false;
  const n = normWords(text).replace(/[.!,]/g, "").trim();
  if (n.split(/\s+/).length > 5) return false;
  const yes = YES.test(n);
  const no = NO.test(n);
  if (!yes && !no) return false;
  if (yes && d.level >= 3) {
    const msg = "Cette action est sans retour : confirme-la avec le bouton, à l’écran.";
    askLive(msg);
    if (spoken) speak(msg);
    return true;
  }
  const ok = await answerDecision(d.id, yes ? "approve" : "reject", false, spoken ? "voix" : "écran");
  const msg = ok ? (yes ? "C’est parti." : "D’accord, j’annule.") : "Je n’ai pas pu transmettre ta réponse.";
  askLive(msg);
  if (spoken) speak(msg);
  return true;
}

async function submitAsk(raw, { spoken = false } = {}) {
  unlockAudio();
  const text = (raw || "").trim();
  const input = $("#ask-input");
  if (!text) return;
  if ((await answerByWord(text, spoken)) || (await maybeLogSante(text, spoken))) {
    input.value = "";
    autosize(input);
    return;
  }
  stopVoice();
  ASK.spoken = spoken;
  $("#ask-send").disabled = true;
  $("#ask-sugg").hidden = true;
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ agent: "hermy", text }),
    });
    if (res.status === 401) {
      closeAsk();
      showGate();
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      askLive(res.status === 409 ? "Hermy termine la demande précédente, renvoie dans un instant." : data.error || "Envoi impossible.");
      return;
    }
    input.value = "";
    autosize(input);
    askLive("");
    const thread = $("#ask-thread");
    while (thread.children.length > 6) thread.firstElementChild.remove();
    thread.append(renderChatMsg({ id: `q${data.id}`, role: "user", text, ts: new Date().toISOString() }, true));
    const typing = el("div", "msg them typing in", `${avatarHTML("hermy", "H", "sm")}<div class="bubble"><span class="dots3" aria-hidden="true"><i></i><i></i><i></i></span> <span class="t-who">Hermy lit ta demande…</span> <span class="t-sec"></span></div>`);
    thread.append(typing);
    thread.scrollTop = thread.scrollHeight;
    ASK.reply = data.id;
    ASK.since = Date.now();
    ASK.acked = false;
    ASK.who = "";
    pollAsk(data.id, typing);
  } catch {
    askLive("Réseau indisponible.");
  } finally {
    $("#ask-send").disabled = false;
  }
}

async function pollAsk(id, typing, tries = 0) {
  clearTimeout(ASK.timer);
  if (ASK.reply !== id) return;
  let m = null;
  try {
    const data = await api(`/api/chat?agent=hermy&after=${Math.max(0, id - 1)}`);
    m = (data.messages || []).find((x) => x.id === id);
  } catch {
    /* on réessaie */
  }
  if (!m || m.status === "pending") {
    askProgress(m, typing);
    if (tries < 600) ASK.timer = setTimeout(() => pollAsk(id, typing, tries + 1), tries < 60 ? 700 : 1500);
    return;
  }
  typing.remove();
  const thread = $("#ask-thread");
  const node = m.status === "error"
    ? el("div", "msg them in", `${avatarHTML("hermy", "H", "sm")}<div class="msg-col"><div class="bubble err" role="alert">${esc(friendlyError(m.error))}</div></div>`)
    : renderChatMsg(m, true);
  thread.append(node);
  if (m.status !== "error") thread.append(askNext(m));
  thread.scrollTop = thread.scrollHeight;
  ASK.lastDecisions = (m.meta?.parts || []).flatMap((p) => p.actions || []);
  if (ASK.lastDecisions.length) {
    await loadDecisions();
    if (!askPendingDecision() && ASK.lastDecisions.some((d) => !decById(d))) await loadDecisions();
    thread.scrollTop = thread.scrollHeight; // la carte d’accord reste visible
  }
  loadChatOverview().then(renderChatList);
  if (!ASK.open) return;
  const wantVoice = ASK.spoken || $("#ask-speak")?.checked;
  if (!wantVoice) return;
  await speakParts(spokenParts(m));
  const d = askPendingDecision();
  if (d && ASK.spoken && ASK.open) await voiceConfirm(d);
}

// En attendant la réponse : qui s’en occupe (dès que Hermy l’a confiée), et depuis combien de temps.
function askProgress(m, typing) {
  const sec = Math.round((Date.now() - ASK.since) / 1000);
  const parts = (m?.meta?.parts || []).filter((p) => p.status === "pending");
  const method = m?.meta?.route?.method;
  const who = parts.map((p) => p.by).filter((id) => id && id !== "hermy");
  let label = "Hermy lit ta demande…";
  if (method === "coordinateur" && !who.length) label = "Hermy choisit qui s’en occupe…";
  else if (who.length === 1) label = `${chatMeta(who[0]).name} prépare sa réponse…`;
  else if (who.length > 1) label = `${who.map((id) => chatMeta(id).name).join(" et ")} préparent leur réponse…`;
  const lead = who[0] || "hermy";
  if (lead !== ASK.who) {
    ASK.who = lead;
    const av = typing.querySelector(".avatar");
    if (av) av.outerHTML = avatarHTML(lead, chatMeta(lead).initials, "sm");
  }
  const w = typing.querySelector(".t-who");
  if (w) w.textContent = label;
  const t = typing.querySelector(".t-sec");
  if (t) t.textContent = sec >= 3 ? `${sec} s` : "";
  // À la voix : Hermy annonce à qui il a confié la demande (une fois, si l’attente se prolonge).
  if (ASK.spoken && !ASK.acked && who.length && sec >= 2 && ASK.open) {
    ASK.acked = true;
    speak(who.length === 1 ? `Je demande à ${chatMeta(who[0]).name}.` : "Je demande à l’équipe.", { agent: "hermy" });
  }
}

// Sous la réponse : le temps mis, et les suites possibles (répondre à la voix, relire, ouvrir le fil).
function askNext(m) {
  const parts = (m.meta?.parts || []).filter((p) => p.status === "done");
  const lead = parts[0]?.by || m.agent || "hermy";
  const ms = Math.max(0, ...parts.map((p) => p.ms || 0));
  const box = el("div", "ask-next in");
  const took = ms ? `${parts.length > 1 ? "Réponses" : chatMeta(lead).name} en ${ms < 10000 ? (ms / 1000).toFixed(1).replace(".", ",") : Math.round(ms / 1000)} s` : "";
  box.innerHTML = `
    ${took ? `<span class="ask-took">${esc(took)}</span>` : ""}
    <button class="chip" type="button" data-next="voice">${ICON.mic}Répondre</button>
    <button class="chip" type="button" data-next="read">${ICON.play}Relire</button>
    ${lead !== "hermy" ? `<a class="chip" href="#/chat/${esc(lead)}" data-next="thread">Fil de ${esc(chatMeta(lead).name)}</a>` : ""}`;
  box.querySelector('[data-next="voice"]').onclick = () => askListen();
  box.querySelector('[data-next="read"]').onclick = () => {
    unlockAudio();
    speakParts(spokenParts(m));
  };
  const th = box.querySelector('[data-next="thread"]');
  if (th) th.onclick = () => closeAsk(false);
  return box;
}

async function voiceConfirm(d) {
  if (d.level >= 3) {
    await speak(`${d.agentName} propose : ${d.summary}. Cette action est sans retour : confirme-la à l’écran.`);
    return;
  }
  await speak(`${d.agentName} propose : ${d.summary}. Je valide ?`);
  if (!ASK.open) return;
  const mic = $("#ask-mic");
  mic.classList.add("listening");
  askLive("Dis « oui » ou « non »…");
  ASK.listening = true;
  waveStart(!!(SR && !VOICE.browserBroken));
  try {
    const ans = await listen({ onLevel: (l) => { mic.style.setProperty("--lvl", l.toFixed(2)); waveLevel(l); }, onPhase: () => waveThinking() });
    if (!ans || !(await answerByWord(ans, true))) {
      askLive("Pas de réponse claire : la carte reste à l’écran.");
      await speak("Je n’ai pas compris. La carte reste à l’écran.");
    }
  } catch (e) {
    askLive(voiceMessage(e));
  } finally {
    ASK.listening = false;
    waveStop();
    mic.classList.remove("listening", "busy");
    mic.style.removeProperty("--lvl");
  }
}

document.addEventListener(
  "keydown",
  (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
      if ($("#gate")) return;
      e.preventDefault();
      e.stopPropagation();
      // ⌘K : parler tout de suite (réglable) ; ⌘⇧K : l’autre mode. Barre ouverte : ⌘K termine l’écoute, sinon ferme.
      const voice = state.voiceFirst ? !e.shiftKey : e.shiftKey;
      if (ASK.open) {
        if (VOICE.busy) VOICE.stop?.();
        else if (voice && e.shiftKey) askListen();
        else closeAsk();
      } else openAsk({ voice });
    } else if (e.key === "Escape" && ASK.open) {
      e.preventDefault();
      e.stopPropagation();
      if (VOICE.busy) stopVoice();
      else closeAsk();
    }
  },
  true,
);

/* ------------------------------------------------------------------ santé : progression, habitudes, jalons
   Données : /api/sante. Sur le Mac : data/sante.json (+ le fichier de Samuel s'il en tient un) ;
   sur Railway : la copie du Mac, plus les saisies en attente (déjà visibles ici).
   Tout est calculé à partir des relevés réels : aucun chiffre inventé, rien ne se perd. */

const SANTE_DEFAULTS = { start_kg: 75, start_date: null, goal_kg: 70, height_cm: null, waist_threshold: 94, waist_goal: 85, steps_goal: 10000, sleep_goal: 7.5, sessions_goal: 3, plank_goal: 180, equipment: [] };
const SANTE_SESSIONS = { push: "Push", pull: "Pull", legs: "Legs", cardio: "Cardio", autre: "Autre" };
const SANTE_BOUNDS = { kg: [30, 300], steps: [0, 100000], sleep: [0, 16], waist: [40, 200], alcohol: [0, 30], plank: [0, 3600], cardio_min: [0, 600] };
const SANTE_FILLERS = new Set("et puis j'ai jai fait faite fais séance seance séances seances de du des la le les un une ce cette matin soir ok à a en au avec pour ma mon mes ce-matin noter note".split(" "));
const SANTE_LIFT_STOP = new Set([...SANTE_FILLERS, "kg", "push", "pull", "legs", "cardio", "poussée", "poussee", "tirage", "jambes", "hier", "avant-hier"]);
const SANTE_MAIN = [
  { key: "press", label: "Développé haltères", re: /d[ée]velopp/ },
  { key: "row", label: "Rowing", re: /rowing|tirage/ },
  { key: "squat", label: "Squat", re: /squat/ },
  { key: "rdl", label: "Soulevé de terre roumain", re: /soulev|rdl|roumain/ },
];
const f1 = (n, d = 1) => Number(n).toLocaleString("fr-CA", { minimumFractionDigits: d, maximumFractionDigits: d });
const fInt = (n) => Math.round(n).toLocaleString("fr-CA");
const fSleep = (h) => {
  const m = Math.round(h * 60);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
};
const dayShift = (s, n) => iso(addDays(parseISO(s), n));
const dayGap = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);
const mondayOf = (s) => {
  const d = parseISO(s);
  return iso(addDays(d, -((d.getDay() + 6) % 7)));
};
const shortDate = (s) => parseISO(s).toLocaleDateString("fr-CA", { day: "numeric", month: "short" });

// « 72.4 8500 7h30 push · taille 84 · développé 20 kg 3x10 · hier » → champs du jour + charges.
function parseSante(raw, today = iso(new Date())) {
  const out = { date: today, set: {}, lifts: [], unknown: [] };
  let t = ` ${String(raw || "").toLowerCase().replace(/’/g, "'").replace(/(\d+)\s+virgule\s+(\d+)/g, "$1.$2").replace(/(\d),(\d)/g, "$1.$2").replace(/[;|·•]/g, " ")} `.replace(/([^\d\s])[,.](?=\s)/g, "$1 ");
  const take = (re, fn) => {
    t = t.replace(re, (...m) => {
      fn(...m);
      return " ";
    });
  };
  take(/\s(avant-hier|hier|aujourd'hui)(?=[\s,.])/, (m, w) => (out.date = dayShift(today, w === "hier" ? -1 : w === "avant-hier" ? -2 : 0)));
  take(/\s(\d{4}-\d{2}-\d{2})(?=\s)/, (m, d) => (out.date = d));
  take(/\s(\d{1,2})\/(\d{1,2})(?=\s)/, (m, d, mo) => {
    const y = Number(today.slice(0, 4));
    let c = `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    if (c > today) c = `${y - 1}${c.slice(4)}`;
    out.date = c;
  });
  // Charges d'abord (« 22 kg » d'une charge n'est pas le poids du corps).
  t = t.replace(/([a-zà-ÿ][a-zà-ÿ' -]{2,48}?)\s+(\d+(?:\.\d+)?)\s*kg\s+(\d{1,2})\s*[x×]\s*(\d{1,3})(?=[\s,.])/g, (m, ex, kg, sets, reps) => {
    const words = ex.trim().split(/\s+/);
    const keep = [];
    while (words.length && SANTE_LIFT_STOP.has(words[0])) keep.push(words.shift());
    if (!words.length) return m;
    out.lifts.push({ exercise: cap(words.join(" ")), kg: +kg, sets: +sets, reps: +reps });
    return ` ${keep.join(" ")} `;
  });
  take(/\s(?:tractions?)\s+(\d{1,2})\s*[x×]\s*(\d{1,2})(?=[\s,.])/g, (m, sets, reps) => out.lifts.push({ exercise: "Traction", kg: 0, sets: +sets, reps: +reps }));
  take(/\s(\d{1,2})\s+tractions?(?=[\s,.])|\stractions?\s+(\d{1,2})(?=[\s,.])/g, (m, a, b) => out.lifts.push({ exercise: "Traction", kg: 0, sets: 1, reps: +(a || b) }));
  take(/\s(?:planche|gainage)\s*:?\s*(\d{1,2})\s*(?::|min\s*|mn\s*)(\d{1,2})?\s*(?:s|sec)?(?=[\s,.])/g, (m, a, b) => (out.set.plank = +a * 60 + (+b || 0)));
  take(/\s(?:planche|gainage)\s*:?\s*(\d{1,4})\s*(?:s|sec|secondes?)(?=[\s,.])/g, (m, v) => (out.set.plank = +v));
  take(/\s(?:planche|gainage)(?:\s+(?:faite|ok))?(?=[\s,.])/g, () => (out.set.plank = out.set.plank ?? 180));
  take(/\s(?:marche inclinée|marche inclinee|marche|tapis|cardio)\s*:?\s*(\d{1,3})\s*(?:min|mn|minutes?)(?=[\s,.])/g, (m, v) => {
    out.set.cardio_min = +v;
    out.set.sessions = [...new Set([...(out.set.sessions || []), "cardio"])];
  });
  take(/\s(?:poids|pesée|pesee)\s*:?\s*(\d{2,3}(?:\.\d+)?)\s*(?:kg)?(?=[\s,.])/g, (m, v) => (out.set.kg = +v));
  take(/\s(\d{2,3}(?:\.\d+)?)\s*(?:kg|kilos?)(?=[\s,.])/g, (m, v) => (out.set.kg = +v));
  take(/\s(\d+(?:\.\d+)?)\s*k\s*pas(?=[\s,.])|\spas\s*:?\s*(\d+(?:\.\d+)?)\s*k(?=[\s,.])/g, (m, a, b) => (out.set.steps = Math.round(+(a || b) * 1000)));
  take(/\s(\d{3,6})\s*pas(?=[\s,.])|\spas\s*:?\s*(\d{3,6})(?=[\s,.])/g, (m, a, b) => (out.set.steps = +(a || b)));
  take(/\s(?:sommeil|dormi|nuit)\s*:?\s*(\d{1,2})\s*(?:h|heures?)\s*(\d{1,2})?(?=[\s,.])/g, (m, h, mn) => (out.set.sleep = +h + (+mn || 0) / 60));
  take(/\s(?:sommeil|dormi|nuit)\s*:?\s*(\d{1,2}(?:\.\d+)?)(?=[\s,.])/g, (m, h) => (out.set.sleep = +h));
  take(/\s(\d{1,2})\s*heures?(?:\s+(\d{1,2}))?(?=[\s,.])/g, (m, h, mn) => (out.set.sleep = +h + (+mn || 0) / 60));
  take(/\s(?:tour de taille|taille|tour)\s*:?\s*(\d{2,3}(?:\.\d+)?)\s*(?:cm)?(?=[\s,.])/g, (m, v) => (out.set.waist = +v));
  take(/\s(\d{2,3}(?:\.\d+)?)\s*cm(?=[\s,.])/g, (m, v) => (out.set.waist = +v));
  take(/\s(?:sans alcool|0 alcool|alcool\s*:?\s*0|pas d'alcool|zéro alcool)(?=[\s,.])/g, () => (out.set.alcohol = 0));
  take(/\s(\d{1,2})\s*(?:verres?|alcools?|bières?|bieres?)(?=[\s,.])|\salcool\s*:?\s*(\d{1,2})(?=[\s,.])/g, (m, a, b) => (out.set.alcohol = +(a || b)));
  take(/\sprot[ée]ines?(?:\s+en\s+premier)?(?:\s+(ok|oui|non))?(?=[\s,.])/g, (m, v) => (out.set.protein = v !== "non"));
  take(/\s(push|poussée|poussee|pull|tirage|legs|jambes|cardio)(?=[\s,.])/g, (m, w) => {
    const k = { poussée: "push", poussee: "push", tirage: "pull", jambes: "legs" }[w] || w;
    out.set.sessions = [...new Set([...(out.set.sessions || []), k])];
  });
  for (const raw2 of t.split(/\s+/).filter(Boolean)) {
    const tok = raw2.replace(/[.,!?:]+$/, "");
    let m;
    if (!tok) continue;
    if ((m = tok.match(/^(\d{1,2})h(\d{2})?$/)) && out.set.sleep == null) out.set.sleep = +m[1] + (+m[2] || 0) / 60;
    else if ((m = tok.match(/^(\d+(?:\.\d+)?)k$/)) && out.set.steps == null) out.set.steps = Math.round(+m[1] * 1000);
    else if (/^\d+(?:\.\d+)?$/.test(tok)) {
      const v = +tok;
      if (v >= 1000 && out.set.steps == null) out.set.steps = Math.round(v);
      else if (v >= 35 && v <= 250 && out.set.kg == null) out.set.kg = v;
      else if (v >= 2 && v <= 14 && out.set.sleep == null) out.set.sleep = v;
      else out.unknown.push(tok);
    } else if (!SANTE_FILLERS.has(tok)) out.unknown.push(tok);
  }
  if (out.set.sleep != null) out.set.sleep = Math.round(out.set.sleep * 100) / 100;
  out.errors = [];
  for (const [k, [lo, hi]] of Object.entries(SANTE_BOUNDS)) {
    if (out.set[k] != null && (out.set[k] < lo || out.set[k] > hi)) {
      out.errors.push(k);
      delete out.set[k];
    }
  }
  out.empty = !Object.keys(out.set).length && !out.lifts.length;
  return out;
}

function santeChips(p) {
  const c = [];
  if (p.set.kg != null) c.push(`Poids ${f1(p.set.kg)} kg`);
  if (p.set.steps != null) c.push(`${fInt(p.set.steps)} pas`);
  if (p.set.sleep != null) c.push(`Sommeil ${fSleep(p.set.sleep)}`);
  if (p.set.waist != null) c.push(`Taille ${f1(p.set.waist, 0)} cm`);
  for (const s of p.set.sessions || []) if (!(s === "cardio" && p.set.cardio_min != null)) c.push(`Séance ${SANTE_SESSIONS[s]}`);
  if (p.set.alcohol != null) c.push(p.set.alcohol ? `Alcool : ${p.set.alcohol}` : "Sans alcool");
  if (p.set.protein != null) c.push(p.set.protein ? "Protéines en premier" : "Protéines : non");
  if (p.set.plank != null) c.push(`Planche ${p.set.plank >= 60 ? `${Math.floor(p.set.plank / 60)} min${p.set.plank % 60 ? ` ${p.set.plank % 60} s` : ""}` : `${p.set.plank} s`}`);
  if (p.set.cardio_min != null) c.push(`Cardio ${p.set.cardio_min} min`);
  for (const l of p.lifts) c.push(l.kg ? `${l.exercise} ${f1(l.kg, l.kg % 1 ? 1 : 0)} kg ${l.sets}×${l.reps}` : `${l.exercise} ${l.sets}×${l.reps}`);
  return c;
}

function santePatches(p) {
  const out = [];
  if (Object.keys(p.set).length) out.push({ op: "day", date: p.date, set: p.set });
  p.lifts.forEach((l, i) => out.push({ op: "lift", id: `l${Date.now().toString(36)}${i}`, date: p.date, ...l }));
  return out;
}

function applySantePatch(doc, p) {
  if (p.op === "day") {
    const day = { ...(doc.days[p.date] || {}) };
    for (const [k, v] of Object.entries(p.set || {})) {
      if (v == null) delete day[k];
      else if (k === "sessions" && p.merge !== false) day[k] = [...new Set([...(day[k] || []), ...v])];
      else day[k] = v;
    }
    doc.days[p.date] = day;
  } else if (p.op === "lift") doc.lifts.push({ id: p.id, date: p.date, exercise: p.exercise, sets: p.sets, reps: p.reps, kg: p.kg });
  else if (p.op === "lift_del") doc.lifts = doc.lifts.filter((x) => x.id !== p.id);
  else if (p.op === "settings") Object.assign(doc.settings, p.set);
}

function santeDoc() {
  const base = state.sante?.doc || { settings: {}, days: {}, lifts: [] };
  const doc = { settings: { ...SANTE_DEFAULTS, ...base.settings }, days: JSON.parse(JSON.stringify(base.days || {})), lifts: [...(base.lifts || [])], source: base.source, plan: base.plan };
  for (const p of state.sante?.pending || []) applySantePatch(doc, p);
  doc.settings.start_date ||= Object.keys(doc.days).sort()[0] || iso(new Date());
  return doc;
}

async function loadSante() {
  try {
    state.sante = await api("/api/sante");
  } catch {
    state.sante = state.sante || null;
  }
  return state.sante;
}

async function saveSante(patches) {
  const res = await fetch("/api/sante", { method: "POST", headers: authHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ patches }) });
  if (res.status === 401) {
    showGate();
    return false;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    announce(data.error || "Enregistrement impossible.");
    return false;
  }
  state.sante = { doc: data.doc, pending: data.pending || [] };
  return true;
}

// Tous les indicateurs, à partir des relevés.
function santeModel(doc) {
  const S = doc.settings;
  const today = iso(new Date());
  const days = Object.keys(doc.days).filter((d) => d <= today).sort();
  const at = (d) => doc.days[d] || {};
  const weights = days.filter((d) => at(d).kg).map((d) => ({ d, kg: at(d).kg }));
  const avgAt = (d) => {
    const from = dayShift(d, -6);
    const w = weights.filter((x) => x.d >= from && x.d <= d);
    return w.length ? w.reduce((s, x) => s + x.kg, 0) / w.length : null;
  };
  const lastW = weights.at(-1) || null;
  const avg = lastW ? avgAt(lastW.d) : null;
  const avgSeries = weights.map((x) => ({ d: x.d, kg: avgAt(x.d) }));
  let rate = null;
  const recent = lastW ? weights.filter((x) => x.d >= dayShift(lastW.d, -20)) : [];
  if (recent.length >= 3 && dayGap(recent[0].d, recent.at(-1).d) >= 7) {
    const xs = recent.map((x) => dayGap(recent[0].d, x.d));
    const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
    const my = recent.reduce((a, x) => a + x.kg, 0) / recent.length;
    const num = xs.reduce((a, x, i) => a + (x - mx) * (recent[i].kg - my), 0);
    const den = xs.reduce((a, x) => a + (x - mx) ** 2, 0);
    if (den) rate = -(num / den) * 7; // kg perdus par semaine (positif = perte)
  }
  const toLose = Math.max(0.1, S.start_kg - S.goal_kg);
  const lost = avg != null ? S.start_kg - avg : 0;
  const maxLost = Math.max(0, ...avgSeries.map((x) => S.start_kg - x.kg));
  const ref = avg || S.start_kg;
  const healthy = [ref * 0.005, ref * 0.01];
  const waists = days.filter((d) => at(d).waist).map((d) => ({ d, cm: at(d).waist }));
  const lastWaist = waists.at(-1) || null;
  const bmi = S.height_cm && avg ? avg / (S.height_cm / 100) ** 2 : null;
  // Semaines (lundi → dimanche) : séances de force (push, pull, legs, autre).
  const weeks = {};
  for (const d of days) {
    const n = (at(d).sessions || []).filter((s) => s !== "cardio");
    if (n.length) (weeks[mondayOf(d)] ||= []).push(...n);
  }
  const thisWeek = mondayOf(today);
  const weekDone = weeks[thisWeek] || [];
  let streak = 0;
  for (let w = weekDone.length >= S.sessions_goal ? thisWeek : dayShift(thisWeek, -7); (weeks[w] || []).length >= S.sessions_goal; w = dayShift(w, -7)) streak++;
  const fullWeeks = Object.keys(weeks).filter((w) => weeks[w].length >= S.sessions_goal).sort();
  const window = (field) => {
    const from = dayShift(today, -6);
    const v = days.filter((d) => d >= from && at(d)[field] != null).map((d) => at(d)[field]);
    return { n: v.length, avg: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null };
  };
  const steps7 = window("steps");
  const sleep7 = window("sleep");
  const weekDays = days.filter((d) => d >= thisWeek);
  const protein = { yes: weekDays.filter((d) => at(d).protein === true).length, of: dayGap(thisWeek, today) + 1 };
  let dry = 0;
  for (let d = today; at(d).alcohol === 0; d = dayShift(d, -1)) dry++;
  if (!dry && at(today).alcohol == null) for (let d = dayShift(today, -1); at(d).alcohol === 0; d = dayShift(d, -1)) dry++;
  // Suites de jours consécutifs (badges) : première date où la suite atteint n.
  const runReached = (test, n) => {
    let run = 0;
    let prev = null;
    for (const d of days) {
      run = test(at(d)) ? (prev && dayGap(prev, d) === 1 ? run + 1 : 1) : 0;
      prev = test(at(d)) ? d : null;
      if (run >= n) return d;
    }
    return null;
  };
  const weekRunReached = (n) => {
    let run = 0;
    let prev = null;
    for (const w of fullWeeks) {
      run = prev && dayGap(prev, w) === 7 ? run + 1 : 1;
      prev = w;
      if (run >= n) return dayShift(w, 6) <= today ? dayShift(w, 6) : today;
    }
    return null;
  };
  const firstAvgBelow = (kg) => avgSeries.find((x) => x.kg <= kg + 1e-9)?.d || null;
  const lifts = [...doc.lifts].filter((l) => l.date <= today).sort((a, b) => (a.date < b.date ? -1 : 1));
  const firstLift = (test) => lifts.find(test)?.date || null;
  const milestones = [2.5, 5, 7.5, 10].map((k) => ({ label: `−${f1(k, k % 1 ? 1 : 0)} kg`, done: firstAvgBelow(S.start_kg - k), left: Math.max(0, k - lost) }));
  const waistSteps = [S.waist_goal + 2, S.waist_goal, S.waist_goal - 2].map((cm) => ({ label: `Taille sous ${cm} cm`, done: waists.find((x) => x.cm < cm)?.d || null, left: lastWaist ? Math.max(0, lastWaist.cm - cm) : null }));
  const streakSteps = [2, 4, 8, 12].map((n) => ({ label: `${n} semaines à ${S.sessions_goal} séances`, done: weekRunReached(n) }));
  const badges = [
    { label: `7 jours à ${fInt(S.steps_goal)} pas`, done: runReached((x) => x.steps >= S.steps_goal, 7) },
    { label: `7 nuits à ${fSleep(S.sleep_goal)}`, done: runReached((x) => x.sleep >= S.sleep_goal, 7) },
    { label: "30 jours sans alcool", done: runReached((x) => x.alcohol === 0, 30) },
    { label: "Première traction complète", done: firstLift((l) => /traction/i.test(l.exercise) && l.reps >= 1) },
    { label: "Développé à 24 kg par main", done: firstLift((l) => /d[ée]velopp/i.test(l.exercise) && l.kg >= 24) },
  ];
  const level = 1 + Math.floor(maxLost) + Math.floor(fullWeeks.length / 4);
  const force = SANTE_MAIN.map((m) => {
    const ls = lifts.filter((l) => m.re.test(l.exercise.toLowerCase()) && l.kg > 0);
    const from = dayShift(thisWeek, -7 * 7);
    const series = [];
    for (let w = from; w <= thisWeek; w = dayShift(w, 7)) {
      const inW = ls.filter((l) => l.date >= w && l.date < dayShift(w, 7));
      series.push(inW.length ? Math.max(...inW.map((l) => l.kg)) : null);
    }
    return { ...m, best: ls.length ? Math.max(...ls.map((l) => l.kg)) : null, series, n: ls.length };
  });
  return {
    S, today, days, at, weights, avgSeries, lastW, avg, rate, lost, toLose, maxLost, healthy, waists, lastWaist, bmi,
    weekDone, streak, fullWeeks, steps7, sleep7, protein, dry, milestones, waistSteps, streakSteps, badges, level, force, lifts,
    dayN: Math.max(1, dayGap(S.start_date, today) + 1),
    progress: Math.max(0, Math.min(1, lost / toLose)),
  };
}

function svgWeight(m) {
  const pts = m.weights;
  if (pts.length < 2) return "";
  const W = 640, H = 210, P = { l: 38, r: 10, t: 12, b: 22 };
  const d0 = pts[0].d < m.S.start_date ? pts[0].d : m.S.start_date;
  const d1 = [pts.at(-1).d, dayShift(m.today, 21)].sort().at(-1);
  const span = Math.max(1, dayGap(d0, d1));
  // Échelle serrée sur les pesées (une variation de 0,5 kg reste visible) ; l'objectif n'y entre que s'il est proche.
  const kgs = pts.map((p) => p.kg);
  const near = m.S.goal_kg >= Math.min(...kgs) - 3;
  const lo = Math.floor(Math.min(...kgs, near ? m.S.goal_kg : Infinity) - 0.5), hi = Math.ceil(Math.max(...kgs) + 0.5);
  const x = (d) => P.l + (dayGap(d0, d) / span) * (W - P.l - P.r);
  const y = (v) => P.t + (1 - (v - lo) / Math.max(1, hi - lo)) * (H - P.t - P.b);
  const ticks = [lo, Math.round((lo + hi) / 2), hi];
  const line = m.avgSeries.map((p, i) => `${i ? "L" : "M"}${x(p.d).toFixed(1)},${y(p.kg).toFixed(1)}`).join("");
  // Couloir sain : 0,5 à 1 % du poids par semaine, depuis le départ.
  const band = [];
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const d = dayShift(m.S.start_date, Math.round((dayGap(m.S.start_date, d1) * i) / steps));
    const wk = dayGap(m.S.start_date, d) / 7;
    band.push([x(d), y(Math.max(lo, m.S.start_kg * 0.995 ** wk)), y(Math.max(lo, m.S.start_kg * 0.99 ** wk))]);
  }
  const bandPath = `M${band.map((b) => `${b[0].toFixed(1)},${b[1].toFixed(1)}`).join("L")}L${band.reverse().map((b) => `${b[0].toFixed(1)},${b[2].toFixed(1)}`).join("L")}Z`;
  return `<svg class="sa-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Poids : ${pts.length} pesées ; moyenne sur 7 jours en trait plein ; couloir sain de 0,5 à 1 % par semaine en zone claire ; objectif en pointillé">
    ${ticks.map((v) => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${P.l - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("")}
    ${near ? `<line x1="${P.l}" x2="${W - P.r}" y1="${y(m.S.goal_kg)}" y2="${y(m.S.goal_kg)}" class="goal"/><text x="${W - P.r}" y="${y(m.S.goal_kg) - 5}" text-anchor="end" class="goal-t">objectif ${f1(m.S.goal_kg, m.S.goal_kg % 1 ? 1 : 0)} kg</text>` : `<text x="${W - P.r}" y="${H - P.b - 6}" text-anchor="end" class="goal-t">objectif ${f1(m.S.goal_kg, m.S.goal_kg % 1 ? 1 : 0)} kg, plus bas</text>`}
    <path d="${bandPath}" class="band"/>
    <line x1="${x(m.today)}" x2="${x(m.today)}" y1="${P.t}" y2="${H - P.b}" class="today"/>
    ${pts.map((p) => `<circle cx="${x(p.d).toFixed(1)}" cy="${y(p.kg).toFixed(1)}" r="3" class="dot"/>`).join("")}
    <path d="${line}" class="avg"/>
    <text x="${P.l}" y="${H - 5}">${esc(shortDate(d0))}</text><text x="${W - P.r}" y="${H - 5}" text-anchor="end">${esc(shortDate(d1))}</text>
  </svg>`;
}

function svgSpark(series) {
  const v = series.filter((x) => x != null);
  if (v.length < 2) return "";
  const W = 120, H = 32, lo = Math.min(...v), hi = Math.max(...v);
  const pts = series.map((s, i) => (s == null ? null : [4 + (i / (series.length - 1)) * (W - 8), H - 4 - ((s - lo) / Math.max(1, hi - lo)) * (H - 8)])).filter(Boolean);
  return `<svg class="sa-spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("")}"/></svg>`;
}

function stepBars(m) {
  const out = [];
  for (let i = 13; i >= 0; i--) {
    const d = dayShift(m.today, -i);
    const s = m.at(d).steps;
    const h = s != null ? Math.max(4, Math.min(100, (s / (m.S.steps_goal * 1.4)) * 100)) : 0;
    out.push(`<span class="${s == null ? "none" : s >= m.S.steps_goal ? "hit" : ""}" style="--h:${h}%" title="${esc(shortDate(d))} : ${s == null ? "non noté" : `${fInt(s)} pas`}"></span>`);
  }
  return `<div class="sa-bars" role="img" aria-label="Pas des 14 derniers jours"><i style="--g:${(1 / 1.4) * 100}%"></i>${out.join("")}</div>`;
}

const meter = (v, goal) => `<span class="sa-meter" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, (v / goal) * 100))}%"></i></span>`;


/* ------------------------------------------------------------------ santé : illustrations (SVG, sans dépendance)
   Pictogrammes d'exercices, matériel, silhouette musculaire et silhouette actuelle / visée.
   Trait = couleur du texte ; matériel et muscles sollicités = orange. */

const PIC = (body) => `<svg class="picto" viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
const HEAD = (x, y) => `<circle cx="${x}" cy="${y}" r="3.6" class="hd"/>`;
const L = (...p) => `<polyline points="${p.join(" ")}"/>`;
const DB = (x, y, v = false) => (v
  ? `<g class="eq"><line x1="${x}" y1="${y - 5}" x2="${x}" y2="${y + 5}"/><line x1="${x - 3}" y1="${y - 5}" x2="${x + 3}" y2="${y - 5}"/><line x1="${x - 3}" y1="${y + 5}" x2="${x + 3}" y2="${y + 5}"/></g>`
  : `<g class="eq"><line x1="${x - 5}" y1="${y}" x2="${x + 5}" y2="${y}"/><line x1="${x - 5}" y1="${y - 3}" x2="${x - 5}" y2="${y + 3}"/><line x1="${x + 5}" y1="${y - 3}" x2="${x + 5}" y2="${y + 3}"/></g>`);
const FLOOR = (y = 54) => `<line x1="6" y1="${y}" x2="58" y2="${y}" class="fl"/>`;
const PICTOS = {
  pompes: PIC(`${FLOOR(52)}${HEAD(13, 31)}${L("17,33", "55,50")}${L("22,35", "22,51")}`),
  press: PIC(`${FLOOR(50)}${HEAD(12, 44)}${L("16,46", "45,46", "51,38", "56,49")}${L("24,45", "24,31")}${DB(24, 28)}`),
  row: PIC(`${FLOOR()}${HEAD(18, 20)}${L("21,23", "40,32")}${L("40,32", "37,53")}${L("40,32", "46,53")}${L("27,26", "29,39")}${DB(29, 42, true)}`),
  traction: PIC(`<line x1="8" y1="8" x2="56" y2="8" class="eq"/>${L("26,8", "29,21")}${L("38,8", "35,21")}${HEAD(32, 22)}${L("32,26", "32,42")}${L("32,42", "29,56")}${L("32,42", "35,56")}`),
  squat: PIC(`${FLOOR()}${HEAD(31, 13)}${L("31,17", "27,33")}${L("27,33", "40,37", "38,53")}${L("27,33", "34,40", "31,53")}${L("30,21", "35,25")}${DB(36, 25, true)}`),
  rdl: PIC(`${FLOOR()}${HEAD(16, 22)}${L("19,24", "38,30")}${L("38,30", "40,53")}${L("38,30", "45,53")}${L("24,26", "26,42")}${DB(26, 45)}`),
  fentes: PIC(`${FLOOR()}${HEAD(32, 12)}${L("32,16", "32,32")}${L("32,32", "43,40", "43,53")}${L("32,32", "24,44", "17,53")}${L("32,20", "27,31")}${L("32,20", "37,31")}${DB(26, 34, true)}${DB(38, 34, true)}`),
  planche: PIC(`${FLOOR(50)}${HEAD(12, 37)}${L("16,39", "55,45")}${L("19,41", "19,48", "28,48")}${L("55,45", "57,49")}`),
  marche: PIC(`<g class="eq"><polyline points="6,54 54,45"/><polyline points="49,46 54,19 44,22"/></g>${HEAD(28, 14)}${L("28,18", "28,33")}${L("28,33", "23,46")}${L("28,33", "34,44")}${L("28,22", "34,29")}${L("28,22", "23,29")}`),
  elevation: PIC(`${FLOOR()}${HEAD(32, 12)}${L("32,16", "32,36")}${L("32,36", "28,54")}${L("32,36", "36,54")}${L("32,21", "17,23")}${L("32,21", "47,23")}${DB(14, 23, true)}${DB(50, 23, true)}`),
  curl: PIC(`${FLOOR()}${HEAD(30, 12)}${L("30,16", "30,36")}${L("30,36", "26,54")}${L("30,36", "34,54")}${L("30,21", "34,33", "41,25")}${DB(43, 23, true)}`),
  mollets: PIC(`${FLOOR()}${HEAD(32, 10)}${L("32,14", "32,34")}${L("32,34", "30,50", "33,52")}${L("32,34", "35,50", "38,52")}${L("32,20", "26,32")}${L("32,20", "38,32")}`),
  proteines: PIC(`<g class="eq"><circle cx="30" cy="34" r="14"/><circle cx="30" cy="34" r="7"/></g><polyline points="52,14 52,54"/><polyline points="48,14 48,24 56,24 56,14"/>`),
  sommeil: PIC(`<path class="eq" d="M40 12a20 20 0 1 0 12 30a16 16 0 0 1-12-30z"/>`),
  haltere: PIC(`${DB(32, 32)}<g class="eq"><line x1="20" y1="32" x2="44" y2="32"/><rect x="17" y="24" width="5" height="16" rx="1.5"/><rect x="42" y="24" width="5" height="16" rx="1.5"/></g>`),
};
const PICTO_RULES = [
  [/pomp|push-?up/, "pompes"], [/d[ée]velopp|press|bench/, "press"], [/rowing|\brow\b|tirage/, "row"],
  [/tract|pull-?up|chin/, "traction"], [/squat|goblet/, "squat"], [/soulev|rdl|deadlift|roumain/, "rdl"],
  [/fente|lunge/, "fentes"], [/planche|plank|gainage/, "planche"], [/marche|tapis|incline|walk|cardio/, "marche"],
  [/[ée]l[ée]vation|lat[ée]ral|raise/, "elevation"], [/curl|biceps/, "curl"], [/mollet|calf/, "mollets"],
];
function pictoFor(name) {
  const n = normWords(name);
  const hit = PICTO_RULES.find(([re]) => re.test(n));
  return PICTOS[hit ? hit[1] : "haltere"];
}

const EQUIP = {
  halteres: { label: "Haltères", svg: `<svg class="equip" viewBox="0 0 96 64" aria-hidden="true"><g class="eq"><line x1="26" y1="32" x2="70" y2="32"/><rect x="27" y="18" width="7" height="28" rx="2"/><rect x="62" y="18" width="7" height="28" rx="2"/><rect x="19" y="23" width="7" height="18" rx="2"/><rect x="70" y="23" width="7" height="18" rx="2"/></g></svg>` },
  traction: { label: "Barre de traction", svg: `<svg class="equip" viewBox="0 0 96 64" aria-hidden="true"><g class="fl"><polyline points="22,60 22,10 74,10 74,60"/></g><g class="eq"><line x1="14" y1="20" x2="82" y2="20"/><line x1="30" y1="17" x2="30" y2="23"/><line x1="66" y1="17" x2="66" y2="23"/></g></svg>` },
  tapis: { label: "Tapis de marche", svg: `<svg class="equip" viewBox="0 0 96 64" aria-hidden="true"><g class="eq"><polyline points="8,54 78,44"/><polyline points="10,58 80,48"/><polyline points="72,45 79,14"/><polyline points="68,13 88,16"/><polyline points="74,30 62,32"/></g></svg>` },
  banc: { label: "Banc", svg: `<svg class="equip" viewBox="0 0 96 64" aria-hidden="true"><g class="eq"><rect x="16" y="26" width="64" height="8" rx="3"/><polyline points="26,34 26,54"/><polyline points="70,34 70,54"/><polyline points="20,54 32,54"/><polyline points="64,54 76,54"/></g></svg>` },
  elastiques: { label: "Élastiques", svg: `<svg class="equip" viewBox="0 0 96 64" aria-hidden="true"><g class="eq"><path d="M20 32c10-18 46-18 56 0c-10 18-46 18-56 0z"/></g></svg>` },
  kettlebell: { label: "Kettlebell", svg: `<svg class="equip" viewBox="0 0 96 64" aria-hidden="true"><g class="eq"><path d="M38 24a10 10 0 0 1 20 0"/><circle cx="48" cy="38" r="15"/></g></svg>` },
  tapis_sol: { label: "Tapis de sol", svg: `<svg class="equip" viewBox="0 0 96 64" aria-hidden="true"><g class="eq"><rect x="14" y="30" width="62" height="10" rx="3"/><circle cx="80" cy="35" r="7"/></g></svg>` },
};

// Muscles : zones de la silhouette, par séance et par exercice.
const ZONE_LABEL = { pecs: "Pectoraux", delts: "Épaules", triceps: "Triceps", biceps: "Biceps", abs: "Abdominaux", quads: "Quadriceps", calves: "Mollets", traps: "Trapèzes", lats: "Dorsaux", glutes: "Fessiers", hams: "Ischios" };
const ZONES_BY = [
  [/pomp|push-?up|d[ée]velopp|press|bench|dips/, ["pecs", "delts", "triceps"]],
  [/[ée]l[ée]vation|lat[ée]ral|militaire|raise/, ["delts"]],
  [/rowing|\brow\b|tirage|tract|pull-?up|chin/, ["lats", "traps", "biceps"]],
  [/curl|biceps/, ["biceps"]], [/triceps|extension/, ["triceps"]],
  [/squat|goblet|fente|lunge|presse/, ["quads", "glutes"]],
  [/soulev|rdl|deadlift|roumain|hip/, ["hams", "glutes"]],
  [/mollet|calf/, ["calves"]], [/planche|plank|gainage|abdo|crunch|core/, ["abs"]],
  [/marche|tapis|incline|walk|cardio|course|v[ée]lo/, ["quads", "calves"]],
  [/\bpush\b|pouss/, ["pecs", "delts", "triceps"]], [/\bpull\b|dos/, ["lats", "traps", "biceps"]],
  [/\blegs\b|jambe/, ["quads", "glutes", "hams", "calves"]],
];
function zonesFor(text) {
  const n = normWords(text);
  const out = new Set();
  for (const [re, z] of ZONES_BY) if (re.test(n)) z.forEach((x) => out.add(x));
  return out;
}

// Silhouette : mannequin aux membres arrondis ; w = demi-tour de taille, h = demi-hanches (proportions indicatives).
const SH = 25;
function torsoPath(w = 17, h = 21) {
  const L = (x) => 60 - x, R = (x) => 60 + x;
  return `M${L(SH - 4)},44 Q${L(SH)},44 ${L(SH)},50 L${L(SH - 3)},78 Q${L(w + 2)},96 ${L(w)},112 Q${L(h)},124 ${L(h)},138 L${L(h - 2)},147 L${R(h - 2)},147 L${R(h)},138 Q${R(h)},124 ${R(w)},112 Q${R(w + 2)},96 ${R(SH - 3)},78 L${R(SH)},50 Q${R(SH)},44 ${R(SH - 4)},44 Z`;
}
const LIMBS = [-1, 1].map((d) => `<polyline class="limb arm" points="${60 + d * (SH + 2)},50 ${60 + d * (SH + 5)},90 ${60 + d * (SH + 6)},126"/><polyline class="limb leg" points="${60 + d * 9},142 ${60 + d * 10},190 ${60 + d * 10},236"/>`).join("");
const MANNEQUIN = (w, h) => `<circle cx="60" cy="22" r="11.5" class="sil"/><rect x="54" y="31" width="12" height="12" rx="4" class="sil"/>${LIMBS}<path d="${torsoPath(w, h)}" class="sil"/>`;
function bodySVG({ zones = new Set(), back = false } = {}) {
  const on = (z) => (zones.has(z) ? "z on" : "z");
  const sym = (fn) => fn(-1) + fn(1);
  const front = `
    ${sym((d) => `<ellipse class="${on("delts")}" cx="${60 + d * (SH - 1)}" cy="52" rx="6.5" ry="7"/>`)}
    ${sym((d) => `<ellipse class="${on("pecs")}" cx="${60 + d * 9}" cy="64" rx="9.5" ry="7"/>`)}
    ${sym((d) => `<ellipse class="${on("biceps")}" cx="${60 + d * (SH + 3.5)}" cy="72" rx="4" ry="9"/>`)}
    <rect class="${on("abs")}" x="52" y="78" width="16" height="32" rx="6"/>
    ${sym((d) => `<ellipse class="${on("quads")}" cx="${60 + d * 9.5}" cy="166" rx="6" ry="17"/>`)}
    ${sym((d) => `<ellipse class="${on("calves")}" cx="${60 + d * 10}" cy="214" rx="4.5" ry="11"/>`)}`;
  const rear = `
    <ellipse class="${on("traps")}" cx="60" cy="48" rx="12" ry="7"/>
    ${sym((d) => `<ellipse class="${on("delts")}" cx="${60 + d * (SH - 1)}" cy="53" rx="6.5" ry="7"/>`)}
    ${sym((d) => `<ellipse class="${on("lats")}" cx="${60 + d * 12}" cy="86" rx="7.5" ry="15"/>`)}
    ${sym((d) => `<ellipse class="${on("triceps")}" cx="${60 + d * (SH + 3.5)}" cy="72" rx="4" ry="9"/>`)}
    ${sym((d) => `<ellipse class="${on("glutes")}" cx="${60 + d * 8}" cy="136" rx="8.5" ry="8"/>`)}
    ${sym((d) => `<ellipse class="${on("hams")}" cx="${60 + d * 9.5}" cy="170" rx="6" ry="16"/>`)}
    ${sym((d) => `<ellipse class="${on("calves")}" cx="${60 + d * 10}" cy="212" rx="5" ry="11"/>`)}`;
  return `<svg class="body" viewBox="0 0 120 250" role="img" aria-label="${back ? "Dos" : "Face"} : ${esc([...zones].map((z) => ZONE_LABEL[z]).join(", ") || "aucun muscle ciblé")}">
    ${MANNEQUIN(17, 21)}${back ? rear : front}</svg>`;
}
function silhouetteSVG(cur, tgt) {
  return `<svg class="body cmp" viewBox="0 0 120 250" aria-hidden="true">
    ${MANNEQUIN(cur.w, cur.h)}<path d="${torsoPath(tgt.w, tgt.h)}" class="target"/>
    <line x1="${60 - cur.w - 8}" y1="112" x2="${60 + cur.w + 8}" y2="112" class="waist"/></svg>`;
}
const JOURS_FR = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const SANTE_TABS = { jour: "Aujourd’hui", progression: "Progression", exercices: "Exercices et matériel" };

// Séance du jour : plan structuré de Samuel (sante-plan.json) si présent, sinon la section de son
// plan Markdown qui parle d'aujourd'hui (ou des séances : lundi, mercredi, vendredi).
function todayPlan(doc, dayISO) {
  const plan = doc.plan || {};
  const jour = JOURS_FR[parseISO(dayISO).getDay()];
  const j = plan.json;
  if (j && typeof j === "object") {
    const week = j.week || j.semaine || {};
    const key = Object.keys(week).find((k) => normWords(k) === normWords(jour));
    const day = key ? week[key] : null;
    const exs = (Array.isArray(day?.exercises) ? day.exercises : Array.isArray(day?.exercices) ? day.exercices : []).filter((e) => e && (e.name || e.nom));
    return {
      kind: "json", jour,
      title: day ? day.title || day.titre || cap(jour) : "Repos",
      type: normWords(day?.type || day?.title || day?.titre || ""),
      exercises: exs.map((e) => ({ name: e.name || e.nom, sets: e.sets ?? e.series, reps: e.reps ?? e.repetitions, kg: e.kg, minutes: e.minutes, seconds: e.seconds ?? e.secondes, rest: e.rest ?? e.repos, notes: e.notes || e.note })),
      daily: Array.isArray(j.daily) ? j.daily : Array.isArray(j.quotidien) ? j.quotidien : null,
    };
  }
  if (plan.markdown) {
    const sections = plan.markdown.split(/\n(?=#{1,4}\s)/);
    const head = (sec) => normWords(sec.split("\n")[0]);
    const mine = sections.filter((sec) => /^#/.test(sec.trim()) && head(sec).includes(normWords(jour)));
    const daily = sections.filter((sec) => /chaque jour|quotidien|tous les jours/.test(head(sec)));
    const order = [1, 2, 3, 4, 5, 6, 0];
    const today = parseISO(dayISO).getDay();
    let next = null;
    for (let i = 1; i <= 7 && !next; i++) {
      const j2 = JOURS_FR[(today + i) % 7];
      const sec = sections.find((x) => /^#/.test(x.trim()) && head(x).includes(normWords(j2)));
      if (sec) next = sec.split("\n")[0].replace(/^#+\s*/, "");
    }
    void order;
    return { kind: "markdown", jour, markdown: mine.join("\n\n"), daily: daily.join("\n\n"), next, full: plan.markdown, file: plan.file };
  }
  return { kind: "none", jour };
}

function exoDoneToday(m, name) {
  return m.lifts.filter((l) => l.date === m.today && normWords(l.exercise) === normWords(name));
}

function fmtExo(e) {
  const bits = [];
  if (e.sets && (e.reps || e.seconds)) bits.push(`${e.sets} × ${e.reps ?? `${e.seconds} s`}`);
  else if (e.reps) bits.push(`${e.reps} répétitions`);
  if (e.minutes) bits.push(`${e.minutes} min`);
  if (!e.sets && e.seconds) bits.push(`${e.seconds} s`);
  if (e.kg) bits.push(`${f1(e.kg, e.kg % 1 ? 1 : 0)} kg`);
  if (e.rest) bits.push(`repos ${e.rest} s`);
  return bits.join(" · ");
}

async function askSamuelForPlan(btn) {
  btn.disabled = true;
  const eq = (santeDoc().settings.equipment || []).map((e) => `${EQUIP[e.key]?.label || e.key}${e.status === "commande" ? " (commandé)" : ""}`).join(", ");
  const text = `Peux-tu écrire ton plan d'entraînement détaillé dans ~/.hermes/notes/sante-plan.json, au format décrit dans ~/hermy/docs/sante.md (section « Le plan de Samuel ») ? Hermy l'affichera chaque jour, avec les exercices à cocher. Mon matériel : ${eq}.`;
  try {
    const res = await fetch("/api/chat", { method: "POST", headers: authHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ agent: "sante", text }) });
    announce(res.ok ? "Demande envoyée à Samuel." : "Samuel est occupé, réessaie dans un instant.");
    btn.textContent = res.ok ? "Demandé à Samuel" : "Réessayer";
  } catch {
    announce("Réseau indisponible.");
  } finally {
    btn.disabled = false;
  }
}

function viewSante(param) {
  const tab = SANTE_TABS[param] ? param : "jour";
  state.santeTab = tab;
  view("sante-view", `
    <header class="view-head">
      <div><h1>Santé</h1><p class="summary" id="sa-sum">&nbsp;</p></div>
      <div class="sa-head-actions">
        <span class="sa-level" id="sa-level" title="1 niveau par kilo perdu (moyenne sur 7 jours), plus 1 par tranche de 4 semaines complètes. Un niveau acquis reste acquis."></span>
        <a class="btn ghost" href="#/chat/sante">${ICON.chat}Samuel</a>
        <button class="btn ghost" type="button" id="sa-goals">Objectifs</button>
      </div>
    </header>
    <div class="sa-bar">
      <nav class="sa-tabs" aria-label="Santé">${Object.entries(SANTE_TABS).map(([k, l]) => `<a href="#/sante/${k}"${k === tab ? ' aria-current="page"' : ""}>${esc(l)}</a>`).join("")}</nav>
      <form class="sa-entry" id="sa-entry" autocomplete="off">
        <label class="sr-only" for="sa-input">Relevé du jour</label>
        <input id="sa-input" type="text" enterkeyhint="done" placeholder="${isDesktop() ? "Relevé : 72.4 8500 7h30 · planche 3 min · pompes 3x12" : "Ex. : 72.4 8500 7h30"}" />
        <button class="ask-mic small" id="sa-mic" type="button" aria-label="Dicter le relevé" title="Dicter">${ICON.mic}</button>
        <button class="btn primary" type="submit" id="sa-save">Noter</button>
      </form>
    </div>
    <p class="sa-preview" id="sa-preview" aria-live="polite"></p>
    <div class="panes sante-panes sante-${tab}">
      <section class="pane" aria-label="${esc(SANTE_TABS[tab])}"><div class="pane-body scroll" id="sa-where">${skel(3)}</div></section>
      <section class="pane" aria-label="Compléments"><div class="pane-body scroll" id="sa-habits"></div></section>
    </div>`);
  const input = $("#sa-input");
  const preview = () => {
    const p = parseSante(input.value);
    const chips = santeChips(p);
    const dateTxt = p.date !== iso(new Date()) ? `<span class="sa-chip date">${esc(shortDate(p.date))}</span>` : "";
    $("#sa-preview").innerHTML = input.value.trim()
      ? `${dateTxt}${chips.map((c) => `<span class="sa-chip">${esc(c)}</span>`).join("")}${p.unknown.length ? `<span class="sa-ignored">ignoré : ${esc(p.unknown.join(" "))}</span>` : ""}${p.errors.length ? `<span class="sa-ignored">valeur hors limites : ${esc(p.errors.join(", "))}</span>` : ""}`
      : "";
  };
  input.oninput = preview;
  $("#sa-entry").onsubmit = async (e) => {
    e.preventDefault();
    const p = parseSante(input.value);
    if (p.empty) {
      $("#sa-preview").innerHTML = '<span class="sa-ignored">Rien de reconnu. Exemple : 72.4 8500 7h30</span>';
      return;
    }
    $("#sa-save").disabled = true;
    const ok = await saveSante(santePatches(p));
    $("#sa-save").disabled = false;
    if (ok) {
      input.value = "";
      $("#sa-preview").innerHTML = `<span class="sa-ok">Noté : ${esc(santeChips(p).join(" · "))}</span>`;
      announce(`Noté : ${santeChips(p).join(", ")}`);
      renderSante();
    }
  };
  $("#sa-mic").onclick = () => dictateInto(input, $("#sa-mic"), () => {
    preview();
    $("#sa-entry").requestSubmit();
  });
  const gb = $("#sa-goals");
  gb.onclick = () => openSanteGoals(gb);
  if (state.sante) renderSante();
  loadSante().then(() => state.view === "sante" && renderSante());
}

function renderSante() {
  const where = $("#sa-where");
  if (!where) return;
  if (!state.sante?.doc) {
    where.replaceChildren(emptyState(ICON.spark, "Données santé indisponibles", "Le Mac n’a pas encore transmis le suivi."));
    return;
  }
  const doc = santeDoc();
  const m = santeModel(doc);
  const S = m.S;
  const kg0 = (v) => f1(v, v % 1 ? (Math.round(v * 10) === v * 10 ? 1 : 2) : 0);
  $("#sa-sum").textContent = `Jour ${m.dayN} · objectif ${kg0(S.goal_kg)} kg · ${plural(m.days.length, "jour noté", "jours notés")}`;
  $("#sa-level").textContent = `Niveau ${m.level}`;
  ({ jour: renderSanteJour, progression: renderSanteProgression, exercices: renderSanteExercices })[state.santeTab || "jour"](m, doc, kg0);
}

function renderSanteJour(m, doc) {
  const S = m.S;
  const plan = todayPlan(doc, m.today);
  const x = m.at(m.today);
  let zones = new Set();
  let sessionHTML;
  if (plan.kind === "json") {
    plan.exercises.forEach((e) => zonesFor(e.name).forEach((z) => zones.add(z)));
    if (!zones.size) zones = zonesFor(plan.title);
    const doneN = plan.exercises.filter((e) => exoDoneToday(m, e.name).length).length;
    sessionHTML = `
      <section class="sa-card sa-today">
        <div class="sa-card-head"><div><span class="lbl">${esc(cap(plan.jour))} · séance du jour</span><h2 class="sa-title">${esc(plan.title)}</h2></div>
          ${plan.exercises.length ? `<span class="sa-count">${doneN} / ${plan.exercises.length}</span>` : ""}</div>
        ${plan.exercises.length ? `<ul class="sa-exos">${plan.exercises.map((e, i) => {
          const done = exoDoneToday(m, e.name).length > 0;
          return `<li class="${done ? "done" : ""}"><span class="sa-picto">${pictoFor(e.name)}</span>
            <div class="sa-exo-main"><b>${esc(e.name)}</b><span>${esc(fmtExo(e))}</span>${e.notes ? `<span class="n">${esc(e.notes)}</span>` : ""}</div>
            <button type="button" class="sa-check" data-ex="${i}" aria-pressed="${done}" aria-label="${done ? "Annuler" : "Marquer comme fait"} : ${esc(e.name)}"></button></li>`;
        }).join("")}</ul>` : '<p class="sa-line">Jour de repos. La marche et le sommeil font partie du plan.</p>'}
      </section>`;
  } else if (plan.kind === "markdown") {
    zones = zonesFor(plan.markdown || "");
    const title = plan.markdown ? (plan.markdown.split("\n")[0].replace(/^#+\s*/, "").replace(new RegExp(`^${plan.jour}\\s*[—–:-]?\\s*`, "i"), "") || "Au programme") : "Récupération";
    sessionHTML = `
      <section class="sa-card sa-today">
        <div class="sa-card-head"><div><span class="lbl">${esc(cap(plan.jour))} · plan de Samuel</span><h2 class="sa-title">${esc(cap(title))}</h2></div></div>
        ${plan.markdown ? `<div class="md sa-md">${md(plan.markdown.split("\n").slice(1).join("\n"))}</div>` : `<p class="sa-line">Pas de séance aujourd’hui : la récupération fait partie du plan.${plan.next ? ` Prochaine séance : ${esc(plan.next)}.` : ""}</p>`}
        ${plan.daily ? `<div class="sa-md-daily md sa-md">${md(plan.daily)}</div>` : ""}
        <p class="sa-line">Pour cocher les exercices et suivre tes charges ici, Samuel peut écrire son plan au format détaillé.</p>
        <button class="btn ghost sa-askplan" type="button" id="sa-askplan">Le demander à Samuel</button>
      </section>`;
  } else {
    sessionHTML = `
      <section class="sa-card sa-today">
        <span class="lbl">${esc(cap(plan.jour))}</span><h2 class="sa-title">Pas encore de plan ici</h2>
        <p class="sa-line">Samuel tient ton plan d’entraînement. Il suffit qu’il l’écrive au format détaillé pour que tes exercices du jour s’affichent ici, à cocher.</p>
        <button class="btn" type="button" id="sa-askplan">Le demander à Samuel</button>
      </section>`;
  }
  const daily = [
    { key: "plank", picto: PICTOS.planche, label: `Planche · ${S.plank_goal >= 60 ? `${f1(S.plank_goal / 60, S.plank_goal % 60 ? 1 : 0)} min` : `${S.plank_goal} s`}`, done: (x.plank || 0) >= S.plank_goal, toggle: true },
    { key: "steps", picto: PICTOS.marche, label: `${fInt(S.steps_goal)} pas`, done: (x.steps || 0) >= S.steps_goal, value: x.steps != null ? `${fInt(x.steps)}` : "à noter" },
    { key: "protein", picto: PICTOS.proteines, label: "Protéines en premier", done: x.protein === true, toggle: true },
    { key: "sleep", picto: PICTOS.sommeil, label: `Sommeil · ${fSleep(S.sleep_goal)}`, done: (x.sleep || 0) >= S.sleep_goal, value: x.sleep != null ? fSleep(x.sleep) : "à noter" },
  ];
  const where = $("#sa-where");
  where.innerHTML = `${sessionHTML}
    <section class="sa-card">
      <h3 class="sa-h">Habitudes du jour</h3>
      <ul class="sa-daily">${daily.map((d) => `<li class="${d.done ? "done" : ""}">
        <span class="sa-picto sm">${d.picto || `<svg class="picto" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="10" class="eq"/></svg>`}</span>
        <span class="t">${esc(d.label)}</span>
        ${d.toggle ? `<button type="button" class="sa-check" data-daily="${d.key}" aria-pressed="${d.done}" aria-label="${esc(d.label)}"></button>` : `<span class="w${d.done ? " ok" : ""}">${esc(d.value)}</span>`}
      </li>`).join("")}</ul>
    </section>`;
  for (const b of where.querySelectorAll("[data-ex]")) {
    b.onclick = async () => {
      const e = plan.exercises[Number(b.dataset.ex)];
      const already = exoDoneToday(m, e.name);
      const isCardio = /marche|tapis|cardio|walk|course|v[ée]lo/.test(normWords(e.name));
      const patches = already.length
        ? already.map((l) => ({ op: "lift_del", id: l.id }))
        : [{ op: "lift", id: `l${Date.now().toString(36)}`, date: m.today, exercise: e.name, sets: Number(e.sets) || 1, reps: parseInt(e.reps, 10) || Number(e.minutes) || Number(e.seconds) || 1, kg: Number(e.kg) || 0 }];
      const type = ["push", "pull", "legs"].find((t) => plan.type.includes(t)) || (/jambe/.test(plan.type) ? "legs" : null);
      if (!already.length && (type || isCardio)) patches.push({ op: "day", date: m.today, set: isCardio ? { sessions: ["cardio"], ...(e.minutes ? { cardio_min: Number(e.minutes) } : {}) } : { sessions: [type] } });
      if (await saveSante(patches)) renderSante();
    };
  }
  for (const b of where.querySelectorAll("[data-daily]")) {
    b.onclick = async () => {
      const k = b.dataset.daily;
      const on = b.getAttribute("aria-pressed") !== "true";
      const set = k === "plank" ? { plank: on ? S.plank_goal : null } : { protein: on ? true : null };
      if (await saveSante([{ op: "day", date: m.today, set }])) renderSante();
    };
  }
  const ask = $("#sa-askplan");
  if (ask) ask.onclick = () => askSamuelForPlan(ask);
  const done = m.weekDone;
  $("#sa-habits").innerHTML = `
    <section class="sa-card sa-bodycard">
      <h3 class="sa-h">${zones.size ? "Muscles sollicités aujourd’hui" : "Muscles"}</h3>
      <div class="sa-bodies">${bodySVG({ zones })}${bodySVG({ zones, back: true })}</div>
      <p class="sa-zones">${zones.size ? [...zones].map((z) => `<span>${esc(ZONE_LABEL[z])}</span>`).join("") : '<span class="none">Jour de récupération</span>'}</p>
    </section>
    <section class="sa-card">
      <h3 class="sa-h">Cette semaine</h3>
      <ul class="sa-rows">
        <li><span class="k">Séances</span><span class="sa-sessions">${["push", "pull", "legs"].map((s) => `<span class="${done.includes(s) ? "on" : ""}">${SANTE_SESSIONS[s]}</span>`).join("")}</span><b>${Math.min(done.length, 9)}<small> / ${S.sessions_goal}</small></b></li>
        <li><span class="k">Pas, moyenne</span>${m.steps7.avg != null ? meter(m.steps7.avg, S.steps_goal) : '<span class="sa-meter"></span>'}<b>${m.steps7.avg != null ? fInt(m.steps7.avg) : "—"}</b></li>
        <li><span class="k">Sommeil, moyenne</span>${m.sleep7.avg != null ? meter(m.sleep7.avg, S.sleep_goal) : '<span class="sa-meter"></span>'}<b>${m.sleep7.avg != null ? fSleep(m.sleep7.avg) : "—"}</b></li>
      </ul>
      ${m.days.some((d) => d >= dayShift(m.today, -13) && m.at(d).steps != null) ? stepBars(m) : ""}
    </section>`;
}

function goalDates(m) {
  const S = m.S;
  if (S.goal_kg >= S.start_kg) return null;
  const weeks = (r) => Math.log(S.goal_kg / S.start_kg) / Math.log(1 - r);
  const at = (w) => shortMonth(dayShift(S.start_date, Math.round(w * 7)));
  const own = m.rate > 0.05 && m.avg ? dayShift(m.lastW.d, Math.round(((m.avg - S.goal_kg) / m.rate) * 7)) : null;
  return { fast: at(weeks(0.01)), slow: at(weeks(0.005)), own: own ? shortMonth(own) : null };
}
const shortMonth = (s) => parseISO(s).toLocaleDateString("fr-CA", { month: "long", year: "numeric" });

function renderSanteProgression(m, doc, kg0) {
  const S = m.S;
  const rate = m.rate == null
    ? { v: "à venir", s: "3 pesées sur au moins 7 jours" }
    : m.rate > m.healthy[1] + 0.05
      ? { v: `−${f1(m.rate, 2)} kg/sem`, s: "plus rapide que la cible saine, parles-en à Samuel", warn: true }
      : m.rate >= m.healthy[0]
        ? { v: `−${f1(m.rate, 2)} kg/sem`, s: "dans la cible saine" }
        : { v: `${m.rate >= 0 ? "−" : "+"}${f1(Math.abs(m.rate), 2)} kg/sem`, s: "sous la cible, normal au début" };
  const waist = m.lastWaist
    ? { v: `${kg0(m.lastWaist.cm)} cm`, s: m.lastWaist.cm < S.waist_goal ? `sous la cible de ${S.waist_goal} cm` : m.lastWaist.cm < S.waist_threshold ? `cible ${S.waist_goal} cm` : `seuil ${S.waist_threshold} cm, cible ${S.waist_goal} cm` }
    : { v: "à mesurer", s: "une fois par mois : « taille 84 »" };
  const delta = m.avg != null ? S.start_kg - m.avg : null;
  const gd = goalDates(m);
  const where = $("#sa-where");
  where.innerHTML = `
    <section class="sa-hero">
      <div class="sa-hero-top">
        <div><span class="lbl">Poids, moyenne sur 7 jours</span><b class="sa-big">${m.avg != null ? f1(m.avg) : "—"}<small> kg</small></b></div>
        ${delta != null && Math.abs(delta) >= 0.05 ? `<span class="sa-delta">${delta > 0 ? "−" : "+"}${f1(Math.abs(delta))} kg depuis le départ</span>` : ""}
      </div>
      <div class="sa-goalbar">
        ${meter(m.progress, 1)}
        <div class="ends"><span>${kg0(S.start_kg)} kg</span><span>${Math.round(m.progress * 100)} % du chemin</span><span>${kg0(S.goal_kg)} kg</span></div>
      </div>
      <dl class="sa-kpis">
        <div class="${rate.warn ? "warn" : ""}"><dt>Rythme</dt><dd>${esc(rate.v)}</dd><dd class="s">${esc(rate.s)}</dd></div>
        <div><dt>Tour de taille</dt><dd>${esc(waist.v)}</dd><dd class="s">${esc(waist.s)}</dd></div>
      </dl>
      ${m.weights.length < 7 ? `<p class="sa-line">La moyenne se construit avec les jours. Note ton poids chaque matin, par exemple « 72.4 8500 7h30 ».</p>` : ""}
    </section>
    <section class="sa-card">
      <h3 class="sa-h">Poids et trajectoire</h3>
      ${svgWeight(m) || '<p class="sa-empty">La courbe apparaît dès la deuxième pesée.</p>'}
      ${gd ? `<p class="sa-line">Au rythme sain de 0,5 à 1 % par semaine, ${kg0(S.goal_kg)} kg est atteignable entre ${esc(gd.fast)} et ${esc(gd.slow)}${gd.own ? ` ; à ton rythme actuel, vers ${esc(gd.own)}` : ""}.</p>` : ""}
    </section>
    <details class="sa-more">
      <summary>Détails : repère IMC, derniers relevés</summary>
      <p class="sa-bmi">${m.bmi ? `Repère IMC : ${f1(m.bmi)}. Un repère général, pas un verdict : il ne distingue pas le muscle de la graisse.` : "Ajoute ta taille dans Objectifs pour afficher le repère IMC."}</p>
      <h3 class="sa-h">Derniers relevés</h3>
      <ul class="sa-log">${m.days.slice(-7).reverse().map((d) => {
        const x = m.at(d);
        const bits = [x.kg != null && `${f1(x.kg)} kg`, x.steps != null && `${fInt(x.steps)} pas`, x.sleep != null && fSleep(x.sleep), x.waist != null && `taille ${x.waist}`, x.plank && `planche ${x.plank} s`, x.cardio_min && `cardio ${x.cardio_min} min`, ...(x.sessions || []).map((s) => SANTE_SESSIONS[s]), x.alcohol === 0 && "sans alcool", x.alcohol > 0 && `alcool ${x.alcohol}`].filter(Boolean);
        return `<li><button type="button" data-day="${d}"><span class="d">${esc(relDay(d))}</span><span>${esc(bits.join(" · ") || "—")}</span></button></li>`;
      }).join("") || '<li class="sa-empty">Aucun relevé pour l’instant.</li>'}</ul>
      ${state.sante?.doc?.source?.samuel ? `<p class="sa-src">Dont ${plural(state.sante.doc.source.samuel, "jour tenu", "jours tenus")} par Samuel.</p>` : ""}
    </details>`;
  for (const b of where.querySelectorAll("[data-day]")) {
    b.onclick = () => {
      const x = m.at(b.dataset.day);
      const [, mo, d] = b.dataset.day.split("-");
      const parts = [`${Number(d)}/${Number(mo)}`, x.kg != null && x.kg, x.steps != null && `${x.steps} pas`, x.sleep != null && `sommeil ${fSleep(x.sleep).replace(" h ", "h")}`].filter(Boolean);
      const input = $("#sa-input");
      input.value = `${parts.join(" ")} `;
      input.focus();
      input.dispatchEvent(new Event("input"));
    };
  }
  // Silhouette indicative : tour de taille actuel face à la cible (ou, sans mesure, poids face à l'objectif).
  const ratio = m.lastWaist ? m.lastWaist.cm / S.waist_goal : (m.avg || S.start_kg) / S.goal_kg;
  const r = Math.max(0.9, Math.min(1.35, ratio));
  const cur = { w: 17 * r, h: 21 * Math.max(0.95, Math.min(1.2, 1 + (r - 1) * 0.55)) };
  const nextMilestone = m.milestones.find((x) => !x.done);
  const nextBadge = m.badges.find((b) => !b.done);
  const earned = m.badges.filter((b) => b.done).length;
  const goal = S.sessions_goal;
  const item = (x) => `<li class="${x.done ? "done" : ""}"><span class="tick" aria-hidden="true"></span><span class="t">${esc(x.label)}</span><span class="w">${x.done ? esc(shortDate(x.done)) : x.left == null ? "" : x.left > 0 ? `encore ${f1(x.left, 1)}${/kg/.test(x.label) ? " kg" : " cm"}` : "presque"}</span></li>`;
  $("#sa-habits").innerHTML = `
    <section class="sa-card sa-silcard">
      <h3 class="sa-h">Silhouette</h3>
      <div class="sa-sil">${silhouetteSVG(cur, { w: 17, h: 21 })}
        <div class="sa-sil-legend">
          <p><span class="sw now"></span>Aujourd’hui${m.lastWaist ? ` · taille ${kg0(m.lastWaist.cm)} cm` : m.avg ? ` · ${f1(m.avg)} kg` : ""}</p>
          <p><span class="sw tgt"></span>Visée · ${m.lastWaist ? `taille sous ${S.waist_goal} cm` : `${kg0(S.goal_kg)} kg`}</p>
          <p class="sa-line">Proportions indicatives, ${m.lastWaist ? "d’après ton tour de taille" : "d’après ton poids (mesure ta taille pour plus de justesse)"}.</p>
        </div>
      </div>
    </section>
    <section class="sa-card">
      <h3 class="sa-h">Progression</h3>
      <ol class="sa-track" aria-label="Jalons de poids">${m.milestones.map((x) => `<li class="${x.done ? "done" : ""}"><span class="dot" aria-hidden="true"></span><span>${esc(x.label)}</span></li>`).join("")}</ol>
      <p class="sa-line">${nextMilestone ? `Prochain jalon : ${esc(nextMilestone.label)}, encore ${f1(nextMilestone.left, 1)} kg.` : "Tous les jalons de poids sont atteints."}</p>
      <p class="sa-line">Série : ${plural(m.streak, `semaine à ${goal} séances`, `semaines à ${goal} séances`)} · ${earned} badge${earned > 1 ? "s" : ""} sur ${m.badges.length}${nextBadge ? ` · prochain : ${esc(nextBadge.label.toLowerCase())}` : ""}.</p>
      <details class="sa-more">
        <summary>Tous les jalons et badges</summary>
        <h3 class="sa-h">Poids</h3><ul class="sa-steps">${m.milestones.map(item).join("")}</ul>
        <h3 class="sa-h">Tour de taille</h3><ul class="sa-steps">${m.waistSteps.map(item).join("")}</ul>
        <h3 class="sa-h">Régularité</h3><ul class="sa-steps">${m.streakSteps.map(item).join("")}</ul>
        <h3 class="sa-h">Badges</h3><ul class="sa-badges">${m.badges.map((b) => `<li class="${b.done ? "done" : ""}"><span class="t">${esc(b.label)}</span><span class="w">${b.done ? `obtenu le ${esc(shortDate(b.done))}` : "à venir"}</span></li>`).join("")}</ul>
        <p class="sa-rules">Un niveau par kilo perdu (moyenne sur 7 jours), plus un par tranche de 4 semaines complètes. Rien ne se perd, rien ne se compare : le but est la régularité.</p>
      </details>
    </section>`;
}

function renderSanteExercices(m, doc, kg0) {
  const S = m.S;
  const byEx = new Map();
  for (const l of m.lifts) {
    const k = normWords(l.exercise);
    if (!byEx.has(k)) byEx.set(k, { name: l.exercise, items: [] });
    byEx.get(k).items.push(l);
  }
  const groups = [...byEx.values()].sort((a, b) => (a.items.at(-1).date < b.items.at(-1).date ? 1 : -1));
  // Séances par semaine, 8 dernières semaines.
  const thisWeek = mondayOf(m.today);
  const weeks = [];
  for (let i = 7; i >= 0; i--) {
    const w = dayShift(thisWeek, -7 * i);
    const n = m.days.filter((d) => d >= w && d < dayShift(w, 7)).reduce((a, d) => a + (m.at(d).sessions || []).filter((s) => s !== "cardio").length, 0);
    weeks.push({ w, n });
  }
  const where = $("#sa-where");
  where.innerHTML = `
    <section class="sa-card">
      <h3 class="sa-h">Séances par semaine</h3>
      <div class="sa-weeks" role="img" aria-label="Séances des 8 dernières semaines">${weeks.map((x) => `<div class="${x.n >= S.sessions_goal ? "full" : ""}"><span style="--h:${Math.min(100, (x.n / Math.max(S.sessions_goal, 1)) * 72)}%"></span><b>${x.n}</b><i>${esc(shortDate(x.w).replace(/\.$/, ""))}</i></div>`).join("")}</div>
    </section>
    <section class="sa-card">
      <h3 class="sa-h">Historique des exercices</h3>
      ${groups.length ? `<ul class="sa-hist">${groups.map((g) => {
        const last = g.items.at(-1);
        const best = Math.max(...g.items.map((l) => l.kg || 0));
        const series = g.items.slice(-10).map((l) => (l.kg ? l.kg : l.reps * (l.sets || 1)));
        return `<li><span class="sa-picto">${pictoFor(g.name)}</span>
          <div class="sa-exo-main"><b>${esc(g.name)}</b><span>${plural(g.items.length, "séance", "séances")} · dernière ${esc(shortDate(last.date))} : ${last.kg ? `${kg0(last.kg)} kg ` : ""}${last.sets}×${last.reps}${best ? ` · record ${kg0(best)} kg` : ""}</span></div>
          ${svgSpark(series)}</li>`;
      }).join("")}</ul>` : '<p class="sa-empty">Coche les exercices du jour, ou note-les en une ligne : « pompes 3x12 », « squat 20 kg 3x10 ».</p>'}
    </section>`;
  const eq = Array.isArray(S.equipment) ? S.equipment : [];
  const plan = doc.plan || {};
  $("#sa-habits").innerHTML = `
    <section class="sa-card">
      <h3 class="sa-h">Matériel</h3>
      <ul class="sa-equip">${eq.map((e) => `<li class="${e.status === "commande" ? "pending" : ""}">${EQUIP[e.key]?.svg || ""}
        <div><b>${esc(EQUIP[e.key]?.label || e.key)}</b><span>${esc(e.note || "")}</span></div>
        <button type="button" class="sa-status" data-eq="${esc(e.key)}" title="Changer le statut">${e.status === "commande" ? "Commandé" : "À la maison"}</button></li>`).join("") || '<li class="sa-empty">Aucun matériel noté.</li>'}</ul>
      <p class="sa-line">Touche le statut quand un colis arrive : Samuel adapte les exercices à ce qui est à la maison.</p>
    </section>
    <section class="sa-card">
      <h3 class="sa-h">Plan de Samuel</h3>
      ${plan.json ? `<ul class="sa-week">${Object.entries(plan.json.week || plan.json.semaine || {}).map(([k, d]) => `<li${normWords(k) === normWords(JOURS_FR[parseISO(m.today).getDay()]) ? ' class="today"' : ""}><b>${esc(cap(k))}</b><span>${esc(d?.title || d?.titre || "—")}</span><i>${((n) => n ? `${n} exercice${n > 1 ? "s" : ""}` : "")((d?.exercises || d?.exercices || []).length)}</i></li>`).join("")}</ul>`
        : plan.markdown ? `<details class="sa-more" open><summary>${esc(plan.file || "sante-plan.md")}</summary><div class="md sa-md">${md(plan.markdown)}</div></details>`
          : '<p class="sa-empty">Samuel n’a pas encore partagé son plan avec Hermy.</p>'}
    </section>`;
  for (const b of $("#sa-habits").querySelectorAll("[data-eq]")) {
    b.onclick = async () => {
      const next = eq.map((e) => (e.key === b.dataset.eq ? { ...e, status: e.status === "commande" ? "maison" : "commande" } : e));
      if (await saveSante([{ op: "settings", set: { equipment: next } }])) renderSante();
    };
  }
}

function openSanteGoals(trigger) {
  const S = santeDoc().settings;
  const fields = [
    ["start_kg", "Poids de départ (kg)", 0.05],
    ["goal_kg", "Objectif (kg)", 0.5],
    ["height_cm", "Taille (cm), pour le repère IMC", 1],
    ["waist_threshold", "Tour de taille : seuil (cm)", 1],
    ["waist_goal", "Tour de taille : cible (cm)", 1],
    ["steps_goal", "Pas par jour", 500],
    ["sleep_goal", "Sommeil visé (heures)", 0.25],
    ["sessions_goal", "Séances par semaine", 1],
    ["plank_goal", "Planche visée (secondes)", 15],
  ];
  openSheet("Objectifs santé", (box) => {
    box.innerHTML = `<div class="detail-head"><div><h2>Objectifs</h2><p class="kicker">Repères utilisés par le tableau de bord</p></div></div>
      <form class="sa-goals" id="sa-goals-form">
        <label>Date de départ<input type="date" name="start_date" value="${esc(S.start_date || "")}" /></label>
        ${fields.map(([k, l, st]) => `<label>${esc(l)}<input type="number" inputmode="decimal" step="${st}" name="${k}" value="${S[k] ?? ""}" /></label>`).join("")}
        <button class="btn primary" type="submit">Enregistrer</button>
        <p class="sa-rules">Rythme sain visé : 0,5 à 1 % du poids par semaine. Samuel ne propose jamais moins de 1 200 kcal par jour.</p>
      </form>`;
    box.querySelector("form").onsubmit = async (e) => {
      e.preventDefault();
      const set = {};
      for (const [k, v] of new FormData(e.target).entries()) set[k] = v === "" ? null : k === "start_date" ? v : Number(v);
      if (await saveSante([{ op: "settings", set }])) {
        closeSheet();
        renderSante();
        announce("Objectifs enregistrés.");
      }
    };
  }, trigger);
}

// Barre ⌘K : « 72.4 8500 7h30 » est noté directement, sans passer par les agents.
const SANTE_START = /^\s*(?:\d|poids|pes[ée]e|pas\b|sommeil|dormi|taille|tour de taille|push|pull|legs|jambes|cardio|alcool|sans alcool|prot[ée]ines|hier|avant-hier)/i;
async function maybeLogSante(text, spoken) {
  if (!SANTE_START.test(text)) return false;
  const p = parseSante(text);
  if (p.empty || p.unknown.length || p.errors.length) return false;
  const ok = await saveSante(santePatches(p));
  const msg = ok ? `Noté pour Samuel : ${santeChips(p).join(" · ")}.` : "Je n’ai pas pu noter ce relevé.";
  askLive(msg);
  if (spoken) speak(msg.replace(/·/g, ","), { agent: "sante" });
  if (ok && state.view === "sante") renderSante();
  return true;
}

const ROUTES = { today: viewToday, agenda: viewAgenda, journal: viewJournal, carte: viewCarte, agents: viewAgents, chat: viewChat, sante: viewSante };

const b64ToBuf = (s) => {
  const norm = String(s).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(norm + "=".repeat((4 - (norm.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
const bufToB64 = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function authState() {
  try {
    const headers = { Accept: "application/json" };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const r = await fetch("/auth/state", { headers });
    if (!r.ok) return { passkeys: 0, captchaSiteKey: "", authenticated: false };
    return await r.json();
  } catch {
    return { passkeys: 0, captchaSiteKey: "", authenticated: false };
  }
}

function loadRecaptcha(siteKey) {
  return new Promise((resolve) => {
    if (!siteKey || window.grecaptcha?.render) return resolve();
    const script = document.createElement("script");
    script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.head.appendChild(script);
  });
}

async function passkeyLogin() {
  const res = await fetch("/auth/passkey/login/options", { method: "POST" });
  const options = await res.json();
  if (!res.ok) throw new Error(options.error || "options indisponibles");
  const publicKey = {
    challenge: b64ToBuf(options.challenge),
    rpId: options.rpId,
    timeout: options.timeout,
    userVerification: options.userVerification,
    allowCredentials: (options.allowCredentials || []).map((c) => ({ type: c.type, id: b64ToBuf(c.id) })),
  };
  const cred = await navigator.credentials.get({ publicKey });
  const payload = {
    id: cred.id,
    rawId: bufToB64(cred.rawId),
    type: cred.type,
    response: {
      clientDataJSON: bufToB64(cred.response.clientDataJSON),
      authenticatorData: bufToB64(cred.response.authenticatorData),
      signature: bufToB64(cred.response.signature),
    },
  };
  const verify = await fetch("/auth/passkey/login/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential: payload }),
  });
  if (!verify.ok) {
    const data = await verify.json().catch(() => ({}));
    throw new Error(data.error || "connexion refusée");
  }
  clearToken(); // la passkey suffit désormais sur cet appareil
}

function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

function passkeyError(err) {
  const msg = String(err?.message || err || "");
  if (/not allowed|cancel|timed out|abort/i.test(msg)) return "Vérification annulée. Réessaie.";
  if (/registrable domain|relying party/i.test(msg)) return "Ce domaine ne permet pas les passkeys.";
  if (/inconnue/i.test(msg)) return "Cette passkey n’est pas reconnue ici : ajoute celle de cet appareil.";
  return msg;
}

async function passkeyRegister() {
  const headers = { "Content-Type": "application/json", Accept: "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch("/auth/passkey/register/options", { method: "POST", headers });
  const options = await res.json();
  if (!res.ok) throw new Error(options.error || "options indisponibles");
  const publicKey = {
    challenge: b64ToBuf(options.challenge),
    rp: options.rp,
    user: { ...options.user, id: b64ToBuf(options.user.id) },
    pubKeyCredParams: options.pubKeyCredParams,
    timeout: options.timeout,
    attestation: options.attestation,
    authenticatorSelection: options.authenticatorSelection,
    excludeCredentials: (options.excludeCredentials || []).map((c) => ({ type: c.type, id: b64ToBuf(c.id) })),
  };
  const cred = await navigator.credentials.create({ publicKey });
  const payload = {
    clientDataJSON: bufToB64(cred.response.clientDataJSON),
    attestationObject: bufToB64(cred.response.attestationObject),
  };
  const verify = await fetch("/auth/passkey/register/verify", {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  });
  if (!verify.ok) {
    const data = await verify.json().catch(() => ({}));
    throw new Error(data.error || "enregistrement refusé");
  }
  clearToken();
}



/* ------------------------------------------------------------------ connaissance : conversations et sujets
   Tout est calculé ici, à partir du journal : même résultat en local et sur Railway, sans service externe.
   1. Conversation = messages d’un même agent sous un même titre de session
      (les tâches automatiques « … · Oct 26 20:26 » se regroupent en une seule conversation).
   2. Sujet = mot-clé partagé par plusieurs titres (regroupement glouton : le mot le plus partagé d’abord). */

const SOURCE_LABEL = { tui: "Terminal", cron: "Automatique", local: "Local", desktop: "Application", telegram: "Telegram", oneshot: "Chat" };

const STOP = new Set(`
avec dans pour plus sans sous vers chez entre cette cela ceci mais donc comme tout tous toute toutes votre notre leur leurs
elle elles nous vous sont etre avoir fait faire peut faut bien tres aussi encore deja apres avant depuis quand alors ainsi
voici voila salut bonjour bonsoir matin soir christian merci question reponse message messages point rappel rappels nouveau
nouvelle premier premiere petit petite grand grande quelques chose choses celle celui ceux quel quelle quels quelles dont
creation creer cree ajout ajouter ajoute mise jour installer installation recherche rechercher verifier verification test
tests essai demande besoin aide idee idees liste suivi projet application outil version etat statut semaine journee
aujourd demain hier lundi mardi mercredi jeudi vendredi samedi dimanche janvier fevrier mars avril juin juillet aout
septembre octobre novembre decembre heure heures minutes daily weekly with from into that this have will your about what
when where which there their them then than been were after before check create creating created build building improve
improving revise update updating setup install installing using make help test testing issue issues request agent agents
local accessibility general nouvel autre autres faire fais part pour suis phrase date confirme confirmer reception
hermy felix prosper victor iris diane mireille raphael
`.trim().split(/\s+/));
// Messages techniques sans contenu (crédit épuisé, tour interrompu) : hors des conversations et des sujets.
const NOISE = /^(your request was not processed|this turn did not complete|request failed|error:)/i;

const normKey = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const normTitle = (t) => String(t || "").replace(/\s*[·•-]\s*[A-Za-zéû]{3,5}\.? \d{1,2},? \d{1,2}:\d{2}\s*$/u, "").trim();
const firstLine = (t) => (String(t || "").split("\n").map((s) => s.trim()).find((s) => s.replace(/[#>*\-\s]/g, "").length > 3) || "").replace(/^[#>*\-\s]+/, "");
const clip = (s, n) => {
  s = String(s || "");
  if (s.length <= n) return s;
  const cut = s.lastIndexOf(" ", n - 1);
  return s.slice(0, cut > n * 0.6 ? cut : n - 1).replace(/[\s,;:.–-]+$/, "") + "…";
};
// « Salut Christian, voici tes courriels importants. » → « Tes courriels importants »
const cleanLead = (s) => cap(String(s || "")
  .replace(/^(salut|bonjour|bon matin|bonsoir|hello|coucou)\b[^,.!:]*[,.!:]\s*/i, "")
  .replace(/^(voici|voilà|voila)\s+/i, "")
  .replace(/[.:]\s*$/, ""));
const deriveTitle = (text) => clip(cleanLead(firstLine(plain(text))), 64) || "Sans titre";

const fmtDayMonth = new Intl.DateTimeFormat("fr-CA", { day: "numeric", month: "short" });
function shortWhen(item) {
  if (!item) return "";
  if (item.date === iso(new Date())) return item.time || "";
  if (item.date === iso(addDays(new Date(), -1))) return "Hier";
  return fmtDayMonth.format(parseISO(item.date));
}
function spanWhen(g) {
  const a = g.first.date;
  const b = g.last.date;
  if (a === b) return `${cap(fmtShort.format(parseISO(a)))}`;
  return `du ${fmtDayMonth.format(parseISO(a))} au ${fmtDayMonth.format(parseISO(b))}`;
}

function buildGroups(items) {
  const map = new Map();
  for (const it of items) {
    if (NOISE.test(String(it.text || "").trim())) continue;
    const nt = normTitle(it.title);
    const key = `${it.agent}|${nt ? "t:" + normKey(nt) : "s:" + it.session}`;
    let g = map.get(key);
    if (!g) {
      g = { key, agent: it.agent, agentName: it.agentName, initials: it.initials, role: it.role, rawTitle: nt, items: [], sources: new Set(), sessions: new Set() };
      map.set(key, g);
    }
    g.items.push(it);
    if (it.source) g.sources.add(it.source);
    g.sessions.add(it.session);
  }
  for (const g of map.values()) {
    g.items.sort((a, b) => (a.ts < b.ts ? -1 : 1));
    g.first = g.items[0];
    g.last = g.items[g.items.length - 1];
    g.title = g.rawTitle || deriveTitle(g.first.text);
    g.count = g.items.length;
    g.gist = clip(cleanLead(firstLine(plain(g.last.text))), 160);
    g.recurring = g.sessions.size > 1;
    g.hay = normKey(`${g.title} ${g.agentName} ${g.items.map((i) => `${i.text} ${i.date} ${fmtShort.format(parseISO(i.date))}`).join(" ")}`);
  }
  return [...map.values()].sort((a, b) => (a.last.ts < b.last.ts ? 1 : -1));
}

let knowCache = null;
function knowledge() {
  if (knowCache?.feed === state.feed) return knowCache;
  const groups = buildGroups(state.feed);
  knowCache = { feed: state.feed, groups, themes: new Map() };
  return knowCache;
}
// Sujets d’un ensemble de conversations (mis en cache par clé).
function themesFor(cacheKey, groups) {
  const K = knowledge();
  if (!K.themes.has(cacheKey)) K.themes.set(cacheKey, clusterThemes(groups));
  return K.themes.get(cacheKey);
}

function clusterThemes(groups) {
  const display = new Map();
  const toks = groups.map((g) => {
    const set = new Set();
    for (const raw of g.title.split(/[^\p{L}\p{N}]+/u)) {
      const k = normKey(raw).replace(/\s+/g, "");
      if (k.length < 4 || STOP.has(k) || /\d/.test(k)) continue;
      set.add(k);
      if (!display.has(k)) display.set(k, raw.toLowerCase());
    }
    return set;
  });
  const left = new Set(groups.map((_, i) => i));
  const themes = [];
  for (;;) {
    const score = new Map();
    for (const i of left) {
      for (const t of toks[i]) {
        const s = score.get(t) || { n: 0, w: 0 };
        s.n += 1;
        s.w += groups[i].count;
        score.set(t, s);
      }
    }
    let best = null;
    for (const [t, s] of score) {
      if (s.n >= 2 && (!best || s.n > best[1].n || (s.n === best[1].n && s.w > best[1].w))) best = [t, s];
    }
    if (!best) break;
    const members = [...left].filter((i) => toks[i].has(best[0]));
    for (const i of members) left.delete(i);
    themes.push(mkTheme(best[0], cap(display.get(best[0])), members.map((i) => groups[i])));
  }
  // Une conversation qui revient souvent (tâche automatique) mérite son propre sujet.
  for (const i of [...left]) {
    const g = groups[i];
    if (g.recurring || g.count >= 8) {
      left.delete(i);
      themes.push(mkTheme(`g:${g.key}`, clip(g.title, 34), [g]));
    }
  }
  if (left.size && themes.length + left.size <= 7) {
    for (const i of left) themes.push(mkTheme(`g:${groups[i].key}`, clip(groups[i].title, 34), [groups[i]]));
  } else if (left.size) {
    themes.push(mkTheme("_autres", "Autres sujets", [...left].map((i) => groups[i])));
  }
  themes.sort((a, b) => (a.id === "_autres") - (b.id === "_autres") || (a.last < b.last ? 1 : -1));
  return themes;
}
function mkTheme(id, label, groups) {
  groups.sort((a, b) => (a.last.ts < b.last.ts ? 1 : -1));
  return { id, label, groups, count: groups.reduce((s, g) => s + g.count, 0), last: groups[0].last.ts, agents: new Set(groups.map((g) => g.agent)) };
}

/* ------------------------------------------------------------------ rangée « conversation » */

// Le résumé n'apparaît que s'il apprend quelque chose de plus que le titre.
function gistAdds(g) {
  const n = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, " ").trim();
  const t = n(g.title);
  const x = n(g.gist);
  return !!x && !x.startsWith(t.slice(0, Math.min(24, t.length))) && !t.startsWith(x.slice(0, 24));
}

function convRow(g, i = 0) {
  const b = el("button", "conv-row rise");
  b.type = "button";
  b.style.setProperty("--i", i);
  b.dataset.key = g.key;
  b.innerHTML = `${avatarHTML(g.agent, g.initials, "sm")}
    <span class="row-main">
      <span class="row-top"><b class="conv-title">${esc(g.title)}</b><time>${esc(shortWhen(g.last))}</time></span>
      <span class="conv-meta">${esc(g.agentName)} · ${plural(g.count, "message", "messages")}${g.recurring ? ` · ${g.sessions.size} éditions` : ""}</span>
      ${gistAdds(g) ? `<span class="row-text one">${esc(g.gist)}</span>` : ""}
    </span>`;
  b.onclick = () => openConvDetail(g, b);
  return b;
}

function openConvDetail(g, trigger) {
  if (state.view === "journal" && isDesktop() && $("#reader")) {
    selectConv(g);
    return;
  }
  openSheet(g.title, (body) => renderConvDetail(g, body), trigger);
}

function selectConv(g) {
  state.convSel = g.key;
  for (const r of $$("#journal-list .conv-row")) {
    if (r.dataset.key === g.key) r.setAttribute("aria-current", "true");
    else r.removeAttribute("aria-current");
  }
  const reader = $("#reader");
  if (reader) renderConvDetail(g, reader);
}

// Le dernier point d’abord ; tout le fil seulement si on le demande.
function renderConvDetail(g, box, back) {
  const seq = ++detailSeq;
  const src = [...g.sources].map((s) => SOURCE_LABEL[s] || s).join(", ");
  const wrap = el("article", "detail");
  wrap.innerHTML = `
    ${back ? `<button class="link back-link" type="button">${ICON.prev}${esc(back.label)}</button>` : ""}
    <header class="detail-head">${avatarHTML(g.agent, g.initials, "lg")}
      <div><h2 class="detail-title">${esc(g.title)}</h2>
      <div class="detail-meta">${esc(g.agentName)}${src ? ` · ${esc(src)}` : ""} · ${plural(g.count, "message", "messages")} · ${esc(spanWhen(g))}</div></div>
    </header>
    <div class="detail-body">
      <h3 class="detail-kicker">Dernier point · ${esc(shortWhen(g.last))}${g.last.date !== iso(new Date()) && g.last.time ? ` à ${esc(g.last.time)}` : ""}</h3>
      <div class="detail-text md">${md(g.last.text)}</div>
      ${g.count > 1 || g.sessions.size === 1 ? `<button class="btn more-btn" type="button">${g.count > 1 ? `Afficher les ${g.count - 1} messages précédents` : "Afficher l’échange complet"}</button>` : ""}
      <div class="conv-all" hidden></div>
    </div>
    <footer class="detail-foot"></footer>`;
  wrap.querySelector(".detail-foot").append(replyButton(g.last));
  if (back) wrap.querySelector(".back-link").onclick = back.go;
  box.replaceChildren(wrap);
  box.scrollTop = 0;
  const more = wrap.querySelector(".more-btn");
  if (!more) return;
  more.onclick = async () => {
    const all = wrap.querySelector(".conv-all");
    more.disabled = true;
    more.textContent = "Chargement…";
    let done = false;
    if (g.sessions.size === 1 && g.first.session) {
      // En local, la session complète (questions comprises) est disponible.
      try {
        const data = await api(`/api/session?agent=${encodeURIComponent(g.agent)}&session=${encodeURIComponent(g.first.session)}`);
        if (seq === detailSeq && !data.error && (data.messages || []).length > 1) {
          for (const m of data.messages) {
            const mine = m.role === "user";
            const b = el("div", "bubble " + (mine ? "user" : "assistant md"));
            b.innerHTML = `<span class="t">${mine ? "Christian" : esc(data.agent)} · ${esc(sessionTime(m.time, g.last.date))}</span>${mine ? esc(m.text) : md(m.text)}`;
            all.append(b);
          }
          done = true;
        }
      } catch {}
    }
    if (!done) {
      for (const it of g.items.slice(0, -1)) {
        const b = el("div", "bubble assistant md");
        b.innerHTML = `<span class="t">${esc(cap(fmtShort.format(parseISO(it.date))))} · ${esc(it.time || "")}</span>${md(it.text)}`;
        all.append(b);
      }
    }
    if (!all.childElementCount) all.append(el("p", "note", "Rien de plus dans cet échange."));
    all.hidden = false;
    more.remove();
  };
}

/* ------------------------------------------------------------------ journal : vue « par sujet » */

function renderTopics(box, q) {
  const K = knowledge();
  let groups = K.groups;
  if (state.filter !== "all") groups = groups.filter((g) => g.agent === state.filter);
  const nq = normKey(q);
  if (nq) groups = groups.filter((g) => g.hay.includes(nq));
  const themes = nq ? clusterThemes(groups) : themesFor(`journal:${state.filter}`, groups);
  // la conversation ouverte dans le panneau de lecture reste visible dans la liste
  const selTheme = themes.find((t) => t.groups.some((g) => g.key === state.convSel));
  if (selTheme && selTheme.groups.length > 4) state.openThemes.add(selTheme.id);
  const nodes = [];
  let n = 0;
  for (const t of themes) {
    const head = el("div", "day-label topic-label", `${esc(t.label)} <span>${plural(t.groups.length, "conversation", "conversations")}</span>`);
    head.dataset.theme = t.id;
    nodes.push(head);
    const open = state.openThemes.has(t.id) || nq || t.groups.length <= 4;
    const shown = open ? t.groups : t.groups.slice(0, 3);
    for (const g of shown) nodes.push(convRow(g, n++));
    if (shown.length < t.groups.length) {
      const more = el("button", "more-row", `Voir les ${t.groups.length - shown.length} autres conversations`);
      more.type = "button";
      more.onclick = () => {
        state.openThemes.add(t.id);
        renderJournal();
        requestAnimationFrame(() => $(`#journal-list [data-theme="${CSS.escape(t.id)}"]`)?.scrollIntoView({ block: "start" }));
      };
      nodes.push(more);
    }
  }
  if (!groups.length) {
    nodes.push(q ? emptyState(ICON.search, "Aucun résultat", `Rien pour « ${q} ».`) : emptyState(ICON.inbox, "Aucune conversation", "Rien pour ce filtre."));
  }
  box.replaceChildren(...nodes);
  const agent = state.agents.find((a) => a.id === state.filter);
  $("#j-sum").textContent = [
    agent ? agent.name : "Tous les agents",
    plural(themes.filter((t) => t.id !== "_autres").length, "sujet", "sujets"),
    plural(groups.length, "conversation", "conversations"),
  ].join(" · ");
  if (isDesktop()) {
    const current = groups.find((g) => g.key === state.convSel) || groups[0];
    if (current) selectConv(current);
    else $("#reader")?.replaceChildren(emptyState(ICON.inbox, "Rien à lire", ""));
  }
}

/* ------------------------------------------------------------------ vue : Carte (carte mentale)
   Vue d’ensemble : toi au centre → agents → leurs sujets principaux.
   Focus agent : l’agent au centre → tous ses sujets → conversations du sujet choisi.
   SVG pur, zoom (molette, pincement, boutons), déplacement, recherche, clavier. */

const MAP = { view: null, el: null, pointers: new Map(), pan: null };

function viewCarte(param) {
  view("carte", `
    <header class="view-head">
      <div><h1>Carte</h1><p class="summary" id="map-sum">&nbsp;</p></div>
      <div class="map-tools">
        <label class="search">${ICON.search}<span class="sr-only">Chercher dans la carte</span>
          <input id="map-q" type="search" placeholder="Chercher un sujet…" autocomplete="off" value="${esc(state.mapQ)}"></label>
        <div class="seg" role="group" aria-label="Zoom">
          <button type="button" id="map-out" aria-label="Dézoomer" title="Dézoomer">−</button>
          <button type="button" id="map-fit">Recentrer</button>
          <button type="button" id="map-in" aria-label="Zoomer" title="Zoomer">+</button>
        </div>
      </div>
    </header>
    <nav class="crumbs" id="map-crumbs" aria-label="Position dans la carte"></nav>
    <div class="panes carte-panes">
      <section class="pane map-pane" aria-label="Carte mentale">
        <div class="map-wrap" id="map-wrap"><svg id="map" role="group" aria-label="Carte mentale des agents et des sujets"></svg>
          <p class="map-hint">Glisse pour te déplacer · molette ou pincement pour zoomer</p></div>
      </section>
      <section class="pane map-side" id="map-side" aria-label="Détail"></section>
    </div>`);
  state.mapFocus = param || "";
  let t;
  $("#map-q").oninput = (e) => {
    state.mapQ = e.target.value;
    clearTimeout(t);
    t = setTimeout(() => renderMap(false), 180);
  };
  $("#map-q").onkeydown = (e) => {
    if (e.key !== "Enter") return;
    const hit = $("#map .node.hit[data-kind='agent']") || $("#map .node.hit[data-kind='theme']");
    hit?.dispatchEvent(new Event("activate"));
  };
  $("#map-in").onclick = () => zoomMap(0.75);
  $("#map-out").onclick = () => zoomMap(1 / 0.75);
  $("#map-fit").onclick = () => renderMap(true);
  bindMapGestures($("#map-wrap"));
  renderMap(true);
}

function setMapFocus(agentId, themeId = "") {
  state.mapFocus = agentId;
  state.mapTheme = themeId;
  const want = agentId ? `#/carte/${encodeURIComponent(agentId)}` : "#/carte";
  if (location.hash !== want) history.replaceState(null, "", want);
  renderMap(true);
}

function mapAgents() {
  const list = (state.agents.length ? state.agents : ORDER.map((id) => ({ id, name: cap(id), initials: id[0].toUpperCase() }))).slice().sort(byOrder);
  return list;
}

function renderMap(fit = true) {
  const svgEl = $("#map");
  if (!svgEl) return;
  if (!state.feed.length) {
    $("#map-side").replaceChildren(state.feedState === "error" ? emptyState(ICON.inbox, "Journal indisponible", "") : el("div", "", skel(3)));
    return;
  }
  const K = knowledge();
  const agents = mapAgents();
  const groupsOf = (id) => K.groups.filter((g) => g.agent === id);
  const themesOf = (id) => themesFor(`agent:${id}`, groupsOf(id));
  const nq = normKey(state.mapQ);
  const hitGroup = (g) => !nq || g.hay.includes(nq);
  const hitTheme = (t) => !nq || t.groups.some(hitGroup) || normKey(t.label).includes(nq);

  const nodes = [];
  const links = [];
  const focus = agents.find((a) => a.id === state.mapFocus);
  const totalThemes = agents.reduce((s, a) => s + themesOf(a.id).filter((t) => t.id !== "_autres").length, 0);
  $("#map-sum").textContent = `${plural(agents.filter((a) => groupsOf(a.id).length).length, "agent", "agents")} · ${plural(totalThemes, "sujet", "sujets")} · ${plural(K.groups.length, "conversation", "conversations")}`;

  if (!focus) {
    nodes.push({ id: "root", kind: "root", x: 0, y: 0, r: 30, label: "Christian", sub: "tout ce que l’équipe sait" });
    const N = agents.length;
    const max = Math.max(1, ...agents.map((a) => groupsOf(a.id).reduce((s, g) => s + g.count, 0)));
    const compact = !isDesktop();
    const R1 = 220;
    const R2 = 380;
    agents.forEach((a, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / N;
      const msgs = groupsOf(a.id).reduce((s, g) => s + g.count, 0);
      const ths = themesOf(a.id);
      const anyHit = ths.some(hitTheme);
      nodes.push({ id: `a:${a.id}`, kind: "agent", agent: a, x: R1 * Math.cos(ang), y: R1 * Math.sin(ang), r: 22 + 14 * Math.sqrt(msgs / max),
        label: a.name, sub: ths.length ? plural(ths.filter((t) => t.id !== "_autres").length || ths.length, "sujet", "sujets") : "aucun échange", from: [0, 0],
        dim: !msgs || (nq && !anyHit), hit: nq && anyHit, ang });
      links.push(["root", `a:${a.id}`]);
      const top = ths.filter((t) => t.id !== "_autres").slice(0, compact ? 2 : 3);
      const shown = top.length ? top : ths.slice(0, 1);
      const span = Math.min(((2 * Math.PI) / N) * 0.78, 0.95);
      const step = shown.length > 1 ? span / (shown.length - 1) : 0;
      const tmax = Math.max(1, ...shown.map((t) => t.count));
      shown.forEach((t, j) => {
        const a2 = ang + (j - (shown.length - 1) / 2) * step;
        const R = R2 + (j % 2) * 46; // rayons alternés : les étiquettes voisines ne se chevauchent pas
        nodes.push({ id: `t:${a.id}:${t.id}`, kind: "theme", theme: t, agent: a, x: R * Math.cos(a2), y: R * Math.sin(a2),
          r: 6 + 7 * Math.sqrt(t.count / tmax), label: compact ? "" : clip(t.label, 20), count: t.count, ang: a2, from: [R1 * Math.cos(ang), R1 * Math.sin(ang)],
          dim: nq && !hitTheme(t), hit: nq && hitTheme(t), aria: t.label });
        links.push([`a:${a.id}`, `t:${a.id}:${t.id}`]);
      });
      if (ths.length > shown.length) {
        const a3 = ang + ((shown.length + 1) / 2) * step + (step ? 0 : 0.18);
        nodes.push({ id: `m:${a.id}`, kind: "more", agent: a, x: (R2 - 40) * Math.cos(a3), y: (R2 - 40) * Math.sin(a3), r: 0,
          label: `+${ths.length - shown.length}`, ang: a3, from: [R1 * Math.cos(ang), R1 * Math.sin(ang)] });
      }
    });
  } else {
    const ths = themesOf(focus.id);
    const sel = ths.find((t) => t.id === state.mapTheme) || ths[0];
    state.mapTheme = sel?.id || "";
    nodes.push({ id: `a:${focus.id}`, kind: "agent", agent: focus, x: 0, y: 0, r: 40, label: focus.name, sub: focus.role || "", center: true });
    const shown = ths.slice(0, isDesktop() ? 18 : 10);
    const R = shown.length > 10 ? 270 : 230;
    const tmax = Math.max(1, ...shown.map((t) => t.count));
    shown.forEach((t, j) => {
      const ang = -Math.PI / 2 + (j * 2 * Math.PI) / Math.max(1, shown.length);
      const isSel = t.id === state.mapTheme;
      nodes.push({ id: `t:${focus.id}:${t.id}`, kind: "theme", theme: t, agent: focus, x: R * Math.cos(ang), y: R * Math.sin(ang),
        r: 8 + 10 * Math.sqrt(t.count / tmax), label: clip(t.label, 24), count: t.count, ang, from: [0, 0], sel: isSel,
        dim: nq && !hitTheme(t), hit: nq && hitTheme(t) });
      links.push([`a:${focus.id}`, `t:${focus.id}:${t.id}`, isSel]);
      if (isSel) {
        const leaves = t.groups.slice(0, 9);
        const tx = R * Math.cos(ang);
        const ty = R * Math.sin(ang);
        const dir = Math.cos(ang) >= 0 ? 1 : -1;
        leaves.forEach((g, k) => {
          const x = tx + dir * 120;
          const y = ty + (k - (leaves.length - 1) / 2) * 30;
          nodes.push({ id: `g:${g.key}`, kind: "conv", group: g, agent: focus, x, y, r: 4.5,
            label: clip(g.title, 34), ang: dir > 0 ? 0 : Math.PI, from: [tx, ty], dim: nq && !hitGroup(g), hit: nq && hitGroup(g) });
          links.push([`t:${focus.id}:${t.id}`, `g:${g.key}`, true]);
        });
      }
    });
    if (ths.length > shown.length) {
      nodes.push({ id: "m:rest", kind: "more", agent: focus, x: 0, y: R + 70, r: 0, label: `+${ths.length - shown.length} sujets dans le journal`, ang: Math.PI / 2, from: [0, 0] });
    }
  }
  drawMap(svgEl, nodes, links, fit);
  renderCrumbs(focus);
  renderMapSide(focus, focus ? themesOf(focus.id).find((t) => t.id === state.mapTheme) : null, agents, themesOf);
}

function labelPlacement(n) {
  if (n.kind === "root" || n.kind === "agent" || n.ang == null) return { x: 0, y: n.r + 17, anchor: "middle" };
  const c = Math.cos(n.ang);
  const s = Math.sin(n.ang);
  if (c > 0.2) return { x: n.r + 7, y: 4, anchor: "start" };
  if (c < -0.2) return { x: -(n.r + 7), y: 4, anchor: "end" };
  return s > 0 ? { x: 0, y: n.r + 15, anchor: "middle" } : { x: 0, y: -(n.r + 8), anchor: "middle" };
}

function drawMap(svgEl, nodes, links, fit) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const L = links.map(([a, b, hot], i) => {
    const p = byId.get(a);
    const q = byId.get(b);
    if (!p || !q) return "";
    // courbe douce : point de contrôle tiré vers le centre de la carte
    const mx = (p.x + q.x) / 2 * 0.86;
    const my = (p.y + q.y) / 2 * 0.86;
    return `<path class="edge draw${hot ? " hot" : ""}${q.dim ? " dim" : ""}" pathLength="1" style="--i:${i}" d="M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}"/>`;
  }).join("");

  let clipDefs = "";
  const N = nodes.map((n, i) => {
    const lp = labelPlacement(n);
    const dx = n.from ? (n.from[0] - n.x).toFixed(1) : 0;
    const dy = n.from ? (n.from[1] - n.y).toFixed(1) : 0;
    const cls = `node ${n.kind}${n.dim ? " dim" : ""}${n.hit ? " hit" : ""}${n.sel ? " sel" : ""}${n.center ? " center" : ""}`;
    let body = "";
    let aria = n.label;
    if (n.kind === "root") {
      body = `<circle class="disc" r="${n.r}"/><text class="ini" y="6">C</text>`;
      aria = "Christian : vue d’ensemble";
    } else if (n.kind === "agent") {
      const cid = `clip-${i}`;
      clipDefs += `<clipPath id="${cid}"><circle r="${n.r}"/></clipPath>`;
      body = `<circle class="disc" r="${n.r}"/><text class="ini" y="5">${esc(n.agent.initials || n.label[0])}</text>
        <image href="/avatars/${esc(n.agent.id)}.jpg" x="${-n.r}" y="${-n.r}" width="${2 * n.r}" height="${2 * n.r}" clip-path="url(#${cid})" preserveAspectRatio="xMidYMid slice"/>
        <circle class="ring" r="${n.r + 3}"/>`;
      aria = `${n.label}, ${n.sub}${n.center ? " (revenir à la vue d’ensemble)" : ""}`;
    } else if (n.kind === "theme") {
      body = `<circle class="disc" r="${n.r}"/><circle class="ring" r="${n.r + 3}"/>`;
      aria = `Sujet ${n.aria || n.theme.label}, ${plural(n.theme.groups.length, "conversation", "conversations")}`;
    } else if (n.kind === "conv") {
      body = `<circle class="disc" r="${n.r}"/><circle class="ring" r="${n.r + 3}"/>`;
      aria = `Conversation ${n.group.title}`;
    }
    const sub = n.sub && (n.kind === "agent" || n.kind === "root") ? `<text class="sub" x="0" y="${n.r + 31}" text-anchor="middle">${esc(n.sub)}</text>` : "";
    const count = n.kind === "theme" && n.label ? `<tspan class="n"> ${n.count}</tspan>` : "";
    const focusable = n.kind !== "more";
    return `<g class="${cls}" data-id="${esc(n.id)}" data-kind="${n.kind}" transform="translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})"${focusable ? ` tabindex="0" role="button" aria-label="${esc(aria)}"` : ""}>
      <g class="bloom" style="--dx:${dx}px;--dy:${dy}px;--i:${i}">${body}
        <text class="label" x="${lp.x}" y="${lp.y}" text-anchor="${lp.anchor}">${esc(n.label)}${count}</text>${sub}</g></g>`;
  }).join("");

  svgEl.innerHTML = `<defs>${clipDefs}</defs><g class="edges">${L}</g><g class="nodes">${N}</g>`;
  MAP.nodes = byId;

  for (const g of $$(".node", svgEl)) {
    const n = byId.get(g.dataset.id);
    const act = () => mapActivate(n, g);
    g.addEventListener("click", (e) => {
      if (MAP.moved) return; // fin d’un glisser : pas un clic
      e.stopPropagation();
      act();
    });
    g.addEventListener("activate", act);
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        act();
      }
    });
  }
  if (fit || !MAP.view) fitMap(nodes);
  else applyView();
}

function mapActivate(n, g) {
  if (!n) return;
  if (n.kind === "root") setMapFocus("");
  else if (n.kind === "agent") setMapFocus(n.center ? "" : n.agent.id);
  else if (n.kind === "theme") {
    if (state.mapFocus !== n.agent.id) setMapFocus(n.agent.id, n.theme.id);
    else {
      state.mapTheme = n.theme.id;
      renderMap(true); // recadre : la nouvelle branche reste visible
      if (!isDesktop()) openThemeSheet(n.agent, n.theme, g);
    }
  } else if (n.kind === "conv") openConvDetail(n.group, g);
  else if (n.kind === "more") setMapFocus(n.agent.id);
}

function renderCrumbs(focus) {
  const box = $("#map-crumbs");
  if (!box) return;
  const parts = [`<button type="button" data-crumb="">Vue d’ensemble</button>`];
  if (focus) parts.push(`<span aria-hidden="true">›</span><button type="button" data-crumb="${esc(focus.id)}"${state.mapTheme ? "" : ' aria-current="true"'}>${esc(focus.name)}</button>`);
  if (focus && state.mapTheme) {
    const t = themesFor(`agent:${focus.id}`, knowledge().groups.filter((g) => g.agent === focus.id)).find((x) => x.id === state.mapTheme);
    if (t) parts.push(`<span aria-hidden="true">›</span><span aria-current="true">${esc(t.label)}</span>`);
  }
  box.innerHTML = parts.join("");
  for (const b of $$("[data-crumb]", box)) b.onclick = () => setMapFocus(b.dataset.crumb);
}

function themePanel(agent, t) {
  const frag = el("div", "map-panel");
  frag.append(el("header", "panel-head", `${avatarHTML(agent.id, agent.initials, "sm")}<div><h2>${esc(t.label)}</h2>
    <p>${esc(agent.name)} · ${plural(t.groups.length, "conversation", "conversations")} · ${plural(t.count, "message", "messages")}</p></div>`));
  const list = el("div", "list");
  t.groups.forEach((g, i) => list.append(convRow(g, i)));
  frag.append(list);
  return frag;
}

function openThemeSheet(agent, t, trigger) {
  openSheet(`Sujet ${t.label}`, (body) => {
    const p = themePanel(agent, t);
    // dans la feuille, ouvrir une conversation remplace la liste (avec retour)
    for (const row of $$(".conv-row", p)) {
      const g = knowledge().groups.find((x) => x.key === row.dataset.key);
      row.onclick = () => renderConvDetail(g, body, { label: t.label, go: () => openThemeSheet(agent, t, trigger) });
    }
    body.replaceChildren(p);
  }, trigger);
}

function renderMapSide(focus, theme, agents, themesOf) {
  const side = $("#map-side");
  if (!side) return;
  if (focus && theme) {
    side.replaceChildren(themePanel(focus, theme));
    return;
  }
  // vue d’ensemble : les sujets les plus récents, tous agents confondus
  const recent = agents.flatMap((a) => themesOf(a.id).filter((t) => t.id !== "_autres").map((t) => ({ a, t })))
    .sort((x, y) => (x.t.last < y.t.last ? 1 : -1)).slice(0, 12);
  const frag = el("div", "map-panel");
  frag.append(el("header", "panel-head", `<div><h2>Sujets récents</h2><p>Touche un sujet pour l’ouvrir sur la carte</p></div>`));
  const list = el("div", "list");
  recent.forEach(({ a, t }, i) => {
    const b = el("button", "conv-row rise");
    b.type = "button";
    b.style.setProperty("--i", i);
    b.innerHTML = `${avatarHTML(a.id, a.initials, "sm")}<span class="row-main">
      <span class="row-top"><b class="conv-title">${esc(t.label)}</b><time>${esc(shortWhen(t.groups[0].last))}</time></span>
      <span class="conv-meta">${esc(a.name)} · ${plural(t.groups.length, "conversation", "conversations")}</span></span>`;
    b.onclick = () => setMapFocus(a.id, t.id);
    list.append(b);
  });
  frag.append(list);
  side.replaceChildren(frag);
}

/* --- cadrage, zoom, déplacement */

function fitMap(nodes) {
  const wrap = $("#map-wrap");
  if (!wrap) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const n of nodes) {
    const lw = n.kind === "theme" || n.kind === "conv" ? (n.label.length + 4) * 6.6 : 60;
    const lp = labelPlacement(n);
    const ext = lp.anchor === "start" ? [n.x - n.r, n.x + n.r + lw] : lp.anchor === "end" ? [n.x - n.r - lw, n.x + n.r] : [n.x - Math.max(n.r, lw / 2), n.x + Math.max(n.r, lw / 2)];
    x0 = Math.min(x0, ext[0]);
    x1 = Math.max(x1, ext[1]);
    y0 = Math.min(y0, n.y - n.r - 22);
    y1 = Math.max(y1, n.y + n.r + 40);
  }
  const pad = 24;
  let w = x1 - x0 + 2 * pad;
  let h = y1 - y0 + 2 * pad;
  const cw = wrap.clientWidth || 1;
  const ch = wrap.clientHeight || 1;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  if (w / h > cw / ch) h = (w * ch) / cw;
  else w = (h * cw) / ch;
  MAP.view = { x: cx - w / 2, y: cy - h / 2, w, h };
  applyView();
}

function applyView() {
  const v = MAP.view;
  const svgEl = $("#map");
  if (!v || !svgEl) return;
  svgEl.setAttribute("viewBox", `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`);
}

function zoomMap(f, px = 0.5, py = 0.5) {
  const v = MAP.view;
  if (!v) return;
  const nw = Math.min(Math.max(v.w * f, 200), 6000);
  const k = nw / v.w;
  v.x += v.w * px * (1 - k);
  v.y += v.h * py * (1 - k);
  v.w = nw;
  v.h *= k;
  applyView();
}

function bindMapGestures(wrap) {
  wrap.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = wrap.getBoundingClientRect();
    zoomMap(Math.exp(e.deltaY * 0.0015), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  }, { passive: false });
  wrap.addEventListener("pointerdown", (e) => {
    MAP.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    MAP.moved = false;
    MAP.start = { x: e.clientX, y: e.clientY };
    if (MAP.pointers.size === 2) {
      const [a, b] = [...MAP.pointers.values()];
      MAP.pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });
  wrap.addEventListener("pointermove", (e) => {
    const prev = MAP.pointers.get(e.pointerId);
    if (!prev || !MAP.view) return;
    const r = wrap.getBoundingClientRect();
    if (MAP.pointers.size === 1) {
      if (!MAP.moved && Math.hypot(e.clientX - MAP.start.x, e.clientY - MAP.start.y) < 5) return;
      if (!MAP.moved) wrap.setPointerCapture(e.pointerId);
      MAP.moved = true;
      MAP.view.x -= (e.clientX - prev.x) * (MAP.view.w / r.width);
      MAP.view.y -= (e.clientY - prev.y) * (MAP.view.h / r.height);
      applyView();
    } else if (MAP.pointers.size === 2 && MAP.pinch) {
      MAP.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const [a, b] = [...MAP.pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomMap(MAP.pinch / d, ((a.x + b.x) / 2 - r.left) / r.width, ((a.y + b.y) / 2 - r.top) / r.height);
      MAP.pinch = d;
      MAP.moved = true;
      return;
    }
    MAP.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  const end = (e) => {
    MAP.pointers.delete(e.pointerId);
    if (MAP.pointers.size < 2) MAP.pinch = null;
    setTimeout(() => (MAP.moved = false), 0);
  };
  wrap.addEventListener("pointerup", end);
  wrap.addEventListener("pointercancel", end);
  new ResizeObserver(() => {
    if (!MAP.view) return;
    // garde le centre et l’échelle, adapte seulement le ratio
    const cw = wrap.clientWidth || 1;
    const ch = wrap.clientHeight || 1;
    const cx = MAP.view.x + MAP.view.w / 2;
    const cy = MAP.view.y + MAP.view.h / 2;
    MAP.view.h = (MAP.view.w * ch) / cw;
    MAP.view.x = cx - MAP.view.w / 2;
    MAP.view.y = cy - MAP.view.h / 2;
    applyView();
  }).observe(wrap);
}

/* ------------------------------------------------------------------ calendriers : liste, affichage, noms, doublons
   Hermy lit tous les calendriers de l’app Calendrier du Mac (EventKit). Ici, on choisit ce qu’on voit,
   comment chaque calendrier s’appelle et s’il est pro, perso ou férié ; les doublons sont fusionnés. */

const saveJSON = (key, value) => store(key, JSON.stringify(value));
const loadJSON = (key, fallback) => {
  try {
    return JSON.parse(stored(key, "")) ?? fallback;
  } catch {
    return fallback;
  }
};
const FAMILY_LABEL = { pro: "Pro", perso: "Perso", holiday: "Fériés" };

function calLabel(name) {
  return state.calAlias[name] || name;
}

// Ancien réglage « Jours fériés » masqué : on le convertit une fois en calendriers masqués.
function migrateHolidays(events) {
  if (state.calMigrated) return;
  state.calMigrated = true;
  if (stored("hermy.calHidden", null) !== null || !state.hideHolidays) return;
  for (const e of events) if (e.family === "holiday") state.calHidden.add(e.calendar);
  saveJSON("hermy.calHidden", [...state.calHidden]);
  pushPrefs();
}

function prepEvents(events = []) {
  migrateHolidays(events);
  const out = [];
  const seen = new Map();
  for (const e0 of events) {
    if (state.calHidden.has(e0.calendar)) continue;
    const e = { ...e0, family: state.calFamily[e0.calendar] || e0.family, calendarLabel: calLabel(e0.calendar) };
    if (state.calMerge) {
      const k = `${e.date}|${e.allDay ? "jour" : e.start}|${normKey(e.title)}`;
      const prev = seen.get(k);
      if (prev) {
        prev.merged = (prev.merged || 0) + 1;
        continue;
      }
      seen.set(k, e);
    }
    out.push(e);
  }
  return out;
}

/* --- réglages partagés : enregistrés sur le serveur, mis en cache localement (hors ligne) */
const currentPrefs = () => ({
  calHidden: [...state.calHidden],
  calAlias: state.calAlias,
  calFamily: state.calFamily,
  calMerge: state.calMerge,
  voices: state.voices,
  engines: state.engines,
  lockMinutes: state.lockMinutes,
});
const hasLocalPrefs = () =>
  state.calHidden.size > 0 || Object.keys(state.calAlias).length > 0 || Object.keys(state.calFamily).length > 0 || !state.calMerge ||
  Object.keys(state.voices).length > 0 || Object.keys(state.engines).length > 0;

function applyPrefs(p) {
  if (!p || typeof p !== "object") return false;
  const before = JSON.stringify(currentPrefs());
  if (Array.isArray(p.calHidden)) state.calHidden = new Set(p.calHidden);
  if (p.calAlias && typeof p.calAlias === "object") state.calAlias = { ...p.calAlias };
  if (p.calFamily && typeof p.calFamily === "object") state.calFamily = { ...p.calFamily };
  if (typeof p.calMerge === "boolean") state.calMerge = p.calMerge;
  if (p.voices && typeof p.voices === "object" && !Array.isArray(p.voices)) state.voices = { ...p.voices };
  if (p.engines && typeof p.engines === "object" && !Array.isArray(p.engines)) state.engines = { ...p.engines };
  if ([1, 5, 15, 60, 480].includes(Number(p.lockMinutes))) {
    state.lockMinutes = Number(p.lockMinutes);
    SEC.lockMinutes = state.lockMinutes;
  }
  saveJSON("hermy.voices", state.voices);
  saveJSON("hermy.engines", state.engines);
  saveJSON("hermy.calHidden", [...state.calHidden]);
  saveJSON("hermy.calAlias", state.calAlias);
  saveJSON("hermy.calFamily", state.calFamily);
  store("hermy.calMerge", state.calMerge ? "1" : "0");
  return JSON.stringify(currentPrefs()) !== before;
}

async function loadPrefs() {
  try {
    const d = await api("/api/prefs");
    if (d.updated) return applyPrefs(d.prefs);
    if (hasLocalPrefs()) pushPrefs(); // premier appareil : il publie ses réglages
  } catch {}
  return false;
}

let prefsTimer;
function pushPrefs() {
  clearTimeout(prefsTimer);
  prefsTimer = setTimeout(() => {
    fetch("/api/prefs", {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ prefs: currentPrefs() }),
    }).catch(() => {});
  }, 400);
}

function rerenderCalendars() {
  pushPrefs();
  if (state.view === "agenda" && $("#month-grid")) loadMonth();
  else if (state.view === "today" && $("#timeline")) loadDay(iso(state.day));
}

async function openCalendars(trigger) {
  openSheet("Calendriers", (body) => {
    body.innerHTML = `
      <div class="settings">
        <h2>Calendriers</h2>
        <p>Hermy lit tous les calendriers de l’app Calendrier du Mac. Choisis ceux que tu veux voir, renomme-les et indique leur type.</p>
        <div class="cal-list" id="cal-list">${skel(3)}</div>
        <label class="switch"><input type="checkbox" id="cal-merge"${state.calMerge ? " checked" : ""}>Fusionner les doublons (même événement dans plusieurs calendriers)</label>
        <section class="help">
          <h3>Ajouter un calendrier</h3>
          <p>Sur le Mac : <b>Réglages Système › Comptes Internet</b>, ajoute le compte (Google, Microsoft Exchange ou Outlook, iCloud) et coche <b>Calendriers</b>. Il apparaît ici à la synchronisation suivante, sans rien d’autre à faire.</p>
          <p class="note-inline">Seuls les calendriers qui ont des événements entre le mois dernier et les trois prochains mois sont listés.</p>
        </section>
      </div>`;
    $("#cal-merge", body).onchange = (e) => {
      state.calMerge = e.target.checked;
      store("hermy.calMerge", state.calMerge ? "1" : "0");
      rerenderCalendars();
    };
  }, trigger);

  let data;
  try {
    data = await getAgenda(iso(addDays(new Date(), -31)), 120);
  } catch {
    data = { events: [], error: "indisponible" };
  }
  const box = $("#cal-list");
  if (!box) return;
  const cals = new Map();
  for (const e of data.events || []) {
    const c = cals.get(e.calendar) || { name: e.calendar, family: e.family, n: 0 };
    c.n += 1;
    cals.set(e.calendar, c);
  }
  if (!cals.size) {
    box.replaceChildren(emptyState(ICON.calendar, data.error ? "Calendrier indisponible" : "Aucun calendrier", data.error ? "Réessaie dans un instant." : ""));
    return;
  }
  const order = { pro: 0, perso: 1, holiday: 2 };
  const list = [...cals.values()].sort((a, b) =>
    order[state.calFamily[a.name] || a.family] - order[state.calFamily[b.name] || b.family] || b.n - a.n);
  box.replaceChildren(...list.map((c) => {
    const fam = state.calFamily[c.name] || c.family;
    const row = el("div", "cal-row");
    row.dataset.family = fam;
    row.innerHTML = `
      <label class="switch" title="Afficher ou masquer"><input type="checkbox"${state.calHidden.has(c.name) ? "" : " checked"} aria-label="Afficher ${esc(calLabel(c.name))}"></label>
      <div class="cal-main">
        <input class="cal-name" value="${esc(calLabel(c.name))}" aria-label="Nom affiché pour ${esc(c.name)}" spellcheck="false">
        <div class="cal-sub">${state.calAlias[c.name] ? `${esc(c.name)} · ` : ""}${plural(c.n, "événement", "événements")}</div>
      </div>
      <select class="cal-fam" aria-label="Type de ${esc(calLabel(c.name))}">
        ${Object.entries(FAMILY_LABEL).map(([v, l]) => `<option value="${v}"${v === fam ? " selected" : ""}>${l}</option>`).join("")}
      </select>`;
    $("input[type=checkbox]", row).onchange = (e) => {
      if (e.target.checked) state.calHidden.delete(c.name);
      else state.calHidden.add(c.name);
      saveJSON("hermy.calHidden", [...state.calHidden]);
      rerenderCalendars();
    };
    const name = $(".cal-name", row);
    const commit = () => {
      const v = name.value.trim();
      if (!v || v === c.name) delete state.calAlias[c.name];
      else state.calAlias[c.name] = v;
      name.value = calLabel(c.name);
      saveJSON("hermy.calAlias", state.calAlias);
      $(".cal-sub", row).textContent = `${state.calAlias[c.name] ? `${c.name} · ` : ""}${plural(c.n, "événement", "événements")}`;
      rerenderCalendars();
    };
    name.onchange = commit;
    name.onkeydown = (e) => {
      if (e.key === "Enter") name.blur();
      if (e.key === "Escape") {
        name.value = calLabel(c.name);
        name.blur();
        e.stopPropagation();
      }
    };
    $(".cal-fam", row).onchange = (e) => {
      if (e.target.value === c.family) delete state.calFamily[c.name];
      else state.calFamily[c.name] = e.target.value;
      row.dataset.family = e.target.value;
      saveJSON("hermy.calFamily", state.calFamily);
      rerenderCalendars();
    };
    return row;
  }));
}

/* ------------------------------------------------------------------ application installable (bureau et mobile) */

const PWA = { prompt: null };
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

function installHint() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const safariMac = /Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua);
  if (ios) return "Dans Safari : bouton <b>Partager</b> › <b>Sur l’écran d’accueil</b>.";
  if (safariMac) return "Dans Safari : menu <b>Fichier</b> › <b>Ajouter au Dock</b>.";
  return "Dans Chrome ou Edge : icône <b>Installer</b> au bout de la barre d’adresse, ou menu › <b>Installer Hermy</b>.";
}

function updateInstallUI() {
  for (const b of $$('[data-action="install"]')) b.hidden = isStandalone() || !PWA.prompt;
  const box = $("#install-box");
  if (box) box.innerHTML = installBoxHTML();
  $("#install-now")?.addEventListener("click", installApp);
}

function installBoxHTML() {
  if (isStandalone()) return "<p>Hermy tourne comme une application installée.</p>";
  if (PWA.prompt) return `<p>Une fenêtre à elle, une icône dans le Dock ou sur l’écran d’accueil, et l’ouverture hors connexion.</p><button class="btn primary block" id="install-now" type="button">Installer Hermy</button>`;
  return `<p>Pour l’avoir comme une vraie application (icône, fenêtre à elle) : ${installHint()}</p>`;
}

async function installApp() {
  if (!PWA.prompt) {
    openSettings();
    return;
  }
  PWA.prompt.prompt();
  try {
    await PWA.prompt.userChoice;
  } catch {}
  PWA.prompt = null;
  updateInstallUI();
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  PWA.prompt = e;
  updateInstallUI();
});
window.addEventListener("appinstalled", () => {
  PWA.prompt = null;
  updateInstallUI();
});

// App installée déjà ouverte : un raccourci (Dock, écran d’accueil) navigue dans la fenêtre existante.
if ("launchQueue" in window) {
  window.launchQueue.setConsumer((params) => {
    if (!params.targetURL) return;
    const hash = new URL(params.targetURL).hash;
    if (hash && hash !== location.hash) location.hash = hash;
  });
}

/* ------------------------------------------------------------------ écran d’accès */

async function authGate(message = "") {
  if ($("#gate")) {
    if (message) $("#gate-msg").textContent = message;
    return;
  }
  const st = await authState();
  if (st.authenticated) return;
  const hasPasskey = (st.passkeys || 0) > 0;
  const mode = hasPasskey && st.access === "locked" ? "locked" : hasPasskey && st.access === "enroll" ? "enroll" : "open";
  const siteKey = st.captchaSiteKey || "";
  const tokenForm = `
      <label class="sr-only" for="gate-input">Lien ou jeton d’accès</label>
      <input id="gate-input" type="password" autocomplete="off" spellcheck="false" placeholder="Lien d’accès ou jeton" />
      ${siteKey ? '<div id="captcha-slot"></div>' : ""}
      <button type="submit" class="btn ${hasPasskey ? "" : "primary "}block" id="gate-submit">Entrer</button>`;
  const head = {
    locked: ["Hermy est verrouillé", "Déverrouille avec Touch ID ou Face ID."],
    enroll: ["Ajoute cet appareil", "Ton lien d’accès est reconnu. Crée maintenant la passkey de cet appareil : c’est elle qui ouvrira Hermy désormais."],
    open: ["Accès privé", hasPasskey ? "Entre avec ta passkey (Touch ID ou Face ID)." : "Colle le lien d’accès reçu. Il sera mémorisé sur cet appareil."],
  }[mode];
  const gate = el("div");
  gate.id = "gate";
  gate.innerHTML = `
    <form id="gate-form">
      <div class="brand"><span class="mark" aria-hidden="true"></span>Hermy</div>
      ${mode === "locked" ? `<div class="gate-lock" aria-hidden="true">${ICON.lock}</div>` : ""}
      <h2>${head[0]}</h2>
      <p>${head[1]}</p>
      ${mode === "enroll"
        ? `<button type="button" class="btn primary block" id="gate-register">Créer la passkey de cet appareil</button>
           <button type="button" class="btn ghost block" id="gate-passkey">J’ai déjà une passkey (trousseau)</button>`
        : hasPasskey
        ? `<button type="button" class="btn primary block" id="gate-passkey">${mode === "locked" ? "Déverrouiller" : "Se connecter avec la passkey"}</button>
           <details class="gate-alt"${mode === "open" ? "" : ""}><summary>Nouvel appareil ? Utiliser le lien d’accès</summary>${tokenForm}</details>`
        : tokenForm}
      <div class="msg-line" id="gate-msg" role="status">${esc(message)}</div>
    </form>`;
  document.body.appendChild(gate);
  for (const n of backgroundNodes()) if (n) n.inert = true;

  let captchaWidget = null;
  if (siteKey && $("#captcha-slot")) {
    loadRecaptcha(siteKey).then(() => {
      const slot = $("#captcha-slot");
      const dark = document.documentElement.dataset.theme === "dark" || (state.theme === "system" && mq.dark.matches);
      if (slot && window.grecaptcha?.render) captchaWidget = grecaptcha.render(slot, { sitekey: siteKey, theme: dark ? "dark" : "light" });
    });
  }
  const busy = (btn, on, label) => {
    btn.disabled = on;
    btn.textContent = on ? "Vérification…" : label;
  };
  const pk = $("#gate-passkey");
  if (pk) {
    const label = pk.textContent;
    pk.onclick = async () => {
      busy(pk, true, label);
      try {
        if (!window.PublicKeyCredential) throw new Error("Ce navigateur ne gère pas les passkeys.");
        await passkeyLogin();
        location.reload();
      } catch (err) {
        $("#gate-msg").textContent = passkeyError(err);
        busy(pk, false, label);
      }
    };
    if (mode !== "enroll") pk.focus();
  }
  const reg = $("#gate-register");
  if (reg) {
    reg.focus();
    reg.onclick = async () => {
      busy(reg, true, "Créer la passkey de cet appareil");
      try {
        if (!window.PublicKeyCredential) throw new Error("Ce navigateur ne gère pas les passkeys.");
        await passkeyRegister();
        location.reload();
      } catch (err) {
        $("#gate-msg").textContent = passkeyError(err);
        busy(reg, false, "Créer la passkey de cet appareil");
      }
    };
  }
  const input = $("#gate-input");
  if (!hasPasskey) input?.focus();
  $("#gate-form").onsubmit = async (e) => {
    e.preventDefault();
    if (!input) return;
    let value = (input.value || "").trim();
    const match = value.match(/[?&]token=([^&\s]+)/);
    if (match) value = decodeURIComponent(match[1]);
    if (!value) return;
    const btn = $("#gate-submit");
    busy(btn, true, "Entrer");
    try {
      const captcha = captchaWidget !== null && window.grecaptcha ? grecaptcha.getResponse(captchaWidget) : "";
      const res = await fetch("/auth/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: value, captcha }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Jeton refusé.");
      if (!data.enroll) setToken(value); // sans passkey : le jeton reste l’accès de cet appareil
      location.reload();
    } catch (err) {
      $("#gate-msg").textContent = String(err.message || err);
      busy(btn, false, "Entrer");
    }
  };
}

// Verrouillage : après l’inactivité choisie, et au retour sur l’app, le serveur décide.
const SEC = { passkeys: 0, lockMinutes: 15, checking: false };
async function lockCheck() {
  if (!state.health?.hosted || !SEC.passkeys || $("#gate") || SEC.checking) return;
  SEC.checking = true;
  try {
    const st = await authState();
    SEC.lockMinutes = st.lockMinutes || SEC.lockMinutes;
    if (!st.authenticated) authGate();
  } finally {
    SEC.checking = false;
  }
}
async function initSecurity() {
  if (!state.health?.hosted) return;
  const st = await authState();
  SEC.passkeys = st.passkeys || 0;
  SEC.lockMinutes = st.lockMinutes || 15;
  if (st.passkeys && getToken()) clearToken(); // jeton inutile une fois la passkey en place
}
for (const ev of ["pointerdown", "keydown", "touchstart", "wheel"]) {
  addEventListener(ev, () => {
    const now = Date.now();
    // Revenu après un long moment sans rien toucher : on vérifie avant de laisser faire.
    if (now - ACT.last > SEC.lockMinutes * 60000) lockCheck();
    ACT.last = now;
    if (state.health?.hosted && SEC.passkeys && now - ACT.ping > 45000 && !$("#gate")) {
      ACT.ping = now;
      fetch("/auth/ping", { headers: authHeaders() }).then((r) => r.json()).then((d) => { if (d.access && d.access !== "full") authGate(); }).catch(() => {});
    }
  }, { capture: true, passive: true });
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") lockCheck(); });
// Sans geste depuis une minute : on demande au serveur, seul juge du verrouillage (réglage d’un autre appareil compris).
setInterval(() => {
  if (document.visibilityState === "visible" && Date.now() - ACT.last > 50000) lockCheck();
}, 20000);
const showGate = authGate;

/* ------------------------------------------------------------------ thème */

const THEME_LABEL = { system: "automatique", light: "clair", dark: "sombre" };
const THEME_ICON = { system: ICON.auto, light: ICON.sun, dark: ICON.moon };

function applyTheme(pref, animate = true) {
  const set = () => {
    state.theme = pref;
    document.documentElement.dataset.theme = pref;
    store("hermy.theme", pref);
    const dark = pref === "dark" || (pref === "system" && mq.dark.matches);
    for (const m of $$('meta[name="theme-color"]')) m.content = dark ? "#1c1917" : "#f5f5f4";
    for (const b of $$('[data-action="theme"]')) {
      b.innerHTML = THEME_ICON[pref];
      b.setAttribute("aria-label", `Thème ${THEME_LABEL[pref]} (changer)`);
      b.title = `Thème ${THEME_LABEL[pref]}`;
    }
    for (const b of $$("[data-theme-choice]")) b.setAttribute("aria-pressed", String(b.dataset.themeChoice === pref));
  };
  if (animate && document.startViewTransition && !mq.reduce.matches) {
    document.documentElement.classList.add("vt-theme");
    const t = document.startViewTransition(set);
    t.ready.catch(() => {});
    t.finished.catch(() => {}).finally(() => document.documentElement.classList.remove("vt-theme"));
  } else {
    set();
  }
}
const nextTheme = () => ({ system: "light", light: "dark", dark: "system" }[state.theme] || "system");
mq.dark.addEventListener("change", () => state.theme === "system" && applyTheme("system", false));

/* ------------------------------------------------------------------ fraîcheur des données */

function tick() {
  const h = state.health;
  if (!h) return;
  let text;
  let live = false;
  if (!h.hosted) {
    text = "En direct";
    live = true;
  } else if (h.age_s == null) {
    text = "Jamais synchronisé";
  } else {
    const age = syncAge();
    text = age < 180 ? "À jour"
      : age < 3600 ? `Il y a ${Math.round(age / 60)} min`
      : age < 86400 ? `Il y a ${Math.round(age / 3600)} h`
      : `Il y a ${Math.round(age / 86400)} j`;
    live = age < 600;
  }
  for (const n of $$(".sync")) {
    n.textContent = text;
    n.dataset.ver = APP_VERSION;
    n.classList.toggle("live", live);
    n.title = h.hosted ? "Dernier instantané reçu du Mac" : "Données lues en direct sur le Mac";
  }
}

async function refreshHealth() {
  try {
    state.health = await api("/api/health");
    state.healthAt = Date.now();
    tick();
  } catch {}
}

/* ------------------------------------------------------------------ réglages : voix des agents */

const VOICE_PROVIDER = { google: "Google", azure: "Azure" };
const VOICE_LINE = {
  hermy: "Je t’écoute et je confie chaque demande au bon agent.",
  finances: "Je garde un œil sur ton budget et tes comptes.",
  pro: "Je m’occupe de ta vie professionnelle.",
  sante: "On fait le point sur ta séance du jour ?",
  voiture: "Ta voiture est entre de bonnes mains.",
  immigration: "Je suis tes démarches d’immigration de près.",
  detente: "Envie d’un film ou d’une sortie ce soir ?",
  maison: "Je m’occupe de la maison et de l’entretien.",
  relations: "Je t’aide à garder le lien avec tes proches.",
};
const voiceSample = (a) => `Bonjour, c’est ${a.name}. ${VOICE_LINE[a.id] || "Voici ma voix quand je te réponds."}`;
// « fr-CA-Chirp3-HD-Charon » → « Charon » ; « fr-FR-HenriNeural » → « Henri · France »
function voiceShort(name) {
  if (!name) return "voix par défaut";
  const n = String(name).replace(/^[a-z]{2,3}-[A-Z]{2,4}-/, "").replace(/^Chirp3-HD-/, "").replace(/:.*$/, "").replace(/(Multilingual)?Neural$/, "");
  return /^fr-FR/.test(name) ? `${n} · France` : n;
}

function openVoices(trigger) {
  openSheet("Voix des agents", (body) => {
    body.innerHTML = `
      <div class="settings">
        <h2>Voix des agents</h2>
        <p id="vx-intro">Recherche des voix…</p>
        <div class="vx-list" id="vx-list">${skel(4)}</div>
        <button class="btn ghost block" id="vx-reset" type="button" hidden>Revenir aux voix automatiques</button>
      </div>`;
    renderVoices(body);
  }, trigger);
}

async function renderVoices(body) {
  if (VOICE.server === null) await voiceCaps();
  const cat = VOICE.tts ? await voiceCatalog(true) : { ready: false, voices: [] };
  const list = $("#vx-list", body);
  if (!list) return;
  const natural = !!(cat.ready && cat.voices.length);
  const intro = $("#vx-intro", body);
  const reset = $("#vx-reset", body);
  const agents = voiceAgentIds().map((id) => chatMeta(id));
  let options, current, saveChoice, autoName;
  if (natural) {
    const auto = autoVoices(cat);
    intro.innerHTML = `Voix naturelles ${esc(VOICE_PROVIDER[cat.provider] || "")}, valables sur tous tes appareils. Chaque agent a d’office une voix bien à lui ; change-la ici, et touche lecture pour l’écouter.`;
    autoName = (id) => voiceShort(auto[id]);
    current = (id) => (cat.voices.some((v) => v.name === state.voices[id]) ? state.voices[id] : "");
    options = (id) =>
      `<option value="">Automatique · ${esc(autoName(id))}</option>` +
      [["femme", "Voix de femme"], ["homme", "Voix d’homme"]]
        .map(([g, label]) => {
          const vs = cat.voices.filter((v) => v.gender === g);
          return vs.length ? `<optgroup label="${label}">${vs.map((v) => `<option value="${esc(v.name)}"${v.name === current(id) ? " selected" : ""}>${esc(voiceShort(v.name))}</option>`).join("")}</optgroup>` : "";
        })
        .join("");
    saveChoice = (id, value) => {
      if (value) state.voices[id] = value;
      else delete state.voices[id];
      saveJSON("hermy.voices", state.voices);
      pushPrefs();
    };
    reset.hidden = !Object.keys(state.voices).length;
    reset.onclick = () => {
      state.voices = {};
      saveJSON("hermy.voices", state.voices);
      pushPrefs();
      renderVoices(body);
    };
  } else {
    const dv = deviceFrVoices();
    if (!dv.length && "speechSynthesis" in window && !renderVoices.waiting) {
      renderVoices.waiting = true; // les voix de l’appareil arrivent parfois après coup
      speechSynthesis.addEventListener("voiceschanged", () => { renderVoices.waiting = false; if ($("#vx-list")) renderVoices(body); }, { once: true });
    }
    const best = pickVoice();
    intro.innerHTML = cat.error
      ? `${esc(cat.error)} En attendant : voix de cet appareil.`
      : `Voix de cet appareil (ce réglage reste sur cet appareil). Pour des voix naturelles et humaines sur tous tes appareils, lance une fois sur le Mac : <b>~/hermy/cle-voix.sh google</b>.`;
    autoName = () => (best ? best.name : "voix du système");
    current = (id) => (dv.some((v) => v.name === state.deviceVoices[id]) ? state.deviceVoices[id] : "");
    options = (id) =>
      `<option value="">Automatique · ${esc(autoName(id))}</option>` +
      dv.map((v) => `<option value="${esc(v.name)}"${v.name === current(id) ? " selected" : ""}>${esc(v.name)}${/^fr[-_]CA/i.test(v.lang) ? "" : ` · ${esc(v.lang)}`}</option>`).join("");
    saveChoice = (id, value) => {
      if (value) state.deviceVoices[id] = value;
      else delete state.deviceVoices[id];
      saveJSON("hermy.deviceVoices", state.deviceVoices);
    };
    reset.hidden = !Object.keys(state.deviceVoices).length;
    reset.onclick = () => {
      state.deviceVoices = {};
      saveJSON("hermy.deviceVoices", state.deviceVoices);
      renderVoices(body);
    };
  }
  list.replaceChildren(
    ...agents.map((a) => {
      const row = el("div", "vx-row");
      row.innerHTML = `
        ${avatarHTML(a.id, a.initials, "sm")}
        <div class="vx-main"><b>${esc(a.name)}</b><span>${esc(a.role || "")}</span></div>
        <select class="vx-sel" aria-label="Voix de ${esc(a.name)}">${options(a.id)}</select>
        <button class="vx-play" type="button" aria-label="Écouter ${esc(a.name)}" title="Écouter">${ICON.play}</button>`;
      const sel = $(".vx-sel", row);
      const btn = $(".vx-play", row);
      const play = async () => {
        unlockAudio();
        if (row.classList.contains("playing")) {
          stopSpeech();
          return;
        }
        for (const r of $$(".vx-row.playing", list)) {
          r.classList.remove("playing");
          $(".vx-play", r).innerHTML = ICON.play;
        }
        row.classList.add("playing");
        btn.innerHTML = ICON.stop;
        btn.setAttribute("aria-label", `Arrêter ${a.name}`);
        await speak(voiceSample(a), { agent: a.id, voice: sel.value });
        row.classList.remove("playing");
        btn.innerHTML = ICON.play;
        btn.setAttribute("aria-label", `Écouter ${a.name}`);
      };
      sel.onchange = () => {
        saveChoice(a.id, sel.value);
        reset.hidden = false;
        play();
      };
      btn.onclick = play;
      return row;
    })
  );
}

/* ------------------------------------------------------------------ réglages : moteur des agents */

function openMoteur(trigger) {
  openSheet("Moteur des agents", (body) => {
    body.innerHTML = `
      <div class="settings">
        <h2>Moteur des agents</h2>
        <p>Chaque agent garde son profil Hermes (charte, mémoire, dossiers, outils). Ici, tu choisis seulement le modèle qui le fait tourner : celui configuré dans Hermes, ou un modèle local servi par Ollama sur ton Mac, sans rien envoyer en ligne.</p>
        <div class="mo-status" id="mo-status">${skel(1)}</div>
        <div class="vx-list" id="mo-list"></div>
        <section class="help">
          <p><b>Hermes demande une fenêtre de contexte d’au moins 64 000 jetons.</b> Dans l’app Ollama : Réglages › Context length › 64k (ou plus).</p>
          <p>Sur un MacBook Air, un modèle local répond en général plus lentement qu’un modèle en ligne, surtout s’il est gros : « Vitesse » donne une idée, « Essayer » fait répondre l’agent pour de vrai. Si le modèle local échoue, l’agent répond quand même avec son modèle habituel.</p>
        </section>
      </div>`;
    renderMoteur(body);
  }, trigger);
}

async function renderMoteur(body) {
  let info;
  try {
    info = await api("/api/moteur");
  } catch {
    info = { offline: true, error: "Réglage indisponible pour l’instant." };
  }
  const st = $("#mo-status", body);
  const list = $("#mo-list", body);
  if (!st || !list) return;
  const ol = info.ollama || {};
  const models = ol.models || [];
  if (info.offline) st.innerHTML = `<p class="mo-off">${esc(info.error || "Ton Mac ne répond pas.")}</p>`;
  else if (!ol.running)
    st.innerHTML = `<p class="mo-off"><b>Ollama n’est pas lancé sur ton Mac.</b> Installe-le depuis ollama.com (ou <b>brew install ollama</b>), ouvre l’app, puis télécharge un modèle, par exemple <b>ollama pull qwen3:8b</b>. Reviens ensuite ici.</p>`;
  else if (!models.length)
    st.innerHTML = `<p class="mo-off"><b>Ollama ${esc(ol.version || "")} est lancé, mais aucun modèle n’est installé.</b> Dans le Terminal : <b>ollama pull qwen3:8b</b> (par exemple), puis reviens ici.</p>`;
  else
    st.innerHTML = `<p class="mo-on"><span class="dot"></span>Ollama ${esc(ol.version || "")} actif · ${plural(models.length, "modèle installé", "modèles installés")}${ol.loaded?.length ? ` · chargé : ${esc(ol.loaded.join(", "))}` : ""}</p>
      <label class="mo-all">Tous les agents <select id="mo-all" aria-label="Moteur pour tous les agents"><option value="">—</option><option value="hermes">Modèle Hermes habituel</option>${models.map((m) => `<option value="ollama:${esc(m.name)}">${esc(m.name)}</option>`).join("")}</select></label>`;
  if (info.engines && typeof info.engines === "object" && JSON.stringify(info.engines) !== JSON.stringify(state.engines) && !Object.keys(state.engines).length) {
    state.engines = { ...info.engines }; // réglage fait depuis un autre appareil
    saveJSON("hermy.engines", state.engines);
  }
  const last = info.last || {};
  const label = (m) => `${m.name}${m.params ? ` · ${m.params}` : ""}${m.size_gb ? ` · ${String(m.size_gb).replace(".", ",")} Go` : ""}`;
  const save = (id, v) => {
    if (v && v !== "hermes") state.engines[id] = v;
    else delete state.engines[id];
    saveJSON("hermy.engines", state.engines);
    pushPrefs();
  };
  const agents = voiceAgentIds().map((id) => chatMeta(id));
  list.replaceChildren(
    ...agents.map((a) => {
      const cur = state.engines[a.id] || "";
      const known = !cur || models.some((m) => `ollama:${m.name}` === cur);
      const row = el("div", "vx-row mo-row");
      const l = last[a.id];
      const sub = l ? (l.ok ? `Dernière réponse locale en ${(l.ms / 1000).toFixed(1).replace(".", ",")} s` : `Dernier essai local raté${l.fallback ? " (modèle habituel utilisé)" : ""} : ${l.error || ""}`) : a.role || "";
      row.innerHTML = `
        ${avatarHTML(a.id, a.initials, "sm")}
        <div class="vx-main"><b>${esc(a.name)}</b><span class="mo-sub">${esc(sub)}</span></div>
        <select class="vx-sel" aria-label="Moteur de ${esc(a.name)}"${models.length ? "" : " disabled"}>
          <option value="">Modèle Hermes habituel</option>
          ${models.map((m) => `<option value="ollama:${esc(m.name)}"${cur === `ollama:${m.name}` ? " selected" : ""}>${esc(label(m))}</option>`).join("")}
          ${known ? "" : `<option value="${esc(cur)}" selected>${esc(cur.replace(/^ollama:/, ""))} (absent)</option>`}
        </select>
        <div class="mo-acts">
          <button class="chip" type="button" data-t="speed"${cur ? "" : " hidden"}>Vitesse</button>
          <button class="chip" type="button" data-t="hermes"${cur ? "" : " hidden"}>Essayer</button>
        </div>
        <p class="mo-res" role="status"></p>`;
      const sel = $(".vx-sel", row);
      const res = $(".mo-res", row);
      const acts = $$(".mo-acts .chip", row);
      sel.onchange = () => {
        save(a.id, sel.value);
        for (const b of acts) b.hidden = !sel.value;
        res.textContent = sel.value ? "Enregistré. « Essayer » pour vérifier que l’agent répond bien avec ce modèle." : "Enregistré : modèle habituel.";
      };
      for (const b of acts)
        b.onclick = async () => {
          const model = sel.value.replace(/^ollama:/, "");
          if (!model) return;
          for (const x of acts) x.disabled = true;
          res.textContent = b.dataset.t === "speed" ? "Mesure de la vitesse… (le premier chargement du modèle peut prendre un moment)" : `${a.name} répond avec ${model}…`;
          const t0 = Date.now();
          const tick = setInterval(() => { if (res.textContent.endsWith("…") || /\d+ s$/.test(res.textContent)) res.textContent = res.textContent.replace(/( · \d+ s)?$/, ` · ${Math.round((Date.now() - t0) / 1000)} s`); }, 1000);
          try {
            const r = await fetch("/api/moteur/test", { method: "POST", headers: authHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ agent: a.id, model, kind: b.dataset.t }) }).then((x) => x.json());
            const sec = r.ms ? `${(r.ms / 1000).toFixed(1).replace(".", ",")} s` : "";
            res.textContent = !r.ok
              ? `Échec : ${r.error || "pas de réponse"}`
              : b.dataset.t === "speed"
              ? `${r.tps ? `${String(r.tps).replace(".", ",")} jetons par seconde` : "Réponse"} (${sec}${r.load_ms > 1500 ? `, dont ${(r.load_ms / 1000).toFixed(1).replace(".", ",")} s de chargement` : ""}).`
              : `${a.name} a répondu en ${sec} : « ${r.text || "…"} ».`;
          } catch {
            res.textContent = "Échec : le Mac n’a pas répondu.";
          } finally {
            clearInterval(tick);
            for (const x of acts) x.disabled = false;
          }
        };
      return row;
    })
  );
  const all = $("#mo-all", body);
  if (all)
    all.onchange = () => {
      if (!all.value) return;
      for (const a of agents) save(a.id, all.value);
      renderMoteur(body);
    };
}

/* ------------------------------------------------------------------ réglages (panneau) */

function openSettings(trigger) {
  const hosted = !!state.health?.hosted;
  openSheet("Réglages", (body) => {
    body.innerHTML = `
      <div class="settings">
        <h2>Réglages</h2>
        <section>
          <h3>Apparence</h3>
          <div class="choice" role="group" aria-label="Thème">
            <button type="button" data-theme-choice="system">${ICON.auto}Auto</button>
            <button type="button" data-theme-choice="light">${ICON.sun}Clair</button>
            <button type="button" data-theme-choice="dark">${ICON.moon}Sombre</button>
          </div>
        </section>
        <section>
          <h3>Application</h3>
          <div id="install-box"></div>
        </section>
        <section>
          <h3>Calendriers</h3>
          <button class="btn block" type="button" data-action="calendars">${ICON.calendar}Choisir, renommer, fusionner</button>
        </section>
        <section class="stack">
          <h3>Voix</h3>
          <label class="switch"><input type="checkbox" id="set-voicefirst"${state.voiceFirst ? " checked" : ""}>${MOD}K commence à écouter tout de suite</label>
          <button class="btn block" type="button" data-action="voices">${ICON.voice}Voix des agents</button>
        </section>
        <section>
          <h3>Agents</h3>
          <button class="btn block" type="button" data-action="moteur">${ICON.chip}Moteur des agents (Ollama)</button>
        </section>
        <section>
          <h3>Données</h3>
          <p>${hosted
            ? `Dernier instantané du Mac : <b class="sync-inline"></b>. Le chat attend le réveil du Mac s’il dort.`
            : "Données lues en direct sur ce Mac."}</p>
        </section>
        ${hosted ? `
        <section class="stack">
          <h3>Sécurité</h3>
          <p id="set-passkeys">…</p>
          <label class="sec-row">Verrouiller après
            <select id="set-lock" aria-label="Verrouiller après">
              ${[[1, "1 min (presque à chaque ouverture)"], [5, "5 min"], [15, "15 min"], [60, "1 h"], [480, "8 h"]].map(([v, t]) => `<option value="${v}"${v === (state.lockMinutes || 15) ? " selected" : ""}>${t}</option>`).join("")}
            </select>
          </label>
          <button class="btn block" id="lock-now" type="button">${ICON.lock}Verrouiller maintenant</button>
          <button class="btn block" id="add-passkey" type="button">Ajouter la passkey de cet appareil</button>
          <button class="btn block" id="logout" type="button">Se déconnecter</button>
          <div class="msg-line" id="security-msg" role="status"></div>
        </section>` : ""}
        ${isDesktop() ? `
        <section>
          <h3>Raccourcis clavier</h3>
          <div class="keys">
            <span><kbd>1</kbd> à <kbd>6</kbd></span><span>Changer de vue</span>
            <span><kbd>/</kbd></span><span>Rechercher dans le journal</span>
            <span><kbd>↑</kbd> <kbd>↓</kbd></span><span>Parcourir le journal et les jours</span>
            <span><kbd>Entrée</kbd></span><span>Envoyer (Maj+Entrée : nouvelle ligne)</span>
            <span><kbd>Échap</kbd></span><span>Fermer le panneau</span>
          </div>
        </section>` : ""}
      </div>`;
    for (const b of $$("[data-theme-choice]", body)) b.onclick = () => applyTheme(b.dataset.themeChoice);
    $("#set-voicefirst", body).onchange = (e) => {
      state.voiceFirst = e.target.checked;
      store("hermy.voiceFirst", state.voiceFirst ? "1" : "0");
    };
    applyTheme(state.theme, false);
    updateInstallUI();
    const inline = $(".sync-inline", body);
    if (inline) inline.textContent = ($(".sync")?.textContent || "").toLowerCase();
    if (!hosted) return;
    authState().then((st) => {
      const n = st.passkeys || 0;
      const p = $("#set-passkeys");
      if (p) p.textContent = n
        ? `${plural(n, "passkey enregistrée", "passkeys enregistrées")}. Elle seule ouvre Hermy ; le lien d’accès sert à ajouter un nouvel appareil. Les actions sans retour se confirment avec elle.`
        : "Aucune passkey : ajoute celle de cet appareil pour entrer avec Touch ID ou Face ID. Tant qu’il n’y en a pas, le lien d’accès suffit.";
      SEC.passkeys = n;
      const sel = $("#set-lock");
      if (sel && st.lockMinutes) sel.value = String(st.lockMinutes);
    });
    $("#set-lock").onchange = (e) => {
      state.lockMinutes = Number(e.target.value);
      SEC.lockMinutes = state.lockMinutes;
      saveJSON("hermy.lockMinutes", state.lockMinutes);
      pushPrefs();
      $("#security-msg").textContent = "Enregistré.";
    };
    $("#lock-now").onclick = async () => {
      await fetch("/auth/lock", { method: "POST" }).catch(() => {});
      closeSheet?.();
      authGate();
    };
    $("#logout").onclick = async () => {
      await fetch("/auth/logout", { method: "POST" }).catch(() => {});
      try {
        localStorage.removeItem(TOKEN_KEY);
      } catch {}
      location.reload();
    };
    $("#add-passkey").onclick = async () => {
      const btn = $("#add-passkey");
      btn.disabled = true;
      btn.textContent = "Enregistrement…";
      try {
        if (!window.PublicKeyCredential) throw new Error("Ce navigateur ne gère pas les passkeys.");
        await passkeyRegister();
        SEC.passkeys = Math.max(1, SEC.passkeys);
        $("#security-msg").textContent = "Passkey ajoutée.";
      } catch (err) {
        const msg = String(err.message || err);
        $("#security-msg").textContent = /registrable domain|relying party/i.test(msg)
          ? "Ce domaine ne permet pas les passkeys."
          : /not allowed|timed out/i.test(msg)
          ? "Création annulée ou aucun authentificateur disponible."
          : msg;
      }
      btn.disabled = false;
      btn.textContent = "Ajouter la passkey de cet appareil";
    };
  }, trigger);
}

/* ------------------------------------------------------------------ événements globaux */

// Avatar introuvable : on retire l’image, les initiales restent (écouteur délégué, compatible CSP).
document.addEventListener(
  "error",
  (e) => {
    if (e.target instanceof HTMLImageElement && e.target.closest(".avatar")) e.target.remove();
  },
  true
);

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]");
  if (!b) return;
  const action = b.dataset.action;
  if (action === "theme") applyTheme(nextTheme());
  else if (action === "settings") openSettings(b);
  else if (action === "calendars") openCalendars(b);
  else if (action === "voices") openVoices(b);
  else if (action === "moteur") openMoteur(b);
  else if (action === "install") installApp();
  else if (action === "ask") openAsk({ voice: state.voiceFirst });
  else if (action === "refresh") {
    b.classList.add("spin");
    setTimeout(() => b.classList.remove("spin"), 700);
    refreshBust();
  }
});

$("#sheet-close").onclick = () => closeSheet();
$("#scrim").onclick = () => closeSheet();

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("#sheet").classList.contains("show")) {
    closeSheet();
    return;
  }
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || $("#gate")) return;
  const a = document.activeElement;
  if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return;
  if ($("#sheet").classList.contains("show")) return;
  const n = "1234567".indexOf(e.key);
  if (n >= 0 && e.key.length === 1) {
    e.preventDefault();
    location.hash = `#/${TABS[n]}`;
  } else if (e.key === "/") {
    e.preventDefault();
    if (state.view === "journal") $("#q")?.focus();
    else {
      state.focusSearch = true;
      location.hash = "#/journal";
    }
  }
});

window.addEventListener("hashchange", () => navigate());
mq.desktop.addEventListener("change", () => navigate(true)); // la mise en page change de nature

// Retour dans l’app : relève immédiate du chat, données rafraîchies après 2 min d’absence.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    state.hiddenAt = Date.now();
    return;
  }
  if (state.chatOpen && $("#chat-thread")) loadChat(false);
  refreshHealth();
  if (state.hiddenAt && Date.now() - state.hiddenAt > 120000) {
    state.cache.clear();
    loadFeed();
    loadPrefs();
    if (["today", "agents", "agenda"].includes(state.view)) navigate(true);
  }
  state.hiddenAt = 0;
});

setInterval(tick, 20000);
setInterval(() => {
  if (!document.hidden) refreshHealth();
}, 120000);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
}

/* ------------------------------------------------------------------ démarrage */

async function boot() {
  for (const b of $$('[data-action="refresh"]')) b.innerHTML = ICON.refresh;
  for (const b of $$('[data-action="ask"]')) {
    b.insertAdjacentHTML("afterbegin", ICON.spark);
    const k = b.querySelector("kbd");
    if (k) k.textContent = `${MOD}K`;
  }
  for (const b of $$('[data-action="settings"]')) b.innerHTML = ICON.settings;
  for (const b of $$('[data-action="install"]')) b.innerHTML = `${ICON.install}<span>Installer l’app</span>`;
  updateInstallUI();
  $("#sheet-close").innerHTML = ICON.close;
  applyTheme(state.theme, false);
  markTab(parseHash().tab);

  // Vérifie l’accès avant de rendre quoi que ce soit : sans jeton, tout /api répond 401.
  try {
    const probe = await fetch("/api/health", { headers: authHeaders() });
    if (probe.status === 401) {
      showGate();
      return;
    }
    if (probe.ok) {
      state.health = await probe.json().catch(() => null);
      state.healthAt = Date.now();
      tick();
    }
  } catch {
    /* réseau : les vues afficheront leur état */
  }
  loadFeed();
  navigate(true);
  loadDecisions();
  loadPrefs().then((changed) => changed && rerenderCalendarsQuiet());
  initSecurity();
}

// Réglages reçus d’un autre appareil : on redessine sans renvoyer au serveur.
function rerenderCalendarsQuiet() {
  if (state.view === "agenda" && $("#month-grid")) loadMonth();
  else if (state.view === "today" && $("#timeline")) loadDay(iso(state.day));
}

boot();
