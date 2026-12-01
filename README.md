# Yoda — Version 1

## Your guide to Pokémon GBA adventures

Welcome to Yoda, a companion for Pokémon FireRed, LeafGreen, Ruby, Sapphire,
and Emerald. Version 1 brings the essentials for planning an adventure,
finding reliable game information, and keeping track of your journey in one
place.

![Yoda Pokémon GBA Guide](frontend/public/yoda-icon.png)

## Take the tour

### 1. Choose your adventure

Start at Home (`/home`) and browse the game library. Pick the Generation III
game you are playing to open its game-specific guide.

### 2. Find your next step

Follow walkthrough chapters, explore locations, review important battles and
quests, or use a checklist to keep your progress organized. Guide content is
reviewed before it is published.

### 3. Look up Pokémon

Use the Pokédex to search and filter Pokémon by game and type when you need a
quick reference during your playthrough.

### 4. Plan your team

Build a team of up to six Pokémon and check its type coverage as you decide who
to bring on your adventure.

### 5. Keep your journey close

Sign in to save personal progress, manage your collection, and revisit
bookmarked guides. The interface adapts to mobile and desktop, with dark and
light themes for comfortable browsing.

## What Version 1 includes

- Game guides for FireRed, LeafGreen, Ruby, Sapphire, and Emerald
- Walkthroughs, locations, battles, quests, and checklists
- Searchable Pokédex with game and type filtering
- Six-slot Team Builder with type-coverage analysis
- Personal collection, progress tracking, and bookmarks
- Guide helper tools and authentication
- Responsive layouts and dark/light themes

## Project structure

```text
yoda/
├── backend/       Express 5 API, Prisma schema, migrations, and data tools
├── frontend/      Next.js App Router application
├── .env           Local development environment configuration
└── README.md
```

## Technology

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- TanStack Query
- Zustand

### Backend

- Node.js
- Express 5
- TypeScript
- Prisma
- PostgreSQL
- JWT authentication
- Argon2 password hashing

## Requirements

- Node.js 20 or newer
- npm
- Docker Desktop
- PostgreSQL, normally provided through Docker Compose

## Production-style deployment with Docker Compose

The root Compose configuration builds the frontend and API images, starts
PostgreSQL with a persistent volume, applies Prisma migrations, seeds the
reference game/type records, and waits for service health checks before
starting the frontend.

1. Prepare an environment file:

   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and set strong, unique values for `POSTGRES_PASSWORD` and
   `JWT_ACCESS_SECRET`. Generate a JWT secret with:

   ```bash
   openssl rand -base64 48
   ```

   Use a URL-safe database password because it is embedded in the PostgreSQL
   connection URL. Set `FRONTEND_ORIGINS` to the public frontend origin when
   deploying beyond localhost. Keep `COOKIE_SECURE=true` when serving the
   application over HTTPS.

3. Build and start the application:

   ```bash
   docker compose up --build -d
   ```

4. Check service status and logs:

   ```bash
   docker compose ps
   docker compose logs -f frontend backend
   ```

5. Open `http://localhost:3000` (or the configured `FRONTEND_PORT`).

The database is not published on a host port; only the frontend is exposed.
PostgreSQL data persists in the `postgres-data` Docker volume. Configure TLS
at a trusted reverse proxy/load balancer before exposing the app publicly, and
back up the database volume using your platform's supported backup procedure.
Never use the example credentials or commit `.env` to source control.

## Deploy to Vercel

The root `vercel.json` config deploys the Next.js frontend and Express API as
separate Vercel services, routing `/api/*` requests to the backend. PostgreSQL
must still be hosted separately; do not deploy the root Compose stack to Vercel.

1. Create a PostgreSQL database with a provider that accepts connections from
   Vercel. Keep its connection string private.
2. In Vercel, import this Git repository with the **repository root** as the
   project root so Vercel can read `vercel.json` and build both services.
