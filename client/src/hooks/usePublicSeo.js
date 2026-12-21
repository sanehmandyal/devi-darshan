import { useSite } from '../context/SiteContext';
import { useSeo, siteOrigin } from './useSeo';
import { SEO_DEFAULTS } from '../data/seoDefaults';
import { breadcrumbSchema, organizationSchema, taxiServiceSchema, websiteSchema } from '../utils/schema';

const LABELS = { about: 'About', services: 'Services', pilgrimage: 'Pilgrimage Tours', destinations: 'Destinations', booking: 'Book a Taxi', contact: 'Contact' };

export function usePublicSeo(pageKey, extra = []) {
  const { settings } = useSite();
  const origin = siteOrigin(settings);
  const ld = [];
  if (pageKey === 'home') {
    ld.push(taxiServiceSchema(settings, origin), organizationSchema(settings, origin), websiteSchema(settings, origin));
  } else {
    ld.push(
      breadcrumbSchema([{ name: 'Home', path: '/' }, { name: LABELS[pageKey], path: SEO_DEFAULTS[pageKey].path }], origin),
      taxiServiceSchema(settings, origin)
    );
  }
  ld.push(...extra.filter(Boolean));
  useSeo({ pageKey, jsonLd: ld });
}
