var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// server/travelpayouts.ts
var travelpayouts_exports = {};
__export(travelpayouts_exports, {
  searchPlaces: () => searchPlaces
});
module.exports = __toCommonJS(travelpayouts_exports);
var PLACES_URL = "https://autocomplete.travelpayouts.com/places2";
function mapPlace(place) {
  const code = place.code?.trim();
  if (!code) return null;
  const kind = place.type === "city" ? "city" : "airport";
  const city = kind === "city" ? place.name || code : place.city_name || place.name || code;
  const name = kind === "city" ? place.main_airport_name || "All airports" : place.name || place.city_name || code;
  return {
    code,
    city,
    name,
    country: place.country_name || place.country_code || "",
    lat: Number(place.coordinates?.lat ?? 0),
    lng: Number(place.coordinates?.lon ?? 0),
    kind
  };
}
async function searchPlaces(term) {
  const q = term.trim();
  if (q.length < 2) return [];
  const params = new URLSearchParams();
  params.set("locale", "en");
  params.append("types[]", "airport");
  params.append("types[]", "city");
  params.set("term", q);
  const response = await fetch(`${PLACES_URL}?${params.toString()}`, {
    headers: { Accept: "application/json" }
  });
  if (!response.ok) {
    throw new Error(`Travelpayouts places failed (${response.status})`);
  }
  const rows = await response.json();
  if (!Array.isArray(rows)) return [];
  const seen = /* @__PURE__ */ new Set();
  const airports = [];
  for (const place of rows) {
    const mapped = mapPlace(place);
    if (!mapped) continue;
    const key = `${mapped.kind ?? "airport"}:${mapped.code}`;
    if (seen.has(key)) continue;
    seen.add(key);
    airports.push(mapped);
  }
  return airports;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  searchPlaces
});
