# Moteur des agents (Ollama)

Réglages › Agents › **Moteur des agents**. Chaque agent garde son profil Hermes (charte, mémoire, dossiers, outils) ; seul le modèle qui le fait tourner change :

- **Modèle Hermes habituel** : celui configuré dans Hermes (par défaut).
- **Un modèle Ollama** installé sur le Mac : l'agent tourne en local, sans rien envoyer en ligne.

Le choix suit sur tous les appareils (réglages partagés) ; le Mac l'applique dans les 30 secondes.

## Mettre Ollama en route

1. Installer Ollama (ollama.com, ou `brew install ollama`) et ouvrir l'app.
2. Télécharger un modèle, par exemple `ollama pull qwen3:8b`.
3. **Fenêtre de contexte** : Hermes exige au moins 64 000 jetons. Dans l'app Ollama : Réglages › Context length › 64k (ou `OLLAMA_CONTEXT_LENGTH=65536`). Sinon l'essai le signale.
4. Dans Hermy : Réglages › Moteur des agents, choisir le modèle pour un agent (ou « Tous les agents »), puis :
   - **Vitesse** : jetons par seconde sur ce Mac (et temps de chargement du modèle) ;
   - **Essayer** : l'agent répond pour de vrai avec ce modèle, par Hermes.

## Ce qui se passe

Hermy lance `hermes -p <agent> chat -q … -Q --provider custom --base-url http://127.0.0.1:11434/v1 -m <modèle>` : le point d'accès d'Ollama vaut pour ce lancement seulement, rien n'est écrit dans la configuration de Hermes. Si le modèle local échoue (Ollama fermé, contexte trop petit, mémoire), l'agent répond quand même avec son modèle habituel, et la ligne de l'agent dans les réglages indique le dernier échec.

Sur un MacBook Air, un modèle local répond en général plus lentement qu'un modèle en ligne, surtout s'il est gros : c'est le prix de l'autonomie. `HERMY_OLLAMA_URL` change l'adresse d'Ollama.
