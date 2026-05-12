import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../../context/AppContext";
import { useBookingFlow } from "../../context/BookingFlowContext";
import { CAR_TYPES, FUEL_TYPES, VEHICLE_BRANDS } from "../../data/mockData";
import { useColors } from "../../hooks/useColors";

type CarType = typeof CAR_TYPES[number];
type FuelType = typeof FUEL_TYPES[number];

export default function AddVehicleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addVehicle } = useApp();
  const { setVehicle } = useBookingFlow();

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [plate, setPlate] = useState("");
  const [fuelType, setFuelType] = useState<FuelType>("Petrol");
  const [carType, setCarType] = useState<CarType>("Sedan");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [showBrands, setShowBrands] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!brand.trim()) e.brand = "Brand is required";
    if (!model.trim()) e.model = "Model is required";
    if (!year.trim() || year.length !== 4) e.year = "Valid year required (e.g. 2022)";
    if (!plate.trim()) e.plate = "Plate number is required";
    return e;
  };

  const handleSave = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSaving(true);
    const newVehicle = await addVehicle({
      name: name.trim() || `${brand} ${model}`,
      brand,
      model,
      year,
      plateNumber: plate.toUpperCase(),
      fuelType,
      carType,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(false);

    const previousRoute = router.canGoBack();
    if (previousRoute) {
      setVehicle(newVehicle);
      router.back();
      setTimeout(() => router.push("/booking/oil-selection"), 100);
    } else {
      router.replace("/(tabs)/garage");
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.muted }]}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={18} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>Add Vehicle</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Vehicle Nickname</Text>
          <TextInput
            style={[styles.input, { borderColor: colors.border, backgroundColor: colors.card, color: colors.foreground }]}
            placeholder="e.g. My Camry (optional)"
            placeholderTextColor={colors.mutedForeground}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            Brand <Text style={{ color: colors.destructive }}>*</Text>
          </Text>
          <TouchableOpacity
            style={[styles.input, styles.picker, { borderColor: errors.brand ? colors.destructive : colors.border, backgroundColor: colors.card }]}
            onPress={() => setShowBrands(!showBrands)}
          >
            <Text style={[styles.pickerText, { color: brand ? colors.foreground : colors.mutedForeground }]}>
              {brand || "Select brand"}
            </Text>
            <Feather name={showBrands ? "chevron-up" : "chevron-down"} size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
          {errors.brand && <Text style={[styles.error, { color: colors.destructive }]}>{errors.brand}</Text>}
          {showBrands && (
            <View style={[styles.dropdown, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {VEHICLE_BRANDS.map((b) => (
                <TouchableOpacity
                  key={b}
                  style={[styles.dropdownItem, { borderBottomColor: colors.border }]}
                  onPress={() => {
                    setBrand(b);
                    setShowBrands(false);
                    setErrors((e) => ({ ...e, brand: "" }));
                  }}
                >
                  <Text style={[styles.dropdownText, { color: colors.foreground }]}>{b}</Text>
                  {brand === b && <Feather name="check" size={16} color={colors.primary} />}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.row}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              Model <Text style={{ color: colors.destructive }}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, { borderColor: errors.model ? colors.destructive : colors.border, backgroundColor: colors.card, color: colors.foreground }]}
              placeholder="e.g. Camry"
              placeholderTextColor={colors.mutedForeground}
              value={model}
              onChangeText={(t) => { setModel(t); setErrors((e) => ({ ...e, model: "" })); }}
            />
            {errors.model && <Text style={[styles.error, { color: colors.destructive }]}>{errors.model}</Text>}
          </View>

          <View style={[styles.field, { flex: 1 }]}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              Year <Text style={{ color: colors.destructive }}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, { borderColor: errors.year ? colors.destructive : colors.border, backgroundColor: colors.card, color: colors.foreground }]}
              placeholder="2022"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="number-pad"
              maxLength={4}
              value={year}
              onChangeText={(t) => { setYear(t); setErrors((e) => ({ ...e, year: "" })); }}
            />
            {errors.year && <Text style={[styles.error, { color: colors.destructive }]}>{errors.year}</Text>}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            Plate Number <Text style={{ color: colors.destructive }}>*</Text>
          </Text>
          <TextInput
            style={[styles.input, { borderColor: errors.plate ? colors.destructive : colors.border, backgroundColor: colors.card, color: colors.foreground }]}
            placeholder="ABC 1234"
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="characters"
            value={plate}
            onChangeText={(t) => { setPlate(t); setErrors((e) => ({ ...e, plate: "" })); }}
          />
          {errors.plate && <Text style={[styles.error, { color: colors.destructive }]}>{errors.plate}</Text>}
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Fuel Type</Text>
          <View style={styles.chipRow}>
            {FUEL_TYPES.map((ft) => (
              <TouchableOpacity
                key={ft}
                style={[
                  styles.chip,
                  { backgroundColor: fuelType === ft ? colors.primary : colors.card, borderColor: fuelType === ft ? colors.primary : colors.border },
                ]}
                onPress={() => setFuelType(ft)}
              >
                <Text style={[styles.chipText, { color: fuelType === ft ? "#fff" : colors.foreground }]}>{ft}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Car Type</Text>
          <View style={styles.chipRow}>
            {CAR_TYPES.map((ct) => (
              <TouchableOpacity
                key={ct}
                style={[
                  styles.chip,
                  { backgroundColor: carType === ct ? colors.primary : colors.card, borderColor: carType === ct ? colors.primary : colors.border },
                ]}
                onPress={() => setCarType(ct)}
              >
                <Text style={[styles.chipText, { color: carType === ct ? "#fff" : colors.foreground }]}>{ct}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: saving ? colors.muted : colors.primary }]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <Text style={[styles.saveBtnText, { color: colors.mutedForeground }]}>Adding vehicle...</Text>
          ) : (
            <>
              <Feather name="plus" size={18} color="#fff" />
              <Text style={[styles.saveBtnText, { color: "#fff" }]}>Add Vehicle</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  backBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  content: { paddingHorizontal: 20, paddingTop: 8, gap: 16 },
  field: { gap: 8 },
  row: { flexDirection: "row", gap: 12 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium" },
  input: { height: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontSize: 15, fontFamily: "Inter_400Regular" },
  picker: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  pickerText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  error: { fontSize: 11, fontFamily: "Inter_400Regular" },
  dropdown: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    maxHeight: 200,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
    borderBottomWidth: 1,
  },
  dropdownText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1.5 },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  saveBtn: {
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
