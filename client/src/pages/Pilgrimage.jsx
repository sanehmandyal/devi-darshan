import { useState, useCallback } from 'react';
import { useSite } from '../context/SiteContext';
import { usePublicSeo } from '../hooks/usePublicSeo';
import PageHero from '../components/PageHero';
import DestinationCard from '../components/DestinationCard';
import Modal from '../components/Modal';
import EnquiryForm from '../components/EnquiryForm';
import { EmptyState, Loading } from '../components/States';
import { Alert } from '../components/States';
import { CallButton, WhatsAppButton } from '../components/ContactButtons';
import Reveal from '../components/Reveal';

export default function Pilgrimage() {
  const { destinations, loading } = useSite();
  usePublicSeo('pilgrimage');
  const [selected, setSelected] = useState(null);
  const close = useCallback(() => setSelected(null), []);
  const list = destinations.filter((d) => d.category === 'Pilgrimage');
  return (
    <>
      <PageHero title="Temple and pilgrimage tours from Amb" text="Planning a darshan in Himachal Pradesh? Tell us which temples you wish to visit and we will discuss the travel arrangements with you." crumbs={[{ name: 'Pilgrimage Tours', path: '/pilgrimage-tours' }]} variant="temple" />
      <section className="section">
        <div className="container-x">
          <div className="mb-10 max-w-3xl"><Alert type="info">Fixed tour packages, fares and vehicle availability are not listed here. They are discussed and confirmed with you when you enquire. Please also check temple timings and entry rules locally before you travel.</Alert></div>
          {loading ? <Loading /> : list.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((d, i) => <Reveal key={d._id} delay={(i % 3) * 0.05}><DestinationCard destination={d} onEnquire={setSelected} /></Reveal>)}
            </div>
          ) : <EmptyState title="Pilgrimage destinations coming soon" text="Call or message us and we will help plan your darshan travel."><div className="flex justify-center gap-3"><CallButton className="btn btn-primary" /><WhatsAppButton /></div></EmptyState>}
        </div>
      </section>
      <Modal open={!!selected} onClose={close} title={selected ? `Enquire about ${selected.name}` : ''}>
        {selected && <EnquiryForm destination={selected} />}
      </Modal>
    </>
  );
}
