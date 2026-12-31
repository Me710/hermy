# Revue v10 : patchs

Quinze correctifs (P01 à P15), produits contre l'état du commit `fc216f1` (v10).
Chacun est testé : syntaxe (`node --check`, `py_compile`), application sur une copie
propre, puis contrôles de bout en bout dans Chrome sans interface, sur de fausses données,
à 400×860 et 1280×800, avec avant/après pour chaque bogue reproduit.

## Appliquer

Depuis `~/hermy` :

```bash
# tout d'un coup
git apply --check docs/revue/hermy-revue.patch && git apply docs/revue/hermy-revue.patch

# ou un commit par correctif, dans l'ordre (on peut s'arrêter après n'importe lequel)
git am docs/revue/patchs/00*.patch
```

Puis :

```bash
cp -R static/. deploy/railway/app/static/                    # le paquet Railway est une copie
launchctl kickstart -k gui/$(id -u)/ca.christiannebot.hermy        # serveur local
launchctl kickstart -k gui/$(id -u)/ca.christiannebot.hermy.sync   # sync.py
# puis redéployer Railway
```

Les versions sont déjà montées dans P15 : `?v=11` dans `index.html` et `sw.js`, `SHELL = hermy-shell-v12`.

## Une conséquence à connaître (P02)

Le serveur local écoute désormais sur `127.0.0.1` seulement. Pour garder l'accès direct au
Mac depuis le Wi-Fi, il faut mettre les deux lignes dans `.env` (le serveur refuse de démarrer
sur le réseau sans jeton) :

```
HERMY_HOST=0.0.0.0
HERMY_TOKEN=un-jeton-long
```

## Index

| Patch | Constat |
|---|---|
| P01 | Chat mobile : `main` à 596 px, bouton Envoyer et onglets hors écran |
| P02 | Serveur local ouvert au Wi-Fi sans jeton + POST cross-site possible |
| P03 | Ligne `pending` orpheline après redémarrage : conversation figée |
| P04 | Railway : réponse perdue après deux envois ; pas de 409 ; agent non validé ; sync qui relance un agent |
| P05 | Courses du polling, brouillon perdu, polling en arrière-plan, journal jamais rechargé, recherche limitée aux 400 |
| P06 | Fraîcheur de l'instantané invisible (remplace l'horloge) |
| P07 | Agenda : liste du jour sous la ligne de flottaison ; jours hors instantané affichés « libres » |
| P08 | La déconnexion ne déconnecte pas ; cookie de jeton lisible en JS ; aucun en-tête de sécurité |
| P09 | Service worker : `clone()` tardif, mise en cache à l'exécution cassée |
| P10 | Clavier et accessibilité (bouton écrire, cartes, feuille, aria-current, ordre, contrastes) |
| P11 | « Lire la suite » calculé sur 220 caractères au lieu de la troncature réelle |
| P12 | Feuille vide sur Railway : bouton « Répondre dans le chat » |
| P13 | Composeur multiligne |
| P14 | Champs à 16 px sur mobile (zoom iOS au focus) |
| P15 | Versions `?v=11` / `SHELL v12` |
