import { MapPin, Phone, Clock, Mail } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { CallButton, WhatsAppButton } from './ContactButtons';
import { mapsSearchLink, telHref } from '../utils/contact';
import SectionHeading from './SectionHeading';
import { Link } from 'react-router-dom';

export default function ContactSection() {
  const { settings } = useSite();
  const { business: b, contact: c } = settings;
  return (
    <section className="section" aria-labelledby="contact-h">
      <div className="container-x grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Contact" title="Talk to us about your journey" text="Call, message on WhatsApp or send a booking request. We will get back to you to discuss the details." />
          <ul className="space-y-4">
            <li className="flex gap-3"><Phone className="mt-1 shrink-0 text-gold-dark" size={20} aria-hidden="true" /><a href={telHref(c.phone)} className="text-lg font-semibold text-forest-800 hover:underline">{c.phoneDisplay}</a></li>
            <li className="flex gap-3"><MapPin className="mt-1 shrink-0 text-gold-dark" size={20} aria-hidden="true" /><span>{b.address}</span></li>
            {b.businessHours && <li className="flex gap-3"><Clock className="mt-1 shrink-0 text-gold-dark" size={20} aria-hidden="true" /><span>{b.businessHours}</span></li>}
            {b.email && <li className="flex gap-3"><Mail className="mt-1 shrink-0 text-gold-dark" size={20} aria-hidden="true" /><a href={`mailto:${b.email}`} className="hover:underline">{b.email}</a></li>}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <CallButton className="btn btn-primary" />
            <WhatsAppButton />
            <a href={b.googleMapsUrl || mapsSearchLink(`${b.plusCode} ${b.locality} ${b.region}`)} target="_blank" rel="noopener noreferrer" className="btn btn-outline">Open in Google Maps</a>
          </div>
          <p className="mt-5 text-sm text-charcoal-soft">Prefer to write? Use the <Link className="font-semibold underline" to="/contact">contact form</Link>.</p>
        </div>
        <div className="overflow-hidden rounded-md border border-sand-dark/70">
          <iframe title="Devi Darshan Taxi Service location on Google Maps" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-80 w-full lg:h-full lg:min-h-[22rem]"
            src={`https://www.google.com/maps?q=${encodeURIComponent(`${b.plusCode} ${b.locality} ${b.region}`)}&output=embed`} />
        </div>
      </div>
    </section>
  );
}
