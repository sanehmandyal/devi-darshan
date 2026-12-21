import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, Check } from 'lucide-react';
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
import DestinationCard from '../components/DestinationCard';
import FaqList from '../components/FaqList';
import { EmptyState, Loading } from '../components/States';
import { telHref, mapsSearchLink } from '../utils/contact';
import ContactSection from '../components/ContactSection';

export default function Home() {
  const { settings, services, destinations, faqs, loading, error } = useSite();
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
        <div className="container-x grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <p lang="hi" className="font-deva text-lg font-semibold text-gold-light">{b.hindiName}</p>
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
          <Reveal delay={0.1}>
            <ImageSlot src={settings.about.image} alt={settings.about.imageAlt || 'Mountain valley road in Himachal Pradesh'} variant="valley" className="aspect-[4/3] rounded-md shadow-lg shadow-forest-900/10" />
          </Reveal>
        </div>
      </section>

      {/* SERVICES */}
      <section className="section bg-cream" aria-labelledby="services-h">
        <div className="container-x">
          <SectionHeading eyebrow="Our taxi services" title="Ways we can help you travel" text="Tell us what you need. Availability and details are confirmed with you directly." as="h2" />
          {loading ? <Loading /> : services.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {services.slice(0, 6).map((s, i) => <Reveal key={s._id} delay={i * 0.04}><ServiceCard service={s} /></Reveal>)}
            </div>
          ) : <EmptyState title={error ? 'Services could not be loaded' : 'Services coming soon'} text="Please call us to discuss your journey." />}
          <div className="mt-8"><Link to="/services" className="inline-flex items-center gap-2 font-semibold text-forest-700 underline-offset-4 hover:underline">View all services <ArrowRight size={18} aria-hidden="true" /></Link></div>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section className="section" aria-labelledby="dest-h">
        <div className="container-x">
          <SectionHeading eyebrow="Popular destinations" title="Temples and places across Himachal Pradesh" text="Planning a darshan or a mountain trip? Ask us about travel to these destinations." />
          {destinations.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {destinations.slice(0, 3).map((d, i) => <Reveal key={d._id} delay={i * 0.05}><DestinationCard destination={d} compact /></Reveal>)}
            </div>
          ) : !loading && <EmptyState title="Destinations coming soon" />}
          <div className="mt-8 flex flex-wrap gap-5">
            <Link to="/pilgrimage-tours" className="inline-flex items-center gap-2 font-semibold text-forest-700 underline-offset-4 hover:underline">Pilgrimage tours <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link to="/destinations" className="inline-flex items-center gap-2 font-semibold text-forest-700 underline-offset-4 hover:underline">All destinations <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      {h.whyChoose?.length > 0 && (
        <section className="section bg-forest-800 text-cream" aria-labelledby="why-h">
          <div className="container-x">
            <SectionHeading eyebrow="Why choose us" title="Simple, personal and local" light />
            <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {h.whyChoose.map((w, i) => (
                <Reveal key={w.title} delay={i * 0.05} className="flex gap-4">
                  <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-forest-900"><Check size={18} aria-hidden="true" /></span>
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
            <ol className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {h.howItWorks.map((s, i) => (
                <li key={s.title} className="relative border-t-2 border-gold pt-5">
                  <span className="font-display text-4xl font-semibold text-gold-dark/70">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-2 text-xl font-semibold">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-charcoal-soft">{s.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10"><BookButton className="btn btn-primary" label="Send a Booking Request" /></div>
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
