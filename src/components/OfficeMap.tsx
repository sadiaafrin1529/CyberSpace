"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { loadOfficeMapStyle } from "@/lib/office-map-style";
import "maplibre-gl/dist/maplibre-gl.css";

const ZOOM = 15.5;

export default function OfficeMap({
  title,
  address,
  latitude,
  longitude,
  directionsHref,
  directionsLabel,
  unavailableLabel,
}: {
  title: string;
  address: string;
  latitude: number;
  longitude: number;
  directionsHref: string;
  directionsLabel: string;
  unavailableLabel: string;
}) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  // The map is not interactive and stays centred on the office through resizes, so the
  // CSS marker at 50% / 50% is always on the coordinates and page scrolling is never trapped.
  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;
    const abort = new AbortController();
    let remove: (() => void) | undefined;
    setFailed(false);

    async function draw(target: HTMLDivElement) {
      // Loaded on demand so the library is only downloaded on the Contact page.
      const [{ default: maplibre }, style] = await Promise.all([
        import("maplibre-gl"),
        loadOfficeMapStyle(abort.signal),
      ]);
      if (abort.signal.aborted) return;
      const map = new maplibre.Map({
        container: target,
        style,
        center: [longitude, latitude],
        zoom: ZOOM,
        interactive: false,
        attributionControl: false,
      });
      remove = () => map.remove();
    }

    // Fails when the tile server is unreachable or the browser has no WebGL.
    draw(container).catch(() => {
      if (!abort.signal.aborted) setFailed(true);
    });

    return () => {
      abort.abort();
      remove?.();
    };
  }, [latitude, longitude]);

  return (
    <div className="office-map">
      <div
        ref={canvasRef}
        className="office-map__canvas"
        role="img"
        aria-label={`${title}: ${address}`}
        hidden={failed}
      />
      {failed && (
        <p className="office-map__fallback" role="status">
          {unavailableLabel}
        </p>
      )}
      <span className="office-map__fade" aria-hidden="true" />

      {!failed && (
        <>
          <span className="office-map__marker" aria-hidden="true">
            <span className="office-map__pulse" />
            <span className="office-map__pulse office-map__pulse--late" />
            <MapPin className="office-map__pin" size={44} strokeWidth={1.5} />
          </span>
          <p className="office-map__credit">
            <a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">
              OpenFreeMap
            </a>{" "}
            <a href="https://openmaptiles.org" target="_blank" rel="noopener noreferrer">
              © OpenMapTiles
            </a>{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
            >
              © OpenStreetMap
            </a>
          </p>
        </>
      )}

      <div className="office-map__card">
        <strong>{title}</strong>
        <address>{address}</address>
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--primary btn--sm"
        >
          {directionsLabel}
        </a>
      </div>
    </div>
  );
}
