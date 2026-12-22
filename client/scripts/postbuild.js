// Runs after `vite build`:
//  1. writes sitemap.xml, robots.txt, llms.txt, llm.txt, and llms-full.txt using VITE_SITE_URL
//  2. writes one static HTML file per public route with route-specific <title>/meta/canonical/OG,
//     so crawlers that do not run JavaScript (social previews, some bots) still get correct metadata.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const { SEO_DEFAULTS, SITE_NAME } = await import(pathToFileURL(path.join(root, 'src/data/seoDefaults.js')).href);
const { FLEET } = await import(pathToFileURL(path.join(root, 'src/data/fleet.js')).href);

let site = (process.env.VITE_SITE_URL || '').replace(/\/$/, '');
if (!site) {
  try {
    const envFile = fs.readFileSync(path.join(root, '.env.production'), 'utf8');
    site = (envFile.match(/^VITE_SITE_URL=(.*)$/m)?.[1] || '').trim().replace(/\/$/, '');
  } catch { /* none */ }
}
if (!site) {
  site = 'https://www.ambandauratourtravel.in';
  console.warn('\n[postbuild] VITE_SITE_URL is not set. Using https://www.ambandauratourtravel.in for canonical URLs, sitemap, robots.txt, and llms.txt.\n');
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
const allPaths = [
  ...Object.values(SEO_DEFAULTS).map((s) => s.path),
  ...FLEET.map((c) => `/cars/${c.id}`),
];
const urls = allPaths
  .map((p) => `  <url>\n    <loc>${site}${p === '/' ? '/' : p}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
  .join('\n');

fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
);

fs.writeFileSync(
  path.join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Google-Extended\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`
);

const llmsSummary = `# ${SITE_NAME} (देवी दर्शन टैक्सी सर्विस)

> Local, outstation, and temple tour taxi service based in Amb, Una district, Himachal Pradesh, India.

- **Phone / WhatsApp:** +91 94184 05986 (https://wa.me/919418405986)
- **Address:** M4G5+RG4, Amb, Una district, Himachal Pradesh 177203, India
- **Website:** ${site}/
- **Booking Policy:** Online bookings are travel requests; bookings are confirmed only after our team contacts the customer directly to confirm vehicle availability and fare details.

## Key Pages
- [Home](${site}/): Overview, quick booking request, services, fleet, and destinations.
- [Services](${site}/services): Local taxi, Amb to Una, one-way, round-trip, outstation, family/group travel, airport/railway transfers, and temple tours.
- [Cars & Fleet](${site}/cars): Sedans, 7-seater MPVs/SUVs, and 12–17 seater Tempo Travellers.
- [Destinations](${site}/destinations): Chintpurni, Jwala Ji, Baglamukhi, Naina Devi, Baba Balak Nath, Dharamshala, Shimla, Manali, Dalhousie & Khajjiar.
- [Book a Taxi](${site}/book-taxi): Online taxi booking request form with WhatsApp integration.
- [About](${site}/about): About Devi Darshan Taxi Service in Amb, Himachal Pradesh.
- [Contact](${site}/contact): Phone, WhatsApp, enquiry form, and Google Maps location.
- [Privacy Policy](${site}/privacy-policy): How customer booking request information is handled.
- [Terms & Conditions](${site}/terms-and-conditions): Booking request and travel terms.

## Fleet
${FLEET.map((c) => `- [${c.name} (${c.category})](${site}/cars/${c.id}): ${c.seats}, ${c.luggage}, ${c.ac}. ${c.idealFor}.`).join('\n')}
`;

const llmsFull = `${llmsSummary}
## Destinations Covered
- **Pilgrimage (Shakti Peeths & Shrines):** Chintpurni Temple (Una), Jwala Ji Temple (Jawalamukhi, Kangra), Baglamukhi Temple (Bankhandi, Kangra), Naina Devi Temple (Bilaspur), Baba Balak Nath Temple (Deot Sidh, Hamirpur).
- **Hill Stations & Sightseeing:** Dharamshala & McLeod Ganj, Shimla & Kufri, Manali & Solang Valley, Dalhousie & Khajjiar.
- **Local & Nearby:** Amb, Gagret, Una town, Kangra Valley & Palampur.

## Frequently Asked Questions
- **Is my booking confirmed when I submit the form?** No. The form sends a booking request. It is confirmed only after our team contacts you and agrees the details with you.
- **How will I know if my request is accepted?** We contact you on the mobile number you provide, or you can call/WhatsApp +91 94184 05986.
- **Where is Devi Darshan Taxi Service located?** M4G5+RG4, Amb, Una district, Himachal Pradesh 177203, India.
`;

fs.writeFileSync(path.join(dist, 'llms.txt'), llmsSummary);
fs.writeFileSync(path.join(dist, 'llm.txt'), llmsSummary);
fs.writeFileSync(path.join(dist, 'llms-full.txt'), llmsFull);

console.log(`[postbuild] ${Object.keys(SEO_DEFAULTS).length} route pages, sitemap.xml, robots.txt, llms.txt, llm.txt, and llms-full.txt written for ${site}`);
