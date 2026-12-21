import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { getSettings } from '../models/WebsiteSettings.js';

let transporter;
function getTransporter() {
  if (transporter !== undefined) return transporter;
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    transporter = null;
    return null;
  }
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: { user: env.smtp.user, pass: env.smtp.pass },
  });
  return transporter;
}

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

async function recipient() {
  const settings = await getSettings();
  if (!settings.notifications.bookingEmailEnabled) return null;
  return settings.notifications.notificationEmail || env.businessEmail || null;
}

function row(label, value) {
  return `<tr><td style="padding:6px 12px;color:#555"><b>${esc(label)}</b></td><td style="padding:6px 12px">${esc(value) || '-'}</td></tr>`;
}

async function send(subject, rows, intro) {
  const t = getTransporter();
  const to = await recipient();
  if (!t || !to) return { sent: false, reason: 'email-not-configured' };
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px"><h2 style="color:#1f4d3a">${esc(subject)}</h2><p>${esc(intro)}</p><table style="border-collapse:collapse;width:100%;background:#faf6ec">${rows.join('')}</table></div>`;
  await t.sendMail({ from: env.smtp.from, to, subject, html });
  return { sent: true };
}

export async function notifyNewBooking(b) {
  try {
    return await send(
      `New taxi booking request ${b.bookingId}`,
      [
        row('Booking ID', b.bookingId),
        row('Name', b.fullName),
        row('Mobile', b.mobile),
        row('Pickup', b.pickupLocation),
        row('Drop', b.dropLocation),
        row('Date', new Date(b.journeyDate).toISOString().slice(0, 10)),
        row('Time', b.journeyTime),
        row('Trip type', b.tripType),
        row('Passengers', b.passengers),
        row('Vehicle preference', b.vehiclePreference),
        row('Requirements', b.additionalRequirements),
      ],
      'A new booking request was submitted on the website. It is Pending until you confirm it with the customer.'
    );
  } catch (err) {
    console.error('Booking email failed:', err.message);
    return { sent: false, reason: 'send-failed' };
  }
}

export async function notifyNewEnquiry(e) {
  try {
    return await send(
      'New website enquiry',
      [row('Name', e.name), row('Mobile', e.mobile), row('Email', e.email), row('Subject', e.subject), row('Message', e.message)],
      'A new enquiry was submitted through the contact form.'
    );
  } catch (err) {
    console.error('Enquiry email failed:', err.message);
    return { sent: false, reason: 'send-failed' };
  }
}
