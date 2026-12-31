#!/bin/bash
# Dictée en ligne pour Hermy : Whisper large-v3-turbo chez Groq, en secours de la dictée du Mac.
# La clé reste sur le Mac, dans ~/hermy/.dictee-cle (lisible par toi seul, jamais dans git ni dans le chat).
# Usage : ~/hermy/cle-dictee.sh           colle la clé quand elle est demandée (rien ne s'affiche), puis Entrée
#         ~/hermy/cle-dictee.sh local     le Mac d'abord, Groq en secours (par défaut)
#         ~/hermy/cle-dictee.sh groq      Groq d'abord, le Mac en secours
#         ~/hermy/cle-dictee.sh retirer   retirer la clé : la dictée du Mac seule
set -euo pipefail
cd "$(dirname "$0")"
FICHIER=".dictee-cle"

redemarrer() {
  launchctl kickstart -k "gui/$(id -u)/ca.christiannebot.hermy" || true
  launchctl kickstart -k "gui/$(id -u)/ca.christiannebot.hermy.sync" || true
}

case "${1:-}" in
  local)
    rm -f .dictee-ordre
    redemarrer
    echo "Ordre : le Mac d'abord, Groq en secours."
    exit 0 ;;
  groq)
    printf 'groq\n' > .dictee-ordre
    redemarrer
    echo "Ordre : Groq d'abord, le Mac en secours. Pour revenir : ~/hermy/cle-dictee.sh local"
    exit 0 ;;
esac

if [ "${1:-}" = "retirer" ]; then
  rm -f "${FICHIER}"
  redemarrer
  echo "Clé retirée. Hermy revient à la dictée locale."
  exit 0
fi

printf "Colle ta clé Groq (elle commence par gsk_), puis Entrée : "
IFS= read -rs CLE
echo
CLE="$(printf '%s' "${CLE}" | tr -d '[:space:]')"
case "${CLE}" in
  gsk_*) ;;
  *) echo "Ce n'est pas une clé Groq : elle doit commencer par gsk_. Rien n'a été enregistré."; exit 1 ;;
esac

echo "Vérification auprès de Groq…"
CODE="$(printf 'Authorization: Bearer %s\n' "${CLE}" | curl -s -o /dev/null -w '%{http_code}' -H @- https://api.groq.com/openai/v1/models || true)"
case "${CODE}" in
  200) ;;
  401|403) echo "Groq refuse cette clé (${CODE}). Vérifie-la sur console.groq.com/keys. Rien n'a été enregistré."; exit 1 ;;
  *) echo "Groq injoignable pour l'instant (code ${CODE:-aucun}) : la clé est enregistrée quand même." ;;
esac

( umask 077; printf '%s' "${CLE}" > "${FICHIER}" )
chmod 600 "${FICHIER}"
unset CLE
redemarrer
echo "Clé enregistrée : Groq sert de secours à la dictée du Mac (~/hermy/cle-dictee.sh groq pour l'inverser)."
