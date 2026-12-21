// Pure data (no imports) so the build-time prerender script can reuse it.
export const SITE_NAME = 'Devi Darshan Taxi Service';

export const SEO_DEFAULTS = {
  home: {
    path: '/',
    title: 'Taxi Service in Amb, Himachal Pradesh | Devi Darshan Taxi Service',
    description: 'Devi Darshan Taxi Service in Amb, Una, Himachal Pradesh. Send a taxi booking request for local, outstation and temple tour travel, or call +91 99539 36573.',
  },
  about: {
    path: '/about',
    title: 'About Devi Darshan Taxi Service | Taxi in Amb, Una',
    description: 'Learn about Devi Darshan Taxi Service, a taxi and travel service based in Amb, Una district, Himachal Pradesh, helping with local and pilgrimage travel.',
  },
  services: {
    path: '/services',
    title: 'Taxi Services in Amb and Una, Himachal Pradesh',
    description: 'Local, Amb to Una, outstation, one-way, round-trip, family and airport transfer taxi services. Send a request to Devi Darshan Taxi Service in Amb.',
  },
  cars: {
    path: '/cars',
    title: 'Cars & Taxi Fleet in Amb, Himachal Pradesh | Devi Darshan Taxi Service',
    description: 'Explore our Sedan, Ertiga 7-Seater, Toyota Innova Crysta, and Force Tempo Traveller fleet in Amb, Una, Himachal Pradesh.',
  },
  destinations: {
    path: '/destinations',
    title: 'Himachal Pradesh Destinations | Devi Darshan Taxi Service',
    description: 'Browse temples and destinations in Himachal Pradesh near Amb and Una, and request a taxi from Devi Darshan Taxi Service.',
  },
  booking: {
    path: '/book-taxi',
    title: 'Book a Taxi in Amb, Himachal Pradesh | Booking Request',
    description: 'Send a taxi booking request in Amb, Una, Himachal Pradesh. Your request is confirmed only after Devi Darshan Taxi Service contacts you.',
  },
  contact: {
    path: '/contact',
    title: 'Contact Devi Darshan Taxi Service | Amb, Himachal Pradesh',
    description: 'Call +91 99539 36573, message on WhatsApp or visit us at M4G5+RG4, Amb, Himachal Pradesh 177203. Devi Darshan Taxi Service.',
  },
  privacy: {
    path: '/privacy-policy',
    title: 'Privacy Policy | Devi Darshan Taxi Service',
    description: 'Privacy Policy for Devi Darshan Taxi Service in Amb, Una, Himachal Pradesh. Learn how we handle your booking request and enquiry details.',
  },
  terms: {
    path: '/terms-and-conditions',
    title: 'Terms and Conditions | Devi Darshan Taxi Service',
    description: 'Terms and Conditions for taxi booking requests and enquiries with Devi Darshan Taxi Service, Amb, Una, Himachal Pradesh.',
  },
};

export const PUBLIC_PATHS = Object.values(SEO_DEFAULTS).map((s) => s.path);
