import { setBaseUrl } from "@workspace/api-client-react";

const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");

/**
 * Configures the generated API client once, before any React Query hook runs.
 * The value must be the server origin (not a URL ending in /api).
 */
export function configureApi(): string | null {
  setBaseUrl(apiUrl || null);
  return apiUrl || null;
}

export const configuredApiUrl = configureApi();
