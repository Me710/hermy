"""Voix de lecture naturelle : les réponses de Hermy lues par une voix neuronale, Google ou Azure.

Configuration (une fois) : ~/hermy/cle-voix.sh google   (ou azure)
- la clé dans ~/hermy/.voix-cle (lisible par toi seul, hors git), ou HERMY_VOIX_KEY ;
- les réglages dans ~/hermy/.voix.json : {"provider": "google"|"azure", "voice": "...", "region": "..."}.
Sans configuration, l'app garde la meilleure voix de l'appareil.

Google : voix Chirp 3 HD (fr-CA), 1 million de caractères gratuits par mois.
Azure : voix neuronales québécoises (Sylvie, Antoine, Jean, Thierry), 0,5 million gratuits par mois.

En ligne de commande (cle-voix.sh s'en sert) :
  python3 tts.py voix            les voix françaises proposées
  python3 tts.py essai [voix]    lit une phrase d'essai sur le Mac
  python3 tts.py choisir         écoute quelques voix et retient ton choix

Bibliothèque standard uniquement.
"""
from __future__ import annotations

import base64
import json
import os
import re
import subprocess
import sys
import tempfile
import threading
import urllib.error
import urllib.request
from collections import OrderedDict
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent
KEY_FILE = Path(os.environ.get("HERMY_VOIX_KEY_FILE") or ROOT / ".voix-cle")
CONF_FILE = Path(os.environ.get("HERMY_VOIX_CONF") or ROOT / ".voix.json")
GOOGLE = os.environ.get("HERMY_VOIX_GOOGLE_URL") or "https://texttospeech.googleapis.com/v1"
AZURE = os.environ.get("HERMY_VOIX_AZURE_URL") or ""  # sinon https://{region}.tts.speech.microsoft.com
MAX_CHARS = 2500
DEFAULT_VOICE = {"google": "fr-CA-Chirp3-HD-Aoede", "azure": "fr-CA-SylvieNeural"}
SAMPLE = "Bonjour Christian, c'est Hermy. Samuel a noté ta séance de ce matin, et Félix t'attend pour faire le point sur le budget."

VOICE_RE = re.compile(r"[A-Za-z]{2,3}-[A-Za-z]{2,4}-[A-Za-z0-9:\-]{1,60}")

_CACHE: OrderedDict[str, bytes] = OrderedDict()
_LOCK = threading.Lock()
_CATALOG: dict = {"at": 0.0, "sig": "", "data": None}


class VoiceRejected(RuntimeError):
    """Le service refuse la voix demandée (nom inconnu pour ce fournisseur)."""


def _key() -> str | None:
    k = (os.environ.get("HERMY_VOIX_KEY") or "").strip()
    if not k:
        try:
            k = KEY_FILE.read_text(encoding="utf-8").strip()
        except OSError:
            return None
    return k if 20 <= len(k) <= 256 and re.fullmatch(r"[A-Za-z0-9_\-]+", k) else None


