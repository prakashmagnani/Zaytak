import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBookingFlow } from "../../context/BookingFlowContext";
import { getRecommendedOil, OIL_BRANDS } from "../../data/mockData";
import { useColors } from "../../hooks/useColors";

export default function OilSelectionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { flow, setOil } = useBookingFlow();

  const [selectedBrandId, setSelectedBrandId] = useState<string>("");
  const [selectedGradeId, setSelectedGradeId] = useState<string>("");
  const [showRecommendation, setShowRecommendation] = useState(false);

  const selectedBrand = OIL_BRANDS.find((b) => b.id === selectedBrandId);
  const selectedGrade = selectedBrand?.grades.find((g) => g.id === selectedGradeId);

  const handleRecommend = () => {
    if (!flow.vehicle) return;
    const rec = getRecommendedOil(flow.vehicle.brand);
    if (!rec) {
      Alert.alert("No Recommendation", "We don't have a specific recommendation for your vehicle. Please select manually.");
      return;
    }
    setSelectedBrandId(rec.brand.id);
    setSelectedGradeId(rec.grade.id);
    setShowRecommendation(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleContinue = () => {
    if (!selectedBrand || !selectedGrade) return;
    setOil({
      brand: selectedBrand.name,
      grade: selectedGrade.grade,
      quantity: selectedGrade.quantity,
      price: selectedGrade.price,
      type: selectedGrade.type,
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/booking/providers");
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
        <View>
          <Text style={[styles.step, { color: colors.primary }]}>Step 2 of 5</Text>
          <Text style={[styles.title, { color: colors.foreground }]}>Select Oil</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Vehicle chip */}
        {flow.vehicle && (
          <View style={[styles.vehicleChip, { backgroundColor: colors.primaryLight }]}>
            <Feather name="truck" size={14} color={colors.primary} />
            <Text style={[styles.vehicleChipText, { color: colors.primary }]}>
              {flow.vehicle.brand} {flow.vehicle.model} {flow.vehicle.year}
            </Text>
          </View>
        )}

        {/* Recommendation button */}
        <TouchableOpacity
          style={[styles.recBtn, { backgroundColor: colors.accent }]}
          onPress={handleRecommend}
          activeOpacity={0.85}
        >
          <Feather name="zap" size={18} color="#fff" />
          <View style={styles.recBtnText}>
            <Text style={styles.recBtnTitle}>Get Recommended Oil</Text>
            <Text style={styles.recBtnSub}>Based on your {flow.vehicle?.brand}</Text>
          </View>
          <Feather name="chevron-right" size={18} color="#fff" />
        </TouchableOpacity>

        {showRecommendation && selectedBrand && selectedGrade && (
          <View style={[styles.recBanner, { backgroundColor: colors.successLight, borderColor: colors.success }]}>
            <Feather name="check-circle" size={16} color={colors.success} />
            <Text style={[styles.recBannerText, { color: colors.success }]}>
              Recommended: {selectedBrand.name} {selectedGrade.grade}
            </Text>
          </View>
        )}

        <View style={[styles.divider, { backgroundColor: colors.border }]}>
          <Text style={[styles.dividerText, { color: colors.mutedForeground }]}>or select manually</Text>
        </View>

        {/* Brand selection */}
        <Text style={[styles.sectionLabel, { color: colors.foreground }]}>Oil Brand</Text>
        <View style={styles.brandGrid}>
          {OIL_BRANDS.map((brand) => (
            <TouchableOpacity
              key={brand.id}
              style={[
                styles.brandBtn,
                {
                  backgroundColor: selectedBrandId === brand.id ? colors.primary : colors.card,
                  borderColor: selectedBrandId === brand.id ? colors.primary : colors.border,
                },
              ]}
              onPress={() => {
                setSelectedBrandId(brand.id);
                setSelectedGradeId("");
                setShowRecommendation(false);
              }}
            >
              <Feather
                name="droplet"
                size={16}
                color={selectedBrandId === brand.id ? "#fff" : colors.primary}
              />
              <Text
                style={[
                  styles.brandBtnText,
                  { color: selectedBrandId === brand.id ? "#fff" : colors.foreground },
                ]}
              >
                {brand.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Grade selection */}
        {selectedBrand && (
          <>
            <Text style={[styles.sectionLabel, { color: colors.foreground, marginTop: 20 }]}>Oil Grade</Text>
            <View style={styles.grades}>
              {selectedBrand.grades.map((grade) => (
                <TouchableOpacity
                  key={grade.id}
                  style={[
                    styles.gradeCard,
                    {
                      backgroundColor: selectedGradeId === grade.id ? colors.primaryLight : colors.card,
                      borderColor: selectedGradeId === grade.id ? colors.primary : colors.border,
                      borderWidth: selectedGradeId === grade.id ? 2 : 1,
                    },
                  ]}
                  onPress={() => {
                    setSelectedGradeId(grade.id);
                    setShowRecommendation(false);
                  }}
                >
                  <View style={styles.gradeLeft}>
                    <Text style={[styles.gradeText, { color: colors.foreground }]}>{grade.grade}</Text>
                    <Text style={[styles.gradeQty, { color: colors.mutedForeground }]}>
                      {grade.quantity}
                    </Text>
                  </View>
                  <Text style={[styles.gradePrice, { color: colors.primary }]}>
                    SAR {grade.price}
                  </Text>
                  {selectedGradeId === grade.id && (
                    <Feather name="check-circle" size={18} color={colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        {selectedGrade && (
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Oil cost</Text>
            <Text style={[styles.summaryPrice, { color: colors.primary }]}>
              SAR {selectedGrade.price}
            </Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.continueBtn, { backgroundColor: selectedGrade ? colors.primary : colors.muted }]}
          onPress={handleContinue}
          disabled={!selectedGrade}
        >
          <Text style={[styles.continueBtnText, { color: selectedGrade ? colors.primaryForeground : colors.mutedForeground }]}>
            Find Providers
          </Text>
          <Feather name="arrow-right" size={18} color={selectedGrade ? colors.primaryForeground : colors.mutedForeground} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 12, flexDirection: "row", alignItems: "center", gap: 14 },
  backBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  step: { fontSize: 12, fontFamily: "Inter_500Medium" },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  content: { paddingHorizontal: 20, paddingTop: 8 },
  vehicleChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginBottom: 16,
  },
  vehicleChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  recBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  recBtnText: { flex: 1 },
  recBtnTitle: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  recBtnSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)", marginTop: 2 },
  recBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  recBannerText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  divider: {
    height: 1,
    marginVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  dividerText: { fontSize: 12, fontFamily: "Inter_400Regular", backgroundColor: "transparent", paddingHorizontal: 10 },
  sectionLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  brandGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  brandBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  brandBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  grades: { gap: 10 },
  gradeCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  gradeLeft: { flex: 1 },
  gradeText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  gradeQty: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  gradePrice: { fontSize: 16, fontFamily: "Inter_700Bold", marginRight: 10 },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, gap: 10 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  summaryLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  summaryPrice: { fontSize: 18, fontFamily: "Inter_700Bold" },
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
