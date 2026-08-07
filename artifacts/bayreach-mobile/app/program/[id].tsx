import { Ionicons } from "@expo/vector-icons";
import { getGetProgramQueryKey, useGetProgram } from "@workspace/api-client-react";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Alert, Linking, ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, useAppState } from "@/lib/app-state";

export default function ProgramScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const programId = Number(id);
  const { dark, savedIds, toggleSaved } = useAppState();
  const c = colors(dark);
  const { data: program, isLoading, isError } = useGetProgram(programId, {
    query: { enabled: Number.isInteger(programId), queryKey: getGetProgramQueryKey(programId) },
  });

  if (isLoading) return <View style={[styles.centered, { backgroundColor: c.bg }]}><ActivityIndicator color={c.primary} /></View>;
  if (isError || !program) return <View style={[styles.centered, { backgroundColor: c.bg }]}><Text style={{ color: c.text }}>This opportunity could not be loaded.</Text></View>;

  const saved = savedIds.has(program.id);
  const deadline = program.deadline ? formatDate(program.deadline) : "Check program site";
  const cost = program.isFree ? "Free" : program.cost || "Check program site";
  const openApplication = async () => {
    try {
      const supported = await Linking.canOpenURL(program.applicationUrl);
      if (!supported) throw new Error("Unsupported URL");
      await Linking.openURL(program.applicationUrl);
    } catch {
      Alert.alert("Couldn’t open application", "Please try the application link again later.");
    }
  };

  return (
    <View style={[styles.page, { backgroundColor: c.bg }]}>
      <StatusBar style={dark ? "light" : "dark"} />
      <SafeAreaView edges={["top"]} style={[styles.header, { backgroundColor: c.card, borderBottomColor: c.border }]}>
        <Pressable accessibilityLabel="Go back" hitSlop={12} onPress={() => router.back()} style={styles.headerButton}><Ionicons name="arrow-back" color={c.text} size={21} /></Pressable>
        <View style={styles.headerTitle}><Text numberOfLines={1} style={[styles.headerText, { color: c.text }]}>{program.title}</Text><Text numberOfLines={1} style={[styles.headerSubtext, { color: c.muted }]}>{program.organization}</Text></View>
        <Pressable accessibilityLabel={saved ? "Remove from saved programs" : "Save program"} hitSlop={12} onPress={() => toggleSaved(program.id)} style={[styles.headerButton, { backgroundColor: saved ? c.primary : "#25303c" }]}><Ionicons name={saved ? "bookmark" : "bookmark-outline"} color={saved ? "#10171c" : "#a4b3c5"} size={19} /></Pressable>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.chips}>
          <Text style={[styles.chip, styles.category]}>{program.category.toUpperCase()}</Text>
          <Text style={[styles.chip, styles.type]}>{program.type.replaceAll("_", " ")}</Text>
          {program.isFree && <Text style={[styles.chip, styles.free]}>Free</Text>}
        </View>
        <Text style={[styles.title, { color: c.text }]}>{program.title}</Text>
        <Text style={[styles.organization, { color: c.muted }]}>{program.organization}</Text>
        <Text style={[styles.description, { color: c.text }]}>{program.description}</Text>

        <View style={[styles.details, { backgroundColor: c.card, borderColor: "#405064" }]}>
          <DetailRow icon="calendar-outline" label="Deadline" value={deadline} c={c} />
          <DetailRow icon="time-outline" label="Program type" value={program.type.replaceAll("_", " ")} c={c} />
          <DetailRow icon="school-outline" label="Eligibility" value={`Grades ${program.gradeMin}–${program.gradeMax}`} c={c} />
          <DetailRow icon="location-outline" label="Location" value={`${program.city}, CA`} c={c} />
          <DetailRow icon="cash-outline" label="Cost" value={cost} c={c} last />
        </View>

        {!!program.tags?.length && <><Text style={[styles.eyebrow, { color: c.muted }]}>What you get</Text><View style={styles.chips}>{program.tags.map((tag) => <Text key={tag} style={[styles.chip, styles.category]}>{tag}</Text>)}</View></>}
        <Text style={[styles.note, { color: c.muted }]}>Applications are handled on the organization’s own site. BayReach links out rather than collecting your application.</Text>
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={[styles.actionBar, { backgroundColor: c.card, borderTopColor: c.border }]}>
        <Pressable accessibilityRole="button" onPress={openApplication} style={[styles.applyButton, { backgroundColor: c.primary }]}><Text style={styles.applyText}>Open application</Text><Ionicons name="open-outline" color="#102028" size={18} /></Pressable>
      </SafeAreaView>
    </View>
  );
}

function DetailRow({ icon, label, value, c, last = false }: { icon: "calendar-outline" | "time-outline" | "school-outline" | "location-outline" | "cash-outline"; label: string; value: string; c: ReturnType<typeof colors>; last?: boolean }) {
  return <View style={[styles.detailRow, !last && { borderBottomColor: "#405064", borderBottomWidth: 1 }]}><Ionicons name={icon} color={c.muted} size={17} /><Text style={[styles.detailLabel, { color: c.muted }]}>{label}</Text><Text numberOfLines={1} style={[styles.detailValue, { color: c.text }]}>{value}</Text></View>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  centered: { alignItems: "center", flex: 1, justifyContent: "center" },
  header: { alignItems: "center", borderBottomWidth: 1, flexDirection: "row", minHeight: 58, paddingHorizontal: 14 },
  headerButton: { alignItems: "center", borderRadius: 18, height: 36, justifyContent: "center", width: 36 },
  headerTitle: { flex: 1, marginHorizontal: 10 },
  headerText: { fontSize: 14, fontWeight: "700" },
  headerSubtext: { fontSize: 11.5, fontWeight: "500", marginTop: 1 },
  content: { padding: 18, paddingBottom: 28 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 },
  chip: { borderRadius: 99, fontSize: 11, fontWeight: "600", overflow: "hidden", paddingHorizontal: 9, paddingVertical: 3.5, textTransform: "capitalize" },
  category: { backgroundColor: "#16474a", color: "#35c1c4" },
  type: { backgroundColor: "#25303c", color: "#a4b3c5" },
  free: { backgroundColor: "#175c35", color: "#6ce39b" },
  title: { fontSize: 21, fontWeight: "700", letterSpacing: -0.4, lineHeight: 27, marginBottom: 5 },
  organization: { fontSize: 13.5, fontWeight: "500", marginBottom: 18 },
  description: { fontSize: 14.5, lineHeight: 23, marginBottom: 22 },
  details: { borderRadius: 16, borderWidth: 1, marginBottom: 22, overflow: "hidden" },
  detailRow: { alignItems: "center", flexDirection: "row", gap: 11, minHeight: 47, paddingHorizontal: 15 },
  detailLabel: { flex: 1, fontSize: 13 },
  detailValue: { fontSize: 13.5, fontWeight: "600", maxWidth: "54%", textAlign: "right", textTransform: "capitalize" },
  eyebrow: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8, marginBottom: 10, textTransform: "uppercase" },
  note: { fontSize: 12, lineHeight: 19, paddingBottom: 8 },
  actionBar: { borderTopWidth: 1, paddingHorizontal: 18, paddingTop: 12 },
  applyButton: { alignItems: "center", borderRadius: 13, flexDirection: "row", gap: 8, justifyContent: "center", minHeight: 48 },
  applyText: { color: "#102028", fontSize: 14.5, fontWeight: "700" },
});
