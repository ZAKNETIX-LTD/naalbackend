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

// server/fallback.ts
var fallback_exports = {};
__export(fallback_exports, {
  amadeusUnreachableWarning: () => amadeusUnreachableWarning,
  mockOffersFromSearch: () => mockOffersFromSearch
});
module.exports = __toCommonJS(fallback_exports);
function mockOffersFromSearch(payload) {
  const origin = payload.tripType === "multicity" ? payload.legs[payload.legIndex ?? 0]?.from : payload.direction === "inbound" ? payload.to : payload.from;
  const destination = payload.tripType === "multicity" ? payload.legs[payload.legIndex ?? 0]?.to : payload.direction === "inbound" ? payload.from : payload.to;
  const date = payload.tripType === "multicity" ? payload.legs[payload.legIndex ?? 0]?.date : payload.direction === "inbound" ? payload.returnDate : payload.departDate;
  if (!origin || !destination || !date) return [];
  const carriers = [
    { code: "P4", name: "Air Peace" },
    { code: "ET", name: "Ethiopian Airlines" },
    { code: "QR", name: "Qatar Airways" },
    { code: "TK", name: "Turkish Airlines" },
    { code: "BA", name: "British Airways" }
  ];
  return carriers.slice(0, 5).map((airline, index) => {
    const departHour = 6 + index * 2;
    const durationMinutes = 95 + index * 40;
    const departAt = `${date}T${String(departHour).padStart(2, "0")}:15:00`;
    const arriveDate = /* @__PURE__ */ new Date(`${departAt}Z`);
    arriveDate.setUTCMinutes(arriveDate.getUTCMinutes() + durationMinutes);
    const arriveAt = arriveDate.toISOString();
    return {
      id: `mock-${origin.code}-${destination.code}-${date}-${index}`,
      airline,
      cabin: payload.cabin,
      price: 185e3 + index * 42e3,
      currency: "NGN",
      source: "mock",
      seatsLeft: 4 + index,
      stops: index === 2 ? 1 : 0,
      durationMinutes,
      refundable: index % 2 === 0,
      segments: [
        {
          from: origin,
          to: destination,
          departAt,
          arriveAt,
          durationMinutes,
          flightNumber: `${airline.code}${320 + index * 11}`
        }
      ]
    };
  });
}
var amadeusUnreachableWarning = "Could not reach Amadeus production (travel.api.amadeus.com). Sample fares are shown because AMADEUS_FALLBACK_MOCK is true.";
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  amadeusUnreachableWarning,
  mockOffersFromSearch
});
