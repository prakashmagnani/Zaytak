import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputKeyPressEventData,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../../context/AppContext";
import { useLanguage } from "../../context/LanguageContext";
import { useColors } from "../../hooks/useColors";
import { useResponsive } from "../../hooks/useResponsive";
import { useRTL } from "../../hooks/useRTL";

const OTP_LENGTH = 6;
const MOCK_OTP = "123456";

export default function OTPScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { login } = useApp();
  const { t } = useLanguage();
  const rtl = useRTL();

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(60);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(0);

  const inputRefs = useRef<Array<TextInput | null>>(Array(OTP_LENGTH).fill(null));

  useEffect(() => {
    setTimeout(() => inputRefs.current[0]?.focus(), 120);
    const interval = setInterval(() => {
      setTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const otp = digits.join("");

  const handleChangeText = (text: string, index: number) => {
    const cleaned = text.replace(/\D/g, "");
    if (!cleaned && !digits[index]) return;

    if (error) setError("");

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, OTP_LENGTH).split("");
      const next = [...digits];
      pasted.forEach((ch, i) => { if (i < OTP_LENGTH) next[i] = ch; });
      setDigits(next);
      const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      setFocused(focusIdx);
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);

    if (cleaned && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
      setFocused(index + 1);
    }
  };

  const handleKeyPress = (
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number
  ) => {
    if (e.nativeEvent.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        setDigits(next);
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        setDigits(next);
        inputRefs.current[index - 1]?.focus();
        setFocused(index - 1);
      }
    }
  };

  const handleVerify = async () => {
    if (otp.length !== OTP_LENGTH) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    if (otp !== MOCK_OTP) {
      setError("Invalid OTP. Try 123456");
      setLoading(false);
      setDigits(Array(OTP_LENGTH).fill(""));
      setTimeout(() => { inputRefs.current[0]?.focus(); setFocused(0); }, 50);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await login(phone ?? "");
    router.replace("/(tabs)");
  };

  const handleResend = () => {
    if (timer > 0) return;
    setTimer(60);
    setError("");
    setDigits(Array(OTP_LENGTH).fill(""));
    setTimeout(() => { inputRefs.current[0]?.focus(); setFocused(0); }, 50);
  };

  const isComplete = otp.length === OTP_LENGTH;
  const { width } = useResponsive();
  const otpBoxSize = Math.min(46, Math.floor((width - 48 - 50) / OTP_LENGTH));

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 20,
            paddingBottom: insets.bottom + 24,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.muted }]}
          onPress={() => router.back()}
        >
          <Text style={[styles.backText, { color: colors.foreground }]}>{t("back")}</Text>
        </TouchableOpacity>

        <View style={styles.content}>
          <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}>
            <Text style={styles.lockEmoji}>🔐</Text>
          </View>

          <Text style={[styles.heading, { color: colors.foreground, textAlign: rtl.textAlign }]}>{t("verifyNumber")}</Text>
          <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
            {t("otpSent")}{"\n"}
            <Text style={[styles.phone, { color: colors.foreground }]}>{phone}</Text>
          </Text>
          <Text style={[styles.hint, { color: colors.accent }]}>{t("otpHint")}</Text>

          <View style={styles.otpRow}>
            {digits.map((d, i) => {
              const isFocused = focused === i;
              return (
                <TextInput
                  key={i}
                  ref={(r) => { inputRefs.current[i] = r; }}
                  style={[
                    styles.otpBox,
                    {
                      width: otpBoxSize,
                      height: Math.min(56, otpBoxSize + 10),
                      fontSize: otpBoxSize < 40 ? 18 : 22,
                      borderColor: isFocused
                        ? colors.primary
                        : d
                        ? colors.primary
                        : colors.border,
                      backgroundColor: d ? colors.primaryLight : colors.card,
                      color: colors.primary,
                      borderWidth: isFocused ? 2 : 1.5,
                    },
                  ]}
                  keyboardType="number-pad"
                  maxLength={6}
                  value={d}
                  onChangeText={(t) => handleChangeText(t, i)}
                  onKeyPress={(e) => handleKeyPress(e, i)}
                  onFocus={() => setFocused(i)}
                  onBlur={() => setFocused(-1)}
                  selectTextOnFocus
                  caretHidden
                  textAlign="center"
                />
              );
            })}
          </View>

          {error ? (
            <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
          ) : null}

          <TouchableOpacity
            style={[
              styles.verifyBtn,
              { backgroundColor: isComplete && !loading ? colors.primary : colors.muted },
            ]}
            onPress={handleVerify}
            disabled={!isComplete || loading}
          >
            <Text
              style={[
                styles.verifyBtnText,
                {
                  color:
                    isComplete && !loading
                      ? colors.primaryForeground
                      : colors.mutedForeground,
                },
              ]}
            >
              {loading ? t("verifying") : t("verifyOtp")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleResend} disabled={timer > 0}>
            <Text
              style={[
                styles.resendText,
                { color: timer > 0 ? colors.mutedForeground : colors.primary },
              ]}
            >
              {timer > 0 ? `${t("resendIn")} ${timer}s` : t("resendOtp")}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, flexGrow: 1 },
  backBtn: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 32,
  },
  backText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  content: { alignItems: "center", gap: 16 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  lockEmoji: { fontSize: 36 },
  heading: { fontSize: 26, fontFamily: "Inter_700Bold" },
  subheading: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  phone: { fontFamily: "Inter_600SemiBold" },
  hint: { fontSize: 13, fontFamily: "Inter_500Medium" },
  otpRow: { flexDirection: "row", gap: 10, marginVertical: 8 },
  otpBox: {
    width: 46,
    height: 56,
    borderRadius: 12,
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  errorText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  verifyBtn: {
    width: "100%",
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  verifyBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  resendText: { fontSize: 14, fontFamily: "Inter_500Medium" },
});
