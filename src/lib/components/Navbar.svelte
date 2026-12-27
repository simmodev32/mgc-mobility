<!-- src/lib/components/Navbar.svelte -->
<script>
  import { onMount } from 'svelte';
  import { page } from '$app/stores';

  let scrolled = $state(false);

  onMount(() => {
    const handleScroll = () => {
      scrolled = window.scrollY > 40;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  });

  // On the homepage these are in-page anchors; from a sub-page, "/#id" navigates home first.
  function scrollToBooking(e) {
    const bar = document.getElementById('booking-bar');
    if (bar) {
      e.preventDefault();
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

  <a href="/#booking-bar" class="nav-cta" onclick={scrollToBooking}>
    Book Now
  </a>
</nav>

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
    gap: 2.2rem;
    list-style: none;
  }
  .nav-links a {
    position: relative;
    font-size: 0.82rem;
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
    transition: color 0.2s;
    padding-bottom: 0.4rem;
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

  .nav-cta {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: var(--gold);
    color: var(--black);
    font-family: var(--font-display);
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0.6rem 1.4rem;
    border-radius: var(--radius-sm);
    transition: background 0.2s;
  }
  .nav-cta:hover { background: var(--gold-dim); }

  @media (max-width: 768px) {
    nav {
      padding: 0 5vw;
      height: 5rem;
    }

    .logo-img { height: 2.3rem; }
    .nav-tagline { display: none; }

    .nav-links { display: none; }

    .nav-cta {
      padding: 0.55rem 1rem;
      font-size: 0.72rem;
    }
  }
</style>
