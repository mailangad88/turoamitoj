import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ContactForm } from "@/components/ContactForm";
import { contact, site, smsHref, telHref } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Questions about a Jeep rental in Denver? Ask ${site.name} and get a reply the same day.`,
  alternates: { canonical: "/contact" },
};

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Contact" title="Ask us anything" lede="Not sure which car, or need dates we don't show? Send a note and we'll reply the same day." />
      <section className="wrap mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="card max-w-2xl p-5 sm:p-6">
          <ContactForm />
        </div>
        <aside className="space-y-4 text-[15px]">
          {contact.phone && (
            <p>
              <a href={smsHref(contact.phone)} className="font-semibold underline decoration-brand decoration-2 underline-offset-4">Text {contact.phone}</a>
              <span className="block text-muted">or <a href={telHref(contact.phone)} className="underline">call</a></span>
            </p>
          )}
          {contact.email && (
            <p>
              <a href={`mailto:${contact.email}`} className="font-semibold underline decoration-brand decoration-2 underline-offset-4">{contact.email}</a>
            </p>
          )}
          <p className="text-ink-soft">{site.hours}</p>
          <p className="text-ink-soft">
            Know your dates? <Link href="/cars" className="font-semibold text-ink underline underline-offset-4">See prices and request a car</Link>.
          </p>
        </aside>
      </section>
    </>
  );
}
