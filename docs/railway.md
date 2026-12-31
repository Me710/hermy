# Hermy sur Railway — déploiement réel

Service en ligne : `https://hermy.christiannebot.ca` (domaine perso, certificat
Let's Encrypt émis le 19 nov. 2026, HTTPS géré par Railway).
Secours : `https://hermy-production.up.railway.app` (le même service).

- Workspace : **YTILIKAN** (`nebotchristian6@gmail.com`)
- Projet : `hermy` (`7c4ed72c-4660-40c6-a6c3-8aca200819bc`)
- Service : `hermy` (`b8e45bdc-0b16-4738-8bd2-917aa1fbc6ba`)
- Volume : `hermy-volume` monté sur **/data** (instantané + historique de chat)
- Domaine : `hermy-production.up.railway.app`
- Variables : `SYNC_TOKEN`, `APP_TOKEN`, `DATA_DIR=/data`, `NODE_ENV=production`
  (les jetons vivent dans `~/hermy/.env`, jamais dans le dépôt)

## Ce qui tourne où

| Mac (source) | Railway (façade) |
|---|---|
| EventKit / Calendrier.app | PWA + API Node |
| 8 profils d'agents Hermes | snapshot.json, chat.json sur /data |
| `sync.py` (LaunchAgent) | domaine HTTPS public |

`sync.py` pousse un instantané toutes les 2 minutes et relève `/sync/pending`
toutes les 4 secondes, puis publie la réponse de l'agent. Le Mac peut être
éteint : l'app reste consultable, seul le chat attend son réveil.

## Redéployer après une modification du front

```bash
cp -R ~/hermy/static/. ~/hermy/deploy/railway/app/static/
cd ~/hermy/deploy/railway/app
railway up -s hermy -d
```

Le code serveur vient de `deploy/hostinger/server.js` (même jumeau) :

```bash
cp ~/hermy/deploy/hostinger/server.js ~/hermy/deploy/railway/app/server.js
```

## Commandes utiles

```bash
railway status                 # projet/environment liés
railway logs -s hermy          # logs runtime
railway deployment list        # historique
railway variable list --kv     # variables (valeurs sensibles : rediriger)
railway domain list -s hermy   # domaine
railway volume list            # volume et montage
```

## Pièges rencontrés

- **`railway init`** exige `--workspace` en mode non interactif.
- **`railway add -s hermy`** pose des questions : le service est créé, mais
  vérifier ensuite avec `railway status --json`.
- **DNS local** : le routeur répond NXDOMAIN pour `*.up.railway.app` alors que
  1.1.1.1 le résout. `sync.py` bascule automatiquement sur DNS-over-HTTPS puis
  se connecte à l'IP avec le SNI d'origine.
- **Cache navigateur** : les fichiers statiques partent avec `max-age=300` et le
  service worker garde la coquille. Après un changement de front, bumper
  `SHELL` dans `sw.js`, sinon l'ancienne version reste affichée.
- **Heures du chat** : le serveur Railway est en UTC. Le client formate à partir
  de `ts`, jamais de `time` fourni par l'hôte.
- **Composeur desktop** : la barre d'onglets est collante en bas ; le composeur
  doit être remonté (`bottom: 92px`) pour ne pas se superposer.

## Sécurité

| Mécanisme | État |
|---|---|
| Session signée (cookie HttpOnly, 30 j) | actif |
| Connexion par lien/jeton (`/auth/token`) | actif |
| reCAPTCHA v2 sur la saisie du jeton | implémenté, inactif sans clés |
| Passkey (WebAuthn, Touch ID) | implémenté et testé, bloqué par le domaine actuel |

### reCAPTCHA

Créer une paire de clés (v2 « case à cocher ») sur `google.com/recaptcha/admin`
pour le domaine, puis définir sur le service :

```
RECAPTCHA_SITE_KEY=...
RECAPTCHA_SECRET=...
```

Sans ces variables, le portail n'affiche pas de captcha et le serveur ne vérifie
rien. La vérification serveur (`/auth/token`) renvoie 400 « captcha manquant »
dès que le secret est défini.

### Passkeys

Fonctionnement vérifié côté serveur avec un authentificateur virtuel
(enregistrement puis connexion sur `localhost`).

Le domaine `hermy.christiannebot.ca` est en place : RP ID
`hermy.christiannebot.ca`, certificat Let's Encrypt valide, domaine vérifié côté
Railway. L'enrôlement final se fait depuis le navigateur du Mac (Touch ID) :
cadenas en haut à droite → « Ajouter une passkey ».

`up.railway.app` reste inutilisable pour les passkeys (suffixe public) : ne pas
s'en servir comme RP ID.

### Stockage

`data/auth.json` sur le volume : identifiants publics des passkeys (id, clé
P-256 en SPKI, compteur, dates). Aucun secret privé n'y figure. Supprimer le
fichier révoque toutes les passkeys. `SESSION_SECRET` (facultatif) permet de
révoquer les sessions en le changeant.


## Coût

Un service Node léger + volume 1 Go : quelques dollars par mois dans le plan
Hobby, facturé à l'usage. Le volume affiche l'espace provisionné, pas la taille
réelle des données (l'instantané fait moins de 2 Mo).
