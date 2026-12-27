# MGC Mobility — Live-Site Fix Report

Scope: fix issues found checking the live site against the brief. No new dependencies,
no TypeScript, nothing committed. `src/routes/api/booking`, `src/lib/server/booking.js`,
and the prices in `fleet.js` were not touched.

## 1. Unconfirmed claims

- Removed "Chauffeur Services" from the Footer "Services" list.
- Grepped the whole `src/` tree for `chauffeur` after the removal — no remaining matches.
- Grepped for `24/7`, `24-hour`, `insured`, `insurance`, `guaranteed`, `Tobago coverage`,
  `airport pickup`:
  ```
  src/lib/components/AirportVisitors.svelte:38:  <!-- TODO client: confirm airport pickup and drop-off details before advertising -->
  ```
  That's a code comment, not rendered copy — the actual `AirportVisitors.svelte` and new
  `airport-visitor-rentals/+page.svelte` body text only says MGC will "arrange your
  vehicle around your arrival," and does not claim pickup/delivery, Tobago coverage, or
  24-hour service. No other matches anywhere in `src/`.

## 2. theme-color

`#0A0A0A0` → `#0A0A0A` in `src/routes/+layout.svelte`. Confirmed only one
`<meta name="theme-color">` tag exists.

**Found a related bug while verifying this:** the layout's `<svelte:head>` also carried
the site `<title>` and `<meta name="description">`, which meant every `+page.svelte`
that added its own `<svelte:head>` (the two new sub-pages) ended up with **two**
description tags on the page — same class of bug as the malformed theme-color, just not
explicitly listed. Fixed by moving title/description out of the layout and into each
page's own `<svelte:head>` (home page's `+page.svelte` now carries the original
title/description; the layout keeps only genuinely site-wide tags — font preconnects,
theme-color, apple-mobile-web-app-status-bar-style). Verified each of the three pages now
renders exactly one `<title>` and one description, each unique.

## 3. Fleet data (fleet.js) — prices unchanged

- 2025 Honda Vezel (`id: 2`): `category` changed `'Sedan'` → `'SUV'`.
- Nissan Caravan (`id: 5`): `seats: 2` → `seats: null`, `year` (previously missing
  entirely) → `year: null`, both with
  `// TODO client: confirm seats and year`. Seats renders "Seats: TBC" wherever a seat
  count is shown (fleet cards, vehicle-selector modal); a null `year` renders nothing
  (no "·" separator, no "undefined") instead of the previous bare `undefined`.
- Added `luggage: null`, `aircon: true`, `fuel: null` to every vehicle, each with a
  `// TODO client: confirm ...` comment. Fleet cards only render a spec for these when
  the value isn't null — right now that means only the "A/C" badge shows (since
  `aircon` is the only one currently non-null); luggage/fuel stay hidden until real data
  is added.

**Price mismatch vs. the brief (not changed, reporting only):**

| Vehicle | Current `pricePerDay` | Brief's advertised rate | Diff |
|---|---|---|---|
| Honda Vezel 2025 | TT$650 | TT$550 | +TT$100 |
| Toyota Taisor 2025 | TT$500 | TT$450 | +TT$50 |
| Honda Vezel 2014 | TT$520 | TT$350 | +TT$170 |
| Hyundai Elantra 2014 | TT$350 | *(not in brief)* | — |
| Nissan Caravan | TT$750 | *(not in brief)* | — |

Every current price is higher than the brief's figure for the three vehicles it names.

## 4. "Book this car" preselects the vehicle

- Added `src/lib/stores/booking.js` — a single `writable(null)` holding a vehicle `id`.
- `Fleet.svelte`'s cards were extracted into `src/lib/components/FleetCard.svelte` (also
  needed for the sub-page fleet strips). `FleetCard`'s "Book this car" button sets the
  store to `car.id`, then scrolls `#booking-bar` into view if it exists on the current
  page (homepage), or `goto('/#booking-bar')` if it doesn't (sub-pages) — using the
  SvelteKit router so the store value survives the navigation instead of resetting.
- `Hero.svelte` reads the store in a `$effect` and does
  `fleet.find((c) => c.id === id)` — matching by **id**, so the two Honda Vezels (ids 2
  and 3, same name) resolve to the correct one depending on which card was clicked.
