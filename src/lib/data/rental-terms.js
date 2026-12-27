// Confirmed rental requirements, shared by the homepage CTA and the
// airport-visitor-rentals / corporate-rentals pages. Only put a value here
// once it's actually confirmed — null renders as "to be confirmed" rather
// than a made-up number.

// Matches the server-side validation in src/lib/server/booking.js (age < 25 is rejected).
export const MIN_AGE = 25;

export const MIN_LICENCE_YEARS = 3;

export const DEPOSIT_TTD = 2000;

// Confirmed with MGC: deposit is handed back the same day, at vehicle return,
// once the vehicle is inspected and found undamaged.
export const DEPOSIT_REFUND_NOTE =
  'Refunded in full on the day you return the vehicle, once it has been inspected and found undamaged. Deductions apply only for damage, missing fuel, or outstanding violations.';

// Confirmed with MGC: every visitor driving on a non-Trinidad & Tobago licence
// needs an International Driving Permit, with no exceptions by language/country.
export const IDP_REQUIRED_NOTE =
  "An International Driving Permit (IDP) is required for every visitor driving on a foreign (non-T&T) licence — this applies regardless of the licence's country of issue or language.";

// Indicative TTD → USD conversion only, for international visitors sizing up a quote.
// TTD has long traded in a narrow band versus USD; this is a round approximation,
// not a live/bank exchange rate, and is always labelled "indicative" in the UI.
export const TTD_TO_USD_RATE = 6.8;

export function toIndicativeUsd(ttdAmount) {
  return Math.round(ttdAmount / TTD_TO_USD_RATE);
}

// Accepted payment methods, confirmed by MGC.
export const PAYMENT_METHODS = 'Cash or bank transfer / LINX';

// Trinidad & Tobago does not observe daylight saving, so this offset is fixed year-round.
export const TIMEZONE_LABEL = 'Trinidad & Tobago time (AST, UTC−4)';
