import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BookingCard from "../../components/BookingCard";
import { useApp } from "../../context/AppContext";
import { useLanguage } from "../../context/LanguageContext";
import { useColors } from "../../hooks/useColors";
import { useRTL } from "../../hooks/useRTL";

const FILTER_KEYS = ["All", "Pending", "Accepted", "InProgress", "Completed", "Rejected"] as const;

export default function BookingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { bookings } = useApp();
  const { t, isRTL } = useLanguage();
  const rtl = useRTL();
  const [filter, setFilter] = useState<string>("All");

  const filtered = filter === "All" ? bookings : bookings.filter((b) => b.status === filter);

  const filterLabel = (key: string) => {
    const map: Record<string, string> = {
      All: t("filterAll"),
      Pending: t("filterPending"),
      Accepted: t("filterAccepted"),
      InProgress: t("filterInProgress"),
      Completed: t("filterCompleted"),
      Rejected: t("filterRejected"),
    };
    return map[key] ?? key;
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.primary }]}>
        <Text style={[styles.title, { textAlign: rtl.textAlign }]}>{t("myBookings")}</Text>
        <Text style={[styles.count, { textAlign: rtl.textAlign }]}>{bookings.length} {t("total")}</Text>
      </View>

      <View style={[styles.filterWrap, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <FlatList
          data={FILTER_KEYS}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.filters, isRTL && { flexDirection: "row-reverse" }]}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterBtn,
                { backgroundColor: filter === item ? colors.primary : colors.muted },
              ]}
              onPress={() => setFilter(item)}
            >
              <Text
                style={[
                  styles.filterText,
                  { color: filter === item ? colors.primaryForeground : colors.mutedForeground },
                ]}
              >
                {filterLabel(item)}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item}
        />
      </View>

      <FlatList
        data={filtered}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 100 },
          filtered.length === 0 && styles.empty,
        ]}
        renderItem={({ item }) => <BookingCard booking={item} />}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.muted }]}>
              <Feather name="calendar" size={32} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{t("noBookingsYet")}</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {filter === "All"
                ? t("bookFirstOilChange")
                : t("noBookingsFiltered")}
            </Text>
            {filter === "All" && (
              <TouchableOpacity
                style={[styles.bookBtn, { backgroundColor: colors.primary }]}
                onPress={() => router.push("/(tabs)")}
              >
                <Text style={[styles.bookBtnText, { color: colors.primaryForeground }]}>
                  {t("bookNow")}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#fff" },
  count: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.7)", marginTop: 2 },
  filterWrap: { borderBottomWidth: 1 },
  filters: { paddingHorizontal: 20, paddingVertical: 12, gap: 8 },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  filterText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  list: { padding: 20 },
  empty: { flex: 1, justifyContent: "center" },
  emptyState: { alignItems: "center", gap: 12, paddingTop: 60 },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 32 },
  bookBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  bookBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  bookNow: {},
});
