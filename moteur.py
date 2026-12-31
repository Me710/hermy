"""Moteur des agents : le modèle Hermes habituel, ou un modèle local servi par Ollama sur ce Mac.

Chaque agent garde son profil Hermes (charte, mémoire, dossiers, outils) ; seul le modèle change.
Le choix vient des réglages partagés (prefs["engines"] = {"sante": "ollama:qwen3:8b", …}).
Un modèle local qui échoue n'empêche jamais de répondre : le modèle habituel prend le relais.

Hermes exige une fenêtre de contexte d'au moins 64 000 jetons ; Ollama en sert moins par défaut
sur un Mac de moins de 24 Go (réglable dans Ollama › Réglages › Context length).

Bibliothèque standard uniquement.
"""
from __future__ import annotations

import json
import os
import re
import threading
import time
import urllib.error
import urllib.request

OLLAMA = (os.environ.get("HERMY_OLLAMA_URL") or "http://127.0.0.1:11434").rstrip("/")
MODEL_RE = re.compile(r"[A-Za-z0-9][A-Za-z0-9._:/\-]{0,120}")
LAST: dict = {}  # dernier passage par Ollama, par agent : {"ok", "ms", "error", "at", "model", "fallback"}
_LOCK = threading.Lock()
NOISE = re.compile(r"^\s*(?:hermes:|session[ _-]?id|session:|↳|[╭╰│─┌└├]|\[(?:tool|info)\])", re.I)


def _get(path: str, timeout: float = 1.5) -> dict:
    with urllib.request.urlopen(OLLAMA + path, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8") or "{}")


def ollama_info() -> dict:
    """État d'Ollama sur ce Mac : actif ou non, version, modèles installés et chargés."""
    try:
        version = _get("/api/version").get("version")
    except Exception:  # noqa: BLE001
        return {"running": False, "version": None, "models": [], "loaded": [], "url": OLLAMA}
    models, loaded = [], []
    try:
        for m in _get("/api/tags", 3).get("models") or []:
            d = m.get("details") or {}
            name = str(m.get("name") or m.get("model") or "")
            if not MODEL_RE.fullmatch(name):
                continue
            models.append({
                "name": name,
                "size_gb": round((m.get("size") or 0) / 1e9, 1),
                "params": d.get("parameter_size") or "",
                "family": d.get("family") or "",
                "quant": d.get("quantization_level") or "",
            })
    except Exception:  # noqa: BLE001
        pass
    try:
        loaded = [str(m.get("name") or "") for m in _get("/api/ps").get("models") or []]
    except Exception:  # noqa: BLE001
        pass
    models.sort(key=lambda m: m["name"])
    return {"running": True, "version": version, "models": models, "loaded": loaded, "url": OLLAMA}


def engine_for(agent_id: str, prefs: dict | None) -> str | None:
    """Modèle Ollama choisi pour cet agent, ou None (modèle Hermes habituel)."""
    eng = ((prefs or {}).get("engines") or {}).get(agent_id) if isinstance((prefs or {}).get("engines"), dict) else None
    if isinstance(eng, str) and eng.startswith("ollama:"):
        model = eng[len("ollama:"):]
        if MODEL_RE.fullmatch(model):
            return model
    return None


def hermes_cmd(hermes_bin: str, agent_id: str, prompt: str, model: str | None) -> list[str]:
    cmd = [hermes_bin]
    if agent_id != "hermy":
        cmd += ["-p", agent_id]
    if not model:
        return cmd + ["-z", prompt]
    # Point d'accès compatible OpenAI d'Ollama, pour ce lancement seulement (rien n'est écrit dans Hermes).
    return cmd + ["chat", "-q", prompt, "-Q", "--provider", "custom", "--base-url", f"{OLLAMA}/v1",
                  "--api-key", "ollama", "-m", model]


def clean_output(text: str) -> str:
    """Sortie de « hermes chat -Q » : sans lignes de session ni cadres d'outils."""
    lines = [l for l in (text or "").splitlines() if not NOISE.match(l)]
    return "\n".join(lines).strip()


def friendly(err: str) -> str:
    e = err or ""
    if re.search(r"64[ ,.]?000|64k|context (?:length|window)|n_ctx|num_ctx", e, re.I):
        return "Fenêtre de contexte trop petite : dans Ollama, Réglages › Context length, choisis 64k (ou plus)."
    if re.search(r"connection refused|connect|11434|unreachable", e, re.I):
        return "Ollama ne répond pas sur ce Mac : ouvre l'app Ollama."
    if re.search(r"not found|pull", e, re.I):
        return "Modèle introuvable dans Ollama : télécharge-le d'abord (ollama pull …)."
    if re.search(r"out of memory|oom|killed", e, re.I):
        return "Mémoire insuffisante pour ce modèle : choisis-en un plus petit."
    return e.strip()[-300:] or "Le modèle local n'a pas répondu."


def note(agent_id: str, model: str, ok: bool, ms: int, error: str | None, fallback: bool) -> None:
    with _LOCK:
        LAST[agent_id] = {"ok": ok, "ms": ms, "error": friendly(error or "") if error else None,
                          "at": time.time(), "model": model, "fallback": fallback}


def last() -> dict:
    with _LOCK:
        return json.loads(json.dumps(LAST))


def speed(model: str) -> dict:
    """Vitesse brute du modèle sur ce Mac (quelques jetons), pour se faire une idée."""
    if not MODEL_RE.fullmatch(model or ""):
        return {"ok": False, "error": "Modèle invalide."}
    body = json.dumps({"model": model, "prompt": "Réponds en un mot : bonjour.", "stream": False,
                       "options": {"num_predict": 24}}).encode()
    req = urllib.request.Request(OLLAMA + "/api/generate", data=body, method="POST", headers={"Content-Type": "application/json"})
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            d = json.loads(r.read().decode("utf-8") or "{}")
    except urllib.error.HTTPError as e:
        return {"ok": False, "error": friendly(e.read().decode("utf-8", "replace"))}
    except Exception as e:  # noqa: BLE001
        return {"ok": False, "error": friendly(str(e))}
    n, dur = d.get("eval_count") or 0, (d.get("eval_duration") or 0) / 1e9
    return {"ok": True, "ms": int((time.time() - t0) * 1000), "tps": round(n / dur, 1) if dur else None,
            "load_ms": int((d.get("load_duration") or 0) / 1e6)}
