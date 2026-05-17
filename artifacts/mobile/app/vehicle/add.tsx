import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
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
import { CAR_TYPES, FUEL_TYPES } from "../../data/mockData";
import { useColors } from "../../hooks/useColors";
import { api } from "../../lib/api";

type CarType = typeof CAR_TYPES[number];
type FuelType = typeof FUEL_TYPES[number];

interface MasterEntry {
  id: string;
  trim: string | null;
  regionalSpec: string;
  engineOilLitres: number;
}

type PickerField = "make" | "model" | "trim" | null;

export default function AddVehicleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addVehicle } = useApp();
  const { setVehicle } = useBookingFlow();
  const { from } = useLocalSearchParams<{ from?: string }>();

  const [masters, setMasters] = useState<{ makes: string[]; byMake: Record<string, { models: string[]; byModel: Record<string, MasterEntry[]> }> } | null>(null);
  const [loadingMasters, setLoadingMasters] = useState(true);

  const [selectedMake, setSelectedMake] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedTrim, setSelectedTrim] = useState<MasterEntry | null>(null);
  const [year, setYear] = useState("");
  const [plate, setPlate] = useState("");
  const [fuelType, setFuelType] = useState<FuelType>("Petrol");
  const [carType, setCarType] = useState<CarType>("Sedan");
  const [nickname, setNickname] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [pickerField, setPickerField] = useState<PickerField>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.getVehicleMasters()
      .then(setMasters)
      .catch(() => {})
      .finally(() => setLoadingMasters(false));
  }, []);

  const availableModels = selectedMake && masters ? (masters.byMake[selectedMake]?.models ?? []) : [];
  const availableTrims = selectedMake && selectedModel && masters
    ? (masters.byMake[selectedMake]?.byModel[selectedModel] ?? [])
    : [];

  const openPicker = (field: PickerField) => {
    setSearch("");
    setPickerField(field);
  };

  const handleSelectMake = (make: string) => {
    setSelectedMake(make);
    setSelectedModel("");
    setSelectedTrim(null);
    setPickerField(null);
    setErrors((e) => ({ ...e, make: "" }));
    Haptics.selectionAsync();
  };

  const handleSelectModel = (model: string) => {
    setSelectedModel(model);
    setSelectedTrim(null);
    setPickerField(null);
    setErrors((e) => ({ ...e, model: "" }));
    Haptics.selectionAsync();
  };

  const handleSelectTrim = (entry: MasterEntry) => {
    setSelectedTrim(entry);
    setPickerField(null);
    setErrors((e) => ({ ...e, trim: "" }));
    Haptics.selectionAsync();
  };

  const getPickerItems = useCallback((): string[] | MasterEntry[] => {
    if (!masters) return [];
    if (pickerField === "make") {
      const list = masters.makes;
      return search ? list.filter((m) => m.toLowerCase().includes(search.toLowerCase())) : list;
    }
    if (pickerField === "model") {
      const list = availableModels;
      return search ? list.filter((m) => m.toLowerCase().includes(search.toLowerCase())) : list;
    }
    if (pickerField === "trim") {
      const list = availableTrims;
      return search
        ? list.filter((t) => (t.trim ?? "").toLowerCase().includes(search.toLowerCase()))
        : list;
    }
    return [];
  }, [masters, pickerField, search, availableModels, availableTrims]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!selectedMake) e.make = "Please select a make";
    if (!selectedModel) e.model = "Please select a model";
    if (!selectedTrim) e.trim = "Please select a trim";
    if (!year.trim() || year.length !== 4 || isNaN(Number(year))) e.year = "Enter a valid 4-digit year";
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
    const vehicleName = nickname.trim() || `${selectedMake} ${selectedModel}${selectedTrim?.trim ? " " + selectedTrim.trim : ""}`;
    const newVehicle = await addVehicle({
      name: vehicleName,
      brand: selectedMake,
      model: selectedModel,
      year,
      plateNumber: plate.toUpperCase(),
      fuelType,
      carType,
      vehicleMasterId: selectedTrim?.id,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(false);

    if (from === "booking") {
      setVehicle(newVehicle);
      router.replace("/booking/oil-selection");
    } else {
      router.replace("/(tabs)/garage");
    }
  };

  const pickerTitle =
    pickerField === "make" ? "Select Make" :
    pickerField === "model" ? "Select Model" :
    pickerField === "trim" ? "Select Trim" : "";

  const pickerItems = getPickerItems();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.muted }]}
          onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)/garage")}
        >
          <Feather name="arrow-left" size={18} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>Add Vehicle</Text>
      </View>

      {loadingMasters ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loaderText, { color: colors.mutedForeground }]}>Loading vehicle catalog...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 120 }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.infoBox, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}>
            <Feather name="info" size={14} color={colors.primary} />
            <Text style={[styles.infoText, { color: colors.primary }]}>
              Select your vehicle from our catalog of {masters?.makes.length ?? 0}+ makes for accurate oil recommendations.
            </Text>
          </View>

          {/* Make */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              Make <Text style={{ color: colors.destructive }}>*</Text>
            </Text>
            <TouchableOpacity
              style={[styles.picker, { borderColor: errors.make ? colors.destructive : colors.border, backgroundColor: colors.card }]}
              onPress={() => openPicker("make")}
            >
              <Text style={[styles.pickerText, { color: selectedMake ? colors.foreground : colors.mutedForeground }]}>
                {selectedMake || "Select make (e.g. Toyota)"}
              </Text>
              <Feather name="chevron-down" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
            {errors.make ? <Text style={[styles.error, { color: colors.destructive }]}>{errors.make}</Text> : null}
          </View>

          {/* Model */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              Model <Text style={{ color: colors.destructive }}>*</Text>
            </Text>
            <TouchableOpacity
              style={[styles.picker, {
                borderColor: errors.model ? colors.destructive : colors.border,
                backgroundColor: selectedMake ? colors.card : colors.muted,
                opacity: selectedMake ? 1 : 0.6,
              }]}
              onPress={() => selectedMake && openPicker("model")}
              disabled={!selectedMake}
            >
              <Text style={[styles.pickerText, { color: selectedModel ? colors.foreground : colors.mutedForeground }]}>
                {selectedModel || (selectedMake ? "Select model" : "Select make first")}
              </Text>
              <Feather name="chevron-down" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
            {errors.model ? <Text style={[styles.error, { color: colors.destructive }]}>{errors.model}</Text> : null}
          </View>

          {/* Trim */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              Trim / Variant <Text style={{ color: colors.destructive }}>*</Text>
            </Text>
            <TouchableOpacity
              style={[styles.picker, {
                borderColor: errors.trim ? colors.destructive : colors.border,
                backgroundColor: selectedModel ? colors.card : colors.muted,
                opacity: selectedModel ? 1 : 0.6,
              }]}
              onPress={() => selectedModel && openPicker("trim")}
              disabled={!selectedModel}
            >
              <Text style={[styles.pickerText, { color: selectedTrim ? colors.foreground : colors.mutedForeground }]}>
                {selectedTrim
                  ? `${selectedTrim.trim ?? "Standard"} (${selectedTrim.regionalSpec === "GCC" ? "GCC" : "Iraq"})`
                  : selectedModel ? "Select trim" : "Select model first"}
              </Text>
              <Feather name="chevron-down" size={16} color={colors.mutedForeground} />
            </TouchableOpacity>
            {errors.trim ? <Text style={[styles.error, { color: colors.destructive }]}>{errors.trim}</Text> : null}
            {selectedTrim && (
              <View style={[styles.oilHint, { backgroundColor: colors.accentLight }]}>
                <Feather name="droplet" size={12} color={colors.accent} />
                <Text style={[styles.oilHintText, { color: colors.accent }]}>
                  Oil capacity: {selectedTrim.engineOilLitres}L — recommendations ready
                </Text>
              </View>
            )}
          </View>

          {/* Year & Plate */}
          <View style={styles.row}>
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
              {errors.year ? <Text style={[styles.error, { color: colors.destructive }]}>{errors.year}</Text> : null}
            </View>

            <View style={[styles.field, { flex: 1 }]}>
              <Text style={[styles.label, { color: colors.foreground }]}>
                Plate <Text style={{ color: colors.destructive }}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, { borderColor: errors.plate ? colors.destructive : colors.border, backgroundColor: colors.card, color: colors.foreground }]}
                placeholder="ABC 1234"
                placeholderTextColor={colors.mutedForeground}
                autoCapitalize="characters"
                value={plate}
                onChangeText={(t) => { setPlate(t); setErrors((e) => ({ ...e, plate: "" })); }}
              />
              {errors.plate ? <Text style={[styles.error, { color: colors.destructive }]}>{errors.plate}</Text> : null}
            </View>
          </View>

          {/* Nickname */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Nickname (optional)</Text>
            <TextInput
              style={[styles.input, { borderColor: colors.border, backgroundColor: colors.card, color: colors.foreground }]}
              placeholder={selectedMake ? `e.g. My ${selectedMake}` : "e.g. My Daily Driver"}
              placeholderTextColor={colors.mutedForeground}
              value={nickname}
              onChangeText={setNickname}
            />
          </View>

          {/* Fuel Type */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Fuel Type</Text>
            <View style={styles.chipRow}>
              {FUEL_TYPES.map((ft) => (
                <TouchableOpacity
                  key={ft}
                  style={[styles.chip, { backgroundColor: fuelType === ft ? colors.primary : colors.card, borderColor: fuelType === ft ? colors.primary : colors.border }]}
                  onPress={() => setFuelType(ft)}
                >
                  <Text style={[styles.chipText, { color: fuelType === ft ? "#fff" : colors.foreground }]}>{ft}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Car Type */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Car Type</Text>
            <View style={styles.chipRow}>
              {CAR_TYPES.map((ct) => (
                <TouchableOpacity
                  key={ct}
                  style={[styles.chip, { backgroundColor: carType === ct ? colors.primary : colors.card, borderColor: carType === ct ? colors.primary : colors.border }]}
                  onPress={() => setCarType(ct)}
                >
                  <Text style={[styles.chipText, { color: carType === ct ? "#fff" : colors.foreground }]}>{ct}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>
      )}

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: saving ? colors.muted : colors.primary }]}
          onPress={handleSave}
          disabled={saving || loadingMasters}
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

      {/* Picker Modal */}
      <Modal visible={pickerField !== null} animationType="slide" transparent presentationStyle="overFullScreen">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.background }]}>
            <View style={styles.modalHandle} />
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>{pickerTitle}</Text>
              <TouchableOpacity onPress={() => setPickerField(null)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
            <View style={[styles.searchRow, { borderBottomColor: colors.border }]}>
              <Feather name="search" size={16} color={colors.mutedForeground} />
              <TextInput
                style={[styles.searchInput, { color: colors.foreground }]}
                placeholder={`Search ${pickerTitle.toLowerCase()}...`}
                placeholderTextColor={colors.mutedForeground}
                value={search}
                onChangeText={setSearch}
                autoFocus
              />
              {search ? (
                <TouchableOpacity onPress={() => setSearch("")}>
                  <Feather name="x-circle" size={16} color={colors.mutedForeground} />
                </TouchableOpacity>
              ) : null}
            </View>

            <FlatList
              data={pickerItems as any[]}
              keyExtractor={(item, i) => typeof item === "string" ? item : item.id ?? String(i)}
              renderItem={({ item }) => {
                if (pickerField === "trim") {
                  const entry = item as MasterEntry;
                  const isSelected = selectedTrim?.id === entry.id;
                  return (
                    <TouchableOpacity
                      style={[styles.listItem, { borderBottomColor: colors.border, backgroundColor: isSelected ? colors.primaryLight : "transparent" }]}
                      onPress={() => handleSelectTrim(entry)}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.listItemText, { color: isSelected ? colors.primary : colors.foreground }]}>
                          {entry.trim ?? "Standard"}
                        </Text>
                        <Text style={[styles.listItemSub, { color: colors.mutedForeground }]}>
                          {entry.regionalSpec === "GCC" ? "GCC Spec" : "Iraq Spec"} · {entry.engineOilLitres}L oil
                        </Text>
                      </View>
                      {isSelected && <Feather name="check" size={16} color={colors.primary} />}
                    </TouchableOpacity>
                  );
                }
                const str = item as string;
                const isSel = pickerField === "make" ? str === selectedMake : str === selectedModel;
                return (
                  <TouchableOpacity
                    style={[styles.listItem, { borderBottomColor: colors.border, backgroundColor: isSel ? colors.primaryLight : "transparent" }]}
                    onPress={() => pickerField === "make" ? handleSelectMake(str) : handleSelectModel(str)}
                  >
                    <Text style={[styles.listItemText, { color: isSel ? colors.primary : colors.foreground }]}>{str}</Text>
                    {isSel && <Feather name="check" size={16} color={colors.primary} />}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <View style={styles.emptyList}>
                  <Text style={[styles.emptyListText, { color: colors.mutedForeground }]}>No results found</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20, paddingBottom: 16 },
  backBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  loader: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  loaderText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  content: { paddingHorizontal: 20, paddingTop: 8, gap: 16 },
  infoBox: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 12, borderRadius: 10, borderWidth: 1 },
  infoText: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 18 },
  field: { gap: 8 },
  row: { flexDirection: "row", gap: 12 },
  label: { fontSize: 13, fontFamily: "Inter_500Medium" },
  input: { height: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, fontSize: 15, fontFamily: "Inter_400Regular" },
  picker: { height: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  pickerText: { fontSize: 15, fontFamily: "Inter_400Regular", flex: 1 },
  error: { fontSize: 11, fontFamily: "Inter_400Regular" },
  oilHint: { flexDirection: "row", alignItems: "center", gap: 6, padding: 8, borderRadius: 8 },
  oilHintText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, borderWidth: 1.5 },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  saveBtn: { height: 54, borderRadius: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalSheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: "85%", minHeight: "60%" },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#ddd", alignSelf: "center", marginTop: 12, marginBottom: 8 },
  modalHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  searchInput: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", padding: 0 },
  listItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1 },
  listItemText: { fontSize: 15, fontFamily: "Inter_500Medium" },
  listItemSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  emptyList: { padding: 32, alignItems: "center" },
  emptyListText: { fontSize: 14, fontFamily: "Inter_400Regular" },
});
