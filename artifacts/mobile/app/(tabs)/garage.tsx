import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import VehicleCard from "../../components/VehicleCard";
import { useApp } from "../../context/AppContext";
import { useLanguage } from "../../context/LanguageContext";
import { useColors } from "../../hooks/useColors";
import { useRTL } from "../../hooks/useRTL";

export default function GarageScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { vehicles, removeVehicle } = useApp();
  const { t } = useLanguage();
  const rtl = useRTL();

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      t("removeVehicle"),
      `${t("remove")} ${name}?`,
      [
        { text: t("cancel"), style: "cancel" },
        {
          text: t("remove"),
          style: "destructive",
          onPress: async () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            await removeVehicle(id);
          },
        },
      ]
    );
  };

  const handleEdit = (id: string) => {
    Haptics.selectionAsync();
    router.push(`/vehicle/edit?id=${id}`);
  };

  const vehicleCountLabel = vehicles.length === 1
    ? `${vehicles.length} ${t("vehicleRegistered")}`
    : `${vehicles.length} ${t("vehiclesRegistered")}`;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 16, backgroundColor: colors.primary, flexDirection: rtl.row }]}>
        <View>
          <Text style={[styles.title, { textAlign: rtl.textAlign }]}>{t("garage")}</Text>
          <Text style={[styles.subtitle, { textAlign: rtl.textAlign }]}>{vehicleCountLabel}</Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}
          onPress={() => router.push("/vehicle/add")}
        >
          <Feather name="plus" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={vehicles}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 100 },
          vehicles.length === 0 && styles.emptyList,
        ]}
        renderItem={({ item }) => (
          <VehicleCard
            vehicle={item}
            onEdit={() => handleEdit(item.id)}
            onDelete={() => handleDelete(item.id, item.name || `${item.brand} ${item.model}`)}
          />
        )}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.muted }]}>
              <Feather name="truck" size={40} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{t("noVehiclesYet")}</Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>{t("addCarToStart")}</Text>
            <TouchableOpacity
              style={[styles.addVehicleBtn, { backgroundColor: colors.primary }]}
              onPress={() => router.push("/vehicle/add")}
            >
              <Feather name="plus" size={16} color="#fff" />
              <Text style={styles.addVehicleBtnText}>{t("addVehicle")}</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  title: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#fff" },
  subtitle: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.75)", marginTop: 2 },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  list: { padding: 20 },
  emptyList: { flex: 1, justifyContent: "center" },
  emptyState: { alignItems: "center", gap: 12, paddingTop: 60 },
  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: { fontSize: 20, fontFamily: "Inter_600SemiBold" },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingHorizontal: 32,
    lineHeight: 22,
  },
  addVehicleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 8,
  },
  addVehicleBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
});
