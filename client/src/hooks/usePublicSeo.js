import { useSite } from '../context/SiteContext';
import { useSeo, siteOrigin } from './useSeo';
import { SEO_DEFAULTS, SITE_NAME } from '../data/seoDefaults';
import { breadcrumbSchema, organizationSchema, taxiServiceSchema, webPageSchema, websiteSchema } from '../utils/schema';

const LABELS = {
  about: 'About',
  services: 'Services',
  pilgrimage: 'Pilgrimage Tours',
  destinations: 'Destinations',
  booking: 'Book a Taxi',
  contact: 'Contact',
  privacy: 'Privacy Policy',
  terms: 'Terms & Conditions',
};

export function usePublicSeo(pageKey, extra = []) {
  const { settings } = useSite();
  const origin = siteOrigin(settings);
  const base = SEO_DEFAULTS[pageKey];
  const override = settings?.seo?.[pageKey] || {};
  const title = override.title || base?.title || SITE_NAME;
  const description = override.description || base?.description || '';
  const url = `${origin}${base?.path === '/' ? '/' : base?.path || ''}`;
  const ld = [webPageSchema({ title, description, url, origin })];

  if (pageKey === 'home') {
    ld.push(taxiServiceSchema(settings, origin), organizationSchema(settings, origin), websiteSchema(settings, origin));
  } else {
    ld.push(
      breadcrumbSchema([{ name: 'Home', path: '/' }, { name: LABELS[pageKey], path: base.path }], origin),
      taxiServiceSchema(settings, origin)
    );
  }
  ld.push(...extra.filter(Boolean));
  useSeo({ pageKey, jsonLd: ld });
}
