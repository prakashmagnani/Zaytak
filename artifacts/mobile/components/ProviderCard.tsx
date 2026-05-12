import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Provider } from "../context/BookingFlowContext";
import { useColors } from "../hooks/useColors";

interface Props {
  provider: Provider;
  oilPrice?: number;
  onPress: () => void;
}

export default function ProviderCard({ provider, oilPrice, onPress }: Props) {
  const colors = useColors();
  const total = (oilPrice ?? 0) + provider.basePrice;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.header}>
        <View style={styles.nameRow}>
          <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
            <Feather name="tool" size={18} color={colors.primary} />
          </View>
          <View style={styles.nameInfo}>
            <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
              {provider.name}
            </Text>
            <View style={styles.ratingRow}>
              <Feather name="star" size={12} color={colors.accent} />
              <Text style={[styles.rating, { color: colors.foreground }]}>{provider.rating}</Text>
              <Text style={[styles.reviews, { color: colors.mutedForeground }]}>
                ({provider.reviewCount})
              </Text>
            </View>
          </View>
        </View>
        {provider.isOpen ? (
          <View style={[styles.badge, { backgroundColor: colors.successLight }]}>
            <View style={[styles.dot, { backgroundColor: colors.success }]} />
            <Text style={[styles.badgeText, { color: colors.success }]}>Open</Text>
          </View>
        ) : (
          <View style={[styles.badge, { backgroundColor: colors.muted }]}>
            <View style={[styles.dot, { backgroundColor: colors.mutedForeground }]} />
            <Text style={[styles.badgeText, { color: colors.mutedForeground }]}>Closed</Text>
          </View>
        )}
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Feather name="map-pin" size={13} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{provider.distance}</Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="clock" size={13} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]} numberOfLines={1}>
            {provider.operatingHours}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="droplet" size={13} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{provider.totalLitres}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View>
          <Text style={[styles.priceLabel, { color: colors.mutedForeground }]}>Total est.</Text>
          <Text style={[styles.price, { color: colors.primary }]}>SAR {total}</Text>
        </View>
        <TouchableOpacity
          style={[styles.viewBtn, { backgroundColor: colors.primary }]}
          onPress={onPress}
        >
          <Text style={[styles.viewBtnText, { color: colors.primaryForeground }]}>View</Text>
          <Feather name="arrow-right" size={14} color={colors.primaryForeground} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  nameInfo: { flex: 1 },
  name: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 3, marginTop: 2 },
  rating: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  reviews: { fontSize: 12, fontFamily: "Inter_400Regular" },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  divider: { height: 1, marginVertical: 12 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  priceLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  price: { fontSize: 18, fontFamily: "Inter_700Bold" },
  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  viewBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
