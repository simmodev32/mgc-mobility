import { writable } from 'svelte/store';

// Set by "Book this car" (Fleet / FleetCard) and read by Hero's booking bar,
// which looks the vehicle up by id and selects it exactly as if picked in the vehicle modal.
export const selectedVehicleId = writable(null);
