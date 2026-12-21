import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { TRIP_TYPES, todayISO } from '../utils/format';

// Collects the essentials, then continues on the full booking page with the values pre-filled.
export default function QuickBookingForm() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { pickup: '', drop: '', date: '', trip: '' } });
  const onSubmit = (v) => {
    const q = new URLSearchParams();
    Object.entries(v).forEach(([k, val]) => val && q.set(k, val));
    navigate(`/book-taxi?${q.toString()}`);
  };
  const cls = (n) => `field ${errors[n] ? 'field-error' : ''}`;
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Quick booking" className="rounded-3xl border border-white/50 bg-cream-50/95 p-6 shadow-2xl backdrop-blur-md sm:p-7">
      <span className="inline-block rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold-dark">Instant Request</span>
      <h2 className="mt-2 text-2xl font-semibold">Quick booking request</h2>
      <p className="mt-1 text-sm text-charcoal-soft">Start here, then add your details on the next step.</p>
      <div className="mt-4 space-y-3">
        <div>
          <label htmlFor="qb-pickup" className="label">Pickup</label>
          <input id="qb-pickup" className={cls('pickup')} placeholder="e.g. Amb" {...register('pickup', { required: 'Enter pickup location' })} />
          {errors.pickup && <p className="error-text" role="alert">{errors.pickup.message}</p>}
        </div>
        <div>
          <label htmlFor="qb-drop" className="label">Drop</label>
          <input id="qb-drop" className={cls('drop')} placeholder="e.g. Una" {...register('drop', { required: 'Enter drop location' })} />
          {errors.drop && <p className="error-text" role="alert">{errors.drop.message}</p>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="qb-date" className="label">Date</label>
            <input id="qb-date" type="date" min={todayISO()} className={cls('date')} {...register('date', { required: 'Select date', validate: (v) => v >= todayISO() || 'Date is in the past' })} />
            {errors.date && <p className="error-text" role="alert">{errors.date.message}</p>}
          </div>
          <div>
            <label htmlFor="qb-trip" className="label">Trip type</label>
            <select id="qb-trip" className={cls('trip')} {...register('trip', { required: 'Select type' })}>
              <option value="">Select</option>
              {TRIP_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
            {errors.trip && <p className="error-text" role="alert">{errors.trip.message}</p>}
          </div>
        </div>
      </div>
      <button type="submit" className="btn btn-primary mt-5 w-full">Continue <ArrowRight size={18} aria-hidden="true" /></button>
    </form>
  );
}
