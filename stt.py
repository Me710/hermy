"""Dictée : la voix est transcrite par Whisper, sur le Mac (whisper.cpp) ou en ligne (Groq).

Ordre par défaut : le Mac d'abord (rien ne sort), Groq en secours. « ~/hermy/cle-dictee.sh groq »
inverse l'ordre, « ~/hermy/cle-dictee.sh local » le rétablit (fichier ~/hermy/.dictee-ordre, ou
HERMY_STT_ORDRE=groq|local).

En ligne : ~/hermy/cle-dictee.sh enregistre une clé Groq dans ~/hermy/.dictee-cle (ou HERMY_STT_KEY).
Modèle whisper-large-v3-turbo ; HERMY_STT_URL et HERMY_STT_MODEL pour un autre service compatible OpenAI.

Sur le Mac : ~/hermy/installer-dictee.sh
- binaire : whisper-cli (Homebrew « whisper-cpp »), ou HERMY_WHISPER_BIN ;
- modèle : ~/hermy/models/ggml-*.bin (le plus précis trouvé), ou HERMY_WHISPER_MODEL.
- serveur : whisper-server (même paquet), lancé à la demande et gardé en mémoire 15 min : le modèle
  n'est plus rechargé à chaque phrase, ce qui rend la dictée rapide et permet la transcription en
  direct pendant qu'on parle. Sans lui, whisper-cli fait le travail (plus lent, sans le direct).

Bibliothèque standard uniquement.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MODELS = ROOT / "models"
BINARIES = ("whisper-cli", "whisper-cpp")
EXTRA_DIRS = ("/opt/homebrew/bin", "/usr/local/bin")  # launchd n'a pas toujours Homebrew dans son PATH
PREFERENCE = ("large-v3-turbo", "large-v3", "medium", "small", "base", "tiny")
MAX_WAV = 4_000_000  # ~2 min en 16 kHz mono
CLOUD_URL = os.environ.get("HERMY_STT_URL") or "https://api.groq.com/openai/v1/audio/transcriptions"
CLOUD_MODEL = os.environ.get("HERMY_STT_MODEL") or "whisper-large-v3-turbo"
KEY_FILE = Path(os.environ.get("HERMY_STT_KEY_FILE") or ROOT / ".dictee-cle")
ORDER_FILE = Path(os.environ.get("HERMY_STT_ORDER_FILE") or ROOT / ".dictee-ordre")
# Les noms propres de Hermy, pour que Whisper les écrive juste.
PROMPT = "Hermy, Samuel, Félix, Prosper, Victor, Iris, Diane, Mireille, Raphaël."
SERVER_PORT = int(os.environ.get("HERMY_WHISPER_PORT") or 8790)
SERVER_IDLE = int(os.environ.get("HERMY_WHISPER_IDLE") or 900)  # libère la mémoire après 15 min sans dictée
LAST_USE = ROOT / "data" / "whisper-dernier-usage"
_START = {"at": 0.0, "lock": threading.Lock()}
NOISE = re.compile(r"\[(?:BLANK_AUDIO|Musique|Music|Silence|Rires|Applaudissements)[^\]]*\]|\((?:musique|silence)\)", re.I)


def _binary() -> str | None:
    env = os.environ.get("HERMY_WHISPER_BIN")
    if env and Path(env).is_file():
        return env
    for name in BINARIES:
        found = shutil.which(name)
        if found:
            return found
        for d in EXTRA_DIRS:
            p = Path(d) / name
            if p.is_file():
                return str(p)
    return None


def _server_bin() -> str | None:
    env = os.environ.get("HERMY_WHISPER_SERVER_BIN")
    if env:
        return env if Path(env).is_file() else None
    b = _binary()
    if b and Path(b).with_name("whisper-server").is_file():
        return str(Path(b).with_name("whisper-server"))
    found = shutil.which("whisper-server")
    if found:
        return found
    return next((str(Path(d) / "whisper-server") for d in EXTRA_DIRS if (Path(d) / "whisper-server").is_file()), None)


def _model() -> Path | None:
    env = os.environ.get("HERMY_WHISPER_MODEL")
    if env and Path(env).is_file():
        return Path(env)
    files = [p for p in MODELS.glob("ggml-*.bin") if p.stat().st_size > 1_000_000]

    def rank(p: Path) -> int:
        return next((i for i, k in enumerate(PREFERENCE) if k in p.name), len(PREFERENCE))

    return min(files, key=rank) if files else None


def _key() -> str | None:
    """Clé du service en ligne : variable d'environnement, sinon ~/hermy/.dictee-cle."""
    k = (os.environ.get("HERMY_STT_KEY") or "").strip()
    if not k:
        try:
            k = KEY_FILE.read_text(encoding="utf-8").strip()
        except OSError:
            return None
    return k if 20 <= len(k) <= 256 and re.fullmatch(r"[A-Za-z0-9_.\-]+", k) else None


