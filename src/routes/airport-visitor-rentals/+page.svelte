<script>
  import Navbar from '$lib/components/Navbar.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import FleetCard from '$lib/components/FleetCard.svelte';
  import RequirementsList from '$lib/components/RequirementsList.svelte';
  import { fleet } from '$lib/data/fleet.js';
</script>

<svelte:head>
  <title>Airport &amp; Visitor Rentals | MGC Mobility</title>
  <meta name="description" content="Car rental in Trinidad and Tobago for international travellers and visitors. Choose a vehicle, send a booking request, and MGC will confirm availability for your dates." />
</svelte:head>

<Navbar />

<section class="page-hero tone-dark">
  <div class="page-hero-inner">
    <div class="eyebrow">For Travellers &amp; Visitors</div>
    <h1 class="page-title">Airport &amp; Visitor Rentals</h1>
    <p class="page-intro">
      Arriving in Trinidad &amp; Tobago? Choose your vehicle and dates ahead of time and send us a
      booking request — our team will confirm availability and get back to you with a quotation.
      Foreign visitors must meet the same minimum age and driving licence requirements as local
      drivers.
    </p>
    <!-- TODO client: airport collection details, foreign licence / IDP guidance -->
    <a href="/#booking-bar" class="btn-primary">Browse the Fleet &amp; Book</a>
  </div>
</section>

<section class="how-it-works tone-light">
  <div class="how-inner">
    <div class="section-eyebrow">How It Works</div>
    <h2 class="section-heading">From request to keys in hand</h2>
    <ol class="steps">
      <li>
        <span class="step-num">1</span>
        <span class="step-text">Choose a vehicle and your pick-up / return dates.</span>
      </li>
      <li>
        <span class="step-num">2</span>
        <span class="step-text">Send a booking request with your details and driver's permit.</span>
      </li>
      <li>
        <span class="step-num">3</span>
        <span class="step-text">MGC confirms availability and sends you a quotation.</span>
      </li>
      <li>
        <span class="step-num">4</span>
        <span class="step-text">Collect your vehicle.</span>
      </li>
    </ol>
  </div>
</section>

<section class="requirements-section tone-light off-white">
  <RequirementsList />
</section>

<section class="fleet-strip tone-light">
  <div class="section-eyebrow">Our Fleet</div>
  <h2 class="section-heading">Available Vehicles</h2>
  <div class="fleet-grid">
    {#each fleet as car}
      <FleetCard {car} />
    {/each}
  </div>
</section>

<section class="page-cta tone-dark">
  <div class="cta-inner">
    <h2 class="cta-heading">Ready to book your rental?</h2>
    <p class="cta-sub">Send a booking request online, or reach us directly.</p>
    <div class="cta-actions">
      <a href="/#booking-bar" class="btn-primary">Book Now</a>
      <a href="tel:18683961127" class="btn-ghost">Call 1 (868) 396-1127</a>
      <a href="https://wa.me/18683961127" class="btn-ghost">WhatsApp</a>
    </div>
  </div>
</section>

<Footer />

<style>
  /* ══ HERO ══ */
  .page-hero {
    padding: calc(72px + 4rem) 10vw 5rem;
  }

  .page-hero-inner {
    max-width: 680px;
  }

  .eyebrow {
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 1rem;
  }

  .page-title {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(2.4rem, 5vw, 3.6rem);
    line-height: 1.1;
    color: #ffffff;
    margin-bottom: 1.25rem;
  }

  .page-intro {
    font-size: 1rem;
    line-height: 1.75;
    color: rgba(255,255,255,0.7);
    margin-bottom: 2rem;
  }

  .btn-primary {
    display: inline-flex;
    align-items: center;
    background: var(--gold);
    color: var(--black);
    font-family: var(--font-display);
    font-size: 0.82rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 0.9rem 1.8rem;
    border-radius: var(--radius-sm);
    transition: background 0.2s;
  }
  .btn-primary:hover { background: var(--gold-dim); }

  /* ══ HOW IT WORKS ══ */
  .how-inner {
    max-width: 1000px;
    margin: 0 auto;
  }

  .how-it-works, .fleet-strip {
    padding: 80px 10vw;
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
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(2rem, 3.6vw, 2.6rem);
    line-height: 1.15;
    color: var(--ink);
    margin-bottom: 2.5rem;
  }

  .steps {
    list-style: none;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1.5rem;
  }

  .steps li {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .step-num {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--gold);
    color: var(--black);
    font-family: var(--font-display);
    font-size: 0.95rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .step-text {
    font-size: 0.9rem;
    line-height: 1.6;
    color: var(--ink-muted);
  }

  /* ══ REQUIREMENTS ══ */
  .requirements-section {
    padding: 80px 10vw;
    text-align: center;
  }

  /* ══ FLEET STRIP ══ */
  .fleet-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.75rem;
  }

  /* ══ CTA ══ */
  .page-cta {
    padding: 90px 10vw;
    text-align: center;
  }

  .cta-inner { max-width: 640px; margin: 0 auto; }

  .cta-heading {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(2rem, 4vw, 2.8rem);
    color: #ffffff;
    margin-bottom: 0.75rem;
  }

  .cta-sub {
    font-size: 0.95rem;
    color: rgba(255,255,255,0.65);
    margin-bottom: 2rem;
  }

  .cta-actions {
    display: flex;
    justify-content: center;
    gap: 1rem;
    flex-wrap: wrap;
  }

  .btn-ghost {
    display: inline-flex;
    align-items: center;
    background: transparent;
    color: #ffffff;
    font-family: var(--font-display);
    font-size: 0.82rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 0.9rem 1.8rem;
    border-radius: var(--radius-sm);
    border: 1px solid rgba(255,255,255,0.3);
    transition: border-color 0.2s;
  }
  .btn-ghost:hover { border-color: #ffffff; }

  /* ══ RESPONSIVE ══ */
  @media (max-width: 1024px) {
    .page-hero, .how-it-works, .fleet-strip, .requirements-section, .page-cta {
      padding-left: 5vw;
      padding-right: 5vw;
    }
    .steps { grid-template-columns: 1fr 1fr; }
    .fleet-grid { grid-template-columns: repeat(2, 1fr); }
  }

  @media (max-width: 480px) {
    .page-hero { padding-top: calc(72px + 2.5rem); padding-bottom: 3rem; }
    .steps { grid-template-columns: 1fr; }
    .fleet-grid { grid-template-columns: 1fr; }
  }
</style>
