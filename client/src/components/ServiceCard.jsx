import { getServiceIcon } from '../utils/icons';
import { Link } from 'react-router-dom';

export default function ServiceCard({ service }) {
  const Icon = getServiceIcon(service.icon);
  return (
    <article className="bubble-card group flex h-full flex-col p-6">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-50 to-gold/20 text-forest-700 shadow-sm transition duration-300 group-hover:scale-110 group-hover:rotate-3"><Icon size={22} aria-hidden="true" /></span>
      <h3 className="mt-4 text-xl font-semibold">{service.title}</h3>
      <p className="mt-2 flex-1 leading-relaxed text-charcoal-soft">{service.shortDescription}</p>
      <div className="mt-5 flex items-center justify-between gap-3 text-sm">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${service.availabilityConfirmed ? 'bg-forest-50 text-forest-700' : 'bg-cream text-charcoal-soft'}`}>
          {service.availabilityConfirmed ? 'Available' : 'Enquire for availability'}
        </span>
        <Link to={`/book-taxi?trip=${encodeURIComponent(service.tripType || '')}&service=${encodeURIComponent(service.title)}`} className="font-semibold text-forest-700 underline-offset-4 hover:underline">
          Request this &rarr;
        </Link>
      </div>
    </article>
  );
}
