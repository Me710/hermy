"""Suivi santé de Christian : relevés quotidiens, charges, réglages.

Source de vérité sur le Mac : data/sante.json (saisies faites dans Hermy, sur le Mac ou le téléphone).
Si Samuel (agent santé, aussi sur Telegram) tient un fichier sante-donnees.json au même format,
ses jours complètent ceux de Hermy (une valeur saisie dans Hermy l'emporte).

Format d'un jour : {"kg": 72.4, "steps": 8500, "sleep": 7.5, "waist": 84, "alcohol": 0,
                    "protein": true, "sessions": ["push"], "note": "…"}
Format d'une charge : {"id": "…", "date": "2026-11-22", "exercise": "Développé haltères",
                       "sets": 3, "reps": 10, "kg": 18}

Bibliothèque standard uniquement.
"""
from __future__ import annotations

import json
import os
import re
import threading
import time
import uuid
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FILE = ROOT / "data" / "sante.json"
HERMES = Path.home() / ".hermes"
SAMUEL_NAME = "sante-donnees.json"
PLAN_NAMES = ("sante-plan.json", "sante-plan.md")  # le plan d'entraînement tenu par Samuel
SAMUEL_DIRS = ("profiles/sante/workspace", "profiles/sante/home", "profiles/sante/plans", "profiles/sante", "notes")

SESSIONS = ("push", "pull", "legs", "cardio", "autre")
DEFAULT_SETTINGS = {
    "start_kg": 75.0,
    "start_date": None,  # le jour du premier relevé, sinon aujourd'hui
    "goal_kg": 70.0,
    "height_cm": None,
    "waist_threshold": 94.0,
    "waist_goal": 85.0,
    "steps_goal": 10000,
    "sleep_goal": 7.5,
    "sessions_goal": 3,
    "plank_goal": 180,
    # Matériel : « maison » (disponible) ou « commande » (en route). Notes de Samuel, 22 novembre.
    "equipment": [
        {"key": "tapis", "status": "maison", "note": "4 % d'inclinaison, 3,8 mph au maximum"},
        {"key": "halteres", "status": "commande", "note": "ajustables"},
        {"key": "banc", "status": "commande", "note": "inclinable"},
        {"key": "traction", "status": "commande", "note": "de porte"},
        {"key": "elastiques", "status": "commande", "note": "bandes et tubes"},
    ],
}
EQUIPMENT = ("halteres", "traction", "tapis", "banc", "elastiques", "kettlebell", "tapis_sol")
# Bornes de saisie : une faute de frappe (« 724 » kg) est refusée plutôt qu'enregistrée.
DAY_FIELDS = {
    "kg": (30.0, 300.0, float),
    "steps": (0, 100000, int),
    "sleep": (0.0, 16.0, float),
    "waist": (40.0, 200.0, float),
    "alcohol": (0, 30, int),
    "plank": (0, 3600, int),       # secondes de planche
    "cardio_min": (0, 600, int),   # minutes de cardio (marche inclinée…)
}
SETTING_FIELDS = {
    "start_kg": (30.0, 300.0, float),
    "goal_kg": (30.0, 300.0, float),
    "height_cm": (100.0, 250.0, float),
    "waist_threshold": (40.0, 200.0, float),
    "waist_goal": (40.0, 200.0, float),
    "steps_goal": (1000, 50000, int),
    "sleep_goal": (4.0, 12.0, float),
    "sessions_goal": (1, 7, int),
    "plank_goal": (10, 1800, int),
}
ISO = re.compile(r"^\d{4}-\d{2}-\d{2}$")
_LOCK = threading.Lock()
_SAMUEL = {"at": 0.0, "path": None}


def _blank() -> dict:
    return {"version": 1, "settings": dict(DEFAULT_SETTINGS), "days": {}, "lifts": [], "updated": None}


