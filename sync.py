#!/usr/bin/env python3
"""Pousse l'agenda/le journal vers l'app hébergée et relaie les messages des agents.

Le Mac reste la source de vérité : EventKit et les agents ne peuvent pas tourner
sur un hébergement mutualisé. Ce script fait le pont.

Usage :
    python3 sync.py                 # un cycle (push + relève), pour cron
    python3 sync.py --loop          # boucle continue (push 120 s, file 4 s)
    python3 sync.py --push          # instantané seulement

Variables (.env à la racine du projet) :
    HERMY_REMOTE_URL   https://hermy.exemple.com
    HERMY_SYNC_TOKEN   jeton partagé avec l'hôte
"""
from __future__ import annotations

import base64
import http.client
import json
import os
import socket
import ssl
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

import server  # noqa: E402  (réutilise les fonctions de collecte)

URL = (os.environ.get("HERMY_REMOTE_URL") or "").rstrip("/")
TOKEN = (os.environ.get("HERMY_SYNC_TOKEN") or "").strip()
INTERVAL_PUSH = int(os.environ.get("HERMY_SYNC_PUSH", "120"))
INTERVAL_QUEUE = int(os.environ.get("HERMY_SYNC_QUEUE", "4"))


def _doh_lookup(host: str) -> str | None:
    """Résout un nom via DNS-over-HTTPS (Cloudflare), quand le résolveur local échoue."""
    query = urllib.parse.urlencode({"name": host, "type": "A"})
    req = urllib.request.Request(
        f"https://cloudflare-dns.com/dns-query?{query}",
        headers={"Accept": "application/dns-json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode() or "{}")
    except Exception:
        return None
    for answer in data.get("Answer", []):
        if answer.get("type") == 1:
            return str(answer.get("data"))
    return None


def _call_via_ip(method: str, path: str, payload: dict | None, timeout: int, ip: str) -> dict:
    parsed = urllib.parse.urlparse(URL)
    host = parsed.hostname or ""
    ctx = ssl.create_default_context()
    conn = http.client.HTTPSConnection(host, timeout=timeout, context=ctx)
    conn.sock = ctx.wrap_socket(
        socket.create_connection((ip, parsed.port or 443), timeout=timeout),
        server_hostname=host,
    )
    body = None if payload is None else json.dumps(payload).encode()
    headers = {
        "Authorization": f"Bearer {TOKEN}",
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Host": host,
        "User-Agent": "HermySync/1.0",
    }
    conn.request(method, path, body=body, headers=headers)
    resp = conn.getresponse()
    raw = resp.read().decode() or "{}"
    conn.close()
    return json.loads(raw)


def call(path: str, payload: dict | None = None, timeout: int = 60) -> dict:
    data = None if payload is None else json.dumps(payload).encode()
    req = urllib.request.Request(
        URL + path,
        data=data,
        method="POST" if payload is not None else "GET",
        headers={
            "Authorization": f"Bearer {TOKEN}",
            "Content-Type": "application/json",
            "Accept": "application/json",
            "User-Agent": "HermySync/1.0",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            body = resp.read().decode() or "{}"
    except urllib.error.URLError as exc:
        if not isinstance(getattr(exc, "reason", None), socket.gaierror):
            raise
        host = urllib.parse.urlparse(URL).hostname or ""
        ip = _doh_lookup(host)
        if not ip:
            raise
        print(f"DNS local en échec pour {host} — repli sur {ip} (DoH)")
        return _call_via_ip("POST" if payload is not None else "GET", path, payload, timeout, ip)
    return json.loads(body)


# Fenêtre poussée : le mois écoulé (hier, début du mois affiché) + 3 mois devant.
SNAP_BACK, SNAP_DAYS = 31, 120


def push_snapshot() -> dict:
    start = (date.today() - timedelta(days=SNAP_BACK)).isoformat()
    events, err = server.fetch_events(start, SNAP_DAYS)
    feed = server.load_feed(force=True)[:800]
    snapshot = {
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "start": start,
        "days": SNAP_DAYS,
        "error": err,
        "events": events,
        "journal": feed,
        "agents": server.agent_stats(feed),
    }
    res = call("/sync/snapshot", snapshot)
    print(f"instantané poussé : {res.get('events')} événements, {res.get('journal')} messages")
    return res


# Réponses calculées mais pas encore accusées par l'hôte : si /sync/reply échoue,
# on renvoie la même réponse au cycle suivant au lieu de relancer l'agent (effets de bord).
_UNSENT: dict[int, dict] = {}


def drain_queue() -> int:
    data = call("/sync/pending")
    pending = data.get("messages") or []
    for msg in pending:
        mid = msg["id"]
        reply = _UNSENT.get(mid)
        if reply is None:
            agent = msg.get("agent", "")
            prompt = msg.get("text", "")
            if agent not in server.AGENT_BY_ID:  # jamais d'argument arbitraire vers « hermes -p »
                reply = {"id": mid, "text": "", "status": "error", "error": "Agent inconnu."}
            else:
                print(f"→ {agent}: {prompt[:60]}")
                # Même parcours qu'en local : orchestrateur, cadre, contrôle des actions, traces.
                res = server.handle_message(agent, prompt, None, "remote", {"thread": agent, "remote": mid})
                status = "error" if res["status"] == "pending" else res["status"]
                reply = {"id": mid, "text": res["text"], "status": status, "error": res["error"], "meta": res["meta"]}
                print(f"← {agent}: {status} ({len(res['text'])} car.)")
            _UNSENT[mid] = reply
        call("/sync/reply", reply, timeout=90)
        _UNSENT.pop(mid, None)
    return len(pending)


# ----------------------------------------------------------------------------- chat en direct
# L'hôte retient la requête du Mac jusqu'à ce qu'un message arrive (réponse en ~0,1 s au lieu
# d'attendre le prochain cycle de 4 s) ; chaque message est traité dans son propre fil, avec ses
# étapes envoyées au fur et à mesure (« Diane prépare sa réponse… »), puis la réponse finale.
_INFLIGHT: set[int] = set()
_INFLIGHT_LOCK = threading.Lock()


def _answer_remote(msg: dict) -> None:
    mid = msg["id"]
    try:
        reply = _UNSENT.get(mid)
        if reply is None:
            agent, prompt = msg.get("agent", ""), msg.get("text", "")
            if agent not in server.AGENT_BY_ID:  # jamais d'argument arbitraire vers « hermes -p »
                reply = {"id": mid, "text": "", "status": "error", "error": "Agent inconnu."}
            else:
                print(f"→ {agent}: {prompt[:60]}")
                last = {"at": 0.0}

                def progress(r: dict) -> None:
                    if time.time() - last["at"] < 0.5:
                        return
                    last["at"] = time.time()
                    try:
                        call("/sync/reply", {"id": mid, "text": r["text"], "status": "pending", "error": None, "meta": r["meta"]}, timeout=15)
                    except Exception:  # noqa: BLE001  (l'étape suivante passera)
                        pass

                res = server.handle_message(agent, prompt, progress, "remote", {"thread": agent, "remote": mid})
                status = "error" if res["status"] == "pending" else res["status"]
                reply = {"id": mid, "text": res["text"], "status": status, "error": res["error"], "meta": res["meta"]}
                print(f"← {agent}: {status} ({len(res['text'])} car.)")
            _UNSENT[mid] = reply
        if any(p.get("actions") for p in ((reply.get("meta") or {}).get("parts") or [])):
            try:
                push_decisions()  # la carte d'accord doit être là quand la réponse s'affiche
            except Exception:  # noqa: BLE001
                pass
        for attempt in range(5):
            try:
                call("/sync/reply", reply, timeout=90)
                _UNSENT.pop(mid, None)
                break
            except Exception:  # noqa: BLE001
                time.sleep(2 + attempt * 3)
    finally:
        with _INFLIGHT_LOCK:
            _INFLIGHT.discard(mid)


def chat_loop() -> None:
    while True:
        t0 = time.time()
        try:
            msgs = call("/sync/pending?wait=25&claim=1", timeout=40).get("messages") or []
            for msg in msgs:
                with _INFLIGHT_LOCK:
                    if msg["id"] in _INFLIGHT:
                        continue
                    _INFLIGHT.add(msg["id"])
                threading.Thread(target=_answer_remote, args=(msg,), daemon=True).start()
            if not msgs and time.time() - t0 < 2:
                time.sleep(3)  # hôte sans attente longue (ancienne version) : on ne martèle pas
        except Exception:  # noqa: BLE001
            time.sleep(5)


_DECISIONS_SENT = {"hash": "", "at": 0.0}


_DEC_LOCK = threading.Lock()


def push_decisions() -> None:
    """Envoie tout de suite l'état des décisions (une action proposée arrive avec la réponse)."""
    with _DEC_LOCK:
        known = set(server.AGENT_BY_ID)
        doc = {"decisions": server.harness.list_decisions(40), "harness": server.harness.public(known),
               "traces": server.harness.list_traces(40)}
        call("/sync/decisions", doc)
        _DECISIONS_SENT.update(hash=json.dumps(doc["decisions"], sort_keys=True, ensure_ascii=False), at=time.time())


def sync_decisions() -> None:
    with _DEC_LOCK:
        _sync_decisions()


def _sync_decisions() -> None:
    """Boîte de décisions : les réponses données sur le téléphone sont appliquées ici (le Mac
    exécute), puis l'état à jour repart vers l'hôte. Chaque réponse n'agit qu'une fois."""
    data = call("/sync/decisions")
    applied = 0
    for a in data.get("answers") or []:
        try:
            did = int(a.get("id"))
        except (TypeError, ValueError):
            continue
        via = "voix" if a.get("via") == "voix" else "écran"
        ok, msg, _ = server.harness.answer(did, str(a.get("answer") or ""), server.run_agent_once, bool(a.get("confirm")), via)
        print(f"décision {did} : {a.get('answer')} ({'ok' if ok else msg})")
        applied += 1
    known = set(server.AGENT_BY_ID)
    doc = {
        "decisions": server.harness.list_decisions(40),
        "harness": server.harness.public(known),
        "traces": server.harness.list_traces(40),
    }
    digest = json.dumps(doc["decisions"], sort_keys=True, ensure_ascii=False)
    if applied or digest != _DECISIONS_SENT["hash"] or time.time() - _DECISIONS_SENT["at"] > 120:
        call("/sync/decisions", doc)
        _DECISIONS_SENT.update(hash=digest, at=time.time())


_SANTE_SENT = {"hash": "", "at": 0.0}


def sync_sante() -> None:
    """Suivi santé : les saisies faites sur le téléphone sont appliquées ici (une seule fois),
    puis la version du Mac (avec les jours tenus par Samuel) repart vers l'hôte."""
    data = call("/sync/sante")
    applied = []
    for item in data.get("patches") or []:
        if isinstance(item, dict) and isinstance(item.get("patch"), dict):
            server.sante.apply(item["patch"])  # invalide : ignorée, mais retirée de la file
            applied.append(item.get("id"))
    doc = server.sante.merged()
    digest = json.dumps(doc, sort_keys=True, ensure_ascii=False)
    if applied or digest != _SANTE_SENT["hash"] or time.time() - _SANTE_SENT["at"] > 300:
        call("/sync/sante", {"doc": doc, "applied": applied})
        _SANTE_SENT.update(hash=digest, at=time.time())


def sync_prefs() -> None:
    """Réglages partagés (calendriers…) : la version la plus récente gagne, des deux côtés."""
    remote = call("/sync/prefs")
    local = server.read_prefs()
    r_up = int(remote.get("updated") or 0)
    if local["updated"] > r_up:
        call("/sync/prefs", local)
    elif r_up > local["updated"]:
        server.write_prefs(remote.get("prefs") or {}, r_up)


def stt_loop() -> None:
    """Voix depuis le téléphone ou le site : l'hôte garde la demande en mémoire, le Mac la récupère
    (attente longue, réponse en ~1 s). Dictée : audio → texte. Lecture : texte → voix naturelle (MP3)."""
    while True:
        try:
            stt_ok = server.stt.status()["ready"]
            tts_ok = server.tts.status()["ready"]
            live = stt_ok and server.stt.live_ready()
            query = "/sync/stt?wait=25" + ("&ready=1" if stt_ok else "") + ("&live=1" if live else "") + ("&tts=1" if tts_ok else "")
            job = call(query, timeout=40).get("job")
            if not job:
                continue
            try:
                if job.get("kind") == "tts":
                    audio = server.tts.synthesize(str(job.get("text") or ""), str(job.get("voice") or "") or None)
                    call("/sync/stt", {"id": job.get("id"), "audio": base64.b64encode(audio).decode("ascii")})
                elif job.get("kind") == "voices":
                    call("/sync/stt", {"id": job.get("id"), "voices": server.tts.catalog()})
                elif job.get("kind") == "warm":
                    server.stt.warm()
                    call("/sync/stt", {"id": job.get("id"), "text": ""})
                elif job.get("kind") == "moteur":
                    prefs = server.read_prefs()["prefs"]
                    info = {"ollama": server.moteur.ollama_info(), "engines": prefs.get("engines") or {}, "last": server.moteur.last()}
                    call("/sync/stt", {"id": job.get("id"), "moteur": info})
                elif job.get("kind") == "moteur_test":  # peut durer : dans son fil, la dictée reste libre
                    def _test(j=job):
                        try:
                            call("/sync/stt", {"id": j.get("id"), "moteur": server.moteur_test(j.get("payload") or {})}, timeout=30)
                        except Exception:  # noqa: BLE001
                            pass
                    threading.Thread(target=_test, daemon=True).start()
                else:
                    text = server.stt.transcribe(base64.b64decode(job.get("audio") or ""), partial=bool(job.get("partial")))
                    call("/sync/stt", {"id": job.get("id"), "text": text})
            except Exception as e:  # noqa: BLE001
                fallback = "La transcription a échoué sur le Mac." if job.get("kind") in (None, "stt") else "La voix n'a pas pu être générée."
                call("/sync/stt", {"id": job.get("id"), "error": str(e) if isinstance(e, RuntimeError) else fallback})
        except Exception:  # noqa: BLE001
            time.sleep(5)


def main() -> None:
    if not URL or not TOKEN:
        print("HERMY_REMOTE_URL et HERMY_SYNC_TOKEN sont requis (voir .env).")
        raise SystemExit(2)

    if "--push" in sys.argv:
        push_snapshot()
        return

    if "--loop" not in sys.argv:
        push_snapshot()
        n = drain_queue()
        sync_decisions()
        sync_sante()
        print(f"cycle terminé, {n} message(s) relayé(s)")
        return

    threading.Thread(target=stt_loop, daemon=True).start()
    threading.Thread(target=chat_loop, daemon=True).start()
    last_push = 0.0
    last_prefs = 0.0
    print(f"Pont actif vers {URL} — push toutes les {INTERVAL_PUSH}s, file toutes les {INTERVAL_QUEUE}s")
    while True:
        try:
            if time.time() - last_push >= INTERVAL_PUSH:
                push_snapshot()
                last_push = time.time()
            if time.time() - last_prefs >= 30:
                last_prefs = time.time()
                sync_prefs()
            sync_decisions()  # le chat a son propre fil (chat_loop), en attente longue
            sync_sante()
        except urllib.error.HTTPError as exc:
            print(f"HTTP {exc.code} : {exc.read()[:200]!r}")
        except Exception as exc:  # noqa: BLE001
            print(f"erreur de synchronisation : {exc}")
        time.sleep(INTERVAL_QUEUE)


if __name__ == "__main__":
    main()
