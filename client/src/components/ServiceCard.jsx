import { getServiceIcon } from '../utils/icons';
import { Link } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import ImageSlot from './ImageSlot';

export default function ServiceCard({ service, onEdit }) {
  const Icon = getServiceIcon(service.icon);
  return (
    <article className="bubble-card group flex h-full flex-col overflow-hidden">
      <div className="relative">
        <ImageSlot
          src={service.image?.url}
          alt={service.image?.alt || service.title}
          variant="road"
          className="aspect-[16/10]"
          imgClassName="transition duration-500 group-hover:scale-105"
          sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-forest-900/55 to-transparent" aria-hidden="true" />
        <span className="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-cream-50/95 text-forest-700 shadow-md backdrop-blur-sm transition duration-300 group-hover:scale-110 group-hover:rotate-3">
          <Icon size={20} aria-hidden="true" />
        </span>
        {service.tripType && (
          <span className="absolute left-3 top-3 rounded-full bg-forest-900/80 px-3 py-1 text-xs font-semibold text-cream backdrop-blur-sm">
            {service.tripType}
          </span>
        )}
        {onEdit && (
          <button
            type="button"
            onClick={() => onEdit(service)}
            className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-forest-900 shadow-md transition hover:bg-gold-light"
          >
            <Pencil size={12} aria-hidden="true" /> Edit
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-semibold text-forest-900">{service.title}</h3>
        <p className="mt-2 flex-1 leading-relaxed text-charcoal-soft">{service.shortDescription}</p>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-sand pt-4 text-sm">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${service.availabilityConfirmed ? 'bg-forest-50 text-forest-700' : 'bg-cream text-charcoal-soft'}`}>
            {service.availabilityConfirmed ? 'Available' : 'Enquire for availability'}
          </span>
          <Link to={`/book-taxi?trip=${encodeURIComponent(service.tripType || '')}&service=${encodeURIComponent(service.title)}`} className="font-semibold text-forest-700 underline-offset-4 hover:underline">
            Request this &rarr;
          </Link>
        </div>
      </div>
    </article>
  );
}
