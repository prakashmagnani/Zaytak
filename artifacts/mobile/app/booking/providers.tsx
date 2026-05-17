import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ProviderCard from "../../components/ProviderCard";
import { useBookingFlow } from "../../context/BookingFlowContext";
import { api } from "../../lib/api";
import { useLanguage } from "../../context/LanguageContext";
import { useColors } from "../../hooks/useColors";
import { useCurrency } from "../../hooks/useCurrency";
import { useRTL } from "../../hooks/useRTL";

export default function ProvidersScreen() {
  const colors = useColors();
  const { formatPrice } = useCurrency();
  const insets = useSafeAreaInsets();
  const { flow, setProvider } = useBookingFlow();
  const { t } = useLanguage();
  const rtl = useRTL();
  const [allProviders, setAllProviders] = useState<any[]>([]);
  const [showOpenOnly, setShowOpenOnly] = useState(false);

  useEffect(() => {
    api.getProviders().then(setAllProviders).catch(() => {});
  }, []);

  const providers = showOpenOnly ? allProviders.filter((p) => p.isOpen) : allProviders;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.primary, flexDirection: rtl.row }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          onPress={() => router.canGoBack() ? router.back() : router.replace("/booking/oil-selection")}
        >
          <Feather name={rtl.backArrow} size={18} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.step, { textAlign: rtl.textAlign }]}>{t("step3of5")}</Text>
          <Text style={[styles.title, { textAlign: rtl.textAlign }]}>{t("nearbyProvidersTitle")}</Text>
        </View>
      </View>

      {flow.oil && (
        <View style={[styles.oilBanner, { backgroundColor: colors.primaryLight, flexDirection: rtl.row }]}>
          <Feather name="droplet" size={14} color={colors.primary} />
          <Text style={[styles.oilBannerText, { color: colors.primary }]}>
            {flow.oil.brand} {flow.oil.grade} • {flow.oil.quantity} • {formatPrice(flow.oil.price)}
          </Text>
        </View>
      )}

      <View style={[styles.filterBar, { borderBottomColor: colors.border, flexDirection: rtl.row }]}>
        <Text style={[styles.count, { color: colors.mutedForeground }]}>
          {providers.length} {providers.length !== 1 ? t("providersFound_many") : t("providersFound_one")}
        </Text>
        <TouchableOpacity
          style={[
            styles.filterBtn,
            { backgroundColor: showOpenOnly ? colors.primary : colors.muted, flexDirection: rtl.row },
          ]}
          onPress={() => setShowOpenOnly(!showOpenOnly)}
        >
          <Feather
            name="clock"
            size={13}
            color={showOpenOnly ? colors.primaryForeground : colors.mutedForeground}
          />
          <Text
            style={[
              styles.filterBtnText,
              { color: showOpenOnly ? colors.primaryForeground : colors.mutedForeground },
            ]}
          >
            {t("openNow")}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={providers}
        contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 30 }}
        renderItem={({ item }) => (
          <ProviderCard
            provider={item}
            oilPrice={flow.oil?.price}
            onPress={() => {
              setProvider(item);
              router.push("/booking/provider-detail");
            }}
          />
        )}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="map-pin" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No open providers nearby. Try removing the filter.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingBottom: 20 },
  backBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  step: { fontSize: 12, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.75)" },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  oilBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  oilBannerText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  filterBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  count: { fontSize: 13, fontFamily: "Inter_400Regular" },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  filterBtnText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  empty: { alignItems: "center", gap: 12, paddingTop: 60 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 32 },
});
