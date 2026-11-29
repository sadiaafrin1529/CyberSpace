import type { Locale } from "@/lib/i18n";

/** Office shown on the Contact page. Edited in Dashboard → Settings, stored by the backend. */
export interface OfficeLocation {
  titleEN: string;
  titleAZ: string;
  titleRU: string;
  addressEN: string;
  addressAZ: string;
  addressRU: string;
  latitude: number;
  longitude: number;
}

/** The backend omits `data` when nothing is saved, so check the shape before rendering. */
export function isOfficeLocation(value: unknown): value is OfficeLocation {
  const o = value as Partial<OfficeLocation> | null | undefined;
  return (
    !!o &&
    typeof o.addressEN === "string" &&
    Number.isFinite(o.latitude) &&
    Number.isFinite(o.longitude)
  );
}

/** Title and address in the page language, falling back to English when left blank. */
export function localizeOffice(o: OfficeLocation, lang: Locale) {
  const suffix = lang.toUpperCase() as "EN" | "AZ" | "RU";
  return {
    title: o[`title${suffix}`] || o.titleEN,
    address: o[`address${suffix}`] || o.addressEN,
  };
}

export const directionsUrl = (o: Pick<OfficeLocation, "latitude" | "longitude">) =>
  `https://www.google.com/maps/dir/?api=1&destination=${o.latitude},${o.longitude}`;
