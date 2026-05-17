import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Vehicle } from "../context/AppContext";
import { useColors } from "../hooks/useColors";
import { useRTL } from "../hooks/useRTL";

interface Props {
  vehicle: Vehicle;
  selected?: boolean;
  onSelect?: () => void;
  onDelete?: () => void;
  onEdit?: () => void;
  selectable?: boolean;
}

const FUEL_ICONS: Record<string, string> = {
  Petrol: "droplet",
  Diesel: "zap",
  Hybrid: "battery-charging",
};

export default function VehicleCard({ vehicle, selected, onSelect, onDelete, onEdit, selectable }: Props) {
  const colors = useColors();
  const rtl = useRTL();

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: selected ? colors.primary : colors.border,
          borderWidth: selected ? 2 : 1,
          flexDirection: rtl.row,
        },
      ]}
      onPress={onSelect}
      activeOpacity={0.8}
    >
      <View style={[styles.left, { flexDirection: rtl.row }]}>
        {selectable && (
          <View
            style={[
              styles.radio,
              {
                borderColor: selected ? colors.primary : colors.mutedForeground,
                backgroundColor: selected ? colors.primary : "transparent",
              },
            ]}
          >
            {selected && <View style={[styles.radioDot, { backgroundColor: colors.primaryForeground }]} />}
          </View>
        )}
        <View style={[styles.iconCircle, { backgroundColor: colors.primaryLight }]}>
          <Feather name="truck" size={20} color={colors.primary} />
        </View>
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.foreground, textAlign: rtl.textAlign }]} numberOfLines={1}>
            {vehicle.name || `${vehicle.brand} ${vehicle.model}`}
          </Text>
          <Text style={[styles.detail, { color: colors.mutedForeground, textAlign: rtl.textAlign }]}>
            {vehicle.brand} • {vehicle.year} • {vehicle.plateNumber}
          </Text>
          <View style={[styles.tags, { flexDirection: rtl.row }]}>
            <View style={[styles.tag, { backgroundColor: colors.accentLight }]}>
              <Feather
                name={(FUEL_ICONS[vehicle.fuelType] as any) || "droplet"}
                size={10}
                color={colors.accent}
              />
              <Text style={[styles.tagText, { color: colors.warning }]}>{vehicle.fuelType}</Text>
            </View>
            <View style={[styles.tag, { backgroundColor: colors.muted }]}>
              <Text style={[styles.tagText, { color: colors.mutedForeground }]}>{vehicle.carType}</Text>
            </View>
            {vehicle.vehicleMasterId && (
              <View style={[styles.tag, { backgroundColor: colors.primaryLight }]}>
                <Feather name="check-circle" size={9} color={colors.primary} />
                <Text style={[styles.tagText, { color: colors.primary }]}>Catalog</Text>
              </View>
            )}
          </View>
        </View>
      </View>

      {(onEdit || onDelete) && (
        <View style={[styles.actions, { flexDirection: rtl.row }]}>
          {onEdit && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.primaryLight }]}
              onPress={onEdit}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Feather name="edit-2" size={15} color={colors.primary} />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.muted }]}
              onPress={onDelete}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Feather name="trash-2" size={15} color={colors.destructive} />
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  left: {
    alignItems: "center",
    flex: 1,
    gap: 10,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  detail: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  tags: {
    gap: 6,
    marginTop: 2,
    flexWrap: "wrap",
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  actions: {
    gap: 6,
    marginLeft: 8,
  },
  actionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
});
