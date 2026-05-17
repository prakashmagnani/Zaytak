import { Router } from "express";
import { db, customersTable, otpSessionsTable, appSessionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

router.post("/auth/send-otp", async (req, res) => {
  const { mobile } = req.body as { mobile?: string };
  if (!mobile) {
    res.status(400).json({ error: "mobile is required" });
    return;
  }
  const expires = new Date(Date.now() + 10 * 60 * 1000);
  await db.insert(otpSessionsTable).values({ mobile, otp: "123456", expiresAt: expires });
  req.log.info({ mobile }, "OTP sent (mock)");
  res.json({ ok: true });
});

router.post("/auth/verify-otp", async (req, res) => {
  const { mobile, otp, name } = req.body as { mobile?: string; otp?: string; name?: string };
  if (!mobile || !otp) {
    res.status(400).json({ error: "mobile and otp are required" });
    return;
  }
  if (otp !== "123456") {
    res.status(400).json({ error: "Invalid OTP" });
    return;
  }

  let [customer] = await db.select().from(customersTable).where(eq(customersTable.mobileNumber, mobile)).limit(1);
  if (!customer) {
    const [created] = await db
      .insert(customersTable)
      .values({ mobileNumber: mobile, name: name ?? "" })
      .returning();
    customer = created;
  } else if (name && !customer.name) {
    const [updated] = await db
      .update(customersTable)
      .set({ name })
      .where(eq(customersTable.id, customer.id))
      .returning();
    customer = updated;
  }

  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await db.insert(appSessionsTable).values({ token, customerId: customer.id, expiresAt });

  res.json({ token, customer });
});

export default router;
