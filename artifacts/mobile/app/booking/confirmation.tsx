import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../../context/AppContext";
import { useBookingFlow } from "../../context/BookingFlowContext";
import { useColors } from "../../hooks/useColors";

export default function ConfirmationScreen() {
  const colors = useColors();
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
    await new Promise((r) => setTimeout(r, 1000));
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
          <Feather name="loader" size={36} color={colors.primary} />
        </View>
        <Text style={[styles.loadingText, { color: colors.foreground }]}>Submitting your booking...</Text>
        <Text style={[styles.loadingSub, { color: colors.mutedForeground }]}>Please wait a moment</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 40, paddingTop: insets.top + 24 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Success header */}
      <View style={styles.successSection}>
        <View style={[styles.successCircle, { backgroundColor: colors.successLight }]}>
          <Feather name="check-circle" size={52} color={colors.success} />
        </View>
        <Text style={[styles.successTitle, { color: colors.foreground }]}>Booking Confirmed!</Text>
        <Text style={[styles.successSub, { color: colors.mutedForeground }]}>
          Your request has been sent to the service provider
        </Text>
        <View style={[styles.idBadge, { backgroundColor: colors.primaryLight }]}>
          <Text style={[styles.idText, { color: colors.primary }]}>Booking ID: {bookingId}</Text>
        </View>
      </View>

      {/* QR Code Display */}
      <View style={[styles.qrSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.qrTitle, { color: colors.foreground }]}>Your QR Code</Text>
        <Text style={[styles.qrSub, { color: colors.mutedForeground }]}>
          Show this to the service provider when you arrive
        </Text>
        <View style={[styles.qrBox, { borderColor: colors.primary, backgroundColor: colors.background }]}>
          <View style={styles.qrCorner1} />
          <View style={styles.qrCorner2} />
          <View style={styles.qrCorner3} />
          <View style={styles.qrCorner4} />
          <View style={styles.qrInner}>
            <View style={[styles.qrGrid, { borderColor: colors.primary }]}>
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

      {/* Status info */}
      <View style={[styles.statusCard, { backgroundColor: colors.warningLight, borderColor: colors.warning }]}>
        <Feather name="clock" size={18} color={colors.warning} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.statusTitle, { color: colors.warning }]}>Awaiting Acceptance</Text>
          <Text style={[styles.statusText, { color: colors.mutedForeground }]}>
            The provider will accept or decline your booking. You'll be notified immediately.
          </Text>
        </View>
      </View>

      {/* Booking summary */}
      <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.summaryTitle, { color: colors.foreground }]}>Booking Summary</Text>
        {[
          { label: "Service", value: "Engine Oil Change" },
          { label: "Oil", value: `${flow.oil?.brand ?? ""} ${flow.oil?.grade ?? ""}` },
          { label: "Provider", value: flow.provider?.name ?? "" },
          { label: "Appointment", value: flow.slot ?? "" },
          {
            label: "Add-ons",
            value: flow.addons.length > 0 ? flow.addons.map((a) => a.name).join(", ") : "None",
          },
          { label: "Total", value: `SAR ${totalAmount}`, bold: true },
        ].map((item) => (
          <View key={item.label} style={[styles.summaryRow, { borderBottomColor: colors.border }]}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
            <Text
              style={[
                styles.summaryValue,
                { color: colors.foreground },
                item.bold && { color: colors.primary, fontFamily: "Inter_700Bold" },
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
          style={[styles.viewBtn, { backgroundColor: colors.primary }]}
          onPress={() => router.replace(`/booking/${bookingId}` as any)}
        >
          <Feather name="eye" size={18} color="#fff" />
          <Text style={[styles.viewBtnText, { color: "#fff" }]}>Track Booking</Text>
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
  loadingCircle: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  loadingText: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  loadingSub: { fontSize: 14, fontFamily: "Inter_400Regular" },
  successSection: { alignItems: "center", paddingHorizontal: 24, paddingBottom: 24, gap: 10 },
  successCircle: { width: 100, height: 100, borderRadius: 50, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  successTitle: { fontSize: 28, fontFamily: "Inter_700Bold" },
  successSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  idBadge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  idText: { fontSize: 14, fontFamily: "Inter_700Bold" },
  qrSection: {
    marginHorizontal: 20,
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  qrTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  qrSub: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  qrBox: {
    width: 200,
    height: 200,
    borderRadius: 16,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    padding: 16,
  },
  qrCorner1: { position: "absolute", top: -2, left: -2, width: 24, height: 24, borderTopWidth: 4, borderLeftWidth: 4, borderColor: "#1A6B35", borderTopLeftRadius: 8 },
  qrCorner2: { position: "absolute", top: -2, right: -2, width: 24, height: 24, borderTopWidth: 4, borderRightWidth: 4, borderColor: "#1A6B35", borderTopRightRadius: 8 },
  qrCorner3: { position: "absolute", bottom: -2, left: -2, width: 24, height: 24, borderBottomWidth: 4, borderLeftWidth: 4, borderColor: "#1A6B35", borderBottomLeftRadius: 8 },
  qrCorner4: { position: "absolute", bottom: -2, right: -2, width: 24, height: 24, borderBottomWidth: 4, borderRightWidth: 4, borderColor: "#1A6B35", borderBottomRightRadius: 8 },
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
    marginBottom: 16,
  },
  statusTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  statusText: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  summaryCard: {
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 20,
    gap: 0,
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
  viewBtn: {
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  viewBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  homeBtn: {
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  homeBtnText: { fontSize: 15, fontFamily: "Inter_500Medium" },
});
