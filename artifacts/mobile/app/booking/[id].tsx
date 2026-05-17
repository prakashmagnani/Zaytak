import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Alert, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import StatusBadge from "../../components/StatusBadge";
import { useApp } from "../../context/AppContext";
import { useColors } from "../../hooks/useColors";
import { useCurrency } from "../../hooks/useCurrency";

const STEPS: Array<{ status: string; label: string; icon: string }> = [
  { status: "Pending", label: "Booking Submitted", icon: "send" },
  { status: "Accepted", label: "Provider Accepted", icon: "check-circle" },
  { status: "InProgress", label: "Service Started", icon: "activity" },
  { status: "Completed", label: "Service Completed", icon: "check-square" },
];

const ORDER: Record<string, number> = { Pending: 0, Accepted: 1, InProgress: 2, Completed: 3, Rejected: -1 };

export default function BookingDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, setPaymentMethod, approveSubstitute, updateBookingStatus } = useApp();
  const { formatPrice } = useCurrency();
  const [paymentLoading, setPaymentLoading] = useState(false);

  const booking = bookings.find((b) => b.id === id);

  if (!booking) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Feather name="alert-circle" size={40} color={colors.mutedForeground} />
        <Text style={[styles.notFoundText, { color: colors.foreground }]}>Booking not found</Text>
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)")}>
          <Text style={[styles.backLink, { color: colors.primary }]}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentStep = ORDER[booking.status];
  const isRejected = booking.status === "Rejected";

  const handlePayment = (method: "Cash" | "Card") => {
    Alert.alert("Confirm Payment", `Pay ${formatPrice(booking.totalAmount)} by ${method}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Confirm",
        onPress: async () => {
          setPaymentLoading(true);
          await new Promise((r) => setTimeout(r, 600));
          await setPaymentMethod(booking.id, method);
          setPaymentLoading(false);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  };

  const handleApproveSubstitute = () => {
    Alert.alert(
      "Approve Oil Substitution",
      `Approve changing to ${booking.substituteOil?.brand} ${booking.substituteOil?.grade}? New price: ${formatPrice(booking.substituteOil?.price ?? 0)}`,
      [
        { text: "Decline", style: "destructive" },
        {
          text: "Approve",
          onPress: async () => {
            await approveSubstitute(booking.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const prevStatusRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = booking.status;
    if (prev !== undefined && prev !== "Completed" && booking.status === "Completed" && !booking.isRated) {
      setTimeout(() => router.push(`/rating/${booking.id}` as any), 600);
    }
  }, [booking.status, booking.isRated, booking.id]);

  const simulateAccept = async () => {
    await updateBookingStatus(booking.id, "Accepted");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const simulateInProgress = async () => {
    await updateBookingStatus(booking.id, "InProgress");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const simulateComplete = async () => {
    await updateBookingStatus(booking.id, "Completed");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.primary }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)")}
        >
          <Feather name="arrow-left" size={18} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.bookingId}>#{booking.id}</Text>
          <Text style={styles.title} numberOfLines={1}>{booking.provider.name}</Text>
        </View>
        <StatusBadge status={booking.status} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 60 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Oil substitution alert */}
        {booking.substituteOil && !booking.substituteOil.approved && (
          <View style={[styles.alertCard, { backgroundColor: colors.warningLight, borderColor: colors.warning }]}>
            <View style={styles.alertHeader}>
              <Feather name="alert-circle" size={18} color={colors.warning} />
              <Text style={[styles.alertTitle, { color: colors.warning }]}>Oil Substitution Request</Text>
            </View>
            <Text style={[styles.alertText, { color: colors.mutedForeground }]}>
              The provider has run out of your selected oil and is proposing an alternative. Your approval is required before service can proceed.
            </Text>
            <View style={styles.substituteRow}>
              <View style={[styles.substituteCol, { backgroundColor: colors.rejectedLight, borderRadius: 10, padding: 10 }]}>
                <Text style={[styles.subLabel, { color: colors.mutedForeground }]}>Original</Text>
                <Text style={[styles.subValue, { color: colors.foreground }]}>{booking.oilBrand} {booking.oilGrade}</Text>
                <Text style={[styles.subPrice, { color: colors.primary }]}>{formatPrice(booking.oilPrice)}</Text>
              </View>
              <Feather name="arrow-right" size={18} color={colors.warning} />
              <View style={[styles.substituteCol, { backgroundColor: colors.successLight, borderRadius: 10, padding: 10, flex: 1 }]}>
                <Text style={[styles.subLabel, { color: colors.mutedForeground }]}>Proposed</Text>
                <Text style={[styles.subValue, { color: colors.foreground }]}>{booking.substituteOil.brand} {booking.substituteOil.grade}</Text>
                <Text style={[styles.subPrice, { color: colors.primary }]}>{formatPrice(booking.substituteOil.price)}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.approveBtn, { backgroundColor: colors.success }]}
              onPress={handleApproveSubstitute}
            >
              <Feather name="check" size={16} color="#fff" />
              <Text style={styles.approveBtnText}>Approve Substitution</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Blocking payment Modal (FR-PAY-03/04) */}
        <Modal
          visible={booking.status === "InProgress" && !booking.paymentMethod}
          transparent
          animationType="fade"
          onRequestClose={() => {}}
        >
          <View style={styles.paymentOverlay}>
            <View style={[styles.paymentModal, { backgroundColor: colors.card, borderColor: colors.inProgress }]}>
              <View style={[styles.paymentIconWrap, { backgroundColor: colors.inProgressLight }]}>
                <Feather name="credit-card" size={32} color={colors.inProgress} />
              </View>
              <Text style={[styles.paymentTitle, { color: colors.inProgress }]}>
                Select Payment Method
              </Text>
              <Text style={[styles.paymentSub, { color: colors.mutedForeground }]}>
                Service is about to begin. Choose how you will pay before the technician starts.
              </Text>
              <Text style={[styles.paymentAmount, { color: colors.foreground }]}>
                Total: <Text style={{ color: colors.primary, fontFamily: "Inter_700Bold" }}>{formatPrice(booking.totalAmount)}</Text>
              </Text>
              <View style={styles.paymentBtns}>
                <TouchableOpacity
                  style={[styles.payBtn, { backgroundColor: colors.primary }]}
                  onPress={() => handlePayment("Cash")}
                  disabled={paymentLoading}
                >
                  <Feather name="dollar-sign" size={18} color="#fff" />
                  <Text style={styles.payBtnText}>Cash</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.payBtn, { backgroundColor: colors.inProgress }]}
                  onPress={() => handlePayment("Card")}
                  disabled={paymentLoading}
                >
                  <Feather name="credit-card" size={18} color="#fff" />
                  <Text style={styles.payBtnText}>Card</Text>
                </TouchableOpacity>
              </View>
              <Text style={[styles.paymentNote, { color: colors.mutedForeground }]}>
                You must select a payment method to proceed
              </Text>
            </View>
          </View>
        </Modal>

        {/* Status timeline */}
        {!isRejected ? (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Booking Status</Text>
            {STEPS.map((step, i) => {
              const done = i <= currentStep;
              const current = i === currentStep;
              return (
                <View key={step.status} style={styles.timelineItem}>
                  <View style={styles.timelineLeft}>
                    <View
                      style={[
                        styles.timelineDot,
                        { backgroundColor: done ? colors.primary : colors.muted, borderColor: done ? colors.primary : colors.border },
                      ]}
                    >
                      {done && <Feather name={step.icon as any} size={12} color="#fff" />}
                    </View>
                    {i < STEPS.length - 1 && (
                      <View style={[styles.timelineLine, { backgroundColor: i < currentStep ? colors.primary : colors.border }]} />
                    )}
                  </View>
                  <View style={styles.timelineContent}>
                    <Text style={[styles.timelineLabel, { color: done ? colors.foreground : colors.mutedForeground, fontFamily: current ? "Inter_700Bold" : "Inter_500Medium" }]}>
                      {step.label}
                    </Text>
                    {current && (
                      <Text style={[styles.timelineCurrent, { color: colors.primary }]}>Current status</Text>
                    )}
                  </View>
                </View>
              );
            })}
            {booking.status === "Pending" && (
              <TouchableOpacity style={[styles.simulateBtn, { backgroundColor: colors.muted }]} onPress={simulateAccept}>
                <Text style={[styles.simulateBtnText, { color: colors.mutedForeground }]}>Simulate: Provider Accepts</Text>
              </TouchableOpacity>
            )}
            {booking.status === "Accepted" && (
              <TouchableOpacity style={[styles.simulateBtn, { backgroundColor: colors.muted }]} onPress={simulateInProgress}>
                <Text style={[styles.simulateBtnText, { color: colors.mutedForeground }]}>Simulate: Service Started (QR Scanned)</Text>
              </TouchableOpacity>
            )}
            {booking.status === "InProgress" && booking.paymentMethod && (
              <TouchableOpacity style={[styles.simulateBtn, { backgroundColor: colors.muted }]} onPress={simulateComplete}>
                <Text style={[styles.simulateBtnText, { color: colors.mutedForeground }]}>Simulate: Service Completed</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={[styles.rejectedCard, { backgroundColor: colors.rejectedLight, borderColor: colors.destructive }]}>
            <Feather name="x-circle" size={28} color={colors.destructive} />
            <Text style={[styles.rejectedTitle, { color: colors.destructive }]}>Booking Rejected</Text>
            <Text style={[styles.rejectedText, { color: colors.mutedForeground }]}>
              The provider has declined your booking. You can try booking with another provider.
            </Text>
            <TouchableOpacity
              style={[styles.retryBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push("/(tabs)")}
            >
              <Text style={[styles.retryBtnText, { color: "#fff" }]}>Try Another Provider</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* QR Code */}
        {(booking.status === "Pending" || booking.status === "Accepted") && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>QR Code</Text>
            <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
              Show this to the service provider when you arrive
            </Text>
            <View style={[styles.qrBox, { borderColor: colors.primary }]}>
              <View style={styles.qrGrid}>
                {Array.from({ length: 25 }).map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.qrCell,
                      { backgroundColor: (i + Math.floor(i / 5)) % 3 === 0 ? colors.primary : "transparent" },
                    ]}
                  />
                ))}
              </View>
              <Text style={[styles.qrId, { color: colors.primary }]}>{booking.id}</Text>
            </View>
          </View>
        )}

        {/* Booking details */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>Booking Details</Text>
          {[
            { label: "Vehicle", value: `${booking.vehicle.brand} ${booking.vehicle.model} (${booking.vehicle.year})` },
            { label: "Plate", value: booking.vehicle.plateNumber },
            { label: "Oil", value: `${booking.oilBrand} ${booking.oilGrade} • ${booking.oilQuantity}` },
            { label: "Provider", value: booking.provider.name },
            { label: "Appointment", value: booking.slot },
            { label: "Add-ons", value: booking.addons.length > 0 ? booking.addons.map((a) => a.name).join(", ") : "None" },
            { label: "Total", value: formatPrice(booking.totalAmount), highlight: true },
            ...(booking.paymentMethod ? [{ label: "Payment", value: booking.paymentMethod }] : []),
          ].map((item) => (
            <View key={item.label} style={[styles.detailRow, { borderBottomColor: colors.border }]}>
              <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
              <Text
                style={[
                  styles.detailValue,
                  { color: item.highlight ? colors.primary : colors.foreground },
                  item.highlight && { fontFamily: "Inter_700Bold" },
                ]}
                numberOfLines={2}
              >
                {item.value}
              </Text>
            </View>
          ))}
        </View>

        {/* Rate button */}
        {booking.status === "Completed" && !booking.isRated && (
          <TouchableOpacity
            style={[styles.rateBtn, { backgroundColor: colors.accent }]}
            onPress={() => router.push(`/rating/${booking.id}` as any)}
          >
            <Feather name="star" size={18} color="#fff" />
            <Text style={styles.rateBtnText}>Rate Your Experience</Text>
          </TouchableOpacity>
        )}

        {booking.status === "Completed" && booking.isRated && (
          <View style={[styles.ratedBadge, { backgroundColor: colors.successLight }]}>
            <Feather name="star" size={16} color={colors.success} />
            <Text style={[styles.ratedText, { color: colors.success }]}>Thank you for your rating!</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFoundText: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  backLink: { fontSize: 14, fontFamily: "Inter_500Medium" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  bookingId: { fontSize: 11, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.7)" },
  title: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  content: { padding: 20, gap: 14 },
  alertCard: { borderRadius: 16, padding: 16, borderWidth: 1.5, gap: 12 },
  alertHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  alertTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  alertText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  substituteRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  substituteCol: { flex: 1, gap: 4 },
  subLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  subValue: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  subPrice: { fontSize: 15, fontFamily: "Inter_700Bold" },
  approveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },
  approveBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
  paymentOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  paymentModal: {
    width: "100%",
    borderRadius: 20,
    borderWidth: 2,
    padding: 24,
    gap: 14,
    alignItems: "center",
  },
  paymentIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  paymentTitle: { fontSize: 18, fontFamily: "Inter_700Bold", textAlign: "center" },
  paymentSub: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  paymentAmount: { fontSize: 14, fontFamily: "Inter_500Medium" },
  paymentBtns: { flexDirection: "row", gap: 12, width: "100%" },
  payBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
  },
  payBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  paymentNote: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  card: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 12 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cardSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: -6 },
  timelineItem: { flexDirection: "row", gap: 12 },
  timelineLeft: { alignItems: "center", width: 28 },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  timelineLine: { width: 2, flex: 1, minHeight: 20, marginVertical: 2 },
  timelineContent: { flex: 1, paddingTop: 4, paddingBottom: 12 },
  timelineLabel: { fontSize: 14 },
  timelineCurrent: { fontSize: 11, fontFamily: "Inter_500Medium", marginTop: 2 },
  simulateBtn: { padding: 10, borderRadius: 10, alignItems: "center", marginTop: 4 },
  simulateBtnText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  rejectedCard: { borderRadius: 16, padding: 20, borderWidth: 1.5, alignItems: "center", gap: 10 },
  rejectedTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  rejectedText: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },
  retryBtn: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, marginTop: 4 },
  retryBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  qrBox: {
    alignSelf: "center",
    borderWidth: 3,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    gap: 10,
  },
  qrGrid: { width: 100, height: 100, flexDirection: "row", flexWrap: "wrap" },
  qrCell: { width: "20%", height: "20%" },
  qrId: { fontSize: 13, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 16,
  },
  detailLabel: { fontSize: 13, fontFamily: "Inter_400Regular" },
  detailValue: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1, textAlign: "right" },
  rateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 54,
    borderRadius: 14,
  },
  rateBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },
  ratedBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 12,
  },
  ratedText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
