import { useEffect } from 'react';
import { useSite } from '../context/SiteContext';
import { SEO_DEFAULTS, SITE_NAME } from '../data/seoDefaults';

function setTag(selector, create, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(create);
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  return el;
}

export function siteOrigin(settings) {
  return (settings?.siteUrl || import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '');
}

/**
 * Sets title, description, canonical, Open Graph, Twitter and JSON-LD for the current page.
 * pageKey maps to SEO_DEFAULTS and to admin-editable seo.<pageKey> overrides.
 */
export function useSeo({ pageKey, jsonLd, noindex = false, title, description }) {
  const { settings } = useSite();
  const origin = siteOrigin(settings);
  const base = SEO_DEFAULTS[pageKey];
  const override = settings?.seo?.[pageKey] || {};
  const finalTitle = title || override.title || base?.title || SITE_NAME;
  const finalDesc = description || override.description || base?.description || '';
  const finalKeywords = override.keywords || '';
  const path = base?.path ?? window.location.pathname;
  const url = `${origin}${path === '/' ? '/' : path}`;
  const ogImage = override.ogImage || settings?.home?.heroImage || '';
  const ldString = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    document.title = finalTitle;
    setTag('meta[name="description"]', 'meta', { name: 'description', content: finalDesc });
    const kwEl = document.head.querySelector('meta[name="keywords"]');
    if (finalKeywords) setTag('meta[name="keywords"]', 'meta', { name: 'keywords', content: finalKeywords });
    else kwEl?.remove();
    setTag('link[rel="canonical"]', 'link', { rel: 'canonical', href: url });
    setTag('meta[name="robots"]', 'meta', { name: 'robots', content: noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large' });
    setTag('meta[property="og:type"]', 'meta', { property: 'og:type', content: 'website' });
    setTag('meta[property="og:site_name"]', 'meta', { property: 'og:site_name', content: SITE_NAME });
    setTag('meta[property="og:title"]', 'meta', { property: 'og:title', content: finalTitle });
    setTag('meta[property="og:description"]', 'meta', { property: 'og:description', content: finalDesc });
    setTag('meta[property="og:url"]', 'meta', { property: 'og:url', content: url });
    setTag('meta[property="og:locale"]', 'meta', { property: 'og:locale', content: 'en_IN' });
    setTag('meta[name="twitter:card"]', 'meta', { name: 'twitter:card', content: ogImage ? 'summary_large_image' : 'summary' });
    setTag('meta[name="twitter:title"]', 'meta', { name: 'twitter:title', content: finalTitle });
    setTag('meta[name="twitter:description"]', 'meta', { name: 'twitter:description', content: finalDesc });
    const og = document.head.querySelector('meta[property="og:image"]');
    const tw = document.head.querySelector('meta[name="twitter:image"]');
    if (ogImage) {
      setTag('meta[property="og:image"]', 'meta', { property: 'og:image', content: ogImage });
      setTag('meta[name="twitter:image"]', 'meta', { name: 'twitter:image', content: ogImage });
    } else {
      og?.remove();
      tw?.remove();
    }
  }, [finalTitle, finalDesc, finalKeywords, url, noindex, ogImage]);

  useEffect(() => {
    const id = 'ldjson-page';
    document.getElementById(id)?.remove();
    if (!ldString) return undefined;
    const s = document.createElement('script');
    s.id = id;
    s.type = 'application/ld+json';
    s.textContent = ldString;
    document.head.appendChild(s);
    return () => s.remove();
  }, [ldString]);
}
