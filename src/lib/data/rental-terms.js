// Confirmed rental requirements, shared by the homepage CTA and the
// airport-visitor-rentals / corporate-rentals pages. Only put a value here
// once it's actually confirmed — null renders as "to be confirmed" rather
// than a made-up number.

// Matches the server-side validation in src/lib/server/booking.js (age < 25 is rejected).
export const MIN_AGE = 25;

// TODO client: confirm whether MGC requires a minimum years' licence history, and how many.
export const MIN_LICENCE_YEARS = null;

// TODO client: confirm the refundable security deposit amount in TTD.
export const DEPOSIT_TTD = null;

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
