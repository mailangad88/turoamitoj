import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { getFleet, getFleetCar } from "@/lib/fleet";
import { CarPhoto } from "@/components/CarPhoto";
import { QuoteWidget } from "@/components/QuoteWidget";
import { JsonLd } from "@/components/JsonLd";
import { CarCard } from "@/components/CarCard";
import { breadcrumbSchema, carSchema } from "@/lib/schema";
import { site } from "@/config/site";

export async function generateStaticParams() {
  return (await getFleet()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const car = await getFleetCar((await params).slug);
  if (!car) return {};
  return {
    title: `${car.name} rental in Denver`,
    description: `${car.summary} From $${car.dailyRate}/day, delivered in Denver.`,
    alternates: { canonical: `/cars/${car.slug}` },
  };
}

export default async function CarPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const car = await getFleetCar((await params).slug);
  if (!car) notFound();
  const sp = await searchParams;
  const s = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);

  const specs: [string, string][] = [
    ["Year", String(car.year)],
    ["Color", car.color],
    ["Drive", car.drive],
    ["Seats", String(car.seats)],
    ["Tires", car.tires],
    ["Miles included", `${car.milesPerDay} a day, pooled`],
    ["Ski rack", car.skiRack ? "Yes, roof box optional" : "No"],
    ["Fuel", car.ev ? "Electric, delivered at 80%" : "Return at the same level"],
  ];

  return (
    <>
      <nav aria-label="Breadcrumb" className="wrap pt-6 text-[13px] text-muted">
        <Link href="/cars" className="hover:text-ink">Cars</Link> / <span className="text-ink">{car.name}</span>
      </nav>
      <section className="wrap mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          <CarPhoto car={car} priority className="aspect-[16/9] rounded-xl" />
          {car.photos && car.photos.length > 1 && (
            <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {car.photos.slice(1, 9).map((src, i) => (
                <li key={src}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- owner photos come from any host */}
                  <img src={src} alt={`${car.name}, photo ${i + 2}`} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" />
                </li>
              ))}
            </ul>
          )}
          <div className="mt-8">
            <p className="eyebrow mb-2">{car.year} · {car.drive} · {car.seats} seats</p>
            <h1 className="font-display text-[34px] font-semibold leading-tight sm:text-[44px]">{car.name}</h1>
            <p className="mt-3 max-w-prose text-[18px] leading-relaxed text-ink-soft">{car.summary}</p>
            {car.tractionLawReady && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-md bg-pine-tint px-3 py-2 text-[14px] font-medium text-pine">
                <Check size={16} /> Traction Law ready: {car.tires} tires, tread measured at every handoff
              </p>
            )}
          </div>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            <div>
              <h2 className="mb-3 font-display text-[20px] font-semibold">Specs</h2>
              <dl className="divide-y divide-line border-y border-line text-[15px]">
                {specs.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <h2 className="mb-3 font-display text-[20px] font-semibold">Why people pick it</h2>
              <ul className="space-y-2 text-[15px]">
                {car.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5"><Check size={16} className="mt-1 shrink-0 text-brand-ink" />{h}</li>
                ))}
              </ul>
              <h3 className="mb-2 mt-6 font-display text-[17px] font-semibold">Best for</h3>
              <p className="text-[15px] text-ink-soft">{car.bestFor.join(" · ")}</p>
            </div>
          </div>
          {site.turo.profileUrl && (
            <p className="mt-10 text-[15px] text-ink-soft">
              See what guests say about this car in <a className="font-semibold text-ink underline" href={site.turo.profileUrl} target="_blank" rel="noopener noreferrer">our reviews on Turo</a>.
            </p>
          )}
        </div>
        <aside id="price" className="min-w-0 scroll-mt-20 lg:sticky lg:top-24 lg:self-start">
          <QuoteWidget car={car} initial={{ start: s("start"), end: s("end"), zone: s("zone") }} bookingEngineUrl={site.bookingEngineUrl} />
        </aside>
      </section>
      <section className="wrap mt-20">
        <h2 className="mb-6 font-display text-[26px] font-semibold">Other cars</h2>
        <div className="grid max-w-4xl gap-5 sm:grid-cols-2">
          {(await getFleet()).filter((c) => c.slug !== car.slug).slice(0, 3).map((c) => <CarCard key={c.slug} car={c} />)}
        </div>
      </section>
      <div className="h-20 lg:hidden" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
        <a href="#price" className="btn-brand w-full py-3 text-[16px]">
          Check dates and price · from ${car.dailyRate}/day
        </a>
      </div>
      <JsonLd data={carSchema(car)} />
      <JsonLd data={breadcrumbSchema([{ name: "Cars", path: "/cars" }, { name: car.name, path: `/cars/${car.slug}` }])} />
    </>
  );
}
