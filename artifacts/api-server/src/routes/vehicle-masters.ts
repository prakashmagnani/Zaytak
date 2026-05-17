import { Router } from "express";
import { db, vehicleMastersTable, vehicleMasterOilMapsTable, oilMastersTable } from "@workspace/db";
import { eq, and, asc } from "drizzle-orm";

const router = Router();

router.get("/vehicle-masters", async (_req, res) => {
  const masters = await db
    .select()
    .from(vehicleMastersTable)
    .where(eq(vehicleMastersTable.isActive, true))
    .orderBy(asc(vehicleMastersTable.make), asc(vehicleMastersTable.model), asc(vehicleMastersTable.trim));

  const makesSet = new Set<string>();
  const byMake: Record<string, { models: Set<string>; byModel: Record<string, any[]> }> = {};

  for (const m of masters) {
    makesSet.add(m.make);
    if (!byMake[m.make]) byMake[m.make] = { models: new Set(), byModel: {} };
    byMake[m.make].models.add(m.model);
    if (!byMake[m.make].byModel[m.model]) byMake[m.make].byModel[m.model] = [];
    byMake[m.make].byModel[m.model].push({
      id: m.id,
      trim: m.trim,
      regionalSpec: m.regionalSpec,
      engineOilLitres: Number(m.engineOilLitres),
    });
  }

  const result: Record<string, { models: string[]; byModel: Record<string, any[]> }> = {};
  for (const [make, data] of Object.entries(byMake)) {
    result[make] = {
      models: Array.from(data.models).sort(),
      byModel: data.byModel,
    };
  }

  res.json({
    makes: Array.from(makesSet).sort(),
    byMake: result,
  });
});

router.get("/vehicle-masters/:id/oils", async (req, res) => {
  const { id } = req.params;

  const maps = await db
    .select({
      oilId: vehicleMasterOilMapsTable.oilMasterId,
      isPrimary: vehicleMasterOilMapsTable.isPrimary,
      brand: oilMastersTable.brand,
      grade: oilMastersTable.grade,
      oilType: oilMastersTable.oilType,
      quantity: oilMastersTable.quantity,
      basePrice: oilMastersTable.basePrice,
    })
    .from(vehicleMasterOilMapsTable)
    .innerJoin(oilMastersTable, and(
      eq(vehicleMasterOilMapsTable.oilMasterId, oilMastersTable.id),
      eq(oilMastersTable.isActive, true)
    ))
    .where(eq(vehicleMasterOilMapsTable.vehicleMasterId, id))
    .orderBy(vehicleMasterOilMapsTable.isPrimary);

  const brands: Record<string, { id: string; name: string; isPrimary: boolean; grades: any[] }> = {};
  for (const row of maps) {
    if (!brands[row.brand]) {
      brands[row.brand] = { id: row.brand.toLowerCase().replace(/\s+/g, "-"), name: row.brand, isPrimary: false, grades: [] };
    }
    if (row.isPrimary) brands[row.brand].isPrimary = true;
    brands[row.brand].grades.push({
      id: row.oilId,
      grade: row.grade,
      type: row.oilType,
      quantity: `${row.quantity}L`,
      price: Number(row.basePrice),
      isPrimary: row.isPrimary,
    });
  }

  res.json(Object.values(brands));
});

export default router;
