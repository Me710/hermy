# Hermy — interface unifiée (agenda + journal des agents)

[![License: MIT](https://img.shields.io/badge/License-MIT-1C1917.svg)](LICENSE)
[![Hermes Agent](https://img.shields.io/badge/propulsé%20par-Hermes%20Agent%20(Nous%20Research)-F97316)](https://hermes-agent.nousresearch.com)

> Interface PWA pour piloter plusieurs agents [Hermes](https://hermes-agent.nousresearch.com) (Nous Research) : un agenda unifié, le journal de tous les agents, et un chat par agent — chacun avec sa mémoire et ses compétences.

Interface web installable (PWA) qui sort Hermy de Telegram : un seul endroit pour
voir **tous les calendriers** et **tout ce que les agents ont dit**, avec un
historique consultable et cherchable.

## Ce qu'elle fait

- **Agenda unifié** — lit le calendrier macOS via EventKit (`agenda_today.sh`), donc
  Outlook/M365, Google, iCloud et jours fériés arrivent dans la même grille, avec les
  récurrences résolues. Vue jour + vue mois, lien Teams direct.
- **Journal** — agrège les bases Hermes (`~/.hermes/state.db` + les 8 profils) :
  digests cron, réponses des agents, échanges Telegram/desktop. Filtre par agent,
  recherche plein texte, regroupement par jour, feuille de conversation complète.
- **Agents** — une carte par agent (Hermy, Félix, Prosper, Victor, Iris, Diane,
  Mireille, Relations) avec volume sur 7 jours et dernier message.

## Chat avec les agents

Onglet **Chat** : chaque agent répond depuis son propre profil Hermes (`hermes -p
<profil> -z "<message>"`), donc avec sa mémoire, ses carnets et ses compétences.
La réponse arrive en 10-60 s ; l'interface affiche un indicateur de saisie et
interroge `/api/chat` toutes les 2,5 s.

- Un seul échange à la fois par agent (409 si l'agent est déjà occupé).
- Historique stocké dans `data/chat.db` (table `chat`).
- `POST /api/chat {agent, text}` déclenche le traitement ; `GET /api/chat?agent=&after=` lit le fil.

## Hébergement

Voir `docs/railway.md` (déploiement réel) et `docs/hostinger.md` (variante).
Résumé : l'interface peut vivre sur un VPS, un mutualisé Node ou Railway, mais le
calendrier (EventKit) et les agents restent sur le Mac. `sync.py` pousse un
instantané et relaie les messages ; `deploy/hostinger/server.js` est le jumeau
Node prêt à déployer.

En ligne : `https://hermy-production.up.railway.app` (workspace YTILIKAN, volume
`/data`, relève automatique par LaunchAgent `ca.christiannebot.hermy.sync`).

## Lancer

```bash
cd ~/hermy
./start.sh              # http://127.0.0.1:8787
```

Démarrage automatique au login (macOS) :

```bash
mkdir -p ~/hermy/logs
cp ~/hermy/ca.christiannebot.hermy.plist ~/Library/LaunchAgents/
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/ca.christiannebot.hermy.plist
```

Arrêt / rechargement : `launchctl bootout gui/$(id -u)/ca.christiannebot.hermy`.

## Accès depuis le téléphone

1. Trouver l'IP du Mac : `ipconfig getifaddr en0`.
2. Dans le navigateur du Huawei : `http://IP:8787`.
3. Menu du navigateur → **Ajouter à l'écran d'accueil**. L'app s'ouvre en plein
   écran, sans barre d'adresse, avec son icône.

Pour un accès hors du Wi-Fi, il faut exposer le port (reverse proxy HTTPS) et
définir un jeton dans `.env` :

```bash
cp .env.example .env
# HERMY_TOKEN=un-mot-de-passe-long
```

Sans jeton renseigné, l'app est ouverte à quiconque atteint le port : ne pas
l'exposer tel quel sur Internet.

## API

| Route | Description |
|---|---|
| `GET /api/health` | état du service |
| `GET /api/day?date=AAAA-MM-JJ` | événements + messages du jour |
| `GET /api/agenda?start=…&days=N` | plage d'événements (max 120 j) |
| `GET /api/journal?agent=&q=&since=&limit=` | fil du journal |
| `GET /api/agents` | volumes par agent, dernier message |
| `GET /api/session?agent=&session=` | conversation complète d'une session |
| `GET /api/search?q=` | recherche plein texte |
| `GET /api/export` | instantané complet (agenda + journal + agents) |
| `GET /api/chat?agent=&after=` | fil de conversation avec un agent |
| `POST /api/chat` | envoie un message à un agent |
| `GET /api/chat/overview` | dernier échange et état par agent |

## Structure

```
server.py          serveur HTTP stdlib (aucune dépendance), API + chat
sync.py            pont vers un hôte distant (push instantané + relève des messages)
deploy/hostinger/  jumeau Node pour l'hébergement
gen_icons.py       génère les icônes PWA
static/            index.html, app.js, styles.css + styles-v2.css, avatars/, manifest
start.sh           lancement + chargement de .env
docs/              hostinger.md, captures
```

## Notes techniques

- Le calendrier est lu en shell vers `agenda_ek/HermesAgenda.app` : macOS applique
  la permission Calendrier à cette app, pas au serveur. Si les événements
  disparaissent, relancer `~/.hermes/scripts/agenda_today.sh` à la main.
- Les messages markdown sont nettoyés côté serveur (titres, gras, liens) pour un
  rendu texte propre.
- Le journal est mis en cache 45 s ; le bouton ↻ du header vide le cache.
