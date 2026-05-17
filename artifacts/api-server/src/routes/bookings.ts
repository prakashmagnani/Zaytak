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
  oilMastersTable,
  customersTable,
  bookingAuditLogsTable,
} from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireCustomer } from "../middleware/auth";

const router = Router();

function makeBookingId() {
  return "ZYT-" + Math.random().toString(36).toUpperCase().slice(2, 8);
}

async function fetchFullBooking(bookingId: string) {
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, bookingId)).limit(1);
  if (!booking) return null;

  const addons = await db.select().from(bookingAddOnsTable).where(eq(bookingAddOnsTable.bookingId, bookingId));
  const [qr] = await db.select().from(qrCodesTable).where(eq(qrCodesTable.bookingId, bookingId)).limit(1);
  const [sub] = await db
    .select()
    .from(oilSubstitutionsTable)
    .where(eq(oilSubstitutionsTable.bookingId, bookingId))
    .limit(1);
  const [provider] = await db
    .select()
    .from(serviceProvidersTable)
    .where(eq(serviceProvidersTable.id, booking.providerId))
    .limit(1);
  const [vehicle] = await db
    .select()
    .from(vehiclesTable)
    .where(eq(vehiclesTable.id, booking.vehicleId))
    .limit(1);

  return {
    id: booking.id,
    vehicle: vehicle
      ? {
          id: vehicle.id,
          name: vehicle.vehicleName,
          brand: vehicle.brand,
          model: vehicle.vehicleName,
          year: String(vehicle.modelYear),
          plateNumber: vehicle.plateNumber,
          fuelType: vehicle.fuelType,
          carType: vehicle.carType,
        }
      : null,
    oilBrand: booking.oilBrandSnapshot,
    oilGrade: booking.oilGradeSnapshot,
    oilQuantity: booking.oilQuantitySnapshot,
    oilPrice: Number(booking.baseOilPrice),
    addons: addons.map((a) => ({ id: a.id, name: a.nameSnapshot, price: Number(a.priceSnapshot) })),
    provider: provider
      ? {
          id: provider.id,
          name: provider.name,
          address: provider.address,
          rating: Number(provider.defaultRating),
          operatingHours: `${provider.workingHoursStart} – ${provider.workingHoursEnd}`,
          distance: provider.distanceKm,
          lat: Number(provider.latitude),
          lng: Number(provider.longitude),
        }
      : null,
    slot: booking.slotLabel,
    status: booking.status,
    qrCode: qr?.token ?? booking.id,
    paymentMethod: booking.paymentMethod,
    totalAmount: Number(booking.totalAmount),
    createdAt: booking.createdAt.toISOString(),
    isRated: booking.isRated,
    substituteOil: sub
      ? {
          brand: sub.alternativeBrandSnapshot,
          grade: sub.alternativeGradeSnapshot,
          price: Number(sub.updatedPrice),
          approved: sub.customerApproved ?? undefined,
        }
      : undefined,
  };
}

router.get("/bookings", requireCustomer, async (req, res) => {
  const rows = await db
    .select()
    .from(bookingsTable)
    .where(eq(bookingsTable.customerId, req.customerId!))
    .orderBy(desc(bookingsTable.createdAt));

  const full = await Promise.all(rows.map((r) => fetchFullBooking(r.id)));
  res.json(full.filter(Boolean));
});

router.get("/bookings/:id", requireCustomer, async (req, res) => {
  const full = await fetchFullBooking(req.params.id as string);
  if (!full) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  if ((full as any).vehicle === null) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }
  res.json(full);
});

