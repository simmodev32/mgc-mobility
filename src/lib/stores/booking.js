import { writable } from 'svelte/store';

// Set by "Book this car" (Fleet / FleetCard) and read by Hero's booking bar,
// which looks the vehicle up by id and selects it exactly as if picked in the vehicle modal.
export const selectedVehicleId = writable(null);

// Set to true by any "Book Now" trigger (Navbar, FleetCard) when the booking bar is
// hidden inline (mobile/tablet, <=1279px) and only reachable as a modal. Hero's booking
// bar watches this, opens its own modal state, then resets it back to false so the next
// trigger works too. On desktop the inline bar is always visible, so this is unused there.
export const requestBookingPanel = writable(false);
