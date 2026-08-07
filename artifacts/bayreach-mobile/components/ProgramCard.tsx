import { Ionicons } from "@expo/vector-icons";
import type { Program } from "@workspace/api-client-react";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, useAppState } from "@/lib/app-state";

export function ProgramCard({ program }: { program: Program }) {
  const { dark, savedIds, toggleSaved } = useAppState();
  const c = colors(dark);
  const saved = savedIds.has(program.id);
  const days = program.deadline
    ? Math.ceil((new Date(program.deadline).getTime() - Date.now()) / 86_400_000)
    : null;
  const deadlineLabel = days !== null && days >= 0 && days <= 30 ? `Closes in ${days} days` : null;

  return (
    <View style={styles.card}>
      <Link href={{ pathname: "/program/[id]", params: { id: String(program.id) } }} asChild>
        <Pressable style={styles.cardTouch}>
          <View style={styles.chips}>
            <Text style={[styles.chip, styles.category]}>{program.category.toUpperCase()}</Text>
            {program.isFree && <Text style={[styles.chip, styles.free]}>Free</Text>}
            {deadlineLabel && <Text style={[styles.chip, styles.soon]}>{deadlineLabel}</Text>}
          </View>
          <Text numberOfLines={2} style={[styles.title, { color: c.text }]}>{program.title}</Text>
          <Text numberOfLines={1} style={styles.org}>{program.organization}</Text>
          <View style={styles.metaRow}>
            <Meta icon="location-outline" text={program.city} />
            <Meta icon="school-outline" text={`Grades ${program.gradeMin}–${program.gradeMax}`} />
          </View>
          <View style={styles.timeRow}>
            <Meta icon="time-outline" text={program.type.replaceAll("_", " ")} />
          </View>
        </Pressable>
      </Link>
      <Pressable
        accessibilityLabel={saved ? "Remove from saved programs" : "Save program"}
        accessibilityRole="button"
        onPress={() => toggleSaved(program.id)}
        style={[styles.save, { backgroundColor: saved ? c.primary : "#25303c" }]}
      >
        <Ionicons name={saved ? "bookmark" : "bookmark-outline"} color={saved ? "#10171c" : "#a4b3c5"} size={18} />
      </Pressable>
    </View>
  );
}

function Meta({ icon, text }: { icon: "location-outline" | "school-outline" | "time-outline"; text: string }) {
  return (
    <View style={styles.metaItem}>
      <Ionicons name={icon} size={15} color="#9aabba" />
      <Text numberOfLines={1} style={styles.metaText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#18212b",
    borderColor: "#405064",
    borderWidth: 1.5,
    borderRadius: 16,
    marginBottom: 11,
    overflow: "hidden",
    position: "relative",
  },
  cardTouch: { padding: 15 },
  save: {
    alignItems: "center",
    borderRadius: 99,
    height: 32,
    justifyContent: "center",
    position: "absolute",
    right: 12,
    top: 12,
    width: 32,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 9, paddingRight: 34 },
  chip: { borderRadius: 99, fontSize: 11, fontWeight: "600", overflow: "hidden", paddingHorizontal: 9, paddingVertical: 3.5 },
  category: { backgroundColor: "#16474a", color: "#35c1c4" },
  free: { backgroundColor: "#175c35", color: "#6ce39b" },
  soon: { backgroundColor: "#634516", color: "#ffd077" },
  title: { fontSize: 15, fontWeight: "600", letterSpacing: -0.15, lineHeight: 20, marginBottom: 3, paddingRight: 34 },
  org: { color: "#a4b3c5", fontSize: 12.5, fontWeight: "500", marginBottom: 10 },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 11 },
  metaItem: { alignItems: "center", flexDirection: "row", gap: 4, maxWidth: "100%" },
  metaText: { color: "#9aabba", fontSize: 12, fontWeight: "500", flexShrink: 1 },
  timeRow: { marginTop: 10 },
});
