<script>
  import { onMount } from 'svelte';
  import gsap from 'gsap';
  import { fleet } from '$lib/data/fleet.js';
  import DatePicker from '$lib/components/DatePicker.svelte';
  import TimePicker from '$lib/components/TimePicker.svelte';
  import { selectedVehicleId, requestBookingPanel } from '$lib/stores/booking.js';
  import { toIndicativeUsd, TIMEZONE_LABEL } from '$lib/data/rental-terms.js';

  // Common international dial codes for the booking form's country-code field,
  // defaulting to Trinidad & Tobago (+1 868) since that's who most guests call from.
  const DIAL_CODES = [
    { code: '+1868', label: '+1 868 (Trinidad & Tobago)' },
    { code: '+1',    label: '+1 (US/Canada)' },
    { code: '+44',   label: '+44 (UK)' },
    { code: '+1246', label: '+1 246 (Barbados)' },
    { code: '+1876', label: '+1 876 (Jamaica)' },
    { code: '+592',  label: '+592 (Guyana)' },
    { code: '+91',   label: '+91 (India)' },
    { code: '+other', label: 'Other' }
  ];

  let copyRef = $state(null);
  let barRef = $state(null);

  // ── PANEL STATE ──
  let selectedVehicle = $state(null);
  let pickupDate      = $state('');
  let pickupTime      = $state('');
  let returnDate      = $state('');
  let returnTime      = $state('');

  // "Book this car" (Fleet / FleetCard) writes an id here; match by id, not name,
  // since the two Honda Vezels share a name but not an id.
  $effect(() => {
    const id = $selectedVehicleId;
    if (id == null) return;
    const car = fleet.find((c) => c.id === id);
    if (car) selectedVehicle = car;
  });

  // ── MODALS ──
  let showVehicleModal  = $state(false);
  let showBookingModal  = $state(false);

  // Mobile/tablet (<=1279px): the inline booking bar is hidden behind a "Book Your
  // Rental" trigger and opens as a modal instead. Desktop ignores this entirely —
  // the inline bar there is always visible, CSS-gated at >=1280px.
  let showBookingPanelModal = $state(false);

  function openBookingPanelModal() { showBookingPanelModal = true; }
  function closeBookingPanelModal() { showBookingPanelModal = false; }

  function handlePanelBackdrop(e) {
    if (e.target === e.currentTarget) closeBookingPanelModal();
  }

  // Navbar's "Book Now" and a Fleet card's "Book this car" both flip this store flag
  // to request the panel open on mobile/tablet; consume it once and reset.
  $effect(() => {
    if ($requestBookingPanel) {
      showBookingPanelModal = true;
      requestBookingPanel.set(false);
    }
  });

  // ── BOOKING FORM ──
  let guestName       = $state('');
  let guestDialCode   = $state('+1868');
  let guestPhoneLocal = $state('');
  let guestPhone = $derived(
    guestDialCode === '+other'
      ? guestPhoneLocal.trim()
      : `${guestDialCode} ${guestPhoneLocal}`.trim()
  );
  let guestAge      = $state('');
  let guestEmail    = $state('');
  let permitFile    = $state(null);
  let permitPreview = $state('');
  let website       = $state('');

  // ── SUBMISSION ──
  let submitStatus = $state('idle');
  let submitError  = $state('');

  // Mirrors MAX_PERMIT_BYTES in src/lib/server/booking.js (server-only module, can't import on the client)
  const MAX_PERMIT_BYTES = 4 * 1024 * 1024;
  const ALLOWED_PERMIT_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];

  // ── COMPUTED ──
  let days = $derived(
    pickupDate && returnDate
      ? Math.max(0, Math.ceil((new Date(returnDate) - new Date(pickupDate)) / (1000 * 60 * 60 * 24)))
      : 0
  );

  let totalPrice = $derived(
    selectedVehicle && days > 0 ? selectedVehicle.pricePerDay * days : 0
  );

  let panelComplete = $derived(
    selectedVehicle !== null &&
    pickupDate !== '' &&
    pickupTime !== '' &&
    returnDate !== '' &&
    returnTime !== '' &&
    days > 0
  );

  let bookingFormComplete = $derived(
    guestName.trim() !== '' &&
    guestAge !== '' && guestAge !== null &&
    guestEmail.trim() !== '' &&
    guestPhone.trim() !== '' &&
    permitFile !== null
  );

  function openVehicleModal() { showVehicleModal = true; }
  function closeVehicleModal() { showVehicleModal = false; }

  function selectVehicle(car) {
    selectedVehicle = car;
    showVehicleModal = false;
  }

  function openBookingModal() {
    if (!panelComplete) return;
    showBookingModal = true;
    submitStatus = 'idle';
  }

  function closeBookingModal() {
    showBookingModal = false;
    submitStatus = 'idle';
    submitError = '';
  }

  function handlePermitUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > MAX_PERMIT_BYTES || !ALLOWED_PERMIT_TYPES.includes(file.type)) {
      e.target.value = '';
      permitFile = null;
      permitPreview = '';
      submitError = 'Permit must be JPG, PNG or PDF, max 4MB.';
      return;
    }

    submitError = '';
    permitFile = file;
    const reader = new FileReader();
    reader.onload = (ev) => { permitPreview = ev.target.result; };
    reader.readAsDataURL(file);
  }

  async function submitBooking() {
    if (!bookingFormComplete) return;
    submitStatus = 'loading';
    submitError = '';

    const fd = new FormData();
    fd.append('name',       guestName);
    fd.append('age',        guestAge);
    fd.append('phone',      guestPhone)
    fd.append('email',      guestEmail);
    fd.append('vehicle',    selectedVehicle.name);
    fd.append('vehicleId',  selectedVehicle.id);
    fd.append('pickupDate', pickupDate);
    fd.append('pickupTime', pickupTime);
    fd.append('returnDate', returnDate);
    fd.append('returnTime', returnTime);
    fd.append('days',       days);
    fd.append('totalPrice', totalPrice);
    fd.append('permit',     permitFile);
    fd.append('website',    website);

    try {
      const res = await fetch('/api/booking', { method: 'POST', body: fd });

      let data;
      try {
        data = await res.json();
      } catch {
        submitStatus = 'error';
        submitError = "We couldn't send your request. Please check your connection and try again, or call us.";
        return;
      }

      if (data.success) {
        submitStatus = 'success';
      } else {
        submitStatus = 'error';
        if (res.status === 429) {
          submitError = 'Too many requests, please try again in a few minutes.';
        } else if (data.errors) {
          submitError = Object.values(data.errors).join(' ');
        } else {
          submitError = data.message || 'Something went wrong.';
        }
      }
    } catch {
      submitStatus = 'error';
      submitError = "We couldn't send your request. Please check your connection and try again, or call us.";
    } finally {
      if (submitStatus === 'loading') submitStatus = 'error';
    }
  }

  function handleBackdrop(e) {
    if (e.target === e.currentTarget) {
      showVehicleModal = false;
      showBookingModal = false;
    }
  }

  onMount(() => {
    const tl = gsap.timeline({ delay: 0.1 });
    tl.fromTo(copyRef,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }
    )
    .fromTo(barRef,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
      '-=0.4'
    );
  });
