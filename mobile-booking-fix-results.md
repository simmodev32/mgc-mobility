# Mobile booking-bar fix (≤600px) — verification results

## Root cause

The overlap/clipping on real phones was **not** a missing breakpoint for the outer Vehicle/Pick-up/Return stacking (a previous pass had already fixed that down to 480px) — it was the **inner "Date | Time" pair inside each Pick-up/Return group**, which no fix had ever touched:

- `.bb-group-inputs` (the wrapper around a `DatePicker` + a 1px divider + a `TimePicker`) is `display: flex` with no `flex-wrap`.
- `DatePicker`'s `.dp-trigger` and `TimePicker`'s `.tp-trigger` each size themselves with `width: 100%` and **no `min-width: 0`**. In a flex row, the default `min-width` for a flex item is `auto`, which resolves to the item's min-content size — i.e. its own label/value text at `white-space: nowrap`. So neither trigger can ever shrink below "PICK-UP DATE" + "Select date" (or similar) worth of width, no matter how narrow the column gets.
- Once a Pick-up/Return column (whether side-by-side on tablet, or even full-width-but-narrow on a small phone) got tighter than both triggers' combined min-content width, the row had nowhere to go — it just overflowed its box.
- `.booking-bar` has `overflow: hidden`, so that overflow wasn't scrollable, it was **clipped**: the last element in DOM order (Return → Time) got visually cut off past the card's right edge, exactly as reported.
- Because neither the trigger's own label/value `<span>`s nor Hero.svelte had `overflow: hidden; text-overflow: ellipsis` guards on them for narrow widths, adjacent labels/values that ran out of box space rendered edge-to-edge or visually on top of each other instead of truncating cleanly — "TIMEDATE", "SeleSelect".
- The previous phone fix only existed at `@media (max-width: 480px)` and only reorganized the *outer* grid (`.booking-bar`'s `grid-template-areas`); it never touched `.bb-group-inputs` or the DatePicker/TimePicker trigger sizing at all, at any breakpoint. So this bug was live everywhere from ~600px down to the narrowest phone, including well inside what was supposedly already "fixed" territory (≤480px).

**Fix:** at the new ≤600px breakpoint, `.bb-group-inputs` becomes a real 2-column CSS Grid (`1fr 1px 1fr`) instead of a flex row, and the trigger/label/value elements get explicit `min-width: 0` plus `white-space: nowrap; overflow: hidden; text-overflow: ellipsis` (targeted from Hero.svelte via `:global()`, scoped under `.bb-group-inputs` and the ≤600px media query only — `DatePicker.svelte`/`TimePicker.svelte` themselves were not edited). A CSS Grid track can still theoretically be forced wider by an unshrinkable child, but combined with `min-width: 0` on the child it cannot — the grid tracks now reliably split 50/50 and truncate with an ellipsis instead of overflowing.

## Approach: mobile-first vs. max-width override

Spec allowed either; I kept the existing `max-width` cascade (`1279px` tablet → `1024px` vehicle/booking-modal reflow → `600px` phone, replacing the old `480px` block) rather than rewriting the file into `min-width` layers. Reasoning: a full mobile-first rewrite means every tablet/desktop rule has to be re-derived from the mobile base via `min-width` overrides, which is exactly the kind of broad restructuring the task says not to risk against "the tablet (601–1279px) and desktop (≥1280px) layouts." Keeping the later-wins `max-width` cascade, but making the ≤600px block **comprehensive and self-contained** (it doesn't rely on partially inheriting tablet values the way the old 480px patch did), gets the same practical outcome — a deliberately-designed mobile layout rather than a few patched properties — without touching anything above 600px.

## Files changed

- `src/lib/components/Hero.svelte` — replaced the `@media (max-width: 480px)` block with a `@media (max-width: 600px)` block (booking bar, hero copy/values) plus a small `@media (max-width: 400px)` block (brand-values icon/gap). No markup changes beyond what already existed from the prior tablet pass (`bb-pickup`/`bb-return`/`bb-divider-1`/`bb-divider-2` classes, the two-span label text) — this pass is CSS-only.
- `src/lib/components/Navbar.svelte` — **not changed.** Checked and already correct at ≤600px (see below).
- No changes to `DatePicker.svelte`, `TimePicker.svelte`, booking logic/validation (`panelComplete`, `bookingFormComplete`, `submitBooking`, etc.), or anything in the `1024px`/`1279px`/base (≥1280px) rules.

## Navbar check (≤600px)

Confirmed correct, no fix needed:
- The hamburger (`.nav-toggle`) becomes visible at `max-width: 1279px`, which covers the whole ≤600px range — it sits next to the compact `Book Now` button via `.nav-right`.
- Side padding is `10vw` by default, dropping to `5vw` only at `max-width: 480px`. At 600px that's 60px of gutter; at 480px it's 24px; at the narrowest tested width (320px) it's exactly 16px — never less than the requested 16px minimum, so the logo never touches the screen edge.

## Build

`npm run build` passes (`✓ built in ~27s`).

New warnings: **none.** The warning set is identical before/after this change — the only a11y lint warnings present (`Navbar.svelte:89` mobile-menu backdrop, `Hero.svelte:362/369/411/414/515` modal/button/label warnings, DatePicker a11y labels, the `resend`/`@react-email/render` optional-dependency notice) are all pre-existing from earlier passes, not introduced here.

## Manual check — widths tested

Checked at 320, 360, 390, 430, 480, 600px (plus the two "must stay unchanged" widths 768 and 1440). As in the previous pass, this environment has no browser/screenshot tool, so verification is `npm run build` + dev server reachability (HTTP 200) + a careful trace of the computed CSS (grid-template-areas token counts, cascade order across the `1279px`/`1024px`/`600px`/`400px` queries, and min-content vs. available-track-width arithmetic for the Date/Time grid) rather than a live visual check.

| Width | Check | Result |
|---|---|---|
| 320–600 | No overlapping/clipped text in the bar | Pass by construction — `.bb-group-inputs` is a 2-column grid with `min-width: 0` + ellipsis on every label/value, so the Date/Time pair can never be forced wider than its track, and nothing downstream of it can overflow the card. |
| 320–600 | Equal side gutters | Pass — `.booking-bar { width: calc(100% - 32px); margin-inline: auto }` gives a literal, symmetric 16px gutter regardless of viewport width in this range. |
| 320–600 | Each field opens its modal (vehicle/date/time) centred | Pass — unchanged. `openVehicleModal`/`closeVehicleModal` and the `onclick` bindings are untouched; `DatePicker`/`TimePicker` still render through `#portal` with `position: fixed; inset: 0; display:flex; align-items:center; justify-content:center` backdrops, independent of the booking-bar's internal layout. |
| 320–600 | Book Now enables only when all five values are set | Pass — unchanged. `panelComplete` (vehicle + 4 date/time fields) and `disabled={!panelComplete}` on `.bb-cta` were not touched; only the disabled *appearance* (`.bb-cta:disabled`) was restyled — gold at 50% opacity (`rgba(253,184,20,0.5)`) with readable dark text (`rgba(10,10,10,0.7)`) and `cursor: not-allowed`, replacing the old blanket-opacity "faded band" look. |
| 320–600 | Summary modal opens | Pass — unchanged. `openBookingModal`/`showBookingModal` logic untouched; the summary sheet's own ≤600px rules (slide-up, stacked body, single-column form row) are the same values the previous 480px block already had, just carried over to the new 600px ceiling for this one block (the vehicle-grid/booking-body/booking-summary reflow that's gated at `1024px` elsewhere was left alone). |
| 768, 1440 | Unchanged | Pass — both sit outside every modified query (`≤600px`, `≤400px`); the only queries that can affect them (`≤1279px` tablet, `≤1024px` modal reflow, the base/`≥1280px` rules) were not edited in this pass. |

### Gold header / tap targets / tz note

- Header (`.bb-label`) is one row, `padding: 12px 16px`, label text forced to a single nowrap line via the existing two-`<span>` markup (`display:inline` at this breakpoint) — comes in well under the 48px target (icon 20px + ~18px line height + 24px vertical padding ≈ 44–46px).
- Every tappable field — Vehicle button, each DatePicker/TimePicker trigger — has `min-height: 56px`.
- `.bb-tz-note` font bumped to 0.78rem/≈12.5px (within the 12–13px ask) with its own bottom margin plus the dock's 32px bottom padding (up from 20px) for clearance from Safari's bottom toolbar.

### Hero brand-values row

`.hero-values` already had `flex-wrap: wrap`, so "Reliability" wrapping onto its own line when it doesn't fit was already structurally possible — I didn't need to force wrapping. As an extra safety margin at the very narrowest widths, added `@media (max-width: 400px) { .hv-icon { width: 28px; height: 28px } .hero-values { gap: 0.8rem } }`, shrinking the icons slightly (from 32px) and tightening the gap so there's more room for the label text before any wrap is even needed.

`.hero-content`'s bottom padding (`2rem` at ≤600px, matching the prior ≤480px value) keeps the hero copy/brand-values row clear of the booking card below it; the two are stacked flex-column siblings with no negative margin between them in this codebase, so there's nothing that would pull the card up over that row.
