#!/usr/bin/env python3
"""Hermy — interface unifiée : agenda de tous les calendriers + journal des agents.

Serveur HTTP sans dépendance externe (stdlib uniquement).
Lancer : python3 server.py [--port 8787]
"""
from __future__ import annotations

import gzip
import hmac
import json
import os
import re
import sqlite3
import subprocess
import sys
import threading
import time
import urllib.parse
from datetime import date, datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import harness  # noqa: E402  (orchestrateur, chartes, contrôle des actions, traces)
import stt  # noqa: E402  (dictée locale, whisper.cpp)
import tts  # noqa: E402  (voix de lecture naturelle, Google ou Azure)
import moteur  # noqa: E402  (modèle des agents : Hermes habituel ou Ollama local)
import sante  # noqa: E402  (suivi santé : relevés, charges, réglages)

HOME = Path.home()
HERMES = HOME / ".hermes"
ROOT = Path(__file__).resolve().parent
STATIC = ROOT / "static"
AGENDA_SCRIPT = HERMES / "scripts" / "agenda_today.sh"
PORT = int(os.environ.get("HERMY_PORT", "8787"))
TOKEN = os.environ.get("HERMY_TOKEN", "").strip()
# Écoute locale par défaut. Exposer au Wi-Fi exige HERMY_HOST=0.0.0.0 ET un HERMY_TOKEN.
HOST = os.environ.get("HERMY_HOST", "127.0.0.1").strip()
LOOPBACK = {"127.0.0.1", "localhost", "::1"}
MAX_BODY = 64 * 1024

AGENTS = [
    {"id": "hermy", "name": "Hermy", "role": "Coordination", "db": HERMES / "state.db", "initials": "H"},
    {"id": "finances", "name": "Félix", "role": "Finances", "db": HERMES / "profiles/finances/state.db", "initials": "F"},
    {"id": "pro", "name": "Prosper", "role": "Professionnel", "db": HERMES / "profiles/pro/state.db", "initials": "P"},
    {"id": "voiture", "name": "Victor", "role": "Voiture", "db": HERMES / "profiles/voiture/state.db", "initials": "V"},
    {"id": "immigration", "name": "Iris", "role": "Immigration", "db": HERMES / "profiles/immigration/state.db", "initials": "I"},
    {"id": "detente", "name": "Diane", "role": "Séries & ciné", "db": HERMES / "profiles/detente/state.db", "initials": "D"},
    {"id": "maison", "name": "Mireille", "role": "Maison", "db": HERMES / "profiles/maison/state.db", "initials": "M"},
    {"id": "relations", "name": "Raphaël", "role": "Proches & dates", "db": HERMES / "profiles/relations/state.db", "initials": "R"},
    {"id": "sante", "name": "Samuel", "role": "Santé & forme", "db": HERMES / "profiles/sante/state.db", "initials": "S"},
]
AGENT_BY_ID = {a["id"]: a for a in AGENTS}

BAD_STARTS = (
    "this turn did not complete",
    "erreur",
    "error:",
    "traceback",
)

# ----------------------------------------------------------------------------- calendrier


def parse_events(text: str, start: str) -> list[dict]:
    """Transforme la sortie texte de agenda_today.sh en événements structurés."""
    base = date.fromisoformat(start)
    events: list[dict] = []
    for line in text.splitlines():
        if not line.startswith("- "):
            continue
        parts = [p.strip() for p in line[2:].split(" | ")]
        head = parts[0]
        day = base
        m = re.match(r"^(\d{4}-\d{2}-\d{2})\s+(.*)$", head)
        if m:
            day = date.fromisoformat(m.group(1))
            head = m.group(2)
        all_day = head.startswith("Toute la journ")
        start_t = end_t = None
        tm = re.match(r"^(\d{2}:\d{2})-(\d{2}:\d{2})$", head)
        if tm:
            start_t, end_t = tm.groups()

        title = parts[1] if len(parts) > 1 else "(sans titre)"
        cal = loc = iso = teams = ""
        for p in parts[2:]:
            if p.startswith("calendrier: "):
                cal = p[len("calendrier: ") :]
            elif p.startswith("lieu: "):
                loc = p[len("lieu: ") :]
            elif p.startswith("debut_iso: "):
                iso = p[len("debut_iso: ") :]
            elif p.startswith("teams: "):
                teams = p[len("teams: ") :]

        events.append(
            {
                "id": f"{day.isoformat()}-{start_t or 'allday'}-{hash(title) & 0xFFFF}",
                "date": day.isoformat(),
                "start": start_t,
                "end": end_t,
                "allDay": all_day,
                "title": title.strip(),
                "calendar": cal,
                "location": loc,
                "startISO": iso,
                "teams": teams,
                "family": calendar_family(cal),
            }
        )
    events.sort(key=lambda e: (e["date"], "" if e["allDay"] else (e["start"] or "99:99")))
    return events


