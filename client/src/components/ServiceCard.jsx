import { getServiceIcon } from '../utils/icons';
import { Link } from 'react-router-dom';

export default function ServiceCard({ service }) {
  const Icon = getServiceIcon(service.icon);
  return (
    <article className="group flex h-full flex-col border border-sand-dark/70 bg-white p-6 transition duration-200 hover:-translate-y-0.5 hover:border-gold hover:shadow-lg hover:shadow-forest-900/5 rounded-md">
      <span className="flex h-11 w-11 items-center justify-center rounded-md bg-forest-50 text-forest-700"><Icon size={22} aria-hidden="true" /></span>
      <h3 className="mt-4 text-xl font-semibold">{service.title}</h3>
      <p className="mt-2 flex-1 leading-relaxed text-charcoal-soft">{service.shortDescription}</p>
      <div className="mt-4 flex items-center justify-between gap-3 text-sm">
        <span className={service.availabilityConfirmed ? 'font-semibold text-forest-600' : 'text-charcoal-soft'}>
          {service.availabilityConfirmed ? 'Available' : 'Enquire for availability'}
        </span>
        <Link to={`/book-taxi?trip=${encodeURIComponent(service.tripType || '')}&service=${encodeURIComponent(service.title)}`} className="font-semibold text-forest-700 underline-offset-4 hover:underline">
          Request this
        </Link>
      </div>
    </article>
  );
}
