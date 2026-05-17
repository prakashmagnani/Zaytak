import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useFocusEffect } from "expo-router";
import * as Linking from "expo-linking";
import React, { useCallback, useEffect, useState } from "react";
import {
  BackHandler,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Animated,
  Easing,
} from "react-native";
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
  // Snapshot of flow data saved before resetFlow() wipes it
  const [providerName, setProviderName] = useState<string>("");
  const [providerAddress, setProviderAddress] = useState<string>("");
  const [providerLat, setProviderLat] = useState<number>(0);
  const [providerLng, setProviderLng] = useState<number>(0);
  const [appointmentSlot, setAppointmentSlot] = useState<string>("");

  // Animate check circle on success
  const scaleAnim = React.useRef(new Animated.Value(0)).current;
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  // Intercept hardware back / swipe — always go Home
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        router.replace("/(tabs)");
        return true;
      });
      return () => sub.remove();
    }, [])
  );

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

    // Snapshot display data NOW before resetFlow() clears everything
    const snapProviderName = flow.provider.name;
    const snapProviderAddress = flow.provider.address;
    const snapProviderLat = flow.provider.lat;
    const snapProviderLng = flow.provider.lng;
    const snapSlot = flow.slot;

    await new Promise((r) => setTimeout(r, 900));
    const booking = await addBooking({
      vehicleId: flow.vehicle.id,
      providerId: flow.provider.id,
      oilMasterId: flow.oil.id,
      oilBrand: flow.oil.brand,
      oilGrade: flow.oil.grade,
      oilQuantity: flow.oil.quantity,
      oilPrice: flow.oil.price,
      addons: flow.addons,
      slot: flow.slot,
      totalAmount,
    });

    // Save snapshots into state, then reset flow
    setProviderName(snapProviderName);
    setProviderAddress(snapProviderAddress);
    setProviderLat(snapProviderLat);
    setProviderLng(snapProviderLng);
    setAppointmentSlot(snapSlot);
    setBookingId(booking.id);
    setLoading(false);
    resetFlow();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Entrance animation
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
    ]).start();
  };

  const handleGetDirections = () => {
    if (providerLat && providerLng) {
      Linking.openURL(`https://maps.google.com/?q=${providerLat},${providerLng}`);
    } else {
      const query = encodeURIComponent(`${providerName}, ${providerAddress}`);
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
    }
  };

  // ── Loading state ──────────────────────────────────────────────────────────
  if (loading || !bookingId) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContent}>
          <View style={[styles.loadingRing, { borderColor: colors.primary }]}>
            <View style={[styles.loadingInner, { backgroundColor: colors.primaryLight }]}>
              <Feather name="clock" size={34} color={colors.primary} />
            </View>
          </View>
          <Text style={[styles.loadingTitle, { color: colors.foreground }]}>Confirming your booking</Text>
          <Text style={[styles.loadingSub, { color: colors.mutedForeground }]}>Please wait a moment…</Text>
        </View>
      </View>
    );
  }

  // ── Confirmed state ────────────────────────────────────────────────────────
  return (
    <View style={[styles.root, { backgroundColor: "#F5F7FA" }]}>
      {/* Back-to-home header (top-left) */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: "#fff" }]}
          onPress={() => router.replace("/(tabs)")}
        >
          <Feather name="arrow-left" size={18} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Center card */}
      <View style={styles.centerWrapper}>
        <View style={[styles.card, { backgroundColor: "#fff" }]}>
          {/* Check badge */}
          <Animated.View
            style={[
              styles.checkWrapper,
              { transform: [{ scale: scaleAnim }], opacity: fadeAnim },
            ]}
          >
            {/* Sparkle dots */}
            <View style={[styles.sparkle, styles.sparkleTopLeft, { backgroundColor: colors.accent }]} />
            <View style={[styles.sparkle, styles.sparkleTopRight, { backgroundColor: "#F87171" }]} />
            <View style={[styles.sparkle, styles.sparkleBottomLeft, { backgroundColor: "#60A5FA" }]} />
            <View style={[styles.sparkle, styles.sparkleBottomRight, { backgroundColor: colors.accent }]} />

            <View style={[styles.checkCircle, { backgroundColor: colors.primary }]}>
              <Feather name="check" size={42} color="#fff" strokeWidth={3} />
            </View>
          </Animated.View>

          <Animated.View style={{ opacity: fadeAnim, alignItems: "center", gap: 6, width: "100%" }}>
            <Text style={[styles.confirmedTitle, { color: "#1A1A1A" }]}>Booking Confirmed!</Text>
            <Text style={[styles.confirmedSub, { color: "#6B7280" }]}>Your appointment is set!</Text>

            {/* Provider + time card */}
            <View style={[styles.apptRow, { backgroundColor: "#F9FAFB", borderColor: "#E5E7EB" }]}>
              <View style={[styles.apptIconCircle, { backgroundColor: "#1A1A1A" }]}>
                <Feather name="tool" size={18} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.apptName}>{providerName}</Text>
                <Text style={styles.apptTime}>{appointmentSlot}</Text>
              </View>
            </View>

            {/* WhatsApp row */}
            <View style={[styles.waRow, { backgroundColor: "#F0FDF4", borderColor: "#BBF7D0" }]}>
              <View style={[styles.waIcon, { backgroundColor: "#25D366" }]}>
                <Feather name="message-circle" size={16} color="#fff" />
              </View>
              <Text style={[styles.waText, { color: "#15803D" }]}>Confirmation sent via WhatsApp</Text>
            </View>

            {/* Action buttons */}
            <View style={styles.btnRow}>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
                onPress={() => router.replace(`/booking/${bookingId}` as any)}
                activeOpacity={0.85}
              >
                <Text style={styles.primaryBtnText}>View Booking</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.secondaryBtn, { backgroundColor: colors.primary }]}
                onPress={handleGetDirections}
                activeOpacity={0.85}
              >
                <Text style={styles.secondaryBtnText}>Get Directions</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  // Loading
  loadingContent: { flex: 1, alignItems: "center", justifyContent: "center", gap: 18 },
  loadingRing: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, alignItems: "center", justifyContent: "center" },
  loadingInner: { width: 80, height: 80, borderRadius: 40, alignItems: "center", justifyContent: "center" },
  loadingTitle: { fontSize: 19, fontFamily: "Inter_600SemiBold" },
  loadingSub: { fontSize: 14, fontFamily: "Inter_400Regular" },

  // Top bar
  topBar: { paddingHorizontal: 20, paddingBottom: 8 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2,
  },

  // Center layout
  centerWrapper: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24, paddingBottom: 40 },
  card: {
    width: "100%",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    gap: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  },

  // Check animation
  checkWrapper: { position: "relative", width: 96, height: 96, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  checkCircle: { width: 88, height: 88, borderRadius: 44, alignItems: "center", justifyContent: "center" },
  sparkle: { position: "absolute", width: 10, height: 10, borderRadius: 5 },
  sparkleTopLeft: { top: 4, left: 2 },
  sparkleTopRight: { top: 0, right: 6 },
  sparkleBottomLeft: { bottom: 4, left: 6 },
  sparkleBottomRight: { bottom: 0, right: 2 },

  // Text
  confirmedTitle: { fontSize: 26, fontFamily: "Inter_700Bold", textAlign: "center" },
  confirmedSub: { fontSize: 15, fontFamily: "Inter_400Regular", textAlign: "center" },

  // Appointment row
  apptRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
  },
  apptIconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  apptName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#1A1A1A" },
  apptTime: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#6B7280", marginTop: 3 },

  // WhatsApp
  waRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
  },
  waIcon: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  waText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },

  // Buttons
  btnRow: { flexDirection: "row", gap: 10, width: "100%" },
  primaryBtn: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
  secondaryBtn: {
    flex: 1,
    height: 50,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
