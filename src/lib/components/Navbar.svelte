<!-- src/lib/components/Navbar.svelte -->
<script>
  import { onMount } from 'svelte';
  import { page } from '$app/stores';
  import { requestBookingPanel } from '$lib/stores/booking.js';

  let scrolled = $state(false);
  let mobileOpen = $state(false);

  function toggleMobile() {
    mobileOpen = !mobileOpen;
  }

  function closeMobile() {
    mobileOpen = false;
  }

  $effect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
  });

  onMount(() => {
    const handleScroll = () => {
      scrolled = window.scrollY > 40;
    };
    const handleKeydown = (e) => {
      if (e.key === 'Escape') closeMobile();
    };
    const handleResize = () => {
      if (window.innerWidth > 1279) closeMobile();
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', handleKeydown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeydown);
      window.removeEventListener('resize', handleResize);
      document.body.style.overflow = '';
    };
  });

  // On the homepage these are in-page anchors; from a sub-page, "/#id" navigates home first.
  function scrollToBooking(e) {
    closeMobile();
    const bar = document.getElementById('booking-bar');
    if (bar) {
      e.preventDefault();
      // Mobile/tablet (<=1279px): the bar is hidden inline behind a trigger and
      // only opens as a modal — scrolling to it would scroll to a hidden element.
      if (window.innerWidth <= 1279) {
        requestBookingPanel.set(true);
        return;
      }
      bar.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
</script>

<nav class:scrolled>
  <a href="/" class="nav-logo">
    <img src="/images/logo.jpg" alt="MGC Mobility" class="logo-img" />
    <span class="nav-tagline">Elevating Every Journey.</span>
  </a>

  <ul class="nav-links">
    <li><a href="/#home" class:active={$page.url.pathname === '/'}>Home</a></li>
    <li><a href="/#fleet">Our Fleet</a></li>
    <li><a href="/airport-visitor-rentals" class:active={$page.url.pathname === '/airport-visitor-rentals'}>Airport &amp; Visitors</a></li>
    <li><a href="/corporate-rentals" class:active={$page.url.pathname === '/corporate-rentals'}>Corporate</a></li>
    <li><a href="/#about">About</a></li>
    <li><a href="/#contact">Contact</a></li>
  </ul>

  <div class="nav-right">
    <a href="/#booking-bar" class="nav-cta" onclick={scrollToBooking}>
      Book Now
    </a>

    <button
      type="button"
      class="nav-toggle"
      aria-expanded={mobileOpen}
      aria-controls="mobile-menu"
      aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
      onclick={toggleMobile}
    >
      <span class="nav-toggle-bar"></span>
      <span class="nav-toggle-bar"></span>
      <span class="nav-toggle-bar"></span>
    </button>
  </div>
</nav>

{#if mobileOpen}
  <div class="mobile-menu-backdrop" onclick={closeMobile}></div>
  <div class="mobile-menu" id="mobile-menu">
    <ul>
      <li><a href="/#home" class:active={$page.url.pathname === '/'} onclick={closeMobile}>Home</a></li>
      <li><a href="/#fleet" onclick={closeMobile}>Our Fleet</a></li>
      <li><a href="/airport-visitor-rentals" class:active={$page.url.pathname === '/airport-visitor-rentals'} onclick={closeMobile}>Airport &amp; Visitors</a></li>
      <li><a href="/corporate-rentals" class:active={$page.url.pathname === '/corporate-rentals'} onclick={closeMobile}>Corporate</a></li>
      <li><a href="/#about" onclick={closeMobile}>About</a></li>
      <li><a href="/#contact" onclick={closeMobile}>Contact</a></li>
    </ul>
  </div>
{/if}

<style>
  nav {
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10vw;
    height: 72px;
    background: black;
  }

  .nav-logo {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.1rem;
    line-height: 1;
    flex-shrink: 0;
  }

  .logo-img {
    height: 2.8rem;
    width: auto;
    object-fit: contain;
    display: block;
  }

  .nav-tagline {
    font-style: italic;
    font-size: 0.62rem;
    letter-spacing: 0.02em;
    color: var(--muted);
    white-space: nowrap;
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: clamp(1rem, 1.6vw, 2.2rem);
    list-style: none;
  }
  .nav-links a {
    position: relative;
    font-size: clamp(0.72rem, 0.6vw, 0.82rem);
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
    transition: color 0.2s;
    padding-bottom: 0.4rem;
    white-space: nowrap;
  }
  .nav-links a:hover { color: var(--white); }

  .nav-links a.active {
    color: var(--white);
  }
  .nav-links a.active::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    background: var(--gold);
    border-radius: var(--radius-pill);
  }

  .nav-right {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-shrink: 0;
  }

  .nav-cta {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    background: var(--gold);
    color: var(--black);
    font-family: var(--font-display);
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    white-space: nowrap;
    padding: 0.6rem 1.4rem;
    border-radius: var(--radius-sm);
    transition: background 0.2s;
  }
  .nav-cta:hover { background: var(--gold-dim); }

  .nav-toggle {
    display: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    width: 40px;
    height: 40px;
    background: transparent;
    border: 1px solid rgba(253,184,20,0.25);
    border-radius: var(--radius-sm);
    cursor: pointer;
    flex-shrink: 0;
  }

  .nav-toggle-bar {
    display: block;
    width: 18px;
    height: 2px;
    background: var(--white);
    border-radius: 1px;
    transition: transform 0.2s, opacity 0.2s;
  }

  .nav-toggle[aria-expanded="true"] .nav-toggle-bar:nth-child(1) {
    transform: translateY(7px) rotate(45deg);
  }
  .nav-toggle[aria-expanded="true"] .nav-toggle-bar:nth-child(2) {
    opacity: 0;
  }
  .nav-toggle[aria-expanded="true"] .nav-toggle-bar:nth-child(3) {
    transform: translateY(-7px) rotate(-45deg);
  }

  /* ══ MOBILE MENU ══ */
  .mobile-menu-backdrop {
    position: fixed;
    inset: 72px 0 0 0;
    background: rgba(0,0,0,0.5);
    z-index: 98;
  }

  .mobile-menu {
    position: fixed;
    top: 72px;
    left: 0;
    right: 0;
    z-index: 99;
    background: #050505;
    border-top: 1px solid rgba(253,184,20,0.12);
    max-height: calc(100vh - 72px);
    overflow-y: auto;
  }

  .mobile-menu ul {
    list-style: none;
    display: flex;
    flex-direction: column;
  }

  .mobile-menu li a {
    display: flex;
    align-items: center;
    min-height: 48px;
    padding: 0 5vw;
    font-size: 0.9rem;
    font-weight: 500;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--muted);
    border-bottom: 1px solid rgba(255,255,255,0.06);
    transition: color 0.2s, background 0.2s;
  }
  .mobile-menu li a:hover,
  .mobile-menu li a.active {
    color: var(--white);
    background: rgba(253,184,20,0.06);
  }

  @media (max-width: 1279px) {
    .logo-img { height: 2.3rem; }

    .nav-links { display: none; }

    .nav-toggle { display: flex; }

    .nav-cta {
      height: 40px;
      padding: 0 1rem;
      font-size: 0.72rem;
    }
  }

  @media (max-width: 480px) {
    nav { padding: 0 5vw; }
    .nav-tagline { display: none; }
  }
</style>
