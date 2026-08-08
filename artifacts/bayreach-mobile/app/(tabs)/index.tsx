import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useGetProgramsDeadlineSoon, useListPrograms } from "@workspace/api-client-react";
import { ApiConfigurationNotice } from "@/components/ApiConfigurationNotice";
import { ProgramCard } from "@/components/ProgramCard";
import { colors, useAppState } from "@/lib/app-state";
import { localizeCategory } from "@/lib/i18n";

const filters = ["All", "stem", "arts", "leadership", "community"];

export default function ExploreScreen() {
  const { dark, locale, t } = useAppState();
  const c = colors(dark);
  const params = useLocalSearchParams<{ category?: string }>();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  useEffect(() => {
    const category = params.category?.toLowerCase();
    if (category && filters.includes(category)) setFilter(category);
  }, [params.category]);
  const query = useMemo(
    () => ({ ...(search.trim() ? { search: search.trim() } : {}), ...(filter === "All" ? {} : { category: filter }) }),
    [filter, search],
  );
  const { data: programs, isLoading, isError } = useListPrograms(query);
  const { data: deadlineSoon = [] } = useGetProgramsDeadlineSoon();
  const hasFilters = search.length > 0 || filter !== "All";

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: c.bg }]} keyboardShouldPersistTaps="handled">
      <View style={styles.pad}>
        {deadlineSoon.length > 0 && (
          <View style={[styles.closingSoon, { backgroundColor: c.primary }]}>
            <Text style={[styles.eyebrow, { color: c.onPrimary }]}>{t("closingSoon")}</Text>
            <Text style={[styles.soonTitle, { color: c.onPrimary }]}>{t("deadlines", { n: deadlineSoon.length })}</Text>
            <Text style={[styles.soonBody, { color: c.onPrimary }]}>Save a program now so you do not miss its application window.</Text>
          </View>
        )}

        <View style={[styles.search, { backgroundColor: c.card, borderColor: c.cardBorder }]}>
          <Ionicons name="search-outline" color={c.muted} size={21} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={t("searchPrograms")}
            placeholderTextColor={c.muted}
            returnKeyType="search"
            style={[styles.input, { color: c.text }]}
          />
          {search.length > 0 && (
            <Pressable accessibilityLabel="Clear search" hitSlop={10} onPress={() => setSearch("")}>
              <Ionicons name="close-circle" color={c.muted} size={18} />
            </Pressable>
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
          {filters.map((item) => {
            const selected = filter === item;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setFilter(item)}
                style={[styles.filter, { borderColor: selected ? c.primary : c.cardBorder, backgroundColor: selected ? c.primary : c.card }]}
              >
                <Text style={{ color: selected ? c.onPrimary : c.neutralText, fontSize: 12.5, fontWeight: "600" }}>
                  {item === "All" ? t("all") : localizeCategory(item, locale)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ApiConfigurationNotice />

      <View style={styles.pad}>
        {isLoading && <LoadingCards />}
        {isError && <Text style={[styles.error, { color: c.error }]}>Couldn’t load opportunities. Check that the API server is running.</Text>}
        {!isLoading && !isError && (
          <>
            <Text style={[styles.count, { color: c.muted }]}>{programs?.length ?? 0} {(programs?.length === 1 ? t("program") : t("programs"))}</Text>
            {programs?.map((program) => <ProgramCard key={program.id} program={program} />)}
            {programs?.length === 0 && (
              <View style={styles.empty}>
                <Ionicons name="search-outline" color={c.muted} size={30} />
                <Text style={[styles.emptyTitle, { color: c.text }]}>{t("noPrograms")}</Text>
                <Text style={[styles.emptyBody, { color: c.muted }]}>Try a broader category or clear your search.</Text>
                {hasFilters && <Pressable onPress={() => { setSearch(""); setFilter("All"); }} style={[styles.clearButton, { borderColor: c.cardBorder, backgroundColor: c.card }]}><Text style={{ color: c.text, fontWeight: "600" }}>{t("clearFilters")}</Text></Pressable>}
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}

function LoadingCards() {
  return <View style={styles.loading}><ActivityIndicator color="#35c1c4" /><Text style={styles.loadingText}>Finding Bay Area programs…</Text></View>;
}

const styles = StyleSheet.create({
  container: { minHeight: "100%", paddingBottom: 18 },
  pad: { paddingHorizontal: 18 },
  closingSoon: { borderRadius: 16, marginTop: 8, marginBottom: 12, padding: 16 },
  eyebrow: { color: "#102028", fontSize: 11, fontWeight: "700", letterSpacing: 0.8, textTransform: "uppercase" },
  soonTitle: { color: "#102028", fontSize: 17, fontWeight: "700", letterSpacing: -0.15, marginBottom: 3, marginTop: 7 },
  soonBody: { color: "#102028", fontSize: 13, lineHeight: 18, opacity: 0.85 },
  search: { alignItems: "center", borderWidth: 1, borderRadius: 13, flexDirection: "row", gap: 9, height: 48, paddingHorizontal: 13 },
  input: { flex: 1, fontSize: 14.5, fontWeight: "400" },
  filters: { marginBottom: 13, marginTop: 12 },
  filter: { borderWidth: 1, borderRadius: 99, marginRight: 7, paddingHorizontal: 14, paddingVertical: 7 },
  count: { fontSize: 12.5, fontWeight: "500", marginBottom: 11 },
  loading: { alignItems: "center", gap: 10, paddingVertical: 40 },
  loadingText: { color: "#9aabba", fontSize: 13 },
  error: { color: "#fca5a5", marginTop: 12, textAlign: "center" },
  empty: { alignItems: "center", paddingHorizontal: 20, paddingVertical: 44 },
  emptyTitle: { fontSize: 15, fontWeight: "600", marginBottom: 5, marginTop: 12 },
  emptyBody: { fontSize: 13, lineHeight: 19, marginBottom: 18, textAlign: "center" },
  clearButton: { borderWidth: 1, borderRadius: 13, paddingHorizontal: 20, paddingVertical: 11 },
});
