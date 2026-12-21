import { Link } from 'react-router-dom';
import { Users, Briefcase, Snowflake, CalendarCheck } from 'lucide-react';
import { FLEET } from '../data/fleet';
import ImageSlot from './ImageSlot';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';

export default function FleetSection({ bg = 'bg-cream' }) {
  return (
    <section className={`section ${bg}`} aria-labelledby="fleet-h">
      <div className="container-x">
        <SectionHeading
          eyebrow="Our Cars & Fleet"
          title="Well-maintained vehicles for every group size"
          text="From quick local rides in a sedan to family pilgrimage tours in an Innova Crysta or Tempo Traveller — choose what suits your journey."
        />
        <div className="grid gap-6 md:grid-cols-2">
          {FLEET.map((car, i) => (
            <Reveal key={car.id} delay={i * 0.05}>
              <article className="bubble-card group flex h-full flex-col overflow-hidden">
                <div className="relative">
                  <ImageSlot
                    src={car.image}
                    alt={car.alt}
                    className="aspect-[16/10]"
                    imgClassName="transition duration-500 group-hover:scale-105"
                    sizes="(min-width:768px) 50vw, 100vw"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-cream-50/95 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-forest-800 shadow-sm backdrop-blur-sm">
                    {car.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-2xl font-semibold text-forest-900">{car.name}</h3>
                  <p className="mt-1 text-sm font-medium text-gold-dark">{car.idealFor}</p>

                  <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-forest-800">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5">
                      <Users size={14} aria-hidden="true" /> {car.seats}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5">
                      <Briefcase size={14} aria-hidden="true" /> {car.luggage}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1.5">
                      <Snowflake size={14} aria-hidden="true" /> {car.ac}
                    </span>
                  </div>

                  <p className="mt-4 flex-1 leading-relaxed text-charcoal-soft">{car.description}</p>

                  <ul className="mt-4 space-y-1 text-sm text-charcoal-soft">
                    {car.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" /> {f}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 pt-2">
                    <Link
                      to={`/book-taxi?vehicle=${encodeURIComponent(car.name)}`}
                      className="btn btn-primary btn-sm w-full sm:w-auto"
                    >
                      <CalendarCheck size={16} aria-hidden="true" /> Book {car.category}
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