def calendar_family(name: str) -> str:
    n = name.lower()
    if "férié" in n or "holiday" in n or "anniversaire" in n:
        return "holiday"
    if "@" in n:
        return "perso"
    return "pro"


def fetch_events(start: str, days: int) -> tuple[list[dict], str | None]:
    try:
        proc = subprocess.run(
            [str(AGENDA_SCRIPT), start, str(days)],
            capture_output=True,
            text=True,
            timeout=45,
        )
        out = proc.stdout
        if not out.strip():
            return [], "lecture du calendrier impossible (aperçu non autorisé ?)"
        return parse_events(out, start), None
    except Exception as exc:  # pragma: no cover
        return [], f"calendrier indisponible : {exc}"


# ----------------------------------------------------------------------------- journal

_FEED_CACHE: dict[str, object] = {"at": 0.0, "items": []}
FEED_TTL = 45


def _connect(path: Path) -> sqlite3.Connection | None:
    if not path.exists():
        return None
    try:
        con = sqlite3.connect(f"file:{path}?mode=ro", uri=True, timeout=3)
        con.row_factory = sqlite3.Row
        return con
    except sqlite3.Error:
        return None


def clean_text(txt: str) -> str:
    """Normalise le texte. Le Markdown est conservé : le client le rend de façon sûre
    (tout est échappé, seules ses propres balises sont produites)."""
    txt = (txt or "").strip()
    txt = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", txt)  # images intégrées : non affichées
    txt = re.sub(r"\n{3,}", "\n\n", txt)
    return txt.strip()


def load_feed(force: bool = False) -> list[dict]:
    now = time.time()
    if not force and now - float(_FEED_CACHE["at"]) < FEED_TTL:
        return _FEED_CACHE["items"]  # type: ignore[return-value]

    items: list[dict] = []
    seen: set[tuple[str, str]] = set()
    for agent in AGENTS:
        con = _connect(agent["db"])
        if con is None:
            continue
        try:
            rows = con.execute(
                """
                SELECT m.timestamp, m.content, s.id AS session_id, s.source, s.title
                FROM messages m JOIN sessions s ON s.id = m.session_id
                WHERE m.role = 'assistant' AND m.content IS NOT NULL
                  AND length(trim(m.content)) >= 40
                ORDER BY m.timestamp DESC LIMIT 700
                """
            ).fetchall()
        except sqlite3.Error:
            rows = []
        finally:
            con.close()

        for row in rows:
            text = clean_text(harness.strip_for_journal("agent", row["content"]))
            low = text.lower()
            if len(text) < 40 or low.startswith(BAD_STARTS):
                continue
            key = (agent["id"], re.sub(r"\s+", " ", text)[:180])
            if key in seen:
                continue
            seen.add(key)
            ts = datetime.fromtimestamp(row["timestamp"]).astimezone()
            items.append(
                {
                    "agent": agent["id"],
                    "agentName": agent["name"],
                    "initials": agent["initials"],
                    "role": agent["role"],
                    "ts": ts.isoformat(timespec="seconds"),
                    "date": ts.date().isoformat(),
                    "time": ts.strftime("%H:%M"),
                    "source": row["source"] or "",
                    "session": row["session_id"],
                    "title": (row["title"] or "").strip(),
                    "text": text[:6000],
                }
            )
    items.sort(key=lambda i: i["ts"], reverse=True)
    _FEED_CACHE["at"] = now
    _FEED_CACHE["items"] = items
    return items


def agent_stats(feed: list[dict], days: int = 7) -> list[dict]:
    cutoff = (datetime.now().astimezone() - timedelta(days=days)).isoformat()
    stats = []
    for agent in AGENTS:
        mine = [i for i in feed if i["agent"] == agent["id"]]
        recent = [i for i in mine if i["ts"] >= cutoff]
        last = mine[0] if mine else None
        stats.append(
            {
                "id": agent["id"],
                "name": agent["name"],
                "role": agent["role"],
                "initials": agent["initials"],
                "total": len(mine),
                "week": len(recent),
                "last": (
                    {"ts": last["ts"], "date": last["date"], "text": last["text"][:180]}
                    if last
                    else None
                ),
            }
        )
    stats.sort(key=lambda s: s["week"], reverse=True)
    return stats


