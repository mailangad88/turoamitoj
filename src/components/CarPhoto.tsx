/* eslint-disable @next/next/no-img-element -- owner photos come from any host, so they skip the image optimizer */
import type { Car } from "@/data/cars";
import { CarSilhouette } from "./CarSilhouette";

// The car's cover photo, or a silhouette in the car's own color until photos are added in the admin.
export function CarPhoto({ car, className = "", priority = false }: { car: Pick<Car, "name" | "body" | "photos" | "swatch" | "color" | "year">; className?: string; priority?: boolean }) {
  const cover = car.photos?.[0];
  if (cover)
    return (
      <div className={`relative overflow-hidden bg-ink/5 ${className}`}>
        <img src={cover} alt={`Our ${car.year} ${car.name}, ${car.color.toLowerCase()}`} loading={priority ? "eager" : "lazy"} className="absolute inset-0 h-full w-full object-cover" />
      </div>
    );
  return (
    <div className={`relative flex items-end justify-center bg-gradient-to-b from-[#f1f0ee] to-[#dedcd8] px-6 pb-3 ${className}`}>
      <CarSilhouette body={car.body} className="w-[78%]" style={{ color: car.swatch || "#111111" }} />
      <span className="absolute left-3 top-3 rounded-full bg-panel/90 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">
        {car.color}
      </span>
    </div>
  );
}
