#!/bin/bash
# Lance l'interface Hermy (agenda unifié + journal des agents).
cd "$(dirname "$0")" || exit 1
[ -f .env ] && { set -a; . ./.env; set +a; }

# launchd a un PATH minimal : on cible explicitement le python 3.14 de Homebrew,
# sinon /usr/bin/python3 (3.9) est utilisé.
PY="${HERMY_PYTHON:-/opt/homebrew/bin/python3}"
[ -x "$PY" ] || PY="$(command -v python3)"

exec "$PY" server.py "$@"