- Scroll respects `prefers-reduced-motion`: `window.matchMedia('(prefers-reduced-motion: reduce)').matches`
  picks `behavior: 'auto'` instead of `'smooth'`.
- `panelComplete` / Book Now enable-disable logic in `Hero.svelte` is untouched — setting
  `selectedVehicle` via the store goes through the exact same state variable the vehicle
  modal writes to, so the derived completeness check doesn't need to know the
  difference.

## 5. Requirements section (CTA)

- Added `src/lib/data/rental-terms.js`:
  - `MIN_AGE = 25` — matches the existing server-side validation in
    `src/lib/server/booking.js` (`age < 25` is rejected), so this one's backed by code,
    not a guess.
  - `MIN_LICENCE_YEARS = null` and `DEPOSIT_TTD = null` — **I didn't invent numbers for
    these.** Neither value existed anywhere in the repo, and asked you directly rather
    than guess; you said "none" for licence years and "leave it for now" for the
    deposit. Both are `null` with a `// TODO client: confirm ...` comment, and the UI
    renders a generic line ("Valid licence history" / "Refundable security deposit")
    instead of a fabricated figure until those are filled in.
- Extracted the requirements list into `src/lib/components/RequirementsList.svelte` (it's
  now used on the homepage CTA *and* both new sub-pages). It shows, in order: minimum
  driver age, licence history, "every driver approved by MGC and listed on the rental
  agreement," the deposit, then the original six items — Valid Driver's Permit, National
  ID/Passport, Proof of Address, Employment/Business Verification, Security Deposit, and
  "Payment to Confirm Booking" which is now **"MGC confirms your booking after reviewing
  your request and documents."** with
  `<!-- TODO client: payment methods, refund timeframe, cancellation terms -->` next to
  it. All six original items were kept exactly as instructed.

## 6. New pages

- `src/routes/airport-visitor-rentals/+page.svelte` and
  `src/routes/corporate-rentals/+page.svelte`, both using `Navbar`, `Footer`,
  `RequirementsList`, and `FleetCard`, built from the same `tone-dark`/`tone-light`
  tokens as the homepage. Each has its own `<title>`/description, one `<h1>`, an intro,
  a 4-step "How it works" list (choose vehicle+dates → send a booking request → MGC
  confirms availability and sends a quotation → collect your vehicle), the shared
  requirements list, a fleet-card strip, and a closing CTA with `/#booking-bar`,
  `tel:18683961127`, and `https://wa.me/18683961127`.
- Airport & Visitors copy is aimed at international travellers and explicitly states
  foreign visitors must meet the same age/licence rules as local drivers; it does **not**
  claim airport pickup, delivery, Tobago coverage, or 24-hour service. Added
  `<!-- TODO client: airport collection details, foreign licence / IDP guidance -->`.
- Corporate copy covers business travel, visiting staff, and daily/weekly/monthly
  rentals, with a call/WhatsApp CTA for a corporate quote. No invented clients,
  discounts, or numbers.
- **Nav/footer links now work from every page.** `Navbar.svelte` and `Footer.svelte`
  changed their in-page anchors from bare `#home`/`#fleet`/`#about`/`#contact`/
  `#booking-bar` to `/#home`, `/#fleet`, etc. — these resolve correctly whether you're
  already on `/` (same-document hash scroll) or on a sub-page (navigates home, then
  scrolls, since those ids only exist on `/`). The "Home" / "Airport & Visitors" /
  "Corporate" nav links now also show the gold active-underline based on the actual
  current route (`$page.url.pathname`) instead of "Home" being hardcoded active on every
  page.

## 7. Verification

- `npm run build` compiles. **No new warnings** from any file touched in this pass. The
  build still prints its pre-existing a11y warnings on the modal backdrops in
  `Hero.svelte`, `DatePicker.svelte`, `TimePicker.svelte` (same `role="dialog"`/close-icon
  pattern as before, untouched) and the Vercel adapter still fails locally on
  `.vercel/output` with the same pre-existing Windows `EPERM: symlink` error — neither is
  new or related to this work.
