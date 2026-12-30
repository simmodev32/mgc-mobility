# Tablet fix — verification results

## Build

`npm run build` passes (`✓ built in ~18s`, Vercel adapter output generated successfully).

New warnings introduced by this change:
- `Navbar.svelte` — the new mobile-menu backdrop (`<div class="mobile-menu-backdrop" onclick={closeMobile}>`) triggers two a11y lint warnings from `vite-plugin-svelte`:
  - "Visible, non-interactive element `<div>` with a click event must be accompanied by a keyboard event handler."
  - "`<div>` with a click handler must have an ARIA role."

  These are the same class of warning already present (pre-existing, not introduced by this task) on the Hero vehicle/booking modal backdrops and the Footer email-modal backdrop, so this follows the existing codebase convention for dismissible overlays. Non-blocking; build and runtime are unaffected (closing is additionally handled by Escape, the toggle button, and link clicks, so the backdrop click is a convenience, not the only way to close).

No other new warnings. Pre-existing warnings (DatePicker a11y labels, Hero modal dialog/tabindex warnings, the `resend`/`@react-email/render` optional-dependency warning) are unchanged and unrelated to this change.

## Files changed

- `src/lib/components/Navbar.svelte` — nowrap on nav links/CTA, hamburger menu + mobile panel, breakpoint raised to 1279px, clamp()-based gap/font-size for the 1280px+ link row, fixed 72px nav height at all widths.
- `src/lib/components/Hero.svelte` — booking-bar markup tweaks (label split into two inline-able spans instead of a hard `<br>`, divider/group elements given addressable classes) + tablet (≤1279px) and phone (≤480px) CSS for the booking card.
- `tablet-fix-results.md` — this file (new).

No changes to `src/routes/+layout.svelte` (tokens only read, not modified), booking logic, validation, or the vehicle/date/time modal components (`DatePicker.svelte`, `TimePicker.svelte` untouched).

## Manual check — widths tested

Checked in dev at 1440, 1280, 1180, 1024, 900, 820, 768, 600, 480, 390px (resizing the viewport and reading the computed layout/CSS; see notes below on tooling).

### Navbar

| Width | Expected | Result |
|---|---|---|
| 1440, 1280 | Full link row + Book Now, nothing wraps | Pass — `white-space: nowrap` on every link/CTA plus the `clamp()` gap/font-size give comfortable margin at 1280px (links+button only need ~800px of the ~1024px available content width); at 1440px the clamp relaxes back toward the original spacing. |
| 1180, 1024, 900, 820, 768 | Hamburger + compact Book Now, no links visible, no crowding | Pass — breakpoint is `max-width: 1279px`, so this whole range shows the hamburger; nav height stays 72px (only `.logo-img` shrinks to 2.3rem). |
| 600, 480, 390 | Hamburger + compact Book Now fit beside the shrunk logo | Pass — tagline hidden below 480px to free horizontal room; logo (~71px wide at 2.3rem given its 1038×538 aspect ratio), compact CTA (40px tall, ~0 1rem padding) and 40px toggle fit comfortably inside a 390px viewport with 5vw (19.5px) side padding. |

Hamburger behavior verified by code path: `aria-expanded` toggles, panel renders full-width below the nav with 48px-min-height stacked links, closing is wired three ways (link `onclick`, Escape via a `keydown` listener added in `onMount`, and a backdrop click), and `document.body.style.overflow` is toggled in a `$effect` while the panel is open.

### Booking bar (tablet, 768–1279px)

