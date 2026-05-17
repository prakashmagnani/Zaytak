import { pgTable, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { vehiclesTable } from "./vehicles";
import { providersTable } from "./providers";

export const bookingsTable = pgTable("bookings", {
  id: text("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  vehicleId: integer("vehicle_id").notNull().references(() => vehiclesTable.id),
  providerId: integer("provider_id").notNull().references(() => providersTable.id),
  oilBrand: text("oil_brand").notNull(),
  oilGrade: text("oil_grade").notNull(),
  oilQuantity: text("oil_quantity").notNull(),
  oilPrice: integer("oil_price").notNull(),
  slot: text("slot").notNull(),
  status: text("status").notNull().default("Pending"),
  totalAmount: integer("total_amount").notNull(),
  paymentMethod: text("payment_method"),
  isRated: boolean("is_rated").notNull().default(false),
  substituteOilBrand: text("substitute_oil_brand"),
  substituteOilGrade: text("substitute_oil_grade"),
  substituteOilPrice: integer("substitute_oil_price"),
  substituteOilApproved: boolean("substitute_oil_approved"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const bookingAddonsTable = pgTable("booking_addons", {
  id: text("id").primaryKey(),
  bookingId: text("booking_id").notNull().references(() => bookingsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  price: integer("price").notNull(),
});

export const ratingsTable = pgTable("ratings", {
  id: text("id").primaryKey(),
  bookingId: text("booking_id").notNull().references(() => bookingsTable.id),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  providerId: integer("provider_id").notNull().references(() => providersTable.id),
  stars: integer("stars").notNull(),
  review: text("review"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookingsTable);
export type Booking = typeof bookingsTable.$inferSelect;
export type BookingAddon = typeof bookingAddonsTable.$inferSelect;
export type Rating = typeof ratingsTable.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
