import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { getGetRecommendationsQueryKey, useGetRecommendations } from "@workspace/api-client-react";
import { ProgramCard } from "@/components/ProgramCard";
import { colors, useAppState } from "@/lib/app-state";

const grades = ["8", "9", "10", "11", "12"];
const interests = [
  { label: "STEM", value: "stem" }, { label: "Arts", value: "arts" },
  { label: "Leadership", value: "leadership" }, { label: "Community", value: "community" },
];
const goals = ["Getting paid", "A portfolio piece", "College credit", "Service hours", "Meeting people", "A certification"];

export default function Quiz() {
  const { dark } = useAppState();
  const c = colors(dark);
  const [step, setStep] = useState(0);
  const [grade, setGrade] = useState<string | null>(null);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [showResults, setShowResults] = useState(false);
  const { data: recommendations = [], isLoading, isError } = useGetRecommendations(
    { interests: selectedInterests.join(","), ...(grade ? { gradeLevel: grade } : {}) },
    { query: { enabled: showResults, queryKey: getGetRecommendationsQueryKey({ interests: selectedInterests.join(","), ...(grade ? { gradeLevel: grade } : {}) }) } },
  );

  const valid = step === 0 ? !!grade : step === 1 ? selectedInterests.length > 0 : selectedGoals.length > 0;
  const toggle = (value: string, current: string[], update: (next: string[]) => void) => update(current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  const restart = () => { setStep(0); setGrade(null); setSelectedInterests([]); setSelectedGoals([]); setShowResults(false); };

  if (showResults) {
    return <ScrollView contentContainerStyle={[styles.page, { backgroundColor: c.bg }]}>
      <View style={[styles.pill, { backgroundColor: c.soft }]}><Ionicons name="sparkles" color={c.primary} size={15} /><Text style={{ color: c.primary, fontWeight: "700" }}>Your matches</Text></View>
      <Text style={[styles.resultsTitle, { color: c.text }]}>Programs picked for you</Text>
      <Text style={[styles.resultsSub, { color: c.muted }]}>Based on grade {grade} and your interests in {selectedInterests.map((item) => item[0].toUpperCase() + item.slice(1)).join(", ")}.</Text>
      {isLoading && <View style={styles.loading}><ActivityIndicator color={c.primary} /><Text style={{ color: c.muted }}>Finding the best matches…</Text></View>}
      {isError && <Text style={styles.error}>Couldn’t load recommendations. Check that the API server is running.</Text>}
      {!isLoading && !isError && recommendations.map((program) => <ProgramCard key={program.id} program={program} />)}
      {!isLoading && !isError && recommendations.length === 0 && <View style={styles.noResults}><Ionicons name="sparkles-outline" color={c.muted} size={30} /><Text style={[styles.noResultsTitle, { color: c.text }]}>No exact matches yet</Text><Text style={[styles.noResultsBody, { color: c.muted }]}>Try another grade or add a different interest to broaden your matches.</Text></View>}
      <Pressable onPress={restart} style={[styles.restart, { backgroundColor: c.card, borderColor: c.border }]}><Text style={{ color: c.text, fontWeight: "600" }}>Retake quiz</Text></Pressable>
    </ScrollView>;
  }

  const question = step === 0 ? "What grade are you in?" : step === 1 ? "What are you into?" : "What would make this worth it?";
  const helper = step === 0 ? "We’ll only show programs that you are eligible for." : step === 1 ? "Pick every interest that sounds exciting to you." : "This helps us understand what you want to get out of a program.";

  return <ScrollView contentContainerStyle={[styles.page, { backgroundColor: c.bg }]}>
    <View style={[styles.pill, { backgroundColor: c.soft }]}><Ionicons name="sparkles" color={c.primary} size={15} /><Text style={{ color: c.primary, fontWeight: "700" }}>Personalized for you</Text></View>
    <Text style={[styles.hero, { color: c.text }]}>Find your perfect match</Text>
    <Text style={[styles.sub, { color: c.muted }]}>Answer three quick questions and we’ll find programs that fit you.</Text>
    <View style={styles.dots}>{[0, 1, 2].map((item) => <View key={item} style={[styles.dot, { backgroundColor: item === step ? c.primary : c.border, width: item === step ? 26 : 8 }]} />)}</View>
    <View style={[styles.card, { backgroundColor: c.card, borderColor: "#405064" }]}>
      <Text style={[styles.question, { color: c.text }]}>{question}</Text>
      <Text style={[styles.questionHelp, { color: c.muted }]}>{helper}</Text>
      <View style={styles.grid}>
        {step === 0 && grades.map((item) => <Choice key={item} label={`Grade ${item}`} selected={grade === item} onPress={() => setGrade(item)} c={c} />)}
        {step === 1 && interests.map((item) => <Choice key={item.value} label={item.label} selected={selectedInterests.includes(item.value)} onPress={() => toggle(item.value, selectedInterests, setSelectedInterests)} c={c} />)}
        {step === 2 && goals.map((item) => <Choice key={item} label={item} selected={selectedGoals.includes(item)} onPress={() => toggle(item, selectedGoals, setSelectedGoals)} c={c} />)}
      </View>
      <View style={styles.actions}>
        {step > 0 && <Pressable onPress={() => setStep((current) => current - 1)} style={[styles.backButton, { borderColor: "#405064" }]}><Ionicons name="arrow-back" color={c.text} size={19} /></Pressable>}
        <Pressable disabled={!valid} onPress={() => step === 2 ? setShowResults(true) : setStep((current) => current + 1)} style={[styles.continue, { backgroundColor: c.primary, opacity: valid ? 1 : 0.45 }]}><Text style={styles.continueText}>{step === 2 ? "See matches" : "Continue"}</Text><Ionicons name="arrow-forward" color="#102028" size={18} /></Pressable>
      </View>
    </View>
  </ScrollView>;
}

function Choice({ label, selected, onPress, c }: { label: string; selected: boolean; onPress: () => void; c: ReturnType<typeof colors> }) {
  return <Pressable onPress={onPress} style={[styles.option, { backgroundColor: selected ? c.soft : c.card, borderColor: selected ? c.primary : "#405064" }]}><Text style={{ color: selected ? c.primary : c.text, fontWeight: "600", textAlign: "center" }}>{label}</Text>{selected && <Ionicons name="checkmark-circle" color={c.primary} size={16} style={styles.check} />}</Pressable>;
}

const styles = StyleSheet.create({
  page: { minHeight: "100%", padding: 18 },
  pill: { alignItems: "center", alignSelf: "center", borderRadius: 99, flexDirection: "row", gap: 5, paddingHorizontal: 10, paddingVertical: 7 },
  hero: { fontSize: 24, fontWeight: "700", letterSpacing: -0.4, marginTop: 16, textAlign: "center" },
  sub: { fontSize: 14, lineHeight: 21, marginTop: 8, textAlign: "center" },
  dots: { flexDirection: "row", gap: 7, justifyContent: "center", marginVertical: 22 },
  dot: { borderRadius: 9, height: 8 },
  card: { borderRadius: 16, borderWidth: 1.5, padding: 16 },
  question: { fontSize: 18, fontWeight: "700", letterSpacing: -0.2 },
  questionHelp: { fontSize: 13, lineHeight: 19, marginTop: 5 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 18 },
  option: { alignItems: "center", borderRadius: 13, borderWidth: 1, justifyContent: "center", minHeight: 58, padding: 9, position: "relative", width: "47%" },
  check: { position: "absolute", right: 6, top: 6 },
  actions: { flexDirection: "row", gap: 10, marginTop: 20 },
  backButton: { alignItems: "center", borderRadius: 13, borderWidth: 1, justifyContent: "center", width: 48 },
  continue: { alignItems: "center", borderRadius: 13, flex: 1, flexDirection: "row", gap: 8, justifyContent: "center", minHeight: 48 },
  continueText: { color: "#102028", fontSize: 14.5, fontWeight: "700" },
  resultsTitle: { fontSize: 21, fontWeight: "700", letterSpacing: -0.3, marginTop: 16 },
  resultsSub: { fontSize: 13, lineHeight: 19, marginBottom: 18, marginTop: 5 },
  loading: { alignItems: "center", gap: 10, paddingVertical: 40 },
  error: { color: "#fca5a5", textAlign: "center" },
  noResults: { alignItems: "center", paddingVertical: 42 },
  noResultsTitle: { fontSize: 15, fontWeight: "600", marginTop: 10 },
  noResultsBody: { fontSize: 13, lineHeight: 19, marginTop: 5, textAlign: "center" },
  restart: { alignItems: "center", borderRadius: 13, borderWidth: 1, marginTop: 10, paddingVertical: 12 },
});
