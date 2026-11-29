"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, ExternalLink, MapPin } from "lucide-react";
import type { OfficeLocation } from "@/lib/office";
import {
  useGetOfficeLocationQuery,
  useUpdateOfficeLocationMutation,
} from "@/redux/fetchers/settings/settingsApi";

type Field = keyof OfficeLocation;
type Form = Record<Field, string>;

const TEXT_FIELDS: { name: Field; label: string; max: number }[] = [
  { name: "titleEN", label: "Office Title (EN)", max: 100 },
  { name: "titleAZ", label: "Office Title (AZ)", max: 100 },
  { name: "titleRU", label: "Office Title (RU)", max: 100 },
  { name: "addressEN", label: "Office Address (EN)", max: 250 },
  { name: "addressAZ", label: "Office Address (AZ)", max: 250 },
  { name: "addressRU", label: "Office Address (RU)", max: 250 },
];

const COORDINATES = [
  { name: "latitude", label: "Latitude", limit: 90 },
  { name: "longitude", label: "Longitude", limit: 180 },
] as const;

const EMPTY: Form = {
  titleEN: "",
  titleAZ: "",
  titleRU: "",
  addressEN: "",
  addressAZ: "",
  addressRU: "",
  latitude: "",
  longitude: "",
};

/** Decimal degrees within ±limit, or null. Rejects blanks and decimal commas. */
function parseCoordinate(value: string, limit: number): number | null {
  const v = value.trim();
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(v)) return null;
  const n = Number(v);
  return Math.abs(n) <= limit ? n : null;
}

function validate(form: Form) {
  const errors: Partial<Form> = {};
  if (!form.titleEN.trim()) errors.titleEN = "English title is required.";
  if (!form.addressEN.trim()) errors.addressEN = "English address is required.";
  for (const c of COORDINATES) {
    if (parseCoordinate(form[c.name], c.limit) === null) {
      errors[c.name] = `Enter a number between -${c.limit} and ${c.limit}.`;
    }
  }
  return errors;
}

export default function OfficeLocationCard() {
  const { data: office, isLoading, isError, refetch } = useGetOfficeLocationQuery();
  const [save, { isLoading: saving }] = useUpdateOfficeLocationMutation();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Form>>({});
  const [failure, setFailure] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!office) return;
    setForm({
      titleEN: office.titleEN,
      titleAZ: office.titleAZ,
      titleRU: office.titleRU,
      addressEN: office.addressEN,
      addressAZ: office.addressAZ,
      addressRU: office.addressRU,
      latitude: String(office.latitude),
      longitude: String(office.longitude),
    });
  }, [office]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    setFailure("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    try {
      await save({
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      }).unwrap();
      setSaved(true);
    } catch (err) {
      const message = (err as { data?: { error?: string } }).data?.error;
      setFailure(message ?? "Could not save. Please try again.");
    }
  }

  function input(name: Field, label: string, max: number, decimal = false) {
    const id = `office-${name}`;
    return (
      <div className="field" key={name}>
        <label htmlFor={id}>{label}</label>
        <input
          id={id}
          value={form[name]}
          inputMode={decimal ? "decimal" : undefined}
          maxLength={max}
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? `${id}-error` : undefined}
          onChange={(e) => {
            setForm((f) => ({ ...f, [name]: e.target.value }));
            setSaved(false);
          }}
        />
        {errors[name] && (
          <p className="err" id={`${id}-error`}>
            {errors[name]}
          </p>
        )}
      </div>
    );
  }

  const lat = parseCoordinate(form.latitude, 90);
  const lng = parseCoordinate(form.longitude, 180);

  return (
    <div className="settings-card gen-card">
      <div className="gen-card__head">
        <span className="gen-card__icon">
          <MapPin size={20} />
        </span>
        <div>
          <h2 className="settings-card__title">Contact page office location</h2>
          <p className="settings-card__note gen-card__note">
            Shown in the “Visit Us” card and on the map. Blank AZ / RU fields use English.
          </p>
        </div>
        <span className={`gen-saved${saved ? " is-visible" : ""}`} aria-live="polite">
          <Check size={14} /> Saved
        </span>
      </div>

      <div className="office-form">
        {isLoading ? (
          <span className="skel skel--md" style={{ width: 160, height: 20 }} />
        ) : isError ? (
          <div role="alert">
            <p className="err">The office location could not be loaded.</p>
            <button type="button" className="btn btn--primary btn--sm" onClick={() => refetch()}>
              Retry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid-3">
              {TEXT_FIELDS.slice(0, 3).map((f) => input(f.name, f.label, f.max))}
            </div>
            {TEXT_FIELDS.slice(3).map((f) => input(f.name, f.label, f.max))}
            <div className="form-grid-2">
              {COORDINATES.map((c) => input(c.name, c.label, 20, true))}
            </div>
            <p className="settings-card__note">
              In Google Maps, right-click the building and click the coordinates to copy them
              (latitude first).{" "}
              {lat !== null && lng !== null && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Check this point <ExternalLink size={12} style={{ display: "inline" }} />
                </a>
              )}
            </p>
            {failure && (
              <p className="err" role="alert">
                {failure}
              </p>
            )}
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? "Saving…" : "Save location"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
