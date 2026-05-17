import { pgTable, text, boolean, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { commissionTypeEnum } from "./enums";

export const serviceProvidersTable = pgTable("service_providers", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  address: text("address").notNull(),
  latitude: numeric("latitude", { precision: 10, scale: 7 }).notNull(),
  longitude: numeric("longitude", { precision: 10, scale: 7 }).notNull(),
  contactPersonName: text("contact_person_name").notNull(),
  contactMobile: text("contact_mobile").notNull().unique(),
  defaultRating: numeric("default_rating", { precision: 3, scale: 2 }).notNull().default("4.50"),
  reviewCount: integer("review_count").notNull().default(0),
  workingHoursStart: text("working_hours_start").notNull().default("08:00"),
  workingHoursEnd: text("working_hours_end").notNull().default("20:00"),
  commissionType: commissionTypeEnum("commission_type").notNull().default("PERCENTAGE"),
  commissionPct: numeric("commission_pct", { precision: 5, scale: 2 }),
  commissionFixed: numeric("commission_fixed", { precision: 10, scale: 2 }),
  basePrice: numeric("base_price", { precision: 10, scale: 2 }).notNull().default("15000"),
  totalLitres: text("total_litres").notNull().default("4L"),
  distanceKm: text("distance_km").notNull().default("1.0 km"),
  isEnabled: boolean("is_enabled").notNull().default(true),
  isShopOpen: boolean("is_shop_open").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const providerCredentialsTable = pgTable("provider_credentials", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  providerId: text("provider_id").notNull().unique().references(() => serviceProvidersTable.id, { onDelete: "cascade" }),
  passwordHash: text("password_hash").notNull(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const providerAvailabilitySlotsTable = pgTable("provider_availability_slots", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  providerId: text("provider_id").notNull().references(() => serviceProvidersTable.id, { onDelete: "cascade" }),
  slotDate: text("slot_date").notNull(),
  slotTime: text("slot_time").notNull(),
  slotDurationMin: integer("slot_duration_min").notNull().default(30),
  bufferMinutes: integer("buffer_minutes").notNull().default(15),
  isBooked: boolean("is_booked").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const providerPerformanceSummariesTable = pgTable("provider_performance_summaries", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  providerId: text("provider_id").notNull().unique().references(() => serviceProvidersTable.id),
  totalBookings: integer("total_bookings").notNull().default(0),
  completedServices: integer("completed_services").notNull().default(0),
  rejectedBookings: integer("rejected_bookings").notNull().default(0),
  averageRating: numeric("average_rating", { precision: 3, scale: 2 }).notNull().default("0"),
  totalRevenue: numeric("total_revenue", { precision: 12, scale: 2 }).notNull().default("0"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertServiceProviderSchema = createInsertSchema(serviceProvidersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type ServiceProvider = typeof serviceProvidersTable.$inferSelect;
export type InsertServiceProvider = z.infer<typeof insertServiceProviderSchema>;
