import { Router } from "express";
import { db, vehiclesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireCustomer } from "../middleware/auth";

const router = Router();

router.get("/vehicles", requireCustomer, async (req, res) => {
  const rows = await db.select().from(vehiclesTable).where(eq(vehiclesTable.customerId, req.customerId!));
  res.json(rows);
});

router.post("/vehicles", requireCustomer, async (req, res) => {
  const { vehicleName, fuelType, carType, brand, modelYear, plateNumber, vehicleMasterId } = req.body as {
    vehicleName: string;
    fuelType: string;
    carType: string;
    brand: string;
    modelYear: number;
    plateNumber: string;
    vehicleMasterId?: string;
  };
  const [vehicle] = await db
    .insert(vehiclesTable)
    .values({
      customerId: req.customerId!,
      vehicleName,
      fuelType: fuelType as any,
      carType: carType as any,
      brand,
      modelYear: Number(modelYear),
      plateNumber,
      ...(vehicleMasterId ? { vehicleMasterId } : {}),
    })
    .returning();
  res.status(201).json(vehicle);
});

router.patch("/vehicles/:id", requireCustomer, async (req, res) => {
  const { vehicleName, fuelType, carType, brand, modelYear, plateNumber, vehicleMasterId } = req.body as {
    vehicleName?: string;
    fuelType?: string;
    carType?: string;
    brand?: string;
    modelYear?: number;
    plateNumber?: string;
    vehicleMasterId?: string | null;
  };

  const updates: Record<string, any> = {};
  if (vehicleName !== undefined) updates.vehicleName = vehicleName;
  if (fuelType !== undefined) updates.fuelType = fuelType as any;
  if (carType !== undefined) updates.carType = carType as any;
  if (brand !== undefined) updates.brand = brand;
  if (modelYear !== undefined) updates.modelYear = Number(modelYear);
  if (plateNumber !== undefined) updates.plateNumber = plateNumber;
  if (vehicleMasterId !== undefined) updates.vehicleMasterId = vehicleMasterId;

  const [updated] = await db
    .update(vehiclesTable)
    .set(updates)
    .where(and(eq(vehiclesTable.id, req.params.id as string), eq(vehiclesTable.customerId, req.customerId!)))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Vehicle not found" });
    return;
  }
  res.json(updated);
});

router.delete("/vehicles/:id", requireCustomer, async (req, res) => {
  await db
    .delete(vehiclesTable)
    .where(and(eq(vehiclesTable.id, req.params.id as string), eq(vehiclesTable.customerId, req.customerId!)));
  res.json({ ok: true });
});

export default router;
