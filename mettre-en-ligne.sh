#!/bin/bash
# Met Hermy à jour en une commande :
#   1. redémarre le serveur local et la synchro (nouveau code serveur, nouveaux réglages partagés) ;
#   2. recopie le front dans le paquet Railway ;
#   3. déploie sur Railway (l'iPhone et le bureau en ligne reçoivent la nouvelle version).
set -euo pipefail
cd "$(dirname "$0")"
uid="$(id -u)"

echo "1/3  Redémarrage du serveur local et de la synchro…"
launchctl kickstart -k "gui/$uid/ca.christiannebot.hermy"
launchctl kickstart -k "gui/$uid/ca.christiannebot.hermy.sync"

echo "2/3  Copie du front dans le paquet Railway…"
cp -R static/. deploy/railway/app/static/

echo "3/3  Déploiement sur Railway…"
cd deploy/railway/app
railway up -s hermy -d

echo "Terminé. Ouvre l'app (ou recharge-la deux fois) pour voir la nouvelle version."
