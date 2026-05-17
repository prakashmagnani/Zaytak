import { pgTable, text, boolean, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { bookingStatusEnum, paymentMethodEnum } from "./enums";
import { customersTable } from "./customers";
import { vehiclesTable } from "./vehicles";
import { serviceProvidersTable } from "./providers";
import { oilMastersTable } from "./oils";
import { addOnServicesTable } from "./add_on_services";

export const bookingsTable = pgTable("bookings", {
  id: text("id").primaryKey(),
  customerId: text("customer_id").notNull().references(() => customersTable.id),
  vehicleId: text("vehicle_id").notNull().references(() => vehiclesTable.id),
  providerId: text("provider_id").notNull().references(() => serviceProvidersTable.id),
  slotId: text("slot_id").notNull().unique(),
  slotLabel: text("slot_label").notNull(),
  oilMasterId: text("oil_master_id").notNull().references(() => oilMastersTable.id),
  oilBrandSnapshot: text("oil_brand_snapshot").notNull(),
  oilGradeSnapshot: text("oil_grade_snapshot").notNull(),
  oilQuantitySnapshot: text("oil_quantity_snapshot").notNull(),
  baseOilPrice: numeric("base_oil_price", { precision: 10, scale: 2 }).notNull(),
  addOnsTotal: numeric("add_ons_total", { precision: 10, scale: 2 }).notNull().default("0"),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
  status: bookingStatusEnum("status").notNull().default("PENDING"),
  paymentMethod: paymentMethodEnum("payment_method"),
  paymentConfirmed: boolean("payment_confirmed").notNull().default(false),
  isRated: boolean("is_rated").notNull().default(false),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }),
  rejectedAt: timestamp("rejected_at", { withTimezone: true }),
  serviceStartedAt: timestamp("service_started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const bookingAddOnsTable = pgTable("booking_add_ons", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  bookingId: text("booking_id").notNull().references(() => bookingsTable.id, { onDelete: "cascade" }),
  addOnServiceId: text("add_on_service_id").references(() => addOnServicesTable.id),
  nameSnapshot: text("name_snapshot").notNull(),
  priceSnapshot: numeric("price_snapshot", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const oilSubstitutionsTable = pgTable("oil_substitutions", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  bookingId: text("booking_id").notNull().unique().references(() => bookingsTable.id),
  originalOilId: text("original_oil_id").references(() => oilMastersTable.id),
  alternativeOilId: text("alternative_oil_id").references(() => oilMastersTable.id),
  originalBrandSnapshot: text("original_brand_snapshot").notNull(),
  originalGradeSnapshot: text("original_grade_snapshot").notNull(),
  alternativeBrandSnapshot: text("alternative_brand_snapshot").notNull(),
  alternativeGradeSnapshot: text("alternative_grade_snapshot").notNull(),
  originalPrice: numeric("original_price", { precision: 10, scale: 2 }).notNull(),
  updatedPrice: numeric("updated_price", { precision: 10, scale: 2 }).notNull(),
  proposedAt: timestamp("proposed_at", { withTimezone: true }).notNull().defaultNow(),
  proposedByProvider: text("proposed_by_provider").notNull(),
  customerApproved: boolean("customer_approved"),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  rejectedAt: timestamp("rejected_at", { withTimezone: true }),
});

export const qrCodesTable = pgTable("qr_codes", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  bookingId: text("booking_id").notNull().unique().references(() => bookingsTable.id),
  token: text("token").notNull().unique(),
  isUsed: boolean("is_used").notNull().default(false),
  scannedAt: timestamp("scanned_at", { withTimezone: true }),
  scannedBy: text("scanned_by"),
  generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const ratingsTable = pgTable("ratings", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  bookingId: text("booking_id").notNull().unique().references(() => bookingsTable.id),
  customerId: text("customer_id").notNull().references(() => customersTable.id),
  providerId: text("provider_id").notNull().references(() => serviceProvidersTable.id),
  stars: text("stars").notNull(),
  feedback: text("feedback"),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
});

export const bookingAuditLogsTable = pgTable("booking_audit_logs", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  bookingId: text("booking_id").notNull().references(() => bookingsTable.id),
  action: text("action").notNull(),
  actor: text("actor").notNull(),
  actorId: text("actor_id"),
  before: text("before"),
  after: text("after"),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ createdAt: true, updatedAt: true, submittedAt: true });
export type Booking = typeof bookingsTable.$inferSelect;
export type BookingAddOn = typeof bookingAddOnsTable.$inferSelect;
export type OilSubstitution = typeof oilSubstitutionsTable.$inferSelect;
export type QrCode = typeof qrCodesTable.$inferSelect;
export type Rating = typeof ratingsTable.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
