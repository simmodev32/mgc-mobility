<!-- src/lib/components/RequirementsList.svelte -->
<!-- Shared rental-requirements block: used on the homepage CTA and the
     airport-visitor-rentals / corporate-rentals pages, so the list only
     needs to be kept in sync with rental-terms.js in one place. -->
<script>
  import { MIN_AGE, MIN_LICENCE_YEARS, DEPOSIT_TTD, DEPOSIT_REFUND_NOTE, PAYMENT_METHODS } from '$lib/data/rental-terms.js';
</script>

<div class="requirements">
  <div class="req-title">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
    </svg>
    Rental Requirements
  </div>

  <ul class="req-list">
    <li>
      <div class="req-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a6 6 0 0 1 12 0v2"/></svg>
      </div>
      Minimum driver age: {MIN_AGE}+
    </li>
    <li>
      <div class="req-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      </div>
      More than {MIN_LICENCE_YEARS} years' licence history
    </li>
    <li>
      <div class="req-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4"/><path d="M12 2 4 6v6c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6z"/></svg>
      </div>
      Every driver approved by MGC and listed on the rental agreement
    </li>
    <li class="req-multiline">
      <div class="req-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
      </div>
      <span>
        Refundable security deposit of TT${DEPOSIT_TTD.toLocaleString()}
        <span class="req-subnote">{DEPOSIT_REFUND_NOTE}</span>
      </span>
    </li>
    <li>
      <div class="req-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
      </div>
      Valid Driver's Permit
    </li>
    <li>
      <div class="req-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a6 6 0 0 1 12 0v2"/></svg>
      </div>
      National ID / Passport
    </li>
    <li>
      <div class="req-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
      </div>
      Employment / Business Verification
    </li>
    <li>
      <div class="req-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
      </div>
      Security Deposit
    </li>
    <li>
      <div class="req-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
      </div>
      Payment accepted: {PAYMENT_METHODS}
    </li>
    <li class="req-multiline">
      <div class="req-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
      </div>
      <span>
        Your booking is confirmed once MGC reviews your request and documents and
        reaches out to you by phone or email — no payment is needed to confirm.
      </span>
      <!-- TODO client: cancellation terms -->
    </li>
  </ul>
</div>

<style>
  .req-title {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    font-family: var(--font-display);
    font-size: 0.85rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink);
    margin-bottom: 1.5rem;
  }
  .req-title svg { color: var(--gold-dim); }

  .req-list {
    list-style: none;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem 1.5rem;
    text-align: left;
  }

  .req-list li {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.85rem;
    color: var(--ink-muted);
    padding: 0.5rem 0;
  }

  .req-icon {
    width: 32px;
    height: 32px;
    background: rgba(253,184,20,0.1);
    border: 1px solid var(--line);
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--gold-dim);
    flex-shrink: 0;
  }

  .req-multiline {
    align-items: flex-start;
  }
  .req-multiline .req-icon {
    margin-top: 0.1rem;
  }

  .req-subnote {
    display: block;
    font-size: 0.75rem;
    opacity: 0.8;
    margin-top: 0.2rem;
  }

  @media (max-width: 900px) {
    .req-list { grid-template-columns: 1fr 1fr; }
  }

  @media (max-width: 560px) {
    .req-list { grid-template-columns: 1fr; }
  }
</style>
