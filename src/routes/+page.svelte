<script>
  import Navbar from '$lib/components/Navbar.svelte';
  import Hero from '$lib/components/Hero.svelte';
  import About from '$lib/components/About.svelte';
  import Fleet from '$lib/components/Fleet.svelte';
  import AirportVisitors from '$lib/components/AirportVisitors.svelte';
  // hidden until real content is supplied
  // import WhyUs from '$lib/components/WhyUs.svelte';
  // import Testimonials from '$lib/components/Testimonials.svelte';
  import CTA from '$lib/components/CTA.svelte';
  import Footer from '$lib/components/Footer.svelte';
</script>

<svelte:head>
  <title>MGC Mobility | Elevating Every Journey</title>
  <meta name="description" content="Premium car rental in Trinidad and Tobago. Choose your vehicle and send a booking request online." />
</svelte:head>

<Navbar />
<Hero />
<About />
<Fleet />
<AirportVisitors />
<!-- hidden until real content is supplied -->
<!-- <WhyUs /> -->
<!-- <Testimonials /> -->
<CTA />
<Footer />