def _is_noise_user(text: str) -> bool:
    """Écarte les messages techniques injectés (compétences, préambules de cron)."""
    t = text.strip().lower()
    if t.startswith("[important") or t.startswith("[system"):
        return True
    if "the full skill content is loaded below" in t:
        return True
    if t.startswith("name:") and "description:" in t[:800]:
        return True
    if "user's style contract" in t:
        return True
    return False


def session_messages(agent_id: str, session_id: str) -> dict:
    agent = AGENT_BY_ID.get(agent_id)
    if not agent:
        return {"error": "agent inconnu"}
    con = _connect(agent["db"])
    if con is None:
        return {"error": "base introuvable"}
    try:
        rows = con.execute(
            """
            SELECT role, content, timestamp FROM messages
            WHERE session_id = ? AND role IN ('user','assistant')
              AND content IS NOT NULL AND length(trim(content)) > 0
            ORDER BY id ASC
            """,
            (session_id,),
        ).fetchall()
    finally:
        con.close()
    msgs = []
    for r in rows:
        text = clean_text(harness.strip_for_journal(r["role"], r["content"]))
        if not text or text.lower().startswith(BAD_STARTS):
            continue
        if r["role"] == "user" and _is_noise_user(text):
            continue
        if r["role"] == "user" and len(text) > 3000:
            text = text[:3000].rstrip() + " […]"
        msgs.append(
            {
                "role": r["role"],
                "text": text[:8000],
                "time": datetime.fromtimestamp(r["timestamp"]).astimezone().strftime("%Y-%m-%d %H:%M"),
            }
        )
    return {"agent": agent["name"], "session": session_id, "messages": msgs}


# ----------------------------------------------------------------------------- chat

CHAT_DB = ROOT / "data" / "chat.db"
PREFS_FILE = ROOT / "data" / "prefs.json"  # réglages partagés entre appareils (calendriers…)
PREFS_LOCK = threading.Lock()


def read_prefs() -> dict:
    try:
        data = json.loads(PREFS_FILE.read_text(encoding="utf-8"))
        if isinstance(data, dict) and isinstance(data.get("prefs"), dict):
            return {"prefs": data["prefs"], "updated": int(data.get("updated") or 0)}
    except (OSError, ValueError):
        pass
    return {"prefs": {}, "updated": 0}


def write_prefs(prefs: dict, updated: int | None = None) -> dict:
    """Écriture atomique (fichier temporaire puis renommage)."""
    doc = {"prefs": prefs, "updated": int(updated if updated is not None else time.time() * 1000)}
    with PREFS_LOCK:
        PREFS_FILE.parent.mkdir(parents=True, exist_ok=True)
        tmp = PREFS_FILE.with_suffix(".tmp")
        tmp.write_text(json.dumps(doc, ensure_ascii=False), encoding="utf-8")
        tmp.replace(PREFS_FILE)
    return doc
HERMES_BIN = HERMES / "hermes-agent" / "venv" / "bin" / "hermes"
CHAT_BUSY: set[str] = set()
CHAT_LOCK = threading.Lock()
CHAT_TIMEOUT = 300
MAX_MESSAGE = 4000


def chat_db() -> sqlite3.Connection:
    CHAT_DB.parent.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(CHAT_DB, timeout=10)
    con.row_factory = sqlite3.Row
    con.execute(
        """CREATE TABLE IF NOT EXISTS chat (
               id INTEGER PRIMARY KEY AUTOINCREMENT,
               agent TEXT NOT NULL,
               role TEXT NOT NULL,
               text TEXT NOT NULL,
               ts REAL NOT NULL,
               status TEXT NOT NULL DEFAULT 'done',
               error TEXT
           )"""
    )
    if "meta" not in {r[1] for r in con.execute("PRAGMA table_info(chat)")}:
        con.execute("ALTER TABLE chat ADD COLUMN meta TEXT")  # réponses attribuées (harness)
    con.commit()
    return con


def _meta(raw: str | None) -> dict | None:
    try:
        return json.loads(raw) if raw else None
    except ValueError:
        return None


