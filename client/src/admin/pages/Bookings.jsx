import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Eye, Check, X, Flag, Trash2, Phone, MessageCircle, Search } from 'lucide-react';
import { adminApi } from '../adminApi';
import { errorMessage } from '../../services/api';
import { EmptyState, ErrorState, Loading } from '../../components/States';
import Modal from '../../components/Modal';
import { ConfirmDialog, Notice, PageTitle, Pagination, SelectField, StatusBadge, TextArea, TextField } from '../components/ui';
import { formatDate, formatDateTime, TRIP_TYPES } from '../../utils/format';
import { telHref } from '../../utils/contact';

const STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];

export default function Bookings() {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState({ q: '', status: params.get('status') || '', dateFrom: '', dateTo: '' });
  const [debouncedQ, setDebouncedQ] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', data: [], pagination: null });
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ error: '', success: '' });

  useEffect(() => { const t = setTimeout(() => { setDebouncedQ(filters.q); setPage(1); }, 350); return () => clearTimeout(t); }, [filters.q]);

  const query = { q: debouncedQ || undefined, status: filters.status || undefined, dateFrom: filters.dateFrom || undefined, dateTo: filters.dateTo || undefined };
  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    adminApi.bookings({ ...query, page, limit: 15 })
      .then((r) => setState({ loading: false, error: '', data: r.data, pagination: r.pagination }))
      .catch((e) => setState((s) => ({ ...s, loading: false, error: errorMessage(e) })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ, filters.status, filters.dateFrom, filters.dateTo, page]);
  useEffect(load, [load]);

  const setFilter = (k, v) => { setFilters((f) => ({ ...f, [k]: v })); setPage(1); if (k === 'status') { const p = new URLSearchParams(params); v ? p.set('status', v) : p.delete('status'); setParams(p, { replace: true }); } };

  const changeStatus = async (b, status) => {
    setNotice({ error: '', success: '' });
    try { await adminApi.setBookingStatus(b._id, status); setNotice({ error: '', success: `${b.bookingId} marked ${status}.` }); load(); }
    catch (e) { setNotice({ error: errorMessage(e), success: '' }); }
  };
  const doDelete = async () => {
    setBusy(true);
    try { await adminApi.deleteBooking(deleting._id); setNotice({ error: '', success: `${deleting.bookingId} deleted.` }); setDeleting(null); load(); }
    catch (e) { setNotice({ error: errorMessage(e), success: '' }); setDeleting(null); }
    finally { setBusy(false); }
  };
  const exportCsv = async () => {
    try {
      const res = await adminApi.exportBookings(query);
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `bookings-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { setNotice({ error: 'Export failed. Please try again.', success: '' }); }
  };

  return (
    <>
      <PageTitle title="Bookings" text="Booking requests are Pending until you confirm them with the customer.">
        <button type="button" onClick={exportCsv} className="btn btn-outline btn-sm"><Download size={16} /> Export CSV</button>
      </PageTitle>

      <div className="mb-4 grid gap-3 rounded-md border border-sand-dark/60 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="bk-search" className="label">Search</label>
          <div className="relative"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-soft" /><input id="bk-search" className="field !pl-9" placeholder="Name, mobile, ID, place" value={filters.q} onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))} /></div>
        </div>
        <SelectField label="Status" value={filters.status} onChange={(v) => setFilter('status', v)} options={[{ value: '', label: 'All statuses' }, ...STATUSES]} />
        <TextField label="Journey from" type="date" value={filters.dateFrom} onChange={(v) => setFilter('dateFrom', v)} />
        <TextField label="Journey to" type="date" value={filters.dateTo} onChange={(v) => setFilter('dateTo', v)} />
      </div>

      <div className="space-y-3"><Notice {...notice} /></div>

      <div className="mt-4 rounded-md border border-sand-dark/60 bg-white p-4">
        {state.loading && !state.data.length ? <Loading /> : state.error ? <ErrorState message={state.error} onRetry={load} /> : !state.data.length ? <EmptyState title="No bookings found" text="Try changing the filters, or wait for new requests." /> : (
          <table className="stack-table w-full text-left text-sm">
            <thead><tr className="border-b border-sand-dark/60 text-xs uppercase tracking-wide text-charcoal-soft"><th className="py-2 pr-3">Booking</th><th className="pr-3">Customer</th><th className="pr-3">Route</th><th className="pr-3">Journey</th><th className="pr-3">Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {state.data.map((b) => (
                <tr key={b._id} className="border-b border-sand align-top last:border-0">
                  <td data-label="Booking" className="py-3 pr-3"><span className="font-mono text-xs">{b.bookingId}</span><span className="block text-xs text-charcoal-soft">{formatDateTime(b.createdAt)}</span></td>
                  <td data-label="Customer" className="pr-3"><span className="font-semibold">{b.fullName}</span><a href={telHref(b.mobile)} className="block text-forest-700 hover:underline">{b.mobile}</a></td>
                  <td data-label="Route" className="pr-3">{b.pickupLocation} <span aria-hidden="true">→</span><span className="sr-only">to</span> {b.dropLocation}<span className="block text-xs text-charcoal-soft">{b.tripType} · {b.passengers} pax</span></td>
                  <td data-label="Journey" className="pr-3">{formatDate(b.journeyDate)}<span className="block text-xs text-charcoal-soft">{b.journeyTime}</span></td>
                  <td data-label="Status" className="pr-3"><StatusBadge status={b.status} /></td>
                  <td data-label="Actions" className="py-1">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {b.status === 'Pending' && <button type="button" title="Confirm booking" aria-label={`Confirm ${b.bookingId}`} onClick={() => changeStatus(b, 'Confirmed')} className="btn btn-primary btn-sm !px-3"><Check size={16} /></button>}
                      {b.status === 'Confirmed' && <button type="button" title="Mark completed" aria-label={`Complete ${b.bookingId}`} onClick={() => changeStatus(b, 'Completed')} className="btn btn-primary btn-sm !px-3"><Flag size={16} /></button>}
                      {['Pending', 'Confirmed'].includes(b.status) && <button type="button" title="Reject or cancel" aria-label={`Cancel ${b.bookingId}`} onClick={() => changeStatus(b, 'Cancelled')} className="btn btn-outline btn-sm !px-3"><X size={16} /></button>}
                      <button type="button" title="View and edit" aria-label={`View ${b.bookingId}`} onClick={() => setEditing(b)} className="btn btn-outline btn-sm !px-3"><Eye size={16} /></button>
                      <button type="button" title="Delete" aria-label={`Delete ${b.bookingId}`} onClick={() => setDeleting(b)} className="btn btn-sm !px-3 text-red-700 hover:bg-red-50"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pagination pagination={state.pagination} onPage={setPage} />
      </div>

      <BookingModal booking={editing} onClose={() => setEditing(null)} onSaved={(msg) => { setEditing(null); setNotice({ error: '', success: msg }); load(); }} />
      <ConfirmDialog open={!!deleting} busy={busy} title="Delete booking?" message={deleting ? `Booking ${deleting.bookingId} for ${deleting.fullName} will be permanently deleted. This cannot be undone.` : ''} onConfirm={doDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}

function BookingModal({ booking, onClose, onSaved }) {
  const [f, setF] = useState(null);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (booking) {
      setF({ ...booking, journeyDate: new Date(booking.journeyDate).toISOString().slice(0, 10) });
      setErr('');
    }
  }, [booking]);
  if (!booking || !f) return null;
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setErr('');
    try {
      const { fullName, mobile, pickupLocation, dropLocation, journeyDate, journeyTime, tripType, passengers, vehiclePreference, additionalRequirements, adminNotes, status } = f;
      await adminApi.updateBooking(booking._id, { fullName, mobile, pickupLocation, dropLocation, journeyDate, journeyTime, tripType, passengers: Number(passengers), vehiclePreference, additionalRequirements, adminNotes, status });
      onSaved(`${booking.bookingId} updated.`);
    } catch (ex) {
      const d = ex.response?.data?.details;
      setErr(d?.length ? d.map((x) => x.message).join(' • ') : errorMessage(ex));
    } finally { setSaving(false); }
  };
  return (
    <Modal open onClose={onClose} title={`Booking ${booking.bookingId}`} wide>
      <form onSubmit={save} className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <a href={telHref(f.mobile)} className="btn btn-outline btn-sm"><Phone size={15} /> Call customer</a>
          <a href={`https://wa.me/91${String(f.mobile).replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${f.fullName}, this is Devi Darshan Taxi Service regarding your booking request ${booking.bookingId}.`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm"><MessageCircle size={15} /> WhatsApp customer</a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Full name" value={f.fullName} onChange={set('fullName')} required />
          <TextField label="Mobile" value={f.mobile} onChange={set('mobile')} required />
          <TextField label="Pickup" value={f.pickupLocation} onChange={set('pickupLocation')} required />
          <TextField label="Drop" value={f.dropLocation} onChange={set('dropLocation')} required />
          <TextField label="Journey date" type="date" value={f.journeyDate} onChange={set('journeyDate')} required />
          <TextField label="Journey time" type="time" value={f.journeyTime} onChange={set('journeyTime')} required />
          <SelectField label="Trip type" value={f.tripType} onChange={set('tripType')} options={TRIP_TYPES} />
          <TextField label="Passengers" type="number" min={1} max={60} value={f.passengers} onChange={set('passengers')} />
          <TextField label="Vehicle preference" value={f.vehiclePreference} onChange={set('vehiclePreference')} />
          <SelectField label="Status" value={f.status} onChange={set('status')} options={STATUSES} />
        </div>
        <TextArea label="Customer requirements" value={f.additionalRequirements} onChange={set('additionalRequirements')} rows={3} />
        <TextArea label="Internal notes (not visible to customer)" value={f.adminNotes} onChange={set('adminNotes')} rows={3} />
        {booking.statusHistory?.length > 0 && (
          <p className="text-xs text-charcoal-soft">History: {booking.statusHistory.map((h) => `${h.status} (${formatDateTime(h.changedAt)})`).join(' → ')}</p>
        )}
        <Notice error={err} />
        <div className="flex justify-end gap-3"><button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Close</button><button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button></div>
      </form>
    </Modal>
  );
}
