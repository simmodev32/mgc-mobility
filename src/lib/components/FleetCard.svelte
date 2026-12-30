<!-- src/lib/components/FleetCard.svelte -->
<!-- Extracted from Fleet.svelte so the same card can be reused as a strip
     on the airport-visitor-rentals / corporate-rentals pages. -->
<script>
  import { goto } from '$app/navigation';
  import { selectedVehicleId, requestBookingPanel } from '$lib/stores/booking.js';
  import { toIndicativeUsd } from '$lib/data/rental-terms.js';

  let { car } = $props();

  function bookThisCar() {
    selectedVehicleId.set(car.id);

    const bar = document.getElementById('booking-bar');
    if (bar) {
      // Mobile/tablet (<=1279px): the bar is hidden inline behind a trigger and
      // only opens as a modal — scrolling to it would scroll to a hidden element.
      if (window.innerWidth <= 1279) {
        requestBookingPanel.set(true);
        return;
      }
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      bar.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    } else {
      // No booking bar on this page (e.g. a sub-page) — go to the homepage's.
      goto('/#booking-bar');
    }
  }
</script>

<div class="car-card">
  <div class="car-image-wrap">
    <img src={car.image} alt={car.name} class="car-image" />
  </div>
  <div class="car-body">
    <div class="car-name">{car.name}{#if car.color} <span class="car-color">({car.color})</span>{/if}</div>
    <div class="car-meta">
      {#if car.year}{car.year} · {/if}TTD {car.pricePerDay.toLocaleString()}<span>/day</span>
      <span class="car-meta-usd">(approx. USD {toIndicativeUsd(car.pricePerDay)}/day)</span>
    </div>

    <div class="car-specs">
      <div class="spec">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 11V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v5"/>
          <path d="M3 11h18l-1.2 7.2a2 2 0 0 1-2 1.8H6.2a2 2 0 0 1-2-1.8L3 11z"/>
          <path d="M7 20v1M17 20v1"/>
        </svg>
        <span>{car.seats != null ? `${car.seats} Seats` : 'Seats: TBC'}</span>
      </div>
      <div class="spec-divider"></div>
      <div class="spec">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>
        </svg>
        <span>{car.transmission}</span>
      </div>
      <div class="spec-divider"></div>
      <!-- TODO: fleet.js has no confirmed fuel-efficiency data yet — showing category as the third spec until fuel is filled in -->
      <div class="spec">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/>
          <path d="M3 16a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H6v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>
        </svg>
        <span>{car.category}</span>
      </div>
      {#if car.fuel}
        <div class="spec-divider"></div>
        <div class="spec">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>
          </svg>
          <span>{car.fuel}</span>
        </div>
      {/if}
      {#if car.luggage != null}
        <div class="spec-divider"></div>
        <div class="spec">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>
          </svg>
          <span>{car.luggage} Bags</span>
        </div>
      {/if}
      {#if car.aircon}
        <div class="spec-divider"></div>
        <div class="spec">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/>
          </svg>
          <span>A/C</span>
        </div>
      {/if}
    </div>

    <button type="button" class="car-btn" onclick={bookThisCar}>Book this car</button>
  </div>
</div>

<style>
  .car-card {
    background: var(--white);
    border: 1px solid var(--line);
    border-radius: var(--radius-sm);
    overflow: hidden;
    transition: border-color 0.25s, transform 0.25s, box-shadow 0.25s;
  }
  .car-card:hover {
    border-color: var(--gold);
    transform: translateY(-5px);
    box-shadow: 0 16px 40px rgba(10,10,10,0.08);
  }

  .car-image-wrap {
    position: relative;
    overflow: hidden;
    aspect-ratio: 16 / 10;
  }

  .car-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.4s ease;
  }
  .car-card:hover .car-image {
    transform: scale(1.04);
  }

  .car-body {
    padding: 1.4rem 1.4rem 1.6rem;
    text-align: center;
  }

  .car-name {
    font-family: var(--font-display);
    font-size: 1.25rem;
    color: var(--ink);
    margin-bottom: 0.3rem;
  }

  .car-meta {
    font-size: 0.8rem;
    color: var(--ink-muted);
    margin-bottom: 1.2rem;
  }
  .car-meta span { color: var(--gold-dim); }
  .car-color { color: var(--ink-muted); font-weight: 400; }
  .car-meta-usd {
    display: block;
    font-size: 0.7rem;
    color: var(--ink-muted);
    opacity: 0.75;
    margin-top: 0.15rem;
  }

  /* ── SPECS ── */
  .car-specs {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.6rem 0.75rem;
    padding: 1rem 0;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
    margin-bottom: 1.4rem;
  }

  .spec {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    color: var(--ink-muted);
  }
  .spec svg { color: var(--gold-dim); flex-shrink: 0; }
  .spec span {
    font-size: 0.75rem;
    white-space: nowrap;
  }

  .spec-divider {
    width: 1px;
    height: 20px;
    background: var(--line);
    flex-shrink: 0;
  }

  /* ── FOOTER ── */
  .car-btn {
    display: inline-block;
    width: 100%;
    background: var(--gold);
    color: var(--black);
    font-family: var(--font-display);
    font-size: 0.78rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.75rem 1rem;
    border: none;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: background 0.2s;
  }
  .car-btn:hover { background: var(--gold-dim); }
</style>
