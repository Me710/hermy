#!/usr/bin/env node
/**
 * Hermy — jumeau hébergé (Hostinger / VPS / n'importe quel hôte Node).
 *
 * Rôle : servir la PWA en HTTPS et garder le dernier instantané poussé par le Mac.
 * Le Mac reste la source de vérité (EventKit + agents) ; il pousse ici et relève
 * la file de messages. Aucune dépendance npm.
 *
 * Variables d'environnement :
 *   SYNC_TOKEN   jeton partagé Mac <-> hôte (obligatoire)
 *   APP_TOKEN    jeton demandé au navigateur pour ouvrir l'app (recommandé)
 *   PORT         port d'écoute (défaut 8080 ; Hostinger l'injecte souvent)
 *   DATA_DIR     dossier de stockage (défaut ./data)
 *   STATIC_DIR   dossier du front (défaut ../../static)
 */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const zlib = require("zlib");
const auth = require("./auth");

const PORT = parseInt(process.env.PORT || "8080", 10);
const SYNC_TOKEN = process.env.SYNC_TOKEN || "";
const APP_TOKEN = process.env.APP_TOKEN || "";
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, "data"));
const STATIC_DIR = path.resolve(
  process.env.STATIC_DIR ||
    (fs.existsSync(path.join(__dirname, "static")) ? path.join(__dirname, "static") : path.join(__dirname, "..", "..", "static"))
);

const SNAPSHOT = path.join(DATA_DIR, "snapshot.json");
const CHAT = path.join(DATA_DIR, "chat.json");
const PREFS = path.join(DATA_DIR, "prefs.json"); // réglages partagés entre appareils (calendriers…)
const DECISIONS = path.join(DATA_DIR, "decisions.json"); // boîte de décisions du harness (poussée par le Mac)
const SANTE = path.join(DATA_DIR, "sante.json"); // suivi santé : copie du Mac + saisies en attente

const SESSION_SECRET = process.env.SESSION_SECRET || APP_TOKEN || "hermy-dev-secret";
const RECAPTCHA_SITE_KEY = process.env.RECAPTCHA_SITE_KEY || "";
const RECAPTCHA_SECRET = process.env.RECAPTCHA_SECRET || "";
const PENDING = new Map(); // challenge -> { kind: "register"|"login", exp }

function rememberChallenge(challenge, kind) {
  PENDING.set(challenge, { kind, exp: Date.now() + 5 * 60 * 1000 });
  for (const [key, val] of PENDING) if (val.exp < Date.now()) PENDING.delete(key);
}

function takeChallenge(challenge, kind) {
  const entry = PENDING.get(challenge);
  if (!entry || entry.kind !== kind || entry.exp < Date.now()) return false;
  PENDING.delete(challenge);
  return true;
}

function sessionCookie(req) {
  return cookies(req).hermy_session || "";
}

// ---------------------------------------------------------------- accès
// Dès qu’une passkey existe, elle seule ouvre l’app ; le jeton d’accès ne sert plus qu’à ajouter la
// passkey d’un nouvel appareil. La session se verrouille après l’inactivité choisie dans les réglages
// (15 min par défaut) et, quoi qu’il arrive, 12 h après la dernière passkey.
const LOCK_MAX_S = 12 * 3600;
const LOCK_CHOICES = [1, 5, 15, 60, 480];
const PK = { n: 0, at: 0 };
function passkeyCount() {
  if (Date.now() - PK.at > 5000) {
    PK.n = auth.load(DATA_DIR).credentials.length;
    PK.at = Date.now();
  }
  return PK.n;
}
function lockMinutes() {
  const m = Number(getPrefs().prefs.lockMinutes);
  return LOCK_CHOICES.includes(m) ? m : 15;
}
function readSess(req) {
  return auth.readSession(SESSION_SECRET, sessionCookie(req));
}
// « full » : tout ; « enroll » : ajouter une passkey seulement ; « locked » : passkey à redonner ; « none ».
function access(req, url) {
  const s = readSess(req);
  const now = Date.now() / 1000;
  if (s && s.kind === "pk") return now - s.verified > LOCK_MAX_S || now - s.seen > lockMinutes() * 60 ? "locked" : "full";
  const token = !!APP_TOKEN && appAuthorized(req, url);
  if (!passkeyCount()) return token || s || !APP_TOKEN ? "full" : "none"; // pas encore de passkey : le jeton suffit
  if (s && s.kind === "legacy") return "locked";
  if (token || (s && s.kind === "tk")) return "enroll";
  return "none";
}
function authed(req, url) {
  return access(req, url) === "full";
}
function deny(req, res, url) {
  const a = access(req, url);
  return send(res, 401, {
    error: a === "locked" ? "Hermy est verrouillé." : a === "enroll" ? "Ajoute la passkey de cet appareil." : "jeton requis",
    locked: a === "locked",
    enroll: a === "enroll",
  });
}
function sessionHeader(opts) {
  return `hermy_session=${auth.issueSession(SESSION_SECRET, opts)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`;
}
function setSession(res, headers = {}, opts = { kind: "tk" }) {
  return { ...headers, "Set-Cookie": sessionHeader(opts) };
}

function originOf(req) {
  const forwarded = (req.headers["x-forwarded-proto"] || "").split(",")[0].trim();
  const proto = forwarded || (req.socket && req.socket.encrypted ? "https" : "http");
  const host = (req.headers["x-forwarded-host"] || req.headers.host || "localhost").split(",")[0].trim();
  const origin = req.headers.origin && req.headers.origin !== "null" ? req.headers.origin : `${proto}://${host}`;
  return { origin, host };
}

