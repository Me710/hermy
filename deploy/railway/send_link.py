"""Prépare le message Telegram contenant le lien d'accès (jeton inclus).

Le jeton n'est jamais affiché : il est écrit dans un fichier temporaire (600) que
`hermes send -f` utilise, et conservé dans docs/lien-railway.txt pour référence.
"""
from __future__ import annotations

import os
import re
from pathlib import Path

home = Path.home()
env = (home / "hermy" / ".env").read_text(encoding="utf-8")


def value(key: str) -> str:
    m = re.search(rf"^{key}=(.+)$", env, re.M)
    return m.group(1).strip() if m else ""


url = value("HERMY_REMOTE_URL")
tok = value("HERMY_APP_TOKEN")
if not url or not tok:
    raise SystemExit("URL ou jeton manquant dans ~/hermy/.env")

link = f"{url}/?token={tok}"

msg = (
    "Hermy tourne maintenant en ligne (Railway).\n\n"
    f"{link}\n\n"
    "Ouvre ce lien une seule fois sur le Huawei : le jeton se mémorise ensuite.\n"
    "Puis menu du navigateur → Ajouter à l'écran d'accueil, pour l'icône et le plein écran.\n\n"
    "Agenda et journal se rafraîchissent seuls (2 min). Le chat répond en 15-30 s, "
    "tant que le Mac est allumé."
)

tmp = Path("/tmp/hermy-link.txt")
tmp.write_text(msg, encoding="utf-8")
os.chmod(tmp, 0o600)

ref = home / "hermy" / "docs" / "lien-railway.txt"
ref.parent.mkdir(exist_ok=True)
ref.write_text(link + "\n", encoding="utf-8")
os.chmod(ref, 0o600)

print(f"message prêt ({len(msg)} car.), lien enregistré dans {ref}")
print(f"hôte : {url}")
