import { Resend } from 'resend';
import { RESEND_API_KEY, BOOKING_EMAIL } from '$env/static/private';
import { escapeHtml, cleanLine, validateBooking } from '$lib/server/booking.js';
import { json } from '@sveltejs/kit';

const resend = new Resend(RESEND_API_KEY);

// Best-effort, per-instance rate limit. On serverless/Vercel this Map is not
// shared across instances and resets on cold start, so it only slows down a
// single warm instance — it is NOT a real control. The real control is a
// Vercel Firewall rate-limit rule on this route.
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const rateLimitMap = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitMap.set(ip, { windowStart: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

function slugify(str) {
  return (
    str
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'permit'
  );
}

export async function POST(event) {
  const { request } = event;
  const formData = await request.formData();

  const website = formData.get('website');
  if (typeof website === 'string' && website.trim() !== '') {
    // Honeypot tripped — pretend everything is fine, reveal nothing.
    return json({ success: true }, { status: 200 });
  }

  const ip = event.getClientAddress();
  if (isRateLimited(ip)) {
    return json(
      { success: false, message: 'Too many requests. Please try again in a few minutes.' },
      { status: 429 }
    );
  }

  const fields = {
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    age: formData.get('age'),
    vehicle: formData.get('vehicle'),
    vehicleId: formData.get('vehicleId'),
    pickupDate: formData.get('pickupDate'),
    pickupTime: formData.get('pickupTime'),
    returnDate: formData.get('returnDate'),
    returnTime: formData.get('returnTime')
  };
  const permitFile = formData.get('permit');

  const { ok, errors, clean } = await validateBooking(fields, permitFile);
  if (!ok) {
    return json({ success: false, errors }, { status: 400 });
  }

  const { name, email, phone, age, vehicle, pickupDate, pickupTime, returnDate, returnTime, days, totalPrice, permitBuffer, permitExt } = clean;

  const base64 = permitBuffer.toString('base64');
  const attachments = [
    {
      filename: `permit-${slugify(name)}.${permitExt}`,
      content: base64
    }
  ];

  const safeName = escapeHtml(name);
  const safePhone = escapeHtml(phone);
  const safeAge = escapeHtml(String(age));
  const safeEmail = escapeHtml(email);
  const safeVehicle = escapeHtml(vehicle.year ? `${vehicle.name} (${vehicle.year})` : vehicle.name);
  const safePickupDate = escapeHtml(pickupDate);
  const safePickupTime = escapeHtml(pickupTime);
  const safeReturnDate = escapeHtml(returnDate);
  const safeReturnTime = escapeHtml(returnTime);
  const safeDays = escapeHtml(String(days));
  const safeTotalPrice = escapeHtml(totalPrice.toLocaleString());

  const subject = cleanLine(`New Booking — ${name} · ${vehicle.name}`, 200);
  const replyTo = cleanLine(email, 254);

  const mgcResult = await resend.emails.send({
    from: 'MGC Bookings <reservations.tt@mgcmobility.com>',
    to: BOOKING_EMAIL,
    reply_to: replyTo,
    subject,
    attachments,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0A0A0A; padding: 24px 32px; border-radius: 8px 8px 0 0;">
          <h1 style="color: #FDB814; font-size: 1.4rem; margin: 0;">MGC Mobility</h1>
          <p style="color: #888; margin: 2px 0 0; font-size: 0.75rem; letter-spacing: 0.04em;">Elevating Every Journey.</p>
          <p style="color: #888; margin: 4px 0 0; font-size: 0.85rem;">New Booking Request</p>
        </div>
        <div style="background: #111111; padding: 32px; border-radius: 0 0 8px 8px; border: 1px solid #222;">

          <h2 style="color:#fff;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.1em;margin:0 0 16px;">Customer</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
            <tr><td style="padding:10px 0;border-bottom:1px solid #222;color:#888;font-size:0.85rem;width:40%;">Name</td><td style="padding:10px 0;border-bottom:1px solid #222;color:#fff;font-size:0.85rem;">${safeName}</td></tr>
            <tr><td style="padding:10px 0;border-bottom:1px solid #222;color:#888;font-size:0.85rem;">Phone</td><td style="padding:10px 0;border-bottom:1px solid #222;color:#fff;font-size:0.85rem;">${safePhone}</td></tr>
            <tr><td style="padding:10px 0;border-bottom:1px solid #222;color:#888;font-size:0.85rem;">Age</td><td style="padding:10px 0;border-bottom:1px solid #222;color:#fff;font-size:0.85rem;">${safeAge}</td></tr>
            <tr><td style="padding:10px 0;border-bottom:1px solid #222;color:#888;font-size:0.85rem;">Email</td><td style="padding:10px 0;border-bottom:1px solid #222;color:#fff;font-size:0.85rem;">${safeEmail}</td></tr>
            <tr><td style="padding:10px 0;color:#888;font-size:0.85rem;">Driver's Permit</td><td style="padding:10px 0;color:#FDB814;font-size:0.85rem;">Attached</td></tr>
          </table>

          <h2 style="color:#fff;font-size:0.9rem;text-transform:uppercase;letter-spacing:0.1em;margin:0 0 16px;">Booking</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:28px;">
            <tr><td style="padding:10px 0;border-bottom:1px solid #222;color:#888;font-size:0.85rem;width:40%;">Vehicle</td><td style="padding:10px 0;border-bottom:1px solid #222;color:#FDB814;font-size:0.85rem;">${safeVehicle}</td></tr>
            <tr><td style="padding:10px 0;border-bottom:1px solid #222;color:#888;font-size:0.85rem;">Pickup</td><td style="padding:10px 0;border-bottom:1px solid #222;color:#fff;font-size:0.85rem;">${safePickupDate} at ${safePickupTime}</td></tr>
            <tr><td style="padding:10px 0;border-bottom:1px solid #222;color:#888;font-size:0.85rem;">Return</td><td style="padding:10px 0;border-bottom:1px solid #222;color:#fff;font-size:0.85rem;">${safeReturnDate} at ${safeReturnTime}</td></tr>
            <tr><td style="padding:10px 0;border-bottom:1px solid #222;color:#888;font-size:0.85rem;">Duration</td><td style="padding:10px 0;border-bottom:1px solid #222;color:#fff;font-size:0.85rem;">${safeDays} day${escapeHtml(days > 1 ? 's' : '')}</td></tr>
            <tr><td style="padding:10px 0;color:#888;font-size:0.85rem;">Total Estimate</td><td style="padding:10px 0;color:#FDB814;font-size:1rem;font-weight:bold;">TTD ${safeTotalPrice}</td></tr>
          </table>
        </div>
        <p style="color:#555;font-size:0.75rem;text-align:center;margin-top:20px;">MGC Mobility · 1 (868) 396-1127</p>
      </div>
    `
  });

  if (mgcResult.error) {
    console.error('Resend error (MGC email):', mgcResult.error);
    return json(
      { success: false, message: 'Failed to send your request. Please try again or call us.' },
      { status: 502 }
    );
  }

  const customerSubject = cleanLine('Booking Request Received — MGC Mobility', 200);

  const customerResult = await resend.emails.send({
    from: 'MGC Mobility <reservations.tt@mgcmobility.com>',
    to: email,
    subject: customerSubject,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0A0A0A; padding: 24px 32px; border-radius: 8px 8px 0 0;">
          <h1 style="color: #FDB814; font-size: 1.4rem; margin: 0;">MGC Mobility</h1>
          <p style="color: #888; margin: 2px 0 0; font-size: 0.75rem; letter-spacing: 0.04em;">Elevating Every Journey.</p>
        </div>
        <div style="background: #111111; padding: 32px; border-radius: 0 0 8px 8px; border: 1px solid #222;">
          <p style="color:#fff;font-size:1rem;margin:0 0 16px;">Hi ${safeName},</p>
          <p style="color:#ccc;font-size:0.9rem;line-height:1.7;margin:0 0 16px;">
            Thank you for your booking request. Here's a summary of what we received:
          </p>
          <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
            <tr><td style="padding:10px 0;border-bottom:1px solid #222;color:#888;font-size:0.85rem;width:40%;">Vehicle</td><td style="padding:10px 0;border-bottom:1px solid #222;color:#FDB814;font-size:0.85rem;">${safeVehicle}</td></tr>
            <tr><td style="padding:10px 0;border-bottom:1px solid #222;color:#888;font-size:0.85rem;">Pickup</td><td style="padding:10px 0;border-bottom:1px solid #222;color:#fff;font-size:0.85rem;">${safePickupDate} at ${safePickupTime}</td></tr>
            <tr><td style="padding:10px 0;border-bottom:1px solid #222;color:#888;font-size:0.85rem;">Return</td><td style="padding:10px 0;border-bottom:1px solid #222;color:#fff;font-size:0.85rem;">${safeReturnDate} at ${safeReturnTime}</td></tr>
            <tr><td style="padding:10px 0;border-bottom:1px solid #222;color:#888;font-size:0.85rem;">Duration</td><td style="padding:10px 0;border-bottom:1px solid #222;color:#fff;font-size:0.85rem;">${safeDays} day${escapeHtml(days > 1 ? 's' : '')}</td></tr>
            <tr><td style="padding:10px 0;color:#888;font-size:0.85rem;">Estimated Total</td><td style="padding:10px 0;color:#FDB814;font-size:1rem;font-weight:bold;">TTD ${safeTotalPrice}</td></tr>
          </table>
          <p style="color:#ccc;font-size:0.9rem;line-height:1.7;margin:0 0 24px;">
            A member of our team will contact you within 1–2 business hours to confirm your reservation. This is an estimate only — final pricing will be confirmed by our team.
          </p>
          <p style="color:#888;font-size:0.85rem;margin:0;">
            Questions? Call us at <strong style="color:#FDB814;">1 (868) 396-1127</strong>
          </p>
        </div>
      </div>
    `
  });

  if (customerResult.error) {
    console.error('Resend error (customer email):', customerResult.error);
  }

  return json({ success: true }, { status: 200 });
}
