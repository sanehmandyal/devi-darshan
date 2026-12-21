# Devi Darshan Taxi Service (देवी दर्शन टैक्सी सर्विस)

MERN website for a taxi service in Amb, Una, Himachal Pradesh: public site, booking requests, enquiries and a secure admin dashboard.

- `client/` React + Vite + Tailwind CSS 4 + Framer Motion + React Router + React Hook Form + Axios
- `server/` Node + Express 5 + Mongoose, JWT (httpOnly cookie), bcrypt, Cloudinary, Nodemailer

## Run locally
Requires Node 18+ and a MongoDB (local, or a free MongoDB Atlas cluster).

```bash
npm run install:all
cp server/.env.example server/.env        # fill MONGODB_URI and JWT_SECRET
cp client/.env.example client/.env
npm run seed                               # starter content (safe to re-run, never overwrites)
cd server && ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='ChangeMe12345' ADMIN_NAME=Owner npm run create-admin
npm run dev:server    # http://localhost:5000
npm run dev:client    # http://localhost:5173  (proxies /api to :5000)
```
Admin: `http://localhost:5173/admin/login`. There is no public registration; admins are created only with `create-admin`.

Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

## Things only the owner can supply (nothing is invented)
| Item | Where | Notes |
|---|---|---|
| Licensed photographs | Admin > Website Content / Destinations / Services | Until uploaded, an original vector illustration is shown. No stock or AI photos are bundled. Fill in the photo credit/licence field. |
| WhatsApp confirmation | Admin > Settings | The number is the one you gave. Confirm it is active on WhatsApp; untick "Show WhatsApp buttons" if not. |
| Business hours, email, coordinates | Admin > Settings | Hidden / omitted from structured data until entered. |
| Service availability | Admin > Services | Every service starts as "Enquire for availability"; tick "Availability confirmed" per service. Only confirmed services are emitted as Schema.org `Service`. |
| Temple descriptions | Admin > Destinations | Seeded text is brief and general. Please review before launch. |
| Social links | Admin > Settings | Hidden until entered. |

## Deploy
**Database:** MongoDB Atlas free cluster. Create a DB user, allow network access (Render's IPs or 0.0.0.0/0), copy the connection string.

**Backend (Render):** New Web Service from this repo (a `render.yaml` blueprint is included). Set `MONGODB_URI`, `CLIENT_URL` (your site origin, e.g. `https://www.yourdomain.com`), optional SMTP and Cloudinary vars. After first deploy run `npm run seed` and `npm run create-admin` from the Render shell (with `ADMIN_EMAIL` / `ADMIN_PASSWORD` set).

**Frontend (Vercel):** Import repo, root directory `client`. Environment: `VITE_SITE_URL=https://www.yourdomain.com`. Edit `client/vercel.json` and replace `YOUR-BACKEND.onrender.com`. The rewrite makes `/api` same-origin, which keeps the admin cookie first-party (works in Safari). Leave `VITE_API_URL` empty.
(If you must call the API cross-site instead, set `VITE_API_URL=https://api.../api`, server `COOKIE_SAMESITE=none`, and expect third-party cookie limits in some browsers.)

**Email:** set `SMTP_*` and `BUSINESS_NOTIFICATION_EMAIL` (Gmail needs an app password). If unset, bookings are still saved; no email is sent.

**After launch:** set Website address in Admin > Website Content > SEO; submit `/sitemap.xml` in Google Search Console; claim the Google Business Profile (the biggest local-search lever); enter lat/long in Settings.

## Security summary
bcrypt (cost 12); JWT in httpOnly, Secure, SameSite cookie, 8h expiry, invalidated on password change; account lockout after 5 failed logins; login/form/upload rate limits; Helmet; CORS allow-list; request sanitising (Mongo operator keys removed, HTML stripped); express-validator on every write; `X-Requested-With` check on admin mutations (CSRF); CSV export guards against formula injection; no secrets in client code; `.env` git-ignored.

## SEO notes
Per-route title/description/canonical/Open Graph are written into static HTML at build (`client/scripts/postbuild.js`) and updated at runtime from admin SEO fields. JSON-LD: TaxiService, Organization, WebSite, BreadcrumbList, Service (confirmed services only), FAQPage. No ratings, reviews or fake data. Rankings are not guaranteed.

## Tests
`npm test` runs API checks that need no database (validation, auth guards, CSRF, injection, CORS, CSV). Full booking-to-admin flows need a MongoDB; run a manual pass after connecting Atlas.