def chat_rows(agent: str, after: int = 0, limit: int = 200) -> list[dict]:
    con = chat_db()
    try:
        rows = con.execute(
            "SELECT * FROM chat WHERE agent = ? AND id > ? ORDER BY id ASC LIMIT ?",
            (agent, after, limit),
        ).fetchall()
    finally:
        con.close()
    return [
        {
            "id": r["id"],
            "agent": r["agent"],
            "role": r["role"],
            "text": r["text"],
            "ts": datetime.fromtimestamp(r["ts"]).astimezone().isoformat(timespec="seconds"),
            "time": datetime.fromtimestamp(r["ts"]).astimezone().strftime("%H:%M"),
            "date": datetime.fromtimestamp(r["ts"]).astimezone().date().isoformat(),
            "status": r["status"],
            "error": r["error"],
            "meta": _meta(r["meta"]),
        }
        for r in rows
    ]


def chat_overview() -> list[dict]:
    """Dernier échange par agent + compteur, pour la liste des conversations."""
    con = chat_db()
    try:
        rows = con.execute(
            "SELECT agent, COUNT(*) AS n, MAX(ts) AS last FROM chat WHERE role = 'user' GROUP BY agent"
        ).fetchall()
    finally:
        con.close()
    seen = {r["agent"]: {"n": r["n"], "last": r["last"]} for r in rows}
    out = []
    for a in AGENTS:
        info = seen.get(a["id"])
        last = None
        if info:
            con = chat_db()
            try:
                row = con.execute(
                    "SELECT text, ts, role FROM chat WHERE agent = ? ORDER BY id DESC LIMIT 1", (a["id"],)
                ).fetchone()
            finally:
                con.close()
            if row:
                last = {
                    "text": clean_text(row["text"])[:160],
                    "ts": datetime.fromtimestamp(row["ts"]).astimezone().isoformat(timespec="seconds"),
                    "role": row["role"],
                }
        out.append(
            {
                "id": a["id"],
                "name": a["name"],
                "role": a["role"],
                "initials": a["initials"],
                "avatar": f"/avatars/{a['id']}.jpg",
                "count": info["n"] if info else 0,
                "last": last,
                "busy": a["id"] in CHAT_BUSY,
            }
        )
    out.sort(key=lambda x: (x["last"] or {}).get("ts") or "", reverse=True)
    return out


def _run_hermes(cmd: list[str], local: bool = False, timeout: int = CHAT_TIMEOUT) -> tuple[str, str, str | None]:
    env = {k: v for k, v in os.environ.items() if k != "PYTHONPATH"}
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, env=env, cwd=str(HOME))
        raw = proc.stdout or ""
        if local:
            raw = moteur.clean_output(raw)
        out = "\n".join(l for l in raw.splitlines() if not l.startswith("hermes:"))
        text = clean_text(out).strip()
        if not text or (local and proc.returncode != 0):
            return "error", "", (proc.stderr or proc.stdout or "réponse vide").strip()[-400:]
        return "done", text, None
    except subprocess.TimeoutExpired:
        return "error", "", f"délai dépassé — l'agent n'a pas répondu en {timeout // 60} minutes."
    except Exception as exc:  # noqa: BLE001
        return "error", "", f"{type(exc).__name__}: {exc}"


def run_agent_once(agent_id: str, prompt: str) -> tuple[str, str, str | None]:
    """Exécute un agent en one-shot et renvoie (statut, texte, erreur).
    Modèle local choisi dans Réglages › Moteur des agents : essayé d'abord, le modèle habituel en secours."""
    model = moteur.engine_for(agent_id, read_prefs()["prefs"])
    if model:
        t0 = time.time()
        res = _run_hermes(moteur.hermes_cmd(str(HERMES_BIN), agent_id, prompt, model), local=True, timeout=240)
        moteur.note(agent_id, model, res[0] == "done", int((time.time() - t0) * 1000), res[2], res[0] != "done")
        if res[0] == "done":
            return res
    return _run_hermes(moteur.hermes_cmd(str(HERMES_BIN), agent_id, prompt, None))


def moteur_test(payload: dict) -> dict:
    """Essai d'un modèle local : vitesse brute (Ollama seul) ou réponse complète de l'agent (Hermes)."""
    agent = str(payload.get("agent") or "hermy")
    model = str(payload.get("model") or "")
    if agent not in AGENT_BY_ID or not moteur.MODEL_RE.fullmatch(model):
        return {"ok": False, "error": "Agent ou modèle invalide."}
    if payload.get("kind") == "speed":
        return moteur.speed(model)
    t0 = time.time()
    st, text, err = _run_hermes(moteur.hermes_cmd(str(HERMES_BIN), agent, "Réponds uniquement par le mot : prêt.", model), local=True, timeout=240)
    ms = int((time.time() - t0) * 1000)
    moteur.note(agent, model, st == "done", ms, err, False)
    return {"ok": st == "done", "ms": ms, "text": text[:200], "error": None if st == "done" else moteur.friendly(err or "")}


