import Link from "next/link";
import type { Car } from "@/data/cars";
import { CarPhoto } from "./CarPhoto";
import { quote, usd } from "@/lib/pricing";
import { tripQuery, type TripSearch } from "@/lib/search";
import { getZone } from "@/data/zones";

export function CarCard({ car, trip, booked = false }: { car: Car; trip?: (TripSearch & { days: number }) | null; booked?: boolean }) {
  const zone = trip ? getZone(trip.zone) : undefined;
  const fee = zone?.fee ?? 0;
  const q = trip ? quote({ car, days: trip.days, deliveryFee: fee, returnFee: fee, addOns: [] }) : null;
  const detail = `/cars/${car.slug}${trip ? tripQuery(trip) : ""}`;
  // With dates picked, go straight to the request form; add-ons can be added there or on the car page.
  const request =
    trip && zone ? `/book?${new URLSearchParams({ car: car.slug, start: trip.start, end: trip.end, zone: trip.zone })}` : null;

  return (
    <article className={`card flex flex-col overflow-hidden ${booked ? "opacity-70" : ""}`}>
      <Link href={detail} className="group block">
        <CarPhoto car={car} className="aspect-[16/9] transition group-hover:opacity-95" />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-[19px] font-semibold leading-tight text-ink">
            <Link href={detail} className="hover:underline">{car.name}</Link>
          </h3>
          <p className="mt-0.5 text-[13px] text-muted">{car.year} · {car.seats} seats · {car.drive} · {car.tires}</p>
        </div>
        {car.tractionLawReady && (
          <p className="w-fit rounded bg-pine-tint px-2 py-1 text-[12px] font-medium text-pine">Traction Law ready</p>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-3">
          {booked ? (
            <div>
              <div className="font-display text-[18px] font-semibold text-rust">Booked for these dates</div>
              <div className="text-[12px] text-muted">Try other dates, or ask us about a swap</div>
            </div>
          ) : q ? (
            <div>
              <div className="font-display text-[22px] font-semibold tabular-nums">{usd(q.total)}</div>
              <div className="text-[12px] text-muted">
                {zone?.fee === null ? `for ${q.days} days with tax and fees, plus a delivery quote` : `all-in for ${q.days} days, fees and tax included`}
              </div>
            </div>
          ) : (
            <div>
              <div className="font-display text-[22px] font-semibold tabular-nums">
                {usd(car.dailyRate)}
                <span className="text-[14px] font-normal text-muted"> / day</span>
              </div>
              <div className="text-[12px] text-muted">before fees; pick dates for the all-in price</div>
            </div>
          )}
          {booked ? (
            <Link href={detail} className="btn-ghost shrink-0 px-4 py-2 text-[14px]">Details</Link>
          ) : request ? (
            <Link href={request} className="btn-brand shrink-0 px-4 py-2 text-[14px]">Request</Link>
          ) : (
            <Link href={detail} className="btn-brand shrink-0 px-4 py-2 text-[14px]">See price</Link>
          )}
        </div>
      </div>
    </article>
  );
}
