<!-- src/lib/components/Footer.svelte -->
<script>
  import { onMount } from 'svelte';
  import gsap from 'gsap';
  import { ScrollTrigger } from 'gsap/ScrollTrigger';

  gsap.registerPlugin(ScrollTrigger);

  let footerRef = $state(null);
  let showEmailModal = $state(false);
  let copied = $state(false);

  const EMAIL = 'reservations.tt@mgcmobility.com';

  function openEmailModal(e) {
    e.preventDefault();
    copied = false;
    showEmailModal = true;
  }

  function closeEmailModal() {
    showEmailModal = false;
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      copied = true;
    } catch {
      copied = false;
    }
  }

  function onModalKeydown(e) {
    if (e.key === 'Escape') closeEmailModal();
  }

  onMount(() => {
    gsap.fromTo(footerRef,
      { opacity: 0, y: 30 },
      {
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: footerRef, start: 'top 90%' }
      }
    );

    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  });
</script>

<footer bind:this={footerRef}>

  <div class="footer-top">
    <div class="footer-brand">
      <div class="footer-logo"><span>MGC</span> Mobility</div>
      <p class="footer-tagline">
        Elevating Every Journey.
      </p>
      <div class="footer-socials">
        <a href="/" class="social-icon" aria-label="Facebook">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
          </svg>
        </a>
        <a href="https://www.instagram.com/mgcmobility/" class="social-icon" aria-label="Instagram">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
            <circle cx="12" cy="12" r="4"/>
            <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/>
          </svg>
        </a>

        <a href="https://wa.me/18683961127" class="social-icon" aria-label="WhatsApp">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.86L.057 23.215a.75.75 0 0 0 .916.933l5.503-1.44A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.716 9.716 0 0 1-4.953-1.354l-.355-.211-3.664.959.981-3.567-.231-.366A9.715 9.715 0 0 1 2.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z"/>
          </svg>
        </a>
      </div>
    </div>

    <div class="footer-col">
      <div class="footer-col-title">Navigation</div>
      <ul class="footer-links">
        <li><a href="/#home">Home</a></li>
        <li><a href="/#fleet">Our Fleet</a></li>
        <li><a href="/#about">About MGC</a></li>
        <li><a href="/#contact">Contact</a></li>
      </ul>
    </div>

    <div class="footer-col">
      <div class="footer-col-title">Services</div>
      <ul class="footer-links">
        <li><a href="/#fleet">Daily Rental</a></li>
        <li><a href="/#fleet">Weekly Rental</a></li>
        <li><a href="/#fleet">Long-Term Lease</a></li>
      </ul>
    </div>

    <div class="footer-col">
      <div class="footer-col-title">Contact Us</div>
      <div class="contact-items">
        <a href="tel:18683961127" class="contact-item">
          <div class="contact-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.27h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.9a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21.27 16h-.35z"/>
            </svg>
          </div>
          <div class="contact-text">1 (868) 396-1127</div>
        </a>
        <a href="mailto:{EMAIL}" class="contact-item" onclick={openEmailModal}>
          <div class="contact-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
          </div>
          <div class="contact-text">{EMAIL}</div>
        </a>
        <div class="contact-item">
          <div class="contact-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
          </div>
          <div class="contact-text">Chaguanas</div>
        </div>
        <div class="contact-item">
          <div class="contact-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
          <!-- TODO client must confirm office hours -->
          <div class="contact-text">Pickup and return: 8:00 AM – 6:00 PM</div>
        </div>
      </div>
    </div>
  </div>

  <div class="footer-bottom">
    <div class="footer-copy">
      © {new Date().getFullYear()} MGC Mobility. All rights reserved.
    </div>
    <div class="footer-legal">
      <a href="https://www.instagram.com/simmooo32/">Developed By Keagan Simmons</a>
    </div>
  </div>

</footer>

