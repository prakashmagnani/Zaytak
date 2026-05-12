import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../../context/AppContext";
import { useBookingFlow } from "../../context/BookingFlowContext";
import { useColors } from "../../hooks/useColors";

const { width } = Dimensions.get("window");

const BANNERS = [
  { id: "1", image: require("../../assets/images/banner1.png"), title: "Free Oil Filter", sub: "With every oil change this month" },
  { id: "2", image: require("../../assets/images/banner2.png"), title: "Premium Oils", sub: "Shell, Castrol & Mobil in stock" },
];

const TIPS = [
  { icon: "droplet", text: "Change oil every 5,000 km" },
  { icon: "thermometer", text: "Check engine temperature regularly" },
  { icon: "alert-triangle", text: "Low oil pressure? Book now" },
];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, vehicles, bookings } = useApp();
  const { setVehicle, resetFlow } = useBookingFlow();
  const [activeBanner, setActiveBanner] = useState(0);
  const flatRef = useRef<FlatList>(null);

  const pendingBookings = bookings.filter((b) => b.status === "Pending" || b.status === "Accepted").length;

  const handleStartBooking = () => {
    resetFlow();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (vehicles.length === 0) {
      router.push("/vehicle/add");
    } else if (vehicles.length === 1) {
      setVehicle(vehicles[0]);
      router.push("/booking/oil-selection");
    } else {
      router.push("/booking/select-vehicle");
    }
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12, backgroundColor: colors.primary }]}>
        <View>
          <Text style={styles.greeting}>
            {profile?.name ? `Hello, ${profile.name.split(" ")[0]}` : "Welcome back"}
          </Text>
          <Text style={styles.headerSub}>Ready for your next oil change?</Text>
        </View>
        <TouchableOpacity
          style={[styles.notifBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          onPress={() => router.push("/(tabs)/bookings" as any)}
        >
          <Feather name="bell" size={20} color="#fff" />
          {pendingBookings > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{pendingBookings}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* CTA Card */}
      <View style={styles.ctaContainer}>
        <View style={[styles.ctaCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.ctaLeft}>
            <Text style={[styles.ctaTitle, { color: colors.foreground }]}>Book Oil Change</Text>
            <Text style={[styles.ctaSub, { color: colors.mutedForeground }]}>
              Fast, reliable, doorstep-ready
            </Text>
            <TouchableOpacity
              style={[styles.ctaBtn, { backgroundColor: colors.primary }]}
              onPress={handleStartBooking}
              activeOpacity={0.85}
            >
              <Feather name="zap" size={16} color="#fff" />
              <Text style={styles.ctaBtnText}>Start Booking</Text>
            </TouchableOpacity>
          </View>
          <View style={[styles.ctaIcon, { backgroundColor: colors.primaryLight }]}>
            <Feather name="tool" size={48} color={colors.primary} />
          </View>
        </View>
      </View>

      {/* Banners */}
      <View style={styles.section}>
        <FlatList
          ref={flatRef}
          data={BANNERS}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            setActiveBanner(Math.round(e.nativeEvent.contentOffset.x / (width - 48)));
          }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.bannerCard} activeOpacity={0.9}>
              <Image source={item.image} style={styles.bannerImage} contentFit="cover" />
              <View style={styles.bannerOverlay}>
                <Text style={styles.bannerTitle}>{item.title}</Text>
                <Text style={styles.bannerSub}>{item.sub}</Text>
              </View>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.id}
        />
        <View style={styles.dots}>
          {BANNERS.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: i === activeBanner ? colors.primary : colors.border },
              ]}
            />
          ))}
        </View>
      </View>

      {/* Active Bookings */}
      {pendingBookings > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Active Bookings</Text>
          <TouchableOpacity
            style={[styles.activeBookingCard, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}
            onPress={() => router.push("/(tabs)/bookings" as any)}
          >
            <Feather name="clock" size={20} color={colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.activeBookingText, { color: colors.primary }]}>
                {pendingBookings} booking{pendingBookings > 1 ? "s" : ""} in progress
              </Text>
              <Text style={[styles.activeBookingSub, { color: colors.mutedForeground }]}>
                Tap to view status
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>
      )}

      {/* Vehicles Summary */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>My Garage</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/garage" as any)}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
          </TouchableOpacity>
        </View>
        {vehicles.length === 0 ? (
          <TouchableOpacity
            style={[styles.emptyGarage, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push("/vehicle/add")}
          >
            <Feather name="plus-circle" size={24} color={colors.primary} />
            <Text style={[styles.emptyGarageText, { color: colors.foreground }]}>Add your vehicle</Text>
            <Text style={[styles.emptyGarageSub, { color: colors.mutedForeground }]}>
              Start by adding your car to the garage
            </Text>
          </TouchableOpacity>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.vehicleRow}>
            {vehicles.slice(0, 3).map((v) => (
              <TouchableOpacity
                key={v.id}
                style={[styles.vehicleChip, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => router.push("/(tabs)/garage" as any)}
              >
                <Feather name="truck" size={16} color={colors.primary} />
                <Text style={[styles.vehicleChipText, { color: colors.foreground }]} numberOfLines={1}>
                  {v.brand} {v.model}
                </Text>
                <Text style={[styles.vehiclePlate, { color: colors.mutedForeground }]}>{v.plateNumber}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Tips */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Maintenance Tips</Text>
        <View style={styles.tipsGrid}>
          {TIPS.map((t) => (
            <View key={t.text} style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.tipIcon, { backgroundColor: colors.primaryLight }]}>
                <Feather name={t.icon as any} size={16} color={colors.primary} />
              </View>
              <Text style={[styles.tipText, { color: colors.foreground }]}>{t.text}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  greeting: { fontSize: 20, fontFamily: "Inter_700Bold", color: "#fff" },
  headerSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)", marginTop: 2 },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#F59E0B",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#fff" },
  ctaContainer: { paddingHorizontal: 20, marginTop: -10 },
  ctaCard: {
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  ctaLeft: { gap: 8, flex: 1 },
  ctaTitle: { fontSize: 20, fontFamily: "Inter_700Bold" },
  ctaSub: { fontSize: 13, fontFamily: "Inter_400Regular" },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  ctaBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: "#fff" },
  ctaIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  seeAll: { fontSize: 13, fontFamily: "Inter_500Medium" },
  bannerCard: {
    width: width - 48,
    height: 160,
    borderRadius: 16,
    overflow: "hidden",
    marginRight: 12,
  },
  bannerImage: { width: "100%", height: "100%" },
  bannerOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  bannerTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  bannerSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.85)", marginTop: 2 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  activeBookingCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  activeBookingText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  activeBookingSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  emptyGarage: {
    alignItems: "center",
    gap: 8,
    padding: 24,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: "dashed",
  },
  emptyGarageText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  emptyGarageSub: { fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center" },
  vehicleRow: { marginBottom: 4 },
  vehicleChip: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 10,
    gap: 6,
    alignItems: "center",
    minWidth: 130,
  },
  vehicleChipText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  vehiclePlate: { fontSize: 11, fontFamily: "Inter_400Regular" },
  tipsGrid: { gap: 10 },
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  tipIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  tipText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
});
