import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const oilBrandsTable = pgTable("oil_brands", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const oilGradesTable = pgTable("oil_grades", {
  id: serial("id").primaryKey(),
  brandId: integer("brand_id").notNull().references(() => oilBrandsTable.id, { onDelete: "cascade" }),
  slug: text("slug").notNull().unique(),
  grade: text("grade").notNull(),
  type: text("type").notNull(),
  quantity: text("quantity").notNull(),
  price: integer("price").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertOilBrandSchema = createInsertSchema(oilBrandsTable).omit({ id: true, createdAt: true });
export const insertOilGradeSchema = createInsertSchema(oilGradesTable).omit({ id: true, createdAt: true });
export type OilBrand = typeof oilBrandsTable.$inferSelect;
export type OilGrade = typeof oilGradesTable.$inferSelect;
export type InsertOilBrand = z.infer<typeof insertOilBrandSchema>;
export type InsertOilGrade = z.infer<typeof insertOilGradeSchema>;
