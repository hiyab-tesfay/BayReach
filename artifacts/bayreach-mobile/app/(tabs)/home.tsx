import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, useAppState } from "@/lib/app-state";

export default function HomeScreen() {
  const { dark, t } = useAppState();
  const c = colors(dark);
  const explore = () => router.navigate("/");

  return <SafeAreaView edges={["bottom"]} style={[styles.safe, { backgroundColor: c.bg }]}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={[styles.pill, { backgroundColor: c.soft }]}><Ionicons name="sparkles" size={13} color={c.primary} /><Text style={[styles.pillText, { color: c.primary }]}>{t("homePill")}</Text></View>
      <Text style={[styles.title, { color: c.text }]}>{t("homeTitleOne")} <Text style={{ color: c.primary }}>{t("homeTitleTeal")}</Text>{"\n"}{t("homeTitleTwo")}</Text>
      <Text style={[styles.sub, { color: c.muted }]}>{t("homeSubtitle")}</Text>

      <Pressable onPress={explore} style={[styles.search, { backgroundColor: c.card, borderColor: c.cardBorder }]}>
        <Ionicons name="search-outline" size={19} color={c.muted} /><Text style={[styles.searchText, { color: c.muted }]}>{t("homeSearch")}</Text><Ionicons name="arrow-forward" size={17} color={c.primary} />
      </Pressable>
      <Text style={[styles.popular, { color: c.muted }]}>{t("popular")}</Text>
      <View style={styles.chips}>{[t("chipStem"), t("chipArts"), t("chipFree")].map((label) => <Pressable key={label} onPress={explore} style={[styles.chip, { backgroundColor: c.card, borderColor: c.cardBorder }]}><Text style={[styles.chipText, { color: c.text }]}>{label}</Text></Pressable>)}</View>

      <Text style={[styles.sectionTitle, { color: c.text }]}>{t("notSure")}</Text>
      <Pressable onPress={() => router.navigate("/quiz")} style={[styles.feature, { backgroundColor: c.card, borderColor: c.cardBorder }]}>
        <View style={[styles.featureIcon, { backgroundColor: c.soft }]}><Ionicons name="bulb-outline" size={20} color={c.primary} /></View>
        <View style={styles.featureCopy}><Text style={[styles.featureTitle, { color: c.text }]}>{t("takeQuiz")}</Text><Text style={[styles.featureSub, { color: c.muted }]}>{t("answerQuick")}</Text></View><Ionicons name="chevron-forward" size={19} color={c.muted} />
      </Pressable>
      <Pressable onPress={() => router.navigate("/majors")} style={[styles.feature, { backgroundColor: c.card, borderColor: c.cardBorder }]}>
        <View style={[styles.featureIcon, { backgroundColor: c.soft }]}><Ionicons name="compass-outline" size={20} color={c.primary} /></View>
        <View style={styles.featureCopy}><Text style={[styles.featureTitle, { color: c.text }]}>{t("tryMatcher")}</Text><Text style={[styles.featureSub, { color: c.muted }]}>{t("majorSub")}</Text></View><Ionicons name="chevron-forward" size={19} color={c.muted} />
      </Pressable>

      <View style={[styles.mission, { backgroundColor: c.card, borderColor: c.cardBorder }]}>
        <View style={[styles.missionIcon, { backgroundColor: c.soft }]}><Ionicons name="heart-outline" size={21} color={c.primary} /></View>
        <Text style={[styles.missionTitle, { color: c.text }]}>{t("missionTitle")}</Text>
        <Text style={[styles.missionText, { color: c.muted }]}>{t("missionText")}</Text>
        {[t("missionOne"), t("missionTwo"), t("missionThree")].map((line) => <View key={line} style={styles.tick}><Ionicons name="checkmark-circle" size={17} color={c.primary} /><Text style={[styles.tickText, { color: c.muted }]}>{line}</Text></View>)}
      </View>
      <Pressable onPress={explore} style={[styles.cta, { backgroundColor: c.primary }]}><Text style={[styles.ctaText, { color: c.onPrimary }]}>{t("explorePrograms")}</Text><Ionicons name="arrow-forward" color={c.onPrimary} size={18} /></Pressable>
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, content: { padding: 18, paddingBottom: 32 }, pill: { alignSelf: "center", borderRadius: 99, flexDirection: "row", gap: 6, paddingHorizontal: 11, paddingVertical: 6 }, pillText: { fontSize: 11, fontWeight: "800" },
  title: { fontSize: 29, lineHeight: 34, fontWeight: "800", letterSpacing: -1, textAlign: "center", marginTop: 16 }, sub: { fontSize: 14, lineHeight: 20, textAlign: "center", marginTop: 10, paddingHorizontal: 9 },
  search: { marginTop: 22, height: 52, borderWidth: 1.5, borderRadius: 15, paddingHorizontal: 15, alignItems: "center", flexDirection: "row", gap: 10 }, searchText: { flex: 1, fontSize: 14, fontWeight: "600" }, popular: { fontSize: 11, fontWeight: "700", marginTop: 15, marginBottom: 7 }, chips: { flexDirection: "row", gap: 7 }, chip: { borderRadius: 99, borderWidth: 1, paddingVertical: 7, paddingHorizontal: 11 }, chipText: { fontSize: 11, fontWeight: "700" },
  sectionTitle: { fontSize: 14, fontWeight: "800", marginTop: 28, marginBottom: 10, letterSpacing: .2 }, feature: { minHeight: 72, borderWidth: 1, borderRadius: 16, padding: 13, marginBottom: 9, flexDirection: "row", alignItems: "center", gap: 11 }, featureIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: "center", alignItems: "center" }, featureCopy: { flex: 1 }, featureTitle: { fontSize: 14, fontWeight: "800", marginBottom: 3 }, featureSub: { fontSize: 11.5, lineHeight: 16, fontWeight: "500" },
  mission: { marginTop: 20, borderWidth: 1, borderRadius: 18, padding: 17 }, missionIcon: { width: 39, height: 39, borderRadius: 12, justifyContent: "center", alignItems: "center", marginBottom: 10 }, missionTitle: { fontSize: 17, fontWeight: "800", marginBottom: 6 }, missionText: { fontSize: 12.5, lineHeight: 18, marginBottom: 12 }, tick: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 6 }, tickText: { fontSize: 12, fontWeight: "600" },
  cta: { height: 49, borderRadius: 14, marginTop: 13, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 }, ctaText: { fontSize: 14, fontWeight: "800" },
});
