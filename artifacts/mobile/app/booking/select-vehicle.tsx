import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import VehicleCard from "../../components/VehicleCard";
import { useApp, Vehicle } from "../../context/AppContext";
import { useBookingFlow } from "../../context/BookingFlowContext";
import { useColors } from "../../hooks/useColors";

export default function SelectVehicleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { vehicles } = useApp();
  const { setVehicle, flow } = useBookingFlow();
  const [selected, setSelected] = useState<Vehicle | null>(flow.vehicle);

  const handleContinue = () => {
    if (!selected) return;
    setVehicle(selected);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/booking/oil-selection");
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.muted }]}
          onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)")}
        >
          <Feather name="arrow-left" size={18} color={colors.foreground} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.step, { color: colors.primary }]}>Step 1 of 5</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Select Vehicle</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.hint, { color: colors.mutedForeground }]}>
          Choose which vehicle needs an oil change
        </Text>
        {vehicles.map((v) => (
          <VehicleCard
            key={v.id}
            vehicle={v}
            selected={selected?.id === v.id}
            onSelect={() => setSelected(v)}
            selectable
          />
        ))}
        <TouchableOpacity
          style={[styles.addVehicle, { borderColor: colors.primary }]}
          onPress={() => router.push("/vehicle/add?from=booking")}
        >
          <Feather name="plus-circle" size={18} color={colors.primary} />
          <Text style={[styles.addVehicleText, { color: colors.primary }]}>Add New Vehicle</Text>
        </TouchableOpacity>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.continueBtn, { backgroundColor: selected ? colors.primary : colors.muted }]}
          onPress={handleContinue}
          disabled={!selected}
        >
          <Text style={[styles.continueBtnText, { color: selected ? colors.primaryForeground : colors.mutedForeground }]}>
            Continue
          </Text>
          <Feather name="arrow-right" size={18} color={selected ? colors.primaryForeground : colors.mutedForeground} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, flexDirection: "row", alignItems: "center", gap: 14 },
  backBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  step: { fontSize: 12, fontFamily: "Inter_500Medium" },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  list: { paddingHorizontal: 20, paddingTop: 8 },
  hint: { fontSize: 14, fontFamily: "Inter_400Regular", marginBottom: 16 },
  addVehicle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: "dashed",
    marginTop: 8,
  },
  addVehicleText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  continueBtn: {
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  continueBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
