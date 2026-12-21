import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2, CheckCircle2, MessageCircle } from 'lucide-react';
import { publicApi, errorMessage } from '../services/api';
import { useSite } from '../context/SiteContext';
import { Alert } from './States';
import { MOBILE_RULE, normalizeMobile } from '../utils/format';
import { waLink, enquiryWhatsAppText } from '../utils/contact';

export default function EnquiryForm({ destination, onDone, defaultMessage = '' }) {
  const { settings } = useSite();
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [lastPayload, setLastPayload] = useState(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: '', mobile: '', email: '', message: destination ? `I would like to enquire about a taxi to ${destination.name}.` : defaultMessage },
  });
  const cls = (n) => `field ${errors[n] ? 'field-error' : ''}`;

  const onSubmit = async (v) => {
    setServerError('');
    try {
      const payload = { ...v, mobile: normalizeMobile(v.mobile), subject: destination ? `Enquiry: ${destination.name}` : 'Website enquiry' };
      if (destination?._id) payload.destinationId = destination._id;
      if (!payload.email) delete payload.email;
      const res = await publicApi.createEnquiry(payload);
      setLastPayload(payload);
      setSuccess(res.message);
      if (settings.contact?.whatsappEnabled) {
        const waUrl = waLink(settings, enquiryWhatsAppText(payload));
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }
      reset();
      onDone?.();
    } catch (err) {
      setServerError(errorMessage(err));
    }
  };

  if (success) {
    const waText = lastPayload ? enquiryWhatsAppText(lastPayload) : undefined;
    return (
      <div role="status" className="rounded-md border border-forest-200 bg-forest-50 p-6 text-center">
        <CheckCircle2 className="mx-auto text-forest-600" size={36} aria-hidden="true" />
        <p className="mt-3 font-semibold text-forest-800">{success}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {settings.contact?.whatsappEnabled && (
            <a href={waLink(settings, waText)} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm">
              <MessageCircle size={16} aria-hidden="true" /> Send on WhatsApp
            </a>
          )}
          <button type="button" onClick={() => setSuccess('')} className="btn btn-outline btn-sm">Send another message</button>
        </div>
      </div>
    );
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4" aria-label="Enquiry form">
      <div>
        <label htmlFor="enq-name" className="label">Your name *</label>
        <input id="enq-name" autoComplete="name" className={cls('name')} {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Enter at least 2 characters' } })} />
        {errors.name && <p className="error-text" role="alert">{errors.name.message}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-mobile" className="label">Mobile number *</label>
          <input id="enq-mobile" type="tel" inputMode="tel" autoComplete="tel" className={cls('mobile')} {...register('mobile', MOBILE_RULE)} />
          {errors.mobile && <p className="error-text" role="alert">{errors.mobile.message}</p>}
        </div>
        <div>
          <label htmlFor="enq-email" className="label">Email (optional)</label>
          <input id="enq-email" type="email" autoComplete="email" className={cls('email')} {...register('email', { pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
          {errors.email && <p className="error-text" role="alert">{errors.email.message}</p>}
        </div>
      </div>
      <div>
        <label htmlFor="enq-message" className="label">Message *</label>
        <textarea id="enq-message" rows={4} className={cls('message')} {...register('message', { required: 'Message is required', minLength: { value: 5, message: 'Please write a little more' }, maxLength: { value: 2000, message: 'Maximum 2000 characters' } })} />
        {errors.message && <p className="error-text" role="alert">{errors.message.message}</p>}
      </div>
      {serverError && <Alert>{serverError}</Alert>}
      <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full sm:w-auto">
        {isSubmitting ? <><Loader2 size={18} className="animate-spin" aria-hidden="true" /> Sending...</> : 'Send Enquiry'}
      </button>
    </form>
  );
}
