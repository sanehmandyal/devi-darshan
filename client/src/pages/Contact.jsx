import { MapPin, Phone, Clock, Mail } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePublicSeo } from '../hooks/usePublicSeo';
import PageHero from '../components/PageHero';
import EnquiryForm from '../components/EnquiryForm';
import { CallButton, WhatsAppButton } from '../components/ContactButtons';
import { mapsSearchLink, telHref } from '../utils/contact';

export default function Contact() {
  const { settings } = useSite();
  usePublicSeo('contact');
  const { business: b, contact: c } = settings;
  const mapQuery = b.latitude != null && b.longitude != null ? `${b.latitude},${b.longitude}` : `${b.plusCode} ${b.locality} ${b.region}`;
  return (
    <>
      <PageHero title="Contact us" text="Call, message or send an enquiry. We will get back to you." crumbs={[{ name: 'Contact', path: '/contact' }]} />
      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold">{b.name}</h2>
            <p lang="hi" className="mt-1 font-deva text-lg font-semibold text-gold-dark">{b.hindiName}</p>
            <ul className="mt-6 space-y-4">
              <li className="flex gap-3"><Phone size={20} className="mt-1 shrink-0 text-gold-dark" aria-hidden="true" /><div><p className="text-sm font-semibold text-forest-800">Phone</p><a href={telHref(c.phone)} className="text-lg font-semibold hover:underline">{c.phoneDisplay}</a></div></li>
              <li className="flex gap-3"><MapPin size={20} className="mt-1 shrink-0 text-gold-dark" aria-hidden="true" /><div><p className="text-sm font-semibold text-forest-800">Address</p><address className="not-italic">{b.address}</address></div></li>
              {b.businessHours && <li className="flex gap-3"><Clock size={20} className="mt-1 shrink-0 text-gold-dark" aria-hidden="true" /><div><p className="text-sm font-semibold text-forest-800">Hours</p>{b.businessHours}</div></li>}
              {b.email && <li className="flex gap-3"><Mail size={20} className="mt-1 shrink-0 text-gold-dark" aria-hidden="true" /><div><p className="text-sm font-semibold text-forest-800">Email</p><a href={`mailto:${b.email}`} className="hover:underline">{b.email}</a></div></li>}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <CallButton className="btn btn-primary" label="Click to Call" />
              <WhatsAppButton label="WhatsApp" />
              <a href={b.googleMapsUrl || mapsSearchLink(mapQuery)} target="_blank" rel="noopener noreferrer" className="btn btn-outline">Get directions</a>
            </div>
            <div className="mt-8 overflow-hidden rounded-md border border-sand-dark/70">
              <iframe title="Devi Darshan Taxi Service location on Google Maps" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-72 w-full" src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`} />
            </div>
          </div>
          <div className="h-fit rounded-md border border-sand-dark/70 bg-white p-6 sm:p-8">
            <h2 className="text-2xl font-semibold">Send an enquiry</h2>
            <p className="mb-5 mt-1 text-charcoal-soft">For a taxi booking, please use the <a className="font-semibold underline" href="/book-taxi">booking form</a>.</p>
            <EnquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
