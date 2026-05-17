import { pgTable, text, boolean, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { addOnServiceTypeEnum } from "./enums";

export const addOnServicesTable = pgTable("add_on_services", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  serviceType: addOnServiceTypeEnum("service_type").notNull().default("OTHER"),
  description: text("description"),
  globalPrice: numeric("global_price", { precision: 10, scale: 2 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertAddOnServiceSchema = createInsertSchema(addOnServicesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type AddOnService = typeof addOnServicesTable.$inferSelect;
export type InsertAddOnService = z.infer<typeof insertAddOnServiceSchema>;
