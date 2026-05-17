import { Request, Response, NextFunction } from "express";
import { db, appSessionsTable, customersTable, serviceProvidersTable } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";

declare global {
  namespace Express {
    interface Request {
      customerId?: string;
      customer?: typeof customersTable.$inferSelect;
      providerId?: string;
      provider?: typeof serviceProvidersTable.$inferSelect;
    }
  }
}

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice(7);
}

export async function requireCustomer(req: Request, res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const [session] = await db
    .select()
    .from(appSessionsTable)
    .where(and(eq(appSessionsTable.token, token), gt(appSessionsTable.expiresAt, new Date())))
    .limit(1);
  if (!session?.customerId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const [customer] = await db.select().from(customersTable).where(eq(customersTable.id, session.customerId)).limit(1);
  if (!customer) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.customerId = customer.id;
  req.customer = customer;
  next();
}

export async function requireProvider(req: Request, res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const [session] = await db
    .select()
    .from(appSessionsTable)
    .where(and(eq(appSessionsTable.token, token), gt(appSessionsTable.expiresAt, new Date())))
    .limit(1);
  if (!session?.providerId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const [provider] = await db.select().from(serviceProvidersTable).where(eq(serviceProvidersTable.id, session.providerId)).limit(1);
  if (!provider) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.providerId = provider.id;
  req.provider = provider;
  next();
}
