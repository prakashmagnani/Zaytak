import { Router } from "express";
import { db, oilMastersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/oils", async (_req, res) => {
  const oils = await db.select().from(oilMastersTable).where(eq(oilMastersTable.isActive, true));

  const brands: Record<string, { id: string; name: string; grades: object[] }> = {};
  for (const oil of oils) {
    if (!brands[oil.brand]) {
      brands[oil.brand] = { id: oil.brand.toLowerCase().replace(/\s+/g, "-"), name: oil.brand, grades: [] };
    }
    brands[oil.brand].grades.push({
      id: oil.id,
      grade: oil.grade,
      type: oil.oilType,
      quantity: `${oil.quantity}L`,
      price: Number(oil.basePrice),
    });
  }
  res.json(Object.values(brands));
});

export default router;
