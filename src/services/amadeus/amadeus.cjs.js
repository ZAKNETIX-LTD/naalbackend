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

// server/amadeus.ts
var amadeus_exports = {};
__export(amadeus_exports, {
  amadeusError: () => amadeusError,
  cancelFlightOrder: () => cancelFlightOrder,
  createFlightOrder: () => createFlightOrder,
  getFlightOrder: () => getFlightOrder,
  getToken: () => getToken,
  healthCheck: () => healthCheck,
  hostBase: () => hostBase,
  hotelOffers: () => hotelOffers,
  hotelsByCity: () => hotelsByCity,
  isAmadeusAutoIssueEnabled: () => isAmadeusAutoIssueEnabled,
  isAmadeusBookingEnabled: () => isAmadeusBookingEnabled,
  issueFlightOrder: () => issueFlightOrder,
  mapOffers: () => mapOffers,
  nearbyDateFares: () => nearbyDateFares,
  normalizeSearchPayload: () => normalizeSearchPayload,
  priceFlightOffers: () => priceFlightOffers,
  readAmadeusEnv: () => readAmadeusEnv,
  sanitizeOfferForBooking: () => sanitizeOfferForBooking,
  searchFlightOffers: () => searchFlightOffers,
  seatmapsForOffers: () => seatmapsForOffers,
  setFlightOrderCommission: () => setFlightOrderCommission
});
module.exports = __toCommonJS(amadeus_exports);
var cabinMap = {
  economy: "ECONOMY",
  premium: "PREMIUM_ECONOMY",
  business: "BUSINESS",
  first: "FIRST"
};
var cabinFromAmadeus = {
  ECONOMY: "economy",
  PREMIUM_ECONOMY: "premium",
  BUSINESS: "business",
  FIRST: "first"
};
var cachedToken = null;
function hostBase(config) {
  if (config.baseUrl) return config.baseUrl.replace(/\/$/, "");
  return config.env === "production" ? "https://travel.api.amadeus.com" : "https://test.api.amadeus.com";
}
function placeholderAirport(code, city = code, country = "") {
  return { code, city, name: code, country, lat: 0, lng: 0 };
}
function asAirport(value, fallbackCode = "") {
  if (value && typeof value === "object" && "code" in value && value.code) {
    const airport = value;
    return {
      code: airport.code,
      city: airport.city || airport.code,
      name: airport.name || airport.code,
      country: airport.country || "",
      lat: Number(airport.lat || 0),
      lng: Number(airport.lng || 0),
      kind: airport.kind
    };
  }
  const code = String(value || fallbackCode || "").trim().toUpperCase();
  return code ? placeholderAirport(code) : null;
}
function tripTypeFrom(value) {
  const raw = String(value || "oneway").toLowerCase();
  if (raw === "round-trip" || raw === "roundtrip") return "roundtrip";
  if (raw === "multi-city" || raw === "multicity") return "multicity";
  return "oneway";
}
function cabinFrom(value) {
  const raw = String(value || "economy").toLowerCase().replace("premium_economy", "premium").replace("premium economy", "premium");
  if (raw === "premium" || raw === "business" || raw === "first") return raw;
  return "economy";
}
function normalizeSearchPayload(body) {
  const tripType = tripTypeFrom(body.tripType);
  const passengersRaw = body.passengers || {
    adults: Number(body.adults || 1),
    children: Number(body.children || 0),
    infants: Number(body.infants || 0)
  };
  const originDestinations = body.originDestinations || [];
  const multiCity = body.multiCitySegments || originDestinations.map((item) => ({
    origin: item.originLocationCode || item.origin,
    destination: item.destinationLocationCode || item.destination,
    date: item.departureDateTimeRange?.date || item.date
  }));
  const legs = Array.isArray(body.legs) && body.legs.length ? body.legs : multiCity.map((item) => ({
    from: asAirport(item.origin || item.from),
    to: asAirport(item.destination || item.to),
    date: String(item.date || item.departureDate || "")
  }));
  return {
    tripType,
    from: asAirport(body.from) || asAirport(body.origin),
    to: asAirport(body.to) || asAirport(body.destination),
    departDate: String(body.departDate || body.departureDate || ""),
    returnDate: String(body.returnDate || ""),
    cabin: cabinFrom(body.cabin || body.cabinClass),
    passengers: {
      adults: Math.max(1, Number(passengersRaw.adults || 1)),
      children: Math.max(0, Number(passengersRaw.children || 0)),
      infants: Math.max(0, Number(passengersRaw.infants || 0))
    },
    flexibleDates: Boolean(body.flexibleDates),
    legs,
    direction: body.direction === "inbound" ? "inbound" : "outbound",
    legIndex: body.legIndex != null ? Number(body.legIndex) : void 0,
    max: body.max != null ? Number(body.max) : void 0,
    currencyCode: body.currencyCode ? String(body.currencyCode) : void 0,
    rangeDays: body.rangeDays != null ? Number(body.rangeDays) : void 0
  };
}
function durationToMinutes(value) {
  if (!value) return 0;
  const match = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(value);
  if (!match) return 0;
  return Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0) + Math.round(Number(match[3] ?? 0) / 60);
}
function minutesBetween(from, to) {
  const start = Date.parse(from);
  const end = Date.parse(to);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0;
  return Math.max(0, Math.round((end - start) / 6e4));
}
function parseSources(value) {
  const sources = (value ?? "GDS,NDC").split(",").map((item) => item.trim().toUpperCase()).filter(Boolean);
  return sources.length > 0 ? sources : ["GDS", "NDC"];
}
function readAmadeusEnv(env) {
  const clientId = env.AMADEUS_CLIENT_ID?.trim();
  const clientSecret = env.AMADEUS_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  const mode = (env.AMADEUS_ENV || env.AMADEUS_HOSTNAME || "production").toLowerCase();
  return {
    clientId,
    clientSecret,
    env: mode === "test" ? "test" : "production",
    baseUrl: env.AMADEUS_BASE_URL?.trim() ?? "",
    officeId: env.AMADEUS_OFFICE_ID?.trim() ?? "",
    wsap: env.AMADEUS_WSAP?.trim() ?? "",
    sources: parseSources(env.AMADEUS_FLIGHT_SOURCES),
    currency: env.AMADEUS_CURRENCY?.trim() || "NGN",
    fallbackMock: env.AMADEUS_FALLBACK_MOCK === "true"
  };
}
async function getToken(config) {
  const officeKey = config.officeId || "";
  if (cachedToken && cachedToken.clientId === config.clientId && cachedToken.officeId === officeKey && cachedToken.expiresAt > Date.now() + 6e4) {
    return cachedToken.value;
  }
  const params = {
    grant_type: "client_credentials",
    client_id: config.clientId,
    client_secret: config.clientSecret
  };
  if (config.officeId) params.guest_office_id = config.officeId;
  const body = new URLSearchParams(params);
  const tokenHeaders = {
    "Content-Type": "application/x-www-form-urlencoded",
    Accept: "application/json"
  };
  if (config.officeId) tokenHeaders["Ama-Office-Id"] = config.officeId;
  const response = await fetch(`${hostBase(config)}/v1/security/oauth2/token`, {
    method: "POST",
    headers: tokenHeaders,
    body
  }).catch((error) => {
    const cause = error instanceof Error ? error.message : "network error";
    throw new Error(`Could not reach Amadeus (${cause}). Check AMADEUS_BASE_URL (${hostBase(config)}).`);
  });
  const json = await response.json();
  if (!response.ok || !json.access_token) {
    throw new Error(json.error_description || json.detail || json.title || json.error || "Amadeus authentication failed");
  }
  cachedToken = {
    value: json.access_token,
    expiresAt: Date.now() + (json.expires_in ?? 1799) * 1e3,
    clientId: config.clientId,
    officeId: officeKey
  };
  return cachedToken.value;
}
async function amadeusFetch(config, path, init = {}) {
  const token = await getToken(config);
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
    ...init.body ? { "Content-Type": "application/json" } : {},
    ...init.headers
  };
  if (config.officeId) headers["Ama-Office-Id"] = config.officeId;
  const response = await fetch(`${hostBase(config)}${path}`, {
    ...init,
    headers
  });
  const json = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, json };
}
function sanitizeOfferForBooking(offer) {
  try {
    const copy = JSON.parse(JSON.stringify(offer));
    delete copy.hamsylSource;
    delete copy.uiId;
    delete copy.raw;
    if (copy.price && typeof copy.price === "object") {
      const price = copy.price;
      delete price.markupPercent;
      delete price.markupAmount;
    }
    return copy;
  } catch {
    return offer;
  }
}
function amadeusError(json, fallback) {
  const errors = json.errors;
  const first = errors?.[0];
  return first?.detail || first?.title || (typeof json.detail === "string" ? json.detail : fallback);
}
function travelersFrom(passengers) {
  const travelers = [];
  let nextId = 1;
  const adultIds = [];
  for (let i = 0; i < Math.max(1, passengers.adults); i += 1) {
    const id = String(nextId);
    nextId += 1;
    adultIds.push(id);
    travelers.push({ id, travelerType: "ADULT" });
  }
  for (let i = 0; i < passengers.children; i += 1) {
    travelers.push({ id: String(nextId), travelerType: "CHILD" });
    nextId += 1;
  }
  for (let i = 0; i < passengers.infants; i += 1) {
    travelers.push({
      id: String(nextId),
      travelerType: "HELD_INFANT",
      associatedAdultId: adultIds[i % adultIds.length] ?? adultIds[0] ?? "1"
    });
    nextId += 1;
  }
  return travelers;
}
function originDestinationsFrom(payload) {
  if (payload.tripType === "multicity") {
    const legs2 = (payload.legs || []).filter((leg) => leg?.from && leg.to && leg.date);
    if (legs2.length === 0) return [];
    return legs2.map((leg, index) => ({
      id: String(index + 1),
      originLocationCode: leg.from.code,
      destinationLocationCode: leg.to.code,
      departureDateTimeRange: {
        date: leg.date,
        ...payload.flexibleDates ? { dateWindow: "I3D" } : {}
      }
    }));
  }
  const origin = payload.direction === "inbound" ? payload.to : payload.from;
  const destination = payload.direction === "inbound" ? payload.from : payload.to;
  const departDate = payload.direction === "inbound" ? payload.returnDate : payload.departDate;
  if (!origin || !destination || !departDate) return [];
  const legs = [
    {
      id: "1",
      originLocationCode: origin.code,
      destinationLocationCode: destination.code,
      departureDateTimeRange: {
        date: departDate,
        ...payload.flexibleDates ? { dateWindow: "I3D" } : {}
      }
    }
  ];
  if (payload.tripType === "roundtrip" && payload.direction !== "inbound" && payload.returnDate) {
    legs.push({
      id: "2",
      originLocationCode: destination.code,
      destinationLocationCode: origin.code,
      departureDateTimeRange: {
        date: payload.returnDate,
        ...payload.flexibleDates ? { dateWindow: "I3D" } : {}
      }
    });
  }
  return legs;
}
function mapAirport(code, dictionaries) {
  const location = dictionaries.locations?.[code];
  return placeholderAirport(code, location?.cityCode ?? code, location?.countryCode ?? "");
}
function mapItinerary(itinerary, dictionaries) {
  return (itinerary.segments ?? []).map((segment) => {
    const fromCode = segment.departure?.iataCode ?? "";
    const toCode = segment.arrival?.iataCode ?? "";
    const departAt = segment.departure?.at ?? "";
    const arriveAt = segment.arrival?.at ?? "";
    return {
      from: mapAirport(fromCode, dictionaries),
      to: mapAirport(toCode, dictionaries),
      departAt,
      arriveAt,
      durationMinutes: durationToMinutes(segment.duration) || minutesBetween(departAt, arriveAt),
      flightNumber: `${segment.carrierCode ?? ""}${segment.number ?? ""}`
    };
  });
}
function cabinOfOffer(offer, fallback) {
  const pricing = offer.travelerPricings;
  const cabin = pricing?.[0]?.fareDetailsBySegment?.[0]?.cabin;
  return cabin && cabinFromAmadeus[cabin] || fallback;
}
function mapOffers(json, cabin = "economy") {
  const data = json.data ?? [];
  const dictionaries = json.dictionaries ?? {};
  const carriers = dictionaries.carriers ?? {};
  return data.map((offer, index) => {
    const itineraries = offer.itineraries ?? [];
    const outbound = mapItinerary(itineraries[0] ?? {}, dictionaries);
    const inbound = itineraries[1] ? mapItinerary(itineraries[1], dictionaries) : void 0;
    const priceNode = offer.price;
    const validating = offer.validatingAirlineCodes?.[0];
    const firstCarrier = outbound[0]?.flightNumber.replace(/\d+/g, "") ?? validating ?? "XX";
    const airlineCode = validating || firstCarrier;
    const lastOut = outbound[outbound.length - 1];
    return {
      id: String(offer.id ?? `amadeus-${index}`),
      airline: {
        code: airlineCode,
        name: carriers[airlineCode] ?? airlineCode
      },
      cabin: cabinOfOffer(offer, cabin),
      price: Number(priceNode?.grandTotal ?? priceNode?.total ?? 0),
      currency: priceNode?.currency ?? "EUR",
      source: "amadeus",
      seatsLeft: Number(offer.numberOfBookableSeats ?? 0) || 1,
      stops: Math.max(0, outbound.length - 1),
      durationMinutes: durationToMinutes(itineraries[0]?.duration) || (outbound[0] && lastOut ? minutesBetween(outbound[0].departAt, lastOut.arriveAt) : 0),
      refundable: Boolean(offer.pricingOptions?.refundableFare),
      segments: outbound,
      returnSegments: inbound && inbound.length > 0 ? inbound : void 0,
      raw: offer
    };
  });
}
function searchBody(payload, currency, sources) {
  const originDestinations = originDestinationsFrom(payload);
  const ids = originDestinations.map((item) => item.id);
  return {
    currencyCode: currency,
    originDestinations,
    travelers: travelersFrom(payload.passengers),
    sources,
    searchCriteria: {
      maxFlightOffers: Math.min(50, Math.max(1, payload.max || 50)),
      flightFilters: {
        cabinRestrictions: [
          {
            cabin: cabinMap[payload.cabin],
            coverage: "MOST_SEGMENTS",
            originDestinationIds: ids
          }
        ]
      }
    }
  };
}
function sourceAttempts(sources) {
  const primary = sources.length > 0 ? sources : ["GDS"];
  const gdsOnly = primary.filter((item) => item !== "NDC");
  const attempts = [primary];
  if (gdsOnly.length > 0 && gdsOnly.join(",") !== primary.join(",")) attempts.push(gdsOnly);
  return attempts;
}
async function searchFlightOffers(config, payload) {
  const originDestinations = originDestinationsFrom(payload);
  if (originDestinations.length === 0) {
    throw new Error("Select departure, arrival and travel dates.");
  }
  const currencies = [payload.currencyCode || config.currency, config.currency === "NGN" ? "USD" : "EUR"].filter(
    (value, index, list) => value && list.indexOf(value) === index
  );
  let lastError = "No flight offers returned.";
  for (const sources of sourceAttempts(config.sources)) {
    for (const currency of currencies) {
      const result = await amadeusFetch(config, "/v2/shopping/flight-offers", {
        method: "POST",
        body: JSON.stringify(searchBody(payload, currency, sources))
      });
      if (result.ok) {
        const offers = mapOffers(result.json, payload.cabin);
        return {
          data: result.json.data,
          dictionaries: result.json.dictionaries,
          offers,
          currency: offers[0]?.currency ?? currency,
          officeId: config.officeId,
          sources
        };
      }
      lastError = amadeusError(result.json, `Amadeus search failed (${result.status})`);
      if (!/currency|source|ndc/i.test(lastError)) break;
    }
  }
  throw new Error(lastError);
}
async function priceFlightOffers(config, flightOffers, include = ["detailed-fare-rules"]) {
  const offers = flightOffers.filter((item) => item && typeof item === "object");
  if (offers.length === 0) throw new Error("No flight offer to revalidate.");
  const includeList = include.filter(Boolean);
  if (!includeList.includes("detailed-fare-rules")) includeList.push("detailed-fare-rules");
  const query = includeList.length ? `?include=${encodeURIComponent(includeList.join(","))}` : "";
  const result = await amadeusFetch(config, `/v1/shopping/flight-offers/pricing${query}`, {
    method: "POST",
    body: JSON.stringify({
      data: {
        type: "flight-offers-pricing",
        flightOffers: offers
      }
    })
  });
  if (!result.ok) {
    throw new Error(amadeusError(result.json, `Amadeus pricing failed (${result.status})`));
  }
  const data = result.json.data;
  const priced = data?.flightOffers ?? [];
  const mapped = mapOffers({ data: priced, dictionaries: result.json.dictionaries }, "economy");
  const total = mapped.reduce((sum, offer) => sum + offer.price, 0);
  return {
    ...result.json,
    offers: mapped,
    total,
    currency: mapped[0]?.currency,
    officeId: config.officeId
  };
}
async function seatmapsForOffers(config, flightOffers) {
  const offers = flightOffers.filter((item) => item && typeof item === "object");
  if (offers.length === 0) throw new Error("No flight offer for seat maps.");
  const result = await amadeusFetch(config, "/v1/shopping/seatmaps", {
    method: "POST",
    body: JSON.stringify({ data: offers })
  });
  if (!result.ok) {
    throw new Error(amadeusError(result.json, `Amadeus seat maps failed (${result.status})`));
  }
  return result.json;
}
function isAmadeusBookingEnabled(env = process.env) {
  return String(env.AMADEUS_BOOKING_ENABLED || "").toLowerCase() === "true";
}
function isAmadeusAutoIssueEnabled(env = process.env) {
  const raw = env.AMADEUS_AUTO_ISSUE;
  if (raw == null || raw === "") return true;
  return String(raw).toLowerCase() !== "false";
}
async function createFlightOrder(config, orderData) {
  const flightOffers = orderData.flightOffers;
  const travelers = orderData.travelers;
  if (!flightOffers?.length) throw new Error("flightOffers are required to create a booking");
  if (!travelers?.length) throw new Error("travelers are required to create a booking");
  const cleanedOffers = flightOffers.map(
    (item) => item && typeof item === "object" ? sanitizeOfferForBooking(item) : item
  );
  const result = await amadeusFetch(config, "/v1/booking/flight-orders", {
    method: "POST",
    body: JSON.stringify({
      data: {
        type: "flight-order",
        ...orderData,
        flightOffers: cleanedOffers
      }
    })
  });
  return { ok: result.ok, status: result.status, json: result.json };
}
async function getFlightOrder(config, orderId) {
  const id = String(orderId || "").trim();
  if (!id) throw new Error("orderId is required");
  const result = await amadeusFetch(config, `/v1/booking/flight-orders/${encodeURIComponent(id)}`);
  return { ok: result.ok, status: result.status, json: result.json };
}
async function cancelFlightOrder(config, orderId) {
  const id = String(orderId || "").trim();
  if (!id) throw new Error("orderId is required");
  const token = await getToken(config);
  const response = await fetch(`${hostBase(config)}/v1/booking/flight-orders/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json"
    }
  });
  const json = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, json };
}
async function setFlightOrderCommission(config, orderId, options = {}) {
  const id = String(orderId || "").trim();
  if (!id) throw new Error("orderId is required");
  const percentage = options.percentage != null ? String(options.percentage) : String(process.env.AMADEUS_COMMISSION_PERCENT != null ? process.env.AMADEUS_COMMISSION_PERCENT : "0");
  const value = { commissionType: "NEW" };
  if (options.amount != null && options.amount !== "") value.amount = String(options.amount);
  else value.percentage = percentage;
  const result = await amadeusFetch(config, `/v1/booking/flight-orders/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { Accept: "application/vnd.amadeus+json" },
    body: JSON.stringify({
      data: {
        type: "flight-order",
        id,
        commissions: [{ controls: ["MANUAL"], values: [value] }]
      }
    })
  });
  return { ok: result.ok, status: result.status, json: result.json };
}
async function issueFlightOrder(config, orderId, formOfPayments) {
  const id = String(orderId || "").trim();
  if (!id) throw new Error("orderId is required");
  try {
    await setFlightOrderCommission(config, id);
  } catch (err) {
    console.warn("[Amadeus] Commission PATCH before issuance:", err instanceof Error ? err.message : err);
  }
  const fops = formOfPayments?.length ? formOfPayments : [{ other: { method: "CASH" } }];
  const result = await amadeusFetch(config, `/v1/booking/flight-orders/${encodeURIComponent(id)}/issuance`, {
    method: "POST",
    body: JSON.stringify({ data: { formOfPayments: fops } })
  });
  return { ok: result.ok, status: result.status, json: result.json };
}
async function hotelsByCity(config, cityCode) {
  const code = cityCode.trim().toUpperCase();
  if (!code) throw new Error("cityCode is required.");
  const params = new URLSearchParams({ cityCode: code });
  const result = await amadeusFetch(config, `/v1/reference-data/locations/hotels/by-city?${params}`);
  if (!result.ok) {
    throw new Error(amadeusError(result.json, `Amadeus hotel list failed (${result.status})`));
  }
  return result.json;
}
async function hotelOffers(config, query) {
  let hotelIds = (query.hotelIds ?? []).map((id) => id.trim()).filter(Boolean);
  if (hotelIds.length === 0 && query.cityCode) {
    const list = await hotelsByCity(config, query.cityCode);
    const rows = list.data ?? [];
    hotelIds = rows.map((row) => row.hotelId).filter((id) => Boolean(id)).slice(0, 20);
  }
  if (hotelIds.length === 0) throw new Error("No hotel ids to search.");
  const params = new URLSearchParams({
    hotelIds: hotelIds.join(","),
    checkInDate: query.checkInDate,
    checkOutDate: query.checkOutDate,
    adults: String(Math.max(1, query.adults ?? 1)),
    currency: query.currency || config.currency
  });
  const result = await amadeusFetch(config, `/v3/shopping/hotel-offers?${params}`);
  if (!result.ok) {
    throw new Error(amadeusError(result.json, `Amadeus hotel offers failed (${result.status})`));
  }
  return result.json;
}
function pad2(n) {
  return String(n).padStart(2, "0");
}
function addDaysIso(isoDate, delta) {
  const parts = String(isoDate || "").slice(0, 10).split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !n)) return null;
  const dt = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
  dt.setDate(dt.getDate() + delta);
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
}
async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await worker(items[index], index);
    }
  });
  await Promise.all(runners);
  return results;
}
function minOfferPrice(result) {
  const offers = result.offers ?? [];
  let min = null;
  let currency;
  for (const offer of offers) {
    if (!Number.isFinite(offer.price)) continue;
    if (min == null || offer.price < min) {
      min = offer.price;
      currency = offer.currency;
    }
  }
  return { minPrice: min, currency };
}
async function nearbyDateFares(config, payload) {
  if (payload.tripType === "multicity") {
    return { dates: [], skipped: true, reason: "multi-city", mode: "list" };
  }
  if (!payload.from || !payload.to || !payload.departDate) {
    throw new Error("origin, destination, and departureDate are required");
  }
  const selectedDep = payload.departDate.slice(0, 10);
  const selectedRet = payload.returnDate ? payload.returnDate.slice(0, 10) : null;
  const isRoundTrip = payload.tripType === "roundtrip" && Boolean(selectedRet);
  const defaultRange = isRoundTrip ? 2 : 3;
  const range = Math.min(Math.max(payload.rangeDays || defaultRange, 1), isRoundTrip ? 3 : 7);
  const today = /* @__PURE__ */ new Date();
  const todayIso = `${today.getFullYear()}-${pad2(today.getMonth() + 1)}-${pad2(today.getDate())}`;
  const offsets = [];
  for (let d = -range; d <= range; d += 1) offsets.push(d);
  const priceOneSearch = async (departureDate, returnDate) => {
    try {
      const result = await searchFlightOffers(config, {
        ...payload,
        departDate: departureDate,
        returnDate: returnDate || "",
        flexibleDates: false,
        max: 5
      });
      return minOfferPrice(result);
    } catch {
      return { minPrice: null, currency: payload.currencyCode || config.currency };
    }
  };
  if (isRoundTrip && selectedRet) {
    const departures = offsets.map((offset) => addDaysIso(selectedDep, offset)).filter((d) => Boolean(d && d >= todayIso));
    const returns = offsets.map((offset) => addDaysIso(selectedRet, offset)).filter((d) => Boolean(d));
    const jobs = [];
    for (const departureDate of departures) {
      for (const returnDate of returns) {
        jobs.push({
          departureDate,
          returnDate,
          skip: returnDate < departureDate
        });
      }
    }
    const cells = await mapWithConcurrency(jobs, 4, async (job) => {
      const selected = job.departureDate === selectedDep && job.returnDate === selectedRet;
      if (job.skip) {
        return {
          departureDate: job.departureDate,
          returnDate: job.returnDate,
          minPrice: null,
          currency: payload.currencyCode || config.currency,
          available: false,
          selected
        };
      }
      const priced = await priceOneSearch(job.departureDate, job.returnDate);
      return {
        departureDate: job.departureDate,
        returnDate: job.returnDate,
        minPrice: priced.minPrice,
        currency: priced.currency || payload.currencyCode || config.currency,
        available: priced.minPrice != null,
        selected
      };
    });
    return {
      mode: "matrix",
      departures,
      returns,
      cells,
      selectedDeparture: selectedDep,
      selectedReturn: selectedRet,
      dates: []
    };
  }
  const dateJobs = offsets.map((offset) => {
    const departureDate = addDaysIso(selectedDep, offset);
    return {
      offset,
      departureDate,
      skip: !departureDate || departureDate < todayIso
    };
  });
  const dates = await mapWithConcurrency(dateJobs, 3, async (job) => {
    if (job.skip || !job.departureDate) {
      return {
        date: job.departureDate || selectedDep,
        offset: job.offset,
        minPrice: null,
        currency: payload.currencyCode || config.currency,
        available: false,
        selected: job.offset === 0
      };
    }
    const priced = await priceOneSearch(job.departureDate, null);
    return {
      date: job.departureDate,
      offset: job.offset,
      minPrice: priced.minPrice,
      currency: priced.currency || payload.currencyCode || config.currency,
      available: priced.minPrice != null,
      selected: job.offset === 0
    };
  });
  return { mode: "list", dates };
}
async function healthCheck(config) {
  await getToken(config);
  return {
    ok: true,
    env: config.env,
    baseUrl: hostBase(config),
    officeId: config.officeId || null,
    wsap: config.wsap || null,
    sources: config.sources,
    booking: isAmadeusBookingEnabled(),
    autoIssue: isAmadeusBookingEnabled() && isAmadeusAutoIssueEnabled()
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  amadeusError,
  cancelFlightOrder,
  createFlightOrder,
  getFlightOrder,
  getToken,
  healthCheck,
  hostBase,
  hotelOffers,
  hotelsByCity,
  isAmadeusAutoIssueEnabled,
  isAmadeusBookingEnabled,
  issueFlightOrder,
  mapOffers,
  nearbyDateFares,
  normalizeSearchPayload,
  priceFlightOffers,
  readAmadeusEnv,
  sanitizeOfferForBooking,
  searchFlightOffers,
  seatmapsForOffers,
  setFlightOrderCommission
});
