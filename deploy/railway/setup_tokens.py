"""Génère les jetons de synchronisation et les écrit dans ~/hermy/.env (600).

N'affiche jamais les valeurs : seulement le nom des clés et leur empreinte.
"""
from __future__ import annotations

import hashlib
import os
import secrets
from pathlib import Path

env = Path.home() / "hermy" / ".env"
lines: list[str] = []
if env.exists():
    lines = env.read_text(encoding="utf-8").splitlines()

values: dict[str, str] = {}
for line in lines:
    if "=" in line and not line.strip().startswith("#"):
        k, v = line.split("=", 1)
        values[k.strip()] = v.strip()

created = []
for key in ("HERMY_SYNC_TOKEN", "HERMY_APP_TOKEN"):
    if not values.get(key):
        values[key] = secrets.token_hex(24)
        created.append(key)

values.setdefault("HERMY_REMOTE_URL", "")
values.setdefault("HERMY_TOKEN", "")
values.setdefault("HERMY_PORT", "8787")

out = [
    "# Interface Hermy — secrets locaux (ne pas versionner)",
]
for k in ("HERMY_PORT", "HERMY_TOKEN", "HERMY_REMOTE_URL", "HERMY_SYNC_TOKEN", "HERMY_APP_TOKEN"):
    out.append(f"{k}={values[k]}")
out.append("")

env.write_text("\n".join(out), encoding="utf-8")
os.chmod(env, 0o600)

for k in ("HERMY_SYNC_TOKEN", "HERMY_APP_TOKEN"):
    digest = hashlib.sha256(values[k].encode()).hexdigest()[:8]
    print(f"{k}: {'créé' if k in created else 'conservé'} — empreinte {digest}")
print(f"fichier : {env} (600)")
