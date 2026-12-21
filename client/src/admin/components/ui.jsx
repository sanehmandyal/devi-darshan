import { useState } from 'react';
import { FolderOpen, Loader2, Upload, X } from 'lucide-react';
import Modal from '../../components/Modal';
import { Alert } from '../../components/States';
import { adminApi } from '../adminApi';
import { errorMessage } from '../../services/api';
import MediaPickerModal from './MediaPickerModal';

export const STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-900',
  Confirmed: 'bg-blue-100 text-blue-900',
  Completed: 'bg-green-100 text-green-900',
  Cancelled: 'bg-red-100 text-red-900',
  New: 'bg-amber-100 text-amber-900',
  Read: 'bg-sky-100 text-sky-900',
  Resolved: 'bg-green-100 text-green-900',
};
export const StatusBadge = ({ status }) => (
  <span className={`inline-block rounded px-2.5 py-1 text-xs font-bold ${STATUS_STYLES[status] || 'bg-sand'}`}>{status}</span>
);

export function Field({ label, hint, children, htmlFor }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-charcoal-soft">{hint}</p>}
    </div>
  );
}

export const TextField = ({ label, value, onChange, hint, type = 'text', ...rest }) => {
  const id = `f-${label.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <input id={id} type={type} className="field" value={value ?? ''} onChange={(e) => onChange(type === 'number' ? e.target.value : e.target.value)} {...rest} />
    </Field>
  );
};
export const TextArea = ({ label, value, onChange, hint, rows = 4, ...rest }) => {
  const id = `f-${label.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <textarea id={id} rows={rows} className="field" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
    </Field>
  );
};
export const SelectField = ({ label, value, onChange, options, hint }) => {
  const id = `f-${label.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <select id={id} className="field" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
      </select>
    </Field>
  );
};
export const Checkbox = ({ label, checked, onChange, hint }) => (
  <label className="flex cursor-pointer items-start gap-3 py-1">
    <input type="checkbox" className="mt-1 h-5 w-5 accent-forest-700" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
    <span><span className="font-semibold text-forest-800">{label}</span>{hint && <span className="block text-xs text-charcoal-soft">{hint}</span>}</span>
  </label>
);

export function ConfirmDialog({ open, title = 'Are you sure?', message, confirmLabel = 'Delete', onConfirm, onCancel, busy }) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="text-charcoal-soft">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="button" className="btn btn-danger btn-sm" onClick={onConfirm} disabled={busy}>{busy ? 'Working...' : confirmLabel}</button>
      </div>
    </Modal>
  );
}

export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.pages <= 1) return null;
  return (
    <div className="mt-5 flex items-center justify-between gap-3 text-sm">
      <span className="text-charcoal-soft">Page {pagination.page} of {pagination.pages} ({pagination.total} total)</span>
      <div className="flex gap-2">
        <button type="button" className="btn btn-outline btn-sm" disabled={pagination.page <= 1} onClick={() => onPage(pagination.page - 1)}>Previous</button>
        <button type="button" className="btn btn-outline btn-sm" disabled={pagination.page >= pagination.pages} onClick={() => onPage(pagination.page + 1)}>Next</button>
      </div>
    </div>
  );
}

// Upload to persistent Media Library (MongoDB or Cloudinary), drag-and-drop, pick from library, or paste URL.
export function ImageInput({ label = 'Image', url, publicId, onChange, folder = 'site' }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const uploadFile = async (file) => {
    if (!file) return;
    setBusy(true);
    setErr('');
    try {
      const r = await adminApi.upload(file, folder);
      onChange({ url: r.url, publicId: r.publicId || '' });
    } catch (ex) {
      setErr(errorMessage(ex));
    } finally {
      setBusy(false);
    }
  };

  const upload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    uploadFile(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    uploadFile(file);
  };

  return (
    <div>
      <span className="label">{label}</span>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`flex flex-col gap-3 rounded-xl border p-3 transition sm:flex-row sm:items-start ${dragOver ? 'border-forest-700 bg-forest-50/60' : 'border-sand-dark/60 bg-cream-50/40'}`}
      >
        {url ? (
          <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-lg border border-sand-dark bg-sand">
            <img src={url} alt="Preview" className="h-full w-full object-cover" />
            <button type="button" aria-label="Remove image" onClick={() => onChange({ url: '', publicId: '' })} className="absolute right-1 top-1 rounded bg-charcoal/75 p-1 text-white hover:bg-red-700"><X size={14} /></button>
          </div>
        ) : (
          <div className="flex h-24 w-32 shrink-0 items-center justify-center rounded-lg border border-dashed border-sand-dark text-center text-xs text-charcoal-soft">
            Drop image here
          </div>
        )}
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <label className="btn btn-outline btn-sm cursor-pointer">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} {busy ? 'Uploading...' : 'Upload file'}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml" className="sr-only" onChange={upload} disabled={busy} />
            </label>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPickerOpen(true)}>
              <FolderOpen size={16} /> Media Library
            </button>
          </div>
          <input className="field !py-2 text-sm" placeholder="...or paste an image URL (https:// or /images/...)" value={url || ''} onChange={(e) => onChange({ url: e.target.value, publicId: '' })} aria-label={`${label} URL`} />
          {err && <p className="error-text" role="alert">{err}</p>}
          <p className="text-xs text-charcoal-soft">Supports JPG, PNG, WebP, AVIF, SVG (max 5 MB). Drag &amp; drop or choose from Media Library.</p>
        </div>
      </div>
      <MediaPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} folder={folder} onSelect={(sel) => onChange({ url: sel.url, publicId: sel.publicId || '' })} />
    </div>
  );
}

export const PageTitle = ({ title, children, text }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div><h1 className="text-3xl font-semibold">{title}</h1>{text && <p className="mt-1 text-charcoal-soft">{text}</p>}</div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

export const Notice = ({ error, success }) => (
  <>
    {error && <Alert>{error}</Alert>}
    {success && <Alert type="success">{success}</Alert>}
  </>
);
