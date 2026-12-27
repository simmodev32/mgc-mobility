<!-- src/lib/components/CTA.svelte -->
<script>
  import { onMount } from 'svelte';
  import gsap from 'gsap';
  import { ScrollTrigger } from 'gsap/ScrollTrigger';
  import RequirementsList from '$lib/components/RequirementsList.svelte';

  gsap.registerPlugin(ScrollTrigger);

  let sectionRef = $state(null);
  let contentRef = $state(null);

  onMount(() => {
    gsap.fromTo(contentRef,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef, start: 'top 75%' }
      }
    );

    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  });
</script>

<section class="cta tone-light off-white" id="contact" bind:this={sectionRef}>
  <div class="cta-bg"></div>

  <div class="cta-inner" bind:this={contentRef}>

    <div class="section-eyebrow">Ready to Move?</div>
    <h2 class="cta-heading">
      Get Behind the <span class="accent">Wheel Today.</span>
    </h2>
    <p class="cta-sub">
      Browse our fleet, pick your dates, and send your booking request online.
    </p>

    <div class="cta-actions">
      <a href="#fleet" class="btn-primary">
        Browse The Fleet
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path d="M5 12h14M12 5l7 7-7 7"/>
        </svg>
      </a>
      <a href="tel:18683961127" class="btn-ghost">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.9a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21.27 16h-.35z"/>
        </svg>
        1 (868) 396-1127
      </a>
      <a href="https://wa.me/18683961127" class="btn-ghost">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
          <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.86L.057 23.215a.75.75 0 0 0 .916.933l5.503-1.44A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.716 9.716 0 0 1-4.953-1.354l-.355-.211-3.664.959.981-3.567-.231-.366A9.715 9.715 0 0 1 2.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z"/>
        </svg>
        WhatsApp Us
      </a>
    </div>
    <p class="cta-intl-note">International travellers: WhatsApp is the easiest way to reach us from abroad.</p>

    <RequirementsList />

  </div>
</section>

<style>
  .cta {
    position: relative;
    padding: 100px 10vw;
    overflow: hidden;
  }

  .cta-bg {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse at 50% 0%, rgba(253,184,20,0.1) 0%, transparent 55%);
    pointer-events: none;
  }

  .cta-inner {
    position: relative;
    z-index: 1;
    max-width: 780px;
    margin: 0 auto;
    text-align: center;
  }

  .section-eyebrow {
    font-size: 0.7rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--gold-dim);
    margin-bottom: 1rem;
  }

  .cta-heading {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: clamp(2.6rem, 5vw, 3.6rem);
    line-height: 1.1;
    color: var(--ink);
    margin-bottom: 1rem;
  }
  .cta-heading .accent { color: var(--gold-dim); }

  .cta-sub {
    font-size: 0.95rem;
    line-height: 1.8;
    color: var(--ink-muted);
    margin-bottom: 2.5rem;
    max-width: 440px;
    margin-left: auto;
    margin-right: auto;
  }

  .cta-actions {
    display: flex;
    justify-content: center;
    gap: 1rem;
    flex-wrap: wrap;
    margin-bottom: 1rem;
  }

  .cta-intl-note {
    font-size: 0.8rem;
    color: var(--ink-muted);
    margin-bottom: 3.5rem;
  }

  .btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--gold);
    color: var(--black);
    font-family: var(--font-display);
    font-size: 0.82rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    padding: 0.9rem 1.8rem;
    border-radius: var(--radius-sm);
    transition: background 0.2s;
  }
  .btn-primary:hover { background: var(--gold-dim); }

  .btn-ghost {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    background: transparent;
    color: var(--ink);
    font-family: var(--font-display);
    font-size: 0.82rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    padding: 0.9rem 1.8rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--line);
    transition: border-color 0.2s, color 0.2s;
  }
  .btn-ghost:hover {
    border-color: var(--ink);
  }

  /* ── RESPONSIVE ── */
  @media (max-width: 900px) {
    .cta { padding: 90px 5vw; }
  }
</style>
