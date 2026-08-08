import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import "@/lib/api";
import { AppStateProvider } from "@/lib/app-state";
import { WelcomeScreen } from "@/components/WelcomeScreen";

export default function RootLayout() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 1000 * 60 * 2, retry: 1 },
        },
      }),
  );

  useEffect(() => {
    const timer = setTimeout(() => setShowWelcome(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  if (showWelcome) return <WelcomeScreen />;

  return (
    <QueryClientProvider client={queryClient}><AppStateProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="program/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="chat" options={{ headerShown: false, presentation: "modal" }} />
      </Stack>
    </AppStateProvider></QueryClientProvider>
  );
}
