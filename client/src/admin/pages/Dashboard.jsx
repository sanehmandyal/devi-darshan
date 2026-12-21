import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../adminApi';
import { errorMessage } from '../../services/api';
import { ErrorState, Loading, EmptyState } from '../../components/States';
import { PageTitle, StatusBadge } from '../components/ui';
import { formatDate, formatDateTime } from '../../utils/format';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = () => { setError(''); adminApi.dashboard().then(setData).catch((e) => setError(errorMessage(e))); };
  useEffect(load, []);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <Loading />;
  const s = data.stats;
  const tiles = [
    ['Total requests', s.total, '/admin/bookings'],
    ['Pending', s.Pending, '/admin/bookings?status=Pending'],
    ['Confirmed', s.Confirmed, '/admin/bookings?status=Confirmed'],
    ['Completed', s.Completed, '/admin/bookings?status=Completed'],
    ['Cancelled', s.Cancelled, '/admin/bookings?status=Cancelled'],
    ['New enquiries', s.newEnquiries, '/admin/enquiries'],
  ];
  return (
    <>
      <PageTitle title="Dashboard" text="Live figures from your database." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {tiles.map(([label, n, to]) => (
          <Link key={label} to={to} className="rounded-md border border-sand-dark/60 bg-white p-4 transition hover:border-gold hover:shadow">
            <p className="text-sm font-semibold text-charcoal-soft">{label}</p>
            <p className="mt-1 font-display text-4xl font-semibold text-forest-800">{n}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="rounded-md border border-sand-dark/60 bg-white p-5" aria-labelledby="rb">
          <div className="mb-3 flex items-center justify-between"><h2 id="rb" className="text-xl font-semibold">Recent booking activity</h2><Link to="/admin/bookings" className="text-sm font-semibold text-forest-700 hover:underline">View all</Link></div>
          {data.recentBookings.length ? (
            <ul className="divide-y divide-sand">
              {data.recentBookings.map((b) => (
                <li key={b._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div><p className="font-semibold">{b.fullName} <span className="font-mono text-xs text-charcoal-soft">{b.bookingId}</span></p><p className="text-sm text-charcoal-soft">{b.pickupLocation} to {b.dropLocation} on {formatDate(b.journeyDate)}</p></div>
                  <StatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No bookings yet" text="Booking requests from the website will appear here." />}
        </section>
        <section className="rounded-md border border-sand-dark/60 bg-white p-5" aria-labelledby="re">
          <div className="mb-3 flex items-center justify-between"><h2 id="re" className="text-xl font-semibold">Recent enquiries</h2><Link to="/admin/enquiries" className="text-sm font-semibold text-forest-700 hover:underline">View all</Link></div>
          {data.recentEnquiries.length ? (
            <ul className="divide-y divide-sand">
              {data.recentEnquiries.map((e) => (
                <li key={e._id} className="py-3">
                  <div className="flex items-center justify-between gap-2"><p className="font-semibold">{e.name} <span className="text-sm font-normal text-charcoal-soft">{e.mobile}</span></p><StatusBadge status={e.status} /></div>
                  <p className="line-clamp-2 text-sm text-charcoal-soft">{e.message}</p>
                  <p className="mt-1 text-xs text-charcoal-soft">{formatDateTime(e.createdAt)}</p>
                </li>
              ))}
            </ul>
          ) : <EmptyState title="No enquiries yet" />}
        </section>
      </div>
    </>
  );
}