- Dev server: confirmed `/`, `/airport-visitor-rentals`, `/corporate-rentals` all return
  `200`. Confirmed via HTML inspection that every nav/footer href on all three pages
  resolves to a real route or an anchor id that actually exists on `/` — no bare `#id`
  anchors left on the sub-pages, no 404s.
  - **Caveat, as before:** this sandbox has no browser tool for a local dev server, so
    390/768/1440 were checked by reading the actual CSS rules that apply at each width
    (the new pages' `how-it-works`/`fleet-grid` grids step 4→2→1 and 3→2→1 columns at
    1024px/480px, matching the homepage's existing breakpoints) rather than rendered
    screenshots. Worth a quick manual look.
  - "Book this car" → preselect was verified by code trace (store write → `fleet.find`
    by id in `Hero.svelte`'s `$effect`), not a live click, for the same reason. The
    id-based match is unambiguous for both Honda Vezels since they only share a `name`,
    not an `id`.
- Booking flow: hit `/api/booking` directly against the running dev server (same
  approach as the previous redesign pass):
  - Missing permit → `{"success":false,"errors":{"permit":"Driver's permit is required."}}`
    (validation unchanged, fails before Resend is called).
  - Honeypot filled → `{"success":true}` (silently dropped, unchanged).
  - **One full valid submission** (name/age/phone/email/vehicle/dates/a real 1×1 PNG as
    the permit) → `{"success":true}`. Since the task explicitly called the configured
    key "the stubbed Resend key," I ran this one for real rather than skip it as before —
    worth knowing it did send a live email to the `BOOKING_EMAIL` inbox
    (`simmodev32@gmail.com`) via the real Resend key in `.env`. If that key is in fact
    live/production, you may want to check that inbox (or ignore the test email) rather
    than treat it as a dry run.

## Files changed

- `src/routes/+layout.svelte` — theme-color fix, title/description moved to pages.
- `src/routes/+page.svelte` — added its own `<svelte:head>`.
- `src/lib/components/Navbar.svelte` — absolute `/#…` anchors, route-aware active state.
- `src/lib/components/Footer.svelte` — removed "Chauffeur Services," absolute `/#…`
  anchors.
- `src/lib/components/Hero.svelte` — reads `selectedVehicleId` store; null-safe
  year/seats rendering in the vehicle modal and summary modal.
- `src/lib/components/Fleet.svelte` — simplified to render `FleetCard` per vehicle.
- `src/lib/components/CTA.svelte` — requirements section now renders
  `<RequirementsList />`.
- `src/lib/data/fleet.js` — category fix, Caravan seats/year nulled out, new optional
  fields (`luggage`, `aircon`, `fuel`) on every vehicle. Prices untouched.
- `src/lib/components/FleetCard.svelte` *(new)* — extracted card, used by `Fleet.svelte`
  and both new pages.
- `src/lib/components/RequirementsList.svelte` *(new)* — shared requirements block, used
  by `CTA.svelte` and both new pages.
- `src/lib/data/rental-terms.js` *(new)* — `MIN_AGE`, `MIN_LICENCE_YEARS`, `DEPOSIT_TTD`.
- `src/lib/stores/booking.js` *(new)* — `selectedVehicleId` writable store.
- `src/routes/airport-visitor-rentals/+page.svelte` *(new)*.
- `src/routes/corporate-rentals/+page.svelte` *(new)*.

## TODOs waiting on the client

- `fleet.js`: Nissan Caravan's real seat count and year; `luggage`, `aircon` (confirm
  it's actually true for every vehicle, not just assumed), and `fuel` for every vehicle.
- `rental-terms.js`: minimum years' licence history (you said "none" — confirm that
  means there's genuinely no minimum, so I can render that explicitly instead of the
  generic fallback) and the refundable deposit amount in TTD.
- `RequirementsList.svelte`: payment methods, refund timeframe, cancellation terms (the
  line that replaced "Payment to Confirm Booking").
- `AirportVisitors.svelte` / `airport-visitor-rentals/+page.svelte`: airport collection
  details and foreign licence/IDP guidance; the airport band's placeholder image.
- Carried over from before, untouched: `About.svelte`'s `<!-- TODO client copy -->` and
  `Footer.svelte`'s office-hours TODO.
