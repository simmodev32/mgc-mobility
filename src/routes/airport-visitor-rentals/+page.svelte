<script>
  import Navbar from '$lib/components/Navbar.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import FleetCard from '$lib/components/FleetCard.svelte';
  import RequirementsList from '$lib/components/RequirementsList.svelte';
  import { fleet } from '$lib/data/fleet.js';
  import { MIN_AGE, MIN_LICENCE_YEARS, IDP_REQUIRED_NOTE } from '$lib/data/rental-terms.js';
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
    <!-- TODO client: airport collection details -->
    <a href="/#booking-bar" class="btn-primary">Browse the Fleet &amp; Book</a>
  </div>
</section>

<section class="licence-section tone-light off-white">
  <div class="how-inner">
    <div class="section-eyebrow">Foreign Licence &amp; Driver Requirements</div>
    <h2 class="section-heading">What we check before you drive</h2>
    <div class="licence-grid">
      <div class="licence-item">
        <div class="licence-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a6 6 0 0 1 12 0v2"/></svg>
        </div>
        <div class="licence-title">Minimum Age {MIN_AGE}</div>
        <p class="licence-text">Every driver, local or visiting, must be at least {MIN_AGE} years old.</p>
      </div>
      <div class="licence-item">
        <div class="licence-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        </div>
        <div class="licence-title">Licence History</div>
        <p class="licence-text">Your driving licence — local or foreign — must show more than {MIN_LICENCE_YEARS} years' history.</p>
      </div>
      <div class="licence-item">
        <div class="licence-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
        </div>
        <div class="licence-title">International Driving Permit</div>
        <p class="licence-text">{IDP_REQUIRED_NOTE}</p>
      </div>
      <div class="licence-item">
        <div class="licence-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4"/><path d="M12 2 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6z"/></svg>
        </div>
        <div class="licence-title">MGC Approval</div>
        <p class="licence-text">
          Every foreign licence is reviewed by MGC alongside your other documents before a booking
          is confirmed — every driver must be approved by MGC and listed on the rental agreement,
          whether driving on a local or foreign licence.
        </p>
      </div>
    </div>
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

  .how-it-works, .fleet-strip, .licence-section {
    padding: 80px 10vw;
  }

  /* ══ LICENCE / FOREIGN DRIVER REQUIREMENTS ══ */
  .licence-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1.5rem;
  }

  .licence-item {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .licence-icon {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: rgba(253,184,20,0.1);
    border: 1px solid var(--line);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--gold-dim);
  }

  .licence-title {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: 0.95rem;
    color: var(--ink);
  }

  .licence-text {
    font-size: 0.85rem;
    line-height: 1.65;
    color: var(--ink-muted);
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
    .page-hero, .how-it-works, .fleet-strip, .requirements-section, .page-cta, .licence-section {
      padding-left: 5vw;
      padding-right: 5vw;
    }
    .steps { grid-template-columns: 1fr 1fr; }
    .fleet-grid { grid-template-columns: repeat(2, 1fr); }
    .licence-grid { grid-template-columns: 1fr 1fr; }
  }

  @media (max-width: 480px) {
    .page-hero { padding-top: calc(72px + 2.5rem); padding-bottom: 3rem; }
    .steps { grid-template-columns: 1fr; }
    .fleet-grid { grid-template-columns: 1fr; }
    .licence-grid { grid-template-columns: 1fr; }
  }
</style>
