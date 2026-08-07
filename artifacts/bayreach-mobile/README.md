# BayReach mobile

Expo/React Native client for the existing BayReach API. It deliberately reuses
`@workspace/api-client-react`, so its types and endpoints come from the
repository's OpenAPI contract.

## Run locally

1. Start the existing API from the repository root:

   ```sh
   PORT=8080 pnpm --filter @workspace/api-server run dev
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

## Current scope

- Bottom-tab navigation: Home, Explore, Saved
- Stack navigation: opportunity details
- React Query backed by the existing generated API hooks
- One `EXPO_PUBLIC_API_URL` configuration point in `lib/api.ts`

Saved opportunities are intentionally a placeholder. The website currently
uses browser `localStorage`; mobile should use Expo SecureStore or user
accounts before enabling bookmark persistence.
