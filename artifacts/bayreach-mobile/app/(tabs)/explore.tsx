import { Link } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useListPrograms } from "@workspace/api-client-react";
import { ApiConfigurationNotice } from "@/components/ApiConfigurationNotice";

export default function ExploreScreen() {
  const [search, setSearch] = useState("");
  const query = useMemo(() => (search.trim() ? { search: search.trim() } : {}), [search]);
  const { data: programs, isLoading, isError } = useListPrograms(query);

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <TextInput value={search} onChangeText={setSearch} placeholder="Search internships, STEM, arts…" style={styles.input} returnKeyType="search" />
      <ApiConfigurationNotice />
      {isLoading && <ActivityIndicator color="#0f766e" />}
      {isError && <Text style={styles.error}>Couldn’t load programs. Check your API connection.</Text>}
      {programs?.map((program) => (
        <Link key={program.id} href={{ pathname: "/program/[id]", params: { id: String(program.id) } }} asChild>
          <Pressable style={styles.card}>
            <Text style={styles.title}>{program.title}</Text>
            <Text style={styles.meta}>{program.organization} · {program.city}</Text>
            <View style={styles.tags}><Text style={styles.tag}>{program.category}</Text>{program.isFree && <Text style={styles.tag}>Free</Text>}</View>
          </Pressable>
        </Link>
      ))}
      {!isLoading && programs?.length === 0 && <Text style={styles.empty}>No opportunities found.</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, backgroundColor: "#f8fafc", minHeight: "100%" },
  input: { backgroundColor: "white", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 12, padding: 14, fontSize: 16 },
  card: { backgroundColor: "white", padding: 16, borderRadius: 14 },
  title: { fontSize: 17, fontWeight: "700", color: "#0f172a" },
  meta: { color: "#475569", marginTop: 5 },
  tags: { flexDirection: "row", gap: 6, marginTop: 10 },
  tag: { color: "#115e59", backgroundColor: "#ccfbf1", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: "hidden", fontSize: 12, fontWeight: "600" },
  error: { color: "#b91c1c" }, empty: { color: "#64748b", textAlign: "center", marginTop: 24 },
});
