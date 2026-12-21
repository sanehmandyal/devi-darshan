import { useCallback, useEffect, useState } from 'react';
import { Phone, Trash2, CheckCheck, Eye } from 'lucide-react';
import { adminApi } from '../adminApi';
import { errorMessage } from '../../services/api';
import { EmptyState, ErrorState, Loading } from '../../components/States';
import { ConfirmDialog, Notice, PageTitle, Pagination, SelectField, StatusBadge } from '../components/ui';
import { formatDateTime } from '../../utils/format';
import { telHref } from '../../utils/contact';

export default function Enquiries() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, error: '', data: [], pagination: null });
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState({ error: '', success: '' });

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    adminApi.enquiries({ status: status || undefined, page, limit: 15 })
      .then((r) => setState({ loading: false, error: '', data: r.data, pagination: r.pagination }))
      .catch((e) => setState((s) => ({ ...s, loading: false, error: errorMessage(e) })));
  }, [status, page]);
  useEffect(load, [load]);

  const mark = async (e, s) => {
    try { await adminApi.setEnquiryStatus(e._id, s); load(); } catch (ex) { setNotice({ error: errorMessage(ex), success: '' }); }
  };
  const doDelete = async () => {
    try { await adminApi.deleteEnquiry(deleting._id); setNotice({ error: '', success: 'Enquiry deleted.' }); load(); }
    catch (ex) { setNotice({ error: errorMessage(ex), success: '' }); }
    setDeleting(null);
  };

  return (
    <>
      <PageTitle title="Enquiries" text="Messages from the contact form and destination enquiry buttons." />
      <div className="mb-4 max-w-xs"><SelectField label="Status" value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[{ value: '', label: 'All' }, 'New', 'Read', 'Resolved']} /></div>
      <Notice {...notice} />
      <div className="mt-4 space-y-3">
        {state.loading && !state.data.length ? <Loading /> : state.error ? <ErrorState message={state.error} onRetry={load} /> : !state.data.length ? <EmptyState title="No enquiries" /> : state.data.map((e) => (
          <article key={e._id} className="rounded-md border border-sand-dark/60 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div><h2 className="font-sans text-lg font-semibold">{e.name}</h2><p className="text-sm text-charcoal-soft"><a href={telHref(e.mobile)} className="font-semibold text-forest-700 hover:underline">{e.mobile}</a>{e.email && <> · <a href={`mailto:${e.email}`} className="hover:underline">{e.email}</a></>}</p></div>
              <StatusBadge status={e.status} />
            </div>
            {(e.subject || e.destination) && <p className="mt-2 text-sm font-semibold text-forest-800">{e.subject}{e.destination && !e.subject?.includes(e.destination.name) ? ` (${e.destination.name})` : ''}</p>}
            <p className="mt-2 whitespace-pre-wrap text-charcoal-soft">{e.message}</p>
            <p className="mt-2 text-xs text-charcoal-soft">{formatDateTime(e.createdAt)}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={telHref(e.mobile)} className="btn btn-outline btn-sm"><Phone size={15} /> Call</a>
              {e.status === 'New' && <button type="button" className="btn btn-outline btn-sm" onClick={() => mark(e, 'Read')}><Eye size={15} /> Mark read</button>}
              {e.status !== 'Resolved' && <button type="button" className="btn btn-primary btn-sm" onClick={() => mark(e, 'Resolved')}><CheckCheck size={15} /> Resolve</button>}
              <button type="button" className="btn btn-sm text-red-700 hover:bg-red-50" onClick={() => setDeleting(e)}><Trash2 size={15} /> Delete</button>
            </div>
          </article>
        ))}
      </div>
      <Pagination pagination={state.pagination} onPage={setPage} />
      <ConfirmDialog open={!!deleting} title="Delete enquiry?" message="This enquiry will be permanently deleted." onConfirm={doDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}
