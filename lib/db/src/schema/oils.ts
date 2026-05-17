import { pgTable, text, boolean, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { oilTypeEnum } from "./enums";

export const oilMastersTable = pgTable("oil_masters", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  brand: text("brand").notNull(),
  grade: text("grade").notNull(),
  oilType: oilTypeEnum("oil_type").notNull(),
  quantity: numeric("quantity", { precision: 5, scale: 2 }).notNull(),
  basePrice: numeric("base_price", { precision: 10, scale: 2 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const vehicleMasterOilMapsTable = pgTable("vehicle_master_oil_maps", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  vehicleMasterId: text("vehicle_master_id").notNull(),
  oilMasterId: text("oil_master_id").notNull().references(() => oilMastersTable.id),
  isPrimary: boolean("is_primary").notNull().default(false),
});

export const insertOilMasterSchema = createInsertSchema(oilMastersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type OilMaster = typeof oilMastersTable.$inferSelect;
export type InsertOilMaster = z.infer<typeof insertOilMasterSchema>;
