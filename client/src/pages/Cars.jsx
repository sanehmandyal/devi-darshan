import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { usePublicSeo } from '../hooks/usePublicSeo';
import PageHero from '../components/PageHero';
import FleetSection from '../components/FleetSection';
import ContactSection from '../components/ContactSection';
import { BookButton, CallButton } from '../components/ContactButtons';

export default function Cars() {
  const { settings } = useSite();
  usePublicSeo('cars');

  return (
    <>
      <PageHero
        title="Our Cars & Taxi Fleet"
        text={`Well-maintained sedans, 7-seater SUVs and Tempo Travellers from ${settings.business.locality}, ${settings.business.region}.`}
        crumbs={[{ name: 'Cars', path: '/cars' }]}
        variant="road"
      />
      <FleetSection bg="bg-cream-50" />
      <section className="section bg-cream">
        <div className="container-x flex flex-col items-start justify-between gap-6 rounded-2xl border border-sand-dark/60 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-2xl font-semibold text-forest-900">Not sure which car fits your trip?</h2>
            <p className="mt-1 text-charcoal-soft">Share your passenger count and route — we will recommend the right vehicle and discuss fares directly.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <BookButton className="btn btn-primary" label="Book a Car" />
            <CallButton />
            <Link to="/destinations" className="btn btn-outline">Browse Destinations</Link>
          </div>
        </div>
      </section>
      <ContactSection />
    </>
  );
}