def cloud_first() -> bool:
    """Vrai seulement si on a choisi Groq d'abord ; par défaut, le Mac passe en premier."""
    v = (os.environ.get("HERMY_STT_ORDRE") or "").strip().lower()
    if not v:
        try:
            v = ORDER_FILE.read_text(encoding="utf-8").strip().lower()
        except OSError:
            v = ""
    return v in ("groq", "en-ligne", "en ligne", "cloud")


def _engines() -> list[str]:
    """Moteurs disponibles, dans l'ordre où ils sont essayés."""
    local = bool(_binary() and _model())
    cloud = bool(_key())
    order = ["cloud", "local"] if cloud_first() else ["local", "cloud"]
    return [e for e in order if (e == "local" and local) or (e == "cloud" and cloud)]


def _label(engine: str) -> str:
    return "whisper.cpp" if engine == "local" else ("groq" if "groq.com" in CLOUD_URL else "en ligne")


def live_ready() -> bool:
    """Transcription en direct possible : serveur Whisper local, ou Groq s'il passe en premier."""
    eng = _engines()
    if "local" in eng and _server_bin():
        return True
    return bool(eng) and eng[0] == "cloud"


def status() -> dict:
    eng = _engines()
    m = _model()
    if not eng:
        return {"ready": False, "engine": "whisper.cpp" if _binary() else None, "model": m.name if m else None, "fallback": None}
    first = eng[0]
    return {
        "ready": True,
        "engine": _label(first),
        "model": (m.name if m else None) if first == "local" else CLOUD_MODEL,
        "fallback": _label(eng[1]) if len(eng) > 1 else None,
    }


def _clean(text: str) -> str:
    return re.sub(r"\s{2,}", " ", NOISE.sub("", text or "")).strip()


def _cloud(wav: bytes, lang: str, key: str) -> str:
    boundary = "hermy" + uuid.uuid4().hex
    fields = {"model": CLOUD_MODEL, "language": lang, "response_format": "json", "temperature": "0", "prompt": PROMPT}
    body = b"".join(
        f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode("utf-8") for k, v in fields.items()
    ) + (
        f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="voix.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode()
        + wav + f"\r\n--{boundary}--\r\n".encode()
    )
    req = urllib.request.Request(CLOUD_URL, data=body, method="POST", headers={
        "Authorization": f"Bearer {key}",
        "Content-Type": f"multipart/form-data; boundary={boundary}",
        "User-Agent": "Hermy",
    })
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            data = json.loads(r.read().decode("utf-8") or "{}")
    except urllib.error.HTTPError as e:
        if e.code in (401, 403):
            raise PermissionError("Clé de dictée refusée : relance ~/hermy/cle-dictee.sh.") from None
        if e.code == 429:
            raise RuntimeError("Dictée en ligne saturée pour l'instant, réessaie dans une minute.") from None
        raise RuntimeError(f"Dictée en ligne indisponible ({e.code}).") from None
    return _clean(str(data.get("text") or ""))


def is_wav(data: bytes) -> bool:
    return len(data) > 44 and data[:4] == b"RIFF" and data[8:12] == b"WAVE"


# ----------------------------------------------------------------------------- serveur Whisper local
def _touch() -> None:
    try:
        LAST_USE.parent.mkdir(parents=True, exist_ok=True)
        LAST_USE.touch()
    except OSError:
        pass


def server_alive(timeout: float = 0.4) -> bool:
    try:
        urllib.request.urlopen(f"http://127.0.0.1:{SERVER_PORT}/", timeout=timeout).close()
        return True
    except urllib.error.HTTPError:
        return True  # il répond : c'est lui
    except Exception:  # noqa: BLE001
        return False


def warm() -> bool:
    """Prépare la dictée rapide (modèle chargé en mémoire) sans attendre. Vrai s'il est déjà prêt."""
    if "local" not in _engines() or not (_server_bin() and _model()):
        return False
    _touch()
    if server_alive():
        return True
    with _START["lock"]:
        if time.time() - _START["at"] < 25:  # démarrage déjà lancé
            return False
        _START["at"] = time.time()
    try:
        subprocess.Popen(
            [sys.executable, str(Path(__file__).resolve()), "serve-whisper"],
            stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            cwd=str(ROOT), start_new_session=True,
        )
    except OSError:
        pass
    return False


