# Serveur — Authism Cameroon

Backend [Hono](https://hono.dev) déployé sur **Cloudflare Workers**.
Il sert l'API publique et l'API d'administration du site
[authism-cameroon-website](../).

---

## Stack

- **Runtime** : Cloudflare Workers (workerd)
- **Framework** : Hono 4
- **Base de données** : Cloudflare D1 (SQLite) — binding `DB`
- **Stockage fichiers** : Cloudflare R2 — binding `MEDIA`
- **Cache** : Cloudflare KV — binding `CACHE`
- **ORM maison** : `utils/SimpleORM` + `UUIDModelFactory`
- **Auth admin** : Bearer token (`ADMIN_SECRET`)

---

## Démarrage

```bash
npm install
npm run dev          # http://localhost:8788
```

Depuis la racine du projet, tu peux aussi lancer front + serveur en parallèle :

```bash
npm run dev:all
```

### Secrets locaux

Crée un fichier `.dev.vars` à la racine de `serveur/` :

```
ADMIN_SECRET=admin1234
```

> En production : `wrangler secret put ADMIN_SECRET`

---

## Structure

```
serveur/
├── src/
│   ├── index.ts                # entrée Hono, monte toutes les routes
│   ├── middleware/
│   │   └── auth.ts             # vérifie le Bearer admin
│   └── routes/
│       ├── media.ts            # GET /api/media, GET /api/media/:key
│       ├── hero.ts             # GET /api/hero
│       ├── big-hero.ts         # GET /api/big-hero
│       ├── news.ts             # GET /api/news, /api/news/all, /api/news/:id
│       ├── gallery.ts          # GET /api/gallery
│       ├── events.ts           # GET /api/events, /all, /:id
│       ├── contacts.ts         # POST /api/contacts (formulaire public)
│       ├── associations.ts     # GET /api/associations
│       ├── experts.ts          # GET /api/experts, /all, /:id
│       └── admin/              # routes protégées (CRUD)
│           ├── index.ts
│           ├── media.ts
│           ├── hero.ts
│           ├── big-hero.ts
│           ├── news.ts
│           ├── gallery.ts
│           ├── events.ts
│           ├── contacts.ts
│           ├── associations.ts
│           ├── experts.ts
│           ├── users.ts
│           ├── newsletter.ts
│           └── activity.ts
└── utils/
    ├── tables.ts               # définition + initialisation des tables D1
    ├── SimpleORM.ts            # mini ORM
    └── UUIDModelFactory.ts
```

---

## Modèle de données

Entités principales (toutes en `id: TEXT` UUID) :

| Table              | Rôle |
|--------------------|------|
| `hero_sections`    | bannières par page |
| `big_hero_slides`  | carrousel principal |
| `news`             | actualités |
| `events`           | événements |
| `gallery_items`    | galerie photo |
| `associations`     | annuaire des associations autisme |
| `experts`          | conseils des pros (fiche + conseil intégré) |
| `contact_messages` | messages reçus via le formulaire |
| `media_files`      | index des fichiers R2 |
| `users`            | comptes admin |
| `newsletter`       | inscrits à la newsletter |
| `activity_log`     | journal des actions admin |

> Le modèle **Expert** intègre directement les champs `advice_title` et
> `advice_content` (pas de table séparée).

L'initialisation des tables est exécutée à la première requête
(voir `app.use('*', ...)` dans `src/index.ts`).

---

## API publique — `/api/*`

| Méthode | Route | Description |
|--------|--------|-------------|
| GET    | `/api/hero?page=...`     | bannières actives |
| GET    | `/api/big-hero`          | slides actifs |
| GET    | `/api/news`              | news publiées |
| GET    | `/api/news/all`          | toutes les news |
| GET    | `/api/news/:id`          | détail |
| GET    | `/api/events` / `/all` / `/:id` | événements |
| GET    | `/api/experts` / `/all` / `/:id` | experts |
| GET    | `/api/associations` / `/:id` | associations |
| GET    | `/api/gallery`           | galerie |
| GET    | `/api/media`             | liste des médias |
| GET    | `/api/media/:key`        | fichier R2 (image / pdf) |
| POST   | `/api/contacts`          | envoi du formulaire de contact |

## API admin — `/admin/*`

Protégée par `Authorization: Bearer <ADMIN_SECRET>`.

CRUD complet (`POST` / `PUT` / `DELETE`) sur :
`hero`, `big-hero`, `news`, `events`, `gallery`, `associations`,
`experts`, `media`, `users`, `newsletter`, `contacts`.

Plus :
- `GET /admin/activity?limit=30` — journal d'activité
- `POST /admin/media` (multipart) — upload R2

---

## Médias (R2)

Dossiers acceptés : `hero`, `news`, `gallery`, `events`, `associations`, `experts`.
Types supportés : `image` (jpg/png/webp/avif/gif/svg) et `pdf`.

---

## Configuration Cloudflare

Voir [`wrangler.jsonc`](./wrangler.jsonc) :

- `compatibility_date` : `2026-05-07`
- `compatibility_flags` : `nodejs_compat`
- bindings : `DB` (D1), `MEDIA` (R2), `CACHE` (KV)

Génère les types Cloudflare :

```bash
npm run cf-typegen
```

## Déploiement

```bash
npm run deploy
```
