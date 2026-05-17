import { pgTable, text, boolean, timestamp, integer } from "drizzle-orm/pg-core";
import { notificationChannelEnum, notificationEventEnum } from "./enums";
import { customersTable } from "./customers";
import { serviceProvidersTable } from "./providers";

export const notificationsTable = pgTable("notifications", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  event: notificationEventEnum("event").notNull(),
  channel: notificationChannelEnum("channel").notNull(),
  bookingId: text("booking_id"),
  customerId: text("customer_id").references(() => customersTable.id),
  providerId: text("provider_id").references(() => serviceProvidersTable.id),
  payload: text("payload").notNull().default("{}"),
  isDelivered: boolean("is_delivered").notNull().default(false),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  failureReason: text("failure_reason"),
  retryCount: integer("retry_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Notification = typeof notificationsTable.$inferSelect;
