import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import SocialIcon from './SocialIcon';
import { useSite } from '../context/SiteContext';
import Logo from './Logo';
import { telHref, waLink, mapsSearchLink } from '../utils/contact';
import { NAV } from './Header';

export default function Footer() {
  const { settings } = useSite();
  const { business: b, contact: c, social: s } = settings;
  const socials = [
    ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['x', 'X'],
  ].filter(([k]) => s[k]);
  return (
    <footer className="bg-forest-900 pb-24 pt-14 text-cream/85 md:pb-10">
      <div className="container-x grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Logo business={b} light />
          <p className="mt-4 text-sm leading-relaxed">{settings.footer?.tagline || `A taxi and travel service based in ${b.locality}, ${b.district} district, ${b.region}.`}</p>
          {socials.length > 0 && (
            <div className="mt-4 flex gap-2">
              {socials.map(([k, label]) => (
                <a key={k} href={s[k]} target="_blank" rel="noopener noreferrer" aria-label={label} className="rounded-md border border-cream/25 p-2.5 hover:bg-cream hover:text-forest-800"><SocialIcon name={k} /></a>
              ))}
            </div>
          )}
        </div>
        <nav aria-label="Footer">
          <h2 className="font-sans text-sm font-semibold uppercase tracking-widest !text-gold-light">Explore</h2>
          <ul className="mt-4 space-y-2.5">
            {NAV.map((n) => <li key={n.to}><Link to={n.to} className="hover:text-cream hover:underline">{n.label}</Link></li>)}
            <li><Link to="/book-taxi" className="hover:text-cream hover:underline">Book a Taxi</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-widest !text-gold-light">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2.5"><Phone size={17} className="mt-0.5 shrink-0" aria-hidden="true" /><a href={telHref(c.phone)} className="hover:underline">{c.phoneDisplay}</a></li>
            {c.whatsappEnabled && <li className="flex gap-2.5"><Phone size={17} className="mt-0.5 shrink-0 opacity-0" aria-hidden="true" /><a href={waLink(settings)} target="_blank" rel="noopener noreferrer" className="hover:underline">Message on WhatsApp</a></li>}
            {b.email && <li className="flex gap-2.5"><Mail size={17} className="mt-0.5 shrink-0" aria-hidden="true" /><a href={`mailto:${b.email}`} className="hover:underline">{b.email}</a></li>}
            <li className="flex gap-2.5"><MapPin size={17} className="mt-0.5 shrink-0" aria-hidden="true" /><a href={b.googleMapsUrl || mapsSearchLink(`${b.plusCode} ${b.locality} ${b.region}`)} target="_blank" rel="noopener noreferrer" className="hover:underline">{b.address}</a></li>
            {b.businessHours && <li className="flex gap-2.5"><Clock size={17} className="mt-0.5 shrink-0" aria-hidden="true" />{b.businessHours}</li>}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold uppercase tracking-widest !text-gold-light">Good to know</h2>
          <p className="mt-4 text-sm leading-relaxed">{settings.footer?.disclaimer || 'Online bookings are requests. A booking is confirmed only after our team contacts you. Fares and vehicle availability are discussed at that time.'}</p>
        </div>
      </div>
      <div className="container-x mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-cream/15 pt-6 text-sm text-cream/60">
        <p>&copy; {new Date().getFullYear()} {b.name}. All rights reserved.</p>
        <div className="flex flex-wrap items-center gap-5">
          <Link to="/privacy-policy" className="text-cream/70 underline-offset-4 transition hover:text-gold-light hover:underline">Privacy Policy</Link>
          <Link to="/terms-and-conditions" className="text-cream/70 underline-offset-4 transition hover:text-gold-light hover:underline">Terms &amp; Conditions</Link>
          <Link to="/admin/login" className="text-cream/70 underline-offset-4 transition hover:text-gold-light hover:underline">Admin Portal</Link>
        </div>
      </div>
    </footer>
  );
}
