import { z } from "zod";
import { getDb } from "./db/client";

// Questions and quote asks from people who aren't ready to pick dates yet.
export const leadKinds = ["question", "quote", "monthly", "business"] as const;

export const leadSchema = z
  .object({
    kind: z.enum(leadKinds).default("question"),
    name: z.string().trim().min(2, "Enter your name").max(120),
    email: z.string().trim().max(200).default(""),
    phone: z.string().trim().max(30).default(""),
    message: z.string().trim().min(5, "Tell us a little about your trip").max(3000),
    page: z.string().max(200).default(""),
    website: z.string().max(0).optional().default(""), // honeypot
  })
  .refine((v) => v.email.length > 0 || v.phone.length >= 7, { message: "Add an email or a phone number so we can reply", path: ["email"] })
  .refine((v) => !v.email || z.string().email().safeParse(v.email).success, { message: "Enter a valid email", path: ["email"] });

export type LeadInput = z.infer<typeof leadSchema>;

export type Lead = Omit<LeadInput, "website"> & { id: string; handled: boolean; createdAt: Date };

type Row = { id: string; kind: Lead["kind"]; name: string; email: string; phone: string; message: string; page: string; handled: boolean; created_at: Date | string };

export async function createLead(l: Omit<LeadInput, "website">) {
  const db = await getDb();
  if (!db) return null;
  const id = crypto.randomUUID();
  await db.query("insert into leads (id, kind, name, email, phone, message, page) values ($1, $2, $3, $4, $5, $6, $7)", [
    id,
    l.kind,
    l.name,
    l.email,
    l.phone,
    l.message,
    l.page,
  ]);
  return id;
}

export async function listLeads(opts: { openOnly?: boolean } = {}): Promise<Lead[]> {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.query<Row>(
    `select id, kind, name, email, phone, message, page, handled, created_at from leads ${opts.openOnly ? "where handled = false" : ""} order by created_at desc limit 200`,
  );
  return rows.map((r) => ({ ...r, createdAt: new Date(r.created_at) }));
}

export async function setLeadHandled(id: string, handled: boolean) {
  const db = await getDb();
  if (!db) throw new Error("No database connected");
  await db.query("update leads set handled = $1 where id = $2", [handled, id]);
}