def recover_pending() -> None:
    """Au démarrage, aucune réponse n'est en cours : toute ligne 'pending' est orpheline.

    Sans ce nettoyage, le client (qui s'arrête au premier 'pending') ne montrerait
    plus jamais la suite de la conversation de cet agent.
    """
    con = chat_db()
    try:
        con.execute(
            "UPDATE chat SET status = 'error', error = ? WHERE status = 'pending'",
            ("Réponse interrompue : le serveur a redémarré. Renvoie le message.",),
        )
        con.commit()
    finally:
        con.close()


def _write_row(row_id: int, text: str, status: str, err: str | None, meta: dict | None) -> None:
    con = chat_db()
    try:
        con.execute(
            "UPDATE chat SET text = ?, status = ?, error = ?, meta = ? WHERE id = ?",
            (text, status, err, json.dumps(meta, ensure_ascii=False) if meta else None, row_id),
        )
        con.commit()
    finally:
        con.close()


def handle_message(agent_id: str, text: str, on_update=None, origin: str = "local", ref: dict | None = None) -> dict:
    """Une demande passe toujours par le harness : orchestrateur, cadre, contrôle, traces."""
    return harness.process(agent_id, text, run_agent_once, set(AGENT_BY_ID), on_update, origin, ref)


def _reply_worker(agent_id: str, prompt: str, row_id: int) -> None:
    res = {"text": "", "status": "error", "error": "Erreur interne du serveur.", "meta": None}

    def partial(r: dict) -> None:  # réponses partielles : la ligne reste « pending » jusqu'au bout
        _write_row(row_id, r["text"], "pending", None, r["meta"])

    try:
        res = handle_message(agent_id, prompt, partial, "local", {"thread": agent_id, "row": row_id})
    finally:
        # La ligne est mise à jour AVANT de libérer l'agent : jamais « libre » avec un 'pending'.
        try:
            _write_row(row_id, res["text"], "error" if res["status"] == "pending" else res["status"], res["error"], res["meta"])
        finally:
            CHAT_BUSY.discard(agent_id)


def chat_send(agent_id: str, text: str) -> int:
    con = chat_db()
    try:
        con.execute(
            "INSERT INTO chat (agent, role, text, ts, status) VALUES (?, 'user', ?, ?, 'done')",
            (agent_id, text, time.time()),
        )
        cur = con.execute(
            "INSERT INTO chat (agent, role, text, ts, status) VALUES (?, 'agent', '', ?, 'pending')",
            (agent_id, time.time()),
        )
        row_id = int(cur.lastrowid)
        con.commit()
    finally:
        con.close()
    CHAT_BUSY.add(agent_id)
    threading.Thread(target=_reply_worker, args=(agent_id, text, row_id), daemon=True).start()
    return row_id


# ----------------------------------------------------------------------------- HTTP


