import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { AppHeader } from "@/components/AppHeader";
import { colors, useAppState } from "@/lib/app-state";

const icons = {
  index: "search-outline", map: "map-outline", quiz: "bulb-outline",
  saved: "bookmark-outline",
  orgs: "business-outline",
} as const;

export default function TabsLayout() {
  const { dark, savedIds } = useAppState();
  const c = colors(dark);
  return (
    <Tabs screenOptions={({ route }) => ({
      header: () => <AppHeader />,
      sceneStyle: { backgroundColor: c.bg },
      tabBarActiveTintColor: c.primary,
      tabBarInactiveTintColor: c.muted,
      tabBarStyle: { height: 76, paddingTop: 6, paddingBottom: 10, backgroundColor: c.card, borderTopColor: c.border },
      tabBarLabelStyle: { fontSize: 10, fontWeight: "700" },
      tabBarIcon: ({ color, size }) => (
        <Ionicons name={icons[route.name as keyof typeof icons]} color={color} size={size} />
      ),
    })}>
      <Tabs.Screen name="index" options={{ title: "Explore", tabBarLabel: "Explore" }} />
      <Tabs.Screen name="map" options={{ title: "Map", tabBarLabel: "Map" }} />
      <Tabs.Screen name="quiz" options={{ title: "Quiz", tabBarLabel: "Quiz" }} />
      <Tabs.Screen name="saved" options={{ title: "Saved", tabBarLabel: "Saved", tabBarBadge: savedIds.size || undefined, tabBarBadgeStyle: { backgroundColor: "#ef4444", color: "white", fontSize: 10, fontWeight: "800" } }} />
      <Tabs.Screen name="orgs" options={{ title: "For Orgs", tabBarLabel: "For Orgs" }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
