<!-- src/lib/components/About.svelte -->
<script>
  import { onMount } from 'svelte';
  import gsap from 'gsap';
  import { ScrollTrigger } from 'gsap/ScrollTrigger';

  gsap.registerPlugin(ScrollTrigger);

  let sectionRef = $state(null);
  let imageRef = $state(null);
  let contentRef = $state(null);

  onMount(() => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef,
        start: 'top 75%',
      }
    });

    tl.fromTo(imageRef,
      { opacity: 0, x: -40 },
      { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' }
    )
    .fromTo(contentRef,
      { opacity: 0, x: 40 },
      { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out' },
      '-=0.6'
    );

    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  });
</script>

<section class="about tone-light" id="about" bind:this={sectionRef}>

  <div class="about-media" bind:this={imageRef}>
    <img src="/images/about-car.webp" alt="MGC fleet vehicle" />

    <!-- Overlaid on the image, instead of sitting above the heading as a plain eyebrow -->
    <div class="about-note">
      <span class="note-rule"></span>
      <span class="note-text">Who We Are</span>
    </div>
  </div>

  <div class="about-content" bind:this={contentRef}>
      <h2 class="section-heading">The rental business that<br>makes your life easier</h2>
      <!-- TODO client copy -->
      <p class="about-body">
        MGC Mobility is a car rental company in Trinidad and Tobago. We value Privacy, Comfort and Reliability in everything we do. Send us a booking request and we'll confirm availability for your dates.
      </p>

      <div class="about-pillars">
        <div class="pillar">
          <div class="pillar-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <div class="pillar-title">Immaculate Fleet</div>
          <div class="pillar-text">Every vehicle inspected, detailed, and road-ready before it reaches you.</div>
        </div>
        <div class="pillar">
          <div class="pillar-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          <div class="pillar-title">Flexible Terms</div>
          <div class="pillar-text">Daily, weekly, monthly, or long-term lease — we work around your schedule.</div>
        </div>
        <div class="pillar">
          <div class="pillar-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
          <div class="pillar-title">Reliable Support</div>
          <div class="pillar-text">Our team is reachable to help with your booking and any questions along the way.</div>
        </div>
        <div class="pillar">
          <div class="pillar-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><path d="M12 22V7m0 0H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zm0 0h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>
            </svg>
          </div>
          <div class="pillar-title">Your Privacy Matters</div>
          <div class="pillar-text">Your personal and booking information is handled with care and kept confidential.</div>
        </div>
      </div>

    </div>

</section>

<style>
  .about {
    display: grid;
    grid-template-columns: 1.15fr 1fr;
    gap: 3vw;
    align-items: center;
    padding: 100px 10vw;
  }

  /* ── MEDIA ── */
  .about-media {
    position: relative;
  }

  .about-media img {
    width: 100%;
    height: 560px;
    object-fit: cover;
    border-radius: var(--radius-lg);
    display: block;
  }

  /* Overlaid note, sitting on the image instead of above the heading */
  .about-note {
    position: absolute;
    top: 1.5rem;
    left: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    background: rgba(10,10,10,0.55);
    backdrop-filter: blur(6px);
    padding: 0.85rem 1.1rem;
    border-radius: var(--radius-sm);
  }

  .note-rule {
    width: 28px;
    height: 3px;
    background: var(--gold);
    border-radius: var(--radius-pill);
  }

  .note-text {
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #ffffff;
  }

  .section-heading {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(2.2rem, 3.6vw, 2.8rem);
    line-height: 1.12;
    color: var(--ink);
    margin-bottom: 1.1rem;
  }

  .about-body {
    font-size: 0.95rem;
    line-height: 1.8;
    color: var(--ink-muted);
    margin-bottom: 2rem;
    max-width: 560px;
  }

  /* ── PILLARS ── */
  .about-pillars {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }

  .pillar {
    background: var(--off-white);
    border: 1px solid var(--line);
    border-radius: var(--radius-sm);
    padding: 1.2rem;
  }

  .pillar-icon {
    width: 40px;
    height: 40px;
    background: rgba(253,184,20,0.12);
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--gold-dim);
    margin-bottom: 0.75rem;
  }

  .pillar-title {
    font-family: var(--font-display);
    font-size: 0.95rem;
    color: var(--ink);
    margin-bottom: 0.35rem;
  }

  .pillar-text {
    font-size: 0.8rem;
    color: var(--ink-muted);
    line-height: 1.55;
  }

  /* ── RESPONSIVE ── */
  @media (max-width: 1024px) {
    .about {
      grid-template-columns: 1fr;
      gap: 2rem;
      padding: 90px 5vw;
    }

    .about-media img { height: 380px; }
  }

  @media (max-width: 480px) {
    .about-pillars { grid-template-columns: 1fr; }
  }
</style>
