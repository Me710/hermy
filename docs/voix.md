# La voix dans Hermy

## Demander, partout

- **⌘K** (Ctrl+K hors Mac) : ouvre la barre centrale « Demande à Hermy », depuis n'importe quel écran de l'app.
- **⌘⇧K** : ouvre la barre et écoute tout de suite.
- **Accueil** : la même barre est en tête d'Aujourd'hui, avec son micro.
- Les demandes passent par l'orchestrateur (fil Hermy) : il les confie au bon agent. `@Félix` va directement chez Félix.
- **Échap** : arrête l'écoute ou la lecture, puis ferme la barre.

## Parler tout de suite

**⌘K (ou Ctrl+K) ouvre la barre et écoute aussitôt** : une onde orange suit ta voix, le texte s'écrit pendant que tu parles, et la demande part seule à la fin de ta phrase (ou avec Entrée, ou ⌘K). Taper une touche arrête l'écoute pour écrire ; **⌘⇧K** ouvre directement en mode écrit. Réglable dans Réglages › Voix (« ⌘K commence à écouter tout de suite »).

Pendant l'attente, la barre dit qui s'en occupe (« Diane prépare sa réponse… ») et depuis combien de temps ; à la voix, Hermy l'annonce aussi. Sous la réponse : le temps mis, et les suites possibles (Répondre à la voix, Relire, Fil de l'agent).

Transcription en direct (Brave, téléphone) : le Mac garde le modèle Whisper en mémoire grâce à `whisper-server` (installé avec whisper-cpp), lancé quand la barre s'ouvre et arrêté après 15 minutes sans dictée. Sans lui, la transcription arrive à la fin de la phrase. Vérifier : `python3 ~/hermy/stt.py` (« live » : true).

## Parler, entendre, valider

- Le micro écoute jusqu'à un silence d'environ 1 s, puis envoie la demande.
- Une demande dictée reçoit une réponse lue à voix haute. « Lire les réponses » le fait aussi pour les demandes écrites.
- Si un agent propose une action réversible, Hermy la résume et demande « Je valide ? ». « Oui », « vas-y », « d'accord » l'approuvent ; « non », « annule » la refusent. Taper « oui, vas-y » dans la barre fait la même chose.
- Une action sans retour (envoyer, publier, supprimer) ne se valide jamais à la voix : deux gestes à l'écran.

## Les moteurs de dictée

1. **Navigateur** (Safari, Chrome, Edge, iPhone) : rien à installer.
2. **Whisper sur le Mac** (whisper.cpp), en premier par défaut (Brave, Firefox, téléphone, ou si le navigateur échoue) : l'audio est enregistré en WAV dans la page, transcrit sur le Mac, rien ne sort. Gratuit.
3. **Whisper en ligne, chez Groq** (modèle `whisper-large-v3-turbo`), en secours si le Mac échoue : environ 0,04 $ US par heure de voix, avec une offre gratuite. L'audio quitte alors le Mac : Groq le transcrit, rien n'est gardé par Hermy.

L'ordre se change d'une commande : `~/hermy/cle-dictee.sh groq` (Groq d'abord, un peu plus rapide), `~/hermy/cle-dictee.sh local` (le Mac d'abord, par défaut).

Depuis Railway, l'audio transite en mémoire jusqu'au Mac, n'est jamais écrit sur disque, et revient en texte.

Ajouter Groq en secours, une fois :

1. Créer une clé sur [console.groq.com/keys](https://console.groq.com/keys) (compte gratuit).
2. Dans le Terminal : `~/hermy/cle-dictee.sh`, coller la clé (rien ne s'affiche), Entrée. Le script la vérifie auprès de Groq, l'enregistre dans `~/hermy/.dictee-cle` (lisible par toi seul, hors de git) et redémarre Hermy.
3. Pour retirer la clé (le Mac seul) : `~/hermy/cle-dictee.sh retirer`.

Ne jamais coller la clé dans le chat, un courriel ou un fichier suivi par git.

Installer Whisper sur le Mac :

```
~/hermy/installer-dictee.sh          # modèle large-v3-turbo (~570 Mo), le plus précis
~/hermy/installer-dictee.sh small    # ~190 Mo, plus rapide
```

En attendant : sur le Mac, deux appuis sur **Fn** dictent dans n'importe quel champ ; sur iPhone, la touche micro du clavier.

## La voix de lecture

Par défaut, Hermy lit avec la voix la plus naturelle de l'appareil : une voix « Premium » ou « améliorée » si elle est installée, jamais les voix gadget de macOS.

- **Mac** : Réglages Système → Accessibilité → Contenu énoncé → Voix du système → Gérer les voix → Français (Canada), télécharger une voix marquée « Premium » ou « Améliorée ».
- **iPhone** : Réglages → Accessibilité → Contenu énoncé → Voix → Français, même principe.
- **Edge** propose d'office des voix « Natural » très humaines.

Pour une voix vraiment humaine partout (Mac, téléphone, Brave), le Mac peut générer la lecture avec une voix neuronale et l'envoyer à l'app :

| Service | Voix | Gratuit chaque mois | À savoir |
| --- | --- | --- | --- |
| Google Cloud, Chirp 3 HD | Les plus naturelles, conversationnelles (fr-CA) | 1 million de caractères | Facturation à activer ; au-delà, payant |
| Azure Speech (niveau F0) | Québécoises : Sylvie, Antoine, Jean, Thierry | 0,5 million de caractères | Au-delà, mis en pause, jamais facturé |

Une réponse lue fait quelques centaines de caractères : le gratuit couvre largement un usage personnel.

```
~/hermy/cle-voix.sh google     # colle la clé (AIza…), écoute les voix, choisis
~/hermy/cle-voix.sh azure      # colle la clé et la région, écoute, choisis
~/hermy/cle-voix.sh choisir    # changer de voix
~/hermy/cle-voix.sh retirer    # revenir à la voix de l'appareil
```

**Une voix par agent** : Réglages › Voix › Voix des agents. Chaque agent reçoit d'office une voix distincte, de son genre (Hermy garde celle choisie avec `cle-voix.sh`) ; un menu par agent permet d'en changer, et le bouton lecture le fait se présenter. Les choix suivent sur tous les appareils. Une réponse donnée par plusieurs agents est lue partie par partie, chacun avec sa voix ; les messages de santé sont lus par Samuel. Sans voix naturelle, le même panneau règle les voix de l'appareil (réglage propre à chaque appareil).

La clé reste dans `~/hermy/.voix-cle` (lisible par toi seul, hors de git) ; la voix par défaut dans `~/hermy/.voix.json`. Le texte lu part chez Google ou Microsoft pour être dit ; si le service ne répond pas, la voix de l'appareil prend le relais.

## Lancer Hermy de n'importe où

**Mac, raccourci clavier global** : app Raccourcis → nouveau raccourci → action « Ouvrir les URL » avec
`https://hermy.christiannebot.ca/#/ask/voix` → bouton ⓘ → « Ajouter un raccourci clavier » (par exemple ⌥Espace).

**iPhone, « Dis Siri, Hermy »** : app Raccourcis → nouveau raccourci nommé « Hermy » → « Ouvrir les URL » avec la même adresse.

L'icône de l'app installée propose aussi « Demander à Hermy » et « Parler à Hermy » (clic droit ou appui long).
