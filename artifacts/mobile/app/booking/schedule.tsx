import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBookingFlow } from "../../context/BookingFlowContext";
import { generateTimeSlots } from "../../data/mockData";
import { useColors } from "../../hooks/useColors";

export default function ScheduleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { flow, setSlot, totalAmount } = useBookingFlow();
  const [dayOffset, setDayOffset] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const today = new Date();
  const selectedDate = new Date(today);
  selectedDate.setDate(today.getDate() + dayOffset);

  const dateLabel = dayOffset === 0 ? "Today" : "Tomorrow";
  const dateStr = selectedDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const slots = generateTimeSlots(selectedDate);

  const bookedSlots = ["9:00 AM", "10:30 AM", "2:00 PM"];
  const isBooked = (slot: string) => bookedSlots.includes(slot);
  const currentHour = new Date().getHours();
  const isPast = (slot: string) => {
    if (dayOffset > 0) return false;
    const hour = parseInt(slot.split(":")[0]);
    const isPM = slot.includes("PM");
    const h = isPM && hour !== 12 ? hour + 12 : !isPM && hour === 12 ? 0 : hour;
    return h <= currentHour;
  };

  const availableSlots = slots.filter((s) => !isBooked(s) && !isPast(s));

  const handleContinue = () => {
    if (!selectedSlot) return;
    const fullSlot = `${dateLabel}, ${dateStr} at ${selectedSlot}`;
    setSlot(fullSlot);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/booking/confirmation");
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.primary }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          onPress={() => router.back()}
        >
          <Feather name="arrow-left" size={18} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.step}>Step 5 of 5</Text>
          <Text style={styles.title}>Choose Time Slot</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 130 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Day selector */}
        <View style={styles.dayToggle}>
          {[0, 1].map((offset) => {
            const d = new Date();
            d.setDate(d.getDate() + offset);
            const label = offset === 0 ? "Today" : "Tomorrow";
            const ds = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
            const active = dayOffset === offset;
            return (
              <TouchableOpacity
                key={offset}
                style={[
                  styles.dayBtn,
                  { backgroundColor: active ? colors.primary : colors.card, borderColor: active ? colors.primary : colors.border },
                ]}
                onPress={() => { setDayOffset(offset); setSelectedSlot(null); }}
              >
                <Text style={[styles.dayLabel, { color: active ? "#fff" : colors.foreground }]}>{label}</Text>
                <Text style={[styles.dayDate, { color: active ? "rgba(255,255,255,0.75)" : colors.mutedForeground }]}>{ds}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.slotsLabel, { color: colors.foreground }]}>
          Available Slots — {dateStr}
        </Text>
        <Text style={[styles.slotsCount, { color: colors.mutedForeground }]}>
          {availableSlots.length} slots available
        </Text>

        <View style={styles.slotsGrid}>
          {slots.map((slot) => {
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
                    opacity: disabled ? 0.5 : 1,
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
                  <Text style={[styles.slotBusy, { color: colors.mutedForeground }]}>Booked</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16, backgroundColor: colors.background, borderTopColor: colors.border }]}>
        {selectedSlot && (
          <View style={[styles.selectedRow, { backgroundColor: colors.primaryLight }]}>
            <Feather name="clock" size={14} color={colors.primary} />
            <Text style={[styles.selectedText, { color: colors.primary }]}>
              {dateLabel} at {selectedSlot} • SAR {totalAmount}
            </Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.confirmBtn, { backgroundColor: selectedSlot ? colors.primary : colors.muted }]}
          onPress={handleContinue}
          disabled={!selectedSlot}
        >
          <Text style={[styles.confirmBtnText, { color: selectedSlot ? "#fff" : colors.mutedForeground }]}>
            Confirm Booking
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
  content: { padding: 20, gap: 12 },
  dayToggle: { flexDirection: "row", gap: 12, marginBottom: 8 },
  dayBtn: { flex: 1, padding: 14, borderRadius: 14, borderWidth: 1.5, alignItems: "center" },
  dayLabel: { fontSize: 15, fontFamily: "Inter_700Bold" },
  dayDate: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 3 },
  slotsLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  slotsCount: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: -6 },
  slotsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 4 },
  slot: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    minWidth: "28%",
    flex: 1,
  },
  slotText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  slotBusy: { fontSize: 10, fontFamily: "Inter_400Regular", marginTop: 2 },
  footer: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, gap: 10 },
  selectedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  selectedText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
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
