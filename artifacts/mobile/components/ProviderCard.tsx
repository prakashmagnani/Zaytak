import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Provider } from "../context/BookingFlowContext";
import { useColors } from "../hooks/useColors";
import { useCurrency } from "../hooks/useCurrency";

interface Props {
  provider: Provider;
  oilPrice?: number;
  onPress: () => void;
}

const PROVIDER_COLORS = [
  { bg: "#E8F5EC", fg: "#1A6B35" },
  { bg: "#DBEAFE", fg: "#2563EB" },
  { bg: "#EDE9FE", fg: "#7C3AED" },
  { bg: "#FEF3C7", fg: "#D97706" },
];

export default function ProviderCard({ provider, oilPrice, onPress }: Props) {
  const colors = useColors();
  const { formatPrice } = useCurrency();
  const total = (oilPrice ?? 0) + provider.basePrice;
  const colorIdx = provider.id.charCodeAt(provider.id.length - 1) % PROVIDER_COLORS.length;
  const pColor = PROVIDER_COLORS[colorIdx];

  const stars = Math.round(provider.rating);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.88}
    >
      {/* Top row */}
      <View style={styles.top}>
        <View style={[styles.avatar, { backgroundColor: pColor.bg }]}>
          <Text style={[styles.avatarText, { color: pColor.fg }]}>
            {provider.name.split(" ").slice(0, 2).map((w) => w[0]).join("")}
          </Text>
        </View>
        <View style={styles.nameBlock}>
          <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
            {provider.name}
          </Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Feather key={s} name="star" size={11} color={s <= stars ? colors.accent : colors.border} />
            ))}
            <Text style={[styles.ratingNum, { color: colors.foreground }]}>{provider.rating}</Text>
            <Text style={[styles.reviewCount, { color: colors.mutedForeground }]}>
              ({provider.reviewCount})
            </Text>
          </View>
        </View>
        <View style={[
          styles.statusBadge,
          { backgroundColor: provider.isOpen ? colors.successLight : colors.muted },
        ]}>
          <View style={[styles.statusDot, { backgroundColor: provider.isOpen ? colors.success : colors.mutedForeground }]} />
          <Text style={[styles.statusText, { color: provider.isOpen ? colors.success : colors.mutedForeground }]}>
            {provider.isOpen ? "Open" : "Closed"}
          </Text>
        </View>
      </View>

      {/* Info pills */}
      <View style={styles.pillsRow}>
        <View style={[styles.pill, { backgroundColor: colors.muted }]}>
          <Feather name="map-pin" size={11} color={colors.mutedForeground} />
          <Text style={[styles.pillText, { color: colors.mutedForeground }]}>{provider.distance}</Text>
        </View>
        <View style={[styles.pill, { backgroundColor: colors.muted }]}>
          <Feather name="clock" size={11} color={colors.mutedForeground} />
          <Text style={[styles.pillText, { color: colors.mutedForeground }]} numberOfLines={1}>
            {provider.operatingHours}
          </Text>
        </View>
        <View style={[styles.pill, { backgroundColor: colors.muted }]}>
          <Feather name="droplet" size={11} color={colors.mutedForeground} />
          <Text style={[styles.pillText, { color: colors.mutedForeground }]}>{provider.totalLitres}</Text>
        </View>
      </View>

      {/* Address */}
      <Text style={[styles.address, { color: colors.mutedForeground }]} numberOfLines={1}>
        {provider.address}
      </Text>

      {/* Footer */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <View>
          <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>Estimated total</Text>
          <Text style={[styles.price, { color: colors.primary }]}>{formatPrice(total)}</Text>
        </View>
        <TouchableOpacity
          style={[styles.viewBtn, { backgroundColor: colors.primary }]}
          onPress={onPress}
          activeOpacity={0.85}
        >
          <Text style={[styles.viewBtnText, { color: "#fff" }]}>Select</Text>
          <Feather name="arrow-right" size={14} color="#fff" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
    gap: 12,
  },
  top: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 16, fontFamily: "Inter_700Bold" },
  nameBlock: { flex: 1 },
  name: { fontSize: 15, fontFamily: "Inter_700Bold", marginBottom: 4 },
  starsRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingNum: { fontSize: 12, fontFamily: "Inter_700Bold", marginLeft: 3 },
  reviewCount: { fontSize: 12, fontFamily: "Inter_400Regular" },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontFamily: "Inter_700Bold" },
  pillsRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    flexShrink: 1,
  },
  pillText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  address: { fontSize: 12, fontFamily: "Inter_400Regular" },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingTop: 12,
  },
  priceLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginBottom: 2 },
  price: { fontSize: 20, fontFamily: "Inter_700Bold" },
  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
  },
  viewBtnText: { fontSize: 14, fontFamily: "Inter_700Bold" },
});
