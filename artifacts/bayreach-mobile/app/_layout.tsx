import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useState } from "react";
import "@/lib/api";
import { AppStateProvider } from "@/lib/app-state";

export default function RootLayout() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 1000 * 60 * 2, retry: 1 },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}><AppStateProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="program/[id]" options={{ headerShown: false }} />
      </Stack>
    </AppStateProvider></QueryClientProvider>
  );
}
