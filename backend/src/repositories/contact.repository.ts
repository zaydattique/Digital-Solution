import { desc, ilike, or, sql } from "drizzle-orm";
import { getDatabase } from "../db/client.js";
import { demoRequests, type DemoRequest } from "../db/schema.js";
import type { ContactRequest } from "../schemas/contact.schema.js";

export interface ContactRepository {
  create(payload: ContactRequest): Promise<DemoRequest>;
}

export class DrizzleContactRepository implements ContactRepository {
  async create(payload: ContactRequest): Promise<DemoRequest> {
    const [record] = await getDatabase()
      .insert(demoRequests)
      .values(payload)
      .returning();

    if (!record) {
      throw new Error("The contact request could not be persisted.");
    }

    return record;
  }
}

export const contactRepository = new DrizzleContactRepository();

export async function listEnquiries(query: string, page: number) {
  const size = 25;
  // Search treats wildcard characters as literal text, not SQL syntax.
  const pattern = "%" + query.replace(/[\\%_]/g, value => "\\" + value) + "%";
  const filter = query ? or(ilike(demoRequests.name, pattern), ilike(demoRequests.email, pattern), ilike(demoRequests.company, pattern), ilike(demoRequests.service, pattern)) : undefined;
  const db = getDatabase();
  const [rows, totals] = await Promise.all([
    db.select().from(demoRequests).where(filter).orderBy(desc(demoRequests.createdAt), desc(demoRequests.id)).limit(size).offset((page - 1) * size),
    db.select({ count: sql<number>`count(*)::int` }).from(demoRequests).where(filter),
  ]);
  return { rows, total: totals[0]?.count ?? 0, page, size };
}