class Handler(BaseHTTPRequestHandler):
    server_version = "Hermy/0.1"

    def log_message(self, fmt, *args):  # silence par défaut
        if os.environ.get("HERMY_VERBOSE"):
            sys.stderr.write("%s %s\n" % (self.address_string(), fmt % args))

    # -- helpers ------------------------------------------------------------
    def _maybe_gzip(self, body: bytes, mime: str) -> bytes:
        """Compresse le texte (JSON, HTML, CSS, JS) si le client l’accepte."""
        if len(body) < 1024 or "gzip" not in (self.headers.get("Accept-Encoding") or ""):
            return body
        if not (mime.startswith("text/") or "json" in mime or "javascript" in mime or "svg" in mime):
            return body
        self._gzipped = True
        return gzip.compress(body, compresslevel=6)

    def _send(self, status: int, body: bytes, mime: str, cache: str) -> None:
        self._gzipped = False
        body = self._maybe_gzip(body, mime)
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache)
        self.send_header("Vary", "Accept-Encoding")
        if self._gzipped:
            self.send_header("Content-Encoding", "gzip")
        self._security_headers()
        if getattr(self, "_set_cookie", False):
            self.send_header("Set-Cookie", f"hermy_token={TOKEN}; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly")
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self._send(status, body, "application/json; charset=utf-8", "no-store")

    def send_file(self, path: Path, cache: str = "no-cache"):
        if not path.exists() or not path.is_file():
            self.send_json({"error": "not found"}, 404)
            return
        mime = {
            ".html": "text/html; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".js": "text/javascript; charset=utf-8",
            ".json": "application/json; charset=utf-8",
            ".webmanifest": "application/manifest+json; charset=utf-8",
            ".png": "image/png",
            ".jpg": "image/jpeg",
            ".svg": "image/svg+xml",
            ".ico": "image/x-icon",
        }.get(path.suffix, "application/octet-stream")
        self._send(200, path.read_bytes(), mime, cache)

    def _security_headers(self) -> None:
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob: data:; "
            "object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
        )
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")

    def _host(self) -> str:
        return (self.headers.get("Host") or "").rsplit(":", 1)[0].strip("[]").lower()

    def _auth_ok(self, qs) -> bool:
        if not TOKEN:
            # Sans jeton, seul le Mac lui-même est admis (garde-fou contre le rebinding DNS).
            return self._host() in LOOPBACK
        same = lambda v: bool(v) and hmac.compare_digest(v.encode(), TOKEN.encode())
        if same(qs.get("token", [""])[0]):
            self._set_cookie = True
            return True
        header = (self.headers.get("Authorization") or "").removeprefix("Bearer ").strip()
        jar = dict(
            p.strip().split("=", 1) for p in (self.headers.get("Cookie") or "").split(";") if "=" in p
        )
        return same(header) or same(jar.get("hermy_token", ""))

    def _origin_ok(self) -> bool:
        """Refuse les POST venus d'une autre origine (CSRF depuis une page web quelconque)."""
        origin = self.headers.get("Origin")
        if origin and urllib.parse.urlparse(origin).netloc != (self.headers.get("Host") or ""):
            return False
        return "application/json" in (self.headers.get("Content-Type") or "")

    # -- routes -------------------------------------------------------------
    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        if not self._auth_ok(qs):
            self.send_json({"error": "jeton requis"}, 401)
            return

        try:
            if path == "/api/prefs":
                self.send_json(read_prefs())
                return
            if path == "/api/health":
                self.send_json({"ok": True, "agents": len(AGENTS), "time": datetime.now().isoformat()})
                return

            if path == "/api/agenda":
                start = qs.get("start", [date.today().isoformat()])[0]
                try:
                    days = max(1, min(120, int(qs.get("days", ["7"])[0])))
                except ValueError:
                    days = 7
                events, err = fetch_events(start, days)
                self.send_json({"start": start, "days": days, "events": events, "error": err})
                return

            if path == "/api/journal":
                feed = load_feed()
                agent = qs.get("agent", ["all"])[0]
                q = qs.get("q", [""])[0].strip().lower()
                since = qs.get("since", [""])[0]
                try:
                    limit = max(1, min(1000, int(qs.get("limit", ["120"])[0])))
                except ValueError:
                    limit = 120
                items = feed
                if agent and agent != "all":
                    items = [i for i in items if i["agent"] == agent]
                if since:
                    items = [i for i in items if i["date"] >= since]
                if q:
                    items = [i for i in items if q in i["text"].lower() or q in i["title"].lower()]
                self.send_json({"items": items[:limit], "total": len(items)})
                return

            if path == "/api/day":
                day = qs.get("date", [date.today().isoformat()])[0]
                events, err = fetch_events(day, 1)
                feed = load_feed()
                items = [i for i in feed if i["date"] == day]
                self.send_json({"date": day, "events": events, "items": items, "error": err})
                return

            if path == "/api/agents":
                feed = load_feed()
                self.send_json({"agents": agent_stats(feed)})
                return

            if path == "/api/session":
                agent = qs.get("agent", [""])[0]
                session = qs.get("session", [""])[0]
                self.send_json(session_messages(agent, session))
                return

            if path == "/api/chat":
                agent = qs.get("agent", [""])[0]
                if agent not in AGENT_BY_ID:
                    self.send_json({"error": "agent inconnu"}, 400)
                    return
                try:
                    after = int(qs.get("after", ["0"])[0])
                except ValueError:
                    after = 0
                self.send_json(
                    {
                        "agent": agent,
                        "name": AGENT_BY_ID[agent]["name"],
                        "messages": chat_rows(agent, after),
                        "busy": agent in CHAT_BUSY,
                    }
                )
                return

            if path == "/api/chat/overview":
                self.send_json({"agents": chat_overview()})
                return

            if path == "/api/sante":
                self.send_json({"doc": sante.merged(), "pending": []})
                return

            if path == "/api/voice":
                if qs.get("warm"):
                    threading.Thread(target=stt.warm, daemon=True).start()  # barre ouverte : on prépare la dictée
                self.send_json({"server": stt.status()["ready"], "live": stt.live_ready(), "tts": tts.status()["ready"], "where": "mac"})
                return

            if path == "/api/moteur":
                prefs = read_prefs()["prefs"]
                self.send_json({"ollama": moteur.ollama_info(), "engines": prefs.get("engines") or {}, "last": moteur.last()})
                return

            if path == "/api/tts/voices":
                try:
                    self.send_json(tts.catalog())
                except Exception as e:  # noqa: BLE001
                    msg = str(e) if isinstance(e, RuntimeError) else "Liste des voix indisponible."
                    self.send_json({"ready": False, "provider": None, "default": None, "voices": [], "error": msg})
                return

            if path == "/api/harness":
                self.send_json(harness.public(set(AGENT_BY_ID)))
                return

            if path == "/api/decisions":
                items = harness.list_decisions(40)
                self.send_json({"decisions": items, "pending": sum(1 for d in items if d["status"] == "pending")})
                return

            if path == "/api/traces":
                self.send_json({"traces": harness.list_traces(60)})
                return

            if path == "/api/export":
                start = qs.get("start", [date.today().isoformat()])[0]
                try:
                    days = max(1, min(120, int(qs.get("days", ["60"])[0])))
                except ValueError:
                    days = 60
                events, err = fetch_events(start, days)
                feed = load_feed()[:800]
                self.send_json(
                    {
                        "generated_at": datetime.now().astimezone().isoformat(timespec="seconds"),
                        "start": start,
                        "days": days,
                        "error": err,
                        "events": events,
                        "journal": feed,
                        "agents": agent_stats(feed),
                    }
                )
                return

            if path == "/api/search":
                q = qs.get("q", [""])[0].strip().lower()
                if not q:
                    self.send_json({"items": []})
                    return
                feed = load_feed()
                hits = [i for i in feed if q in i["text"].lower() or q in i["title"].lower()]
                self.send_json({"items": hits[:120], "total": len(hits)})
                return

            # fichiers statiques
            rel = path.lstrip("/") or "index.html"
            if rel == "index.html" or "." not in Path(rel).name:
                rel = "index.html"  # SPA : toutes les routes rendent index.html
            target = (STATIC / rel).resolve()
            if STATIC.resolve() not in target.parents and target != STATIC.resolve():
                self.send_json({"error": "forbidden"}, 403)
                return
            self.send_file(target)
        except (BrokenPipeError, ConnectionResetError):
            pass  # le navigateur a quitté la page pendant l’envoi : rien à signaler
        except Exception as exc:  # pragma: no cover
            print(f"[hermy] erreur sur {self.path}: {exc!r}", file=sys.stderr)
            try:
                self.send_json({"error": "Erreur interne du serveur."}, 500)
            except (BrokenPipeError, ConnectionResetError):
                pass

    def _transcribe(self, qs) -> None:
        """POST /api/transcribe : un WAV 16 kHz mono, transcrit ici même (rien ne sort du Mac)."""
        origin = self.headers.get("Origin")
        if origin and urllib.parse.urlparse(origin).netloc != (self.headers.get("Host") or ""):
            self.send_json({"error": "Requête refusée (origine)."}, 403)
            return
        if not self._auth_ok(qs):
            self.send_json({"error": "jeton requis"}, 401)
            return
        if "audio/wav" not in (self.headers.get("Content-Type") or ""):
            self.send_json({"error": "Format audio attendu : WAV."}, 415)
            return
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 44 or length > stt.MAX_WAV:
            self.send_json({"error": "Enregistrement vide ou trop long."}, 400)
            return
        wav = self.rfile.read(length)
        if not stt.status()["ready"]:
            self.send_json({"error": "La dictée n'est pas installée sur le Mac.", "install": True}, 503)
            return
        try:
            self.send_json({"text": stt.transcribe(wav, partial=bool(qs.get("partial")))})
        except RuntimeError as e:
            self.send_json({"error": str(e)}, 502)
        except Exception:  # noqa: BLE001
            self.send_json({"error": "La transcription a échoué."}, 500)

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        qs = urllib.parse.parse_qs(parsed.query)
        if parsed.path == "/api/transcribe":
            self._transcribe(qs)
            return
        if not self._origin_ok():
            self.send_json({"error": "Requête refusée (origine ou format)."}, 403)
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
            if length > MAX_BODY:
                raise ValueError("trop long")
            payload = json.loads(self.rfile.read(length) or b"{}")
        except Exception:
            self.send_json({"error": "JSON invalide."}, 400)
            return

        if parsed.path == "/auth/token":
            # Même contrat que le jumeau Node : l'écran d'accès poste ici.
            supplied = str(payload.get("token") or "").strip()
            if TOKEN and not hmac.compare_digest(supplied.encode(), TOKEN.encode()):
                self.send_json({"error": "Jeton refusé."}, 401)
                return
            self._set_cookie = bool(TOKEN)
            self.send_json({"ok": True})
            return

        if not self._auth_ok(qs):
            self.send_json({"error": "Jeton requis."}, 401)
            return
        if parsed.path == "/api/moteur/test":
            self.send_json(moteur_test(payload))
            return
        if parsed.path == "/api/tts":
            text = str(payload.get("text") or "")[:4000]
            voice = str(payload.get("voice") or "")[:80] or None
            if not tts.status()["ready"]:
                self.send_json({"error": "Voix naturelle non configurée."}, 503)
                return
            try:
                self._send(200, tts.synthesize(text, voice), "audio/mpeg", "no-store")
            except RuntimeError as e:
                self.send_json({"error": str(e)}, 502)
            except Exception:  # noqa: BLE001
                self.send_json({"error": "La voix n'a pas pu être générée."}, 500)
            return
        if parsed.path == "/api/prefs":
            prefs = payload.get("prefs")
            if not isinstance(prefs, dict) or len(json.dumps(prefs)) > 32_000:
                self.send_json({"error": "Réglages invalides."}, 400)
                return
            self.send_json(write_prefs(prefs))
            return
        if parsed.path == "/api/sante":
            patches = payload.get("patches")
            if not isinstance(patches, list) or not patches or len(patches) > 20:
                self.send_json({"error": "Rien à enregistrer."}, 400)
                return
            ok = [sante.apply(p) for p in patches if isinstance(p, dict)]
            if not any(ok):
                self.send_json({"error": "Valeur hors limites ou incomplète : rien n'a été enregistré."}, 422)
                return
            self.send_json({"ok": True, "saved": sum(ok), "doc": sante.merged(), "pending": []})
            return
        if parsed.path == "/api/decision":
            try:
                did = int(payload.get("id"))
            except (TypeError, ValueError):
                self.send_json({"error": "Décision inconnue."}, 400)
                return
            response = str(payload.get("answer") or "")
            via = "voix" if payload.get("via") == "voix" else "écran"
            ok, msg, d = harness.answer(did, response, run_agent_once, bool(payload.get("confirm")), via)
            if not ok:
                self.send_json({"error": msg, "decision": d}, 409 if d else 404)
                return
            self.send_json({"ok": True, "decision": d})
            return
        if parsed.path != "/api/chat":
            self.send_json({"error": "Route inconnue."}, 404)
            return

        agent = str(payload.get("agent") or "").strip()
        text = str(payload.get("text") or "").strip()
        if agent not in AGENT_BY_ID:
            self.send_json({"error": "agent inconnu"}, 400)
            return
        if not text:
            self.send_json({"error": "message vide"}, 400)
            return
        if len(text) > MAX_MESSAGE:
            self.send_json({"error": f"message trop long ({MAX_MESSAGE} caractères max)"}, 400)
            return
        with CHAT_LOCK:  # vérifier-puis-réserver de façon atomique (serveur multithread)
            busy = agent in CHAT_BUSY
            if not busy:
                CHAT_BUSY.add(agent)
        if busy:
            self.send_json({"error": "Cet agent est déjà en train de répondre."}, 409)
            return

        try:
            row_id = chat_send(agent, text)
        except Exception:
            CHAT_BUSY.discard(agent)
            raise
        self.send_json({"ok": True, "id": row_id, "agent": agent})


def main():
    port = PORT
    if "--port" in sys.argv:
        port = int(sys.argv[sys.argv.index("--port") + 1])
    if HOST not in LOOPBACK and not TOKEN:
        sys.exit("HERMY_HOST expose Hermy au réseau : définis d'abord HERMY_TOKEN dans .env.")
    srv = ThreadingHTTPServer((HOST, port), Handler)
    recover_pending()  # après le bind : une 2e instance (port occupé) ne touche pas aux réponses en cours
    harness.recover()
    print(f"Hermy écoute sur http://{HOST}:{port}")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        srv.shutdown()


if __name__ == "__main__":
    main()
