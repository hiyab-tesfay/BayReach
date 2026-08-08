import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function WelcomeScreen() {
  const entrance = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(entrance, { toValue: 1, duration: 760, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.loop(Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])),
    ]).start();
    return () => pulse.stopAnimation();
  }, [entrance, pulse]);
  const scale = entrance.interpolate({ inputRange: [0, 1], outputRange: [.72, 1] });
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [.42, 0] });
  return <SafeAreaView style={styles.safe}><View style={styles.glowOne} /><View style={styles.glowTwo} />
    <Animated.View style={[styles.content, { opacity: entrance, transform: [{ translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) }] }]}>
      <View style={styles.logoArea}><Animated.View style={[styles.pulseRing, { opacity: ringOpacity, transform: [{ scale: ringScale }] }]} /><View style={styles.logo}><View style={styles.logoInner}><Ionicons name="compass" color="#102028" size={68} /></View><View style={styles.orbit}><Ionicons name="sparkles" color="#d9fffb" size={18} /></View></View></View>
      <Animated.View style={{ transform: [{ scale }] }}><Text style={styles.name}>Bay<Text style={styles.nameAccent}>Reach</Text></Text></Animated.View>
      <View style={styles.line} /><Text style={styles.motto}>Connect, grow, and</Text><Text style={styles.motto}>build your future.</Text>
    </Animated.View>
    <View style={styles.footer}><View style={styles.loading}><View style={styles.loadingDot} /><View style={[styles.loadingDot, styles.dotDelay]} /><View style={[styles.loadingDot, styles.dotDelayTwo]} /></View><Text style={styles.footerText}>Finding opportunities across the Bay Area</Text></View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#102028", overflow: "hidden" }, glowOne: { position: "absolute", width: 380, height: 380, borderRadius: 190, backgroundColor: "#165e60", opacity: .65, top: -150, right: -110 }, glowTwo: { position: "absolute", width: 300, height: 300, borderRadius: 150, backgroundColor: "#247f82", opacity: .28, bottom: -120, left: -120 }, content: { flex: 1, alignItems: "center", justifyContent: "center", paddingBottom: 35 }, logoArea: { height: 180, width: 180, justifyContent: "center", alignItems: "center", marginBottom: 23 }, pulseRing: { position: "absolute", width: 165, height: 165, borderRadius: 83, borderWidth: 1.5, borderColor: "#7ce8e6" }, logo: { height: 136, width: 136, borderRadius: 43, backgroundColor: "#35c1c4", alignItems: "center", justifyContent: "center", shadowColor: "#35c1c4", shadowOpacity: .72, shadowRadius: 25, shadowOffset: { width: 0, height: 9 }, elevation: 14 }, logoInner: { height: 106, width: 106, borderRadius: 34, borderWidth: 1.5, borderColor: "rgba(16,32,40,.22)", justifyContent: "center", alignItems: "center" }, orbit: { position: "absolute", height: 34, width: 34, borderRadius: 17, backgroundColor: "#1d5c60", borderWidth: 3, borderColor: "#102028", right: -9, top: 1, justifyContent: "center", alignItems: "center" }, name: { color: "#f1ffff", fontWeight: "900", fontSize: 48, letterSpacing: -2 }, nameAccent: { color: "#54d9d8" }, line: { height: 3, width: 46, borderRadius: 5, backgroundColor: "#54d9d8", marginTop: 24, marginBottom: 18 }, motto: { color: "#c9e7e8", fontWeight: "700", textAlign: "center", fontSize: 19, lineHeight: 27, letterSpacing: .1 }, footer: { position: "absolute", bottom: 45, left: 20, right: 20, alignItems: "center" }, loading: { flexDirection: "row", gap: 5, marginBottom: 12 }, loadingDot: { width: 6, height: 6, borderRadius: 6, backgroundColor: "#52d4d3" }, dotDelay: { opacity: .65 }, dotDelayTwo: { opacity: .3 }, footerText: { color: "#8bb8ba", fontSize: 11, fontWeight: "700", letterSpacing: .25 },
});
