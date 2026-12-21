import { env } from '../config/env.js';
import { getSettings } from '../models/WebsiteSettings.js';

async function sendWhatsAppText(text) {
  const { token, phoneNumberId, adminTo, apiVersion } = env.whatsapp;
  if (!token || !phoneNumberId) {
    return { delivered: false, status: 'not-configured' };
  }

  let recipient = adminTo;
  if (!recipient) {
    const settings = await getSettings();
    recipient = settings.contact?.whatsappNumber;
  }
  recipient = String(recipient || '').replace(/\D/g, '');
  if (!recipient) {
    console.warn('WhatsApp notification skipped: no recipient number configured');
    return { delivered: false, status: 'no-recipient' };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: recipient,
        type: 'text',
        text: { body: text },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('WhatsApp Cloud API delivery failed:', res.status, data?.error?.message || data);
      return { delivered: false, status: 'failed', error: data?.error?.message || `HTTP ${res.status}` };
    }
    console.info('WhatsApp notification delivered:', data?.messages?.[0]?.id || 'ok');
    return { delivered: true, status: 'delivered', messageId: data?.messages?.[0]?.id || '' };
  } catch (err) {
    console.error('WhatsApp Cloud API request error:', err.message);
    return { delivered: false, status: 'failed', error: err.message };
  }
}

export async function notifyBookingWhatsApp(booking) {
  const dateStr = booking.journeyDate ? new Date(booking.journeyDate).toISOString().slice(0, 10) : '';
  const lines = [
    `New Taxi Booking Request (${booking.bookingId})`,
    `Name: ${booking.fullName}`,
    `Mobile: ${booking.mobile}`,
    `Pickup: ${booking.pickupLocation}`,
    `Drop: ${booking.dropLocation}`,
    `Date & Time: ${dateStr} ${booking.journeyTime || ''}`.trim(),
    `Trip Type: ${booking.tripType}`,
    `Passengers: ${booking.passengers}`,
  ];
  if (booking.vehiclePreference) lines.push(`Vehicle: ${booking.vehiclePreference}`);
  if (booking.additionalRequirements) lines.push(`Notes: ${booking.additionalRequirements}`);
  return sendWhatsAppText(lines.join('\n'));
}

export async function notifyEnquiryWhatsApp(enquiry) {
  const lines = [
    'New Website Enquiry',
    `Name: ${enquiry.name}`,
    `Mobile: ${enquiry.mobile}`,
    enquiry.email ? `Email: ${enquiry.email}` : null,
    enquiry.subject ? `Subject: ${enquiry.subject}` : null,
    `Message: ${enquiry.message}`,
  ].filter(Boolean);
  return sendWhatsAppText(lines.join('\n'));
}
