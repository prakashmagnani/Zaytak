import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import * as Linking from "expo-linking";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../../context/AppContext";
import { useBookingFlow } from "../../context/BookingFlowContext";
import { useLanguage } from "../../context/LanguageContext";
import { useColors } from "../../hooks/useColors";
import { useRTL } from "../../hooks/useRTL";

export default function ConfirmationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { flow, totalAmount, resetFlow } = useBookingFlow();
  const { addBooking } = useApp();
  const { t } = useLanguage();
  const rtl = useRTL();

  const [bookingId, setBookingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Snapshot display data before flow is reset
  const [providerName, setProviderName] = useState("");
  const [providerAddress, setProviderAddress] = useState("");
  const [providerLat, setProviderLat] = useState(0);
  const [providerLng, setProviderLng] = useState(0);
  const [appointmentSlot, setAppointmentSlot] = useState("");

  const submitted = useRef(false);

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Watch flow — submit as soon as all required fields are present.
  // This handles the Expo web timing gap where setSlot() hasn't propagated
  // yet when the screen first mounts.
  useEffect(() => {
    if (submitted.current) return;
    if (!flow.vehicle || !flow.oil || !flow.provider || !flow.slot) return;

    submitted.current = true;
    submitBooking();
  }, [flow.vehicle, flow.oil, flow.provider, flow.slot]);

  const submitBooking = async () => {
    if (!flow.vehicle || !flow.oil || !flow.provider || !flow.slot) return;

    // Snapshot everything before resetFlow() wipes the context
    const snapName = flow.provider.name;
    const snapAddress = flow.provider.address;
    const snapLat = flow.provider.lat;
    const snapLng = flow.provider.lng;
    const snapSlot = flow.slot;
    const snapVehicleId = flow.vehicle.id;
    const snapProviderId = flow.provider.id;
    const snapOil = { ...flow.oil };
    const snapAddons = [...flow.addons];
    const snapTotal = totalAmount;

    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));

    const booking = await addBooking({
      vehicleId: snapVehicleId,
      providerId: snapProviderId,
      oilMasterId: snapOil.id,
      oilBrand: snapOil.brand,
      oilGrade: snapOil.grade,
      oilQuantity: snapOil.quantity,
      oilPrice: snapOil.price,
      addons: snapAddons,
      slot: snapSlot,
      totalAmount: snapTotal,
    });

    setProviderName(snapName);
    setProviderAddress(snapAddress);
    setProviderLat(snapLat);
    setProviderLng(snapLng);
    setAppointmentSlot(snapSlot);
    setBookingId(booking.id);
    setLoading(false);

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 55,
        friction: 7,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
    ]).start();
  };

  const handleGetDirections = () => {
    if (providerLat && providerLng) {
      Linking.openURL(`https://maps.google.com/?q=${providerLat},${providerLng}`);
    } else {
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(providerAddress)}`
      );
    }
  };

  // ── Loading / submitting ───────────────────────────────────────────────────
  if (loading || !bookingId) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <View style={styles.loadingWrap}>
          <View style={[styles.loadingRing, { borderColor: colors.primary }]}>
            <View style={[styles.loadingInner, { backgroundColor: colors.primaryLight }]}>
              <Feather name="clock" size={32} color={colors.primary} />
            </View>
          </View>
          <Text style={[styles.loadingTitle, { color: colors.foreground }]}>
            {t("confirmingBooking")}
          </Text>
          <Text style={[styles.loadingSub, { color: colors.mutedForeground }]}>
            {t("pleaseWait")}
          </Text>
        </View>
      </View>
    );
  }

  // ── Confirmed ──────────────────────────────────────────────────────────────
  return (
    <View style={[styles.root, { backgroundColor: "#F0F2F5" }]}>
      {/* Top bar with back-to-home */}
      <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: "#fff", shadowColor: "#000" }]}
          onPress={() => { resetFlow(); router.replace("/(tabs)"); }}
          activeOpacity={0.8}
        >
          <Feather name={rtl.backArrow} size={18} color="#1A1A1A" />
        </TouchableOpacity>
      </View>

      {/* Centered card */}
      <View style={styles.centerWrap}>
        <View style={[styles.card, { backgroundColor: "#fff" }]}>

          {/* Animated check circle */}
          <Animated.View
            style={[styles.checkWrap, { transform: [{ scale: scaleAnim }] }]}
          >
            <View style={[styles.checkCircle, { backgroundColor: colors.primary }]}>
              <Feather name="check" size={44} color="#fff" />
            </View>
            {/* Sparkle accents */}
            <View style={[styles.dot, styles.dotTL, { backgroundColor: colors.accent }]} />
            <View style={[styles.dot, styles.dotTR, { backgroundColor: "#F87171" }]} />
            <View style={[styles.dot, styles.dotBL, { backgroundColor: "#60A5FA" }]} />
            <View style={[styles.dot, styles.dotBR, { backgroundColor: colors.accent }]} />
          </Animated.View>

          <Animated.View style={[styles.cardBody, { opacity: fadeAnim }]}>
            <Text style={[styles.confirmedTitle, { textAlign: "center" }]}>{t("bookingConfirmedTitle")}</Text>
            <Text style={[styles.confirmedSub, { textAlign: "center" }]}>{t("appointmentSet")}</Text>

            {/* Provider + slot row */}
            <View style={[styles.apptRow, { backgroundColor: "#F9FAFB", borderColor: "#E5E7EB", flexDirection: rtl.row }]}>
              <View style={[styles.apptIcon, { backgroundColor: "#1C1C1E" }]}>
                <Feather name="tool" size={18} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.apptName, { textAlign: rtl.textAlign }]} numberOfLines={1}>{providerName}</Text>
                <Text style={[styles.apptTime, { textAlign: rtl.textAlign }]}>{appointmentSlot}</Text>
              </View>
            </View>

            {/* WhatsApp strip */}
            <View style={[styles.waRow, { backgroundColor: "#F0FDF4", borderColor: "#BBF7D0", flexDirection: rtl.row }]}>
              <View style={[styles.waIcon, { backgroundColor: "#25D366" }]}>
                <Feather name="message-circle" size={15} color="#fff" />
              </View>
              <Text style={styles.waText}>{t("confirmationSentWhatsApp")}</Text>
            </View>

            {/* Action buttons */}
            <View style={[styles.btnRow, { flexDirection: rtl.row }]}>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: colors.primary }]}
                onPress={() => { resetFlow(); router.replace(`/booking/${bookingId}` as any); }}
                activeOpacity={0.85}
              >
                <Text style={styles.btnText}>{t("viewBooking")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: colors.primary }]}
                onPress={handleGetDirections}
                activeOpacity={0.85}
              >
                <Text style={styles.btnText}>{t("getDirections")}</Text>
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
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center", gap: 16 },
  loadingRing: {
    width: 96, height: 96, borderRadius: 48, borderWidth: 3,
    alignItems: "center", justifyContent: "center",
  },
  loadingInner: {
    width: 76, height: 76, borderRadius: 38,
    alignItems: "center", justifyContent: "center",
  },
  loadingTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  loadingSub: { fontSize: 13, fontFamily: "Inter_400Regular" },

  // Top bar
  topBar: { paddingHorizontal: 20, paddingBottom: 6 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: "center", justifyContent: "center",
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3,
  },

  // Card layout
  centerWrap: {
    flex: 1, alignItems: "center", justifyContent: "center",
    paddingHorizontal: 22, paddingBottom: 32,
  },
  card: {
    width: "100%", borderRadius: 24, padding: 28,
    alignItems: "center", gap: 0,
    shadowColor: "#000", shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.09, shadowRadius: 20, elevation: 8,
  },

  // Check circle
  checkWrap: {
    width: 100, height: 100,
    alignItems: "center", justifyContent: "center",
    marginBottom: 20, position: "relative",
  },
  checkCircle: {
    width: 90, height: 90, borderRadius: 45,
    alignItems: "center", justifyContent: "center",
  },
  dot: { position: "absolute", width: 11, height: 11, borderRadius: 6 },
  dotTL: { top: 4, left: 2 },
  dotTR: { top: 2, right: 4 },
  dotBL: { bottom: 2, left: 6 },
  dotBR: { bottom: 4, right: 2 },

  // Card body
  cardBody: { width: "100%", alignItems: "center", gap: 14 },
  confirmedTitle: {
    fontSize: 26, fontFamily: "Inter_700Bold",
    color: "#1A1A1A", textAlign: "center",
  },
  confirmedSub: {
    fontSize: 14, fontFamily: "Inter_400Regular",
    color: "#6B7280", textAlign: "center", marginTop: -6,
  },

  // Appointment row
  apptRow: {
    width: "100%", flexDirection: "row", alignItems: "center",
    gap: 12, borderRadius: 14, padding: 14, borderWidth: 1,
  },
  apptIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  apptName: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#1A1A1A" },
  apptTime: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#6B7280", marginTop: 3 },

  // WhatsApp row
  waRow: {
    width: "100%", flexDirection: "row", alignItems: "center",
    gap: 10, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, borderWidth: 1,
  },
  waIcon: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  waText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#15803D", flex: 1 },

  // Buttons
  btnRow: { flexDirection: "row", gap: 10, width: "100%", marginTop: 4 },
  btn: {
    flex: 1, height: 50, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  btnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
