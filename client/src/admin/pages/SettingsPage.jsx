import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSettingsDraft } from '../useSettingsDraft';
import { adminApi } from '../adminApi';
import { errorMessage } from '../../services/api';
import { ErrorState, Loading } from '../../components/States';
import { Checkbox, ImageInput, Notice, PageTitle, TextField } from '../components/ui';

const Card = ({ title, children, footer }) => (
  <section className="space-y-4 rounded-md border border-sand-dark/60 bg-white p-5">
    <h2 className="text-xl font-semibold">{title}</h2>
    {children}
    {footer}
  </section>
);

export default function SettingsPage() {
  const { draft, set, save, saving, notice, loadError, reload } = useSettingsDraft();
  if (loadError) return <ErrorState message={loadError} onRetry={reload} />;
  if (!draft) return <Loading />;
  const { business: b, contact: c, notifications: n, social: s } = draft;
  const Save = ({ groups, label }) => <button type="button" className="btn btn-primary btn-sm" disabled={!!saving} onClick={() => save(groups, label)}>{saving === label ? 'Saving...' : `Save ${label}`}</button>;
  const num = (v) => (v === '' || v === null ? null : Number(v));

  return (
    <>
      <PageTitle title="Settings" text="Business details, contact numbers, notifications and your admin password." />
      <div className="mb-4"><Notice {...notice} /></div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Business information" footer={<Save groups={['business']} label="Business info" />}>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Business name" value={b.name} onChange={(v) => set('business', 'name', v)} />
            <TextField label="Hindi name" value={b.hindiName} onChange={(v) => set('business', 'hindiName', v)} />
            <TextField label="Address" value={b.address} onChange={(v) => set('business', 'address', v)} />
            <TextField label="Plus code" value={b.plusCode} onChange={(v) => set('business', 'plusCode', v)} />
            <TextField label="Town" value={b.locality} onChange={(v) => set('business', 'locality', v)} />
            <TextField label="District" value={b.district} onChange={(v) => set('business', 'district', v)} />
            <TextField label="State" value={b.region} onChange={(v) => set('business', 'region', v)} />
            <TextField label="PIN code" value={b.postalCode} onChange={(v) => set('business', 'postalCode', v)} />
            <TextField label="Latitude (optional)" type="number" step="any" value={b.latitude ?? ''} onChange={(v) => set('business', 'latitude', num(v))} hint="Improves map accuracy and search listings." />
            <TextField label="Longitude (optional)" type="number" step="any" value={b.longitude ?? ''} onChange={(v) => set('business', 'longitude', num(v))} />
            <TextField label="Business hours (optional)" value={b.businessHours} onChange={(v) => set('business', 'businessHours', v)} hint="Shown only if filled in. Leave blank until confirmed." />
            <TextField label="Business email (optional)" type="email" value={b.email} onChange={(v) => set('business', 'email', v)} />
            <TextField label="Google Maps link (optional)" value={b.googleMapsUrl} onChange={(v) => set('business', 'googleMapsUrl', v)} />
            <div className="sm:col-span-2">
              <ImageInput label="Website Logo" url={b.logoUrl} onChange={(x) => set('business', 'logoUrl', x.url)} folder="site" />
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card title="Phone and WhatsApp" footer={<Save groups={['contact']} label="Contact details" />}>
            <TextField label="Phone (for calling links)" value={c.phone} onChange={(v) => set('contact', 'phone', v)} hint="Digits with country code, e.g. +919418405986" />
            <TextField label="Phone (as displayed)" value={c.phoneDisplay} onChange={(v) => set('contact', 'phoneDisplay', v)} />
            <TextField label="WhatsApp number" value={c.whatsappNumber} onChange={(v) => set('contact', 'whatsappNumber', v)} hint="Digits only with country code, e.g. 919418405986" />
            <Checkbox label="Show WhatsApp buttons" checked={c.whatsappEnabled} onChange={(v) => set('contact', 'whatsappEnabled', v)} hint="Turn on only after confirming this number is active on WhatsApp." />
            <TextField label="Default WhatsApp message" value={c.whatsappGreeting} onChange={(v) => set('contact', 'whatsappGreeting', v)} />
          </Card>
          <Card title="Email notifications" footer={<Save groups={['notifications']} label="Notifications" />}>
            <Checkbox label="Email me new booking requests and enquiries" checked={n.bookingEmailEnabled} onChange={(v) => set('notifications', 'bookingEmailEnabled', v)} hint="Requires SMTP settings on the server (see README)." />
            <TextField label="Notification email" type="email" value={n.notificationEmail} onChange={(v) => set('notifications', 'notificationEmail', v)} hint="Leave blank to use the server's BUSINESS_NOTIFICATION_EMAIL." />
          </Card>
          <Card title="Social media links" footer={<Save groups={['social']} label="Social links" />}>
            {['facebook', 'instagram', 'youtube', 'x'].map((k) => <TextField key={k} label={k === 'x' ? 'X (Twitter)' : k[0].toUpperCase() + k.slice(1)} value={s[k]} onChange={(v) => set('social', k, v)} placeholder="https://" />)}
          </Card>
          <PasswordCard />
        </div>
      </div>
    </>
  );
}

function PasswordCard() {
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm();
  const [notice, setNotice] = useState({ error: '', success: '' });
  const onSubmit = async (v) => {
    setNotice({ error: '', success: '' });
    try {
      await adminApi.changePassword({ currentPassword: v.currentPassword, newPassword: v.newPassword });
      setNotice({ error: '', success: 'Password updated.' });
      reset();
    } catch (e) {
      const d = e.response?.data?.details;
      setNotice({ error: d?.length ? d.map((x) => x.message).join(' • ') : errorMessage(e), success: '' });
    }
  };
  const Err = ({ e }) => (e ? <p className="error-text" role="alert">{e.message}</p> : null);
  return (
    <Card title="Change password">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div><label htmlFor="cp" className="label">Current password</label><input id="cp" type="password" autoComplete="current-password" className="field" {...register('currentPassword', { required: 'Required' })} /><Err e={errors.currentPassword} /></div>
        <div><label htmlFor="np" className="label">New password</label><input id="np" type="password" autoComplete="new-password" className="field" {...register('newPassword', { required: 'Required', minLength: { value: 10, message: 'At least 10 characters' }, validate: (v) => (/[A-Za-z]/.test(v) && /\d/.test(v)) || 'Use letters and numbers' })} /><Err e={errors.newPassword} /></div>
        <div><label htmlFor="cnp" className="label">Confirm new password</label><input id="cnp" type="password" autoComplete="new-password" className="field" {...register('confirm', { validate: (v) => v === watch('newPassword') || 'Passwords do not match' })} /><Err e={errors.confirm} /></div>
        <Notice {...notice} />
        <button type="submit" className="btn btn-primary btn-sm" disabled={isSubmitting}>{isSubmitting ? 'Updating...' : 'Update password'}</button>
      </form>
    </Card>
  );
}