def conf() -> dict:
    try:
        c = json.loads(CONF_FILE.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        c = {}
    c = c if isinstance(c, dict) else {}
    k = _key()
    provider = c.get("provider") or (("google" if k.startswith("AIza") else "azure") if k else None)
    region = re.sub(r"[^a-z0-9]", "", str(c.get("region") or "").lower())
    voice = str(c.get("voice") or DEFAULT_VOICE.get(provider or "", ""))
    if not VOICE_RE.fullmatch(voice):
        voice = DEFAULT_VOICE.get(provider or "", "")
    return {"provider": provider, "region": region, "voice": voice}


def save_conf(**changes) -> dict:
    c = {k: v for k, v in conf().items() if v}
    c.update({k: v for k, v in changes.items() if v is not None})
    CONF_FILE.write_text(json.dumps(c, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return conf()


def status() -> dict:
    c = conf()
    ok = bool(_key() and c["provider"] in ("google", "azure") and c["voice"] and (c["provider"] == "google" or c["region"] or AZURE))
    return {"ready": ok, "provider": c["provider"] if ok else None, "voice": c["voice"] if ok else None}


def clean(text: str) -> str:
    """Texte prêt à dire : sans Markdown ni adresses, coupé proprement s'il est long."""
    t = re.sub(r"```.*?```", " ", str(text or ""), flags=re.S)
    t = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", t)
    t = re.sub(r"https?://\S+", "lien", t)
    t = re.sub(r"[*_`#>|]+", " ", t)
    t = re.sub(r"\s*[•·]\s*", ", ", t)
    t = re.sub(r"([.:;!?])\s*,", r"\1", t)
    t = re.sub(r"\s+", " ", t).strip()
    t = re.sub(r"\s+([.,])", r"\1", t)
    if len(t) > MAX_CHARS:
        cut = t[:MAX_CHARS]
        t = cut[: max(cut.rfind(". "), cut.rfind("! "), cut.rfind("? "), MAX_CHARS // 2) + 1].strip()
    return t


def _post(url: str, body: bytes, headers: dict, timeout: int = 25) -> bytes:
    req = urllib.request.Request(url, data=body, method="POST", headers={"User-Agent": "Hermy", **headers})
    return _open(req, timeout)


def _get(url: str, headers: dict, timeout: int = 20) -> bytes:
    return _open(urllib.request.Request(url, headers={"User-Agent": "Hermy", **headers}), timeout)


def _open(req: urllib.request.Request, timeout: int) -> bytes:
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        if e.code in (401, 403):
            raise PermissionError("Clé de voix refusée : relance ~/hermy/cle-voix.sh.") from None
        if e.code == 429:
            raise RuntimeError("Quota de voix atteint pour l'instant : la voix de l'appareil prend le relais.") from None
        if e.code == 400:
            raise VoiceRejected("Voix ou texte refusé par le service : choisis une autre voix dans Réglages › Voix des agents.") from None
        raise RuntimeError(f"Voix en ligne indisponible ({e.code}).") from None
    except (urllib.error.URLError, OSError):
        raise RuntimeError("Voix en ligne injoignable : la voix de l'appareil prend le relais.") from None


def _lang(voice: str) -> str:
    return "-".join(voice.split("-")[:2])


def _azure_base(c: dict) -> str:
    return AZURE.rstrip("/") or f"https://{c['region']}.tts.speech.microsoft.com"


def synthesize(text: str, voice: str | None = None) -> bytes:
    """MP3 de la phrase, avec la voix demandée (celle d'un agent) ou la voix par défaut.
    Une voix refusée (choisie avec un autre fournisseur, par exemple) retombe sur la voix par défaut.
    Lève RuntimeError (message lisible) en cas d'échec."""
    c = conf()
    v = voice if voice and VOICE_RE.fullmatch(voice) else c["voice"]
    try:
        return _synthesize(text, v)
    except VoiceRejected:
        if v == c["voice"]:
            raise
        return _synthesize(text, c["voice"])


def _synthesize(text: str, v: str) -> bytes:
    c, k = conf(), _key()
    if not (k and c["provider"]):
        raise RuntimeError("Voix naturelle non configurée.")
    t = clean(text)
    if not t:
        raise RuntimeError("Rien à lire.")
    ck = f"{c['provider']}|{v}|{t}"
    with _LOCK:
        if ck in _CACHE:
            _CACHE.move_to_end(ck)
            return _CACHE[ck]
    if c["provider"] == "google":
        payload = {"input": {"text": t}, "voice": {"languageCode": _lang(v), "name": v}, "audioConfig": {"audioEncoding": "MP3"}}
        raw = _post(f"{GOOGLE}/text:synthesize", json.dumps(payload).encode(), {"X-Goog-Api-Key": k, "Content-Type": "application/json; charset=utf-8"})
        audio = base64.b64decode(json.loads(raw.decode("utf-8")).get("audioContent") or "")
    else:
        ssml = f"<speak version='1.0' xml:lang='{_lang(v)}'><voice name='{escape(v)}'>{escape(t)}</voice></speak>"
        audio = _post(f"{_azure_base(c)}/cognitiveservices/v1", ssml.encode("utf-8"), {
            "Ocp-Apim-Subscription-Key": k,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
        })
    if len(audio) < 100:
        raise RuntimeError("Le service n'a pas renvoyé de son.")
    with _LOCK:
        _CACHE[ck] = audio
        while len(_CACHE) > 40:
            _CACHE.popitem(last=False)
    return audio


def voices() -> list[dict]:
    """Voix françaises (fr-CA d'abord) : [{"name", "gender", "label"}]."""
    c, k = conf(), _key()
    if not (k and c["provider"]):
        raise RuntimeError("Voix naturelle non configurée.")
    out = []
    if c["provider"] == "google":
        for lang in ("fr-CA", "fr-FR"):
            data = json.loads(_get(f"{GOOGLE}/voices?languageCode={lang}", {"X-Goog-Api-Key": k}).decode("utf-8"))
            for v in data.get("voices") or []:
                name = str(v.get("name") or "")
                if "Chirp3-HD" in name and name.startswith(lang):
                    g = "femme" if v.get("ssmlGender") == "FEMALE" else "homme"
                    out.append({"name": name, "gender": g, "label": f"{name.split('-')[-1]} ({g}, {lang})"})
    else:
        data = json.loads(_get(f"{_azure_base(c)}/cognitiveservices/voices/list", {"Ocp-Apim-Subscription-Key": k}).decode("utf-8"))
        for v in data if isinstance(data, list) else []:
            loc, name = str(v.get("Locale") or ""), str(v.get("ShortName") or "")
            if loc in ("fr-CA", "fr-FR") and re.fullmatch(r"[a-zA-Z-]+Neural", name):
                g = "femme" if v.get("Gender") == "Female" else "homme"
                out.append({"name": name, "gender": g, "label": f"{v.get('DisplayName') or name} ({g}, {loc})"})
    out.sort(key=lambda x: (not x["name"].startswith("fr-CA"), x["name"]))
    return out


def catalog(max_age: float = 3600) -> dict:
    """Voix proposées dans Réglages : {"ready", "provider", "default", "voices"} (gardé une heure)."""
    import hashlib
    import time

    st = status()
    if not st["ready"]:
        return {"ready": False, "provider": None, "default": None, "voices": []}
    sig = hashlib.sha256(f"{st['provider']}|{conf()['region']}|{_key()}".encode()).hexdigest()
    now = time.time()
    with _LOCK:
        cached = _CATALOG["data"] if _CATALOG["sig"] == sig and now - _CATALOG["at"] < max_age else None
    vs = cached if cached is not None else voices()
    if cached is None:
        with _LOCK:
            _CATALOG.update(at=now, sig=sig, data=vs)
    return {"ready": True, "provider": st["provider"], "default": st["voice"], "voices": vs}


# ----------------------------------------------------------------------------- ligne de commande
def _play(audio: bytes) -> None:
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        f.write(audio)
        path = f.name
    try:
        subprocess.run(["afplay", path], check=False)
    except FileNotFoundError:
        print(f"  (son enregistré dans {path})")
        return
    os.unlink(path)


def _choose() -> None:
    vs = voices()
    if not vs:
        print("Aucune voix française trouvée pour cette clé.")
        sys.exit(1)
    ca = [v for v in vs if v["name"].startswith("fr-CA")] or vs
    women = [v for v in ca if v["gender"] == "femme"][:3]
    men = [v for v in ca if v["gender"] == "homme"][:3]
    picks = [v for pair in zip(women + [None] * 3, men + [None] * 3) for v in pair if v][:6]
    print("Écoute :")
    for i, v in enumerate(picks, 1):
        print(f"  {i}. {v['label']}")
        try:
            _play(synthesize(SAMPLE, v["name"]))
        except RuntimeError as e:
            print(f"     {e}")
    print(f"Toutes les voix ({len(vs)}) : python3 ~/hermy/tts.py voix (tu peux aussi taper le nom d’une voix).")
    raw = input(f"Numéro de la voix à garder (1 à {len(picks)}, Entrée pour 1) : ").strip() or "1"
    try:
        chosen = picks[int(raw) - 1]
    except (ValueError, IndexError):
        chosen = next((v for v in vs if v["name"] == raw), picks[0])
    save_conf(voice=chosen["name"])
    print(f"Voix retenue : {chosen['label']}.")


def main(argv: list[str]) -> None:
    cmd = argv[1] if len(argv) > 1 else ""
    try:
        if cmd == "configurer":
            provider = argv[2] if len(argv) > 2 else None
            region = argv[3] if len(argv) > 3 else None
            save_conf(provider=provider, region=region or None, voice=DEFAULT_VOICE.get(provider or ""))
            vs = voices()
            if vs:  # une voix qui existe vraiment pour cette clé : québécoise, féminine si possible
                first = next((v for v in vs if v["name"].startswith("fr-CA") and v["gender"] == "femme"), vs[0])
                save_conf(voice=first["name"])
            print(f"Clé acceptée : {len(vs)} voix françaises disponibles.")
        elif cmd == "voix":
            for v in voices():
                print(f"{v['name']:40} {v['label']}")
        elif cmd == "essai":
            _play(synthesize(SAMPLE, argv[2] if len(argv) > 2 else None))
        elif cmd == "choisir":
            _choose()
        else:
            print(__doc__)
    except PermissionError as e:
        print(str(e))
        sys.exit(2)
    except (RuntimeError, OSError, ValueError) as e:
        print(f"Échec : {e}")
        sys.exit(1)


if __name__ == "__main__":
    main(sys.argv)
