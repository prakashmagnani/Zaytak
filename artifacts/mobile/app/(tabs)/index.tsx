import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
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
import { useResponsive } from "../../hooks/useResponsive";

const BANNERS = [
  { id: "1", image: require("../../assets/images/banner1.png"), title: "Free Oil Filter", sub: "With every oil change this month" },
  { id: "2", image: require("../../assets/images/banner2.png"), title: "Premium Oils", sub: "Shell, Castrol & Mobil 1 in stock" },
];

const SERVICES = [
  { icon: "droplet", label: "Oil Change", color: "#1A6B35", bg: "#E8F5EC" },
  { icon: "settings", label: "Engine Check", color: "#2563EB", bg: "#DBEAFE" },
  { icon: "wind", label: "AC Filter", color: "#D97706", bg: "#FEF3C7" },
  { icon: "tool", label: "Full Service", color: "#7C3AED", bg: "#EDE9FE" },
];

const TIPS = [
  { icon: "droplet", title: "Change oil every 5,000 km", sub: "Keep your engine healthy" },
  { icon: "thermometer", title: "Monitor engine temperature", sub: "Avoid overheating damage" },
  { icon: "alert-triangle", title: "Low oil pressure?", sub: "Book a check-up now" },
];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { width, isSmallScreen } = useResponsive();
  const { profile, vehicles, bookings } = useApp();
  const { setVehicle, resetFlow } = useBookingFlow();
  const [activeBanner, setActiveBanner] = useState(0);
  const flatRef = useRef<FlatList>(null);

  const BANNER_ITEM_WIDTH = width - 40;
  const BANNER_SNAP_INTERVAL = BANNER_ITEM_WIDTH + 12;

  const firstName = profile?.name ? profile.name.split(" ")[0] : null;
  const pendingBookings = bookings.filter((b) => b.status === "Pending" || b.status === "Accepted").length;
  const activeBookings = bookings.filter((b) => b.status === "InProgress").length;

  const handleStartBooking = () => {
    resetFlow();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (vehicles.length === 0) {
      router.push("/vehicle/add?from=booking");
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
      <View style={[styles.header, { paddingTop: insets.top + 14, backgroundColor: colors.primary }]}>
        <View style={styles.headerLeft}>
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={13} color="rgba(255,255,255,0.75)" />
            <Text style={styles.location}>Baghdad, Iraq</Text>
          </View>
          <Text style={styles.greeting}>
            {firstName ? `Hi, ${firstName} 👋` : "Welcome to Zaytak"}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.notifBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          onPress={() => router.push("/(tabs)/bookings" as any)}
        >
          <Feather name="bell" size={20} color="#fff" />
          {(pendingBookings + activeBookings) > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{pendingBookings + activeBookings}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Hero CTA */}
      <View style={[styles.hero, { backgroundColor: colors.primary }]}>
        <View style={styles.heroContent}>
          <Text style={styles.heroLabel}>ON-DEMAND SERVICE</Text>
          <Text style={[styles.heroTitle, isSmallScreen && styles.heroTitleSm]}>Engine Oil Change</Text>
          <Text style={styles.heroSub}>Quick & reliable service near you</Text>
          <TouchableOpacity
            style={[styles.heroBtn, { backgroundColor: colors.accent }]}
            onPress={handleStartBooking}
            activeOpacity={0.88}
          >
            <Feather name="zap" size={16} color="#fff" />
            <Text style={styles.heroBtnText}>Start Booking</Text>
          </TouchableOpacity>
        </View>
        {!isSmallScreen && (
          <View style={styles.heroIllustration}>
            <View style={[styles.heroCircle, { backgroundColor: "rgba(255,255,255,0.12)" }]}>
              <Feather name="tool" size={52} color="rgba(255,255,255,0.9)" />
            </View>
            <View style={[styles.heroCircleSmall, { backgroundColor: "rgba(255,255,255,0.08)" }]} />
          </View>
        )}
      </View>

      {/* Active Booking Alert */}
      {(pendingBookings + activeBookings) > 0 && (
        <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
          <TouchableOpacity
            style={[styles.activeAlert, { backgroundColor: colors.primaryLight, borderColor: colors.primary }]}
            onPress={() => router.push("/(tabs)/bookings" as any)}
          >
            <View style={[styles.activeAlertDot, { backgroundColor: colors.primary }]} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.activeAlertText, { color: colors.primary }]}>
                {pendingBookings + activeBookings} active booking{(pendingBookings + activeBookings) > 1 ? "s" : ""}
              </Text>
              <Text style={[styles.activeAlertSub, { color: colors.mutedForeground }]}>Tap to track status</Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>
      )}

      {/* Services grid */}
      <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Our Services</Text>
        <View style={styles.servicesGrid}>
          {SERVICES.map((s) => (
            <TouchableOpacity
              key={s.label}
              style={[styles.serviceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={s.label === "Oil Change" ? handleStartBooking : undefined}
              activeOpacity={0.85}
            >
              <View style={[
                styles.serviceIcon,
                isSmallScreen && styles.serviceIconSm,
                { backgroundColor: s.bg },
              ]}>
                <Feather name={s.icon as any} size={isSmallScreen ? 18 : 22} color={s.color} />
              </View>
              <Text style={[styles.serviceLabel, { color: colors.foreground }]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Banners */}
      <View style={{ marginTop: 24 }}>
        <View style={[styles.sectionHeader, { paddingHorizontal: 20 }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Offers & Promotions</Text>
        </View>
        <FlatList
          ref={flatRef}
          data={BANNERS}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={BANNER_SNAP_INTERVAL}
          snapToAlignment="start"
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: 20 }}
          onMomentumScrollEnd={(e) => {
            const idx = Math.round(e.nativeEvent.contentOffset.x / BANNER_SNAP_INTERVAL);
            setActiveBanner(Math.max(0, Math.min(idx, BANNERS.length - 1)));
          }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.bannerCard, { width: BANNER_ITEM_WIDTH }]}
              activeOpacity={0.9}
            >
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
                { backgroundColor: i === activeBanner ? colors.primary : colors.border, width: i === activeBanner ? 18 : 6 },
              ]}
            />
          ))}
        </View>
      </View>

      {/* My Garage */}
      <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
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
            <View style={[styles.emptyGarageIcon, { backgroundColor: colors.primaryLight }]}>
              <Feather name="plus-circle" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.emptyGarageText, { color: colors.foreground }]}>Add your first vehicle</Text>
            <Text style={[styles.emptyGarageSub, { color: colors.mutedForeground }]}>
              Add your car to get started with bookings
            </Text>
          </TouchableOpacity>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {vehicles.slice(0, 5).map((v) => (
              <TouchableOpacity
                key={v.id}
                style={[styles.vehicleCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => {
                  resetFlow();
                  setVehicle(v);
                  router.push("/booking/oil-selection");
                }}
              >
                <View style={[styles.vehicleIcon, { backgroundColor: colors.primaryLight }]}>
                  <Feather name="truck" size={20} color={colors.primary} />
                </View>
                <Text style={[styles.vehicleName, { color: colors.foreground }]} numberOfLines={1}>
                  {v.brand} {v.model}
                </Text>
                <Text style={[styles.vehicleYear, { color: colors.mutedForeground }]}>{v.year}</Text>
                <Text style={[styles.vehiclePlate, { color: colors.primary }]}>{v.plateNumber}</Text>
                <View style={[styles.bookNowBtn, { backgroundColor: colors.primaryLight }]}>
                  <Text style={[styles.bookNowText, { color: colors.primary }]}>Book Now</Text>
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.addVehicleCard, { borderColor: colors.border }]}
              onPress={() => router.push("/vehicle/add")}
            >
              <Feather name="plus" size={24} color={colors.mutedForeground} />
              <Text style={[styles.addVehicleText, { color: colors.mutedForeground }]}>Add Vehicle</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </View>

      {/* Tips */}
      <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Maintenance Tips</Text>
        <View style={styles.tipsCol}>
          {TIPS.map((t) => (
            <View key={t.title} style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.tipIcon, { backgroundColor: colors.primaryLight }]}>
                <Feather name={t.icon as any} size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.tipTitle, { color: colors.foreground }]}>{t.title}</Text>
                <Text style={[styles.tipSub, { color: colors.mutedForeground }]}>{t.sub}</Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.border} />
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
    alignItems: "flex-end",
    paddingHorizontal: 20,
    paddingBottom: 0,
  },
  headerLeft: { gap: 4, paddingBottom: 0 },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  location: { fontSize: 12, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.75)" },
  greeting: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#F97316",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontSize: 9, fontFamily: "Inter_700Bold", color: "#fff" },

  // Hero
  hero: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  heroContent: { flex: 1, gap: 6 },
  heroLabel: { fontSize: 10, fontFamily: "Inter_700Bold", color: "rgba(255,255,255,0.65)", letterSpacing: 1.5 },
  heroTitle: { fontSize: 26, fontFamily: "Inter_700Bold", color: "#fff", lineHeight: 32 },
  heroTitleSm: { fontSize: 22, lineHeight: 28 },
  heroSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)", marginBottom: 4 },
  heroBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    alignSelf: "flex-start",
    shadowColor: "#F97316",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  heroBtnText: { fontSize: 15, fontFamily: "Inter_700Bold", color: "#fff" },
  heroIllustration: { width: 110, height: 110, alignItems: "center", justifyContent: "center" },
  heroCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
  },
  heroCircleSmall: {
    width: 70,
    height: 70,
    borderRadius: 35,
    position: "absolute",
    top: 5,
    right: 5,
  },

  activeAlert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  activeAlertDot: { width: 8, height: 8, borderRadius: 4 },
  activeAlertText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  activeAlertSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },

  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold", marginBottom: 14 },
  seeAll: { fontSize: 13, fontFamily: "Inter_500Medium" },

  servicesGrid: { flexDirection: "row", gap: 12 },
  serviceCard: {
    flex: 1,
    alignItems: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  serviceIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  serviceIconSm: { width: 38, height: 38, borderRadius: 19 },
  serviceLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "center" },

  bannerCard: {
    height: 156,
    borderRadius: 18,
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
    backgroundColor: "rgba(0,0,0,0.42)",
  },
  bannerTitle: { fontSize: 18, fontFamily: "Inter_700Bold", color: "#fff" },
  bannerSub: { fontSize: 12, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.85)", marginTop: 2 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 5, marginTop: 12 },
  dot: { height: 6, borderRadius: 3 },

  emptyGarage: {
    alignItems: "center",
    gap: 10,
    padding: 28,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: "dashed",
  },
  emptyGarageIcon: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
  emptyGarageText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  emptyGarageSub: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center" },

  vehicleCard: {
    width: 150,
    borderRadius: 16,
    padding: 14,
    marginRight: 12,
    borderWidth: 1,
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  vehicleIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  vehicleName: { fontSize: 13, fontFamily: "Inter_700Bold" },
  vehicleYear: { fontSize: 11, fontFamily: "Inter_400Regular" },
  vehiclePlate: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  bookNowBtn: { paddingVertical: 7, borderRadius: 8, alignItems: "center", marginTop: 4 },
  bookNowText: { fontSize: 12, fontFamily: "Inter_700Bold" },

  addVehicleCard: {
    width: 100,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginRight: 12,
  },
  addVehicleText: { fontSize: 12, fontFamily: "Inter_500Medium", textAlign: "center" },

  tipsCol: { gap: 10 },
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  tipIcon: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  tipTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  tipSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
});
