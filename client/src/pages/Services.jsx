import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus } from 'lucide-react';
import { getServiceIcon } from '../utils/icons';
import { useSite } from '../context/SiteContext';
import { usePublicSeo } from '../hooks/usePublicSeo';
import { serviceSchemas } from '../utils/schema';
import { siteOrigin } from '../hooks/useSeo';
import PageHero from '../components/PageHero';
import ImageSlot from '../components/ImageSlot';
import FleetSection from '../components/FleetSection';
import Reveal from '../components/Reveal';
import QuickServiceEditModal from '../components/QuickServiceEditModal';
import { EmptyState, ErrorState, Loading } from '../components/States';
import { CallButton } from '../components/ContactButtons';

export default function Services() {
  const { settings, services, loading, error, isAdmin, refreshSite } = useSite();
  const [editingService, setEditingService] = useState(null);
  usePublicSeo('services', serviceSchemas(services, settings, siteOrigin(settings)));
  return (
    <>
      <PageHero title="Taxi services in Amb and Himachal Pradesh" text="Choose the kind of journey you need. Availability, vehicles and fares are confirmed with you when we get in touch." crumbs={[{ name: 'Services', path: '/services' }]} variant="road" />
      <div className="container-x">
        {isAdmin && (
          <div className="flex justify-end pt-8">
            <button type="button" onClick={() => setEditingService({})} className="btn btn-primary btn-sm">
              <Plus size={16} aria-hidden="true" /> Add Service
            </button>
          </div>
        )}
        {loading ? <Loading /> : error && !services.length ? <ErrorState message="Services could not be loaded right now. Please call us to discuss your journey." /> : !services.length ? <EmptyState title="Services coming soon" text="Please call us to discuss your journey."><CallButton className="btn btn-primary" /></EmptyState> : (
          <div className="divide-y divide-sand-dark/60">
            {services.map((s, i) => {
              const Icon = getServiceIcon(s.icon);
              const to = `/book-taxi?trip=${encodeURIComponent(s.tripType || '')}&service=${encodeURIComponent(s.title)}`;
              return (
                <section key={s._id} id={s.slug} aria-labelledby={`${s.slug}-h`} className="scroll-mt-24 py-12 sm:py-16">
                  <div className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-14 ${i % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
                    <Reveal>
                      <ImageSlot src={s.image?.url} alt={s.image?.alt || s.title} variant={i % 3 === 0 ? 'road' : i % 3 === 1 ? 'valley' : 'temple'} className="aspect-[16/10] rounded-md shadow-md shadow-forest-900/10" />
                    </Reveal>
                    <Reveal delay={0.08}>
                      <span className="flex h-11 w-11 items-center justify-center rounded-md bg-forest-50 text-forest-700"><Icon size={22} aria-hidden="true" /></span>
                      <h2 id={`${s.slug}-h`} className="mt-4 text-3xl font-semibold">{s.title}</h2>
                      <p className="mt-3 text-lg leading-relaxed text-charcoal-soft">{s.description || s.shortDescription}</p>
                      <p className={`mt-4 text-sm font-semibold ${s.availabilityConfirmed ? 'text-forest-600' : 'text-charcoal-soft'}`}>
                        {s.availabilityConfirmed ? 'Available. Contact us to plan your trip.' : 'Please enquire to confirm availability for your dates and route.'}
                      </p>
                      <div className="mt-6 flex flex-wrap gap-3">
                        <Link to={to} className="btn btn-primary">Request this service</Link>
                        <CallButton />
                        {isAdmin && (
                          <button type="button" onClick={() => setEditingService(s)} className="btn btn-gold">
                            <Pencil size={16} aria-hidden="true" /> Edit Service &amp; Image
                          </button>
                        )}
                      </div>
                    </Reveal>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
      <FleetSection bg="bg-cream" />
      {editingService && (
        <QuickServiceEditModal
          service={editingService._id ? editingService : null}
          onClose={() => setEditingService(null)}
          onSaved={refreshSite}
        />
      )}
    </>
  );
}
