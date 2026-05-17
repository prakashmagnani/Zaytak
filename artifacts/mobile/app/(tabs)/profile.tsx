import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../../context/AppContext";
import { useLanguage } from "../../context/LanguageContext";
import { useColors } from "../../hooks/useColors";
import { useRTL } from "../../hooks/useRTL";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile, logout, bookings, vehicles } = useApp();
  const { t, language, setLanguage, isRTL } = useLanguage();
  const rtl = useRTL();

  const [name, setName] = useState(profile?.name ?? "");
  const [address, setAddress] = useState(profile?.address ?? "");
  const [secondaryPhone, setSecondaryPhone] = useState(profile?.secondaryPhone ?? "");
  const [landmark, setLandmark] = useState(profile?.landmark ?? "");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [showLangModal, setShowLangModal] = useState(false);

  useEffect(() => {
    setName(profile?.name ?? "");
    setAddress(profile?.address ?? "");
    setSecondaryPhone(profile?.secondaryPhone ?? "");
    setLandmark(profile?.landmark ?? "");
  }, [profile]);

  const handleSave = async () => {
    if (!name.trim()) {
      setError(t("nameRequired"));
      return;
    }
    if (secondaryPhone.trim()) {
      const digits = secondaryPhone.replace(/\s/g, "");
      const valid = /^07[3-9]\d{8}$/.test(digits) || /^\+9647[3-9]\d{8}$/.test(digits);
      if (!valid) {
        setError(t("invalidSecondaryPhone"));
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
    Alert.alert(t("logOut"), t("logOutConfirm"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("logOut"),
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
    { icon: "truck" as const, label: t("myVehicles"), sub: `${vehicles.length} ${t("vehicles").toLowerCase()}`, onPress: () => router.push("/(tabs)/garage" as any) },
    { icon: "calendar" as const, label: t("bookingHistory"), sub: `${bookings.length} ${t("bookings").toLowerCase()}`, onPress: () => router.push("/(tabs)/bookings" as any) },
    { icon: "bell" as const, label: t("notifications"), sub: t("manageAlerts"), onPress: () => {} },
    { icon: "globe" as const, label: t("language"), sub: language === "ar" ? t("arabic") : t("english"), onPress: () => setShowLangModal(true) },
    { icon: "shield" as const, label: t("privacySecurity"), sub: t("dataPermissions"), onPress: () => {} },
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
        <Text style={styles.headerName}>{name || t("profile")}</Text>
        <Text style={styles.headerPhone}>{profile?.phone ?? ""}</Text>
        <View style={[styles.memberBadge, { backgroundColor: "rgba(255,255,255,0.18)" }]}>
          <Feather name="award" size={11} color="rgba(255,255,255,0.9)" />
          <Text style={styles.memberBadgeText}>{t("zaytakMember")}</Text>
        </View>
      </View>

      {/* Stats row */}
      <View style={[styles.statsRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {[
          { label: t("vehicles"), value: vehicles.length, icon: "truck" as const, color: colors.primary },
          { label: t("bookings"), value: bookings.length, icon: "calendar" as const, color: colors.inProgress },
          { label: t("completed"), value: completedCount, icon: "check-circle" as const, color: colors.success },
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
        <View style={[styles.sectionHeader, { flexDirection: rtl.row }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>{t("personalDetails")}</Text>
          <View style={[styles.sectionBadge, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.sectionBadgeText, { color: colors.primary }]}>{t("edit")}</Text>
          </View>
        </View>

        {[
          { key: "name", label: t("fullName"), value: name, onChange: (v: string) => { setName(v); setError(""); setSaved(false); }, placeholder: t("yourFullName"), required: true, keyboard: "default" as const },
          { key: "address", label: t("address"), value: address, onChange: (v: string) => { setAddress(v); setSaved(false); }, placeholder: t("yourAddress"), keyboard: "default" as const },
          { key: "phone", label: t("secondaryPhone"), value: secondaryPhone, onChange: (v: string) => { setSecondaryPhone(v); setSaved(false); }, placeholder: "+964 07X XXX XXXX", keyboard: "phone-pad" as const },
          { key: "landmark", label: t("landmark"), value: landmark, onChange: (v: string) => { setLandmark(v); setSaved(false); }, placeholder: t("nearbyLandmark"), keyboard: "default" as const },
        ].map((field) => (
          <View key={field.key} style={styles.field}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>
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
                  textAlign: rtl.textAlign,
                },
              ]}
              placeholder={field.placeholder}
              placeholderTextColor={colors.mutedForeground}
              value={field.value}
              onChangeText={field.onChange}
              keyboardType={field.keyboard}
            />
            {field.key === "name" && error ? (
              <Text style={[styles.errorText, { color: colors.destructive, textAlign: rtl.textAlign }]}>{error}</Text>
            ) : null}
          </View>
        ))}

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: saved ? colors.success : colors.primary }]}
          onPress={handleSave}
          activeOpacity={0.88}
        >
          {saved ? (
            <>
              <Feather name="check" size={18} color="#fff" />
              <Text style={styles.saveBtnText}>{t("profileSaved")}</Text>
            </>
          ) : (
            <>
              <Feather name="save" size={18} color="#fff" />
              <Text style={styles.saveBtnText}>{t("saveChanges")}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Account section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground, textAlign: rtl.textAlign }]}>{t("account")}</Text>
        <View style={[styles.menuList, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {ACCOUNT_ITEMS.map((item, i, arr) => (
            <TouchableOpacity
              key={item.label}
              style={[
                styles.menuItem,
                { flexDirection: rtl.row },
                i < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
              ]}
              onPress={item.onPress}
              activeOpacity={0.7}
            >
              <View style={[styles.menuItemIcon, { backgroundColor: colors.primaryLight }]}>
                <Feather name={item.icon} size={16} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.menuItemLabel, { color: colors.foreground, textAlign: rtl.textAlign }]}>{item.label}</Text>
                <Text style={[styles.menuItemSub, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>{item.sub}</Text>
              </View>
              <Feather name={rtl.chevron} size={16} color={colors.border} />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* App version */}
      <View style={styles.appInfo}>
        <Text style={[styles.appVersion, { color: colors.mutedForeground }]}>{t("zaytakVersion")}</Text>
      </View>

      {/* Logout */}
      <View style={[styles.section, { marginTop: 4 }]}>
        <TouchableOpacity
          style={[styles.logoutBtn, { backgroundColor: colors.muted, borderColor: colors.border }]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Feather name="log-out" size={18} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>{t("logOut")}</Text>
        </TouchableOpacity>
      </View>

      {/* Language Modal */}
      <Modal visible={showLangModal} transparent animationType="fade" onRequestClose={() => setShowLangModal(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowLangModal(false)}>
          <View style={[styles.langSheet, { backgroundColor: colors.card }]}>
            <Text style={[styles.langSheetTitle, { color: colors.foreground }]}>{t("chooseLanguage")}</Text>
            {(["en", "ar"] as const).map((lang) => (
              <TouchableOpacity
                key={lang}
                style={[
                  styles.langOption,
                  { borderColor: colors.border },
                  language === lang && { borderColor: colors.primary, backgroundColor: colors.primaryLight },
                ]}
                onPress={async () => {
                  await setLanguage(lang);
                  Haptics.selectionAsync();
                  setShowLangModal(false);
                }}
              >
                <Text style={[styles.langFlag]}>{lang === "ar" ? "🇮🇶" : "🇬🇧"}</Text>
                <Text style={[styles.langOptionText, { color: language === lang ? colors.primary : colors.foreground }]}>
                  {lang === "ar" ? t("arabic") : t("english")}
                </Text>
                {language === lang && <Feather name="check" size={18} color={colors.primary} />}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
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
  sectionHeader: { alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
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

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  langSheet: {
    width: "100%",
    borderRadius: 20,
    padding: 24,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  langSheetTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
    marginBottom: 4,
  },
  langOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  langFlag: { fontSize: 24 },
  langOptionText: { fontSize: 16, fontFamily: "Inter_600SemiBold", flex: 1 },
});
