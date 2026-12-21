// Runs after `vite build`:
//  1. writes sitemap.xml + robots.txt using VITE_SITE_URL
//  2. writes one static HTML file per public route with route-specific <title>/meta/canonical/OG,
//     so crawlers that do not run JavaScript (social previews, some bots) still get correct metadata.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const { SEO_DEFAULTS, SITE_NAME } = await import(pathToFileURL(path.join(root, 'src/data/seoDefaults.js')).href);

let site = (process.env.VITE_SITE_URL || '').replace(/\/$/, '');
if (!site) {
  try {
    const envFile = fs.readFileSync(path.join(root, '.env.production'), 'utf8');
    site = (envFile.match(/^VITE_SITE_URL=(.*)$/m)?.[1] || '').trim().replace(/\/$/, '');
  } catch { /* none */ }
}
if (!site) {
  site = 'https://www.example.com';
  console.warn('\n[postbuild] VITE_SITE_URL is not set. Using https://www.example.com for canonical URLs and sitemap. Set it before deploying.\n');
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const seoBlock = /<!--SEO_START-->[\s\S]*?<!--SEO_END-->/;

for (const { path: p, title, description } of Object.values(SEO_DEFAULTS)) {
  const url = `${site}${p === '/' ? '/' : p}`;
  const block = `<!--SEO_START-->
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(SITE_NAME)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:locale" content="en_IN" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <!--SEO_END-->`;
  const html = template.replace(seoBlock, block);
  if (p === '/') fs.writeFileSync(path.join(dist, 'index.html'), html);
  else {
    fs.mkdirSync(path.join(dist, p), { recursive: true });
    fs.writeFileSync(path.join(dist, p, 'index.html'), html);
  }
}

const today = new Date().toISOString().slice(0, 10);
const urls = Object.values(SEO_DEFAULTS).map((s) => `  <url>\n    <loc>${site}${s.path === '/' ? '/' : s.path}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n');
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${site}/sitemap.xml\n`);
console.log(`[postbuild] ${Object.keys(SEO_DEFAULTS).length} route pages, sitemap.xml and robots.txt written for ${site}`);
