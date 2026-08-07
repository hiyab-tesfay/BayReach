import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useListPrograms } from "@workspace/api-client-react";
import { ProgramCard } from "@/components/ProgramCard";
import { colors, useAppState } from "@/lib/app-state";

export default function SavedScreen() {
  const { dark, savedIds } = useAppState();
  const c = colors(dark);
  const { data = [], isLoading, isError } = useListPrograms();
  const saved = data.filter((program) => savedIds.has(program.id));

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: c.bg }]}>
      {isLoading && <View style={styles.loading}><ActivityIndicator color={c.primary} /></View>}
      {isError && <Text style={styles.error}>Couldn’t load saved programs. Check that the API server is running.</Text>}
      {!isLoading && !isError && saved.length > 0 && <>
        <View style={styles.heading}><View><Text style={[styles.title, { color: c.text }]}>Saved programs</Text><Text style={[styles.subtitle, { color: c.muted }]}>{saved.length} {saved.length === 1 ? "opportunity" : "opportunities"} you want to revisit</Text></View><View style={[styles.countBubble, { backgroundColor: "#ef4444" }]}><Text style={styles.countText}>{saved.length}</Text></View></View>
        {saved.map((program) => <ProgramCard key={program.id} program={program} />)}
      </>}
      {!isLoading && !isError && saved.length === 0 && <View style={styles.empty}>
        <View style={[styles.emptyIcon, { backgroundColor: c.soft }]}><Ionicons name="bookmark-outline" color={c.primary} size={28} /></View>
        <Text style={[styles.title, { color: c.text }]}>Nothing saved yet</Text>
        <Text style={[styles.body, { color: c.muted }]}>Tap the bookmark on any program and it will appear here with its deadline.</Text>
        <Link href="/" asChild><Pressable style={[styles.button, { backgroundColor: c.primary }]}><Text style={styles.buttonText}>Browse programs</Text></Pressable></Link>
      </View>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: "100%", padding: 18 },
  loading: { alignItems: "center", paddingTop: 42 },
  error: { color: "#fca5a5", marginTop: 12, textAlign: "center" },
  heading: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 15 },
  title: { fontSize: 17, fontWeight: "700", letterSpacing: -0.15 },
  subtitle: { fontSize: 12.5, marginTop: 3 },
  countBubble: { alignItems: "center", borderRadius: 99, height: 24, justifyContent: "center", minWidth: 24, paddingHorizontal: 6 },
  countText: { color: "white", fontSize: 12, fontWeight: "800" },
  empty: { alignItems: "center", paddingTop: 64 },
  emptyIcon: { alignItems: "center", borderRadius: 99, height: 58, justifyContent: "center", marginBottom: 16, width: 58 },
  body: { lineHeight: 20, marginTop: 8, maxWidth: 270, textAlign: "center" },
  button: { borderRadius: 13, marginTop: 20, paddingHorizontal: 20, paddingVertical: 12 },
  buttonText: { color: "#102028", fontWeight: "700" },
});
