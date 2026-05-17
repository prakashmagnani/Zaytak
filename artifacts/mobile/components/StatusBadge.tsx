import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Booking } from "../context/AppContext";

type Status = Booking["status"];

const CONFIG: Record<Status, { label: string; color: string; bg: string; icon: string }> = {
  Pending:    { label: "Pending",     color: "#D97706", bg: "#FEF3C7", icon: "clock" },
  PENDING:    { label: "Pending",     color: "#D97706", bg: "#FEF3C7", icon: "clock" },
  Accepted:   { label: "Accepted",    color: "#16A34A", bg: "#DCFCE7", icon: "check-circle" },
  ACCEPTED:   { label: "Accepted",    color: "#16A34A", bg: "#DCFCE7", icon: "check-circle" },
  Rejected:   { label: "Rejected",    color: "#DC2626", bg: "#FEE2E2", icon: "x-circle" },
  REJECTED:   { label: "Rejected",    color: "#DC2626", bg: "#FEE2E2", icon: "x-circle" },
  InProgress: { label: "In Progress", color: "#2563EB", bg: "#DBEAFE", icon: "activity" },
  IN_PROGRESS:{ label: "In Progress", color: "#2563EB", bg: "#DBEAFE", icon: "activity" },
  Completed:  { label: "Completed",   color: "#1A6B35", bg: "#E8F5E9", icon: "check-square" },
  COMPLETED:  { label: "Completed",   color: "#1A6B35", bg: "#E8F5E9", icon: "check-square" },
};

export default function StatusBadge({ status, large }: { status: Status; large?: boolean }) {
  const cfg = CONFIG[status];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: cfg.bg },
        large && styles.large,
      ]}
    >
      <Feather name={cfg.icon as any} size={large ? 16 : 12} color={cfg.color} />
      <Text style={[styles.text, { color: cfg.color }, large && styles.largeText]}>
        {cfg.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  large: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  text: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  largeText: { fontSize: 15 },
});
