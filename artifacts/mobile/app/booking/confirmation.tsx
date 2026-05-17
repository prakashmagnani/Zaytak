import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../../context/AppContext";
import { useBookingFlow } from "../../context/BookingFlowContext";
import { useColors } from "../../hooks/useColors";
import { useCurrency } from "../../hooks/useCurrency";

export default function ConfirmationScreen() {
  const colors = useColors();
  const { formatPrice } = useCurrency();
  const insets = useSafeAreaInsets();
  const { flow, totalAmount, resetFlow } = useBookingFlow();
  const { addBooking } = useApp();
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!flow.vehicle || !flow.oil || !flow.provider || !flow.slot) {
      router.replace("/(tabs)");
      return;
    }
    submitBooking();
  }, []);

  const submitBooking = async () => {
    if (!flow.vehicle || !flow.oil || !flow.provider || !flow.slot) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));
    const booking = await addBooking({
      vehicle: flow.vehicle,
      oilBrand: flow.oil.brand,
      oilGrade: flow.oil.grade,
      oilQuantity: flow.oil.quantity,
      oilPrice: flow.oil.price,
      addons: flow.addons,
      provider: {
        id: flow.provider.id,
        name: flow.provider.name,
        address: flow.provider.address,
        rating: flow.provider.rating,
        operatingHours: flow.provider.operatingHours,
        distance: flow.provider.distance,
        lat: flow.provider.lat,
        lng: flow.provider.lng,
      },
      slot: flow.slot,
      status: "Pending",
      qrCode: "ZYT-" + Date.now().toString().slice(-6),
      totalAmount,
    });
    setBookingId(booking.id);
    setLoading(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    resetFlow();
  };

  if (loading || !bookingId) {
    return (
      <View style={[styles.loadingScreen, { backgroundColor: colors.background }]}>
        <View style={[styles.loadingCircle, { backgroundColor: colors.primaryLight }]}>
          <Feather name="loader" size={40} color={colors.primary} />
        </View>
        <Text style={[styles.loadingTitle, { color: colors.foreground }]}>Confirming your booking</Text>
        <Text style={[styles.loadingSub, { color: colors.mutedForeground }]}>Please wait a moment...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Success Hero */}
      <View style={[styles.successHero, { backgroundColor: colors.primary, paddingTop: insets.top + 20 }]}>
        <View style={[styles.successCircle, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
          <Feather name="check" size={52} color="#fff" />
        </View>
        <Text style={styles.successTitle}>Booking Confirmed!</Text>
        <Text style={styles.successSub}>Your request has been sent to the service provider</Text>
        <View style={[styles.idBadge, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
          <Feather name="hash" size={13} color="rgba(255,255,255,0.85)" />
          <Text style={styles.idText}>{bookingId}</Text>
        </View>
      </View>

      {/* WhatsApp confirmation note */}
      <View style={[styles.whatsappCard, { backgroundColor: "#E8F5EB", borderColor: "#25D366" }]}>
        <View style={[styles.whatsappIcon, { backgroundColor: "#25D366" }]}>
          <Feather name="message-circle" size={18} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.whatsappTitle, { color: "#1A6B35" }]}>Confirmation sent via WhatsApp</Text>
          <Text style={[styles.whatsappSub, { color: colors.mutedForeground }]}>
            Booking details and QR code have been sent to your WhatsApp number
          </Text>
        </View>
      </View>

      {/* Provider & Appointment card */}
      <View style={[styles.apptCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.apptLabel, { color: colors.mutedForeground }]}>SERVICE PROVIDER</Text>
        <View style={styles.apptProviderRow}>
          <View style={[styles.apptAvatar, { backgroundColor: colors.primaryLight }]}>
            <Feather name="tool" size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.apptProviderName, { color: colors.foreground }]}>{flow.provider?.name}</Text>
            <View style={styles.ratingRow}>
              <Feather name="star" size={12} color={colors.accent} />
              <Text style={[styles.ratingText, { color: colors.foreground }]}>{flow.provider?.rating}</Text>
              <Text style={[styles.ratingAddr, { color: colors.mutedForeground }]}>• {flow.provider?.address}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.apptDivider, { backgroundColor: colors.border }]} />

        <View style={styles.apptDateRow}>
          <View style={[styles.apptDateIcon, { backgroundColor: colors.primaryLight }]}>
            <Feather name="calendar" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.apptDateLabel, { color: colors.mutedForeground }]}>Appointment</Text>
            <Text style={[styles.apptDateText, { color: colors.foreground }]}>{flow.slot}</Text>
          </View>
        </View>
      </View>

      {/* QR Code */}
      <View style={[styles.qrSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.qrTitle, { color: colors.foreground }]}>Your QR Code</Text>
        <Text style={[styles.qrSub, { color: colors.mutedForeground }]}>
          Show this to the service provider when you arrive
        </Text>
        <View style={[styles.qrBox, { borderColor: colors.border, backgroundColor: colors.background }]}>
          <View style={[styles.qrCorner1, { borderColor: colors.primary }]} />
          <View style={[styles.qrCorner2, { borderColor: colors.primary }]} />
          <View style={[styles.qrCorner3, { borderColor: colors.primary }]} />
          <View style={[styles.qrCorner4, { borderColor: colors.primary }]} />
          <View style={styles.qrInner}>
            <View style={[styles.qrGrid, { borderColor: colors.border }]}>
              {Array.from({ length: 25 }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.qrCell,
                    {
                      backgroundColor: (i + Math.floor(i / 5)) % 3 === 0 ? colors.primary : "transparent",
                    },
                  ]}
                />
              ))}
            </View>
            <Text style={[styles.qrId, { color: colors.primary }]}>{bookingId}</Text>
          </View>
        </View>
        <Text style={[styles.qrNote, { color: colors.mutedForeground }]}>
          Single-use code • Auto-invalidated after scan
        </Text>
      </View>

      {/* Status */}
      <View style={[styles.statusCard, { backgroundColor: colors.warningLight, borderColor: colors.warning }]}>
        <Feather name="clock" size={18} color={colors.warning} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.statusTitle, { color: colors.warning }]}>Awaiting Provider Acceptance</Text>
          <Text style={[styles.statusText, { color: colors.mutedForeground }]}>
            The provider will accept or decline your booking. You'll be notified immediately.
          </Text>
        </View>
      </View>

      {/* Booking Summary */}
      <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.summaryTitle, { color: colors.foreground }]}>Booking Summary</Text>
        {[
          { label: "Vehicle", value: `${flow.vehicle?.brand} ${flow.vehicle?.model} ${flow.vehicle?.year}` },
          { label: "Service", value: "Engine Oil Change" },
          { label: "Oil", value: `${flow.oil?.brand ?? ""} ${flow.oil?.grade ?? ""}` },
          {
            label: "Add-ons",
            value: flow.addons.length > 0 ? flow.addons.map((a) => a.name).join(", ") : "None",
          },
          { label: "Total", value: formatPrice(totalAmount), bold: true },
        ].map((item) => (
          <View key={item.label} style={[styles.summaryRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
            <Text
              style={[
                styles.summaryValue,
                { color: item.bold ? colors.primary : colors.foreground },
                item.bold && { fontFamily: "Inter_700Bold" },
              ]}
              numberOfLines={2}
            >
              {item.value}
            </Text>
          </View>
        ))}
      </View>

      {/* Actions */}
      <View style={{ paddingHorizontal: 20, gap: 12 }}>
        <TouchableOpacity
          style={[styles.trackBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.replace(`/booking/${bookingId}` as any)}
        >
          <Feather name="eye" size={18} color="#fff" />
          <Text style={styles.trackBtnText}>Track Booking</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.homeBtn, { backgroundColor: colors.muted }]}
          onPress={() => router.replace("/(tabs)")}
        >
          <Text style={[styles.homeBtnText, { color: colors.foreground }]}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loadingScreen: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  loadingCircle: { width: 90, height: 90, borderRadius: 45, alignItems: "center", justifyContent: "center" },
  loadingTitle: { fontSize: 19, fontFamily: "Inter_600SemiBold" },
  loadingSub: { fontSize: 14, fontFamily: "Inter_400Regular" },

  successHero: {
    alignItems: "center",
    paddingBottom: 36,
    paddingHorizontal: 24,
    gap: 10,
  },
  successCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  successTitle: { fontSize: 28, fontFamily: "Inter_700Bold", color: "#fff" },
  successSub: { fontSize: 14, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.85)", textAlign: "center" },
  idBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 4,
  },
  idText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff", letterSpacing: 0.5 },

  whatsappCard: {
    marginHorizontal: 20,
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    marginBottom: 4,
  },
  whatsappIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  whatsappTitle: { fontSize: 13, fontFamily: "Inter_700Bold", marginBottom: 3 },
  whatsappSub: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },

  apptCard: {
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  apptLabel: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  apptProviderRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  apptAvatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  apptProviderName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 3, flexWrap: "wrap" },
  ratingText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  ratingAddr: { fontSize: 12, fontFamily: "Inter_400Regular", flex: 1 },
  apptDivider: { height: 1 },
  apptDateRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  apptDateIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  apptDateLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  apptDateText: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginTop: 2 },

  qrSection: {
    marginHorizontal: 20,
    marginTop: 12,
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
  },
  qrTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  qrSub: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  qrBox: {
    width: 200,
    height: 200,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    padding: 16,
  },
  qrCorner1: { position: "absolute", top: -2, left: -2, width: 24, height: 24, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 8 },
  qrCorner2: { position: "absolute", top: -2, right: -2, width: 24, height: 24, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 8 },
  qrCorner3: { position: "absolute", bottom: -2, left: -2, width: 24, height: 24, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 8 },
  qrCorner4: { position: "absolute", bottom: -2, right: -2, width: 24, height: 24, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 8 },
  qrInner: { alignItems: "center", gap: 10 },
  qrGrid: { width: 120, height: 120, flexDirection: "row", flexWrap: "wrap", borderWidth: 1 },
  qrCell: { width: "20%", height: "20%" },
  qrId: { fontSize: 13, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  qrNote: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },

  statusCard: {
    marginHorizontal: 20,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 12,
  },
  statusTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  statusText: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },

  summaryCard: {
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginTop: 12,
    marginBottom: 20,
  },
  summaryTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 16,
  },
  summaryLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  summaryValue: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1, textAlign: "right" },

  trackBtn: {
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  trackBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  homeBtn: {
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  homeBtnText: { fontSize: 15, fontFamily: "Inter_500Medium" },
});
