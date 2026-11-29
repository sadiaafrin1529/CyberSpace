import type { StyleSpecification } from "maplibre-gl";

/** Free vector tiles (no API key). Positron is the light grey base we recolour. */
const BASE_STYLE = "https://tiles.openfreemap.org/styles/positron";

const FILL: Record<string, string> = {
  water: "#a9c6f7",
  park: "#e3eaf3",
  landuse_residential: "#e9edf4",
  landcover_wood: "#e1e8f1",
  building: "#d6deeb",
};

const LINE: Record<string, string> = {
  waterway: "#a9c6f7",
  highway_minor: "#ffffff",
  highway_major_casing: "#6f9bea",
  highway_major_inner: "#a9c6f7",
  highway_major_subtle: "#a9c6f7",
  highway_motorway_casing: "#5586e3",
  highway_motorway_inner: "#8fb2f2",
  highway_motorway_subtle: "#8fb2f2",
};

/** Loads the base style and applies the soft grey / pale blue palette of the design. */
export async function loadOfficeMapStyle(signal: AbortSignal): Promise<StyleSpecification> {
  const res = await fetch(BASE_STYLE, { signal });
  if (!res.ok) throw new Error(`Map style request failed: ${res.status}`);
  const style = (await res.json()) as StyleSpecification;
  for (const layer of style.layers) {
    if (layer.type === "background") {
      layer.paint = { ...layer.paint, "background-color": "#eef1f7" };
    } else if (layer.type === "fill" && FILL[layer.id]) {
      layer.paint = { ...layer.paint, "fill-color": FILL[layer.id] };
    } else if (layer.type === "line" && LINE[layer.id]) {
      layer.paint = { ...layer.paint, "line-color": LINE[layer.id] };
    } else if (layer.type === "symbol") {
      layer.paint = { ...layer.paint, "text-color": "#5b6b82", "text-halo-color": "#ffffff" };
    }
  }
  return style;
}
