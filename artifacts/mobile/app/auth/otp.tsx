import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../../context/AppContext";
import { useColors } from "../../hooks/useColors";

const OTP_LENGTH = 6;
const MOCK_OTP = "123456";

export default function OTPScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { login } = useApp();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [timer, setTimer] = useState(60);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const interval = setInterval(() => {
      setTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleVerify = async () => {
    if (otp.length !== OTP_LENGTH) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    if (otp !== MOCK_OTP) {
      setError("Invalid OTP. Try 123456");
      setLoading(false);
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
    setOtp("");
  };

  const digits = otp.split("").concat(Array(OTP_LENGTH - otp.length).fill(""));

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 }]}>
      <TouchableOpacity
        style={[styles.backBtn, { backgroundColor: colors.muted }]}
        onPress={() => router.back()}
      >
        <Text style={[styles.backText, { color: colors.foreground }]}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}>
          <Text style={styles.lockEmoji}>🔐</Text>
        </View>
        <Text style={[styles.heading, { color: colors.foreground }]}>Enter OTP</Text>
        <Text style={[styles.subheading, { color: colors.mutedForeground }]}>
          We sent a 6-digit code to{"\n"}
          <Text style={[styles.phone, { color: colors.foreground }]}>{phone}</Text>
        </Text>
        <Text style={[styles.hint, { color: colors.accent }]}>Demo: use 123456</Text>

        <TouchableOpacity style={styles.otpRow} onPress={() => inputRef.current?.focus()}>
          {digits.map((d, i) => (
            <View
              key={i}
              style={[
                styles.otpBox,
                {
                  borderColor:
                    i === otp.length
                      ? colors.primary
                      : d
                      ? colors.primary
                      : colors.border,
                  backgroundColor: d ? colors.primaryLight : colors.card,
                },
              ]}
            >
              <Text style={[styles.otpDigit, { color: colors.primary }]}>{d}</Text>
            </View>
          ))}
        </TouchableOpacity>

        <TextInput
          ref={inputRef}
          style={styles.hiddenInput}
          keyboardType="number-pad"
          maxLength={OTP_LENGTH}
          value={otp}
          onChangeText={(t) => {
            setOtp(t.replace(/\D/g, ""));
            if (error) setError("");
            if (t.replace(/\D/g, "").length === OTP_LENGTH) {
              setTimeout(() => {
                setOtp(t.replace(/\D/g, ""));
              }, 0);
            }
          }}
        />

        {error ? (
          <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
        ) : null}

        <TouchableOpacity
          style={[
            styles.verifyBtn,
            {
              backgroundColor: otp.length === OTP_LENGTH && !loading ? colors.primary : colors.muted,
            },
          ]}
          onPress={handleVerify}
          disabled={otp.length !== OTP_LENGTH || loading}
        >
          <Text
            style={[
              styles.verifyBtnText,
              {
                color:
                  otp.length === OTP_LENGTH && !loading
                    ? colors.primaryForeground
                    : colors.mutedForeground,
              },
            ]}
          >
            {loading ? "Verifying..." : "Verify & Continue"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleResend} disabled={timer > 0}>
          <Text style={[styles.resendText, { color: timer > 0 ? colors.mutedForeground : colors.primary }]}>
            {timer > 0 ? `Resend OTP in ${timer}s` : "Resend OTP"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24 },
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
  subheading: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 22 },
  phone: { fontFamily: "Inter_600SemiBold" },
  hint: { fontSize: 13, fontFamily: "Inter_500Medium" },
  otpRow: { flexDirection: "row", gap: 10, marginVertical: 8 },
  otpBox: {
    width: 46,
    height: 56,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  otpDigit: { fontSize: 22, fontFamily: "Inter_700Bold" },
  hiddenInput: {
    position: "absolute",
    opacity: 0,
    width: 1,
    height: 1,
    ...(Platform.OS === "web" ? { display: "none" } : {}),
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
