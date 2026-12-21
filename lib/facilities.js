// Central place to add a new facility. Each facility gets its own branded
// public pages (gate, open pre-registration, walk-in) while sharing the
// same database, host list, and admin login - just tagged with `facility`
// so records never mix between them.
//
// To add another facility later: add an entry here, drop its logo in
// /public, add its pages under app/<key>/..., and add its gate-approval
// email env vars if it needs distinct recipients.
export const DEFAULT_FACILITY = "harmony";

// Where visitors should go - shown as a map with a "Get directions" button
// once they finish pre-registering. This is the shared HQ building of
// Harmony Freight, IDL and Aerologix Global, so both facilities use it;
// give a facility its own `location` below if that ever changes.
// (embedUrl is Google Maps' Share -> "Embed a map" URL for the pin.)
const SHARED_OFFICE_LOCATION = {
  name: "WB 42 / WB 43, Dubai Logistics District, Dubai South",
  // Google labels the pin "Aerologix Global" - say so, so Harmony/IDL
  // visitors know they're heading to the right building.
  note: "Our HQ, shared by Harmony Freight, IDL and Aerologix Global - the map pin is labelled Aerologix Global.",
  lat: 24.9162555,
  lng: 55.1239897,
  embedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3307.50232725805!2d55.123989699999996!3d24.916255499999995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xa06c2fb08c59ad%3A0xd9b6dec4d00f2e38!2sAerologix%20Global!5e1!3m2!1sen!2sae!4v1797846045022!5m2!1sen!2sae",
};

export const FACILITIES = {
  harmony: {
    key: "harmony",
    label: process.env.NEXT_PUBLIC_COMPANY_NAME || "Harmony Freight",
    logo: "/logo.png",
    logoHeight: 26,
    gateApprovalEmailEnvVars: ["ADMIN_NOTIFICATION_EMAIL", "HR_NOTIFICATION_EMAIL"],
    location: SHARED_OFFICE_LOCATION,
  },
  idl: {
    key: "idl",
    label: "International Developing Logistics",
    logo: "/idl-logo.png",
    logoHeight: 44,
    gateApprovalEmailEnvVars: ["IDL_GATE_EMAIL_1", "IDL_GATE_EMAIL_2"],
    location: SHARED_OFFICE_LOCATION,
  },
};

export function getFacility(key) {
  return FACILITIES[key] || FACILITIES[DEFAULT_FACILITY];
}

/** Builds a facility-prefixed path, e.g. facilityPath(FACILITIES.idl, "/gate") -> "/idl/gate". */
export function facilityPath(facility, path) {
  return facility.key === DEFAULT_FACILITY ? path : `/${facility.key}${path}`;
}

/** Server-only: resolves a facility's configured gate-approval recipient emails. */
export function getGateApprovalRecipients(facilityKey) {
  const facility = getFacility(facilityKey);
  return facility.gateApprovalEmailEnvVars.map((v) => process.env[v]).filter(Boolean);
}
