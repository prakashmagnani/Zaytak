import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const addonsTable = pgTable("addons", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  price: integer("price").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAddonSchema = createInsertSchema(addonsTable).omit({ id: true, createdAt: true });
export type Addon = typeof addonsTable.$inferSelect;
export type InsertAddon = z.infer<typeof insertAddonSchema>;
