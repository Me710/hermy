"""Met à jour HERMY_REMOTE_URL dans ~/hermy/.env sans toucher aux autres clés."""
from __future__ import annotations

import os
import sys
from pathlib import Path

url = (sys.argv[1] if len(sys.argv) > 1 else "").strip().rstrip("/")
env = Path.home() / "hermy" / ".env"

lines = env.read_text(encoding="utf-8").splitlines() if env.exists() else []
out: list[str] = []
found = False
for line in lines:
    if line.startswith("HERMY_REMOTE_URL="):
        out.append(f"HERMY_REMOTE_URL={url}")
        found = True
    else:
        out.append(line)
if not found:
    out.append(f"HERMY_REMOTE_URL={url}")

env.write_text("\n".join(out) + "\n", encoding="utf-8")
os.chmod(env, 0o600)
print(f"HERMY_REMOTE_URL = {url or '(vide)'}")
