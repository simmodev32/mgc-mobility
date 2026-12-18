<script>
  import { onMount } from 'svelte';
  import gsap from 'gsap';
  import { ScrollTrigger } from 'gsap/ScrollTrigger';
  import { fleet } from '$lib/data/fleet.js';

  gsap.registerPlugin(ScrollTrigger);

  let sectionRef = $state(null);
  let headerRef = $state(null);
  let gridRef = $state(null);

  onMount(() => {
    gsap.fromTo(headerRef,
      { opacity: 0, y: 30 },
      {
        opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef, start: 'top 75%' }
      }
    );

    gsap.fromTo(gridRef.querySelectorAll('.car-card'),
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 0.7, ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: gridRef, start: 'top 80%' }
      }
    );

    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  });
</script>

<section class="fleet tone-light" id="fleet" bind:this={sectionRef}>

  <div class="fleet-header" bind:this={headerRef}>
    <div class="section-eyebrow">Our Fleet</div>
    <h2 class="section-heading">
      Choose Your Vehicle
      <svg class="heading-brush" width="220" height="14" viewBox="0 0 220 14" fill="none" preserveAspectRatio="none">
        <path d="M2 10c34-7 70-9 108-8 36 1 70 4 108 1" stroke="var(--gold)" stroke-width="5" stroke-linecap="round"/>
      </svg>
    </h2>
  </div>

  <div class="fleet-grid" bind:this={gridRef}>
    {#each fleet as car}
      <div class="car-card">
        <div class="car-image-wrap">
          <img src={car.image} alt={car.name} class="car-image" />
        </div>
        <div class="car-body">
          <div class="car-name">{car.name}</div>
          <div class="car-meta">{car.year} · TTD {car.pricePerDay.toLocaleString()}<span>/day</span></div>

          <div class="car-specs">
            <div class="spec">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 11V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v5"/>
                <path d="M3 11h18l-1.2 7.2a2 2 0 0 1-2 1.8H6.2a2 2 0 0 1-2-1.8L3 11z"/>
                <path d="M7 20v1M17 20v1"/>
              </svg>
              <span>{car.seats} Seats</span>
            </div>
            <div class="spec-divider"></div>
            <div class="spec">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>
              </svg>
              <span>{car.transmission}</span>
            </div>
            <div class="spec-divider"></div>
            <!-- TODO: fleet.js has no fuel-efficiency, engine or drive field yet — showing category as the third spec until the data is added -->
            <div class="spec">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/>
                <path d="M3 16a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H6v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>
              </svg>
              <span>{car.category}</span>
            </div>
          </div>

          <a href="#home" class="car-btn">Book this car</a>
        </div>
      </div>
    {/each}
  </div>

</section>

<style>
  .fleet {
    padding: 100px 10vw;
  }

  /* ── HEADER ── */
  .fleet-header {
    margin-bottom: 3.5rem;
  }

  .section-eyebrow {
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--gold-dim);
    margin-bottom: 0.75rem;
  }

  .section-heading {
    position: relative;
    display: inline-block;
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(2.4rem, 4.5vw, 3rem);
    line-height: 1.1;
    color: var(--ink);
  }

  .heading-brush {
    display: block;
    width: 70%;
    max-width: 220px;
    height: auto;
    margin-top: 0.3rem;
  }

  /* ── GRID ── */
  .fleet-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.75rem;
  }

  /* ── CARD ── */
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

  /* ── SPECS ── */
  .car-specs {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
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

  /* ── RESPONSIVE ── */
  @media (max-width: 1024px) {
    .fleet { padding: 90px 5vw; }
    .fleet-grid { grid-template-columns: repeat(2, 1fr); }
  }

  @media (max-width: 480px) {
    .fleet-grid { grid-template-columns: 1fr; }
  }
</style>
