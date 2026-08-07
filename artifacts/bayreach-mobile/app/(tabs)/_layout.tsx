import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { AppHeader } from "@/components/AppHeader";
import { colors, useAppState } from "@/lib/app-state";

const icons = {
  home: "home-outline", index: "search-outline", map: "map-outline", quiz: "bulb-outline", majors: "compass-outline",
  saved: "bookmark-outline",
  orgs: "business-outline",
} as const;

export default function TabsLayout() {
  const { dark, savedIds, t } = useAppState();
  const c = colors(dark);
  return (
    <Tabs screenOptions={({ route }) => ({
      header: () => <AppHeader />,
      sceneStyle: { backgroundColor: c.bg },
      tabBarActiveTintColor: c.primary,
      tabBarInactiveTintColor: c.muted,
      tabBarStyle: { height: 76, paddingTop: 6, paddingBottom: 10, backgroundColor: c.header, borderTopColor: c.border },
      tabBarLabelStyle: { fontSize: 8.5, fontWeight: "700" },
      tabBarIcon: ({ color, size }) => (
        <Ionicons name={icons[route.name as keyof typeof icons]} color={color} size={size} />
      ),
    })}>
      <Tabs.Screen name="home" options={{ title: t("home"), tabBarLabel: t("home") }} />
      <Tabs.Screen name="index" options={{ title: t("explore"), tabBarLabel: t("explore") }} />
      <Tabs.Screen name="map" options={{ title: t("map"), tabBarLabel: t("map") }} />
      <Tabs.Screen name="quiz" options={{ title: t("quiz"), tabBarLabel: t("quiz") }} />
      <Tabs.Screen name="majors" options={{ title: t("majors"), tabBarLabel: t("majors") }} />
      <Tabs.Screen name="saved" options={{ title: t("saved"), tabBarLabel: t("saved"), tabBarBadge: savedIds.size || undefined, tabBarBadgeStyle: { backgroundColor: "#ef4444", color: "white", fontSize: 10, fontWeight: "800" } }} />
      <Tabs.Screen name="orgs" options={{ title: t("orgs"), tabBarLabel: t("orgs") }} />
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
