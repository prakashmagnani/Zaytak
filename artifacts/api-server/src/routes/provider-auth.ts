import { Router } from "express";
import { db, serviceProvidersTable, appSessionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.post("/provider/auth/send-otp", async (req, res) => {
  const { mobile } = req.body as { mobile?: string };
  if (!mobile) {
    res.status(400).json({ error: "mobile is required" });
    return;
  }
  res.json({ ok: true });
});

router.post("/provider/auth/verify-otp", async (req, res) => {
  const { mobile, otp } = req.body as { mobile?: string; otp?: string };
  if (!mobile || !otp) {
    res.status(400).json({ error: "mobile and otp are required" });
    return;
  }
  if (otp !== "123456") {
    res.status(400).json({ error: "Invalid OTP" });
    return;
  }

  // Demo mode: try to find by mobile first; if not found, use the first provider (any demo phone + 123456 works)
  let [provider] = await db
    .select()
    .from(serviceProvidersTable)
    .where(eq(serviceProvidersTable.contactMobile, mobile))
    .limit(1);

  if (!provider) {
    [provider] = await db.select().from(serviceProvidersTable).limit(1);
  }

  if (!provider) {
    res.status(401).json({ error: "No providers exist in the system" });
    return;
  }

  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await db.insert(appSessionsTable).values({ token, providerId: provider.id, expiresAt });

  res.json({
    token,
    provider: {
      id: provider.id,
      name: provider.name,
      address: provider.address,
      contactMobile: provider.contactMobile,
    },
  });
});

export default router;
