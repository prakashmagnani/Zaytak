import { pgTable, text, boolean, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { regionalSpecEnum } from "./enums";

export const vehicleMastersTable = pgTable("vehicle_masters", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  make: text("make").notNull(),
  model: text("model").notNull(),
  trim: text("trim"),
  regionalSpec: regionalSpecEnum("regional_spec").notNull().default("GCC"),
  engineOilLitres: numeric("engine_oil_litres", { precision: 4, scale: 2 }).notNull().default("4.00"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertVehicleMasterSchema = createInsertSchema(vehicleMastersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type VehicleMaster = typeof vehicleMastersTable.$inferSelect;
export type InsertVehicleMaster = z.infer<typeof insertVehicleMasterSchema>;
