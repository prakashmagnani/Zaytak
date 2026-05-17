import { Router } from "express";
import { db, serviceProvidersTable, addOnServicesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

function formatProvider(p: typeof serviceProvidersTable.$inferSelect) {
  return {
    id: p.id,
    name: p.name,
    address: p.address,
    rating: Number(p.defaultRating),
    reviewCount: p.reviewCount,
    operatingHours: `${p.workingHoursStart} – ${p.workingHoursEnd}`,
    distance: p.distanceKm,
    lat: Number(p.latitude),
    lng: Number(p.longitude),
    isOpen: p.isShopOpen && p.isEnabled,
    basePrice: Number(p.basePrice),
    totalLitres: p.totalLitres,
  };
}

router.get("/providers", async (_req, res) => {
  const rows = await db.select().from(serviceProvidersTable).where(eq(serviceProvidersTable.isEnabled, true));
  res.json(rows.map(formatProvider));
});

router.get("/providers/:id", async (req, res) => {
  const [provider] = await db
    .select()
    .from(serviceProvidersTable)
    .where(eq(serviceProvidersTable.id, req.params.id as string))
    .limit(1);
  if (!provider) {
    res.status(404).json({ error: "Provider not found" });
    return;
  }
  res.json(formatProvider(provider));
});

router.get("/addons", async (_req, res) => {
  const rows = await db.select().from(addOnServicesTable).where(eq(addOnServicesTable.isActive, true));
  res.json(
    rows.map((a) => ({
      id: a.id,
      name: a.name,
      price: Number(a.globalPrice),
    }))
  );
});

export default router;
