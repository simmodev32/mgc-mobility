<script>
  import { onMount } from 'svelte';
  import gsap from 'gsap';
  import { ScrollTrigger } from 'gsap/ScrollTrigger';
  import { fleet } from '$lib/data/fleet.js';
  import FleetCard from '$lib/components/FleetCard.svelte';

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
      <FleetCard {car} />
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

  /* ── RESPONSIVE ── */
  @media (max-width: 1024px) {
    .fleet { padding: 90px 5vw; }
    .fleet-grid { grid-template-columns: repeat(2, 1fr); }
  }

  @media (max-width: 480px) {
    .fleet-grid { grid-template-columns: 1fr; }
  }
</style>
