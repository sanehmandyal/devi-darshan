import { useEffect, useState, useCallback } from 'react';
import { Loader2, Search, Upload, Check } from 'lucide-react';
import Modal from '../../components/Modal';
import { adminApi } from '../adminApi';
import { errorMessage } from '../../services/api';

export default function MediaPickerModal({ open, onClose, onSelect, folder = 'site' }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState('');
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    if (!open) return;
    setLoading(true);
    setErr('');
    adminApi
      .mediaList({ q, limit: 48 })
      .then((r) => setItems(r.data || []))
      .catch((e) => setErr(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [open, q]);

  useEffect(() => {
    load();
  }, [load]);

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setUploading(true);
    setErr('');
    try {
      const res = await adminApi.uploadMultiple(files, folder);
      if (res.data?.length === 1) {
        onSelect({ url: res.data[0].url, publicId: res.data[0].publicId || '', alt: res.data[0].alt || '' });
        onClose();
        return;
      }
      load();
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Media Library">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-soft" />
            <input
              className="field !py-2 !pl-9 text-sm"
              placeholder="Search uploaded images..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <label className="btn btn-primary btn-sm cursor-pointer">
            {uploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
            {uploading ? 'Uploading...' : 'Upload'}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
              className="sr-only"
              onChange={(e) => handleFiles(e.target.files)}
              disabled={uploading}
            />
          </label>
        </div>

        {err && <p className="error-text">{err}</p>}

        {loading ? (
          <div className="flex justify-center py-10 text-charcoal-soft">
            <Loader2 className="animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <p className="py-8 text-center text-sm text-charcoal-soft">No uploaded images yet. Upload an image above.</p>
        ) : (
          <div className="grid max-h-80 grid-cols-3 gap-3 overflow-y-auto pr-1 sm:grid-cols-4">
            {items.map((it) => (
              <button
                key={it._id}
                type="button"
                onClick={() => {
                  onSelect({ url: it.url, publicId: it.publicId || '', alt: it.alt || it.title || '' });
                  onClose();
                }}
                className="group relative overflow-hidden rounded-lg border border-sand-dark bg-sand/30 text-left transition hover:border-forest-700 hover:shadow"
              >
                <img src={it.url} alt={it.alt || it.title} className="aspect-square w-full object-cover" />
                <span className="absolute right-1.5 top-1.5 hidden rounded-full bg-forest-700 p-1 text-white group-hover:block">
                  <Check size={12} />
                </span>
                <span className="block truncate bg-white px-2 py-1 text-[11px] font-medium text-charcoal">
                  {it.title || it.originalName}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
