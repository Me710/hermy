# Santé : le tableau de bord de progression

Onglet **Santé** de Hermy (`#/sante`, touche 7), sur le Mac comme sur le téléphone. Il part du cahier des charges de Samuel (22 novembre 2026) et tranche ses trois questions :

| Question de Samuel | Décision |
| --- | --- |
| Où ? | Un onglet dans Hermy, pas de projet à part. |
| Comment saisir ? | Les deux, en 10 secondes : une ligne dans l'onglet Santé (avec dictée), ou la même ligne dans la barre ⌘K. Les jours que Samuel note de son côté (Telegram) s'ajoutent s'il tient `sante-donnees.json`. |
| Jusqu'où va la gamification ? | Jalons, séries, badges et niveaux, avec ses règles : rien d'inventé, rien ne se perd, aucune comparaison. |

## Saisir un relevé

Une ligne, dans n'importe quel ordre. L'aperçu montre ce qui sera noté avant d'enregistrer.

```
72.4 8500 7h30                      poids, pas, sommeil
hier 72.1 9200 pas 6h45 push        la veille, avec une séance
taille 84 · sans alcool · protéines ok
développé haltères 20 kg 3x10       une charge (exercice, kg, séries x répétitions)
3 tractions
planche 3 min                       la planche du jour (aussi « planche 180 s »)
marche inclinée 30 min              cardio : minutes et séance cardio
21/11 72.6                          corriger un autre jour
```

Séances : push (poussée), pull (tirage), legs (jambes), cardio. Une valeur hors limites (« 724 » kg) est refusée, jamais enregistrée.

Dans ⌘K, une ligne qui n'est qu'un relevé est notée directement (« Noté pour Samuel ») ; une vraie question part aux agents comme d'habitude.

## Ce qui est affiché

Trois onglets : `#/sante/jour`, `#/sante/progression`, `#/sante/exercices`.

- **Aujourd'hui** : la séance du jour tirée du plan de Samuel, chaque exercice illustré et à cocher (cocher note la charge et la séance du jour, décocher annule) ; les habitudes du jour (planche, pas, protéines, sommeil) ; les muscles sollicités sur un mannequin de face et de dos ; la semaine en cours. Un jour sans séance affiche « Récupération », la prochaine séance et la routine quotidienne.
- **Progression** : ce qui suit, plus la courbe avec le couloir sain (0,5 à 1 % par semaine) et la fourchette de dates pour l'objectif, et une silhouette indicative, actuelle face à visée (d'après le tour de taille, ou le poids sans mesure).
- **Exercices et matériel** : séances des 8 dernières semaines, historique par exercice avec sa courbe, matériel (statut « À la maison » ou « Commandé », à toucher quand un colis arrive), et le plan de Samuel tel qu'il l'a écrit.

Détail de Progression :

- **Où j'en suis** : poids en moyenne sur 7 jours (jamais une seule pesée), chemin parcouru vers l'objectif, rythme réel (régression sur 3 semaines, 3 pesées sur au moins 7 jours) comparé à la cible saine de 0,5 à 1 % du poids par semaine, tour de taille face au seuil et à la cible, repère IMC présenté comme un repère. Courbe du poids, force (meilleure charge par exercice principal et tendance sur 8 semaines), derniers relevés.
- **Habitudes et jalons** : séances de la semaine (Push, Pull, Legs) et série de semaines complètes, pas et sommeil en moyenne sur 7 jours, protéines en premier, jours sans alcool, jalons de poids (−2,5 à −10 kg, mesurés sur la moyenne), de tour de taille (2 cm au-dessus de la cible, la cible, 2 cm en dessous), de régularité (2 à 12 semaines), badges.
- **Niveau** : 1 + un niveau par kilo perdu (meilleure moyenne atteinte) + un niveau par tranche de 4 semaines complètes. Un niveau acquis reste acquis.
- Un rythme plus rapide que la cible n'est jamais félicité : la tuile invite à en parler à Samuel.

## Données

- Mac : `data/sante.json` (réglages, jours, charges). Le poids de départ, l'objectif et les repères de tour de taille se règlent dans l'onglet (bouton Objectifs).
- Téléphone (Railway) : une saisie s'affiche tout de suite et attend que le Mac l'applique (toutes les 4 s), puis disparaît de la file. Le Mac fait foi.
- Matériel par défaut : tapis de marche à la maison (4 % d'inclinaison, 3,8 mph au maximum) ; haltères ajustables, banc inclinable, barre de traction de porte et élastiques commandés.
- Samuel : s'il écrit `sante-donnees.json` dans son dossier (`~/.hermes/profiles/sante/workspace/`, ou `HERMY_SANTE_FILE`), au format ci-dessous, ses jours complètent ceux de Hermy ; une valeur saisie dans Hermy l'emporte.

```json
{
  "days": {
    "2026-11-23": { "kg": 72.4, "steps": 8500, "sleep": 7.5, "waist": 84, "alcohol": 0, "protein": true, "sessions": ["push"] }
  },
  "lifts": [
    { "id": "1", "date": "2026-11-23", "exercise": "Développé haltères", "sets": 3, "reps": 10, "kg": 20 }
  ]
}
```

### Le plan de Samuel

Hermy cherche `sante-plan.json` puis `sante-plan.md` dans les dossiers de Samuel (`~/.hermes/notes/`, `~/.hermes/profiles/sante/…`, ou `HERMY_SANTE_PLAN`). Le Markdown s'affiche tel quel (une section par jour, plus une section « Chaque jour ») ; le JSON rend les exercices cochables. Le bouton « Le demander à Samuel » lui demande de l'écrire dans ce format :

```json
{
  "week": {
    "lundi":    { "title": "Push", "type": "push", "exercises": [
      { "name": "Pompes", "sets": 3, "reps": "8-12", "rest": 90 },
      { "name": "Marche inclinée", "minutes": 30, "notes": "4 %, 5,5 à 6,1 km/h, sans tenir les poignées" }
    ] },
    "mercredi": { "title": "Pull", "type": "pull", "exercises": [ { "name": "Rowing haltère", "sets": 3, "reps": 10, "kg": 12 } ] },
    "vendredi": { "title": "Legs", "type": "legs", "exercises": [ { "name": "Squat", "sets": 3, "reps": 15 } ] }
  },
  "daily": [ { "name": "Planche", "seconds": 180 } ]
}
```

Champs d'un exercice : `name` (obligatoire), `sets`, `reps` (nombre ou « 8-12 »), `kg`, `seconds`, `minutes`, `rest` (secondes), `notes`. Les noms usuels (pompes, rowing, tractions, squat, fentes, soulevé de terre, planche, marche, élévations, curl, mollets) reçoivent leur illustration et leurs muscles ; les autres gardent un pictogramme d'haltère. `type` vaut push, pull, legs ou cardio.
