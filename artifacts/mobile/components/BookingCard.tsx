import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Booking } from "../context/AppContext";
import { useLanguage } from "../context/LanguageContext";
import { useColors } from "../hooks/useColors";
import { useCurrency } from "../hooks/useCurrency";
import { useRTL } from "../hooks/useRTL";

interface Props {
  booking: Booking;
}

export default function BookingCard({ booking }: Props) {
  const colors = useColors();
  const { formatPrice } = useCurrency();
  const { t, language } = useLanguage();
  const rtl = useRTL();

  const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
    Pending:    { label: t("statusPending"),    color: "#D97706", bg: "#FEF3C7", icon: "clock" },
    PENDING:    { label: t("statusPending"),    color: "#D97706", bg: "#FEF3C7", icon: "clock" },
    Accepted:   { label: t("statusAccepted"),   color: "#16A34A", bg: "#DCFCE7", icon: "check-circle" },
    ACCEPTED:   { label: t("statusAccepted"),   color: "#16A34A", bg: "#DCFCE7", icon: "check-circle" },
    Rejected:   { label: t("statusRejected"),   color: "#DC2626", bg: "#FEE2E2", icon: "x-circle" },
    REJECTED:   { label: t("statusRejected"),   color: "#DC2626", bg: "#FEE2E2", icon: "x-circle" },
    InProgress: { label: t("statusInProgress"), color: "#2563EB", bg: "#DBEAFE", icon: "activity" },
    IN_PROGRESS:{ label: t("statusInProgress"), color: "#2563EB", bg: "#DBEAFE", icon: "activity" },
    Completed:  { label: t("statusCompleted"),  color: "#1A6B35", bg: "#E8F5E9", icon: "check-square" },
    COMPLETED:  { label: t("statusCompleted"),  color: "#1A6B35", bg: "#E8F5E9", icon: "check-square" },
  };

  const cfg = STATUS_CONFIG[booking.status] ?? STATUS_CONFIG.Pending;
  const date = new Date(booking.createdAt);
  const dateStr = date.toLocaleDateString(language === "ar" ? "ar-IQ" : "en-US", {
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
      <View style={[styles.topRow, { flexDirection: rtl.row }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.bookingId, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>#{booking.id}</Text>
          <Text style={[styles.providerName, { color: colors.foreground, textAlign: rtl.textAlign }]} numberOfLines={1}>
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
        <View style={[styles.detailItem, { flexDirection: rtl.row }]}>
          <Feather name="truck" size={13} color={colors.mutedForeground} />
          <Text style={[styles.detailText, { color: colors.mutedForeground, textAlign: rtl.textAlign }]} numberOfLines={1}>
            {booking.vehicle.brand} {booking.vehicle.model} • {booking.vehicle.plateNumber}
          </Text>
        </View>
        <View style={[styles.detailItem, { flexDirection: rtl.row }]}>
          <Feather name="droplet" size={13} color={colors.mutedForeground} />
          <Text style={[styles.detailText, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>
            {booking.oilBrand} {booking.oilGrade}
          </Text>
        </View>
        <View style={[styles.detailItem, { flexDirection: rtl.row }]}>
          <Feather name="calendar" size={13} color={colors.mutedForeground} />
          <Text style={[styles.detailText, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>
            {dateStr} • {booking.slot}
          </Text>
        </View>
      </View>

      <View style={[styles.footer, { flexDirection: rtl.row }]}>
        <Text style={[styles.amount, { color: colors.primary }]}>{formatPrice(booking.totalAmount)}</Text>
        <View style={[styles.arrowBtn, { flexDirection: rtl.row }]}>
          <Text style={[styles.viewText, { color: colors.primary }]}>{t("viewDetails")}</Text>
          <Feather name={rtl.chevron} size={16} color={colors.primary} />
        </View>
      </View>

      {booking.status === "Completed" && !booking.isRated && (
        <View style={[styles.ratingPrompt, { backgroundColor: colors.accentLight, flexDirection: rtl.row }]}>
          <Feather name="star" size={13} color={colors.accent} />
          <Text style={[styles.ratingText, { color: colors.warning }]}>{t("tapToRate")}</Text>
        </View>
      )}

      {booking.substituteOil && !booking.substituteOil.approved && (
        <View style={[styles.ratingPrompt, { backgroundColor: colors.warningLight, flexDirection: rtl.row }]}>
          <Feather name="alert-circle" size={13} color={colors.warning} />
          <Text style={[styles.ratingText, { color: colors.warning }]}>{t("oilSubstitutionApproval")}</Text>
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
  topRow: { justifyContent: "space-between", alignItems: "flex-start" },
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
  detailItem: { alignItems: "center", gap: 7 },
  detailText: { fontSize: 13, fontFamily: "Inter_400Regular", flex: 1 },
  footer: { justifyContent: "space-between", alignItems: "center" },
  amount: { fontSize: 18, fontFamily: "Inter_700Bold" },
  arrowBtn: { alignItems: "center", gap: 2 },
  viewText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  ratingPrompt: {
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  ratingText: { fontSize: 12, fontFamily: "Inter_500Medium" },
});
