import { Router } from "express";
import { db, customersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireCustomer } from "../middleware/auth";

const router = Router();

router.get("/me", requireCustomer, (req, res) => {
  res.json(req.customer);
});

router.patch("/me", requireCustomer, async (req, res) => {
  const { name, address, secondaryPhone, landmark } = req.body as {
    name?: string;
    address?: string;
    secondaryPhone?: string;
    landmark?: string;
  };
  const [updated] = await db
    .update(customersTable)
    .set({ name, address, secondaryPhone, landmark })
    .where(eq(customersTable.id, req.customerId!))
    .returning();
  res.json(updated);
});

export default router;
