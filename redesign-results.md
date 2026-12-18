# MGC Mobility — Visual Redesign Report

Scope: layout/styling only, following the client mockup. Booking logic (vehicle modal,
DatePicker/TimePicker, summary modal, validation, FormData submit to `/api/booking`,
honeypot, error states) is unchanged. `src/routes/api`, `src/lib/server`, and `fleet.js`
were not touched. No new dependencies were added. Nothing was committed.

## 1. Build

`npm run build` → Svelte/Vite compile succeeds (`✓ built in ...`, both client and SSR).

- No new warnings were introduced by any redesigned or new component (Navbar, Hero,
  Fleet, About, CTA, AirportVisitors, DatePicker/TimePicker trigger edits).
- The build does print its usual pre-existing a11y warnings (`a11y_interactive_supports_focus`,
  `a11y_click_events_have_key_events`, `a11y_consider_explicit_label`,
  `a11y_label_has_associated_control`) on the modal backdrops in `Hero.svelte`,
  `DatePicker.svelte`, and `TimePicker.svelte`. These come from the original
  `role="dialog"` backdrop pattern and close-icon buttons, which were not changed —
  same warnings fired before this redesign.
- The Vercel adapter step (`@sveltejs/adapter-vercel`) fails locally with
  `EPERM: operation not permitted, symlink ...` while writing `.vercel/output/functions`.
  This is a pre-existing Windows symlink-permission issue in the adapter's output step,
  unrelated to this change — it happened before this redesign too and only affects the
  local `.vercel/output` folder, not the Svelte/Vite build itself.

## 2. Dev-server / breakpoint check

A dev server was started and the page was confirmed to serve `200` with all anchor ids
present (`#home`, `#booking-bar`, `#fleet`, `#about`, `#contact`, `#portal`).

**Caveat:** this sandbox has no browser/screenshot tool available for a localhost dev
server (only tools for public URLs or a separate cloud sandbox desktop), so the
1440/1024/768/480/390px checks below are a careful trace of the actual CSS rules that
apply at each width, not a rendered screenshot. Please do a quick visual pass yourself
before shipping.

- **1440 / desktop:** Hero is two columns (copy left, media right). Booking bar is one
  row — gold label block, Vehicle, divider, Pick-up (date+time), divider, Return
  (date+time), Book Now pill — centred, max-width 1200px, pulled up over the hero with
  `margin-top: -64px`, 16px side gutters from `.booking-bar-wrap` padding.
- **1024 and 768 (both land in the same `@media (max-width: 1024px)` rule):** Hero
  collapses to one column (copy, then media). Booking bar switches to `flex-wrap`: gold
  label block 100% width, Vehicle 100% width, Pick-up and Return each 50% (side by
  side), Book Now 100% width. Vertical dividers are hidden at this width (they'd just
  float oddly once wrapped). 16px gutters are preserved (only vertical padding changes
  between breakpoints, not horizontal).
- **480 and 390 (both land in `@media (max-width: 480px)`):** Pick-up and Return drop to
  100% width each (stacked), while each one's internal `.bb-group-inputs` stays
  `flex-direction: row`, so date and time stay side by side inside that field, as
  specified. Modals (`.modal`, `.booking-sheet`) switch to the bottom-sheet treatment
  (`border-radius: 16px 16px 0 0`, `align-items: flex-end`) — this was already the
  behaviour for the vehicle/summary modals before this change, now mirrored for the
  restyled booking-sheet. The DatePicker/TimePicker modals are untouched at every width
  — only their trigger button was restyled, not the calendar/time-list popups.
- **Vehicle modal and Book Now enable/disable:** code-traced, unchanged —
  `openVehicleModal`/`selectVehicle`/`panelComplete`/`openBookingModal` are byte-for-byte
  the same logic as before the redesign, just re-skinned markup. `panelComplete` still
  gates the `bb-cta` (Book Now) button's `disabled` attribute exactly as the old
  `panel-btn` did.

## 3. Booking flow check (stubbed Resend key)

Could not drive an actual browser click-through in this environment (no browser
automation tool available), so the flow was verified two ways instead:

1. **Code trace:** `Hero.svelte`'s script block (state, derived values, `submitBooking`,
   `handlePermitUpload`, `handleBackdrop`) was carried over unchanged from the
   pre-redesign file — same field names in the `FormData` (`name`, `age`, `phone`,
   `email`, `vehicle`, `vehicleId`, `pickupDate`, `pickupTime`, `returnDate`,
   `returnTime`, `days`, `totalPrice`, `permit`, `website`), same validation gating.