fs.mkdirSync(DATA_DIR, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, file);
}

// En-têtes de sécurité sur toutes les réponses. reCAPTCHA reste autorisé (écran d'accès).
// style-src garde 'unsafe-inline' : quelques attributs style= subsistent dans le gabarit.
const SECURITY_HEADERS = {
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/",
    "frame-src https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "media-src 'self' blob: data:", // voix de lecture : MP3 reçu du Mac, joué depuis un blob
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; "),
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Strict-Transport-Security": "max-age=31536000",
  "Permissions-Policy": "camera=(), microphone=(self), geolocation=()", // micro : dictée dans Hermy seulement
};

// Le cookie porte le jeton brut : jamais lisible en JS, jamais en clair sur le réseau.
const TOKEN_COOKIE = `hermy_token=${APP_TOKEN}; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly; Secure`;

function send(res, status, body, headers = {}) {
  const isBuffer = Buffer.isBuffer(body);
  let payload = isBuffer ? body : Buffer.from(typeof body === "string" ? body : JSON.stringify(body));
  const type = headers["Content-Type"] || (isBuffer ? "application/octet-stream" : "application/json; charset=utf-8");
  // Texte compressé si le client l’accepte : le journal passe d’environ 600 Ko à 100 Ko.
  const extra = {};
  const accepts = /\bgzip\b/.test((res.req && res.req.headers["accept-encoding"]) || "");
  if (accepts && payload.length > 1024 && /^text\/|json|javascript|svg/.test(type)) {
    payload = zlib.gzipSync(payload, { level: 6 });
    extra["Content-Encoding"] = "gzip";
  }
  res.writeHead(status, {
    "Cache-Control": "no-store",
    Vary: "Accept-Encoding",
    ...SECURITY_HEADERS,
    ...headers,
    ...extra,
    "Content-Type": type,
    "Content-Length": payload.length,
  });
  res.end(payload);
}

function getPrefs() {
  const d = readJson(PREFS, null);
  return d && d.prefs && typeof d.prefs === "object" ? { prefs: d.prefs, updated: Number(d.updated) || 0 } : { prefs: {}, updated: 0 };
}
const validPrefs = (p) => p && typeof p === "object" && !Array.isArray(p) && JSON.stringify(p).length <= 32000;

function cookies(req) {
  const raw = req.headers.cookie || "";
  const out = {};
  raw.split(";").forEach((p) => {
    const i = p.indexOf("=");
    if (i > 0) out[p.slice(0, i).trim()] = p.slice(i + 1).trim();
  });
  return out;
}

function appAuthorized(req, url) {
  if (!APP_TOKEN) return true;
  if (url.searchParams.get("token") === APP_TOKEN) return true;
  if ((req.headers.authorization || "").replace("Bearer ", "").trim() === APP_TOKEN) return true;
  return cookies(req).hermy_token === APP_TOKEN;
}

function syncAuthorized(req) {
  const got = (req.headers.authorization || "").replace("Bearer ", "").trim();
  if (!SYNC_TOKEN) return false;
  return got.length === SYNC_TOKEN.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(SYNC_TOKEN));
}

function body(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 8e6) reject(new Error("too large"));
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

// Fenêtre couverte par l'instantané (sync.py) : au-delà, « aucun événement » serait un mensonge.
function snapRange(snap) {
  if (!snap || !snap.start || !snap.days) return null;
  const end = new Date(Date.parse(snap.start + "T00:00:00Z"));
  end.setUTCDate(end.getUTCDate() + Number(snap.days));
  return { start: snap.start, end: end.toISOString().slice(0, 10) };
}

function getChat() {
  return readJson(CHAT, { next: 1, items: [] });
}

// Boîte de décisions : le Mac pousse l'état, l'hôte garde les réponses données ici jusqu'à ce que
// le Mac les applique (lui seul exécute). Une réponse en attente s'affiche « transmise au Mac ».
function getDecisions() {
  const d = readJson(DECISIONS, null) || {};
  return {
    decisions: Array.isArray(d.decisions) ? d.decisions : [],
    harness: d.harness && typeof d.harness === "object" ? d.harness : null,
    traces: Array.isArray(d.traces) ? d.traces : [],
    answers: Array.isArray(d.answers) ? d.answers : [],
  };
}

function decisionsView(doc) {
  const queued = new Map(doc.answers.map((a) => [a.id, a]));
  const decisions = doc.decisions.map((d) =>
    queued.has(d.id) && d.status === "pending" ? { ...d, status: "queued", queuedAnswer: queued.get(d.id).answer } : d
  );
  return { decisions, pending: decisions.filter((d) => d.status === "pending").length };
}

