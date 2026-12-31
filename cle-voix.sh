#!/bin/bash
# Voix de lecture naturelle pour Hermy : Google (voix Chirp 3 HD) ou Azure (voix neuronales québécoises).
# La clé reste sur le Mac, dans ~/hermy/.voix-cle (lisible par toi seul, jamais dans git ni dans le chat).
# Usage : ~/hermy/cle-voix.sh google     colle ta clé Google Cloud (AIza…), puis choisis la voix à l'oreille
#         ~/hermy/cle-voix.sh azure      colle ta clé Azure Speech et sa région, puis choisis la voix
#         ~/hermy/cle-voix.sh choisir    réécouter les voix et en changer
#         ~/hermy/cle-voix.sh retirer    revenir à la voix de l'appareil
set -euo pipefail
cd "$(dirname "$0")"
PY="${HERMY_PYTHON:-/opt/homebrew/bin/python3}"
[ -x "${PY}" ] || PY="$(command -v python3)"

redemarrer() {
  launchctl kickstart -k "gui/$(id -u)/ca.christiannebot.hermy" || true
  launchctl kickstart -k "gui/$(id -u)/ca.christiannebot.hermy.sync" || true
}

case "${1:-}" in
  google|azure) FOURNISSEUR="$1" ;;
  choisir)
    "${PY}" tts.py choisir
    redemarrer
    exit 0 ;;
  retirer)
    rm -f .voix-cle .voix.json
    redemarrer
    echo "Voix naturelle retirée : Hermy lit avec la voix de l'appareil."
    exit 0 ;;
  *)
    sed -n '2,7p' "$0" | sed 's/^# \{0,1\}//'
    exit 1 ;;
esac

if [ "${FOURNISSEUR}" = "google" ]; then
  printf "Colle ta clé Google Cloud (elle commence par AIza), puis Entrée : "
else
  printf "Colle ta clé Azure Speech (Clé 1), puis Entrée : "
fi
IFS= read -rs CLE
echo
CLE="$(printf '%s' "${CLE}" | tr -d '[:space:]')"
REGION=""
if [ "${FOURNISSEUR}" = "google" ]; then
  case "${CLE}" in
    AIza*) ;;
    *) echo "Ce n'est pas une clé Google Cloud : elle doit commencer par AIza. Rien n'a été enregistré."; exit 1 ;;
  esac
else
  if [ "${#CLE}" -lt 32 ]; then
    echo "Cette clé Azure semble incomplète. Rien n'a été enregistré."; exit 1
  fi
  printf "Région de la ressource Azure (par exemple canadacentral ou eastus) : "
  IFS= read -r REGION
  REGION="$(printf '%s' "${REGION}" | tr 'A-Z' 'a-z' | tr -cd 'a-z0-9')"
  [ -n "${REGION}" ] || { echo "Région manquante. Rien n'a été enregistré."; exit 1; }
fi

( umask 077; printf '%s' "${CLE}" > .voix-cle )
chmod 600 .voix-cle
unset CLE

echo "Vérification de la clé…"
if ! "${PY}" tts.py configurer "${FOURNISSEUR}" "${REGION}"; then
  rm -f .voix-cle .voix.json
  echo "La clé n'a pas été enregistrée."
  exit 1
fi

"${PY}" tts.py choisir
redemarrer
echo "Voix naturelle prête. Dans Hermy : coche « Lire les réponses » dans ⌘K, ou parle avec ⌘⇧K."
