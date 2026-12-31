#!/bin/bash
# Dictée locale pour Hermy : whisper.cpp + un modèle, tout reste sur le Mac.
# Utile pour Brave et Firefox (leur navigateur ne sait pas dicter) et pour dicter depuis le téléphone.
# Usage : ~/hermy/installer-dictee.sh            (modèle large-v3-turbo, ~570 Mo, le plus précis)
#         ~/hermy/installer-dictee.sh small      (~190 Mo, plus rapide, un peu moins précis)
set -euo pipefail
cd "$(dirname "$0")"
case "${1:-turbo}" in
  small) MODEL="ggml-small-q5_1.bin" ;;
  *)     MODEL="ggml-large-v3-turbo-q5_0.bin" ;;
esac

echo "1/3  whisper.cpp…"
if ! command -v brew >/dev/null; then
  echo "Homebrew est requis : https://brew.sh"; exit 1
fi
brew list whisper-cpp >/dev/null 2>&1 || brew install whisper-cpp

echo "2/3  Modèle ${MODEL}…"
mkdir -p models
if [ ! -s "models/$MODEL" ]; then
  curl -L --fail --progress-bar -o "models/$MODEL.part" "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/$MODEL"
  mv "models/$MODEL.part" "models/$MODEL"
fi

echo "3/3  Redémarrage de Hermy…"
launchctl kickstart -k "gui/$(id -u)/ca.christiannebot.hermy" || true
launchctl kickstart -k "gui/$(id -u)/ca.christiannebot.hermy.sync" || true
echo "Dictée locale prête. Dans Hermy : ⌘K puis le micro, ou ⌘⇧K pour parler tout de suite."
