<script>
  import '../app.css';

  let { children } = $props();
</script>

<svelte:head>
  <title>MGC Mobility | Elevating Every Journey</title>
  <meta name="description" content="Premium car rental in Trinidad and Tobago. Choose your vehicle and send a booking request online." />

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link href="https://fonts.googleapis.com/css2?family=Cal+Sans&family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet" />
  <!-- Exception: the hero heading uses Atkinson Hyperlegible Next, not Cal Sans — see Hero.svelte:519 -->
  <link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:ital,wght@0,200..800;1,200..800&display=swap" rel="stylesheet">

  <meta name="theme-color" content="#0A0A0A0" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black" />
</svelte:head>

{@render children()}
<div id="portal"></div>

<style>
  :global(:root) {
    --black:     #0A0A0A;
    --surface:   #111111;
    --surface-2: #191919;
    --gold:      #FDB814;
    --gold-dim:  #D79C11;
    --gold-glow: rgba(253,184,20,0.15);
    --white:     #FFFFFF;
    --muted:     #888888;
    --border:    rgba(253,184,20,0.18);
    --font-display: "Cal Sans", sans-serif;
    --font-body:    "DM Sans", sans-serif;

    /* Light-section tokens — sections pick their palette via a tone ("dark" | "light"), not hardcoded colours */
    --off-white: #F6F6F4;
    --ink:       #0A0A0A;
    --ink-muted: #5C5C5C;
    --line:      #E6E6E3;

    --radius-lg:   16px;
    --radius-sm:   10px;
    --radius-pill: 999px;
  }

  :global(*, *::before, *::after) {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  :global(html) { scroll-behavior: smooth; }

  :global(body) {
  font-family: var(--font-body);
    background: var(--black);
    color: var(--white);
    overflow-x: hidden;
  }

  :global(img) { display: block; max-width: 100%; }
  :global(a) { text-decoration: none; color: inherit; }
</style>