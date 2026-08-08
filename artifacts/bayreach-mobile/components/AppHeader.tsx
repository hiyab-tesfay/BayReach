import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, useAppState } from "@/lib/app-state";
export function AppHeader() {
  const { dark, toggleTheme, locale, toggleLocale, t } = useAppState();
  const c = colors(dark);
  return <SafeAreaView edges={["top"]} style={{ backgroundColor: c.header }}>
    <StatusBar style={dark ? "light" : "dark"} />
    <View style={[styles.bar, { borderBottomColor: c.border }]}>
      <View style={styles.brand}>
        <View style={[styles.mark, { backgroundColor: c.soft }]}><Ionicons name="compass" size={17} color={c.primary} /></View>
        <Text style={[styles.word, { color: c.primary }]}>BayReach</Text>
      </View>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel="Chat with Claudio" onPress={() => router.navigate("/chat")} style={[styles.claudio, { backgroundColor: c.soft }]}>
          <Image source={require("@/assets/claudio-avatar.png")} style={styles.claudioAvatar} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t("switchLanguage")} onPress={toggleLocale} style={[styles.language, { backgroundColor: c.soft }]}>
          <Text style={[styles.languageText, { color: c.primary }]}>{locale === "en" ? "ES" : "EN"}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t("switchTheme")} onPress={toggleTheme} style={styles.theme}>
          <Ionicons name={dark ? "sunny-outline" : "moon-outline"} size={20} color={c.text} />
        </Pressable>
      </View>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  bar: { height: 54, paddingHorizontal: 18, borderBottomWidth: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { flexDirection: "row", alignItems: "center", gap: 9 },
  mark: { width: 31, height: 31, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  word: { fontSize: 19, fontWeight: "800", letterSpacing: -0.4 },
  actions: { flexDirection: "row", alignItems: "center", gap: 2 }, claudio: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", marginRight: 3, overflow: "hidden" }, claudioAvatar: { width: 34, height: 34 },
  language: { minWidth: 34, height: 30, borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 7 },
  languageText: { fontSize: 11, fontWeight: "800" },
  theme: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center" },
});
