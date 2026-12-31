# Sécurité de l'accès (Railway)

Le Mac (127.0.0.1) n'a pas d'écran d'accès : il n'écoute que lui-même. Tout ce qui suit concerne la version en ligne.

## Passkey d'abord

- **Sans passkey** (première mise en route) : le lien d'accès (`?token=…`) ouvre l'app.
- **Dès qu'une passkey existe, elle seule ouvre Hermy.** Le lien d'accès ne sert plus qu'à ajouter la passkey d'un nouvel appareil (écran « Ajoute cet appareil »). L'ancien cookie de jeton, le jeton gardé dans le navigateur ou passé en en-tête n'ouvrent plus rien d'autre.
- La passkey exige Touch ID, Face ID ou le code de l'appareil : la simple présence ne suffit pas.

## Verrouillage

- Après l'inactivité choisie dans Réglages › Sécurité (1 min, 5 min, **15 min** par défaut, 1 h, 8 h), Hermy se verrouille : écran « Hermy est verrouillé », bouton Déverrouiller (Touch ID ou Face ID). Seuls les gestes de la personne (clic, touche, toucher, défilement, page visible) comptent comme activité : les relevés automatiques n'empêchent pas le verrouillage. Le serveur en est seul juge.
- Quoi qu'il arrive, la passkey est redemandée 12 h après la dernière.
- « Verrouiller maintenant » dans Réglages › Sécurité.
- Les sessions d'avant la v27 sont verrouillées d'office : la passkey est demandée une fois.

## Actions sans retour

Envoyer un courriel, publier, supprimer (niveau 3) : après « Confirmer », la passkey est redemandée. Le serveur refuse l'accord si la dernière passkey date de plus de 2 minutes.

## Si un appareil n'a pas accès à ta passkey

Écran d'accès › « Nouvel appareil ? Utiliser le lien d'accès », colle le lien, puis « Créer la passkey de cet appareil ». Garde le lien d'accès (APP_TOKEN, variable Railway) en lieu sûr : c'est lui qui permet d'ajouter un appareil.
