<!-- src/lib/components/AirportVisitors.svelte -->
<script>
  import { onMount } from 'svelte';
  import gsap from 'gsap';
  import { ScrollTrigger } from 'gsap/ScrollTrigger';

  gsap.registerPlugin(ScrollTrigger);

  let sectionRef = $state(null);

  onMount(() => {
    gsap.fromTo(sectionRef,
      { opacity: 0, y: 30 },
      {
        opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef, start: 'top 80%' }
      }
    );

    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  });
</script>

<section class="airport-section tone-light">
  <div class="airport-band tone-dark" bind:this={sectionRef}>

    <div class="airport-content">
      <div class="airport-icon">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 16.21V14l-8-5V4.5a1.5 1.5 0 0 0-3 0V9l-8 5v2.21l8-2.5V18l-2.5 1.5V21l3.5-1 3.5 1v-1.5L13 18v-4.29z"/>
        </svg>
      </div>
      <h2 class="airport-title">
        Airport &amp;<br><span class="accent">Visitor Rentals</span>
      </h2>
      <p class="airport-body">
        Arriving in Trinidad &amp; Tobago? Book ahead and we'll arrange your vehicle around your arrival.
        <!-- TODO client: confirm airport pickup and drop-off details before advertising -->
      </p>
      <a href="/airport-visitor-rentals" class="airport-btn">Learn more</a>
    </div>

    <div class="airport-media">
      <!-- TODO: add a real airport/arrivals photo for this band; showing a placeholder gradient until then -->
      <div class="airport-media-placeholder"></div>
    </div>

  </div>
</section>

<style>
  .airport-section {
    padding: 0 10vw 100px;
  }

  .airport-band {
    position: relative;
    display: grid;
    grid-template-columns: 1.1fr 1fr;
    align-items: center;
    gap: 3vw;
    border-radius: var(--radius-lg);
    padding: 3.5rem 4vw;
    overflow: hidden;
  }

  .airport-icon {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: rgba(253,184,20,0.12);
    border: 1px solid var(--gold);
    color: var(--gold);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 1.25rem;
  }

  .airport-title {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(2rem, 3.6vw, 2.8rem);
    line-height: 1.1;
    color: #ffffff;
    margin-bottom: 1.1rem;
  }
  .airport-title .accent { color: var(--gold); }

  .airport-body {
    font-size: 0.95rem;
    line-height: 1.75;
    color: var(--tone-muted);
    max-width: 440px;
    margin-bottom: 1.75rem;
  }

  .airport-btn {
    display: inline-flex;
    align-items: center;
    border: 1px solid var(--gold);
    color: var(--gold);
    font-family: var(--font-display);
    font-size: 0.8rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 0.8rem 1.8rem;
    border-radius: var(--radius-sm);
    transition: background 0.2s, color 0.2s;
  }
  .airport-btn:hover {
    background: var(--gold);
    color: var(--black);
  }

  .airport-media {
    position: relative;
    height: 280px;
    border-radius: var(--radius-sm);
    overflow: hidden;
  }

  .airport-media-placeholder {
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(253,184,20,0.18) 0%, #1c1c1c 55%, #000 100%);
  }

  @media (max-width: 1024px) {
    .airport-section { padding: 0 5vw 90px; }

    .airport-band {
      grid-template-columns: 1fr;
      padding: 3rem 2rem;
    }

    .airport-media { height: 220px; order: -1; }
  }

  @media (max-width: 480px) {
    .airport-band { padding: 2.25rem 1.5rem; border-radius: var(--radius-sm); }
    .airport-media { height: 180px; }
  }
</style>