3. Before deploying, open [import.env](import.env), replace the database URL
   and JWT secret placeholders, and use **Project Settings → Environment
   Variables → Import .env** to import the file. Select the Production
   environment and verify the values before saving. Generate a strong JWT
   secret locally with:

   ```bash
   openssl rand -base64 48
   ```

   Never commit real values. `DATABASE_URL` is needed during Prisma Client
   generation and at runtime. `FRONTEND_ORIGINS` should contain your Vercel
   production origin. Leave `COOKIE_DOMAIN` unset.
4. Apply migrations and seed reference data from the backend directory, using
   the same production `DATABASE_URL`:

   ```bash
   cd backend
   npm ci
   npm run db:migrate:deploy
   npm run db:seed
   ```
5. Deploy from the Vercel dashboard or CLI at the repository root. Vercel's
   Git integration will build subsequent pushes automatically. Add any custom
   domain under **Project Settings → Domains**, then include its origin in
   `FRONTEND_ORIGINS` and redeploy.

You can also deploy with the Vercel CLI from the repository root:

```bash
npx vercel
npx vercel --prod
```

Vercel routes `/api/*` to the backend service using `vercel.json`; no
`BACKEND_API_URL` is needed for Vercel. Local development and Docker continue
to use the Next.js rewrite configured in `frontend/next.config.ts`.

## Local setup

### 1. Install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 2. Configure environment variables

Copy the example files when needed:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

The local backend uses:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/pokemon_guide?schema=public
```

The frontend uses the same-origin API proxy:

```env
NEXT_PUBLIC_API_BASE_URL=/api/v1
BACKEND_API_URL=http://localhost:8000/api/v1
```

Never commit real secrets or production environment files.

### 3. Start PostgreSQL

```bash
cd backend
docker compose up -d db
```

### 4. Prepare the database

```bash
cd backend
npm run db:generate
npm run db:migrate:deploy
npm run db:seed
```

### 5. Start the backend

```bash
cd backend
npm run dev
```

The API runs at `http://localhost:8000`.

### 6. Start the frontend

In another terminal:

```bash
cd frontend
npm run dev
```

The application runs at `http://localhost:3000`.

## Useful commands

### Frontend

```bash
npm run typecheck
npm run lint
npm run build
```

### Backend

```bash
npm run typecheck
npm run lint
npm test
npm run data:validate
```

## Test users

For local authentication testing, create the deterministic test users:

```bash
cd backend
npm run test:users
```

Use the instructions in [`backend/docs/test-users.md`](backend/docs/test-users.md)
for the available local personas.

## Content workflow

Guide content is intentionally served only after review and publication.
Content generally moves through:

```text
Draft → Needs review → Verified → Published
```

Content must have a source reference and no unresolved quality issues before
publication.

```bash
cd backend
npm run publish:content -- \
  --target-type WALKTHROUGH_CHAPTER \
  --target-id <chapter-id> \
  --reviewer admin
```

Supported content types include walkthrough chapters, battles, locations,
encounters, and quests.

## Main routes

| Route | Purpose |
|---|---|
| `/home` | Application home and game carousel |
| `/games` | Adventure library |
| `/games/pokemon-emerald` | Readable game guide route |
| `/pokedex` | Searchable Pokémon reference |
| `/teams` | Team Builder |
| `/collection` | Personal collection |
| `/tools/battle` | Battle calculation tools |
| `/profile` | User profile |

## API

The frontend calls the backend through the Next.js same-origin proxy:

```text
/api/v1
```

The backend API is available directly during local development at:

```text
http://localhost:8000/api/v1
```

## Contributing

1. Create a feature branch.
2. Make focused changes.
3. Run the relevant type checks, linting, and tests.
4. Update documentation for user-visible behavior.
5. Open a pull request with a clear summary and validation details.

## License

This project is intended for educational and personal use. Pokémon and
related trademarks belong to their respective owners.
