import { Ionicons } from "@expo/vector-icons";
import type { CityStats } from "@workspace/api-client-react";
import { useGetStatsByCity, useListPrograms } from "@workspace/api-client-react";
import { useCallback, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import MapView, { Marker, type LatLng, type Region } from "react-native-maps";
import { useFocusEffect } from "expo-router";
import { ProgramCard } from "@/components/ProgramCard";
import { colors, useAppState } from "@/lib/app-state";

const bayAreaRegion: Region = {
  latitude: 37.64,
  longitude: -122.19,
  latitudeDelta: 0.62,
  longitudeDelta: 0.56,
};

export default function MapScreen() {
  const { dark } = useAppState();
  const c = colors(dark);
  const mapRef = useRef<MapView>(null);
  const [mapMounted, setMapMounted] = useState(false);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [citySearch, setCitySearch] = useState("");
  const { data: cityStats = [], isLoading: citiesLoading } = useGetStatsByCity();
  const { data: programs = [], isLoading: programsLoading, isError } = useListPrograms(selectedCity ? { city: selectedCity } : undefined);
  const matchingCities = useMemo(() => cityStats.filter((city) => city.city.toLowerCase().includes(citySearch.trim().toLowerCase())), [citySearch, cityStats]);
  const selected = cityStats.find((city) => city.city === selectedCity);

  useFocusEffect(useCallback(() => {
    setMapMounted(true);
    return () => setMapMounted(false);
  }, []));

  const selectCity = (city: CityStats) => {
    setSelectedCity(city.city);
    setCitySearch("");
    if (hasCoordinates(city)) {
      mapRef.current?.animateToRegion({ latitude: city.latitude, longitude: city.longitude, latitudeDelta: 0.12, longitudeDelta: 0.12 }, 350);
    }
  };

  const showAllCities = () => {
    setSelectedCity(null);
    setCitySearch("");
    mapRef.current?.animateToRegion(bayAreaRegion, 350);
  };

  const selectArea = (coordinate: LatLng) => {
    const citiesWithCoordinates = cityStats.filter(hasCoordinates);
    if (citiesWithCoordinates.length === 0) return;
    const nearest = citiesWithCoordinates.reduce((closest, city) => {
      const cityDistance = distanceBetween(coordinate, city);
      return cityDistance < closest.distance ? { city, distance: cityDistance } : closest;
    }, { city: citiesWithCoordinates[0], distance: distanceBetween(coordinate, citiesWithCoordinates[0]) });

    // A tap within roughly 15 km of a listed city selects that city's programs.
    if (nearest.distance <= 15) selectCity(nearest.city);
    else setSelectedCity(null);
  };

  return (
    <View style={[styles.page, { backgroundColor: c.bg }]}>
      <View style={styles.mapArea}>
        {mapMounted && <MapView ref={mapRef} initialRegion={bayAreaRegion} onPress={({ nativeEvent }) => selectArea(nativeEvent.coordinate)} style={styles.map}>
          {matchingCities.filter(hasCoordinates).map((city) => (
            <Marker key={city.city} coordinate={{ latitude: city.latitude, longitude: city.longitude }} onPress={() => selectCity(city)} title={city.city} description={`${city.count} program${city.count === 1 ? "" : "s"}`}>
              <View style={[styles.marker, { backgroundColor: city.city === selectedCity ? "#ef4444" : c.primary }]}><Ionicons name="location" color="#102028" size={17} /></View>
            </Marker>
          ))}
        </MapView>}

        <View style={[styles.searchBar, { backgroundColor: c.card, borderColor: "#405064" }]}>
          <Ionicons name="search-outline" color={c.muted} size={19} />
          <TextInput value={citySearch} onChangeText={setCitySearch} placeholder="Search a Bay Area city" placeholderTextColor={c.muted} style={[styles.searchInput, { color: c.text }]} />
          {(citySearch.length > 0 || selectedCity) && <Pressable accessibilityLabel="Clear city search" hitSlop={10} onPress={showAllCities}><Ionicons name="close-circle" color={c.muted} size={18} /></Pressable>}
        </View>

        {citySearch.trim().length > 0 && <View style={[styles.searchResults, { backgroundColor: c.card, borderColor: "#405064" }]}>
          {matchingCities.length > 0 ? matchingCities.map((city) => <Pressable key={city.city} onPress={() => selectCity(city)} style={styles.cityResult}><Ionicons name="location-outline" color={c.primary} size={16} /><Text style={[styles.cityResultName, { color: c.text }]}>{city.city}</Text><Text style={[styles.cityResultCount, { color: c.muted }]}>{city.count}</Text></Pressable>) : <Text style={[styles.noCity, { color: c.muted }]}>No matching city</Text>}
        </View>}

        <View style={[styles.mapTip, { backgroundColor: c.card }]}><Ionicons name="hand-left-outline" color={c.primary} size={15} /><Text style={{ color: c.muted, fontSize: 11.5 }}>Pan, zoom, or tap a marker</Text></View>
      </View>

      <ScrollView contentContainerStyle={[styles.sheet, { backgroundColor: c.bg }]}>
        <View style={[styles.handle, { backgroundColor: c.border }]} />
        <View style={styles.sheetHeader}>
          <View>
            <Text style={[styles.sheetTitle, { color: c.text }]}>{selectedCity || "Explore Bay Area programs"}</Text>
            <Text style={[styles.sheetSub, { color: c.muted }]}>{selected ? `${selected.count} program${selected.count === 1 ? "" : "s"} in ${selected.city}` : `${cityStats.reduce((total, city) => total + city.count, 0)} programs across the Bay Area`}</Text>
          </View>
          {selectedCity && <Pressable accessibilityLabel="Show all cities" onPress={showAllCities} style={styles.allCities}><Text style={{ color: c.primary, fontSize: 12.5, fontWeight: "700" }}>All cities</Text></Pressable>}
        </View>

        {citiesLoading && <ActivityIndicator color={c.primary} style={styles.loading} />}
        {!citiesLoading && <Text style={[styles.listLabel, { color: c.muted }]}>{selectedCity ? "PROGRAMS HERE" : "PROGRAMS IN THIS AREA"}</Text>}
        {programsLoading && <View style={styles.loading}><ActivityIndicator color={c.primary} /></View>}
        {isError && <Text style={styles.error}>Couldn’t load city programs. Check that the API server is running.</Text>}
        {!programsLoading && !isError && programs.map((program) => <ProgramCard key={program.id} program={program} />)}
        {!programsLoading && !isError && programs.length === 0 && <View style={styles.empty}><Ionicons name="location-outline" color={c.muted} size={30} /><Text style={[styles.emptyTitle, { color: c.text }]}>No programs here yet</Text><Text style={[styles.emptyBody, { color: c.muted }]}>Try another Bay Area city to see more opportunities.</Text></View>}
      </ScrollView>
    </View>
  );
}

function hasCoordinates(city: CityStats): city is CityStats & { latitude: number; longitude: number } {
  return typeof city.latitude === "number" && typeof city.longitude === "number";
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  mapArea: { height: 310, overflow: "hidden", position: "relative", zIndex: 0 },
  map: { ...StyleSheet.absoluteFillObject },
  marker: { alignItems: "center", borderColor: "white", borderRadius: 99, borderWidth: 2, elevation: 4, height: 34, justifyContent: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.24, shadowRadius: 3, width: 34 },
  searchBar: { alignItems: "center", borderRadius: 13, borderWidth: 1, flexDirection: "row", gap: 8, height: 46, left: 16, paddingHorizontal: 12, position: "absolute", right: 16, top: 12 },
  searchInput: { flex: 1, fontSize: 13.5 },
  searchResults: { borderRadius: 13, borderWidth: 1, left: 16, maxHeight: 170, overflow: "hidden", position: "absolute", right: 16, top: 63 },
  cityResult: { alignItems: "center", flexDirection: "row", gap: 9, minHeight: 43, paddingHorizontal: 13 },
  cityResultName: { flex: 1, fontSize: 13.5, fontWeight: "600" },
  cityResultCount: { fontSize: 12.5, fontWeight: "600" },
  noCity: { paddingHorizontal: 13, paddingVertical: 14, textAlign: "center" },
  mapTip: { alignItems: "center", borderRadius: 99, bottom: 14, flexDirection: "row", gap: 6, left: 16, paddingHorizontal: 10, paddingVertical: 7, position: "absolute" },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, elevation: 10, flexGrow: 1, paddingHorizontal: 18, paddingTop: 9, position: "relative", zIndex: 10 },
  handle: { alignSelf: "center", borderRadius: 9, height: 4, marginBottom: 13, width: 38 },
  sheetHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  sheetTitle: { fontSize: 17, fontWeight: "700", letterSpacing: -0.2 },
  sheetSub: { fontSize: 12.5, marginTop: 3 },
  allCities: { paddingHorizontal: 4, paddingVertical: 7 },
  listLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8, marginBottom: 11 },
  loading: { alignItems: "center", paddingVertical: 30 },
  error: { color: "#fca5a5", textAlign: "center" },
  empty: { alignItems: "center", paddingVertical: 42 },
  emptyTitle: { fontSize: 15, fontWeight: "600", marginTop: 10 },
  emptyBody: { fontSize: 13, lineHeight: 19, marginTop: 5, textAlign: "center" },
});

function distanceBetween(first: LatLng, second: { latitude: number; longitude: number }) {
  const latitudeDistance = (first.latitude - second.latitude) * 111;
  const longitudeDistance = (first.longitude - second.longitude) * 88;
  return Math.sqrt(latitudeDistance ** 2 + longitudeDistance ** 2);
}
