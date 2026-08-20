# BayReach mobile

Expo/React Native client for the existing BayReach API. It deliberately reuses
`@workspace/api-client-react`, so its types and endpoints come from the
repository's OpenAPI contract.

## Run locally

1. Start the existing API from the repository root:

   ```sh
   cd ../api-server
   uv run uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload
   ```

2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the API
   origin. Do not include `/api` because the generated client adds it.

   - iOS simulator: `http://localhost:8080`
   - Android emulator: `http://10.0.2.2:8080`
   - Physical phone: use your computer's LAN IP, for example
     `http://192.168.1.10:8080`, or a deployed HTTPS API URL.

3. Start Expo:

   ```sh
   pnpm --filter @workspace/bayreach-mobile run dev
   ```

Use Expo Go to scan the QR code, or press `i` / `a` to launch a simulator.

## App structure

- `app/(tabs)/home.tsx` — welcome screen and feature shortcuts
- `app/(tabs)/index.tsx` — program search and category browsing
- `app/(tabs)/map.tsx` — city/map browsing
- `app/(tabs)/quiz.tsx` — personalized recommendations
- `app/(tabs)/majors.tsx` — seven-question Major Matcher
- `app/(tabs)/saved.tsx` — locally saved opportunities
- `app/program/[id].tsx` — program detail screen
- `components/` — reusable header, cards, and API notice
- `lib/app-state.tsx` — theme, language, and saved-program state
- `lib/i18n.ts` — English/Spanish interface copy
- `lib/api.ts` — one `EXPO_PUBLIC_API_URL` configuration point
