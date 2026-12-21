import { MapPin, MessageSquareText, CalendarCheck, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import ImageSlot from './ImageSlot';
import { mapsSearchLink } from '../utils/contact';

export default function DestinationCard({ destination: d, onEnquire, compact = false }) {
  const bookTo = `/book-taxi?trip=${encodeURIComponent(d.category === 'Pilgrimage' ? 'Temple Tour' : 'Outstation')}&destination=${encodeURIComponent(d.slug)}`;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-md border border-sand-dark/70 bg-white transition duration-200 hover:shadow-lg hover:shadow-forest-900/10">
      <ImageSlot src={d.image?.url} alt={d.image?.alt || d.name} variant="temple" className="aspect-[4/3]" imgClassName="transition duration-500 group-hover:scale-105" sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" />
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow !text-xs">{d.category}</p>
        <h3 className="mt-1 text-xl font-semibold">{d.name}</h3>
        {d.location && (
          <p className="mt-1.5 flex items-start gap-1.5 text-sm text-charcoal-soft"><MapPin size={16} className="mt-0.5 shrink-0" aria-hidden="true" />{d.location}</p>
        )}
        <p className="mt-3 flex-1 leading-relaxed text-charcoal-soft">{d.shortDescription}</p>
        {d.image?.credit && <p className="mt-2 text-xs text-charcoal-soft/80">Photo: {d.image.credit}</p>}
        {!compact && (
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={() => onEnquire?.(d)} className="btn btn-outline btn-sm"><MessageSquareText size={16} aria-hidden="true" /> Enquire</button>
            <Link to={bookTo} className="btn btn-primary btn-sm"><CalendarCheck size={16} aria-hidden="true" /> Book a Taxi</Link>
            <a href={mapsSearchLink(d.mapQuery || `${d.name}, ${d.location}`)} target="_blank" rel="noopener noreferrer" className="btn btn-sm text-forest-700 underline-offset-4 hover:underline"><ExternalLink size={15} aria-hidden="true" /> Map</a>
          </div>
        )}
      </div>
    </article>
  );
}
