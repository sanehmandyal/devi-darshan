import { Link } from 'react-router-dom';
import { Users, Briefcase, Snowflake, CalendarCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import ImageSlot from './ImageSlot';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';

export default function FleetSection({ bg = 'bg-cream' }) {
  const { vehicles, settings } = useSite();
  const h = settings.home || {};
  if (!vehicles?.length) return null;
  return (
    <section className={`section ${bg}`} aria-labelledby="fleet-h">
      <div className="container-x">
        <SectionHeading
          eyebrow={h.fleetEyebrow || 'Our Cars & Fleet'}
          title={h.fleetHeading || 'Well-maintained vehicles for every group size'}
          text={h.fleetSubheading || 'From quick local rides in a sedan to family pilgrimage tours in an Innova Crysta or Tempo Traveller — choose what suits your journey.'}
        />
        <div className="grid gap-6 md:grid-cols-2">
          {vehicles.map((car, i) => {
            const detailUrl = `/cars/${car.slug || car.id || car._id}`;
            return (
              <Reveal key={car._id || car.id} delay={i * 0.05}>
                <article className="bubble-card group flex h-full flex-col overflow-hidden">
                  <Link to={detailUrl} className="relative block">
                    <ImageSlot
                      src={car.image?.url || car.image}
                      alt={car.image?.alt || car.alt || car.name}
                      className="aspect-[16/10]"
                      imgClassName="transition duration-500 group-hover:scale-105"
                      sizes="(min-width:768px) 50vw, 100vw"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-cream-50/95 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-forest-800 shadow-sm backdrop-blur-sm">
                      {car.category}
                    </span>
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <Link to={detailUrl} className="hover:underline">
                      <h3 className="text-2xl font-semibold text-forest-900">{car.name}</h3>
                    </Link>
                  {car.idealFor && <p className="mt-1 text-sm font-medium text-gold-dark">{car.idealFor}</p>}

                  <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-forest-800">
                    {car.seats && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5">
                        <Users size={14} aria-hidden="true" /> {car.seats}
                      </span>
                    )}
                    {car.luggage && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5">
                        <Briefcase size={14} aria-hidden="true" /> {car.luggage}
                      </span>
                    )}
                    {car.ac && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5">
                        <Snowflake size={14} aria-hidden="true" /> {car.ac}
                      </span>
                    )}
                  </div>

                  <p className="mt-4 flex-1 leading-relaxed text-charcoal-soft">{car.description}</p>

                  {car.features?.length > 0 && (
                    <ul className="mt-4 space-y-1 text-sm text-charcoal-soft">
                      {car.features.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" /> {f}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-6 flex flex-wrap gap-2 pt-2">
                    <Link
                      to={`/book-taxi?vehicle=${encodeURIComponent(car.name)}`}
                      className="btn btn-primary btn-sm"
                    >
                      <CalendarCheck size={16} aria-hidden="true" /> Book {car.category}
                    </Link>
                    <Link to={detailUrl} className="btn btn-outline btn-sm">
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
