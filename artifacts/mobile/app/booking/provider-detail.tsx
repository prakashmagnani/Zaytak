import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBookingFlow } from "../../context/BookingFlowContext";
import { api } from "../../lib/api";
import { useLanguage } from "../../context/LanguageContext";
import { useColors } from "../../hooks/useColors";
import { useCurrency } from "../../hooks/useCurrency";
import { useRTL } from "../../hooks/useRTL";

export default function ProviderDetailScreen() {
  const colors = useColors();
  const { formatPrice } = useCurrency();
  const insets = useSafeAreaInsets();
  const { flow, toggleAddon, totalAmount } = useBookingFlow();
  const { t } = useLanguage();
  const rtl = useRTL();
  const { provider, oil, addons } = flow;

  const [expanded, setExpanded] = useState(false);
  const [apiAddons, setApiAddons] = useState<Array<{ id: string; name: string; price: number }>>([]);

  useEffect(() => {
    api.getAddons().then((a) => setApiAddons(a.map((x: any) => ({ id: x.id, name: x.name, price: x.price })))).catch(() => {});
  }, []);

  if (!provider || !oil) return null;

  const isAddonSelected = (id: string) => addons.some((a) => a.id === id);

  const openMaps = () => {
    const url = `https://maps.google.com/?q=${provider.lat},${provider.lng}`;
    Linking.openURL(url);
  };

  const handleContinue = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/booking/schedule");
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.primary, flexDirection: rtl.row }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          onPress={() => router.canGoBack() ? router.back() : router.replace("/booking/providers")}
        >
          <Feather name={rtl.backArrow} size={18} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.step, { textAlign: rtl.textAlign }]}>{t("step4of5")}</Text>
          <Text style={[styles.title, { textAlign: rtl.textAlign }]} numberOfLines={1}>{provider.name}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 130 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Provider info */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.providerHeader}>
            <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
              <Feather name="tool" size={24} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.providerName, { color: colors.foreground }]}>{provider.name}</Text>
              <View style={styles.ratingRow}>
                <Feather name="star" size={14} color={colors.accent} />
                <Text style={[styles.rating, { color: colors.foreground }]}>{provider.rating}</Text>
                <Text style={[styles.reviews, { color: colors.mutedForeground }]}>
                  ({provider.reviewCount} reviews)
                </Text>
              </View>
            </View>
            <View style={[styles.openBadge, { backgroundColor: provider.isOpen ? colors.successLight : colors.muted }]}>
              <Text style={[styles.openText, { color: provider.isOpen ? colors.success : colors.mutedForeground }]}>
                {provider.isOpen ? t("openNow") : t("closed")}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.metaGrid}>
            {[
              { icon: "map-pin", text: provider.address },
              { icon: "clock", text: provider.operatingHours },
              { icon: "navigation", text: `${provider.distance} ${t("away")}` },
              { icon: "droplet", text: `${provider.totalLitres} ${t("required")}` },
            ].map((item) => (
              <View key={item.text} style={[styles.metaItem, { flexDirection: rtl.row }]}>
                <Feather name={item.icon as any} size={14} color={colors.primary} />
                <Text style={[styles.metaText, { color: colors.mutedForeground, textAlign: rtl.textAlign }]} numberOfLines={1}>
                  {item.text}
                </Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.mapsBtn, { backgroundColor: colors.primaryLight, flexDirection: rtl.row }]}
            onPress={openMaps}
          >
            <Feather name="map" size={16} color={colors.primary} />
            <Text style={[styles.mapsBtnText, { color: colors.primary }]}>{t("openInMaps")}</Text>
            <Feather name="external-link" size={14} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Service summary */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground, textAlign: rtl.textAlign }]}>{t("serviceDetails")}</Text>
          <View style={[styles.serviceRow, { flexDirection: rtl.row }]}>
            <View style={[styles.serviceIcon, { backgroundColor: colors.primaryLight }]}>
              <Feather name="droplet" size={16} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.serviceName, { color: colors.foreground, textAlign: rtl.textAlign }]}>{t("engineOilChangeService")}</Text>
              <Text style={[styles.serviceDetail, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>
                {oil.brand} {oil.grade} • {oil.quantity}
              </Text>
            </View>
            <Text style={[styles.servicePrice, { color: colors.primary }]}>{formatPrice(oil.price)}</Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={[styles.serviceRow, { flexDirection: rtl.row }]}>
            <View style={[styles.serviceIcon, { backgroundColor: colors.accentLight }]}>
              <Feather name="settings" size={16} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.serviceName, { color: colors.foreground, textAlign: rtl.textAlign }]}>{t("labourCharge")}</Text>
              <Text style={[styles.serviceDetail, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>
                {t("serviceHandling")}
              </Text>
            </View>
            <Text style={[styles.servicePrice, { color: colors.primary }]}>{formatPrice(provider.basePrice)}</Text>
          </View>
        </View>

        {/* Add-ons */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground, textAlign: rtl.textAlign }]}>{t("addOnServices")}</Text>
          <Text style={[styles.cardSub, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>
            {t("addOnOptional")}
          </Text>
          <View style={styles.addons}>
            {apiAddons.map((addon) => {
              const selected = isAddonSelected(addon.id);
              return (
                <TouchableOpacity
                  key={addon.id}
                  style={[
                    styles.addonItem,
                    {
                      backgroundColor: selected ? colors.primaryLight : colors.muted,
                      borderColor: selected ? colors.primary : "transparent",
                    },
                  ]}
                  onPress={() => {
                    toggleAddon(addon);
                    Haptics.selectionAsync();
                  }}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.checkbox,
                      {
                        backgroundColor: selected ? colors.primary : colors.card,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    {selected && <Feather name="check" size={12} color="#fff" />}
                  </View>
                  <Text
                    style={[styles.addonName, { color: colors.foreground, flex: 1 }]}
                  >
                    {addon.name}
                  </Text>
                  <Text style={[styles.addonPrice, { color: colors.primary }]}>+{formatPrice(addon.price)}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Footer total */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <View style={[styles.totalRow, { flexDirection: rtl.row }]}>
          <View>
            <Text style={[styles.totalLabel, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>{t("totalAmountLabel")}</Text>
            <Text style={[styles.totalAmount, { color: colors.primary }]}>{formatPrice(totalAmount)}</Text>
          </View>
          <Text style={[styles.addonCount, { color: colors.mutedForeground }]}>
            {addons.length > 0
              ? `+${addons.length} ${addons.length > 1 ? t("addonsCount_other") : t("addonsCount_one")}`
              : t("baseService")}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.continueBtn, { backgroundColor: colors.primary, flexDirection: rtl.row }]}
          onPress={handleContinue}
        >
          <Text style={[styles.continueBtnText, { color: colors.primaryForeground }]}>
            {t("confirmAndContinue")}
          </Text>
          <Feather name={rtl.forwardArrow} size={18} color={colors.primaryForeground} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingBottom: 20 },
  backBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  step: { fontSize: 12, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.75)" },
  title: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  content: { padding: 20, gap: 14 },
  card: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 12 },
  providerHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
  providerName: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 3 },
  rating: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  reviews: { fontSize: 12, fontFamily: "Inter_400Regular" },
  openBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  openText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  divider: { height: 1 },
  metaGrid: { gap: 8 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  metaText: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  mapsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    justifyContent: "center",
  },
  mapsBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold", flex: 1 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cardSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: -6 },
  serviceRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  serviceIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  serviceName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  serviceDetail: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  servicePrice: { fontSize: 15, fontFamily: "Inter_700Bold" },
  addons: { gap: 10 },
  addonItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  addonName: { fontSize: 14, fontFamily: "Inter_500Medium" },
  addonPrice: { fontSize: 14, fontFamily: "Inter_700Bold" },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, gap: 12 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  totalLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  totalAmount: { fontSize: 22, fontFamily: "Inter_700Bold" },
  addonCount: { fontSize: 12, fontFamily: "Inter_400Regular" },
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