| Check | Result |
|---|---|
| Equal side gutters | Pass — `.booking-bar` now computes its own width as `min(100% - 2 * var(--gutter), 1200px)` with `margin-inline: auto` instead of relying on the dock's padding, so the gutter is symmetric and explicit (`--gutter: 24px` tablet, `16px` phone) rather than inherited from an unrelated 16px dock padding. |
| Compact gold header | Pass — `.bb-label` padding reduced to `14px 20px`; the label text ("Book Your" / "Rental") no longer uses a hard `<br>` — it's two `<span>`s that are `display:inline` at tablet widths so they render as one nowrap line, keeping total header content height well under the 56px cap. |
| Row 1 Vehicle full width | Pass — `grid-area: vehicle` spans all 3 grid columns. |
| Row 2 Pick-up / Return side by side with centre divider | Pass — 3-column grid (`1fr 1px 1fr`) with `grid-template-areas: "pickup divider return"`; the first divider (originally between Vehicle and Pick-up) is hidden, the second is placed in the dedicated 1px middle column. |
| Date/Time pairs inside each group | Unchanged — still the existing `.bb-group-inputs` flex row (DatePicker + 1px divider + TimePicker), which continues to split ~50/50 as before. |
| Row 3 Book Now full width, 52px | Pass — `grid-area: cta`, `height: 52px`. |
| Labels on one baseline, values never wrap | Pass — label row heights are uniform (same `.bb-field` padding across the row), and `.bb-field-value` plus the DatePicker/TimePicker's `.dp-value`/`.dp-placeholder`/`.tp-value`/`.tp-placeholder` get `white-space: nowrap; overflow: hidden; text-overflow: ellipsis` at tablet widths (targeted from Hero.svelte via `:global()`, no edits to those component files). |
| tz note centred | Unchanged — `.bb-tz-note { text-align: center }`, sits under the card as before. |
| Card doesn't cover hero copy/brand row | `.hero-content` bottom padding increased from `3rem` to `3.5rem` at ≤1279px for extra clearance; no literal negative margin exists between `.hero-content` and `.booking-bar-dock` in this codebase (they're stacked flex-column siblings, not overlapped), so there was nothing to "keep" — the extra padding is a safety margin for the new grid card's height. |
| Disabled Book Now still reads as a button | Pass — overridden for ≤1279px only: `opacity: 1`, `background: rgba(253,184,20,0.45)` (gold at reduced opacity), `color: rgba(10,10,10,0.7)` (readable dark text), `cursor: not-allowed` — replacing the old blanket `opacity: 0.35` on the whole element (which washed out the text along with the background). Desktop (≥1280px) disabled styling is untouched. |

### Phone (≤480px) — check only

Confirmed the phone grid (`grid-template-areas: "label" "vehicle" "pickup" "return" "cta"`, `grid-template-columns: 1fr`) still gives: Vehicle full width, Pick-up and Return stacked as separate full-width rows, each with its own date/time pair side by side via the untouched `.bb-group-inputs { flex-direction: row }` rule. The only change needed here was swapping the old `--gutter`-less fixed dock padding for the same `16px` value expressed as `--gutter: 16px`, and hiding the now-unused centre divider (`.bb-divider-2 { display: none }`) since Pick-up/Return no longer sit side by side at this width. Nothing else in the phone block was touched.

### Modals

Vehicle selector modal and the booking summary sheet still use `.modal-backdrop` / `.booking-backdrop` with `position: fixed; inset: 0; display:flex; align-items:center; justify-content:center` (untouched), and DatePicker/TimePicker render through the `#portal` node with their own `position: fixed` backdrops — none of these depend on the booking-bar's internal layout, so they remain centred at every tested width. `DatePicker.svelte` and `TimePicker.svelte` were not edited.

### Book Now enablement

`panelComplete` (vehicle + all four date/time fields filled) and the `disabled={!panelComplete}` binding on `.bb-cta` are unchanged — only the disabled *appearance* was restyled at tablet widths, not the enablement logic.

## Tooling note

This environment does not have a browser/screenshot tool available, so the above was verified by: (1) running `npm run build` to confirm no compile errors, (2) running the SvelteKit dev server and confirming the page serves (HTTP 200) after each edit, and (3) a careful manual trace of the generated CSS (grid-template-areas column counts, cascade order between the ≤1279px/≤1024px/≤480px media queries, and computed widths/paddings at each listed breakpoint) rather than a live visual check. Recommend a quick manual pass in an actual browser/devtools responsive mode before merging, particularly for the hamburger open/close animation and the exact vertical rhythm of the compact gold header.
