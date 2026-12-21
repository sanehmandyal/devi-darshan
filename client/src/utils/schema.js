// Schema.org builders. Only verified/owner-supplied details are included:
// no ratings, reviews, opening hours (unless the admin enters them), prices or fleet claims.
export function taxiServiceSchema(settings, origin) {
  const b = settings.business;
  const c = settings.contact;
  const sameAs = Object.values(settings.social || {}).filter(Boolean);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'TaxiService',
    '@id': `${origin}/#business`,
    name: b.name,
    alternateName: b.hindiName,
    url: `${origin}/`,
    telephone: c.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: b.plusCode,
      addressLocality: b.locality,
      addressRegion: b.region,
      postalCode: b.postalCode,
      addressCountry: b.country || 'IN',
    },
    areaServed: [
      { '@type': 'City', name: b.locality },
      { '@type': 'AdministrativeArea', name: `${b.district} district, ${b.region}` },
      { '@type': 'State', name: b.region },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: c.phone,
      contactType: 'customer service',
      areaServed: 'IN',
      availableLanguage: ['English', 'Hindi'],
    },
    knowsAbout: [
      'Taxi service in Amb Himachal Pradesh',
      'Amb to Una taxi',
      'Chintpurni Temple taxi',
      'Jwala Ji Temple taxi',
      'Baglamukhi Temple taxi',
      'Naina Devi Temple taxi',
      'Baba Balak Nath Temple taxi',
      'Himachal Pradesh outstation taxi',
    ],
  };
  if (b.email) data.email = b.email;
  if (b.logoUrl) data.logo = b.logoUrl;
  if (b.latitude != null && b.longitude != null) data.geo = { '@type': 'GeoCoordinates', latitude: b.latitude, longitude: b.longitude };
  if (b.googleMapsUrl) data.hasMap = b.googleMapsUrl;
  if (b.businessHours) data.openingHours = b.businessHours;
  if (sameAs.length) data.sameAs = sameAs;
  return data;
}

export const organizationSchema = (settings, origin) => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${origin}/#organization`,
  name: settings.business.name,
  alternateName: settings.business.hindiName,
  url: `${origin}/`,
  telephone: settings.contact.phone,
  ...(settings.business.logoUrl ? { logo: settings.business.logoUrl } : {}),
});

export const websiteSchema = (settings, origin) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${origin}/#website`,
  name: settings.business.name,
  url: `${origin}/`,
  inLanguage: 'en-IN',
});

export const breadcrumbSchema = (items, origin) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${origin}${it.path}` })),
});

// Only services the owner has marked as confirmed are described as offered.
export const serviceSchemas = (services, settings, origin) =>
  services
    .filter((s) => s.availabilityConfirmed)
    .map((s) => ({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: s.title,
      description: s.shortDescription,
      serviceType: s.title,
      provider: { '@id': `${origin}/#business` },
      areaServed: { '@type': 'AdministrativeArea', name: `${settings.business.district} district, ${settings.business.region}` },
    }));

export const webPageSchema = ({ title, description, url, origin }) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${url}#webpage`,
  url,
  name: title,
  description,
  inLanguage: 'en-IN',
  isPartOf: { '@id': `${origin}/#website` },
  about: { '@id': `${origin}/#business` },
  speakable: {
    '@type': 'SpeakableSpecification',
    cssSelector: ['h1', '.eyebrow'],
  },
});

export const faqSchema = (faqs) =>
  faqs.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
      }
    : null;
