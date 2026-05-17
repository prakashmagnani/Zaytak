import { Router } from "express";
import { db, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/settings/currency", async (_req, res) => {
  const [row] = await db.select().from(settingsTable).where(eq(settingsTable.key, "zaytak_currency")).limit(1);
  res.json({ currency: row?.value ?? "IQD" });
});

router.patch("/settings/currency", async (req, res) => {
  const { currency } = req.body as { currency: string };
  const valid = ["IQD", "USD", "SAR", "KWD", "EUR"];
  if (!valid.includes(currency)) {
    res.status(400).json({ error: "Invalid currency" });
    return;
  }
  await db
    .insert(settingsTable)
    .values({ key: "zaytak_currency", value: currency })
    .onConflictDoUpdate({ target: settingsTable.key, set: { value: currency } });
  res.json({ currency });
});

export default router;
