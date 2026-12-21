import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, CalendarCheck, Check, Snowflake, Users } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useSeo } from '../hooks/useSeo';
import PageHero from '../components/PageHero';
import ImageSlot from '../components/ImageSlot';
import { CallButton, WhatsAppButton } from '../components/ContactButtons';
import { Loading } from '../components/States';
import NotFound from './NotFound';

export default function VehicleDetail() {
  const { slug } = useParams();
  const { vehicles, settings, loading } = useSite();
  const car = (vehicles || []).find((v) => v.slug === slug || v.id === slug || String(v._id) === slug);

  useSeo({
    pageKey: 'cars',
    title: car ? `${car.name} (${car.category}) | ${settings.business.name}` : undefined,
    description: car?.description || car?.idealFor || '',
  });

  if (loading && !car) return <Loading />;
  if (!car) return <NotFound />;

  return (
    <>
      <PageHero
        title={car.name}
        text={car.idealFor || `${car.category} · ${car.seats}`}
        crumbs={[
          { name: 'Cars', path: '/cars' },
          { name: car.name, path: `/cars/${car.slug || car.id || car._id}` },
        ]}
        variant="road"
      />
      <section className="section">
        <div className="container-x">
          <Link to="/cars" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-forest-700 hover:underline">
            <ArrowLeft size={16} aria-hidden="true" /> Back to all cars
          </Link>

          <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="overflow-hidden rounded-3xl border border-sand-dark/60 bg-white shadow-lg">
              <ImageSlot
                src={car.image?.url || car.image}
                alt={car.image?.alt || car.alt || car.name}
                className="aspect-[16/10]"
                priority
                sizes="(min-width:1024px) 50vw, 100vw"
              />
            </div>

            <div>
              <span className="inline-block rounded-full bg-gold/15 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-gold-dark">
                {car.category}
              </span>
              <h2 className="mt-3 text-3xl font-semibold text-forest-900 sm:text-4xl">{car.name}</h2>
              {car.idealFor && <p className="mt-2 text-lg font-medium text-forest-700">{car.idealFor}</p>}

              <div className="mt-5 flex flex-wrap gap-2.5 text-sm font-semibold text-forest-800">
                {car.seats && (
                  <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-4 py-2">
                    <Users size={16} aria-hidden="true" /> {car.seats}
                  </span>
                )}
                {car.luggage && (
                  <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-4 py-2">
                    <Briefcase size={16} aria-hidden="true" /> {car.luggage}
                  </span>
                )}
                {car.ac && (
                  <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-4 py-2">
                    <Snowflake size={16} aria-hidden="true" /> {car.ac}
                  </span>
                )}
              </div>

              <p className="mt-6 text-lg leading-relaxed text-charcoal-soft">{car.description}</p>

              {car.features?.length > 0 && (
                <ul className="mt-6 space-y-2.5">
                  {car.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-charcoal">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-50 text-forest-700">
                        <Check size={14} aria-hidden="true" />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={`/book-taxi?vehicle=${encodeURIComponent(car.name)}`} className="btn btn-primary">
                  <CalendarCheck size={18} aria-hidden="true" /> Book This Vehicle
                </Link>
                <CallButton />
                <WhatsAppButton text={`Hello ${settings.business.name}, I would like to book ${car.name}.`} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
