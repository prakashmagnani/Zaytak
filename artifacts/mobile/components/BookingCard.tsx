import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Booking } from "../context/AppContext";
import { useColors } from "../hooks/useColors";
import { useCurrency } from "../hooks/useCurrency";

interface Props {
  booking: Booking;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  Pending:    { label: "Pending",     color: "#D97706", bg: "#FEF3C7", icon: "clock" },
  PENDING:    { label: "Pending",     color: "#D97706", bg: "#FEF3C7", icon: "clock" },
  Accepted:   { label: "Accepted",    color: "#16A34A", bg: "#DCFCE7", icon: "check-circle" },
  ACCEPTED:   { label: "Accepted",    color: "#16A34A", bg: "#DCFCE7", icon: "check-circle" },
  Rejected:   { label: "Rejected",    color: "#DC2626", bg: "#FEE2E2", icon: "x-circle" },
  REJECTED:   { label: "Rejected",    color: "#DC2626", bg: "#FEE2E2", icon: "x-circle" },
  InProgress: { label: "In Progress", color: "#2563EB", bg: "#DBEAFE", icon: "activity" },
  IN_PROGRESS:{ label: "In Progress", color: "#2563EB", bg: "#DBEAFE", icon: "activity" },
  Completed:  { label: "Completed",   color: "#1A6B35", bg: "#E8F5E9", icon: "check-square" },
  COMPLETED:  { label: "Completed",   color: "#1A6B35", bg: "#E8F5E9", icon: "check-square" },
};

export default function BookingCard({ booking }: Props) {
  const colors = useColors();
  const { formatPrice } = useCurrency();
  const cfg = STATUS_CONFIG[booking.status];
  const date = new Date(booking.createdAt);
  const dateStr = date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/booking/${booking.id}` as any)}
      activeOpacity={0.85}
    >
      <View style={styles.topRow}>
        <View>
          <Text style={[styles.bookingId, { color: colors.mutedForeground }]}>#{booking.id}</Text>
          <Text style={[styles.providerName, { color: colors.foreground }]} numberOfLines={1}>
            {booking.provider.name}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
          <Feather name={cfg.icon as any} size={12} color={cfg.color} />
          <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.details}>
        <View style={styles.detailItem}>
          <Feather name="truck" size={13} color={colors.mutedForeground} />
          <Text style={[styles.detailText, { color: colors.mutedForeground }]} numberOfLines={1}>
            {booking.vehicle.brand} {booking.vehicle.model} • {booking.vehicle.plateNumber}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Feather name="droplet" size={13} color={colors.mutedForeground} />
          <Text style={[styles.detailText, { color: colors.mutedForeground }]}>
            {booking.oilBrand} {booking.oilGrade}
          </Text>
        </View>
        <View style={styles.detailItem}>
          <Feather name="calendar" size={13} color={colors.mutedForeground} />
          <Text style={[styles.detailText, { color: colors.mutedForeground }]}>
            {dateStr} • {booking.slot}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.amount, { color: colors.primary }]}>{formatPrice(booking.totalAmount)}</Text>
        <View style={styles.arrowBtn}>
          <Text style={[styles.viewText, { color: colors.primary }]}>View details</Text>
          <Feather name="chevron-right" size={16} color={colors.primary} />
        </View>
      </View>

      {booking.status === "Completed" && !booking.isRated && (
        <View style={[styles.ratingPrompt, { backgroundColor: colors.accentLight }]}>
          <Feather name="star" size={13} color={colors.accent} />
          <Text style={[styles.ratingText, { color: colors.warning }]}>Tap to rate your experience</Text>
        </View>
      )}

      {booking.substituteOil && !booking.substituteOil.approved && (
        <View style={[styles.ratingPrompt, { backgroundColor: colors.warningLight }]}>
          <Feather name="alert-circle" size={13} color={colors.warning} />
          <Text style={[styles.ratingText, { color: colors.warning }]}>
            Oil substitution requires your approval
          </Text>
        </View>
      )}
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
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  bookingId: { fontSize: 11, fontFamily: "Inter_500Medium", marginBottom: 2 },
  providerName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  divider: { height: 1, marginVertical: 12 },
  details: { gap: 6, marginBottom: 12 },
  detailItem: { flexDirection: "row", alignItems: "center", gap: 7 },
  detailText: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  amount: { fontSize: 18, fontFamily: "Inter_700Bold" },
  arrowBtn: { flexDirection: "row", alignItems: "center", gap: 2 },
  viewText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  ratingPrompt: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  ratingText: { fontSize: 12, fontFamily: "Inter_500Medium" },
});
