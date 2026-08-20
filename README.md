# BayReach mobile app

BayReach helps Bay Area high school students discover programs, internships,
volunteer opportunities, and career paths. This repository is mobile-first:
the active client is an Expo/React Native app.

## Project map

```text
BayReach/
├── artifacts/
│   ├── bayreach-mobile/   Expo mobile app: screens, navigation, shared UI
│   └── api-server/        Python/FastAPI service consumed by the mobile app
├── lib/
│   ├── api-spec/          OpenAPI contract
│   └── api-client-react/  Generated React Query API hooks
├── package.json           Workspace commands
└── pnpm-workspace.yaml    Workspace package list
```

## Run locally

Open two terminals from this folder.

**One-time API setup**

```sh
cd artifacts/api-server
cp .env.example .env
# Add your Neon/Postgres DATABASE_URL to .env, then:
uv sync
uv run python -m app.database
uv run python -m app.seed
```

**Terminal 1 — FastAPI**

```sh
cd artifacts/api-server
uv run uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload
```

**Terminal 2 — Expo mobile app**

```sh
cd artifacts/bayreach-mobile
# Set EXPO_PUBLIC_API_URL in .env to your Mac's LAN IP or a deployed API URL.
npx expo start
```

## Add program data

Edit `artifacts/api-server/app/seed_data.json`, then run:

```sh
cd artifacts/api-server
uv run python -m app.seed
```

The seed command is idempotent by category slug and program title. Existing
Postgres databases created by the former Node/Drizzle backend are compatible;
the Python models use the same table and column names.

## API checks

```sh
cd artifacts/api-server
uv run ruff check app tests
uv run pytest
```

Interactive FastAPI documentation is available at `http://localhost:8080/docs`.

## Important environment variables

- `DATABASE_URL`: server-only Neon/Postgres connection string. Never put this in
  the mobile app's `.env`.
- `ADMIN_PASSWORD`: initial password for protected `/api/admin` operations.
- `OPENAI_API_KEY`: optional server-only key used by Claudio chat.
- `CORS_ORIGINS`: optional comma-separated web origins allowed in production.
- `EXPO_PUBLIC_API_URL`: public API origin used by the mobile app. Do not add
  `/api` at the end.
