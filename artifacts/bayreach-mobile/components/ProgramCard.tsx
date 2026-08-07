import { Ionicons } from "@expo/vector-icons";
import type { Program } from "@workspace/api-client-react";
import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, useAppState } from "@/lib/app-state";
import { localizeCategory, localizeType } from "@/lib/i18n";

export function ProgramCard({ program }: { program: Program }) {
  const { dark, savedIds, toggleSaved, locale, t } = useAppState();
  const c = colors(dark);
  const saved = savedIds.has(program.id);
  const days = program.deadline
    ? Math.ceil((new Date(program.deadline).getTime() - Date.now()) / 86_400_000)
    : null;
  const deadlineLabel = days !== null && days >= 0 && days <= 30 ? (locale === "es" ? `Cierra en ${days} días` : `Closes in ${days} days`) : null;

  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.cardBorder }]}>
      <Link href={{ pathname: "/program/[id]", params: { id: String(program.id) } }} asChild>
        <Pressable style={styles.cardTouch}>
          <View style={styles.chips}>
            <Text style={[styles.chip, { backgroundColor: c.soft, color: c.primary }]}>{localizeCategory(program.category, locale).toUpperCase()}</Text>
            {program.isFree && <Text style={[styles.chip, { backgroundColor: c.green, color: c.greenText }]}>{t("free")}</Text>}
            {deadlineLabel && <Text style={[styles.chip, { backgroundColor: c.amber, color: c.amberText }]}>{deadlineLabel}</Text>}
          </View>
          <Text numberOfLines={2} style={[styles.title, { color: c.text }]}>{program.title}</Text>
          <Text numberOfLines={1} style={[styles.org, { color: c.muted }]}>{program.organization}</Text>
          <View style={styles.metaRow}>
            <Meta icon="location-outline" text={program.city} />
            <Meta icon="school-outline" text={`${t("grades")} ${program.gradeMin}–${program.gradeMax}`} />
          </View>
          <View style={styles.timeRow}>
            <Meta icon="time-outline" text={localizeType(program.type, locale)} />
          </View>
        </Pressable>
      </Link>
      <Pressable
        accessibilityLabel={saved ? "Remove from saved programs" : "Save program"}
        accessibilityRole="button"
        onPress={() => toggleSaved(program.id)}
        style={[styles.save, { backgroundColor: saved ? c.primary : c.neutral }]}
      >
        <Ionicons name={saved ? "bookmark" : "bookmark-outline"} color={saved ? c.onPrimary : c.neutralText} size={18} />
      </Pressable>
    </View>
  );
}

function Meta({ icon, text }: { icon: "location-outline" | "school-outline" | "time-outline"; text: string }) {
  const { dark } = useAppState();
  const c = colors(dark);
  return (
    <View style={styles.metaItem}>
      <Ionicons name={icon} size={15} color={c.muted} />
      <Text numberOfLines={1} style={[styles.metaText, { color: c.muted }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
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
  title: { fontSize: 15, fontWeight: "600", letterSpacing: -0.15, lineHeight: 20, marginBottom: 3, paddingRight: 34 },
  org: { fontSize: 12.5, fontWeight: "500", marginBottom: 10 },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 11 },
  metaItem: { alignItems: "center", flexDirection: "row", gap: 4, maxWidth: "100%" },
  metaText: { fontSize: 12, fontWeight: "500", flexShrink: 1 },
  timeRow: { marginTop: 10 },
});