2. **Live request check against the dev server**, with the real `.env` Resend key in
   place:
   - `POST /api/booking` with a complete payload **minus the permit file** →
     `{"success":false,"errors":{"permit":"Driver's permit is required."}}` — matches
     the existing server-side validation exactly, and importantly **fails before
     Resend is called**, so no real email was sent.
   - `POST /api/booking` with the honeypot `website` field filled →
     `{"success":true}` (silently dropped) — confirms the honeypot still short-circuits
     before any email send, unchanged.
   - A full, valid submission (which *would* email the real `BOOKING_EMAIL` via the live
     Resend key) was deliberately **not** sent from this environment, since that key is
     live, not a test/sandbox key — sending it would have emailed the real inbox as a
     side effect. If you want that last mile verified, run one through the browser
     yourself, or swap in a Resend test key first.

## 4. Files changed

- `src/routes/+layout.svelte` — added light-section + radius tokens to `:root`, imports
  `app.css`.
- `src/app.css` *(new)* — `.tone-dark` / `.tone-light` utility classes (the "tone" switch
  sections use instead of hardcoding colours) and `.on-gold` for text sitting on a gold
  fill.
- `src/routes/+page.svelte` — added `<AirportVisitors />` after `<Fleet />`.
- `src/lib/components/Navbar.svelte` — full redesign (logo + tagline, 6-link nav, gold
  Book Now with calendar icon, active underline). Mobile keeps the pre-existing
  behaviour (links hidden, CTA visible) rather than adding a new hamburger menu, since
  the brief said to keep "the existing menu behaviour."
- `src/lib/components/Hero.svelte` — full redesign: two-column hero, new headline/sub,
  three brand-value icons, old right-side booking panel removed, new horizontal booking
  bar built from the same state/bindings, vehicle + summary modals otherwise unchanged
  structurally (summary modal was already converted to a bottom sheet in an earlier
  pass this session, kept as-is here).
- `src/lib/components/DatePicker.svelte` / `TimePicker.svelte` — **trigger styling
  only** (`.dp-trigger`/`.tp-trigger` and their label/value/placeholder colours) switched
  to the light tokens, since both are now only ever embedded in the white booking bar.
  The calendar/time-list modal markup and styling are untouched.
- `src/lib/components/Fleet.svelte` — light section, brush-stroke SVG underline, redone
  cards (16:10 image, centred name, 3-icon spec row), "Rent Now" → "Book this car".
- `src/lib/components/AirportVisitors.svelte` *(new)* — dark rounded band inside the
  light page, plane icon, copy, image placeholder, gold outline "Learn more" button.
- `src/lib/components/About.svelte` — light tone; eyebrow moved out of the heading flow
  into a sticky left margin-note column; image+copy regrouped into a narrower
  image / wider copy sub-grid so it reads differently from Fleet/CTA.
- `src/lib/components/CTA.svelte` — light tone; rebuilt as a single centred closing
  section (heading/sub/actions centred, requirements shown as a centred 3-column grid)
  instead of the old left-copy/right-card split.
- Not touched: `Footer.svelte` (stays dark, no visual spec given), `src/lib/data/fleet.js`,
  `src/routes/api/**`, `src/lib/server/**`.

## 5. Placeholder images

- **Hero right-column photo** — `static/images/hero.jpg` does not exist in the repo, so
  `Hero.svelte` renders a dark gradient `div.hero-media-placeholder` with a left-edge
  mask, per the fallback instruction. TODO comment left in the markup.
- **Airport & Visitors band photo** — no airport/arrivals image was supplied, so
  `AirportVisitors.svelte` renders a gradient `div.airport-media-placeholder`. TODO
  comment left in the markup.

## 6. TODOs left in code

- `Navbar.svelte` — `/airport-visitor-rentals` and `/corporate-rentals` are routed but
  flagged `TODO: route to a real page once ... content is ready`.
- `Hero.svelte` — `TODO: add static/images/hero.jpg (client-supplied hero car photo)`.
- `Fleet.svelte` — `TODO: fleet.js has no fuel-efficiency, engine or drive field yet —
  showing category as the third spec until the data is added`.
- `AirportVisitors.svelte` — `<!-- TODO client: confirm airport pickup and drop-off
  details before advertising -->` next to the body copy, plus a TODO on the image
  placeholder.
- Pre-existing TODOs left as-is (not part of this redesign): `About.svelte`
  `<!-- TODO client copy -->`, `Footer.svelte` `<!-- TODO client must confirm office
  hours -->`.
