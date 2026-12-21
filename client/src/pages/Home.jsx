import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, Check, Plus } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { usePublicSeo } from '../hooks/usePublicSeo';
import { serviceSchemas, faqSchema } from '../utils/schema';
import { siteOrigin } from '../hooks/useSeo';
import ImageSlot from '../components/ImageSlot';
import QuickBookingForm from '../components/QuickBookingForm';
import { BookButton, CallButton, WhatsAppButton } from '../components/ContactButtons';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import ServiceCard from '../components/ServiceCard';
import QuickServiceEditModal from '../components/QuickServiceEditModal';
import FleetSection from '../components/FleetSection';
import DestinationCard from '../components/DestinationCard';
import FaqList from '../components/FaqList';
import { EmptyState, Loading } from '../components/States';
import { telHref, mapsSearchLink } from '../utils/contact';
import ContactSection from '../components/ContactSection';

export default function Home() {
  const { settings, services, destinations, faqs, testimonials, loading, error, isAdmin, refreshSite } = useSite();
  const [editingService, setEditingService] = useState(null);
  const origin = siteOrigin(settings);
  usePublicSeo('home', [...serviceSchemas(services, settings, origin), faqSchema(faqs)]);
  const h = settings.home;
  const b = settings.business;

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-forest-800 pb-16 pt-28 sm:pt-36 lg:pb-24">
        <ImageSlot src={h.heroImage} alt={h.heroImageAlt || 'Himachal Pradesh mountain road'} variant="road" priority className="!absolute inset-0 -z-20" sizes="100vw" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-900/90 via-forest-900/65 to-forest-900/30" />
        <div className="animate-float-slow pointer-events-none absolute -left-20 top-24 -z-10 h-72 w-72 rounded-full bg-gold/20 blur-3xl" aria-hidden="true" />
        <div className="animate-float-slower pointer-events-none absolute -bottom-16 right-10 -z-10 h-80 w-80 rounded-full bg-forest-400/20 blur-3xl" aria-hidden="true" />
        <div className="container-x grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <span lang="hi" className="inline-block rounded-full border border-gold/40 bg-forest-900/50 px-4 py-1.5 font-deva text-base font-semibold text-gold-light backdrop-blur-sm">{b.hindiName}</span>
            <h1 className="mt-3 max-w-2xl text-4xl font-semibold leading-[1.1] !text-cream sm:text-5xl lg:text-6xl">{h.heroHeading}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-cream/90">{h.heroSubheading}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <BookButton />
              <CallButton className="btn btn-light" />
              <WhatsAppButton className="btn btn-light" />
            </div>
          </div>
          <QuickBookingForm />
        </div>
      </section>

      {/* INTRO */}
      <section className="section" aria-labelledby="intro-h">
        <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className="eyebrow">About us</p>
            <h2 id="intro-h" className="mt-2 text-3xl font-semibold sm:text-4xl">{h.introHeading}</h2>
            <p className="mt-5 text-lg leading-relaxed text-charcoal-soft">{h.introText}</p>
            <ul className="mt-6 space-y-3 text-charcoal-soft">
              <li className="flex items-start gap-3"><MapPin size={20} className="mt-0.5 shrink-0 text-gold-dark" aria-hidden="true" /> Based in {b.locality}, {b.district} district, {b.region}</li>
              <li className="flex items-start gap-3"><Phone size={20} className="mt-0.5 shrink-0 text-gold-dark" aria-hidden="true" /> <a className="font-semibold text-forest-700 underline-offset-4 hover:underline" href={telHref(settings.contact.phone)}>{settings.contact.phoneDisplay}</a></li>
            </ul>
            <Link to="/about" className="mt-7 inline-flex items-center gap-2 font-semibold text-forest-700 underline-offset-4 hover:underline">Read more about us <ArrowRight size={18} aria-hidden="true" /></Link>
          </Reveal>
          <Reveal delay={0.1} className="relative">
            <ImageSlot src={settings.about.image} alt={settings.about.imageAlt || 'Mountain valley road in Himachal Pradesh'} variant="valley" className="aspect-[4/3] rounded-3xl shadow-xl shadow-forest-900/15" />
            <div className="mt-4 flex items-center gap-4 rounded-2xl border border-sand-dark/60 bg-cream-50 p-3 shadow-md sm:absolute sm:-bottom-6 sm:-left-6 sm:mt-0 sm:max-w-xs">
              <ImageSlot src={settings.gallery?.[0]?.url || '/images/taxi-fleet.jpg'} alt="Devi Darshan Taxi fleet" className="h-16 w-20 shrink-0 rounded-xl" />
              <div>
                <p className="text-sm font-semibold text-forest-800">Clean &amp; Comfortable Fleet</p>
                <p className="text-xs text-charcoal-soft">Sedans &amp; SUVs for local and temple tours</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SERVICES */}
      <section className="section bg-cream" aria-labelledby="services-h">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Our taxi services" title="Ways we can help you travel" text="Tell us what you need. Availability and details are confirmed with you directly." as="h2" />
            {isAdmin && (
              <button type="button" onClick={() => setEditingService({})} className="btn btn-primary btn-sm mb-8">
                <Plus size={16} aria-hidden="true" /> Add Service
              </button>
            )}
          </div>
          {loading ? <Loading /> : services.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.slice(0, 6).map((s, i) => <Reveal key={s._id} delay={i * 0.04}><ServiceCard service={s} onEdit={isAdmin ? setEditingService : undefined} /></Reveal>)}
            </div>
          ) : <EmptyState title={error ? 'Services could not be loaded' : 'Services coming soon'} text="Please call us to discuss your journey." />}
          <div className="mt-8"><Link to="/services" className="inline-flex items-center gap-2 font-semibold text-forest-700 underline-offset-4 hover:underline">View all services <ArrowRight size={18} aria-hidden="true" /></Link></div>
        </div>
      </section>
      {editingService && (
        <QuickServiceEditModal
          service={editingService._id ? editingService : null}
          onClose={() => setEditingService(null)}
          onSaved={refreshSite}
        />
      )}

      {/* FLEET / CARS */}
      <FleetSection bg="bg-cream-50" />

      {/* DESTINATIONS */}
      <section className="section bg-cream" aria-labelledby="dest-h">
        <div className="container-x">
          <SectionHeading eyebrow="Popular destinations" title="Temples and places across Himachal Pradesh" text="Planning a darshan or a mountain trip? Ask us about travel to these destinations." />
          {destinations.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.slice(0, 6).map((d, i) => <Reveal key={d._id} delay={(i % 3) * 0.05}><DestinationCard destination={d} compact /></Reveal>)}
            </div>
          ) : !loading && <EmptyState title="Destinations coming soon" />}
          <div className="mt-8 flex flex-wrap gap-5">
            <Link to="/destinations" className="inline-flex items-center gap-2 font-semibold text-forest-700 underline-offset-4 hover:underline">All destinations <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link to="/cars" className="inline-flex items-center gap-2 font-semibold text-forest-700 underline-offset-4 hover:underline">View all cars <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      {h.whyChoose?.length > 0 && (
        <section className="relative isolate overflow-hidden bg-forest-800 py-16 text-cream sm:py-20 lg:py-24" aria-labelledby="why-h">
          <div className="animate-float-slower pointer-events-none absolute -right-24 top-10 -z-10 h-72 w-72 rounded-full bg-gold/15 blur-3xl" aria-hidden="true" />
          <div className="container-x">
            <SectionHeading eyebrow="Why choose us" title="Simple, personal and local" light />
            <div className="grid gap-6 sm:grid-cols-2">
              {h.whyChoose.map((w, i) => (
                <Reveal key={w.title} delay={i * 0.05} className="flex gap-4 rounded-2xl border border-cream/10 bg-forest-900/40 p-5 backdrop-blur-sm transition hover:border-gold/40">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold text-forest-900 shadow-md"><Check size={18} aria-hidden="true" /></span>
                  <div><h3 className="text-xl font-semibold !text-cream">{w.title}</h3><p className="mt-1.5 leading-relaxed text-cream/80">{w.text}</p></div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* HOW BOOKING WORKS */}
      {h.howItWorks?.length > 0 && (
        <section className="section" aria-labelledby="how-h">
          <div className="container-x">
            <SectionHeading eyebrow="How booking works" title="From request to journey" />
            <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {h.howItWorks.map((s, i) => (
                <li key={s.title} className="bubble-card p-6">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-gold/25 to-forest-100 font-display text-xl font-semibold text-forest-800">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-charcoal-soft">{s.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10"><BookButton className="btn btn-primary" label="Send a Booking Request" /></div>
          </div>
        </section>
      )}

      {/* VERIFIED TESTIMONIALS (shown only when admin adds real customer reviews) */}
      {testimonials?.length > 0 && (
        <section className="section bg-cream-50" aria-labelledby="test-h">
          <div className="container-x">
            <SectionHeading eyebrow="Customer stories" title="Words from our passengers" />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t, i) => (
                <Reveal key={t._id} delay={i * 0.05}>
                  <blockquote className="bubble-card flex h-full flex-col p-6">
                    {t.rating >= 1 && (
                      <p className="mb-2 text-sm text-gold-dark" aria-label={`${t.rating} out of 5 stars`}>
                        {'★'.repeat(Math.min(5, Math.round(t.rating)))}
                      </p>
                    )}
                    <p className="flex-1 leading-relaxed text-charcoal-soft">&ldquo;{t.quote}&rdquo;</p>
                    <footer className="mt-5 flex items-center gap-3 border-t border-sand pt-4">
                      {t.image?.url && <img src={t.image.url} alt={t.image.alt || t.name} className="h-11 w-11 rounded-full object-cover" />}
                      <div>
                        <p className="font-semibold text-forest-900">{t.name}</p>
                        {(t.route || t.location) && <p className="text-xs text-charcoal-soft">{[t.route, t.location].filter(Boolean).join(' · ')}</p>}
                      </div>
                    </footer>
                  </blockquote>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="section bg-cream" aria-labelledby="faq-h">
          <div className="container-x grid gap-10 lg:grid-cols-[1fr_2fr]">
            <SectionHeading eyebrow="FAQ" title="Frequently asked questions" text="Can't find your answer? Call or message us and we'll help." />
            <FaqList faqs={faqs} />
          </div>
        </section>
      )}

      <ContactSection />
    </>
  );
}
