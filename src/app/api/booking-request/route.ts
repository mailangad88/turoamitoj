import { NextResponse } from "next/server";
import { site } from "@/config/site";
import { bookingRequestSchema } from "@/lib/booking";
import { getFleetCar } from "@/lib/fleet";
import { conflicts, createBooking } from "@/lib/bookings";
import { getDb } from "@/lib/db/client";
import { fromDenverLocal } from "@/lib/time";
import { getZone } from "@/data/zones";
import { quote, rentalDays, usd, type AddOnId } from "@/lib/pricing";
import { emailOwner, pushOwner, sendEmail } from "@/lib/notify";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const parsed = bookingRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Check the form." }, { status: 422 });
  }
  const r = parsed.data;
  if (r.website) return NextResponse.json({ ok: true, emailed: false }); // bot

  const car = await getFleetCar(r.car);
  const zone = getZone(r.zone);
  const startsAt = fromDenverLocal(r.start);
  const endsAt = fromDenverLocal(r.end);
  const days = startsAt && endsAt ? rentalDays(startsAt, endsAt) : 0;
  if (!car || !zone || !zone.available || !startsAt || !endsAt || !days) {
    return NextResponse.json({ ok: false, error: "That car, delivery area or date range isn't available." }, { status: 422 });
  }
  if (startsAt.getTime() < Date.now() - 3600_000) {
    return NextResponse.json({ ok: false, error: "Pick a pickup time in the future." }, { status: 422 });
  }

  const db = await getDb().catch((err) => {
    console.error("Database unavailable for booking request", err);
    return null;
  });
  if (db && (await conflicts(car.slug, startsAt, endsAt)).length) {
    return NextResponse.json(
      { ok: false, error: `The ${car.name} is already booked for part of those dates. Try other dates or another car.` },
      { status: 409 },
    );
  }
  const fee = zone.fee ?? 0;
  const q = quote({ car, days, deliveryFee: fee, returnFee: fee, addOns: r.addons as AddOnId[] });

  const summary = [
    `New booking request: ${car.name}`,
    `${r.start} → ${r.end} (${days} days)`,
    `Delivery: ${zone.name}${zone.fee === null ? " (fee to quote)" : ""}${r.address ? `, ${r.address}` : ""}`,
    `Add-ons: ${r.addons.join(", ") || "none"}`,
    `Quoted total: ${usd(q.total)} (deposit ${usd(q.deposit)})`,
    `Guest: ${r.name} · ${r.email} · ${r.phone} · age ${r.driverAge}`,
    r.notes ? `Notes: ${r.notes}` : "",
    `Review and confirm: ${site.url}/admin/bookings`,
  ]
    .filter(Boolean)
    .join("\n");

  let saved = false;
  if (db) {
    try {
      await createBooking({
        carSlug: car.slug,
        startsAt,
        endsAt,
        status: "request",
        source: "website",
        guestName: r.name,
        guestEmail: r.email,
        guestPhone: r.phone,
        driverAge: r.driverAge,
        zone: zone.id,
        address: r.address,
        addOns: r.addons,
        quoteTotal: q.total,
        deposit: q.deposit,
        notes: r.notes,
      });
      saved = true;
    } catch (err) {
      console.error("Saving booking request failed", err);
    }
  }

  const [emailed, pushed] = await Promise.all([
    emailOwner(`Booking request: ${car.name}, ${days} days`, summary, r.email),
    pushOwner(`New request: ${car.name}`, `${r.start.replace("T", " ")} to ${r.end.replace("T", " ")} · ${days} days · ${usd(q.total)}`, `${site.url}/admin/bookings?status=request`),
  ]);
  if (!saved && !emailed && !pushed) {
    console.warn("Booking request was neither saved nor sent; it exists only in this log line.");
    console.log(summary);
    if (process.env.VERCEL_ENV === "production")
      return NextResponse.json({ ok: false, error: "We couldn't send that just now. Please try again in a minute." }, { status: 503 });
    return NextResponse.json({ ok: true, emailed, saved });
  }
  // A receipt for the guest, so they know the request landed and what happens next.
  await sendEmail({
    to: r.email,
    replyTo: process.env.BOOKING_NOTIFY_EMAIL || undefined,
    subject: `We got your request for the ${car.name}`,
    text: [
      `Hi ${r.name.split(" ")[0]},`,
      "",
      `Thanks for choosing ${site.name}. We're checking the ${car.name} for ${r.start.replace("T", " ")} to ${r.end.replace("T", " ")} (${days} days).`,
      `Quoted total: ${usd(q.total)}, plus a refundable ${usd(q.deposit)} deposit hold.`,
      "",
      "We'll confirm by text or email, usually within an hour during the day. Once the car is confirmed you'll get a secure link to verify your license and pay. Nothing is charged before then.",
      "",
      "Reply to this email if anything changes.",
      "",
      site.name,
    ].join("\n"),
  });
  return NextResponse.json({ ok: true, emailed, saved });
}
