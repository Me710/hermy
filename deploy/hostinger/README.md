# Déploiement Hostinger — pas à pas

## Ce qui marche sur un hébergement mutualisé Hostinger

| Élément | Statut |
|---|---|
| PWA (fichiers statiques) | oui |
| API Node (agenda, journal, chat) | oui, plans **Business / Cloud** (Web App Node.js) |
| Synchronisation depuis le Mac | oui (le Mac sort, l'hôte n'entre pas) |
| Chat avec les agents | oui, en asynchrone (file + relève) |
| Agents qui tournent sur l'hôte | non — ils restent sur le Mac |
| WebSocket entrant | non — l'interface utilise du polling, donc aucun impact |
| Requête > 120 s | non — `POST /api/chat` répond tout de suite, la réponse arrive par polling |

Processus arrêté après inactivité : le Mac interroge `/sync/pending` toutes les 4 s,
ce qui maintient l'app éveillée.

## Déployer

### 1. Archive

```bash
cd ~/hermy/deploy/hostinger && ./build.sh     # → dist/hermy.zip
```

### 2. Créer l'app dans hPanel

Websites → **Add Website** → **Node.js web app** → *Upload your files* → `hermy.zip`.
Réglages détectés / à forcer :

- Framework preset : **Other**
- Node.js : **22**
- Root directory : `.`
- Build command : *(vide)*
- Entry file : `server.js`
- Package manager : **npm**

### 3. Variables d'environnement (hPanel → Environment)

```
SYNC_TOKEN=<jeton A, long et aléatoire>
APP_TOKEN=<jeton B, long et aléatoire>
DATA_DIR=/home/uXXXXXXXX/domains/<domaine>/hermy-data
```

`DATA_DIR` doit être **hors du dossier de build** : à chaque déploiement, le code est
remplacé, pas ce dossier.

### 4. Côté Mac (~/.hermy/.env ou ~/hermy/.env)

```
HERMY_REMOTE_URL=https://<domaine>
HERMY_SYNC_TOKEN=<jeton A>
```

Puis :

```bash
python3 ~/hermy/sync.py --push     # premier envoi
python3 ~/hermy/sync.py --loop     # en continu (LaunchAgent ou cron)
```

### 5. Vérifier

```bash
curl https://<domaine>/api/health
# {"ok":true,"hosted":true,"snapshot":"...","age_s":12}
```

Ouvrir `https://<domaine>/?token=<jeton B>` : le cookie est posé, l'app se charge.
Menu du navigateur → **Ajouter à l'écran d'accueil** : installation PWA complète,
possible uniquement en HTTPS.

## Alternative : sans hPanel (API)

Avec un jeton API (hPanel → API), le déploiement est scriptable :

1. `POST /api/hosting/v1/files/upload-urls` `{username, domain}` → URL TUS
2. `POST {url}/hermy.zip?override=true` puis `PATCH` du fichier (TUS 1.0.0)
3. `POST /api/hosting/v1/accounts/{username}/websites/{domain}/nodejs/builds`
   avec `source_type: "archive"`, `archive_path: "hermy.zip"`, `entry_file: "server.js"`,
   `root_directory: "."`, `app_type: "other"`, `node_version: 22`

## Si le plan ne propose pas Node.js

- **VPS Hostinger** : tout fonctionne (Node + Caddy + systemd, voir `docs/hostinger.md`).
- **Mutualisé sans Node** : déployer seulement `static/` comme site statique, et
  garder l'API sur le Mac via un tunnel. Le chat et la synchro exigeront alors que
  le Mac soit joignable.
