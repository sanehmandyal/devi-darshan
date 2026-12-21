import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, Loader2, MessageCircle, Phone, Info } from 'lucide-react';
import { publicApi, errorMessage } from '../services/api';
import { useSite } from '../context/SiteContext';
import { Alert } from './States';
import { MOBILE_RULE, TRIP_TYPES, normalizeMobile, todayISO } from '../utils/format';
import { bookingWhatsAppText, telHref, waLink } from '../utils/contact';

const Field = ({ label, error, children, htmlFor, hint }) => (
  <div>
    <label htmlFor={htmlFor} className="label">{label}</label>
    {children}
    {hint && !error && <p className="mt-1 text-xs text-charcoal-soft">{hint}</p>}
    {error && <p className="error-text" role="alert">{error.message}</p>}
  </div>
);

export default function BookingForm() {
  const { settings, destinations } = useSite();
  const [params] = useSearchParams();
  const [serverError, setServerError] = useState('');
  const [done, setDone] = useState(null);

  const {
    register, handleSubmit, reset, setValue, formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      fullName: '', mobile: '', pickupLocation: params.get('pickup') || '', dropLocation: params.get('drop') || '',
      journeyDate: params.get('date') || '', journeyTime: '', tripType: TRIP_TYPES.includes(params.get('trip')) ? params.get('trip') : '',
      passengers: 1, vehiclePreference: params.get('vehicle') || '', additionalRequirements: '', destinationId: '',
    },
  });

  // Prefill from a destination (?destination=slug)
  const destSlug = params.get('destination');
  useEffect(() => {
    if (!destSlug) return;
    const d = destinations.find((x) => x.slug === destSlug);
    if (d) {
      setValue('dropLocation', d.name);
      setValue('destinationId', d._id);
    }
  }, [destSlug, destinations, setValue]);

  useEffect(() => {
    const s = params.get('service');
    if (s) setValue('additionalRequirements', `Service requested: ${s}`);
  }, [params, setValue]);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const payload = { ...values, mobile: normalizeMobile(values.mobile), passengers: Number(values.passengers) };
      if (!payload.destinationId) delete payload.destinationId;
      const res = await publicApi.createBooking(payload);
      const fullBooking = { ...payload, ...res.booking };
      setDone({ booking: fullBooking, message: res.message });
      if (settings.contact?.whatsappEnabled) {
        const waUrl = waLink(settings, bookingWhatsAppText(fullBooking, res.booking.bookingId));
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }
      reset();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const details = err.response?.data?.details;
      setServerError(details?.length ? details.map((d) => d.message).join(' • ') : errorMessage(err));
    }
  };

  if (done) {
    const b = done.booking;
    return (
      <div className="rounded-md border border-forest-200 bg-white p-6 sm:p-8" role="status">
        <CheckCircle2 className="text-forest-600" size={40} aria-hidden="true" />
        <h2 className="mt-3 text-3xl font-semibold">Booking request received</h2>
        <p className="mt-2 text-charcoal-soft">{done.message}</p>
        <dl className="mt-6 grid gap-3 rounded-md bg-cream p-5 text-sm sm:grid-cols-2">
          <div><dt className="font-semibold text-forest-800">Booking ID</dt><dd className="font-mono text-base tracking-wide">{b.bookingId}</dd></div>
          <div><dt className="font-semibold text-forest-800">Status</dt><dd>{b.status} (awaiting confirmation)</dd></div>
          <div><dt className="font-semibold text-forest-800">Route</dt><dd>{b.pickupLocation} to {b.dropLocation}</dd></div>
          <div><dt className="font-semibold text-forest-800">Date and time</dt><dd>{new Date(b.journeyDate).toISOString().slice(0, 10)} at {b.journeyTime}</dd></div>
        </dl>
        <p className="mt-5 text-sm text-charcoal-soft">Please keep your booking ID. We will contact you on {b.mobile} to discuss and confirm your journey.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {settings.contact.whatsappEnabled && (
            <a className="btn btn-whatsapp" target="_blank" rel="noopener noreferrer" href={waLink(settings, bookingWhatsAppText(b, b.bookingId))}>
              <MessageCircle size={18} aria-hidden="true" /> Contact us on WhatsApp
            </a>
          )}
          <a className="btn btn-outline" href={telHref(settings.contact.phone)}><Phone size={18} aria-hidden="true" /> Call {settings.contact.phoneDisplay}</a>
          <button type="button" className="btn btn-outline" onClick={() => setDone(null)}>Make another request</button>
        </div>
      </div>
    );
  }

  const inp = (name) => `field ${errors[name] ? 'field-error' : ''}`;
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 rounded-md border border-sand-dark/70 bg-white p-5 sm:p-8" aria-label="Taxi booking request form">
      <div className="flex gap-3 rounded-md bg-gold-light/15 p-3 text-sm text-forest-900">
        <Info size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p>This form sends a booking <strong>request</strong>. Your taxi is confirmed only after our team contacts you.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name *" htmlFor="fullName" error={errors.fullName}>
          <input id="fullName" autoComplete="name" className={inp('fullName')} {...register('fullName', { required: 'Full name is required', minLength: { value: 2, message: 'Enter at least 2 characters' }, maxLength: { value: 80, message: 'Name is too long' } })} />
        </Field>
        <Field label="Mobile number *" htmlFor="mobile" error={errors.mobile} hint="10-digit Indian mobile number">
          <input id="mobile" type="tel" inputMode="tel" autoComplete="tel" className={inp('mobile')} {...register('mobile', MOBILE_RULE)} />
        </Field>
        <Field label="Pickup location *" htmlFor="pickupLocation" error={errors.pickupLocation}>
          <input id="pickupLocation" className={inp('pickupLocation')} {...register('pickupLocation', { required: 'Pickup location is required', minLength: { value: 2, message: 'Enter a pickup location' } })} />
        </Field>
        <Field label="Drop location *" htmlFor="dropLocation" error={errors.dropLocation}>
          <input id="dropLocation" className={inp('dropLocation')} {...register('dropLocation', { required: 'Drop location is required', minLength: { value: 2, message: 'Enter a drop location' } })} />
        </Field>
        <Field label="Journey date *" htmlFor="journeyDate" error={errors.journeyDate}>
          <input id="journeyDate" type="date" min={todayISO()} className={inp('journeyDate')} {...register('journeyDate', { required: 'Journey date is required', validate: (v) => v >= todayISO() || 'Journey date cannot be in the past' })} />
        </Field>
        <Field label="Journey time *" htmlFor="journeyTime" error={errors.journeyTime}>
          <input id="journeyTime" type="time" className={inp('journeyTime')} {...register('journeyTime', { required: 'Journey time is required' })} />
        </Field>
        <Field label="Trip type *" htmlFor="tripType" error={errors.tripType}>
          <select id="tripType" className={inp('tripType')} {...register('tripType', { required: 'Select a trip type' })}>
            <option value="">Select trip type</option>
            {TRIP_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Number of passengers *" htmlFor="passengers" error={errors.passengers}>
          <input id="passengers" type="number" inputMode="numeric" min={1} max={60} className={inp('passengers')} {...register('passengers', { required: 'Number of passengers is required', min: { value: 1, message: 'At least 1 passenger' }, max: { value: 60, message: 'Maximum 60 passengers' }, validate: (v) => Number.isInteger(Number(v)) || 'Enter a whole number' })} />
        </Field>
      </div>

      <Field label="Vehicle preference (optional)" htmlFor="vehiclePreference" error={errors.vehiclePreference} hint="Vehicle availability is confirmed when we contact you.">
        <input id="vehiclePreference" placeholder="e.g. Sedan, SUV, no preference" className={inp('vehiclePreference')} {...register('vehiclePreference', { maxLength: { value: 80, message: 'Too long' } })} />
      </Field>
      <Field label="Additional requirements (optional)" htmlFor="additionalRequirements" error={errors.additionalRequirements}>
        <textarea id="additionalRequirements" rows={4} className={inp('additionalRequirements')} {...register('additionalRequirements', { maxLength: { value: 1000, message: 'Maximum 1000 characters' } })} />
      </Field>
      <input type="hidden" {...register('destinationId')} />

      {serverError && <Alert>{serverError}</Alert>}
      <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full sm:w-auto">
        {isSubmitting ? <><Loader2 size={18} className="animate-spin" aria-hidden="true" /> Sending request...</> : 'Send Booking Request'}
      </button>
      <p className="text-xs text-charcoal-soft">Prefer to talk? <a className="font-semibold underline" href={telHref(settings.contact.phone)}>Call {settings.contact.phoneDisplay}</a> or see <Link className="font-semibold underline" to="/contact">contact details</Link>.</p>
    </form>
  );
}
