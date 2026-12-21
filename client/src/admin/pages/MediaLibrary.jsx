import { useCallback, useEffect, useState } from 'react';
import { Copy, Check, Loader2, Pencil, RefreshCw, Search, Trash2, Upload } from 'lucide-react';
import { adminApi } from '../adminApi';
import { errorMessage } from '../../services/api';
import { EmptyState, ErrorState, Loading } from '../../components/States';
import Modal from '../../components/Modal';
import { ConfirmDialog, Notice, PageTitle, Pagination, SelectField, TextArea, TextField } from '../components/ui';
import { formatDate } from '../../utils/format';

const FOLDERS = ['all', 'site', 'services', 'destinations', 'vehicles', 'gallery', 'pages', 'testimonials', 'banners'];
const FORMATS = ['all', 'jpeg', 'png', 'webp', 'avif', 'svg'];

export default function MediaLibrary() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [folder, setFolder] = useState('all');
  const [format, setFormat] = useState('all');
  const [uploadFolder, setUploadFolder] = useState('site');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState({ error: '', success: '' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [copiedId, setCopiedId] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi
      .mediaList({ page, q, folder, format, limit: 24 })
      .then((r) => {
        setItems(r.data || []);
        setPagination(r.pagination);
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [page, q, folder, format]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setUploading(true);
    setNotice({ error: '', success: '' });
    try {
      await adminApi.uploadMultiple(files, uploadFolder);
      setNotice({ error: '', success: `Uploaded ${files.length} image${files.length > 1 ? 's' : ''} permanently.` });
      setPage(1);
      load();
    } catch (e) {
      setNotice({ error: errorMessage(e), success: '' });
    } finally {
      setUploading(false);
    }
  };

  const handleReplace = async (id, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setNotice({ error: '', success: '' });
    try {
      await adminApi.mediaReplace(id, file);
      setNotice({ error: '', success: 'Image replaced.' });
      load();
    } catch (ex) {
      setNotice({ error: errorMessage(ex), success: '' });
    }
  };

  const saveMeta = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.mediaUpdate(editing._id, {
        title: editing.title,
        alt: editing.alt,
        description: editing.description,
        folder: editing.folder,
      });
      setEditing(null);
      setNotice({ error: '', success: 'Image details saved.' });
      load();
    } catch (ex) {
      setNotice({ error: errorMessage(ex), success: '' });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await adminApi.mediaDelete(deleting._id);
      setDeleting(null);
      setNotice({ error: '', success: 'Image deleted.' });
      load();
    } catch (ex) {
      setNotice({ error: errorMessage(ex), success: '' });
    } finally {
      setSaving(false);
    }
  };

  const copyUrl = (it) => {
    navigator.clipboard?.writeText(it.url);
    setCopiedId(it._id);
    setTimeout(() => setCopiedId(''), 1500);
  };

  const formatBytes = (b) => (b > 1024 * 1024 ? `${(b / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`);

  return (
    <>
      <PageTitle title="Media Library" text="Upload, organize, replace, and reuse permanent images across your website." />

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer?.files); }}
        className={`mb-6 rounded-2xl border-2 border-dashed p-6 text-center transition ${dragOver ? 'border-forest-700 bg-forest-50' : 'border-sand-dark bg-white'}`}
      >
        <div className="mx-auto flex max-w-xl flex-col items-center gap-3">
          <Upload size={28} className="text-forest-700" />
          <p className="font-semibold text-forest-900">Drag &amp; drop images here, or select multiple files</p>
          <p className="text-xs text-charcoal-soft">Supports JPG, JPEG, PNG, WebP, AVIF, and sanitized SVG (max 5 MB each). Stored permanently.</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <select aria-label="Upload folder" className="field !w-auto !py-2 text-sm" value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value)}>
              {FOLDERS.filter((f) => f !== 'all').map((f) => <option key={f} value={f}>Folder: {f}</option>)}
            </select>
            <label className="btn btn-primary btn-sm cursor-pointer">
              {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
              {uploading ? 'Uploading...' : 'Select images'}
              <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml" className="sr-only" onChange={(e) => handleUpload(e.target.files)} disabled={uploading} />
            </label>
          </div>
        </div>
      </div>

      <div className="mb-4"><Notice {...notice} /></div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-soft" />
          <input className="field !py-2 !pl-9 text-sm" placeholder="Search by name, title, or ALT text..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        </div>
        <select aria-label="Filter folder" className="field !w-auto !py-2 text-sm" value={folder} onChange={(e) => { setFolder(e.target.value); setPage(1); }}>
          {FOLDERS.map((f) => <option key={f} value={f}>{f === 'all' ? 'All folders' : f}</option>)}
        </select>
        <select aria-label="Filter format" className="field !w-auto !py-2 text-sm" value={format} onChange={(e) => { setFormat(e.target.value); setPage(1); }}>
          {FORMATS.map((f) => <option key={f} value={f}>{f === 'all' ? 'All formats' : f.toUpperCase()}</option>)}
        </select>
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : loading ? <Loading /> : items.length === 0 ? (
        <EmptyState title="No images found" text="Upload images above to build your permanent Media Library." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
            {items.map((it) => (
              <div key={it._id} className="flex flex-col overflow-hidden rounded-xl border border-sand-dark/60 bg-white shadow-sm">
                <div className="relative aspect-[4/3] bg-sand/40">
                  <img src={it.url} alt={it.alt || it.title} className="h-full w-full object-cover" />
                  <span className="absolute left-2 top-2 rounded-full bg-forest-900/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-cream">
                    {it.mimeType?.split('/')[1]?.replace('+xml', '')}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-3 text-sm">
                  <p className="truncate font-semibold text-forest-900">{it.title || it.originalName}</p>
                  <p className="mt-0.5 truncate text-xs text-charcoal-soft">ALT: {it.alt || 'Not set'}</p>
                  <p className="mt-1 text-xs text-charcoal-soft">{it.folder} &middot; {formatBytes(it.size)} &middot; {formatDate(it.createdAt)}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5 pt-1">
                    <button type="button" className="btn btn-outline btn-sm !min-h-8 !px-2.5 text-xs" onClick={() => setEditing({ ...it })}><Pencil size={13} /> Edit</button>
                    <label className="btn btn-outline btn-sm !min-h-8 cursor-pointer !px-2.5 text-xs">
                      <RefreshCw size={13} /> Replace
                      <input type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml" className="sr-only" onChange={(e) => handleReplace(it._id, e)} />
                    </label>
                    <button type="button" className="btn btn-outline btn-sm !min-h-8 !px-2.5 text-xs" onClick={() => copyUrl(it)}>
                      {copiedId === it._id ? <Check size={13} /> : <Copy size={13} />} {copiedId === it._id ? 'Copied' : 'URL'}
                    </button>
                    <button type="button" className="btn btn-sm !min-h-8 !px-2.5 text-xs text-red-700 hover:bg-red-50" onClick={() => setDeleting(it)} aria-label="Delete image"><Trash2 size={13} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination pagination={pagination} onPage={setPage} />
        </>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit image details">
        {editing && (
          <form onSubmit={saveMeta} className="space-y-4">
            <img src={editing.url} alt={editing.alt || editing.title} className="h-40 w-full rounded-lg object-cover" />
            <TextField label="Title" value={editing.title} onChange={(v) => setEditing({ ...editing, title: v })} />
            <TextField label="ALT text (SEO & Accessibility)" value={editing.alt} onChange={(v) => setEditing({ ...editing, alt: v })} />
            <TextArea label="Description" rows={2} value={editing.description} onChange={(v) => setEditing({ ...editing, description: v })} />
            <SelectField label="Folder" value={editing.folder} onChange={(v) => setEditing({ ...editing, folder: v })} options={FOLDERS.filter((f) => f !== 'all')} />
            <div className="flex justify-end gap-3">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete image?"
        message={deleting ? `Permanently delete "${deleting.title || deleting.originalName}"? Any page using this URL will lose the image.` : ''}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
        busy={saving}
      />
    </>
  );
}
