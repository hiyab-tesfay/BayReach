# BayReach mobile app

BayReach helps Bay Area high school students discover programs, internships,
volunteer opportunities, and career paths. This repository is mobile-first:
the active client is an Expo/React Native app.

## Project map

```text
BayReach/
├── artifacts/
│   ├── bayreach-mobile/   Expo mobile app: screens, navigation, shared UI
│   └── api-server/        Express API consumed by the mobile app
├── lib/
│   ├── db/                Drizzle schema, Neon/Postgres connection, seed data
│   ├── api-spec/          OpenAPI contract
│   ├── api-zod/           Generated API request/response validation
│   └── api-client-react/  Generated React Query API hooks
├── package.json           Workspace commands
└── pnpm-workspace.yaml    Workspace package list
```

## Run locally

Open two terminals from this folder.

**Terminal 1 — API and database**

```sh
export DATABASE_URL='your-neon-postgres-connection-string'
PORT=8080 pnpm --filter @workspace/api-server run dev
```

**Terminal 2 — Expo mobile app**

```sh
cd artifacts/bayreach-mobile
# Set EXPO_PUBLIC_API_URL in .env to your Mac's LAN IP or a deployed API URL.
npx expo start
```

## Add program data

Edit `lib/db/src/seed.ts`, then run this in the same terminal where
`DATABASE_URL` is set:

```sh
pnpm --filter @workspace/db run seed
```

## Important environment variables

- `DATABASE_URL`: server-only Neon/Postgres connection string. Never put this in
  the mobile app's `.env`.
- `EXPO_PUBLIC_API_URL`: public API origin used by the mobile app. Do not add
  `/api` at the end.
