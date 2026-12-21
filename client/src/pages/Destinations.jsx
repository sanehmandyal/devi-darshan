import { useState, useCallback, useMemo } from 'react';
import { useSite } from '../context/SiteContext';
import { usePublicSeo } from '../hooks/usePublicSeo';
import PageHero from '../components/PageHero';
import DestinationCard from '../components/DestinationCard';
import Modal from '../components/Modal';
import EnquiryForm from '../components/EnquiryForm';
import { EmptyState, Loading } from '../components/States';
import ImageSlot from '../components/ImageSlot';
import Reveal from '../components/Reveal';

export default function Destinations() {
  const { destinations, settings, loading } = useSite();
  usePublicSeo('destinations');
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const close = useCallback(() => setSelected(null), []);
  const categories = useMemo(() => ['All', ...new Set(destinations.map((d) => d.category))], [destinations]);
  const list = filter === 'All' ? destinations : destinations.filter((d) => d.category === filter);
  const gallery = settings.gallery || [];
  return (
    <>
      <PageHero title="Destinations in Himachal Pradesh" text="Temples and places near Amb and Una that you can visit with us. Ask about travel to any of them." crumbs={[{ name: 'Destinations', path: '/destinations' }]} variant="valley" />
      <section className="section">
        <div className="container-x">
          {categories.length > 2 && (
            <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter destinations">
              {categories.map((c) => (
                <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className={`min-h-10 rounded-md border px-4 text-sm font-semibold transition ${filter === c ? 'border-forest-700 bg-forest-700 text-cream' : 'border-sand-dark text-forest-800 hover:bg-sand'}`}>{c}</button>
              ))}
            </div>
          )}
          {loading ? <Loading /> : list.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((d, i) => <Reveal key={d._id} delay={(i % 3) * 0.05}><DestinationCard destination={d} onEnquire={setSelected} /></Reveal>)}
            </div>
          ) : <EmptyState title="No destinations to show" text="Please check back soon or call us to plan your trip." />}
        </div>
      </section>
      {gallery.length > 0 && (
        <section className="section bg-cream" aria-labelledby="gal-h">
          <div className="container-x">
            <h2 id="gal-h" className="mb-8 text-3xl font-semibold">Gallery</h2>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {gallery.map((g, i) => (
                <li key={g.url + i}>
                  <ImageSlot src={g.url} alt={g.alt || 'Himachal Pradesh'} className="aspect-square rounded-md" sizes="(min-width:1024px) 25vw, 50vw" />
                  {g.credit && <p className="mt-1 text-xs text-charcoal-soft">Photo: {g.credit}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <Modal open={!!selected} onClose={close} title={selected ? `Enquire about ${selected.name}` : ''}>
        {selected && <EnquiryForm destination={selected} />}
      </Modal>
    </>
  );
}
