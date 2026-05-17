import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../../context/AppContext";
import { useColors } from "../../hooks/useColors";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, logout, bookings, vehicles } = useApp();

  const [name, setName] = useState(profile?.name ?? "");
  const [address, setAddress] = useState(profile?.address ?? "");
  const [secondaryPhone, setSecondaryPhone] = useState(profile?.secondaryPhone ?? "");
  const [landmark, setLandmark] = useState(profile?.landmark ?? "");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setName(profile?.name ?? "");
    setAddress(profile?.address ?? "");
    setSecondaryPhone(profile?.secondaryPhone ?? "");
    setLandmark(profile?.landmark ?? "");
  }, [profile]);

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    if (secondaryPhone.trim()) {
      const digits = secondaryPhone.replace(/\s/g, "");
      const valid = /^07[3-9]\d{8}$/.test(digits) || /^\+9647[3-9]\d{8}$/.test(digits);
      if (!valid) {
        setError("Secondary phone must be a valid Iraqi number (e.g. 0791 234 5678)");
        return;
      }
    }
    setError("");
    await updateProfile({ name: name.trim(), address, secondaryPhone, landmark });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/auth");
        },
      },
    ]);
  };

  const completedCount = bookings.filter((b) => b.status === "Completed").length;
  const initials = name ? name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() : "?";

  const ACCOUNT_ITEMS = [
    { icon: "truck" as const, label: "My Vehicles", sub: `${vehicles.length} registered`, onPress: () => router.push("/(tabs)/garage" as any) },
    { icon: "calendar" as const, label: "Booking History", sub: `${bookings.length} bookings`, onPress: () => router.push("/(tabs)/bookings" as any) },
    { icon: "bell" as const, label: "Notifications", sub: "Manage alerts", onPress: () => {} },
    { icon: "globe" as const, label: "Language", sub: "English", onPress: () => {} },
    { icon: "shield" as const, label: "Privacy & Security", sub: "Data & permissions", onPress: () => {} },
  ];

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.primary }]}>
        <View style={styles.avatarWrapper}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <TouchableOpacity style={[styles.editAvatarBtn, { backgroundColor: colors.accent }]}>
            <Feather name="camera" size={12} color="#fff" />
          </TouchableOpacity>
        </View>
        <Text style={styles.headerName}>{name || "Your Profile"}</Text>
        <Text style={styles.headerPhone}>{profile?.phone ?? ""}</Text>
        <View style={[styles.memberBadge, { backgroundColor: "rgba(255,255,255,0.18)" }]}>
          <Feather name="award" size={11} color="rgba(255,255,255,0.9)" />
          <Text style={styles.memberBadgeText}>Zaytak Member</Text>
        </View>
      </View>

      {/* Stats row */}
      <View style={[styles.statsRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {[
          { label: "Vehicles", value: vehicles.length, icon: "truck" as const, color: colors.primary },
          { label: "Bookings", value: bookings.length, icon: "calendar" as const, color: colors.inProgress },
          { label: "Completed", value: completedCount, icon: "check-circle" as const, color: colors.success },
        ].map((s, i, arr) => (
          <View
            key={s.label}
            style={[styles.stat, i < arr.length - 1 && { borderRightWidth: 1, borderRightColor: colors.border }]}
          >
            <Feather name={s.icon} size={18} color={s.color} />
            <Text style={[styles.statValue, { color: colors.foreground }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Personal Details */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Personal Details</Text>
          <View style={[styles.sectionBadge, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.sectionBadgeText, { color: colors.primary }]}>Edit</Text>
          </View>
        </View>

        {[
          { key: "name", label: "Full Name", value: name, onChange: (t: string) => { setName(t); setError(""); setSaved(false); }, placeholder: "Your full name", required: true, keyboard: "default" as const },
          { key: "address", label: "Address", value: address, onChange: (t: string) => { setAddress(t); setSaved(false); }, placeholder: "Your address (optional)", keyboard: "default" as const },
          { key: "phone", label: "Secondary Phone", value: secondaryPhone, onChange: (t: string) => { setSecondaryPhone(t); setSaved(false); }, placeholder: "+964 07X XXX XXXX", keyboard: "phone-pad" as const },
          { key: "landmark", label: "Landmark", value: landmark, onChange: (t: string) => { setLandmark(t); setSaved(false); }, placeholder: "Nearby landmark (optional)", keyboard: "default" as const },
        ].map((field) => (
          <View key={field.key} style={styles.field}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>
              {field.label}
              {field.required && <Text style={{ color: colors.destructive }}> *</Text>}
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: field.key === "name" && error && !name.trim() ? colors.destructive : colors.border,
                  backgroundColor: colors.card,
                  color: colors.foreground,
                },
              ]}
              placeholder={field.placeholder}
              placeholderTextColor={colors.mutedForeground}
              value={field.value}
              onChangeText={field.onChange}
              keyboardType={field.keyboard}
            />
            {field.key === "name" && error ? (
              <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
            ) : null}
          </View>
        ))}

        <TouchableOpacity
          style={[
            styles.saveBtn,
            { backgroundColor: saved ? colors.success : colors.primary },
          ]}
          onPress={handleSave}
          activeOpacity={0.88}
        >
          {saved ? (
            <>
              <Feather name="check" size={18} color="#fff" />
              <Text style={styles.saveBtnText}>Profile Saved!</Text>
            </>
          ) : (
            <>
              <Feather name="save" size={18} color="#fff" />
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Account section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Account</Text>
        <View style={[styles.menuList, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {ACCOUNT_ITEMS.map((item, i, arr) => (
            <TouchableOpacity
              key={item.label}
              style={[
                styles.menuItem,
                i < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
              ]}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={[styles.menuItemIcon, { backgroundColor: colors.primaryLight }]}>
                <Feather name={item.icon} size={16} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.menuItemLabel, { color: colors.foreground }]}>{item.label}</Text>
                <Text style={[styles.menuItemSub, { color: colors.mutedForeground }]}>{item.sub}</Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.border} />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* App version */}
      <View style={styles.appInfo}>
        <Text style={[styles.appVersion, { color: colors.mutedForeground }]}>Zaytak v1.0.0 • Iraq</Text>
      </View>

      {/* Logout */}
      <View style={[styles.section, { marginTop: 4 }]}>
        <TouchableOpacity
          style={[styles.logoutBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Feather name="log-out" size={18} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>Log Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  header: {
    alignItems: "center",
    paddingBottom: 32,
    paddingHorizontal: 20,
    gap: 6,
  },
  avatarWrapper: { position: "relative", marginBottom: 8 },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.4)",
  },
  avatarText: { fontSize: 30, fontFamily: "Inter_700Bold", color: "#fff" },
  editAvatarBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  headerName: { fontSize: 21, fontFamily: "Inter_700Bold", color: "#fff" },
  headerPhone: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)" },
  memberBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 4,
  },
  memberBadgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold", color: "rgba(255,255,255,0.9)" },

  statsRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    backgroundColor: "#fff",
  },
  stat: {
    flex: 1,
    alignItems: "center",
    gap: 5,
    paddingVertical: 18,
  },
  statValue: { fontSize: 22, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 11, fontFamily: "Inter_500Medium" },

  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold" },
  sectionBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  sectionBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },

  field: { marginBottom: 14, gap: 6 },
  fieldLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  input: {
    height: 50,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  errorText: { fontSize: 12, fontFamily: "Inter_400Regular" },

  saveBtn: {
    height: 52,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 6,
  },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: "#fff" },

  menuList: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  menuItemLabel: { fontSize: 15, fontFamily: "Inter_500Medium" },
  menuItemSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },

  appInfo: { alignItems: "center", marginTop: 20 },
  appVersion: { fontSize: 12, fontFamily: "Inter_400Regular" },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
  },
  logoutText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
