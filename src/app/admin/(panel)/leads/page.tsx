import { listLeads } from "@/lib/leads";
import { getDb } from "@/lib/db/client";
import { formatDenver } from "@/lib/time";
import { AdminTitle, Panel } from "@/components/admin/ui";
import { toggleLeadAction } from "../../actions";

export const metadata = { title: "Messages" };

export default async function LeadsPage() {
  const db = await getDb().catch(() => null);
  const leads = db ? await listLeads() : [];
  const open = leads.filter((l) => !l.handled).length;
  return (
    <>
      <AdminTitle title="Messages" sub={`Questions and quote asks from the website. ${open} waiting for a reply.`} />
      <Panel>
        {leads.length ? (
          <ul className="divide-y divide-line">
            {leads.map((l) => (
              <li key={l.id} className={`py-4 ${l.handled ? "opacity-60" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[15px] font-semibold">
                      {l.name} <span className="ml-1 rounded-full bg-brand-tint px-2 py-0.5 text-[11px] font-semibold uppercase text-brand-ink">{l.kind}</span>
                    </p>
                    <p className="text-[13px] text-muted">
                      {formatDenver(l.createdAt)}
                      {l.page ? ` · from ${l.page}` : ""}
                    </p>
                  </div>
                  <form action={toggleLeadAction}>
                    <input type="hidden" name="id" value={l.id} />
                    <input type="hidden" name="handled" value={l.handled ? "0" : "1"} />
                    <button className="btn-ghost px-3 py-1.5 text-[13px]">{l.handled ? "Mark as open" : "Mark as replied"}</button>
                  </form>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-[15px]">{l.message}</p>
                <p className="mt-2 flex flex-wrap gap-4 text-[14px]">
                  {l.email && <a className="font-semibold underline" href={`mailto:${l.email}?subject=${encodeURIComponent("Your Rent and Drive question")}`}>Email {l.email}</a>}
                  {l.phone && <a className="font-semibold underline" href={`sms:${l.phone.replace(/[^\d+]/g, "")}`}>Text {l.phone}</a>}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[15px] text-muted">No messages yet. The question forms on the homepage, Contact, Monthly and Business pages land here.</p>
        )}
      </Panel>
    </>
  );
}