def serve_whisper() -> None:
    """Gardien du serveur Whisper : le lance, l'arrête après SERVER_IDLE secondes sans dictée
    (quel que soit le processus qui l'utilise), et ne laisse jamais de serveur orphelin."""
    b, m = _server_bin(), _model()
    if not (b and m) or server_alive():
        return
    logs = ROOT / "logs"
    logs.mkdir(exist_ok=True)
    threads = str(max(2, min(8, (os.cpu_count() or 4) - 1)))
    with open(logs / "whisper-server.log", "ab") as log:
        child = subprocess.Popen(
            [b, "-m", str(m), "-l", "fr", "-t", threads, "--host", "127.0.0.1", "--port", str(SERVER_PORT)],
            stdin=subprocess.DEVNULL, stdout=log, stderr=log,
        )

        def stop(*_):
            raise SystemExit(0)

        for sig in (signal.SIGTERM, signal.SIGHUP, signal.SIGINT):
            signal.signal(sig, stop)
        _touch()
        try:
            while child.poll() is None:
                time.sleep(10)
                try:
                    idle = time.time() - LAST_USE.stat().st_mtime
                except OSError:
                    idle = 0
                if idle > SERVER_IDLE:
                    break
        finally:
            if child.poll() is None:
                child.terminate()
                try:
                    child.wait(10)
                except subprocess.TimeoutExpired:
                    child.kill()


def _server(wav: bytes, lang: str, timeout: float) -> str:
    _touch()
    boundary = "hermy" + uuid.uuid4().hex
    fields = {"temperature": "0.0", "response_format": "json", "language": lang, "prompt": PROMPT, "no_timestamps": "true"}
    body = b"".join(
        f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode("utf-8") for k, v in fields.items()
    ) + (
        f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="voix.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode()
        + wav + f"\r\n--{boundary}--\r\n".encode()
    )
    req = urllib.request.Request(f"http://127.0.0.1:{SERVER_PORT}/inference", data=body, method="POST",
                                 headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        data = json.loads(r.read().decode("utf-8") or "{}")
    if "error" in data and not data.get("text"):
        raise RuntimeError("La transcription a échoué sur le Mac.")
    return _clean(str(data.get("text") or ""))


def transcribe(wav: bytes, lang: str = "fr", partial: bool = False) -> str:
    """Texte dicté (peut être vide). Essaie les moteurs dans l'ordre (le Mac d'abord par défaut) ;
    un échec passe au suivant. Lève RuntimeError (message lisible) si aucun n'aboutit.
    partial=True : aperçu pendant qu'on parle, seulement par un moteur rapide (sinon RuntimeError)."""
    if not is_wav(wav) or len(wav) > MAX_WAV:
        raise RuntimeError("Audio invalide.")
    eng = _engines()
    if not eng:
        raise RuntimeError("Dictée non installée sur le Mac.")
    if partial:
        if "local" in eng and server_alive():
            return _server(wav, lang, 8)
        if eng[0] == "cloud":
            return _cloud(wav, lang, _key() or "")
        if "local" in eng:
            warm()
        raise RuntimeError("Aperçu en direct indisponible.")
    last = "La transcription a échoué."
    for i, e in enumerate(eng):
        backup = i + 1 < len(eng)
        try:
            if e == "cloud":
                return _cloud(wav, lang, _key() or "")
            return _local(wav, lang, timeout=30 if backup else 120)
        except PermissionError as err:
            last = str(err)
        except RuntimeError as err:
            last = str(err)
        except Exception:  # noqa: BLE001  (réseau coupé, délai dépassé : on passe au suivant)
            last = "Dictée en ligne injoignable." if e == "cloud" else "La transcription a échoué sur le Mac."
    raise RuntimeError(last)


def _local(wav: bytes, lang: str, timeout: int = 120) -> str:
    b, m = _binary(), _model()
    if not (b and m):
        raise RuntimeError("Dictée non installée sur le Mac.")
    if server_alive():  # modèle déjà en mémoire : bien plus rapide
        try:
            return _server(wav, lang, min(timeout, 60))
        except Exception:  # noqa: BLE001  (serveur arrêté entre-temps : whisper-cli prend le relais)
            pass
    else:
        warm()  # la prochaine phrase ira plus vite
    with tempfile.TemporaryDirectory(prefix="hermy-voix-") as d:
        f = Path(d) / "voix.wav"
        f.write_bytes(wav)
        threads = str(max(2, min(8, (os.cpu_count() or 4) - 1)))
        proc = subprocess.run(
            [b, "-m", str(m), "-f", str(f), "-l", lang, "-nt", "-np", "-t", threads, "--prompt", PROMPT],
            capture_output=True, text=True, timeout=timeout,
        )
    text = " ".join(line.strip() for line in (proc.stdout or "").splitlines() if line.strip())
    text = _clean(text)
    if proc.returncode != 0 and not text:
        raise RuntimeError("La transcription a échoué sur le Mac.")
    return text


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "serve-whisper":
        serve_whisper()
    else:
        print(json.dumps({**status(), "live": live_ready(), "server": server_alive()}, ensure_ascii=False))