{#if showEmailModal}
  <div class="email-modal-overlay" role="presentation" onclick={closeEmailModal} onkeydown={onModalKeydown}>
    <div
      class="email-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-modal-title"
      onclick={(e) => e.stopPropagation()}
    >
      <button type="button" class="email-modal-close" aria-label="Close" onclick={closeEmailModal}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 6 6 18M6 6l12 12"/>
        </svg>
      </button>
      <div class="email-modal-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
          <polyline points="22,6 12,13 2,6"/>
        </svg>
      </div>
      <div id="email-modal-title" class="email-modal-title">Email Us</div>
      <p class="email-modal-text">{EMAIL}</p>
      <div class="email-modal-actions">
        <button type="button" class="email-modal-btn email-modal-btn-primary" onclick={copyEmail}>
          {copied ? 'Copied!' : 'Copy Email'}
        </button>
        <a href="mailto:{EMAIL}" class="email-modal-btn email-modal-btn-secondary" onclick={closeEmailModal}>
          Open Mail App
        </a>
      </div>
    </div>
  </div>
{/if}

<style>
  footer {
    background: #050505;
    border-top: 1px solid rgba(253,184,20,0.12);
    padding: 70px 10vw 0;
  }

  /* ── TOP GRID ── */
  .footer-top {
    display: grid;
    grid-template-columns: 1.6fr 1fr 1fr 1.2fr;
    gap: 4vw;
    padding-bottom: 4rem;
    border-bottom: 1px solid rgba(255,255,255,0.06);
  }

  /* ── BRAND ── */
  .footer-logo {
    font-family: var(--font-display);
    font-size: 1.4rem;
    letter-spacing: 0.08em;
    color: #ffffff;
    margin-bottom: 1rem;
  }
  .footer-logo span { color: var(--gold); }

  .footer-tagline {
    font-size: 0.875rem;
    color: var(--muted);
    line-height: 1.7;
    margin-bottom: 1.5rem;
  }

  .footer-socials {
    display: flex;
    gap: 0.6rem;
  }

  .social-icon {
    width: 36px;
    height: 36px;
    border: 1px solid rgba(253,184,20,0.2);
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--muted);
    transition: border-color 0.2s, color 0.2s;
  }
  .social-icon:hover {
    border-color: var(--gold);
    color: var(--gold);
  }

  /* ── COLS ── */
  .footer-col-title {
    font-family: var(--font-display);
    font-size: 0.8rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #ffffff;
    margin-bottom: 1.4rem;
  }

  .footer-links {
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
  }
  .footer-links a {
    font-size: 0.875rem;
    color: var(--muted);
    transition: color 0.2s;
  }
  .footer-links a:hover { color: var(--gold); }

  /* ── CONTACT ── */
  .contact-items {
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .contact-item {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    color: var(--muted);
    transition: color 0.2s;
  }
  a.contact-item:hover { color: var(--gold); }

  .contact-icon {
    width: 28px;
    height: 28px;
    background: rgba(253,184,20,0.08);
    border: 1px solid rgba(253,184,20,0.15);
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--gold);
    flex-shrink: 0;
    margin-top: 0.1rem;
  }

  .contact-text {
    font-size: 0.85rem;
    line-height: 1.6;
  }

  /* ── BOTTOM ── */
  .footer-bottom {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.8rem 0;
  }

  .footer-copy {
    font-size: 0.8rem;
    color: var(--muted);
  }

  .footer-legal {
    display: flex;
    gap: 2rem;
  }
  .footer-legal a {
    font-size: 0.8rem;
    color: var(--muted);
    transition: color 0.2s;
  }
  .footer-legal a:hover { color: var(--gold); }

  /* ── RESPONSIVE ── */
  @media (max-width: 960px) {
    .footer-top {
      grid-template-columns: 1fr 1fr;
      gap: 2.5rem;
    }
  }

  @media (max-width: 560px) {
    .footer-top { grid-template-columns: 1fr; }
    .footer-bottom {
      flex-direction: column;
      gap: 1rem;
      text-align: center;
    }
    .footer-legal { gap: 1.2rem; }

      footer {
    background: #050505;
    border-top: 1px solid rgba(253,184,20,0.12);
    padding: 70px 5vw 0;
  }
  }

  /* ── EMAIL MODAL ── */
  .email-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.6);
    backdrop-filter: blur(3px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 1.5rem;
  }

  .email-modal {
    position: relative;
    background: #0c0c0c;
    border: 1px solid rgba(253,184,20,0.2);
    border-radius: 8px;
    padding: 2.2rem 2rem;
    max-width: 380px;
    width: 100%;
    text-align: center;
  }

  .email-modal-close {
    position: absolute;
    top: 0.9rem;
    right: 0.9rem;
    background: none;
    border: none;
    color: var(--muted);
    cursor: pointer;
    display: flex;
    padding: 0.25rem;
    transition: color 0.2s;
  }
  .email-modal-close:hover { color: var(--gold); }

  .email-modal-icon {
    width: 48px;
    height: 48px;
    margin: 0 auto 1rem;
    background: rgba(253,184,20,0.08);
    border: 1px solid rgba(253,184,20,0.15);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--gold);
  }

  .email-modal-title {
    font-family: var(--font-display);
    font-size: 1.1rem;
    letter-spacing: 0.06em;
    color: #ffffff;
    margin-bottom: 0.6rem;
  }

  .email-modal-text {
    font-size: 0.9rem;
    color: var(--muted);
    margin-bottom: 1.5rem;
    word-break: break-word;
  }

  .email-modal-actions {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  .email-modal-btn {
    display: inline-block;
    font-family: var(--font-display);
    font-size: 0.75rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.75rem 1rem;
    border-radius: 4px;
    cursor: pointer;
    transition: background 0.2s, color 0.2s, border-color 0.2s;
    border: 1px solid transparent;
  }

  .email-modal-btn-primary {
    background: var(--gold);
    color: #050505;
  }
  .email-modal-btn-primary:hover { background: var(--gold-dim, var(--gold)); }

  .email-modal-btn-secondary {
    background: transparent;
    color: var(--muted);
    border-color: rgba(253,184,20,0.25);
  }
  .email-modal-btn-secondary:hover {
    color: var(--gold);
    border-color: var(--gold);
  }
</style>