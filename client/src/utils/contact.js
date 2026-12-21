export const telHref = (phone) => `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;

export function waLink(settings, text) {
  const number = String(settings?.contact?.whatsappNumber || '').replace(/\D/g, '');
  const msg = text ?? settings?.contact?.whatsappGreeting ?? '';
  return `https://wa.me/${number}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;
}

export function mapsSearchLink(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function mapsEmbedSrc(business) {
  const q = business?.latitude != null && business?.longitude != null
    ? `${business.latitude},${business.longitude}`
    : `${business?.plusCode || ''} ${business?.locality || 'Amb'} ${business?.region || 'Himachal Pradesh'}`.trim();
  return `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
}

export function bookingWhatsAppText(b, bookingId) {
  const d = b.journeyDate ? new Date(b.journeyDate).toISOString().slice(0, 10) : '';
  return [
    'Hello Devi Darshan Taxi Service, I have sent a taxi booking request:',
    bookingId ? `Booking ID: ${bookingId}` : null,
    `Name: ${b.fullName}`,
    b.mobile ? `Mobile: ${b.mobile}` : null,
    `Trip: ${b.tripType}`,
    `From: ${b.pickupLocation}`,
    `To: ${b.dropLocation}`,
    `Date: ${d} ${b.journeyTime || ''}`.trim(),
    `Passengers: ${b.passengers}`,
    b.vehiclePreference ? `Vehicle: ${b.vehiclePreference}` : null,
    b.additionalRequirements ? `Notes: ${b.additionalRequirements}` : null,
  ].filter(Boolean).join('\n');
}

export function enquiryWhatsAppText(e) {
  return [
    'Hello Devi Darshan Taxi Service, I have a travel enquiry:',
    `Name: ${e.name}`,
    `Mobile: ${e.mobile}`,
    e.email ? `Email: ${e.email}` : null,
    e.subject ? `Subject: ${e.subject}` : null,
    `Message: ${e.message}`,
  ].filter(Boolean).join('\n');
}
