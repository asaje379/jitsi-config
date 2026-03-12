# Jitsi Dashboard

Dashboard web pour gérer des réunions Jitsi Meet. Permet de créer des réunions planifiées, partager des liens d'invitation et rejoindre les réunions directement depuis l'interface via l'API IFrame Jitsi.

## Prérequis

- Docker & Docker Compose
- Node.js 18+
- Un domaine configuré dans `/etc/hosts` (ex: `127.0.0.1 jitsi.localhost`)

## Architecture

```
nginx-proxy (SSL, ports 80/443)
  └── jitsi/web (nginx + Jitsi Meet UI, port 80)
        └── prosody (XMPP, port 5280)
        └── jicofo (outils de conférence)
        └── jvb (pont vidéo, port 10000/udp)

dashboard (Hono, port 3000)
  └── SQLite (dashboard/data/app.db)
```

## Installation

### 1. Jitsi Meet

```bash
# Configurer le domaine
cp .env.example .env   # adapter DOMAIN_URL si besoin

# Générer les certificats SSL pour le proxy
mkdir -p certs
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout certs/cert.key -out certs/cert.crt \
  -subj "/CN=jitsi.localhost"

# Lancer la stack
docker compose -f jitsi.compose.yml up -d
```

### 2. Dashboard

```bash
cd dashboard
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Modifier JWT_SECRET avec une valeur aléatoire

# Lancer en développement
npm run dev
```

Le dashboard est accessible sur `http://localhost:3000`. Au premier lancement, une page de setup permet de créer le compte administrateur.

## Variables d'environnement

### Racine (`.env`)

| Variable     | Description          | Défaut           |
|-------------|----------------------|------------------|
| `DOMAIN_URL` | Domaine Jitsi Meet  | `jitsi.localhost` |

### Dashboard (`dashboard/.env`)

| Variable       | Description               | Défaut           |
|---------------|---------------------------|------------------|
| `JWT_SECRET`   | Clé secrète pour les JWT | (obligatoire)    |
| `JITSI_DOMAIN` | Domaine Jitsi Meet       | `jitsi.localhost` |
| `PORT`         | Port du serveur          | `3000`           |

## Utilisation

1. Accéder au dashboard sur `http://localhost:3000`
2. Créer le compte admin (premier lancement)
3. Se connecter
4. Créer une réunion (titre + date/heure)
5. Rejoindre la réunion ou copier le lien d'invitation

Les liens d'invitation (`/join/:roomName`) permettent à des participants externes de rejoindre sans compte.

## Stack technique

- **Backend** : Hono + @hono/node-server
- **Base de données** : SQLite (better-sqlite3, WAL mode)
- **Auth** : JWT (HS256) + bcrypt
- **Visioconférence** : Jitsi Meet (Docker) + IFrame API
- **Proxy** : nginx (SSL termination)
- **Frontend** : HTML/CSS/JS (rendu côté serveur)