</script>

<!-- ══════════════════════════════════════════ -->
<!-- HERO                                       -->
<!-- ══════════════════════════════════════════ -->
<section class="hero tone-dark" id="home">

  <div class="hero-bg"></div>
  <div class="hero-bg-blur"></div>

  <div class="hero-content">

    <!-- Left: Copy -->
    <div class="hero-copy" bind:this={copyRef}>
      <h1 class="hero-heading">
        Explore<br>
        <span class="accent">Trinidad &amp; Tobago</span><br>
        with Confidence.
      </h1>
      <p class="hero-sub">
        Premium car rental for travellers, business visitors and locals.
      </p>

      <div class="hero-values">
        <div class="hero-value">
          <span class="hv-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </span>
          <span class="hv-label">Privacy</span>
        </div>

        <div class="hv-divider"></div>

        <div class="hero-value">
          <span class="hv-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 11V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v5"/>
              <path d="M3 11h18l-1.2 7.2a2 2 0 0 1-2 1.8H6.2a2 2 0 0 1-2-1.8L3 11z"/>
              <path d="M7 20v1M17 20v1"/>
            </svg>
          </span>
          <span class="hv-label">Comfort</span>
        </div>

        <div class="hv-divider"></div>

        <div class="hero-value">
          <span class="hv-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
          </span>
          <span class="hv-label">Reliability</span>
        </div>
      </div>

      <!-- Mobile/tablet only (CSS-gated, >=1280px hides this): opens the booking card below as a modal -->
      <button type="button" class="bb-trigger" onclick={openBookingPanelModal}>
        <span class="bb-trigger-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/>
            <path d="M3 16a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H6v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>
            <circle cx="7.5" cy="16" r="1.2" fill="currentColor" stroke="none"/>
            <circle cx="16.5" cy="16" r="1.2" fill="currentColor" stroke="none"/>
          </svg>
        </span>
        Book Your Rental
      </button>
    </div>

  </div>

  <!-- ══════════════════════════════════════════ -->
  <!-- BOOKING BAR — inline on desktop; on mobile/tablet it's hidden   -->
  <!-- behind the "Book Your Rental" trigger below and opens as a modal -->
  <!-- ══════════════════════════════════════════ -->
  <div
    class="booking-bar-dock"
    class:bb-panel-modal={showBookingPanelModal}
    onclick={showBookingPanelModal ? handlePanelBackdrop : undefined}
    role={showBookingPanelModal ? 'dialog' : undefined}
    aria-modal={showBookingPanelModal ? 'true' : undefined}
  >
  <div class="booking-bar" bind:this={barRef} id="booking-bar">

    {#if showBookingPanelModal}
      <button type="button" class="bb-panel-close" onclick={closeBookingPanelModal} aria-label="Close">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 6 6 18M6 6l12 12"/>
        </svg>
      </button>
    {/if}

    <div class="bb-label on-gold">
      <span class="bb-label-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/>
          <path d="M3 16a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H6v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>
          <circle cx="7.5" cy="16" r="1.2" fill="currentColor" stroke="none"/>
          <circle cx="16.5" cy="16" r="1.2" fill="currentColor" stroke="none"/>
        </svg>
      </span>
      <span class="bb-label-text"><span class="bb-label-word">Book Your</span> <span class="bb-label-word">Rental</span></span>
    </div>

    <!-- Vehicle -->
    <button
      type="button"
      class="bb-field bb-vehicle"
      onclick={openVehicleModal}
    >
      <span class="bb-field-label">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/>
          <path d="M3 16a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H6v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>
        </svg>
        Vehicle
      </span>
      <span class="bb-field-value" class:placeholder={!selectedVehicle}>
        {selectedVehicle ? selectedVehicle.name : 'Select'}
      </span>
    </button>

    <div class="bb-divider bb-divider-1"></div>

    <!-- Pick-up -->
    <div class="bb-field bb-group bb-pickup">
      <span class="bb-field-label">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
        Pick-up
      </span>
      <div class="bb-group-inputs">
        <DatePicker label="Date" bind:value={pickupDate} />
        <div class="bb-inner-divider"></div>
        <TimePicker label="Time" bind:value={pickupTime} />
      </div>
    </div>

    <div class="bb-divider bb-divider-2"></div>

    <!-- Return -->
    <div class="bb-field bb-group bb-return">
      <span class="bb-field-label">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
        </svg>
        Return
      </span>
      <div class="bb-group-inputs">
        <DatePicker label="Date" bind:value={returnDate} />
        <div class="bb-inner-divider"></div>
        <TimePicker label="Time" bind:value={returnTime} />
      </div>
    </div>

    <button
      type="button"
      class="bb-cta"
      disabled={!panelComplete}
      onclick={openBookingModal}
    >
      Book Now
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="M9 18l6-6-6-6"/>
      </svg>
    </button>

  </div>
  <p class="bb-tz-note">Times shown are {TIMEZONE_LABEL}.</p>
  </div>

</section>

<!-- ══════════════════════════════════════════ -->
<!-- VEHICLE SELECTOR MODAL                     -->
<!-- ══════════════════════════════════════════ -->
{#if showVehicleModal}
  <div class="modal-backdrop" onclick={handleBackdrop} role="dialog" aria-modal="true">
    <div class="modal vehicle-modal">
      <div class="modal-header">
        <div>
          <div class="modal-eyebrow">Select a Vehicle</div>
          <h2 class="modal-title">Available Fleet</h2>
        </div>
        <button class="modal-close" onclick={closeVehicleModal}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6 6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>
      <div class="vehicle-grid">
        {#each fleet as car}
          <div
            class="vehicle-option"
            class:active={selectedVehicle?.id === car.id}
            role="button"
            tabindex="0"
            onclick={() => selectVehicle(car)}
            onkeydown={(e) => e.key === 'Enter' && selectVehicle(car)}
          >
            <img src={car.image} alt={car.name} class="vo-image" />
            <div class="vo-body">
              <div class="vo-category">{car.category}</div>
              <div class="vo-name">{car.name}</div>
              <div class="vo-specs">
                {#if car.year}{car.year} · {/if}{car.transmission} · {car.seats != null ? `${car.seats} seats` : 'Seats: TBC'}
              </div>
              <div class="vo-price">
                TTD {car.pricePerDay.toLocaleString()} <span>/ day</span>
                <span class="vo-price-usd">(approx. USD {toIndicativeUsd(car.pricePerDay)}/day)</span>
              </div>
            </div>
            {#if selectedVehicle?.id === car.id}
              <div class="vo-check">✓</div>
            {/if}
          </div>
        {/each}
      </div>
    </div>
  </div>
{/if}

<!-- ══════════════════════════════════════════ -->
<!-- BOOKING SUMMARY MODAL                      -->
<!-- ══════════════════════════════════════════ -->
{#if showBookingModal}
  <div class="modal-backdrop booking-backdrop" onclick={handleBackdrop} role="dialog" aria-modal="true">
    <div class="booking-sheet">

      <button class="modal-close sheet-close" onclick={closeBookingModal}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 6 6 18M6 6l12 12"/>
        </svg>
      </button>

      {#if submitStatus === 'success'}
        <div class="booking-success">
          <div class="success-icon">✓</div>
          <h2 class="success-title">Booking Request Sent</h2>
          <p class="success-text">
            We've received your request and sent a confirmation to <strong>{guestEmail}</strong>. Our team will be in touch within 1–2 business hours.
          </p>
          <button class="btn-primary-lg" onclick={closeBookingModal}>Done</button>
        </div>

      {:else}
        <div class="booking-body">

          <div class="booking-summary">
            <div class="summary-vehicle">
              <img src={selectedVehicle.image} alt={selectedVehicle.name} class="sv-thumb" />
              <div>
                <div class="sv-category">{selectedVehicle.category}</div>
                <div class="sv-title">{selectedVehicle.name}</div>
                <div class="sv-year">{#if selectedVehicle.year}{selectedVehicle.year} · {/if}{selectedVehicle.transmission}</div>
              </div>
            </div>

            <div class="summary-rows">
              <div class="summary-row">
                <span class="sr-label">Pickup</span>
                <span class="sr-val">{pickupDate} · {pickupTime}</span>
              </div>
              <div class="summary-row">
                <span class="sr-label">Return</span>
                <span class="sr-val">{returnDate} · {returnTime}</span>
              </div>
              <div class="summary-row">
                <span class="sr-label">Duration</span>
                <span class="sr-val">{days} day{days !== 1 ? 's' : ''}</span>
              </div>
              <div class="summary-row">
                <span class="sr-label">Rate</span>
                <span class="sr-val">TTD {selectedVehicle.pricePerDay.toLocaleString()} / day</span>
              </div>
            </div>

            <p class="summary-tz">All times shown are {TIMEZONE_LABEL}.</p>

            <div class="summary-total">
              <span class="total-label">Estimated Total</span>
              <span class="total-price">
                TTD {totalPrice.toLocaleString()}
                <span class="total-price-usd">(approx. USD {toIndicativeUsd(totalPrice)})</span>
              </span>
            </div>

            <p class="summary-note">
              * This is an estimate. Final pricing will be confirmed by our team before any charge is made.
              USD figures are indicative only, not a live exchange rate.
            </p>
          </div>

          <div class="booking-form">
            <div class="form-section-title">Your Details</div>

            <div class="bform-field">
              <label for="b-name">Full Name *</label>
              <input id="b-name" type="text" placeholder="John Smith" bind:value={guestName} />
            </div>

            <div class="bform-field">
              <label for="b-phone">Phone Number *</label>
              <div class="phone-field">
                <select id="b-phone-code" class="phone-code" bind:value={guestDialCode} aria-label="Country code">
                  {#each DIAL_CODES as dc}
                    <option value={dc.code}>{dc.label}</option>
                  {/each}
                </select>
                <input
                  id="b-phone"
                  type="tel"
                  placeholder={guestDialCode === '+other' ? '+33 6 12 34 56 78' : '000-0000'}
                  bind:value={guestPhoneLocal}
                />
              </div>
            </div>

            <div class="bform-row">
              <div class="bform-field">
                <label for="b-age">Age *</label>
                <input id="b-age" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" placeholder="25" bind:value={guestAge} />
              </div>
              <div class="bform-field">
                <label for="b-email">Email Address *</label>
                <input id="b-email" type="email" placeholder="john@example.com" bind:value={guestEmail} />
              </div>
            </div>

            <div class="bform-field">
              <label>Driver's Permit *</label>
              <label class="permit-upload" class:has-file={permitFile !== null}>
                {#if permitPreview}
                  <img src={permitPreview} alt="Permit preview" class="permit-preview" />
                  <span class="permit-label">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                    {permitFile.name}
                  </span>
                {:else}
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                    <polyline points="17 8 12 3 7 8"/>
                    <line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                  <span class="permit-label">Upload permit photo</span>
                  <span class="permit-hint">JPG, PNG or PDF · Max 4MB</span>
                {/if}
                <input type="file" accept="image/jpeg,image/png,application/pdf" onchange={handlePermitUpload} style="display:none" />
              </label>
            </div>

            <input
              type="text"
              name="website"
              bind:value={website}
              tabindex="-1"
              autocomplete="off"
              style="position:absolute; left:-9999px; width:1px; height:1px; opacity:0;"
            />

            {#if submitStatus === 'error'}
              <div class="form-error">{submitError}</div>
            {/if}

            <button
              class="btn-book"
              disabled={!bookingFormComplete || submitStatus === 'loading'}
              onclick={submitBooking}
            >
              {#if submitStatus === 'loading'}
                <div class="spinner"></div>
                Submitting...
              {:else}
                Confirm Booking Request
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              {/if}
            </button>
          </div>

        </div>
      {/if}

    </div>
  </div>
{/if}

<style>
  /* ══ HERO ══ */
  .hero {
    position: relative;
    width: 100%;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .hero-bg {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(100deg, rgba(10,10,10,0.92) 0%, rgba(10,10,10,0.75) 45%, rgba(10,10,10,0.35) 100%),
      radial-gradient(ellipse 60% 60% at 80% 30%, rgba(253,184,20,0.08) 0%, transparent 60%),
      url('/images/fleet/vezel25.webp') center 35% / cover no-repeat,
      var(--black);
    z-index: 0;
  }

  /* Blurred layer on top of the sharp image, masked to fade out from centre to the right */
  .hero-bg-blur {
    position: absolute;
    inset: -12px;
    background-image:
      linear-gradient(100deg, rgba(10,10,10,0.92) 0%, rgba(10,10,10,0.75) 45%, rgba(10,10,10,0.35) 100%),
      radial-gradient(ellipse 60% 60% at 80% 30%, rgba(253,184,20,0.08) 0%, transparent 60%),
      url('/images/fleet/vezel25.webp');
    background-position: center, center, center 35%;
    background-size: cover, cover, cover;
    background-repeat: no-repeat;
    filter: blur(0.75px);
    -webkit-mask-image: linear-gradient(to right, #000 0%, #000 35%, transparent 60%);
    mask-image: linear-gradient(to right, #000 0%, #000 35%, transparent 60%);
    z-index: 1;
  }

  /* Stronger left-side darkening on desktop/tablet, where the copy sits over the image */
  @media (min-width: 481px) {
    .hero-bg,
    .hero-bg-blur {
      background-image:
        linear-gradient(100deg, rgba(10,10,10,0.97) 0%, rgba(10,10,10,0.9) 30%, rgba(10,10,10,0.75) 55%, rgba(10,10,10,0.35) 100%),
        radial-gradient(ellipse 60% 60% at 80% 30%, rgba(253,184,20,0.08) 0%, transparent 60%),
        url('/images/fleet/vezel25.webp');
    }
    .hero-bg {
      background-position: center, center, center 35%;
      background-size: cover, cover, cover;
      background-repeat: no-repeat;
    }
  }

  .hero-content {
    position: relative;
    z-index: 2;
    flex: 1;
    display: flex;
    align-items: center;
    width: 100%;
    padding: 0 10vw;
    padding-top: 72px;
    min-height: 0;
  }

  /* ── COPY ── */
  .hero-copy { max-width: 560px; }

  .hero-heading {
    font-family: var(--font-display);
    font-weight: 600;
    font-size: clamp(2.6rem, 4.6vw, 4.4rem);
    line-height: 1.08;
    color: #ffffff;
    margin-bottom: 1.4rem;
  }
  .hero-heading .accent { color: var(--gold); }

  .hero-sub {
    font-size: 1.05rem;
    line-height: 1.7;
    color: rgba(255,255,255,0.65);
    max-width: 420px;
    margin-bottom: 2.5rem;
  }

  /* ── BRAND VALUES ── */
  .hero-values {
    display: flex;
    align-items: center;
    gap: 1.4rem;
    flex-wrap: wrap;
  }

  .hero-value {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .hv-icon {
    width: 32px;
    height: 32px;
    border: 1px solid var(--gold);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--gold);
    flex-shrink: 0;
  }

  .hv-label {
    font-size: 0.85rem;
    font-weight: 500;
    color: #ffffff;
    white-space: nowrap;
  }

  .hv-divider {
    width: 1px;
    height: 28px;
    background: var(--gold);
    opacity: 0.4;
    transform: skewX(-18deg);
  }


  /* ══ BOOKING BAR ══ */
  .booking-bar-dock {
    position: relative;
    z-index: 5;
    flex-shrink: 0;
    width: 100%;
    padding: 0 16px 40px;
  }

  .booking-bar {
    position: relative;
    margin: 0 auto;
    max-width: 1200px;
    width: 100%;
    background: var(--white);
    border-radius: var(--radius-lg);
    box-shadow: 0 24px 60px rgba(10,10,10,0.35);
    display: flex;
    align-items: stretch;
    overflow: hidden;
  }

  .bb-tz-note {
    text-align: center;
    font-size: 0.72rem;
    color: rgba(255,255,255,0.55);
    margin: 0.6rem 0 0;
  }

  .bb-label {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    background: var(--gold);
    padding: 0 1.75rem;
    flex-shrink: 0;
  }

  .bb-label-icon {
    display: flex;
    color: var(--black);
  }

  .bb-label-text {
    font-family: var(--font-display);
    font-size: 0.95rem;
    line-height: 1.2;
    color: var(--black);
    white-space: nowrap;
  }

  .bb-label-word { display: block; }

  .bb-field {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 0.3rem;
    padding: 0.9rem 1.5rem;
    background: transparent;
    border: none;
    cursor: pointer;
    text-align: left;
    flex: 1;
    min-width: 0;
    transition: background 0.15s;
  }
  .bb-field:hover { background: var(--off-white); }

  .bb-group {
    cursor: default;
  }
  .bb-group:hover { background: transparent; }

  .bb-field-label {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.62rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-muted);
  }
  .bb-field-label svg { color: var(--gold-dim); flex-shrink: 0; }

  .bb-field-value {
    font-family: var(--font-body);
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--ink);
  }
  .bb-field-value.placeholder {
    font-weight: 400;
    color: var(--ink-muted);
  }

  .bb-group-inputs {
    display: flex;
    align-items: stretch;
    margin: 0 -1.5rem -0.9rem;
  }

  .bb-inner-divider {
    width: 1px;
    background: var(--line);
    flex-shrink: 0;
  }

  .bb-divider {
    width: 1px;
    background: var(--line);
    flex-shrink: 0;
    margin: 0.75rem 0;
  }

  .bb-cta {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    flex-shrink: 0;
    background: var(--gold);
    color: var(--black);
    font-family: var(--font-display);
    font-size: 0.85rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 0 2rem;
    border: none;
    cursor: pointer;
    transition: background 0.2s, opacity 0.2s;
  }
  .bb-cta:hover:not(:disabled) { background: var(--gold-dim); }
  .bb-cta:disabled { opacity: 0.35; cursor: not-allowed; }

  /* ══ MODAL SHARED ══ */
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.9);
    backdrop-filter: blur(4px);
    z-index: 9999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem;
  }

  .modal {
    background: #111111;
    border-radius: 8px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 2rem 2rem 1.5rem;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    position: sticky;
    top: 0;
    background: #111111;
    z-index: 1;
  }

  .modal-eyebrow {
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 0.4rem;
  }

  .modal-title {
    font-family: var(--font-display);
    font-size: 1.4rem;
    color: #ffffff;
  }

  .modal-close {
    background: transparent;
    border: 1px solid rgba(255,255,255,0.1);
    color: var(--muted);
    border-radius: 4px;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: border-color 0.2s, color 0.2s;
  }
  .modal-close:hover { border-color: var(--gold); color: var(--gold); }

  /* ══ VEHICLE MODAL ══ */
  .vehicle-modal { max-width: 900px; }

  .vehicle-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
    padding: 1.5rem 2rem 2rem;
  }

  .vehicle-option {
    position: relative;
    background: #191919;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 6px;
    overflow: hidden;
    cursor: pointer;
    transition: border-color 0.2s, transform 0.2s;
  }
  .vehicle-option:hover { border-color: rgba(253,184,20,0.4); transform: translateY(-2px); }
  .vehicle-option.active { border-color: var(--gold); }

  .vo-image {
    width: 100%;
    height: 140px;
    object-fit: cover;
    display: block;
  }

  .vo-body { padding: 1rem; }

  .vo-category {
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 0.3rem;
  }

  .vo-name {
    font-family: var(--font-display);
    font-size: 1rem;
    color: #ffffff;
    margin-bottom: 0.25rem;
  }

  .vo-specs {
    font-size: 0.75rem;
    color: var(--muted);
    margin-bottom: 0.6rem;
  }

  .vo-price {
    font-family: var(--font-display);
    font-size: 1.1rem;
    color: var(--gold);
  }
  .vo-price span {
    font-family: var(--font-body);
    font-size: 0.72rem;
    color: var(--muted);
    font-weight: 400;
  }
  .vo-price-usd {
    display: block;
    font-family: var(--font-body);
    font-size: 0.68rem;
    color: var(--muted);
    font-weight: 400;
    opacity: 0.8;
  }

  .vo-check {
    position: absolute;
    top: 0.6rem;
    right: 0.6rem;
    width: 26px;
    height: 26px;
    background: var(--gold);
    color: var(--black);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    font-weight: 700;
  }

  /* ══ BOOKING MODAL ══ */
  .booking-backdrop {
    align-items: flex-end;
  }

  .booking-sheet {
    position: relative;
    background: #111111;
    border-radius: 12px;
    width: 100%;
    max-width: 1200px;
    max-height: 62vh;
    overflow-y: auto;
  }

  .sheet-close {
    position: absolute;
    top: 1rem;
    right: 1rem;
    z-index: 2;
    background: #111111;
  }

  .booking-body {
    display: grid;
    grid-template-columns: 1fr 1.3fr;
    gap: 0;
  }

  .booking-summary {
    padding: 1.75rem 2rem;
    border-right: 1px solid rgba(255,255,255,0.06);
  }

  .summary-vehicle {
    display: flex;
    gap: 1rem;
    align-items: center;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    margin-bottom: 1.5rem;
  }

  .sv-thumb {
    width: 90px;
    height: 64px;
    object-fit: cover;
    border-radius: 4px;
    flex-shrink: 0;
  }

  .sv-category {
    font-size: 0.6rem;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--gold);
    margin-bottom: 0.2rem;
  }

  .sv-title {
    font-family: var(--font-display);
    font-size: 1.1rem;
    color: #ffffff;
  }

  .sv-year {
    font-size: 0.78rem;
    color: var(--muted);
    margin-top: 0.15rem;
  }

  .summary-rows {
    display: flex;
    flex-direction: column;
    margin-bottom: 1.5rem;
  }

  .summary-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.7rem 0;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    font-size: 0.875rem;
  }

  .sr-label { color: var(--muted); }
  .sr-val { color: #ffffff; text-align: right; }

  .summary-total {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.2rem 0 1rem;
    border-top: 1px solid rgba(253,184,20,0.2);
    margin-top: 0.5rem;
  }

  .total-label {
    font-family: var(--font-display);
    font-size: 0.8rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .total-price {
    font-family: var(--font-display);
    font-size: 1.6rem;
    color: var(--gold);
    text-align: right;
    display: block;
  }

  .total-price-usd {
    display: block;
    font-family: var(--font-body);
    font-size: 0.68rem;
    color: var(--muted);
    font-weight: 400;
  }

  .summary-tz {
    font-size: 0.72rem;
    color: var(--muted);
    margin: 0.5rem 0 0;
  }

  .summary-note {
    font-size: 0.72rem;
    color: var(--muted);
    line-height: 1.6;
    font-style: italic;
  }

  .booking-form {
    padding: 1.75rem 3rem 1.75rem 2rem;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .form-section-title {
    font-family: var(--font-display);
    font-size: 0.8rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #ffffff;
    margin-bottom: 0.25rem;
  }

  .bform-field {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .bform-row {
    display: grid;
    grid-template-columns: 1fr 1.8fr;
    gap: 0.75rem;
  }

  .bform-field label {
    font-size: 0.65rem;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--muted);
  }

  .bform-field input {
    background: #191919;
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 4px;
    color: #ffffff;
    font-family: var(--font-body);
    font-size: 0.875rem;
    padding: 0.65rem 0.85rem;
    outline: none;
    transition: border-color 0.2s;
  }
  .bform-field input:focus { border-color: var(--gold); }

  .phone-field {
    display: grid;
    grid-template-columns: 1fr 1.2fr;
    gap: 0.5rem;
  }

  .phone-code {
    background: #191919;
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 4px;
    color: #ffffff;
    font-family: var(--font-body);
    font-size: 0.8rem;
    padding: 0.65rem 0.5rem;
    outline: none;
    transition: border-color 0.2s;
  }
  .phone-code:focus { border-color: var(--gold); }

  .permit-upload {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    border: 1px dashed rgba(253,184,20,0.3);
    border-radius: 6px;
    padding: 1.2rem;
    cursor: pointer;
    transition: border-color 0.2s, background 0.2s;
    min-height: 90px;
    text-align: center;
    color: var(--muted);
  }
  .permit-upload:hover { border-color: var(--gold); background: rgba(253,184,20,0.04); }
  .permit-upload.has-file { border-color: var(--gold); border-style: solid; }

  .permit-preview {
    width: 100%;
    max-height: 80px;
    object-fit: contain;
    border-radius: 4px;
  }

  .permit-label {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.82rem;
    color: #ffffff;
  }

  .permit-hint {
    font-size: 0.7rem;
    color: var(--muted);
  }

  .form-error {
    background: rgba(220,38,38,0.1);
    border: 1px solid rgba(220,38,38,0.3);
    color: #f87171;
    font-size: 0.82rem;
    padding: 0.7rem 0.9rem;
    border-radius: 4px;
  }

  .btn-book {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    width: 100%;
    background: var(--gold);
    color: var(--black);
    font-family: var(--font-display);
    font-size: 0.875rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: 0.9rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    transition: background 0.2s, opacity 0.2s;
    margin-top: auto;
  }
  .btn-book:hover:not(:disabled) { background: var(--gold-dim); }
  .btn-book:disabled { opacity: 0.35; cursor: not-allowed; }

  /* ══ SUCCESS ══ */
  .booking-success {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 4rem 3rem;
    gap: 1rem;
  }

  .success-icon {
    width: 64px;
    height: 64px;
    background: rgba(253,184,20,0.12);
    border: 2px solid var(--gold);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.6rem;
    color: var(--gold);
    margin-bottom: 0.5rem;
  }

  .success-title {
    font-family: var(--font-display);
    font-size: 1.6rem;
    color: #ffffff;
  }

  .success-text {
    font-size: 0.9rem;
    color: var(--muted);
    line-height: 1.7;
    max-width: 380px;
  }

  .btn-primary-lg {
    display: inline-flex;
    align-items: center;
    background: var(--gold);
    color: var(--black);
    font-family: var(--font-display);
    font-size: 0.85rem;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    padding: 0.9rem 2.4rem;
    border-radius: 4px;
    border: none;
    cursor: pointer;
    transition: background 0.2s;
    margin-top: 0.5rem;
  }
  .btn-primary-lg:hover { background: var(--gold-dim); }

  .spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(0,0,0,0.25);
    border-top-color: var(--black);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ══ RESPONSIVE ══ */

  /* Tablet — compact single-row header, 2x2 field grid */
  @media (max-width: 1279px) {
    .hero-content {
      align-items: flex-end;
      padding: calc(72px + 2rem) 5vw 5rem;
    }

    .hero-copy { max-width: 100%; }
    .hero-sub { max-width: 100%; }

    .booking-bar-dock {
      padding: 0 0 28px;
    }

    .booking-bar {
      --gutter: 24px;
      width: min(100% - 2 * var(--gutter), 1200px);
      margin-inline: auto;
      display: grid;
      grid-template-columns: 1fr 1px 1fr;
      grid-template-areas:
        "label   label     label"
        "vehicle vehicle   vehicle"
        "pickup  divider   return"
        "cta     cta       cta";
    }

    .bb-label {
      grid-area: label;
      width: 100%;
      padding: 14px 20px;
      box-sizing: border-box;
    }

    .bb-label-text { white-space: nowrap; }
    .bb-label-word { display: inline; }

    .bb-vehicle { grid-area: vehicle; width: 100%; }

    .bb-pickup { grid-area: pickup; }
    .bb-return { grid-area: return; }

    .bb-field-value {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .bb-divider-1 { display: none; }
    .bb-divider-2 {
      grid-area: divider;
      width: 1px;
      margin: 0.75rem 0;
    }

    .bb-cta {
      grid-area: cta;
      width: 100%;
      height: 52px;
      padding: 0 1.5rem;
    }
    .bb-cta:disabled {
      opacity: 1;
      background: rgba(253,184,20,0.45);
      color: rgba(10,10,10,0.7);
      cursor: not-allowed;
    }
  }

  /* Mobile/tablet (<=1279px): the inline card is hidden behind a "Book Your Rental"
     trigger and only appears as a centred modal when opened. Desktop (>=1280px)
     never sees any of this — the inline bar there is unconditional, untouched. */
  @media (max-width: 1279px) {
    .booking-bar-dock { display: none; }

    .booking-bar-dock.bb-panel-modal {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.6rem;
      position: fixed;
      inset: 0;
      z-index: 9999;
      padding: 1.25rem;
      background: rgba(0,0,0,0.85);
      backdrop-filter: blur(4px);
      justify-content: center;
    }

    .bb-panel-modal .booking-bar {
      position: relative;
      max-height: 85vh;
      overflow-y: auto;
    }

    .bb-panel-close {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
      z-index: 2;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(10,10,10,0.08);
      border: none;
      border-radius: 50%;
      color: var(--ink);
      cursor: pointer;
      transition: background 0.2s;
    }
    .bb-panel-close:hover { background: rgba(10,10,10,0.16); }

    .bb-trigger {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.6rem;
      width: 100%;
      margin-top: 2rem;
      height: 56px;
      background: var(--gold);
      color: var(--black);
      font-family: var(--font-display);
      font-size: 0.85rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      border: none;
      border-radius: var(--radius-lg);
      box-shadow: 0 16px 40px rgba(10,10,10,0.35);
      cursor: pointer;
      transition: background 0.2s;
    }
    .bb-trigger:hover { background: var(--gold-dim); }
    .bb-trigger-icon { display: flex; }
  }

  @media (min-width: 1280px) {
    .bb-trigger { display: none; }
  }

  /* Tablet: keep date/time trigger text from wrapping inside the narrower pickup/return columns */
  @media (max-width: 1279px) {
    .bb-group-inputs :global(.dp-value),
    .bb-group-inputs :global(.dp-placeholder),
    .bb-group-inputs :global(.tp-value),
    .bb-group-inputs :global(.tp-placeholder) {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  /* Vehicle/booking modal reflow — unchanged boundary (not part of the booking-bar tablet fix) */
  @media (max-width: 1024px) {
    .vehicle-grid { grid-template-columns: repeat(2, 1fr); }

    .booking-body { grid-template-columns: 1fr; }
    .booking-summary {
      border-right: none;
      border-bottom: 1px solid rgba(255,255,255,0.06);
      padding-top: 2.75rem;
    }
    .booking-form { padding-right: 2rem; }
  }

  /* ════════════════════════════════════════════════════════════
     Phone — 600px and below.
     Root cause of the pre-fix overlap/clipping bug on real phones
     (e.g. 390px): the booking-bar's inner "date | time" pair inside
     each Pick-up/Return group was (and above 600px still is) a plain
     flex row — DatePicker's `.dp-trigger` / TimePicker's `.tp-trigger`
     size themselves via `width: 100%` with no `min-width: 0`, so the
     browser will never shrink either trigger below its own
     min-content (its nowrap label + value text). `.bb-group-inputs`
     also has no `flex-wrap`, so once a Pick-up/Return column got
     narrower than both triggers' combined min-content width — which
     happens anywhere from ~600px down to the narrowest phones — the
     row simply overflowed instead of reflowing. `.booking-bar` has
     `overflow: hidden`, so that overflow was clipped rather than
     scrollable: the last element in DOM order (Return → Time) got cut
     off past the card's right edge, and because neither the trigger's
     own label/value spans nor this file had `overflow:hidden` +
     `text-overflow:ellipsis` guards on them, adjacent labels/values
     rendered edge-to-edge or visually on top of one another
     ("TIMEDATE", "SeleSelect") once their boxes ran out of room. The
     previous phone-specific fix only ever applied at `max-width:
     480px`, so the broken flex-row behaviour was still live for the
     481–600px band, and even below 480px nothing had touched the
     inner date/time row — only the outer Vehicle/Pick-up/Return
     stacking was fixed, not this nested pair.
     Fix: give `.bb-group-inputs` a deterministic 2-column CSS Grid
     (not flex) at this breakpoint, and explicitly set `min-width: 0`
     + ellipsis on the trigger label/value text so the grid tracks
     can never be forced wider than the card. ════════════════════ */
  @media (max-width: 600px) {
    .hero-content {
      padding: calc(72px + 1.5rem) 1.25rem 3.5rem;
      gap: 2rem;
    }

    .hero-heading {
      font-size: clamp(2.1rem, 9vw, 2.6rem);
      line-height: 1.12;
    }

    .hero-sub { font-size: 0.9rem; }

    .hero-values { gap: 1rem; }
    .hv-label { font-size: 0.78rem; }

    /* ── Card: equal 16px gutters ── */
    .booking-bar-dock { padding: 0 0 32px; }

    .booking-bar {
      width: calc(100% - 32px);
      max-width: calc(100% - 32px);
      margin-inline: auto;
      overflow: hidden;
      display: grid;
      grid-template-columns: 1fr;
      grid-template-areas:
        "label"
        "vehicle"
        "divider1"
        "pickup"
        "divider2"
        "return"
        "cta";
    }

    /* ── Gold header: one compact row ── */
    .bb-label {
      grid-area: label;
      width: 100%;
      min-height: 0;
      height: auto;
      padding: 12px 16px;
      box-sizing: border-box;
    }
    .bb-label-text { white-space: nowrap; }
    .bb-label-word { display: inline; }

    /* ── Fields: full tap targets, stacked with dividers between groups ── */
    .bb-vehicle {
      grid-area: vehicle;
      width: 100%;
      min-height: 56px;
      padding: 12px 16px;
      box-sizing: border-box;
    }

    .bb-pickup { grid-area: pickup; }
    .bb-return { grid-area: return; }
    .bb-pickup,
    .bb-return {
      width: 100%;
      padding: 12px 16px;
      box-sizing: border-box;
    }

    .bb-field-label,
    .bb-field-value {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bb-field-value { font-size: 16px; }

    /* Horizontal dividers between Vehicle/Pick-up/Return — not the vertical
       tablet divider between Pick-up and Return, since groups stack here. */
    .bb-divider-1 { grid-area: divider1; }
    .bb-divider-2 { grid-area: divider2; }
    .bb-divider-1,
    .bb-divider-2 {
      display: block;
      width: 100%;
      height: 1px;
      margin: 0;
    }

    /* Date | Time as a real 2-column grid, not a shrink-fighting flex row */
    .bb-group-inputs {
      display: grid;
      grid-template-columns: 1fr 1px 1fr;
      margin: 0.5rem 0 0;
      min-width: 0;
    }
    .bb-inner-divider { height: auto; }

    .bb-group-inputs :global(.dp-trigger),
    .bb-group-inputs :global(.tp-trigger) {
      width: 100%;
      min-width: 0;
      min-height: 56px;
      padding: 10px 12px;
      box-sizing: border-box;
    }
    .bb-group-inputs :global(.dp-label),
    .bb-group-inputs :global(.tp-label),
    .bb-group-inputs :global(.dp-value),
    .bb-group-inputs :global(.dp-placeholder),
    .bb-group-inputs :global(.tp-value),
    .bb-group-inputs :global(.tp-placeholder) {
      display: block;
      width: 100%;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bb-group-inputs :global(.dp-value),
    .bb-group-inputs :global(.dp-placeholder),
    .bb-group-inputs :global(.tp-value),
    .bb-group-inputs :global(.tp-placeholder) {
      font-size: 16px;
    }

    /* ── Book Now: full width, 52px, bottom of the card ── */
    .bb-cta {
      grid-area: cta;
      width: 100%;
      height: 52px;
      padding: 0 1.5rem;
    }
    .bb-cta:disabled {
      opacity: 1;
      background: rgba(253,184,20,0.5);
      color: rgba(10,10,10,0.7);
      cursor: not-allowed;
    }

    /* ── tz note: clear of Safari's bottom toolbar ── */
    .bb-tz-note {
      font-size: 0.78rem;
      margin: 0.6rem 0 0.5rem;
    }

    /* Modals slide up from bottom on phone */
    .modal-backdrop {
      padding: 0;
      align-items: flex-end;
    }
    .modal {
      border-radius: 16px 16px 0 0;
      max-height: 92vh;
    }
    .modal-header { padding: 1.5rem 1.25rem 1rem; }

    .booking-sheet {
      border-radius: 16px 16px 0 0;
      max-height: 92vh;
      max-width: 100%;
    }
    .sheet-close { top: 0.85rem; right: 0.85rem; }

    /* Vehicle grid single column */
    .vehicle-grid {
      grid-template-columns: 1fr;
      padding: 1rem 1.25rem 1.5rem;
      gap: 0.75rem;
    }

    /* Booking modal stacked */
    .booking-body { grid-template-columns: 1fr; }
    .booking-summary {
      padding: 1.25rem;
      border-right: none;
      border-bottom: 1px solid rgba(255,255,255,0.06);
      padding-top: 2.75rem;
    }
    .booking-form { padding: 1.25rem; }

    .bform-row { grid-template-columns: 1fr; }

    .summary-vehicle { flex-direction: column; align-items: flex-start; gap: 0.75rem; }
    .sv-thumb { width: 100%; height: 140px; }

    .booking-success { padding: 2.5rem 1.25rem; }

    /* Confirmation screen was overflowing horizontally on phones: the phone-code
       <select> sits in a plain `1fr 1.2fr` grid track, and a plain `1fr` is really
       `minmax(auto, 1fr)` — its track can be inflated past its share by the
       select's own content (the current option's text, e.g. "+1 868 (Trinidad &
       Tobago)"). That inflation cascades up through every ancestor grid/flex
       container, since they all default to `min-width: auto` too, so the whole
       sheet ended up wider than the viewport with no visible side padding and a
       horizontal scrollbar. Clamping every level to `minmax(0, ...)` / `min-width: 0`
       stops any one element from pushing the sheet wider than its own box. */
    .booking-sheet { overflow-x: hidden; }
    .booking-body,
    .booking-summary,
    .booking-form,
    .bform-field,
    .bform-row { min-width: 0; }

    .phone-field {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
      min-width: 0;
    }
    .phone-code,
    .bform-field input { min-width: 0; }
  }

  /* Extra-narrow phones — keep the Privacy/Comfort/Reliability row from clipping */
  @media (max-width: 400px) {
    .hv-icon { width: 28px; height: 28px; }
    .hero-values { gap: 0.8rem; }
  }
</style>