// Dictée : l'audio (WAV 16 kHz mono) reste en mémoire le temps que le Mac le transcrive.
// Rien n'est écrit sur disque ; sans Mac prêt depuis 45 s, la dictée serveur est annoncée indisponible.
const STT = { jobs: new Map(), queue: [], waiters: [], readyAt: 0, ttsAt: 0, liveAt: 0, seenAt: 0 };
const relayReady = () => Date.now() - STT.seenAt < 45000; // le Mac tient la ligne (dictée, voix, moteur)
const sttReady = () => Date.now() - STT.readyAt < 45000;
const liveReady = () => Date.now() - STT.liveAt < 45000; // transcription en direct possible sur le Mac
// Chat en attente longue : le Mac est prévenu dès qu'un message arrive (plus de cycle de 4 s).
const CHATQ = { waiters: [], claims: new Map() }; // claims : id → heure de prise en charge par le Mac
function chatWake() {
  for (const w of CHATQ.waiters.splice(0)) w();
}
const ttsReady = () => Date.now() - STT.ttsAt < 45000; // voix naturelle configurée sur le Mac
const VOICES_CACHE = { at: 0, data: null };

function rawBody(req, limit) {
  return new Promise((resolve, reject) => {
    const parts = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error("too large"));
        req.destroy();
      } else parts.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(parts)));
    req.on("error", reject);
  });
}

// Confie l'audio au plus ancien Mac en attente, en sautant les connexions déjà fermées
// (un Mac qui redémarre laisse une attente morte : sans ce tri, la dictée suivante se perdait).
function sttHandOut() {
  while (STT.waiters.length && STT.queue.length) {
    const w = STT.waiters[0];
    if (w.res.destroyed) { STT.waiters.shift(); continue; }
    const id = STT.queue.shift();
    const job = STT.jobs.get(id);
    if (!job || job.taken) continue;
    STT.waiters.shift();
    job.taken = true;
    w.resolve(
      job.kind === "tts" ? { id, kind: "tts", text: job.text, voice: job.voice || "" }
        : job.kind === "voices" ? { id, kind: "voices" }
        : job.kind === "warm" ? { id, kind: "warm" }
        : job.kind === "moteur" ? { id, kind: "moteur" }
        : job.kind === "moteur_test" ? { id, kind: "moteur_test", payload: job.payload }
        : { id, audio: job.audio, partial: !!job.partial }
    );
  }
}

// Suivi santé : le Mac fait foi. Une saisie faite ici attend dans « pending » (et s'affiche déjà),
// jusqu'à ce que le Mac l'applique et renvoie sa version.
const SANTE_OPS = new Set(["day", "lift", "lift_del", "settings"]);
function getSante() {
  const d = readJson(SANTE, null) || {};
  return { doc: d.doc && typeof d.doc === "object" ? d.doc : null, pending: Array.isArray(d.pending) ? d.pending : [] };
}

// Méta d'une réponse (agents qui ont répondu, décisions) : un objet simple et borné.
function cleanMeta(meta) {
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) return null;
  const raw = JSON.stringify(meta);
  return raw.length > 64000 ? null : JSON.parse(raw);
}

