# Héberger Hermy ailleurs que sur le Mac

Réponse courte : **oui, mais pas en entier.** L'interface se déplace sans problème ;
les données, non. Deux contraintes physiques décident de l'architecture :

1. **Le calendrier vient d'EventKit**, donc de Calendrier.app sur le Mac. Aucun
   hébergement web ne peut lire cette base : la permission macOS est attachée à
   l'app locale.
2. **Les agents sont des processus Hermes locaux** (CLI + profils + mémoire dans
   `~/.hermes`). Ils ne tournent pas sur un hébergement mutualisé.

D'où le modèle retenu : **le Mac collecte et répond, l'hôte affiche et stocke.**

```
      Mac (source de vérité)                     Hébergeur (HTTPS public)
 ┌──────────────────────────────┐            ┌──────────────────────────────┐
 │ EventKit  ─┐                 │  snapshot  │  snapshot.json               │
 │ 8 profils ─┼→ sync.py ───────┼───────────→│  chat.json                   │
 │ agents CLI ┘      ↑          │  toutes    │  PWA + API Node              │
 │                   │          │  120 s     │                              │
 │        run_agent_once        │            │  /api/*  (lecture)           │
 │                   └──────────┼────────────│  /sync/pending (file)        │
 └──────────────────────────────┘  réponse   └──────────────────────────────┘
```

## Ce qui est déjà implémenté

- `sync.py` (Mac) : pousse un instantané (60 jours d'agenda, 800 messages,
  stats agents) puis relève la file de messages et publie les réponses.
- `deploy/hostinger/server.js` : jumeau Node sans dépendance. Sert la PWA, tient
  l'instantané, accepte les messages et les met en file.
- Testé de bout en bout en local : message envoyé depuis l'app « hébergée » →
  relais Mac → agent → réponse affichée (latence 4 s de relève + temps de l'agent).

## Option A — VPS Hostinger (recommandé)

Hostinger VPS (KVM 1 suffit : 1 vCPU, 4 Go, ~5-8 €/mois). Node 20, Caddy pour le
HTTPS automatique.

```bash
# sur le VPS
apt install -y nodejs caddy
mkdir -p /opt/hermy && cd /opt/hermy
# copier static/, deploy/hostinger/server.js
cat > /etc/systemd/system/hermy.service <<'EOF'
[Unit]
Description=Hermy companion
After=network.target
[Service]
WorkingDirectory=/opt/hermy
Environment=PORT=8787
Environment=SYNC_TOKEN=<jeton-long-1>
Environment=APP_TOKEN=<jeton-long-2>
Environment=DATA_DIR=/opt/hermy/data
Environment=STATIC_DIR=/opt/hermy/static
ExecStart=/usr/bin/node /opt/hermy/deploy/hostinger/server.js
Restart=always
[Install]
WantedBy=multi-user.target
EOF
systemctl enable --now hermy

# Caddy : HTTPS automatique
cat > /etc/caddy/Caddyfile <<'EOF'
hermy.mondomaine.ca {
    reverse_proxy 127.0.0.1:8787
}
EOF
systemctl reload caddy
```

Sur le Mac, `.env` :

```
HERMY_REMOTE_URL=https://hermy.mondomaine.ca
HERMY_SYNC_TOKEN=<jeton-long-1>
```

Puis un LaunchAgent pour `sync.py --loop` (même méthode que l'app locale) ou un
cron toutes les 2 minutes pour le mode cycle simple.

## Option B — Mutualisé Hostinger (Node.js)

Les offres mutualisées récentes proposent Node.js (Application Manager). Même
`server.js`, sans systemd : Hostinger lance le process et fournit `PORT`.
Deux réserves :

- pas de disque persistant garanti → `DATA_DIR` doit rester dans le dossier de
  l'application (Hostinger le conserve) ;
- pas de process longue durée fiable pour `sync.py` : le Mac doit pousser de son
  côté, ce qui est déjà le cas.

## Option C — déplacer Hermes lui-même sur un VPS

Un VPS peut faire tourner Hermes 24/7 (gateway, crons, agents) : l'app et les
agents deviennent alors colocalisés, sans relais. Mais **le calendrier EventKit
est perdu** (pas de macOS) : il faudrait passer par CalDAV/ICS (Google, Outlook)
en lecture, avec une qualité de récurrence inférieure. À envisager seulement si le
Mac doit s'éteindre.

## Limites à connaître

| Sujet | Local (`~/hermy`) | Hébergé |
|---|---|---|
| Agenda / journal | temps réel | fraîcheur = intervalle de push (120 s) |
| Chat | réponse immédiate | + temps de relève (4 s) et agent (10-60 s) |
| Conversation complète | oui | non (seul le message est stocké) |
| Marche Mac éteint | non | lecture oui, chat non |
| Coût | 0 | VPS ~5-8 €/mois |

## Sécurité

- `SYNC_TOKEN` sépare le canal Mac ↔ hôte ; `APP_TOKEN` protège l'app.
- Les deux sont comparés à temps constant côté Node.
- Ne jamais exposer le port 8787 du Mac directement sur Internet : c'est l'hôte
  qui est public, le Mac ne fait que sortir.
