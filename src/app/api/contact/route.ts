import { NextResponse } from "next/server";
import { site } from "@/config/site";
import { createLead, leadSchema } from "@/lib/leads";
import { emailOwner, pushOwner } from "@/lib/notify";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." }, { status: 422 });
  const { website, ...lead } = parsed.data;
  if (website) return NextResponse.json({ ok: true }); // bot

  let saved = false;
  try {
    saved = Boolean(await createLead(lead));
  } catch (err) {
    console.error("Saving lead failed", err);
  }
  const text = [
    `New ${lead.kind} from ${site.name}`,
    `${lead.name} · ${lead.email || "no email"} · ${lead.phone || "no phone"}`,
    lead.page ? `Sent from: ${lead.page}` : "",
    "",
    lead.message,
    "",
    `All messages: ${site.url}/admin/leads`,
  ]
    .join("\n");
  const [emailed, pushed] = await Promise.all([
    emailOwner(`New ${lead.kind}: ${lead.name}`, text, lead.email || undefined),
    pushOwner(`New ${lead.kind} on the website`, "Open the admin to read and reply.", `${site.url}/admin/leads`),
  ]);
  if (!saved && !emailed && !pushed) {
    console.log(text);
    if (process.env.VERCEL_ENV === "production")
      return NextResponse.json({ ok: false, error: "We couldn't send that just now. Please try again in a minute." }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
