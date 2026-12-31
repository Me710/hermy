# Le harness de Hermy

La couche de fiabilité autour des agents. Un seul chat ; chaque agent reste limité à son périmètre.

```
Toi → 1. Orchestrateur → 2. Contexte → 3. Agent → 4. Contrôle → 5. Outils → 6. Vérifier → Réponse
```

## Ce qui se passe quand tu écris à Hermy

1. **Orchestrateur** (`harness.py`, `route`). Hermy ne connaît de chaque agent que sa charte, jamais sa mémoire.
   - `@Félix …` en tête : la demande va directement chez Félix.
   - Premier mot réservé (`corrige`, `traduis`, `reformule`, `résume`…) : Hermy s'en occupe.
   - Sinon, chaque phrase est rattachée à l'agent dont elle contient les mots-clés. Une demande qui touche deux sujets est découpée : chaque agent ne reçoit que sa partie.
   - Aucun mot-clé : Hermy lit la demande avec la liste des agents. S'il juge qu'elle relève d'eux, il répond `CONFIER: id | demande` et le serveur transmet. Sinon, il répond lui-même.
2. **Contexte** (`build_prompt`). L'agent reçoit sa partie de la demande, puis un cadre : qui il est, la date, son périmètre, ce qu'il ne fait jamais, les actions qu'il peut proposer.
3. **Agent**. Hermes, profil de l'agent (`hermes -p <id> -z …`). Sa mémoire reste dans son propre `state.db`.
4. **Contrôle** (`gate`). Un agent n'exécute rien qui agisse hors de ses notes : il propose un bloc

   ```
   <<<ACTION
   type: calendar.create
   résumé: Rendez-vous au garage mardi à 9 h
   détails: Garage du coin, 1 h
   ACTION>>>
   ```

   Le serveur retire le bloc du texte et le classe :
   - **interdit** (paiement, virement, achat, mot de passe, changer ses propres règles) : bloqué, aucun accord possible ;
   - **hors charte** (type absent des `outils` de l'agent) : bloqué ;
   - **niveau 2, réversible** : carte d'accord, un geste suffit (et bientôt « oui, vas-y ») ;
   - **niveau 3, sans retour** (envoyer, publier, supprimer) : deux gestes à l'écran, jamais à la voix ;
   - type inconnu : traité au niveau 3.
5. **Outils**. Une action approuvée est rejouée par l'agent avec un accord explicite (`[Accord de …]`). Les prochaines intégrations (Gmail…) passeront par une passerelle Hermy qui garde les accès sur le Mac : aucun agent ne détiendra de mot de passe.
6. **Vérifier**. Réponse vide ou en erreur : signalée telle quelle, jamais maquillée. Une action exécutée ne peut pas en déclencher une autre.

Chaque étape laisse une trace (`data/harness.db`), visible dans **Agents → Activité du harness**.

## Où régler quoi

| Fichier | Rôle |
| --- | --- |
| `harness/agents.json` | Registre et chartes : `sait`, `mots`, `debuts`, `outils`, `jamais`. |
| `harness/policy.json` | Niveaux par type d'action, interdits, libellés. |
| `harness.py` | Orchestrateur, cadre, contrôle, décisions, traces. |

Les deux fichiers JSON sont relus à chaud : pas besoin de redémarrer.

## Téléphone (Railway)

Le Mac reste le seul à exécuter. `sync.py` pousse la boîte de décisions toutes les 4 s quand elle change. Une réponse donnée sur le téléphone est gardée par Railway jusqu'à ce que le Mac l'applique, une seule fois, puis disparaît.

## Limite actuelle

Le contrôle porte sur ce que les agents proposent. Les outils propres à Hermes (terminal, web…) restent ceux de chaque profil : pour une garantie stricte, il faudra restreindre les outils de chaque profil Hermes et faire passer les intégrations par la passerelle Hermy.
