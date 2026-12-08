import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { getDatabase } from "../db/client.js";
import { demoRequests, enquiryManagement, cmsAudit, type DemoRequest } from "../db/schema.js";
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

export async function listEnquiries(query: string, page: number, status = "") {
  const size = 25;
  // Search treats wildcard characters as literal text, not SQL syntax.
  const pattern = "%" + query.replace(/[\\%_]/g, value => "\\" + value) + "%";
  const searchFilter = query ? or(ilike(demoRequests.name, pattern), ilike(demoRequests.email, pattern), ilike(demoRequests.company, pattern), ilike(demoRequests.service, pattern)) : undefined;
  const filter=and(searchFilter,status ? sql`coalesce(${enquiryManagement.status}, 'new') = ${status}`:undefined);
  const db = getDatabase();
  const [rows, totals] = await Promise.all([
    db.select({request:demoRequests,management:enquiryManagement}).from(demoRequests).leftJoin(enquiryManagement,eq(enquiryManagement.enquiryId,demoRequests.id)).where(filter).orderBy(desc(demoRequests.createdAt), desc(demoRequests.id)).limit(size).offset((page - 1) * size),
    db.select({ count: sql<number>`count(*)::int` }).from(demoRequests).leftJoin(enquiryManagement,eq(enquiryManagement.enquiryId,demoRequests.id)).where(filter),
  ]);
  return { rows:rows.map(({request,management})=>({...request,status:management?.status??"new",notes:management?.notes??""})), total: totals[0]?.count ?? 0, page, size };
}

export const enquiryStatuses=["new","contacted","qualified","proposal","won","lost","closed"] as const;
export async function updateEnquiry(id:number,status:typeof enquiryStatuses[number],notes:string){return getDatabase().transaction(async tx=>{const [record]=await tx.select({id:demoRequests.id}).from(demoRequests).where(eq(demoRequests.id,id));if(!record)return false;const [prior]=await tx.select().from(enquiryManagement).where(eq(enquiryManagement.enquiryId,id));await tx.insert(enquiryManagement).values({enquiryId:id,status,notes}).onConflictDoUpdate({target:enquiryManagement.enquiryId,set:{status,notes,updatedAt:new Date()}});await tx.insert(cmsAudit).values({action:"enquiry.update",target:String(id),previous:prior?.status??"new",next:status});return true;});}