def load() -> dict:
    try:
        doc = json.loads(FILE.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        doc = _blank()
    doc.setdefault("settings", {})
    doc["settings"] = {**DEFAULT_SETTINGS, **doc["settings"]}
    doc.setdefault("days", {})
    doc.setdefault("lifts", [])
    return doc


def _date_start(doc: dict) -> None:
    """Fixe la date de départ quand elle n'a pas été choisie."""
    if not doc["settings"].get("start_date"):
        doc["settings"]["start_date"] = min(doc["days"], default=date.today().isoformat())


def _save(doc: dict) -> None:
    _date_start(doc)
    doc["updated"] = time.strftime("%Y-%m-%dT%H:%M:%S%z")
    FILE.parent.mkdir(parents=True, exist_ok=True)
    tmp = FILE.with_suffix(".tmp")
    tmp.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
    os.replace(tmp, FILE)


def _num(value, lo, hi, kind):
    try:
        v = kind(round(float(value), 2) if kind is float else round(float(value)))
    except (TypeError, ValueError):
        return None
    return v if lo <= v <= hi else None


def _valid_date(d) -> str | None:
    if not isinstance(d, str) or not ISO.match(d):
        return None
    try:
        parsed = date.fromisoformat(d)
    except ValueError:
        return None
    return d if date(2020, 1, 1) <= parsed <= date.today() + timedelta(days=2) else None


def clean_day(fields: dict) -> dict:
    """Champs d'un jour validés ; None efface un champ."""
    out: dict = {}
    for k, v in (fields or {}).items():
        if k in DAY_FIELDS:
            out[k] = None if v is None else _num(v, *DAY_FIELDS[k])
            if v is not None and out[k] is None:
                del out[k]
        elif k == "protein":
            out[k] = None if v is None else bool(v)
        elif k == "sessions":
            out[k] = None if v is None else [s for s in dict.fromkeys(v if isinstance(v, list) else []) if s in SESSIONS][:6]
        elif k == "note":
            out[k] = None if v is None else str(v).strip()[:280]
    return out


def apply(patch: dict) -> bool:
    """Applique une modification. Renvoie False si elle est invalide (rien n'est écrit)."""
    op = (patch or {}).get("op")
    with _LOCK:
        doc = load()
        if op == "day":
            d = _valid_date(patch.get("date"))
            fields = clean_day(patch.get("set") or {})
            if not d or not fields:
                return False
            day = dict(doc["days"].get(d) or {})
            for k, v in fields.items():
                if v is None or v == []:
                    day.pop(k, None)
                elif k == "sessions" and patch.get("merge", True):
                    day[k] = list(dict.fromkeys((day.get(k) or []) + v))
                else:
                    day[k] = v
            if day:
                doc["days"][d] = day
            else:
                doc["days"].pop(d, None)
        elif op == "lift":
            d = _valid_date(patch.get("date"))
            ex = str(patch.get("exercise") or "").strip()[:60]
            sets = _num(patch.get("sets", 1), 1, 20, int)
            reps = _num(patch.get("reps"), 1, 100, int)
            kg = _num(patch.get("kg", 0), 0.0, 500.0, float)
            if not (d and ex and sets and reps is not None and kg is not None):
                return False
            doc["lifts"].append({"id": str(patch.get("id") or uuid.uuid4().hex[:10])[:40], "date": d, "exercise": ex,
                                 "sets": sets, "reps": reps, "kg": kg})
            doc["lifts"] = doc["lifts"][-2000:]
        elif op == "lift_del":
            before = len(doc["lifts"])
            doc["lifts"] = [x for x in doc["lifts"] if x.get("id") != patch.get("id")]
            if len(doc["lifts"]) == before:
                return False
        elif op == "settings":
            changed = False
            for k, v in (patch.get("set") or {}).items():
                if k in SETTING_FIELDS:
                    val = None if v in (None, "") else _num(v, *SETTING_FIELDS[k])
                    if val is not None or (v in (None, "") and k == "height_cm"):
                        doc["settings"][k] = val
                        changed = True
                elif k == "start_date" and _valid_date(v):
                    doc["settings"][k] = v
                    changed = True
                elif k == "equipment" and isinstance(v, list):
                    items, seen = [], set()
                    for e in v[:20]:
                        if isinstance(e, dict) and e.get("key") in EQUIPMENT and e["key"] not in seen:
                            seen.add(e["key"])
                            items.append({"key": e["key"], "status": "commande" if e.get("status") == "commande" else "maison",
                                          "note": str(e.get("note") or "").strip()[:80]})
                    doc["settings"][k] = items
                    changed = True
            if not changed:
                return False
        else:
            return False
        _save(doc)
        return True


_FOUND: dict = {}


def _find(name: str, env: str | None = None) -> Path | None:
    """Un fichier de Samuel, cherché dans ses dossiers (au plus une fois par minute)."""
    if env and os.environ.get(env):
        p = Path(os.environ[env])
        return p if p.is_file() else None
    hit = _FOUND.get(name)
    if hit and time.time() - hit[0] < 60:
        return hit[1]
    found = None
    for rel in SAMUEL_DIRS:
        base = HERMES / rel
        if not base.is_dir():
            continue
        if (base / name).is_file():
            found = base / name
            break
        try:
            found = next(iter(base.glob(f"*/{name}")), None)
        except OSError:
            found = None
        if found:
            break
    _FOUND[name] = (time.time(), found)
    return found


def samuel_file() -> Path | None:
    return _find(SAMUEL_NAME, "HERMY_SANTE_FILE")


def plan() -> dict:
    """Le plan d'entraînement de Samuel : JSON structuré si présent, sinon son Markdown tel quel."""
    out: dict = {"json": None, "markdown": None, "file": None}
    p = _find("sante-plan.json", "HERMY_SANTE_PLAN")
    if p:
        try:
            data = json.loads(p.read_text(encoding="utf-8")[:200_000])
            if isinstance(data, dict):
                out.update(json=data, file=p.name)
        except (OSError, ValueError):
            pass
    md = _find("sante-plan.md")
    if md:
        try:
            out["markdown"] = md.read_text(encoding="utf-8")[:40_000]
            out["file"] = out["file"] or md.name
        except OSError:
            pass
    return out


def merged() -> dict:
    """Ce que voit le tableau de bord : Hermy d'abord, Samuel complète."""
    doc = load()
    source = {"hermy": len(doc["days"]), "samuel": 0, "samuelFile": None}
    path = samuel_file()
    if path:
        try:
            sam = json.loads(path.read_text(encoding="utf-8"))
            days = sam.get("days") if isinstance(sam, dict) else None
            for d, fields in (days or {}).items():
                if not _valid_date(d) or not isinstance(fields, dict):
                    continue
                extra = {k: v for k, v in clean_day(fields).items() if v not in (None, [])}
                if not extra:
                    continue
                source["samuel"] += 1
                doc["days"][d] = {**extra, **(doc["days"].get(d) or {})}
            for lift in (sam.get("lifts") or [])[:2000] if isinstance(sam, dict) else []:
                if isinstance(lift, dict) and _valid_date(lift.get("date")) and lift.get("exercise"):
                    doc["lifts"].append({**lift, "id": f"samuel-{lift.get('id') or len(doc['lifts'])}", "source": "samuel"})
            source["samuelFile"] = path.name
        except (OSError, ValueError):
            pass
    _date_start(doc)
    doc["source"] = source
    doc["plan"] = plan()
    return doc
