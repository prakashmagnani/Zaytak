import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBookingFlow } from "../../context/BookingFlowContext";
import { generateTimeSlots } from "../../data/mockData";
import { useLanguage } from "../../context/LanguageContext";
import { useColors } from "../../hooks/useColors";
import { useCurrency } from "../../hooks/useCurrency";
import { useRTL } from "../../hooks/useRTL";

const DAY_COUNT = 2;

export default function ScheduleScreen() {
  const colors = useColors();
  const { formatPrice } = useCurrency();
  const insets = useSafeAreaInsets();
  const { flow, setSlot, totalAmount } = useBookingFlow();
  const { t, language } = useLanguage();
  const rtl = useRTL();
  const [dayOffset, setDayOffset] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const today = new Date();
  const locale = language === "ar" ? "ar-IQ" : "en-US";

  const getDayLabel = (offset: number) => {
    if (offset === 0) return t("today");
    if (offset === 1) return t("tomorrow");
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    return d.toLocaleDateString(locale, { weekday: "short" });
  };

  const getDayDate = (offset: number) => {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    return d.toLocaleDateString(locale, { month: "short", day: "numeric" });
  };

  const selectedDate = new Date(today);
  selectedDate.setDate(today.getDate() + dayOffset);
  const dateStr = selectedDate.toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric" });

  const slots = generateTimeSlots(selectedDate);
  const bookedSlots = ["9:00 AM", "10:30 AM", "2:00 PM"];
  const isBooked = (slot: string) => bookedSlots.includes(slot);
  const currentHour = new Date().getHours();
  const isPast = (slot: string) => {
    if (dayOffset > 0) return false;
    const parts = slot.split(":");
    const hour = parseInt(parts[0]);
    const isPM = slot.includes("PM");
    const h = isPM && hour !== 12 ? hour + 12 : !isPM && hour === 12 ? 0 : hour;
    return h <= currentHour;
  };

  const availableSlots = slots.filter((s) => !isBooked(s) && !isPast(s));

  const handleContinue = () => {
    if (!selectedSlot) return;
    const label = getDayLabel(dayOffset);
    const fullSlot = `${label}, ${getDayDate(dayOffset)} at ${selectedSlot}`;
    setSlot(fullSlot);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/booking/confirmation");
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.primary, flexDirection: rtl.row }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          onPress={() => router.canGoBack() ? router.back() : router.replace("/booking/provider-detail")}
        >
          <Feather name={rtl.backArrow} size={18} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[styles.step, { textAlign: rtl.textAlign }]}>{t("step5of5")}</Text>
          <Text style={[styles.title, { textAlign: rtl.textAlign }]}>{t("chooseTimeSlot")}</Text>
        </View>
      </View>

      {/* Date tab row */}
      <View style={[styles.dateTabRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateTabContent}>
          {Array.from({ length: DAY_COUNT }).map((_, offset) => {
            const active = dayOffset === offset;
            return (
              <TouchableOpacity
                key={offset}
                style={[
                  styles.dateTab,
                  active && { borderBottomColor: colors.primary, borderBottomWidth: 2.5 },
                ]}
                onPress={() => { setDayOffset(offset); setSelectedSlot(null); }}
              >
                <Text style={[styles.dateTabLabel, { color: active ? colors.primary : colors.mutedForeground }]}>
                  {getDayLabel(offset)}
                </Text>
                <Text style={[styles.dateTabDate, { color: active ? colors.foreground : colors.mutedForeground }]}>
                  {getDayDate(offset)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 140 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Date info */}
        <View style={styles.dateInfo}>
          <Feather name="calendar" size={15} color={colors.primary} />
          <Text style={[styles.dateInfoText, { color: colors.foreground }]}>{dateStr}</Text>
          <View style={[styles.availBadge, { backgroundColor: colors.primaryLight }]}>
            <Text style={[styles.availBadgeText, { color: colors.primary }]}>
              {availableSlots.length} {t("slotsAvailable")}
            </Text>
          </View>
        </View>

        {/* Morning slots */}
        {(() => {
          const morning = slots.filter((s) => s.includes("AM"));
          const afternoon = slots.filter((s) => s.includes("PM"));
          return (
            <>
              {morning.length > 0 && (
                <>
                  <View style={styles.periodHeader}>
                    <Feather name="sun" size={14} color={colors.accent} />
                    <Text style={[styles.periodLabel, { color: colors.foreground }]}>{t("morning")}</Text>
                  </View>
                  <View style={styles.slotsGrid}>
                    {morning.map((slot) => {
                      const booked = isBooked(slot);
                      const past = isPast(slot);
                      const disabled = booked || past;
                      const active = selectedSlot === slot;
                      return (
                        <TouchableOpacity
                          key={slot}
                          disabled={disabled}
                          style={[
                            styles.slot,
                            {
                              backgroundColor: disabled
                                ? colors.muted
                                : active
                                ? colors.primary
                                : colors.card,
                              borderColor: disabled
                                ? "transparent"
                                : active
                                ? colors.primary
                                : colors.border,
                              opacity: disabled ? 0.45 : 1,
                            },
                          ]}
                          onPress={() => {
                            setSelectedSlot(slot);
                            Haptics.selectionAsync();
                          }}
                        >
                          <Text
                            style={[
                              styles.slotText,
                              {
                                color: disabled
                                  ? colors.mutedForeground
                                  : active
                                  ? "#fff"
                                  : colors.foreground,
                              },
                            ]}
                          >
                            {slot}
                          </Text>
                          {booked && (
                            <Text style={[styles.slotBusy, { color: colors.mutedForeground }]}>{t("bookedSlot")}</Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </>
              )}

              {afternoon.length > 0 && (
                <>
                  <View style={[styles.periodHeader, { marginTop: 20 }]}>
                    <Feather name="sunset" size={14} color={colors.accent} />
                    <Text style={[styles.periodLabel, { color: colors.foreground }]}>{t("afternoonEvening")}</Text>
                  </View>
                  <View style={styles.slotsGrid}>
                    {afternoon.map((slot) => {
                      const booked = isBooked(slot);
                      const past = isPast(slot);
                      const disabled = booked || past;
                      const active = selectedSlot === slot;
                      return (
                        <TouchableOpacity
                          key={slot}
                          disabled={disabled}
                          style={[
                            styles.slot,
                            {
                              backgroundColor: disabled
                                ? colors.muted
                                : active
                                ? colors.primary
                                : colors.card,
                              borderColor: disabled
                                ? "transparent"
                                : active
                                ? colors.primary
                                : colors.border,
                              opacity: disabled ? 0.45 : 1,
                            },
                          ]}
                          onPress={() => {
                            setSelectedSlot(slot);
                            Haptics.selectionAsync();
                          }}
                        >
                          <Text
                            style={[
                              styles.slotText,
                              {
                                color: disabled
                                  ? colors.mutedForeground
                                  : active
                                  ? "#fff"
                                  : colors.foreground,
                              },
                            ]}
                          >
                            {slot}
                          </Text>
                          {booked && (
                            <Text style={[styles.slotBusy, { color: colors.mutedForeground }]}>{t("bookedSlot")}</Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </>
              )}
            </>
          );
        })()}
      </ScrollView>

      {/* Footer */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        {selectedSlot && (
          <View style={[styles.selectedRow, { backgroundColor: colors.primaryLight }]}>
            <Feather name="clock" size={14} color={colors.primary} />
            <Text style={[styles.selectedText, { color: colors.primary }]}>
              {getDayLabel(dayOffset)}, {getDayDate(dayOffset)} at {selectedSlot}
            </Text>
            <Text style={[styles.selectedPrice, { color: colors.primary }]}>{formatPrice(totalAmount)}</Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.confirmBtn, { backgroundColor: selectedSlot ? colors.primary : colors.muted, flexDirection: rtl.row }]}
          onPress={handleContinue}
          disabled={!selectedSlot}
        >
          <Text style={[styles.confirmBtnText, { color: selectedSlot ? "#fff" : colors.mutedForeground }]}>
            {t("confirmBooking")}
          </Text>
          <Feather name="check" size={18} color={selectedSlot ? "#fff" : colors.mutedForeground} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingBottom: 20 },
  backBtn: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  step: { fontSize: 12, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.75)" },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },

  dateTabRow: { borderBottomWidth: 1 },
  dateTabContent: { paddingHorizontal: 16 },
  dateTab: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    borderBottomWidth: 2.5,
    borderBottomColor: "transparent",
    marginBottom: -1,
  },
  dateTabLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  dateTabDate: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },

  content: { paddingHorizontal: 20, paddingTop: 16 },
  dateInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
    flexWrap: "wrap",
  },
  dateInfoText: { fontSize: 14, fontFamily: "Inter_600SemiBold", flex: 1 },
  availBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  availBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },

  periodHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 12,
  },
  periodLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },

  slotsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  slot: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    minWidth: "28%",
    flex: 1,
  },
  slotText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  slotBusy: { fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 1 },

  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, gap: 10 },
  selectedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  selectedText: { fontSize: 13, fontFamily: "Inter_600SemiBold", flex: 1 },
  selectedPrice: { fontSize: 14, fontFamily: "Inter_700Bold" },
  confirmBtn: {
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  confirmBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
