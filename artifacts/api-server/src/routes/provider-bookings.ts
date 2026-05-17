import { Router } from "express";
import {
  db,
  bookingsTable,
  bookingAddOnsTable,
  qrCodesTable,
  oilSubstitutionsTable,
  ratingsTable,
  serviceProvidersTable,
  vehiclesTable,
  customersTable,
  oilMastersTable,
  bookingAuditLogsTable,
} from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireProvider } from "../middleware/auth";

const router = Router();

async function fetchProviderBooking(bookingId: string) {
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, bookingId)).limit(1);
  if (!booking) return null;

  const addons = await db.select().from(bookingAddOnsTable).where(eq(bookingAddOnsTable.bookingId, bookingId));
  const [sub] = await db.select().from(oilSubstitutionsTable).where(eq(oilSubstitutionsTable.bookingId, bookingId)).limit(1);
  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, booking.customerId)).limit(1);
  const [vehicle] = await db.select().from(vehiclesTable).where(eq(vehiclesTable.id, booking.vehicleId)).limit(1);
  const [rating] = await db.select().from(ratingsTable).where(eq(ratingsTable.bookingId, bookingId)).limit(1);

  return {
    id: booking.id,
    customerName: customer?.name ?? "Customer",
    customerPhone: customer?.mobileNumber ?? "",
    vehicleBrand: vehicle?.brand ?? "",
    vehicleModel: vehicle?.vehicleName ?? "",
    vehicleYear: vehicle?.modelYear ?? 0,
    vehiclePlate: vehicle?.plateNumber ?? "",
    fuelType: vehicle?.fuelType ?? "PETROL",
    oilBrand: booking.oilBrandSnapshot,
    oilGrade: booking.oilGradeSnapshot,
    oilType: "Synthetic",
    addOns: addons.map((a) => a.nameSnapshot),
    scheduledDate: booking.slotLabel.split(",")[0]?.trim() ?? "",
    scheduledTime: booking.slotLabel.split(",")[1]?.trim() ?? "",
    address: customer?.address ?? "",
    landmark: customer?.landmark ?? undefined,
    totalPrice: Number(booking.totalAmount),
    status: booking.status,
    createdAt: booking.createdAt.toISOString(),
    paymentMethod: booking.paymentMethod ?? undefined,
    proposedSubstitute: sub
      ? {
          oilBrand: sub.alternativeBrandSnapshot,
          oilGrade: sub.alternativeGradeSnapshot,
          reason: "Stock substitution",
          status: sub.customerApproved === true ? "Approved" : sub.customerApproved === false ? "Declined" : "Pending",
        }
      : undefined,
    rating: rating ? { stars: Number(rating.stars), comment: rating.feedback ?? "" } : undefined,
  };
}

router.get("/provider/me", requireProvider, (req, res) => {
  const p = req.provider!;
  res.json({
    id: p.id,
    name: p.name,
    address: p.address,
    contactMobile: p.contactMobile,
    rating: Number(p.defaultRating),
    reviewCount: p.reviewCount,
    isShopOpen: p.isShopOpen,
  });
});

router.get("/provider/bookings", requireProvider, async (req, res) => {
  const rows = await db
    .select()
    .from(bookingsTable)
    .where(eq(bookingsTable.providerId, req.providerId!))
    .orderBy(desc(bookingsTable.createdAt));
  const full = await Promise.all(rows.map((r) => fetchProviderBooking(r.id)));
  res.json(full.filter(Boolean));
});

router.patch("/provider/bookings/:id/status", requireProvider, async (req, res) => {
  const { status, paymentMethod } = req.body as { status: string; paymentMethod?: string };
  const id = req.params.id as string;
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
  if (!booking || booking.providerId !== req.providerId) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const now = new Date();
  const updates: Record<string, unknown> = { status };
  if (status === "ACCEPTED") updates.acceptedAt = now;
  if (status === "REJECTED") updates.rejectedAt = now;
  if (status === "IN_PROGRESS") {
    updates.serviceStartedAt = now;
    if (paymentMethod) {
      updates.paymentMethod = paymentMethod;
      updates.paymentConfirmed = true;
    }
  }
  if (status === "COMPLETED") updates.completedAt = now;

  await db.update(bookingsTable).set(updates as any).where(eq(bookingsTable.id, id));

  await db.insert(bookingAuditLogsTable).values({
    bookingId: id,
    action: `STATUS_CHANGED_${status}`,
    actor: "PROVIDER",
    actorId: req.providerId!,
    before: booking.status,
    after: status,
  });

  const full = await fetchProviderBooking(id);
  res.json(full);
});

router.post("/provider/bookings/:id/substitute", requireProvider, async (req, res) => {
  const { altBrand, altGrade, altOilMasterId, newPrice } = req.body as {
    altBrand: string;
    altGrade: string;
    altOilMasterId?: string;
    newPrice: number;
  };
  const id = req.params.id as string;
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
  if (!booking || booking.providerId !== req.providerId) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  await db.insert(oilSubstitutionsTable).values({
    bookingId: id,
    originalOilId: booking.oilMasterId,
    alternativeOilId: altOilMasterId ?? booking.oilMasterId,
    originalBrandSnapshot: booking.oilBrandSnapshot,
    originalGradeSnapshot: booking.oilGradeSnapshot,
    alternativeBrandSnapshot: altBrand,
    alternativeGradeSnapshot: altGrade,
    originalPrice: booking.baseOilPrice,
    updatedPrice: String(newPrice),
    proposedByProvider: req.providerId!,
  });

  res.json({ ok: true });
});

export default router;
