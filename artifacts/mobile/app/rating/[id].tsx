import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useApp } from "../../context/AppContext";
import { useColors } from "../../hooks/useColors";

export default function RatingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings, rateBooking } = useApp();
  const [stars, setStars] = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const booking = bookings.find((b) => b.id === id);

  if (!booking) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFound, { color: colors.foreground }]}>Booking not found</Text>
        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace("/(tabs)")}>
          <Text style={[styles.link, { color: colors.primary }]}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleSubmit = async () => {
    if (stars === 0) return;
    await rateBooking(booking.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubmitted(true);
    setTimeout(() => router.replace(`/booking/${booking.id}` as any), 1800);
  };

  const STAR_LABELS = ["", "Poor", "Fair", "Good", "Great", "Excellent"];

  if (submitted) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <View style={[styles.successCircle, { backgroundColor: colors.successLight }]}>
          <Feather name="check-circle" size={48} color={colors.success} />
        </View>
        <Text style={[styles.thankYou, { color: colors.foreground }]}>Thank you!</Text>
        <Text style={[styles.thankYouSub, { color: colors.mutedForeground }]}>
          Your feedback helps improve our service quality
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 24 }]}>
      <TouchableOpacity
        style={[styles.closeBtn, { backgroundColor: colors.muted }]}
        onPress={() => router.canGoBack() ? router.back() : router.replace(`/booking/${id}`)}
      >
        <Feather name="x" size={18} color={colors.foreground} />
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={[styles.providerAvatar, { backgroundColor: colors.primaryLight }]}>
          <Feather name="tool" size={32} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>Rate Your Service</Text>
        <Text style={[styles.providerName, { color: colors.mutedForeground }]}>
          {booking.provider.name}
        </Text>
        <Text style={[styles.serviceName, { color: colors.mutedForeground }]}>
          {booking.oilBrand} {booking.oilGrade} • {booking.slot}
        </Text>

        {/* Star rating */}
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => {
                setStars(s);
                Haptics.selectionAsync();
              }}
              onPressIn={() => setHoveredStar(s)}
              onPressOut={() => setHoveredStar(0)}
              hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
            >
              <Feather
                name="star"
                size={44}
                color={s <= (hoveredStar || stars) ? colors.accent : colors.border}
              />
            </TouchableOpacity>
          ))}
        </View>

        {stars > 0 && (
          <Text style={[styles.starLabel, { color: colors.accent }]}>{STAR_LABELS[stars]}</Text>
        )}

        {/* Feedback */}
        <View style={styles.feedbackSection}>
          <Text style={[styles.feedbackLabel, { color: colors.foreground }]}>
            Write a review <Text style={[styles.optional, { color: colors.mutedForeground }]}>(optional)</Text>
          </Text>
          <TextInput
            style={[styles.feedbackInput, { borderColor: colors.border, backgroundColor: colors.card, color: colors.foreground }]}
            placeholder="Share your experience with this service..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            value={feedback}
            onChangeText={setFeedback}
            maxLength={300}
          />
          <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
            {feedback.length}/300
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: stars > 0 ? colors.primary : colors.muted }]}
          onPress={handleSubmit}
          disabled={stars === 0}
        >
          <Feather name="star" size={18} color={stars > 0 ? "#fff" : colors.mutedForeground} />
          <Text style={[styles.submitBtnText, { color: stars > 0 ? "#fff" : colors.mutedForeground }]}>
            Submit Rating
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.canGoBack() ? router.back() : router.replace(`/booking/${id}`)}>
          <Text style={[styles.skipText, { color: colors.mutedForeground }]}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  notFound: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  link: { fontSize: 14, fontFamily: "Inter_500Medium" },
  closeBtn: {
    alignSelf: "flex-start",
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  content: { alignItems: "center", gap: 14 },
  providerAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  providerName: { fontSize: 15, fontFamily: "Inter_500Medium" },
  serviceName: { fontSize: 13, fontFamily: "Inter_400Regular" },
  starsRow: { flexDirection: "row", gap: 8, marginVertical: 8 },
  starLabel: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  feedbackSection: { width: "100%", gap: 8 },
  feedbackLabel: { fontSize: 14, fontFamily: "Inter_500Medium" },
  optional: { fontSize: 12 },
  feedbackInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 110,
  },
  charCount: { fontSize: 11, fontFamily: "Inter_400Regular", alignSelf: "flex-end" },
  submitBtn: {
    width: "100%",
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },
  submitBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  skipText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  successCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  thankYou: { fontSize: 28, fontFamily: "Inter_700Bold" },
  thankYouSub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 32 },
});
