import { pgTable, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { fuelTypeEnum, carTypeEnum } from "./enums";
import { customersTable } from "./customers";
import { vehicleMastersTable } from "./vehicle_masters";

export const vehiclesTable = pgTable("vehicles", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  customerId: text("customer_id").notNull().references(() => customersTable.id, { onDelete: "cascade" }),
  vehicleMasterId: text("vehicle_master_id").references(() => vehicleMastersTable.id),
  vehicleName: text("vehicle_name").notNull(),
  fuelType: fuelTypeEnum("fuel_type").notNull().default("PETROL"),
  carType: carTypeEnum("car_type").notNull().default("SEDAN"),
  brand: text("brand").notNull(),
  modelYear: integer("model_year").notNull(),
  plateNumber: text("plate_number").notNull(),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertVehicleSchema = createInsertSchema(vehiclesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type Vehicle = typeof vehiclesTable.$inferSelect;
export type InsertVehicle = z.infer<typeof insertVehicleSchema>;
