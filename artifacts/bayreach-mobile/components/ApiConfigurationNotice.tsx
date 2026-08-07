import { StyleSheet, Text, View } from "react-native";
import { configuredApiUrl } from "@/lib/api";

export function ApiConfigurationNotice() {
  if (configuredApiUrl) return null;

  return (
    <View style={styles.notice}>
      <Text style={styles.title}>Connect your API</Text>
      <Text style={styles.body}>
        Copy .env.example to .env and set EXPO_PUBLIC_API_URL before loading opportunities.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { margin: 16, padding: 16, borderRadius: 12, backgroundColor: "#fef3c7" },
  title: { fontWeight: "700", color: "#92400e", marginBottom: 4 },
  body: { color: "#78350f", lineHeight: 20 },
});