router.post("/bookings", requireCustomer, async (req, res) => {
  const { vehicleId, providerId, oilMasterId, oilBrand, oilGrade, oilQuantity, oilPrice, addons, slot, totalAmount } =
    req.body as {
      vehicleId: string;
      providerId: string;
      oilMasterId: string;
      oilBrand: string;
      oilGrade: string;
      oilQuantity: string;
      oilPrice: number;
      addons: Array<{ id: string; name: string; price: number }>;
      slot: string;
      totalAmount: number;
    };

  const id = makeBookingId();
  const slotId = crypto.randomUUID();
  const addOnsTotal = addons.reduce((s, a) => s + a.price, 0);

  await db.insert(bookingsTable).values({
    id,
    customerId: req.customerId!,
    vehicleId,
    providerId,
    slotId,
    slotLabel: slot,
    oilMasterId,
    oilBrandSnapshot: oilBrand,
    oilGradeSnapshot: oilGrade,
    oilQuantitySnapshot: oilQuantity,
    baseOilPrice: String(oilPrice),
    addOnsTotal: String(addOnsTotal),
    totalAmount: String(totalAmount),
    status: "PENDING",
  });

  if (addons.length > 0) {
    await db.insert(bookingAddOnsTable).values(
      addons.map((a) => ({
        bookingId: id,
        addOnServiceId: a.id.length === 36 ? a.id : undefined,
        nameSnapshot: a.name,
        priceSnapshot: String(a.price),
      }))
    );
  }

  const qrToken = crypto.randomUUID();
  await db.insert(qrCodesTable).values({ bookingId: id, token: qrToken });

  await db.insert(bookingAuditLogsTable).values({
    bookingId: id,
    action: "BOOKING_CREATED",
    actor: "CUSTOMER",
    actorId: req.customerId!,
  });

  const full = await fetchFullBooking(id);
  res.status(201).json(full);
});

router.patch("/bookings/:id/payment", requireCustomer, async (req, res) => {
  const { method } = req.body as { method: "CASH" | "CARD" };
  const id = req.params.id as string;
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
  if (!booking || booking.customerId !== req.customerId) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  await db
    .update(bookingsTable)
    .set({ paymentMethod: method, paymentConfirmed: true, status: "IN_PROGRESS", serviceStartedAt: new Date() })
    .where(eq(bookingsTable.id, id));

  const full = await fetchFullBooking(id);
  res.json(full);
});

router.patch("/bookings/:id/simulate", requireCustomer, async (req, res) => {
  const { status } = req.body as { status: string };
  const id = req.params.id as string;
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
  if (!booking || booking.customerId !== req.customerId) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const updates: Record<string, unknown> = { status };
  if (status === "ACCEPTED") updates.acceptedAt = new Date();
  if (status === "REJECTED") updates.rejectedAt = new Date();
  if (status === "COMPLETED") updates.completedAt = new Date();

  await db.update(bookingsTable).set(updates as any).where(eq(bookingsTable.id, id));

  await db.insert(bookingAuditLogsTable).values({
    bookingId: id,
    action: `STATUS_CHANGED_${status}`,
    actor: "CUSTOMER",
    actorId: req.customerId!,
    before: booking.status,
    after: status,
  });

  const full = await fetchFullBooking(id);
  res.json(full);
});

router.post("/bookings/:id/rating", requireCustomer, async (req, res) => {
  const { stars, feedback } = req.body as { stars: number; feedback?: string };
  const id = req.params.id as string;
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
  if (!booking || booking.customerId !== req.customerId) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  await db.insert(ratingsTable).values({
    bookingId: booking.id,
    customerId: req.customerId!,
    providerId: booking.providerId,
    stars: String(stars),
    feedback,
  });
  await db.update(bookingsTable).set({ isRated: true }).where(eq(bookingsTable.id, id));
  res.json({ ok: true });
});

router.patch("/bookings/:id/substitute", requireCustomer, async (req, res) => {
  const { approved } = req.body as { approved: boolean };
  const id = req.params.id as string;
  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
  if (!booking || booking.customerId !== req.customerId) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const now = new Date();
  await db
    .update(oilSubstitutionsTable)
    .set({
      customerApproved: approved,
      approvedAt: approved ? now : undefined,
      rejectedAt: approved ? undefined : now,
    })
    .where(eq(oilSubstitutionsTable.bookingId, id));

  if (approved) {
    const [sub] = await db
      .select()
      .from(oilSubstitutionsTable)
      .where(eq(oilSubstitutionsTable.bookingId, id))
      .limit(1);
    if (sub) {
      await db
        .update(bookingsTable)
        .set({
          oilBrandSnapshot: sub.alternativeBrandSnapshot,
          oilGradeSnapshot: sub.alternativeGradeSnapshot,
          baseOilPrice: sub.updatedPrice,
          totalAmount: String(Number(booking.totalAmount) - Number(booking.baseOilPrice) + Number(sub.updatedPrice)),
        })
        .where(eq(bookingsTable.id, id));
    }
  }

  const full = await fetchFullBooking(id);
  res.json(full);
});

export default router;
