import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBookingFlow } from "../../context/BookingFlowContext";
import { api } from "../../lib/api";
import { useLanguage } from "../../context/LanguageContext";
import { useColors } from "../../hooks/useColors";
import { useCurrency } from "../../hooks/useCurrency";
import { useRTL } from "../../hooks/useRTL";

const GRADE_TYPES = ["All", "Synthetic", "Semi-Synthetic", "Mineral"];

interface ApiOilGrade {
  id: string;
  grade: string;
  type: string;
  quantity: string;
  price: number;
  isPrimary?: boolean;
}

interface ApiOilBrand {
  id: string;
  name: string;
  grades: ApiOilGrade[];
}

function normalizeType(raw: string): string {
  const map: Record<string, string> = {
    SYNTHETIC: "Synthetic",
    SEMI_SYNTHETIC: "Semi-Synthetic",
    MINERAL: "Mineral",
  };
  return map[raw] ?? raw;
}

interface FlatOil {
  brandId: string;
  brandName: string;
  grade: ApiOilGrade & { type: string };
}

export default function OilSelectionScreen() {
  const colors = useColors();
  const { formatPrice } = useCurrency();
  const insets = useSafeAreaInsets();
  const { flow, setOil } = useBookingFlow();
  const { t } = useLanguage();
  const rtl = useRTL();

  const [apiOilBrands, setApiOilBrands] = useState<ApiOilBrand[]>([]);
  const [recommendedBrands, setRecommendedBrands] = useState<ApiOilBrand[]>([]);
  const [selectedBrandFilter, setSelectedBrandFilter] = useState("All");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState("All");
  const [selectedOil, setSelectedOil] = useState<FlatOil | null>(null);
  const [showRecModal, setShowRecModal] = useState(false);
  const [recModalOil, setRecModalOil] = useState<FlatOil | null>(null);
  const [recAlternatives, setRecAlternatives] = useState<FlatOil[]>([]);

  const normalizeBrands = React.useCallback((brands: ApiOilBrand[]) =>
    brands.map((b: ApiOilBrand) => ({
      ...b,
      grades: b.grades.map((g: ApiOilGrade) => ({ ...g, type: normalizeType(g.type) })),
    })), []);

  useEffect(() => {
    api.getOils().then((brands) => {
      setApiOilBrands(normalizeBrands(brands));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const masterId = (flow.vehicle as any)?.vehicleMasterId;
    if (!masterId) return;
    api.getVehicleMasterOils(masterId).then((brands) => {
      setRecommendedBrands(normalizeBrands(brands));
    }).catch(() => {});
  }, [flow.vehicle]);

  const brandFilters = ["All", ...apiOilBrands.map((b) => b.name)];

  const flatOils: FlatOil[] = useMemo(() => {
    const all: FlatOil[] = [];
    for (const brand of apiOilBrands) {
      for (const grade of brand.grades) {
        all.push({ brandId: brand.id, brandName: brand.name, grade });
      }
    }
    return all;
  }, [apiOilBrands]);

  const filteredOils = useMemo(() => {
    return flatOils.filter((o) => {
      const brandMatch = selectedBrandFilter === "All" || o.brandName === selectedBrandFilter;
      const typeMatch = selectedTypeFilter === "All" || o.grade.type === selectedTypeFilter;
      return brandMatch && typeMatch;
    });
  }, [flatOils, selectedBrandFilter, selectedTypeFilter]);

  const handleOpenRecommendation = useCallback(() => {
    if (!flow.vehicle) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Use vehicle-specific recommendations if available, otherwise fall back to all oils
    const sourceOils = recommendedBrands.length > 0
      ? recommendedBrands.flatMap((b) => b.grades.map((g) => ({ brandId: b.id, brandName: b.name, grade: g })))
      : flatOils;

    const bestOil: FlatOil | null =
      sourceOils.find((o) => o.grade.isPrimary && o.brandName === "Shell") ??
      sourceOils.find((o) => o.grade.isPrimary) ??
      sourceOils.find((o) => o.grade.type === "Synthetic" && o.brandName === "Shell") ??
      sourceOils.find((o) => o.grade.type === "Synthetic") ??
      sourceOils[0] ?? null;

    const alts = sourceOils
      .filter((o) => o.grade.id !== bestOil?.grade.id)
      .slice(0, 3);

    setRecModalOil(bestOil);
    setRecAlternatives(alts);
    setShowRecModal(true);
  }, [flatOils, recommendedBrands, flow.vehicle]);

  const handleUseRecommended = (oil: FlatOil) => {
    setSelectedOil(oil);
    setShowRecModal(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleContinue = () => {
    if (!selectedOil) return;
    setOil({
      id: selectedOil.grade.id,
      brand: selectedOil.brandName,
      grade: selectedOil.grade.grade,
      quantity: selectedOil.grade.quantity,
      price: selectedOil.grade.price,
      type: selectedOil.grade.type,
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/booking/providers");
  };

  const typeColor = (type: string) => {
    if (type === "Synthetic") return { bg: colors.primaryLight, fg: colors.primary };
    if (type === "Semi-Synthetic") return { bg: colors.accentLight, fg: colors.accent };
    return { bg: colors.muted, fg: colors.mutedForeground };
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.primary, flexDirection: rtl.row }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          onPress={() => router.canGoBack() ? router.back() : router.replace("/booking/select-vehicle")}
        >
          <Feather name={rtl.backArrow} size={18} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.step, { textAlign: rtl.textAlign }]}>{t("step2of5")}</Text>
          <Text style={[styles.title, { textAlign: rtl.textAlign }]}>{t("chooseOil")}</Text>
        </View>
      </View>

      {/* Vehicle info bar */}
      {flow.vehicle && (
        <View style={[styles.vehicleBar, { backgroundColor: colors.primaryDark }]}>
          <Feather name="truck" size={14} color="rgba(255,255,255,0.8)" />
          <Text style={styles.vehicleBarText}>
            {flow.vehicle.brand} {flow.vehicle.model} {flow.vehicle.year}
            {" · "}{flow.vehicle.fuelType}
          </Text>
        </View>
      )}

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 130 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Recommendation banner */}
        <TouchableOpacity
          style={[styles.recBanner, { backgroundColor: colors.accent, flexDirection: rtl.row }]}
          onPress={handleOpenRecommendation}
          activeOpacity={0.88}
        >
          <View style={[styles.recBannerLeft, { flexDirection: rtl.row }]}>
            <View style={styles.recShield}>
              <Feather name="shield" size={22} color="#fff" />
              <Feather name="check" size={11} color="#fff" style={styles.shieldCheck} />
            </View>
            <View>
              <Text style={[styles.recBannerTitle, { textAlign: rtl.textAlign }]}>{t("notSureOil")}</Text>
              <Text style={[styles.recBannerSub, { textAlign: rtl.textAlign }]}>
                {t("aiMatchedRec")} {flow.vehicle?.brand ?? ""}
              </Text>
            </View>
          </View>
          <View style={[styles.recBannerBtn, { backgroundColor: "rgba(255,255,255,0.25)" }]}>
            <Text style={styles.recBannerBtnText}>{t("recommend")}</Text>
          </View>
        </TouchableOpacity>

        {selectedOil && (
          <View style={[styles.selectedBanner, { backgroundColor: colors.successLight, borderColor: colors.success, flexDirection: rtl.row }]}>
            <Feather name="check-circle" size={16} color={colors.success} />
            <Text style={[styles.selectedBannerText, { color: colors.success }]}>
              {t("selected")}: {selectedOil.brandName} {selectedOil.grade.grade} — {formatPrice(selectedOil.grade.price)}
            </Text>
          </View>
        )}

        {/* Divider */}
        <View style={styles.orRow}>
          <View style={[styles.orLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.orText, { color: colors.mutedForeground }]}>{t("selectOilManually")}</Text>
          <View style={[styles.orLine, { backgroundColor: colors.border }]} />
        </View>

        {/* Brand filter chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {brandFilters.map((b) => {
            const active = selectedBrandFilter === b;
            return (
              <TouchableOpacity
                key={b}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setSelectedBrandFilter(b)}
              >
                <Text style={[styles.chipText, { color: active ? "#fff" : colors.foreground }]}>{b}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Type filter chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {GRADE_TYPES.map((t) => {
            const active = selectedTypeFilter === t;
            const tc = typeColor(t);
            return (
              <TouchableOpacity
                key={t}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? tc.fg : colors.card,
                    borderColor: active ? tc.fg : colors.border,
                  },
                ]}
                onPress={() => setSelectedTypeFilter(t)}
              >
                <Text style={[styles.chipText, { color: active ? "#fff" : colors.mutedForeground }]}>{t}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <Text style={[styles.resultCount, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>
          {filteredOils.length} {t("oilsAvailable")}
        </Text>

        {/* Oil list */}
        <View style={styles.oilList}>
          {filteredOils.map((oil) => {
            const selected = selectedOil?.grade.id === oil.grade.id;
            const tc = typeColor(oil.grade.type);
            return (
              <TouchableOpacity
                key={oil.grade.id}
                style={[
                  styles.oilCard,
                  {
                    backgroundColor: selected ? colors.primaryLight : colors.card,
                    borderColor: selected ? colors.primary : colors.border,
                    borderWidth: selected ? 2 : 1,
                  },
                ]}
                onPress={() => {
                  setSelectedOil(oil);
                  Haptics.selectionAsync();
                }}
                activeOpacity={0.85}
              >
                <View style={[styles.oilLogo, { backgroundColor: selected ? colors.primary : colors.muted }]}>
                  <Text style={[styles.oilLogoText, { color: selected ? "#fff" : colors.mutedForeground }]}>
                    {oil.brandName.slice(0, 2).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.oilInfo}>
                  <View style={styles.oilNameRow}>
                    <Text style={[styles.oilBrand, { color: colors.foreground }]}>{oil.brandName}</Text>
                    <View style={[styles.typeTag, { backgroundColor: tc.bg }]}>
                      <Text style={[styles.typeTagText, { color: tc.fg }]}>{oil.grade.type}</Text>
                    </View>
                  </View>
                  <Text style={[styles.oilGrade, { color: colors.mutedForeground }]}>
                    {oil.grade.grade} • {oil.grade.quantity}
                  </Text>
                  <View style={styles.oilStars}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Feather key={s} name="star" size={10} color={s <= 4 ? colors.accent : colors.border} />
                    ))}
                  </View>
                </View>
                <View style={styles.oilRight}>
                  <Text style={[styles.oilPrice, { color: colors.primary }]}>{formatPrice(oil.grade.price)}</Text>
                  <Text style={[styles.oilQty, { color: colors.mutedForeground }]}>{oil.grade.quantity}</Text>
                  {selected && (
                    <View style={[styles.selectedDot, { backgroundColor: colors.primary }]}>
                      <Feather name="check" size={12} color="#fff" />
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        {selectedOil && (
          <View style={[styles.footerSummary, { flexDirection: rtl.row }]}>
            <Text style={[styles.footerLabel, { color: colors.mutedForeground }]}>{t("oilCost")}</Text>
            <Text style={[styles.footerPrice, { color: colors.primary }]}>{formatPrice(selectedOil.grade.price)}</Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.continueBtn, { backgroundColor: selectedOil ? colors.primary : colors.muted, flexDirection: rtl.row }]}
          onPress={handleContinue}
          disabled={!selectedOil}
        >
          <Text style={[styles.continueBtnText, { color: selectedOil ? "#fff" : colors.mutedForeground }]}>
            {t("findProviders")}
          </Text>
          <Feather name={rtl.forwardArrow} size={18} color={selectedOil ? "#fff" : colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      {/* Recommendation Modal */}
      <Modal visible={showRecModal} animationType="slide" transparent presentationStyle="overFullScreen">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: colors.background }]}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <View style={[styles.modalShield, { backgroundColor: colors.primaryLight }]}>
                <Feather name="shield" size={28} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.modalTitle, { color: colors.foreground, textAlign: rtl.textAlign }]}>{t("bestMatch")}</Text>
                <Text style={[styles.modalSub, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>
                  {flow.vehicle?.brand} {flow.vehicle?.model}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowRecModal(false)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScroll}>
              {/* Best match card */}
              {recModalOil && (
                <View style={[styles.bestMatchCard, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}>
                  <View style={styles.bestMatchBadge}>
                    <Feather name="award" size={11} color="#fff" />
                    <Text style={styles.bestMatchBadgeText}>BEST MATCH</Text>
                  </View>
                  <View style={styles.bestMatchContent}>
                    <View style={[styles.recOilLogo, { backgroundColor: colors.primary }]}>
                      <Text style={styles.recOilLogoText}>
                        {recModalOil.brandName.slice(0, 2).toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.bestMatchInfo}>
                      <Text style={[styles.bestMatchBrand, { color: colors.foreground }]}>{recModalOil.brandName}</Text>
                      <Text style={[styles.bestMatchGrade, { color: colors.primary }]}>{recModalOil.grade.grade}</Text>
                      <Text style={[styles.bestMatchType, { color: colors.mutedForeground }]}>
                        {recModalOil.grade.type} • {recModalOil.grade.quantity}
                      </Text>
                      <View style={styles.bestMatchFeatures}>
                        {([t("engineProtection"), t("lowViscosity"), t("fuelEfficient")] as string[]).map((f) => (
                          <View key={f} style={[styles.featureRow, { flexDirection: rtl.row }]}>
                            <Feather name="check" size={11} color={colors.success} />
                            <Text style={[styles.featureText, { color: colors.mutedForeground }]}>{f}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                    <View style={styles.bestMatchPrice}>
                      <Text style={[styles.bestMatchPriceText, { color: colors.primary }]}>{formatPrice(recModalOil.grade.price)}</Text>
                      <Text style={[styles.bestMatchQty, { color: colors.mutedForeground }]}>{recModalOil.grade.quantity}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={[styles.useThisBtn, { backgroundColor: colors.primary }]}
                    onPress={() => handleUseRecommended(recModalOil)}
                  >
                    <Feather name="check-circle" size={16} color="#fff" />
                    <Text style={styles.useThisBtnText}>{t("useThisOil")}</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Other options */}
              <Text style={[styles.altTitle, { color: colors.foreground, textAlign: rtl.textAlign }]}>{t("otherSuitable")}</Text>
              {recAlternatives.map((alt) => {
                const tc = typeColor(alt.grade.type);
                return (
                  <TouchableOpacity
                    key={alt.grade.id}
                    style={[styles.altCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => handleUseRecommended(alt)}
                  >
                    <View style={[styles.altLogo, { backgroundColor: colors.muted }]}>
                      <Text style={[styles.altLogoText, { color: colors.mutedForeground }]}>
                        {alt.brandName.slice(0, 2).toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.altBrand, { color: colors.foreground }]}>{alt.brandName} {alt.grade.grade}</Text>
                      <Text style={[styles.altType, { color: colors.mutedForeground }]}>{alt.grade.type} • {alt.grade.quantity}</Text>
                    </View>
                    <View style={[styles.typeTag, { backgroundColor: tc.bg }]}>
                      <Text style={[styles.typeTagText, { color: tc.fg }]}>{alt.grade.type}</Text>
                    </View>
                    <Text style={[styles.altPrice, { color: colors.primary }]}>{formatPrice(alt.grade.price)}</Text>
                  </TouchableOpacity>
                );
              })}

              {/* Why recommended */}
              <View style={[styles.whyCard, { backgroundColor: colors.accentLight, borderColor: colors.accent, flexDirection: rtl.row }]}>
                <Feather name="info" size={16} color={colors.accent} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.whyTitle, { color: colors.accent, textAlign: rtl.textAlign }]}>{t("whyRecommendedTitle")}</Text>
                  <Text style={[styles.whyText, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>
                    {t("whyRecommendedText")}
                  </Text>
                </View>
              </View>
            </ScrollView>

            <View style={[styles.modalFooter, { borderTopColor: colors.border, paddingBottom: insets.bottom + 12 }]}>
              <TouchableOpacity
                style={[styles.chooseManuBtn, { borderColor: colors.border }]}
                onPress={() => setShowRecModal(false)}
              >
                <Text style={[styles.chooseManuText, { color: colors.foreground }]}>{t("chooseManually")}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingBottom: 20 },
  backBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  step: { fontSize: 12, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.75)" },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  vehicleBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  vehicleBarText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.9)" },
  content: { paddingHorizontal: 20, paddingTop: 16, gap: 0 },
  recBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  recBannerLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  recShield: { position: "relative", width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  shieldCheck: { position: "absolute", bottom: -2, right: -2 },
  recBannerTitle: { fontSize: 14, fontFamily: "Inter_700Bold", color: "#fff" },
  recBannerSub: { fontSize: 11, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.85)", marginTop: 2, flexShrink: 1 },
  recBannerBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  recBannerBtnText: { fontSize: 12, fontFamily: "Inter_700Bold", color: "#fff" },
  selectedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
  },
  selectedBannerText: { fontSize: 13, fontFamily: "Inter_600SemiBold", flex: 1 },
  orRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
  orLine: { flex: 1, height: 1 },
  orText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  filterScroll: { marginBottom: 10 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    marginRight: 8,
  },
  chipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  resultCount: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 12, marginTop: 4 },
  oilList: { gap: 10 },
  oilCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 14,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  oilLogo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  oilLogoText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  oilInfo: { flex: 1, gap: 3 },
  oilNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  oilBrand: { fontSize: 14, fontFamily: "Inter_700Bold" },
  typeTag: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 },
  typeTagText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  oilGrade: { fontSize: 12, fontFamily: "Inter_400Regular" },
  oilStars: { flexDirection: "row", gap: 2, marginTop: 2 },
  oilRight: { alignItems: "flex-end", gap: 2 },
  oilPrice: { fontSize: 16, fontFamily: "Inter_700Bold" },
  oilQty: { fontSize: 11, fontFamily: "Inter_400Regular" },
  selectedDot: { width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center", marginTop: 4 },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, gap: 10 },
  footerSummary: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  footerLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  footerPrice: { fontSize: 20, fontFamily: "Inter_700Bold" },
  continueBtn: {
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  continueBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E2E8F0",
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 16,
  },
  modalHeader: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, marginBottom: 16 },
  modalShield: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  modalTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  modalSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  modalScroll: { paddingHorizontal: 20 },
  bestMatchCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    marginBottom: 20,
    gap: 12,
    position: "relative",
  },
  bestMatchBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#1A6B35",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  bestMatchBadgeText: { fontSize: 11, fontFamily: "Inter_700Bold", color: "#fff", letterSpacing: 0.5 },
  bestMatchContent: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  recOilLogo: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  recOilLogoText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  bestMatchInfo: { flex: 1, gap: 3 },
  bestMatchBrand: { fontSize: 15, fontFamily: "Inter_700Bold" },
  bestMatchGrade: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  bestMatchType: { fontSize: 12, fontFamily: "Inter_400Regular" },
  bestMatchFeatures: { gap: 4, marginTop: 6 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  featureText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  bestMatchPrice: { alignItems: "flex-end" },
  bestMatchPriceText: { fontSize: 17, fontFamily: "Inter_700Bold" },
  bestMatchQty: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  useThisBtn: {
    height: 48,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  useThisBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  altTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  altCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  altLogo: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  altLogoText: { fontSize: 13, fontFamily: "Inter_700Bold" },
  altBrand: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  altType: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  altPrice: { fontSize: 14, fontFamily: "Inter_700Bold" },
  whyCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    marginBottom: 20,
    marginTop: 4,
  },
  whyTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  whyText: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  modalFooter: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  chooseManuBtn: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  chooseManuText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