function chatOverview(items, agents) {
  return (agents || []).map((a) => {
    const mine = items.filter((i) => i.agent === a.id);
    const last = mine[mine.length - 1];
    return {
      id: a.id,
      name: a.name,
      role: a.role,
      initials: a.initials,
      avatar: `/avatars/${a.id}.jpg`,
      count: mine.filter((i) => i.role === "user").length,
      busy: mine.some((i) => i.role === "agent" && (i.status === "queued" || i.status === "pending")),
      last: last ? { text: last.text.slice(0, 160), ts: last.ts, role: last.role } : null,
    };
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const p = url.pathname;
  // Activité de la personne (geste récent, page visible) : la session glisse, sinon elle se verrouille.
  if (req.headers["x-hermy-active"] === "1") {
    const s = readSess(req);
    const now = Math.floor(Date.now() / 1000);
    if (s && s.kind === "pk" && access(req, url) === "full" && now - s.seen > 30)
      res.setHeader("Set-Cookie", sessionHeader({ kind: "pk", verified: s.verified, seen: now }));
  }

  try {
    // ---------------------------------------------------------------- sync (Mac)
    if (p === "/sync/snapshot" && req.method === "POST") {
      if (!syncAuthorized(req)) return send(res, 401, { error: "sync token" });
      const snap = await body(req);
      writeJson(SNAPSHOT, { ...snap, received_at: new Date().toISOString() });
      return send(res, 200, { ok: true, events: (snap.events || []).length, journal: (snap.journal || []).length });
    }

    // réglages : le Mac et l’hôte gardent la version la plus récente (dernier écrit gagne)
    if (p === "/sync/prefs") {
      if (!syncAuthorized(req)) return send(res, 401, { error: "sync token" });
      if (req.method === "POST") {
        const payload = await body(req);
        if (!validPrefs(payload.prefs)) return send(res, 400, { error: "réglages invalides" });
        if ((Number(payload.updated) || 0) > getPrefs().updated) writeJson(PREFS, { prefs: payload.prefs, updated: Number(payload.updated) });
      }
      return send(res, 200, getPrefs());
    }

    if (p === "/sync/pending" && req.method === "GET") {
      if (!syncAuthorized(req)) return send(res, 401, { error: "sync token" });
      const claim = url.searchParams.get("claim") === "1";
      const wait = Math.min(25, Math.max(0, Number(url.searchParams.get("wait")) || 0));
      const pick = () => {
        const now = Date.now();
        return getChat().items.filter((i) => i.role === "agent" && i.status === "queued" &&
          (!claim || !CHATQ.claims.has(i.id) || now - CHATQ.claims.get(i.id) > 10 * 60000));
      };
      let pending = pick();
      if (!pending.length && wait) {
        await new Promise((resolve) => {
          const t = setTimeout(done, wait * 1000);
          function done() {
            clearTimeout(t);
            const i = CHATQ.waiters.indexOf(done);
            if (i >= 0) CHATQ.waiters.splice(i, 1);
            resolve();
          }
          CHATQ.waiters.push(done);
          res.on("close", done);
        });
        if (res.destroyed) return;
        pending = pick();
      }
      if (claim) for (const i of pending) CHATQ.claims.set(i.id, Date.now());
      return send(res, 200, {
        messages: pending.map((i) => ({ id: i.id, agent: i.agent, text: i.prompt || "", ts: i.ts })),
      });
    }

    if (p === "/sync/reply" && req.method === "POST") {
      if (!syncAuthorized(req)) return send(res, 401, { error: "sync token" });
      const payload = await body(req);
      const chat = getChat();
      const item = chat.items.find((i) => i.id === payload.id);
      if (!item) return send(res, 404, { error: "message inconnu" });
      if (payload.status === "pending") {
        // étape intermédiaire (agent choisi, une partie prête) : la réponse reste « en cours »
        if (item.status !== "queued") return send(res, 200, { ok: true, ignored: true });
        item.text = payload.text || "";
        item.meta = cleanMeta(payload.meta);
        chat.items = chat.items.map((i) => (i.id === item.id ? item : i));
        writeJson(CHAT, chat);
        return send(res, 200, { ok: true });
      }
      CHATQ.claims.delete(item.id);
      item.text = payload.text || "";
      item.status = payload.status === "error" ? "error" : "done";
      item.error = payload.error || null;
      item.meta = cleanMeta(payload.meta);
      chat.items = chat.items.map((i) => (i.id === item.id ? item : i));
      writeJson(CHAT, chat);
      return send(res, 200, { ok: true });
    }

    if (p === "/sync/stt") {
      if (!syncAuthorized(req)) return send(res, 401, { error: "sync token" });
      if (req.method === "POST") {
        const payload = await body(req);
        const job = STT.jobs.get(String(payload.id || ""));
        if (job)
          job.resolve(
            payload.error ? { error: String(payload.error) }
              : payload.audio ? { audio: String(payload.audio) }
              : payload.voices && typeof payload.voices === "object" ? { voices: payload.voices }
              : payload.moteur && typeof payload.moteur === "object" ? { moteur: payload.moteur }
              : { text: String(payload.text || "") }
          );
        return send(res, 200, { ok: !!job });
      }
      STT.seenAt = Date.now();
      if (url.searchParams.get("ready") === "1") STT.readyAt = Date.now();
      if (url.searchParams.get("tts") === "1") STT.ttsAt = Date.now();
      if (url.searchParams.get("live") === "1") STT.liveAt = Date.now();
      const wait = Math.min(28, Math.max(0, parseInt(url.searchParams.get("wait") || "0", 10) || 0));
      const job = await new Promise((resolve) => {
        const w = { resolve, res };
        const drop = () => {
          const i = STT.waiters.indexOf(w);
          if (i >= 0) STT.waiters.splice(i, 1);
        };
        const t = setTimeout(() => { drop(); resolve(null); }, wait * 1000);
        res.on("close", () => { clearTimeout(t); drop(); });
        STT.waiters.push(w);
        sttHandOut();
      });
      if (job && res.destroyed) {
        // Le Mac s'est déconnecté au moment de la remise : l'audio retourne en tête de file.
        const j = STT.jobs.get(job.id);
        if (j) { j.taken = false; STT.queue.unshift(job.id); sttHandOut(); }
        return;
      }
      STT.seenAt = Date.now();
      if (url.searchParams.get("ready") === "1") STT.readyAt = Date.now();
      if (url.searchParams.get("tts") === "1") STT.ttsAt = Date.now();
      if (url.searchParams.get("live") === "1") STT.liveAt = Date.now();
      return send(res, 200, { job });
    }

    if (p === "/sync/sante") {
      if (!syncAuthorized(req)) return send(res, 401, { error: "sync token" });
      const st = getSante();
      if (req.method === "POST") {
        const payload = await body(req);
        if (payload.doc && typeof payload.doc === "object") st.doc = payload.doc;
        const done = new Set(Array.isArray(payload.applied) ? payload.applied : []);
        st.pending = st.pending.filter((x) => !done.has(x.id));
        writeJson(SANTE, st);
        return send(res, 200, { ok: true, pending: st.pending.length });
      }
      return send(res, 200, { patches: st.pending });
    }

    if (p === "/sync/decisions") {
      if (!syncAuthorized(req)) return send(res, 401, { error: "sync token" });
      const doc = getDecisions();
      if (req.method === "POST") {
        const payload = await body(req);
        doc.decisions = Array.isArray(payload.decisions) ? payload.decisions.slice(0, 80) : [];
        if (payload.harness && typeof payload.harness === "object") doc.harness = payload.harness;
        doc.traces = Array.isArray(payload.traces) ? payload.traces.slice(0, 80) : [];
        // Une réponse disparaît dès que le Mac l'a traitée (la décision n'est plus « pending »).
        const stillPending = new Set(doc.decisions.filter((d) => d.status === "pending").map((d) => d.id));
        doc.answers = doc.answers.filter((a) => stillPending.has(a.id));
        writeJson(DECISIONS, doc);
        return send(res, 200, { ok: true, answers: doc.answers.length });
      }
      return send(res, 200, { answers: doc.answers });
    }

    // ---------------------------------------------------------------- auth
    if (p === "/auth/state" && req.method === "GET") {
      const state = auth.load(DATA_DIR);
      const a = access(req, url);
      return send(res, 200, {
        authenticated: a === "full",
        access: a,
        passkeys: state.credentials.length,
        lockMinutes: lockMinutes(),
        captchaSiteKey: RECAPTCHA_SITE_KEY,
      });
    }

    if (p === "/auth/ping" && (req.method === "GET" || req.method === "POST")) {
      return send(res, 200, { access: access(req, url) });
    }

    if (p === "/auth/lock" && req.method === "POST") {
      const s = readSess(req);
      if (!s || s.kind !== "pk") return send(res, 200, { ok: true });
      return send(res, 200, { ok: true }, { "Set-Cookie": sessionHeader({ kind: "pk", verified: s.verified, seen: 0 }) });
    }

    if (p === "/auth/token" && req.method === "POST") {
      const payload = await body(req);
      const captcha = await auth.verifyCaptcha(RECAPTCHA_SECRET, payload.captcha, req.socket.remoteAddress);
      if (!captcha.ok) return send(res, 400, { error: captcha.error || "captcha refusé" });
      const supplied = String(payload.token || "").trim();
      if (!APP_TOKEN) return send(res, 200, { ok: true }, setSession(res));
      const expected = APP_TOKEN;
      const same =
        supplied.length === expected.length && crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
      if (!same) return send(res, 401, { error: "jeton refusé" });
      // Une passkey existe : le jeton permet seulement d’ajouter celle de cet appareil.
      return send(res, 200, { ok: true, enroll: passkeyCount() > 0 }, setSession(res));
    }

    if (p === "/auth/passkey/register/options" && req.method === "POST") {
      if (!["full", "enroll"].includes(access(req, url))) return deny(req, res, url);
      const state = auth.load(DATA_DIR);
      const { host } = originOf(req);
      const options = auth.registrationOptions(state, host.split(":")[0], "christian", "Christian");
      rememberChallenge(options.challenge, "register");
      return send(res, 200, options);
    }

    if (p === "/auth/passkey/register/verify" && req.method === "POST") {
      if (!["full", "enroll"].includes(access(req, url))) return deny(req, res, url);
      const payload = await body(req);
      const state = auth.load(DATA_DIR);
      const { origin, host } = originOf(req);
      try {
        const client = JSON.parse(Buffer.from(payload.clientDataJSON, "base64url").toString("utf8"));
        if (!takeChallenge(client.challenge, "register")) return send(res, 400, { error: "challenge expiré" });
        const record = auth.verifyRegistration(
          state,
          DATA_DIR,
          host.split(":")[0],
          origin,
          payload.clientDataJSON,
          payload.attestationObject,
          client.challenge
        );
        PK.at = 0;
        return send(res, 200, { ok: true, id: record.id, passkeys: state.credentials.length }, setSession(res, {}, { kind: "pk" }));
      } catch (err) {
        return send(res, 400, { error: String((err && err.message) || err) });
      }
    }

    if (p === "/auth/passkey/login/options" && req.method === "POST") {
      const state = auth.load(DATA_DIR);
      if (!state.credentials.length) return send(res, 404, { error: "aucune passkey enregistrée" });
      const { host } = originOf(req);
      const options = auth.loginOptions(state, host.split(":")[0]);
      rememberChallenge(options.challenge, "login");
      return send(res, 200, options);
    }

    if (p === "/auth/passkey/login/verify" && req.method === "POST") {
      const payload = await body(req);
      const credential = payload.credential || payload;
      const state = auth.load(DATA_DIR);
      const { origin, host } = originOf(req);
      try {
        const client = JSON.parse(Buffer.from(credential.response.clientDataJSON, "base64url").toString("utf8"));
        if (!takeChallenge(client.challenge, "login")) return send(res, 400, { error: "challenge expiré" });
        auth.verifyLogin(state, DATA_DIR, host.split(":")[0], origin, credential, client.challenge);
        return send(res, 200, { ok: true }, setSession(res, {}, { kind: "pk" }));
      } catch (err) {
        return send(res, 400, { error: String((err && err.message) || err) });
      }
    }

    if (p === "/auth/logout" && req.method === "POST") {
      // Efface AUSSI hermy_token (posé par le lien ?token=) : sinon le rechargement reconnecte.
      return send(res, 200, { ok: true }, {
        "Set-Cookie": [
          "hermy_session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax",
          "hermy_token=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax",
        ],
      });
    }

    // ---------------------------------------------------------------- réglages (avant les GET /api/)
    if (p === "/api/prefs" && req.method === "POST") {
      if (!authed(req, url)) return deny(req, res, url);
      const payload = await body(req);
      if (!validPrefs(payload.prefs)) return send(res, 400, { error: "Réglages invalides." });
      const doc = { prefs: payload.prefs, updated: Date.now() };
      writeJson(PREFS, doc);
      return send(res, 200, doc);
    }

    // ---------------------------------------------------------------- dictée (avant les GET /api/)
    if (p === "/api/transcribe" && req.method === "POST") {
      if (!authed(req, url)) return deny(req, res, url);
      if (!String(req.headers["content-type"] || "").includes("audio/wav")) return send(res, 415, { error: "Format audio attendu : WAV." });
      if (!sttReady()) return send(res, 503, { error: "La dictée passe par ton Mac, qui ne répond pas en ce moment.", install: false });
      let audio;
      try {
        audio = await rawBody(req, 4e6);
      } catch {
        return send(res, 413, { error: "Enregistrement trop long." });
      }
      if (audio.length < 45 || audio.toString("latin1", 0, 4) !== "RIFF") return send(res, 400, { error: "Audio invalide." });
      const partial = url.searchParams.get("partial") === "1";
      if (partial && !liveReady()) return send(res, 503, { error: "Aperçu en direct indisponible." });
      const id = crypto.randomUUID();
      const result = await new Promise((resolve) => {
        const t = setTimeout(() => resolve({ error: "Le Mac n'a pas transcrit à temps." }), partial ? 10000 : 45000);
        STT.jobs.set(id, { audio: audio.toString("base64"), partial, taken: false, resolve: (r) => { clearTimeout(t); resolve(r); } });
        STT.queue.push(id);
        sttHandOut();
      });
      STT.jobs.delete(id);
      return result.error ? send(res, 504, result) : send(res, 200, result);
    }

    // ---------------------------------------------------------------- voix de lecture : le Mac la génère
    if (p === "/api/tts" && req.method === "POST") {
      if (!authed(req, url)) return deny(req, res, url);
      if (!ttsReady()) return send(res, 503, { error: "Voix naturelle indisponible : la voix de l'appareil prend le relais." });
      let payload;
      try {
        payload = await body(req);
      } catch {
        return send(res, 400, { error: "Requête invalide." });
      }
      const text = String(payload.text || "").slice(0, 4000).trim();
      if (!text) return send(res, 400, { error: "Rien à lire." });
      const voice = /^[A-Za-z]{2,3}-[A-Za-z]{2,4}-[A-Za-z0-9:-]{1,60}$/.test(String(payload.voice || "")) ? String(payload.voice) : "";
      const id = crypto.randomUUID();
      const result = await new Promise((resolve) => {
        const t = setTimeout(() => resolve({ error: "Le Mac n'a pas répondu à temps." }), 30000);
        STT.jobs.set(id, { kind: "tts", text, voice, taken: false, resolve: (r) => { clearTimeout(t); resolve(r); } });
        STT.queue.push(id);
        sttHandOut();
      });
      STT.jobs.delete(id);
      if (!result.audio) return send(res, 502, { error: result.error || "La voix n'a pas pu être générée." });
      return send(res, 200, Buffer.from(result.audio, "base64"), { "Content-Type": "audio/mpeg" });
    }

    // Moteur des agents (Réglages) : état d'Ollama et essais, demandés au Mac.
    if (p === "/api/moteur" || (p === "/api/moteur/test" && req.method === "POST")) {
      if (!authed(req, url)) return deny(req, res, url);
      if (!relayReady()) return send(res, 200, { offline: true, error: "Ton Mac ne répond pas en ce moment (endormi ?)." });
      let payload = {};
      if (req.method === "POST") {
        try {
          payload = await body(req);
        } catch {
          return send(res, 400, { error: "Requête invalide." });
        }
      }
      const test = p === "/api/moteur/test";
      const clean = test ? { agent: String(payload.agent || "").slice(0, 40), model: String(payload.model || "").slice(0, 120), kind: payload.kind === "speed" ? "speed" : "hermes" } : null;
      const id = crypto.randomUUID();
      const result = await new Promise((resolve) => {
        const t = setTimeout(() => resolve({ error: "Le Mac n'a pas répondu à temps." }), test ? 260000 : 10000);
        STT.jobs.set(id, { kind: test ? "moteur_test" : "moteur", payload: clean, taken: false, resolve: (r) => { clearTimeout(t); resolve(r); } });
        STT.queue.push(id);
        sttHandOut();
      });
      STT.jobs.delete(id);
      return send(res, 200, result.moteur || { ok: false, error: result.error || "Réponse vide du Mac." });
    }

    // Voix proposées (Réglages › Voix des agents) : demandées au Mac, gardées 30 min.
    if (p === "/api/tts/voices" && req.method === "GET") {
      if (!authed(req, url)) return deny(req, res, url);
      if (!ttsReady()) return send(res, 200, { ready: false, provider: null, default: null, voices: [] });
      if (VOICES_CACHE.data && Date.now() - VOICES_CACHE.at < 30 * 60000) return send(res, 200, VOICES_CACHE.data);
      const id = crypto.randomUUID();
      const result = await new Promise((resolve) => {
        const t = setTimeout(() => resolve({ error: "Le Mac n'a pas répondu à temps." }), 20000);
        STT.jobs.set(id, { kind: "voices", taken: false, resolve: (r) => { clearTimeout(t); resolve(r); } });
        STT.queue.push(id);
        sttHandOut();
      });
      STT.jobs.delete(id);
      if (!result.voices) return send(res, 200, { ready: false, provider: null, default: null, voices: [], error: result.error || "Liste des voix indisponible." });
      const v = result.voices;
      const data = {
        ready: !!v.ready,
        provider: typeof v.provider === "string" ? v.provider : null,
        default: typeof v.default === "string" ? v.default : null,
        voices: (Array.isArray(v.voices) ? v.voices : []).slice(0, 200).map((x) => ({
          name: String(x.name || "").slice(0, 80), gender: x.gender === "femme" ? "femme" : "homme", label: String(x.label || x.name || "").slice(0, 120),
        })),
      };
      if (data.ready) VOICES_CACHE.data = data, VOICES_CACHE.at = Date.now();
      return send(res, 200, data);
    }

    // ---------------------------------------------------------------- suivi santé (avant les GET /api/)
    if (p === "/api/sante" && req.method === "POST") {
      if (!authed(req, url)) return deny(req, res, url);
      const payload = await body(req);
      const patches = Array.isArray(payload.patches) ? payload.patches : [];
      const ok = patches.filter((x) => x && typeof x === "object" && SANTE_OPS.has(x.op) && JSON.stringify(x).length < 4000);
      if (!ok.length || patches.length > 20) return send(res, 400, { error: "Rien à enregistrer." });
      const st = getSante();
      for (const patch of ok) st.pending.push({ id: crypto.randomUUID(), patch, ts: new Date().toISOString() });
      st.pending = st.pending.slice(-200);
      writeJson(SANTE, st);
      return send(res, 200, { ok: true, saved: ok.length, doc: st.doc, pending: st.pending.map((x) => x.patch) });
    }

    // ---------------------------------------------------------------- décision (avant les GET /api/)
    if (p === "/api/decision" && req.method === "POST") {
      if (!authed(req, url)) return deny(req, res, url);
      const payload = await body(req);
      const id = Number(payload.id);
      const answer = payload.answer === "approve" || payload.answer === "reject" ? payload.answer : "";
      const via = payload.via === "voix" ? "voix" : "écran";
      const doc = getDecisions();
      const d = doc.decisions.find((x) => x.id === id);
      if (!d) return send(res, 404, { error: "Décision introuvable." });
      if (!answer) return send(res, 400, { error: "Réponse inconnue.", decision: d });
      if (d.status !== "pending" || doc.answers.some((a) => a.id === id)) {
        return send(res, 409, { error: "Cette décision a déjà été traitée.", decision: d });
      }
      if (answer === "approve" && d.level >= 3 && via === "voix") return send(res, 409, { error: "Cette action se confirme à l'écran.", decision: d });
      if (answer === "approve" && d.level >= 3 && !payload.confirm) return send(res, 409, { error: "Confirmation requise pour cette action.", decision: d });
      if (answer === "approve" && d.level >= 3 && passkeyCount()) {
        // Action sans retour : une passkey toute récente (moins de 2 min) est exigée.
        const s = readSess(req);
        if (!s || s.kind !== "pk" || Date.now() / 1000 - s.verified > 120)
          return send(res, 403, { error: "Confirme avec ta passkey.", stepup: true, decision: d });
      }
      doc.answers.push({ id, answer, confirm: !!payload.confirm, via, ts: new Date().toISOString() });
      writeJson(DECISIONS, doc);
      return send(res, 200, { ok: true, decision: { ...d, status: "queued", queuedAnswer: answer } });
    }

    // ---------------------------------------------------------------- chat entrant (avant les GET /api/)
    if (p === "/api/chat" && req.method === "POST") {
      if (!authed(req, url)) return deny(req, res, url);
      const payload = await body(req);
      const text = String(payload.text || "").trim();
      const agent = String(payload.agent || "").trim();
      if (!agent || !text) return send(res, 400, { error: "Agent ou message manquant." });
      if (text.length > 4000) return send(res, 400, { error: "Message trop long (4000 caractères max)." });
      // L'identifiant part jusqu'au Mac (hermes -p <agent>) : liste blanche = agents de l'instantané.
      const known = ((readJson(SNAPSHOT, null) || {}).agents || []).map((a) => a.id);
      if (known.length && !known.includes(agent)) return send(res, 400, { error: "Agent inconnu." });

      const chat = getChat();
      // Même contrat que server.py : un échange à la fois par agent.
      if (chat.items.some((i) => i.agent === agent && i.role === "agent" && i.status === "queued")) {
        return send(res, 409, { error: "Cet agent est déjà en train de répondre." });
      }
      const now = new Date().toISOString();
      const userMsg = { id: chat.next++, agent, role: "user", text, ts: now, status: "done", error: null };
      const agentMsg = { id: chat.next++, agent, role: "agent", text: "", prompt: text, ts: now, status: "queued", error: null };
      chat.items.push(userMsg, agentMsg);
      writeJson(CHAT, chat);
      chatWake();

      const headers = {};
      if (APP_TOKEN && url.searchParams.get("token") === APP_TOKEN && !passkeyCount())
        headers["Set-Cookie"] = TOKEN_COOKIE;
      return send(res, 200, { ok: true, id: agentMsg.id, agent }, headers);
    }

    // ---------------------------------------------------------------- API app
    if (p.startsWith("/api/") && req.method === "GET") {
      if (!authed(req, url)) return deny(req, res, url);

      if (p === "/api/prefs") return send(res, 200, getPrefs());
      if (p === "/api/decisions") return send(res, 200, decisionsView(getDecisions()));
      if (p === "/api/voice") {
        if (url.searchParams.get("warm") && sttReady()) {
          // barre ouverte : le Mac prépare sa dictée rapide (sans attendre de réponse)
          const id = crypto.randomUUID();
          const t = setTimeout(() => STT.jobs.delete(id), 15000);
          STT.jobs.set(id, { kind: "warm", taken: false, resolve: () => { clearTimeout(t); STT.jobs.delete(id); } });
          STT.queue.push(id);
          sttHandOut();
        }
        return send(res, 200, { server: sttReady(), live: liveReady(), tts: ttsReady(), where: "hôte" });
      }
      if (p === "/api/sante") {
        const st = getSante();
        return send(res, 200, { doc: st.doc, pending: st.pending.map((x) => x.patch) });
      }
      if (p === "/api/harness") return send(res, 200, getDecisions().harness || { agents: {}, levels: {} });
      if (p === "/api/traces") return send(res, 200, { traces: getDecisions().traces });
      const snap = readJson(SNAPSHOT, null);
      if (p === "/api/health") {
        return send(res, 200, {
          ok: true,
          hosted: true,
          snapshot: snap ? snap.received_at : null,
          age_s: snap ? Math.round((Date.now() - Date.parse(snap.received_at)) / 1000) : null,
        });
      }
      if (!snap) return send(res, 503, { error: "aucun instantané — le Mac n'a pas encore synchronisé" });

      if (p === "/api/agenda") {
        const start = url.searchParams.get("start") || new Date().toISOString().slice(0, 10);
        const days = Math.min(120, parseInt(url.searchParams.get("days") || "7", 10) || 7);
        const end = new Date(Date.parse(start + "T00:00:00"));
        end.setDate(end.getDate() + days);
        const endISO = end.toISOString().slice(0, 10);
        const events = (snap.events || []).filter((e) => e.date >= start && e.date < endISO);
        return send(res, 200, { start, days, events, range: snapRange(snap) });
      }

      if (p === "/api/day") {
        const day = url.searchParams.get("date") || new Date().toISOString().slice(0, 10);
        return send(res, 200, {
          date: day,
          events: (snap.events || []).filter((e) => e.date === day),
          items: (snap.journal || []).filter((i) => i.date === day),
          range: snapRange(snap),
        });
      }

      if (p === "/api/journal" || p === "/api/search") {
        const agent = url.searchParams.get("agent") || "all";
        const q = (url.searchParams.get("q") || "").toLowerCase();
        const since = url.searchParams.get("since") || "";
        const limit = Math.min(1000, parseInt(url.searchParams.get("limit") || "200", 10) || 200);
        let items = snap.journal || [];
        if (agent !== "all") items = items.filter((i) => i.agent === agent);
        if (since) items = items.filter((i) => i.date >= since);
        if (q) items = items.filter((i) => (i.text || "").toLowerCase().includes(q) || (i.title || "").toLowerCase().includes(q));
        return send(res, 200, { items: items.slice(0, limit), total: items.length });
      }

      if (p === "/api/agents") return send(res, 200, { agents: snap.agents || [] });

      if (p === "/api/session") return send(res, 200, { error: "conversation non disponible hors du Mac" });

      if (p === "/api/chat") {
        const agent = url.searchParams.get("agent") || "";
        const after = parseInt(url.searchParams.get("after") || "0", 10) || 0;
        const chat = getChat();
        const mine = chat.items.filter((i) => i.agent === agent);
        return send(res, 200, {
          agent,
          // « queued » est exposé comme « pending » (contrat de server.py) : le client
          // s'y arrête et n'avance jamais son curseur au-delà d'une réponse attendue.
          messages: mine.filter((i) => i.id > after).map((i) => {
            const d = new Date(i.ts);
            const p2 = (n) => String(n).padStart(2, "0");
            return {
              id: i.id,
              agent: i.agent,
              role: i.role,
              text: i.text,
              ts: i.ts,
              time: `${p2(d.getHours())}:${p2(d.getMinutes())}`,
              date: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`,
              status: i.status === "queued" ? "pending" : i.status,
              error: i.error,
              meta: i.meta || null,
            };
          }),
          busy: mine.some((i) => i.role === "agent" && i.status === "queued"),
        });
      }

      if (p === "/api/chat/overview") {
        const chat = getChat();
        return send(res, 200, { agents: chatOverview(chat.items, snap.agents) });
      }

      if (p === "/api/export") return send(res, 200, snap);

      return send(res, 404, { error: "route inconnue" });
    }

    // ---------------------------------------------------------------- statique
    let rel = p === "/" ? "index.html" : p.replace(/^\/+/, "");
    if (!path.extname(rel)) rel = "index.html";
    const target = path.resolve(STATIC_DIR, rel);
    if (!target.startsWith(STATIC_DIR + path.sep) && target !== path.join(STATIC_DIR, "index.html")) {
      return send(res, 403, { error: "forbidden" });
    }
    if (fs.existsSync(target) && fs.statSync(target).isFile()) {
      const data = fs.readFileSync(target);
      const headers = {
        "Content-Type": MIME[path.extname(target)] || "application/octet-stream",
        "Cache-Control": path.basename(target) === "index.html" ? "no-cache" : "public, max-age=300",
      };
      if (APP_TOKEN && url.searchParams.get("token") === APP_TOKEN && !passkeyCount()) {
        headers["Set-Cookie"] = TOKEN_COOKIE;
      }
      return send(res, 200, data, headers);
    }
    return send(res, 404, { error: "not found" });
  } catch (err) {
    console.error(`[hermy] ${req.method} ${p} :`, err);
    return send(res, 500, { error: "Erreur interne du serveur." });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Hermy hébergé sur :${PORT} (static ${STATIC_DIR}, data ${DATA_DIR})`);
  if (!SYNC_TOKEN) console.log("ATTENTION : SYNC_TOKEN vide — aucune synchronisation possible.");
  if (!APP_TOKEN) console.log("ATTENTION : APP_TOKEN vide — l'app est ouverte à tous.");
});
