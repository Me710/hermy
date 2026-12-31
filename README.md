<div align="center">

<img src="static/icons/icon-192.png" alt="" width="88">

# Hermy

**Une équipe d'agents IA personnels, réunie dans une seule app, sur ton Mac.**

Tu écris à Hermy, il confie ta demande au bon agent. Rien d'important ne part sans ton accord.

[![Licence : MIT](https://img.shields.io/badge/licence-MIT-F97316)](LICENSE)
[![Propulsé par Hermes Agent](https://img.shields.io/badge/propulsé%20par-Hermes%20Agent-1C1917)](https://hermes-agent.nousresearch.com)
![Python, sans dépendance](https://img.shields.io/badge/Python-sans%20dépendance-1C1917)
![PWA installable](https://img.shields.io/badge/PWA-installable-1C1917)

[Fonctions](#ce-que-fait-hermy) · [Démarrage](#démarrage-rapide) · [Agents](#les-agents) · [Sécurité](#sécurité) · [Hébergement](#hébergement) · [Contribuer](#contribuer)

</div>

![Le chat de Hermy : une demande répartie entre deux agents, puis un événement à valider](docs/images/chat.png)

Hermy est l'interface de plusieurs agents [Hermes](https://hermes-agent.nousresearch.com) (Nous Research). Chaque agent a son domaine, sa mémoire et ses limites. Hermy réunit leurs conversations, ton agenda et les actions qui attendent ton accord, sur l'ordinateur comme sur le téléphone.

## Ce que fait Hermy

- **Un seul chat pour toute l'équipe.** Une demande qui touche deux sujets est découpée, et chaque agent ne reçoit que sa partie. `@Félix` en tête de message s'adresse directement à lui.
- **Rien d'important sans ton accord.** Un agent propose, tu valides. Payer, acheter ou saisir un mot de passe reste bloqué, même avec ton accord.
- **Un agenda unifié.** Les calendriers de ton Mac (Outlook, Google, iCloud, jours fériés) dans la même vue, au jour ou au mois.
- **Un journal qui se cherche.** Tout ce que les agents ont dit, par sujet ou par date, avec la conversation complète.
- **Une carte des connaissances.** Les sujets traités par chaque agent, reliés entre eux.
- **La voix.** <kbd>⌘K</kbd> ouvre la barre et écoute. La dictée peut rester sur le Mac avec Whisper, et la réponse est lue à voix haute.
- **Le modèle de ton choix.** Chaque agent peut tourner avec son modèle Hermes habituel ou avec un modèle local, par Ollama.
- **Un suivi santé.** Poids, pas, sommeil et séances, notés en une ligne.

<table>
  <tr>
    <td width="50%"><img src="docs/images/aujourdhui.png" alt="La page Aujourd'hui : action à valider, agenda et messages des agents"></td>
    <td width="50%"><img src="docs/images/agents.png" alt="La page Agents : une carte par agent"></td>
  </tr>
  <tr>
    <td align="center"><b>Aujourd'hui</b> : la journée en un coup d'œil</td>
    <td align="center"><b>Agents</b> : qui fait quoi, et sa charte</td>
  </tr>
</table>

<sub>Les captures montrent des données fictives.</sub>

## Comment ça marche

```mermaid
flowchart LR
    T([Toi]) --> O[Orchestrateur]
    O --> A[Agent concerné]
    A --> C{Contrôle}
    C -->|réponse| R([Réponse])
    C -->|action| V[Ton accord]
    V -->|validée| X[Exécution] --> R
    C -->|interdite| B[Bloquée]
```

Le contrôle classe chaque action proposée :

| Type d'action | Exemples | Ce qu'il faut |
|---|---|---|
| Réversible | créer un événement, un rappel, une tâche | un geste, ou « oui, vas-y » |
| Sans retour | envoyer, publier, supprimer | deux gestes à l'écran, jamais à la voix |
| Interdite | payer, acheter, saisir un mot de passe | rien : elle est toujours bloquée |

Chaque étape laisse une trace, visible dans **Agents › Activité**. Le détail est dans [docs/harness.md](docs/harness.md).

## Démarrage rapide

### Ce qu'il te faut

- **Un Mac.** C'est la cible du projet : le calendrier passe par EventKit.
- **Python 3.** Aucun paquet à installer.
- **[Hermes Agent](https://hermes-agent.nousresearch.com)**, installé dans `~/.hermes`, avec un profil par agent (voir [Les agents](#les-agents)).

### Lancer

```bash
git clone https://github.com/Me710/hermy.git ~/hermy
cd ~/hermy
./start.sh
```

Ouvre ensuite <http://127.0.0.1:8787>. L'interface démarre même sans Hermes ni calendrier : elle est alors vide, et les agents ne répondent pas.

### Brancher le calendrier

Hermy lit l'agenda avec un script à placer dans `~/.hermes/scripts/agenda_today.sh`. **Ce script n'est pas encore fourni dans le dépôt.** Il reçoit une date de début et un nombre de jours, et écrit une ligne par événement :

```text
- 2027-03-15 09:00-09:30 | Mêlée quotidienne | calendrier: Travail | lieu: Salle A
- 2027-03-15 Toute la journée | Congé | calendrier: Jours fériés
```

Les champs `debut_iso:` et `teams:` (lien de réunion) sont facultatifs.

### Démarrer avec le Mac

```bash
mkdir -p logs
sed -E "s#/Users/[^/]+/hermy#$PWD#g" ca.christiannebot.hermy.plist \
  > ~/Library/LaunchAgents/ca.christiannebot.hermy.plist
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/ca.christiannebot.hermy.plist
```

Pour l'arrêter : `launchctl bootout gui/$(id -u)/ca.christiannebot.hermy`.

## Sur le téléphone

<img src="docs/images/telephone.png" alt="Hermy sur téléphone : l'accueil et le chat" width="420">

Sur le même Wi-Fi :

1. Copie la configuration avec `cp .env.example .env`, puis renseigne ces deux lignes dans `.env` :

   ```bash
   HERMY_HOST=0.0.0.0
   HERMY_TOKEN=un-jeton-long-et-unique
   ```

2. Relance `./start.sh` et trouve l'adresse du Mac avec `ipconfig getifaddr en0`.
3. Sur le téléphone, ouvre `http://ADRESSE:8787/?token=TON_JETON` une première fois.
4. Dans le menu du navigateur, choisis **Ajouter à l'écran d'accueil**.

Pour y accéder hors de chez toi, passe par la version hébergée en HTTPS plutôt que d'ouvrir ce port sur Internet.

## Les agents

| Agent | Domaine | Profil Hermes |
|---|---|---|
| **Hermy** | Coordination, textes, traduction | profil principal |
| **Félix** | Finances | `finances` |
| **Prosper** | Travail et carrière | `pro` |
| **Samuel** | Santé et forme | `sante` |
| **Victor** | Voiture | `voiture` |
| **Iris** | Immigration | `immigration` |
| **Diane** | Séries et cinéma | `detente` |
| **Mireille** | Maison | `maison` |
| **Raphaël** | Proches et dates | `relations` |

Pour adapter l'équipe :

- **La charte de chaque agent** se règle dans [`harness/agents.json`](harness/agents.json) : ce que l'agent sait, les mots qui l'appellent, ce qu'il peut proposer et ce qu'il ne fait jamais.
- **Les niveaux d'accord** sont dans [`harness/policy.json`](harness/policy.json).

Ces deux fichiers sont relus à chaud. Pour ajouter ou retirer un agent, modifie aussi la liste `AGENTS` de `server.py` et `ORDER` de `static/app.js`, puis place son image dans `static/avatars/`.

## Sécurité

- **Local par défaut.** Hermy n'écoute que le Mac. Il refuse de s'ouvrir au réseau tant qu'aucun `HERMY_TOKEN` n'est défini.
- **Tes données restent dans `data/`**, hors de git. Les clés facultatives (dictée, voix) vivent dans des fichiers locaux, hors de git aussi.
- **En ligne, la passkey ouvre l'app**, avec un verrouillage automatique. Voir [docs/securite.md](docs/securite.md).
- **Ce qui peut sortir du Mac :** les demandes envoyées au modèle que tu as choisi dans Hermes, et l'audio ou le texte lu si tu actives un service en ligne.

> [!IMPORTANT]
> Le contrôle porte sur les actions que les agents proposent. Les outils propres à Hermes (terminal, web) restent ceux de chaque profil : limite-les dans Hermes si tu veux une garantie stricte.

## Hébergement

L'interface peut vivre en ligne, mais le calendrier et les agents restent sur le Mac. `sync.py` envoie un instantané toutes les 2 minutes et relaie les messages. Mac éteint, l'app reste consultable, et le chat attend son réveil.

- [Railway](docs/railway.md)
- [VPS ou hébergement Node (Hostinger)](docs/hostinger.md)

## Pour aller plus loin

| Sujet | Document |
|---|---|
| Orchestrateur, chartes, contrôle des actions | [docs/harness.md](docs/harness.md) |
| Dictée, voix de lecture, raccourcis | [docs/voix.md](docs/voix.md) |
| Modèles locaux avec Ollama | [docs/moteur.md](docs/moteur.md) |
| Suivi santé | [docs/sante.md](docs/sante.md) |
| Passkeys et verrouillage | [docs/securite.md](docs/securite.md) |

Au clavier : <kbd>⌘K</kbd> pour demander, <kbd>1</kbd> à <kbd>7</kbd> pour changer d'onglet, <kbd>/</kbd> pour chercher dans le journal.

<details>
<summary><b>Structure du dépôt</b></summary>

```text
server.py          serveur HTTP et API (bibliothèque standard seulement)
harness.py         orchestrateur, contrôle des actions, traces
harness/           chartes des agents et niveaux d'accord
moteur.py          choix du modèle : Hermes ou Ollama
stt.py, tts.py     dictée et voix de lecture
sante.py           suivi santé
sync.py            pont entre le Mac et la version hébergée
static/            l'interface (PWA, sans framework)
deploy/            jumeau Node pour Railway et Hostinger
docs/              guides et images
```

</details>

<details>
<summary><b>API locale</b></summary>

| Route | Rôle |
|---|---|
| `GET /api/health` | état du service |
| `GET /api/day?date=AAAA-MM-JJ` | événements et messages du jour |
| `GET /api/agenda?start=…&days=N` | événements sur une période (120 jours au plus) |
| `GET /api/journal?agent=&q=&since=&limit=` | fil du journal |
| `GET /api/search?q=` | recherche plein texte |
| `GET /api/session?agent=&session=` | conversation complète |
| `GET /api/agents` | activité par agent |
| `GET /api/chat?agent=&after=` | fil de discussion avec un agent |
| `POST /api/chat` | envoie `{agent, text}`, un échange à la fois par agent |
| `GET /api/chat/overview` | dernier échange et état par agent |
| `GET /api/decisions` | actions proposées |
| `POST /api/decision` | valide ou refuse une action |
| `GET /api/traces` | activité du harness |
| `GET /api/export` | instantané complet |

</details>

## Contribuer

Les issues et les pull requests sont bienvenues. Quelques pistes utiles :

- fournir un script de calendrier prêt à l'emploi, sur macOS ou par CalDAV ;
- rendre le prénom et la liste des agents configurables, sans toucher au code ;
- ajouter des tests automatisés ;
- traduire l'interface, aujourd'hui en français seulement.

Avant d'ouvrir une issue, retire de tes captures les jetons et les données personnelles.

## Licence

[MIT](LICENSE). Hermy s'appuie sur [Hermes Agent](https://hermes-agent.nousresearch.com), de Nous Research.
