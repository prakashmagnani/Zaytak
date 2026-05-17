import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "../../hooks/useColors";

export default function AuthScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState("");
  const [countryCode] = useState("+964");
  const [error, setError] = useState("");

  const handleContinue = () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Please enter a valid mobile number");
      return;
    }
    setError("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: "/auth/otp", params: { phone: countryCode + digits } });
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoSection}>
          <Image
            source={require("../../assets/images/icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={[styles.appName, { color: colors.primary }]}>زيتك</Text>
          <Text style={[styles.appNameEn, { color: colors.foreground }]}>ZAYTAK</Text>
          <Text style={[styles.tagline, { color: colors.mutedForeground }]}>
            On-Demand Oil Change & Vehicle Service
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={[styles.heading, { color: colors.foreground }]}>Welcome!</Text>
          <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
            Enter your mobile number to get started
          </Text>

          <View style={[styles.phoneRow, { borderColor: error ? colors.destructive : colors.input, backgroundColor: colors.card }]}>
            <View style={[styles.countryCode, { borderRightColor: colors.border }]}>
              <Text style={[styles.countryFlag]}>🇮🇶</Text>
              <Text style={[styles.codeText, { color: colors.foreground }]}>{countryCode}</Text>
              <Feather name="chevron-down" size={14} color={colors.mutedForeground} />
            </View>
            <TextInput
              style={[styles.phoneInput, { color: colors.foreground }]}
              placeholder="07X XXX XXXX"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={(t) => {
                setPhone(t);
                if (error) setError("");
              }}
              maxLength={11}
              returnKeyType="done"
              onSubmitEditing={handleContinue}
            />
          </View>

          {error ? (
            <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
          ) : null}

          <TouchableOpacity
            style={[
              styles.continueBtn,
              { backgroundColor: phone.replace(/\D/g, "").length >= 10 ? colors.primary : colors.muted },
            ]}
            onPress={handleContinue}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.continueBtnText,
                { color: phone.replace(/\D/g, "").length >= 10 ? colors.primaryForeground : colors.mutedForeground },
              ]}
            >
              Send OTP
            </Text>
            <Feather
              name="arrow-right"
              size={18}
              color={phone.replace(/\D/g, "").length >= 10 ? colors.primaryForeground : colors.mutedForeground}
            />
          </TouchableOpacity>

          <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>

        <View style={styles.features}>
          {[
            { icon: "droplet", text: "Expert Oil Change" },
            { icon: "map-pin", text: "Nearby Providers" },
            { icon: "shield", text: "Verified Service" },
          ].map((f) => (
            <View key={f.text} style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primaryLight }]}>
                <Feather name={f.icon as any} size={16} color={colors.primary} />
              </View>
              <Text style={[styles.featureText, { color: colors.mutedForeground }]}>{f.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { paddingHorizontal: 24, flexGrow: 1, justifyContent: "center" },
  logoSection: { alignItems: "center", marginBottom: 40 },
  logo: { width: 80, height: 80, borderRadius: 20, marginBottom: 12 },
  appName: { fontSize: 32, fontFamily: "Inter_700Bold" },
  appNameEn: { fontSize: 18, fontFamily: "Inter_600SemiBold", letterSpacing: 4, marginTop: 2 },
  tagline: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 6, textAlign: "center" },
  form: { gap: 12, marginBottom: 32 },
  heading: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subheading: { fontSize: 14, fontFamily: "Inter_400Regular" },
  phoneRow: {
    flexDirection: "row",
    borderWidth: 1.5,
    borderRadius: 14,
    overflow: "hidden",
    height: 54,
  },
  countryCode: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 6,
    borderRightWidth: 1,
  },
  countryFlag: { fontSize: 20 },
  codeText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  phoneInput: {
    flex: 1,
    paddingHorizontal: 14,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  errorText: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: -4 },
  continueBtn: {
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  continueBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  disclaimer: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center" },
  features: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  featureItem: { alignItems: "center", gap: 8 },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: { fontSize: 11, fontFamily: "Inter_500Medium", textAlign: "center" },
});
