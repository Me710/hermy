# Prompt de revue — Hermy (Claude Opus 5.5)

À coller dans Claude. Si tu utilises Claude Code, lance-le dans `~/hermy` et colle le prompt tel quel. Si tu utilises Claude web/desktop sans accès aux fichiers, joins en pièce jointe les fichiers listés dans « Livrables » en bas.

---

## CONTEXTE

Tu es un reviewer senior UI/UX et front-end. Revue critique, sans complaisance, d'une petite application personnelle : **Hermy**, la façade web de mon assistant (PWA installée sur iPhone + vue desktop). Utilisateur unique (moi), interface en français, thème sombre. Le back-end réel (EventKit, agents IA) tourne sur mon Mac ; l'hébergement Railway ne sert que la façade + un relais de messages.

## ARCHITECTURE EXACTE

- `server.py` (689 l., Python stdlib pur, zéro dépendance) : serveur local port 8787. Routes `/api/day`, `/api/agenda`, `/api/journal`, `/api/agents`, `/api/session`, `/api/chat`, `/api/chat/overview`, `/api/health`, `/api/search`, `/api/export`. Lit SQLite EventKit via un script pont, jointure `messages → sessions`, cache mémoire 45 s.
- `static/` : le front. `app.js` (1117 l., vanilla JS, routeur par hash, 5 vues : Aujourd'hui, Agenda, Journal, Agents, Chat), `styles.css` (666 l.) + `styles-v2.css` (399 l.), `index.html` (74 l.), `sw.js` (41 l., coquille PWA cache-first), avatars JPG.
- `sync.py` (178 l.) : pousse un instantané toutes les 2 min vers l'hébergeur, relève la file de chat toutes les 4 s.
- `deploy/railway/app/` : jumeau Node zéro dépendance (`server.js` 434 l., `auth.js` 292 l. : session HMAC cookie 30 j, échange lien/jeton, reCAPTCHA v2 optionnel, passkeys WebAuthn ES256 vérifiées à la main en CBOR minimal). Volume `/data` : snapshot + chat.db.
- Le package `deploy/railway/app/static/` est une copie exacte de `static/`.

## ÉTAT RÉCENT (ne pas re-proposer ce qui est fait)

Trois passes de révision viennent d'être livrées (v8 → v10) :
- Aujourd'hui : flux du jour plafonné à 5 messages + bouton « Voir les N autres » vers le journal.
- Chat : en-tête compact (avatar + nom + rôle), bandeau d'agents 48 px, horodatages SOUS les bulles, scroll **interne** au fil (body figé via `body.in-chat`, `main` en flex, composeur dans le flux, autoscroll uniquement si on était déjà près du bas).
- Journal : chevron discret au lieu d'un lien répété, « Lire la suite » seulement si texte tronqué.
- Agents : ligne de stats lisible + bouton « écrire » qui ouvre le chat de l'agent.
- Desktop (≥ 900 px) : nav en **rail vertical fixe** à gauche (208 px, marque dans le rail, onglet actif en pilule orange pâle, topbar réduite à un groupe flottant en haut à droite), vue Aujourd'hui en **2 colonnes** (agenda | messages), étiquettes de jours collantes (sticky) dans le Journal.
- Mobile : barre d'onglets en bas (volontairement inchangée), mêmes étiquettes collantes sous la topbar.

## SYSTÈME DE DESIGN — CONTRAINTES NON NÉGOCIABLES

- Palette : orange `#F97316`, gris/neutres, encre `#1C1917`, blanc. **Aucune autre couleur** : pas de vert, bleu, rouge, violet, ambre. Statut positif = orange, erreur/attention = gris. Max 3 couleurs.
- Interface en français, accents obligatoires (é, è, ’), **aucun émoji**.
- Animations : blur-in + stagger (déjà en place, honorer `prefers-reduced-motion`). Panneaux en SlideOver/feuilles, pas d'accordéons de sidebar.
- Densité : padding minimal dans les modales (ordre de `px-4 py-3`), contenu dimensionné, pas d'espace blanc gratuit. Une seule zone de scroll par vue.
- Mobile-first (400 px de large = référence), desktop = colonne centrée max 760 px + rail 208 px.

## INVARIANTS TECHNIQUES À RESPECTER

- Vanilla JS uniquement. **Aucune dépendance ajoutée** (ni framework, ni lib CSS/JS, ni npm côté front).
- Toute modif de front exige : bump des `?v=N` dans `index.html` ET des URL dans `sw.js` ET du `SHELL` — sinon le service worker sert l'ancienne version.
- Le protocole chat : un tour = lancement d'un agent en sous-processus (10-20 s), sérialisation par agent (409 si busy), ligne `pending` puis mise à jour ; le client polle toutes les 2,5 s et ne fait jamais avancer son curseur `after` au-delà d'un message `pending`.
- Le serveur distant est en UTC : les heures s'affichent côté client depuis `ts`, jamais d'heure fabriquée serveur.
- `POST /api/chat` doit être traité AVANT la branche GET des routes `/api` côté Node.
- Passkeys : exigent un domaine registrable (pas `*.up.railway.app`).

## MISSION

Fais une revue en deux volets et rends-la par priorité décroissante.

**1. UI/UX (le plus important pour moi)** — vue par vue, en te mettant à la place de l'utilisateur sur deux contextes : iPhone 400×860 (PWA) et desktop 1280×800 (rail). Évalue : hiérarchie visuelle, densité, respirations inutiles, cohérence des rayons/espacements/typo, états (vide, chargement, erreur, focus), gestes et affordances, navigation clavier. Signale tout ce qui semble inachevé ou bruité.

**2. Code & robustesse** — dans l'ordre : `app.js` (fuites : `chatTimer`, écouteurs cumulés au fil des navigations ; conditions de course dans le polling ; XSS : tout passe par une fonction `esc()`, vérifie chaque `innerHTML`), `styles.css`/`styles-v2.css` (spécificités conflictuelles, media queries), `sw.js`, `server.py` et le jumeau Node (dérives de protocole entre les deux serveurs), `auth.js` (WebAuthn, vérification HMAC, gestion du cookie).

**Pistes connues à vérifier** (mais cherche surtout ce que je n'ai pas vu) :
- Le Journal rend jusqu'à 400 items DOM d'un coup — pertinence d'un rendu par fenêtres sans dépendance ?
- Pas d'en-têtes CSP / sécurité côté serveur.
- Polling 2,5 s permanent dans l'onglet chat même en arrière-plan.
- `overflow-wrap`/`word-break` sur les bulles : URL longues.
- Fiches d'accessibilité : rôles ARIA du rail, ordre de tabulation, contrastes (muted sur fond sombre).

**Hors périmètre** : l'inférence des agents (le fournisseur LLM local est à court de crédits, HTTP 402 — problème d'infra connu, ne le traite pas), et tout ce qui exigerait un nouveau service externe.

## FORMAT DE SORTIE ATTENDU

1. **Top 5 des corrections** qui changent le plus l'expérience, une phrase chacune.
2. **Liste complète des constats** en tableau : `Gravité (bloquant/important/mineur) | Volet | Fichier:ligne | Constat | Correction proposée`.
3. Pour chaque constat **important ou bloquant** : un patch concret (diff minimal) prêt à appliquer, respectant les contraintes ci-dessus.
4. Ce que tu ne changerais PAS et pourquoi (pour m'empêcher de casser ce qui marche).

Ne réécris pas l'application. Pas de refactoring global. Des corrections ciblées, argumentées, dans mes contraintes.

## LIVRABLES SI REVUE SANS ACCÈS AU DISQUE

Fichiers à joindre : `static/app.js`, `static/styles.css`, `static/styles-v2.css`, `static/index.html`, `static/sw.js`, `server.py`, `deploy/railway/app/server.js`, `deploy/railway/app/auth.js`.
