import { pgEnum } from "drizzle-orm/pg-core";

export const languageEnum = pgEnum("language", ["EN", "AR"]);
export const fuelTypeEnum = pgEnum("fuel_type", ["PETROL", "DIESEL", "HYBRID", "ELECTRIC"]);
export const carTypeEnum = pgEnum("car_type", ["SEDAN", "SUV", "HATCHBACK", "PICKUP", "VAN", "COUPE", "CONVERTIBLE", "OTHER"]);
export const oilTypeEnum = pgEnum("oil_type", ["SYNTHETIC", "SEMI_SYNTHETIC", "MINERAL"]);
export const bookingStatusEnum = pgEnum("booking_status", ["PENDING", "ACCEPTED", "REJECTED", "IN_PROGRESS", "COMPLETED"]);
export const paymentMethodEnum = pgEnum("payment_method", ["CASH", "CARD"]);
export const commissionTypeEnum = pgEnum("commission_type", ["PERCENTAGE", "FIXED"]);
export const notificationChannelEnum = pgEnum("notification_channel", ["PUSH", "IN_APP", "WHATSAPP"]);
export const notificationEventEnum = pgEnum("notification_event", [
  "BOOKING_SUBMITTED", "BOOKING_ACCEPTED", "BOOKING_REJECTED",
  "QR_SCANNED", "PAYMENT_PROMPT", "SERVICE_COMPLETED", "SERVICE_NOT_COMPLETED",
  "ARRIVAL_REMINDER", "OIL_SUBSTITUTION_REQUEST", "OIL_SUBSTITUTION_APPROVED",
  "OIL_SUBSTITUTION_REJECTED", "RATING_REMINDER",
]);
export const regionalSpecEnum = pgEnum("regional_spec", ["GCC", "OTHER"]);
export const addOnServiceTypeEnum = pgEnum("add_on_service_type", [
  "OIL_FILTER_REPLACEMENT", "AC_FILTER_REPLACEMENT", "COMPUTERISED_ENGINE_CHECK", "OTHER",
]);
export const adminRoleEnum = pgEnum("admin_role", ["SUPER_ADMIN", "OPS_ADMIN", "SUPPORT_ADMIN"]);
