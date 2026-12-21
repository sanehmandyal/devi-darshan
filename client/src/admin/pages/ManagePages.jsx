import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, Globe, GripVertical, Monitor, Pencil, Plus, Smartphone, Trash2 } from 'lucide-react';
import { adminApi } from '../adminApi';
import { errorMessage } from '../../services/api';
import { EmptyState, ErrorState, Loading } from '../../components/States';
import Modal from '../../components/Modal';
import RichTextEditor from '../components/RichTextEditor';
import { Checkbox, ConfirmDialog, ImageInput, Notice, PageTitle, SelectField, TextArea, TextField } from '../components/ui';

const blankSection = (order = 0) => ({
  id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  type: 'content',
  layout: 'default',
  visible: true,
  order,
  heading: '',
  subheading: '',
  bodyHtml: '',
  image: { url: '', publicId: '', alt: '' },
  ctaLabel: '',
  ctaLink: '',
});

const blankPage = {
  title: '',
  slug: '',
  status: 'draft',
  navLabel: '',
  showInNav: false,
  sections: [blankSection(0)],
  faqs: [],
  geoSummary: '',
  aeoAnswer: '',
  seo: {
    title: '',
    description: '',
    focusKeyword: '',
    secondaryKeywords: '',
    canonicalUrl: '',
    robots: 'index, follow',
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    schemaType: 'WebPage',
  },
};

export default function ManagePages() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState({ error: '', success: '' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [previewMode, setPreviewMode] = useState(null); // null | 'desktop' | 'mobile'
  const [dragIdx, setDragIdx] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi
      .list('pages')
      .then((r) => setPages(r.data || []))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const notifySiteUpdated = () => {
    try { new BroadcastChannel('site-updated').postMessage({ at: Date.now() }); } catch { /* ignore */ }
  };

  const savePage = async (statusOverride) => {
    setSaving(true);
    setNotice({ error: '', success: '' });
    try {
      const payload = {
        ...editing,
        status: statusOverride || editing.status,
        sections: (editing.sections || []).map((s, idx) => ({ ...s, order: idx })),
      };
      if (editing._id) {
        await adminApi.update('pages', editing._id, payload);
      } else {
        await adminApi.create('pages', payload);
      }
      setEditing(null);
      setNotice({ error: '', success: `Page ${payload.status === 'published' ? 'published' : 'saved as draft'}.` });
      notifySiteUpdated();
      load();
    } catch (e) {
      setNotice({ error: errorMessage(e), success: '' });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await adminApi.remove('pages', deleting._id);
      setDeleting(null);
      setNotice({ error: '', success: 'Page deleted.' });
      notifySiteUpdated();
      load();
    } catch (e) {
      setNotice({ error: errorMessage(e), success: '' });
    } finally {
      setSaving(false);
    }
  };

  const updateSection = (idx, patch) => {
    setEditing((p) => ({
      ...p,
      sections: p.sections.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const moveSection = (from, to) => {
    setEditing((p) => {
      const arr = [...p.sections];
      if (to < 0 || to >= arr.length) return p;
      const [item] = arr.splice(from, 1);
      arr.splice(to, 0, item);
      return { ...p, sections: arr.map((s, i) => ({ ...s, order: i })) };
    });
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Page Builder" text="Create custom pages, add/reorder sections, format rich text, configure SEO/GEO/AEO, and preview before publishing." />
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing(structuredClone(blankPage))}>
          <Plus size={16} /> New page
        </button>
      </div>

      <div className="mb-4"><Notice {...notice} /></div>

      {error ? <ErrorState message={error} onRetry={load} /> : loading ? <Loading /> : pages.length === 0 ? (
        <EmptyState title="No custom pages yet" text="Create a new page for special tours, seasonal offers, or local guides." />
      ) : (
        <ul className="divide-y divide-sand rounded-xl border border-sand-dark/60 bg-white">
          {pages.map((p) => (
            <li key={p._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-forest-900">{p.title}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.status === 'published' ? 'bg-green-100 text-green-900' : 'bg-amber-100 text-amber-900'}`}>
                    {p.status}
                  </span>
                </div>
                <p className="text-sm text-charcoal-soft">/p/{p.slug} &middot; {p.sections?.length || 0} sections</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.status === 'published' && (
                  <a href={`/p/${p.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                    <Globe size={15} /> View
                  </a>
                )}
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(structuredClone(p))}>
                  <Pencil size={15} /> Edit
                </button>
                <button type="button" className="btn btn-sm text-red-700 hover:bg-red-50" onClick={() => setDeleting(p)} aria-label="Delete page">
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? `Edit page: ${editing.title}` : 'Create new page'}>
        {editing && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Page title" value={editing.title} onChange={(v) => setEditing({ ...editing, title: v })} />
              <TextField label="URL slug (e.g. char-dham-tour)" value={editing.slug} onChange={(v) => setEditing({ ...editing, slug: v })} hint="Auto-generated if blank." />
              <TextField label="Navigation label (optional)" value={editing.navLabel} onChange={(v) => setEditing({ ...editing, navLabel: v })} />
              <SelectField label="Status" value={editing.status} onChange={(v) => setEditing({ ...editing, status: v })} options={['draft', 'published']} />
            </div>
            <Checkbox label="Show in header navigation" checked={editing.showInNav} onChange={(v) => setEditing({ ...editing, showInNav: v })} />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Sections (drag or use arrows to reorder)</h3>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing({ ...editing, sections: [...editing.sections, blankSection(editing.sections.length)] })}>
                  <Plus size={15} /> Add section
                </button>
              </div>

              {editing.sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => { if (dragIdx !== null && dragIdx !== idx) moveSection(dragIdx, idx); setDragIdx(null); }}
                  className="space-y-3 rounded-xl border border-sand-dark bg-cream-50/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-semibold text-forest-800">
                      <GripVertical size={16} className="cursor-grab text-charcoal-soft" /> Section {idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button type="button" className="rounded p-1 hover:bg-sand" onClick={() => moveSection(idx, idx - 1)} disabled={idx === 0} aria-label="Move up"><ArrowUp size={15} /></button>
                      <button type="button" className="rounded p-1 hover:bg-sand" onClick={() => moveSection(idx, idx + 1)} disabled={idx === editing.sections.length - 1} aria-label="Move down"><ArrowDown size={15} /></button>
                      <button type="button" className="rounded p-1 text-red-700 hover:bg-red-50" onClick={() => setEditing({ ...editing, sections: editing.sections.filter((_, i) => i !== idx) })} aria-label="Remove section"><Trash2 size={15} /></button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <SelectField label="Type" value={sec.type} onChange={(v) => updateSection(idx, { type: v })} options={['hero', 'content', 'cta', 'gallery', 'faq']} />
                    <SelectField label="Layout" value={sec.layout} onChange={(v) => updateSection(idx, { layout: v })} options={['default', 'split-left', 'split-right', 'centered', 'banner']} />
                    <div className="flex items-end pb-1">
                      <Checkbox label="Visible" checked={sec.visible} onChange={(v) => updateSection(idx, { visible: v })} />
                    </div>
                  </div>
                  <TextField label="Heading" value={sec.heading} onChange={(v) => updateSection(idx, { heading: v })} />
                  <TextField label="Subheading" value={sec.subheading} onChange={(v) => updateSection(idx, { subheading: v })} />
                  <RichTextEditor label="Body content" value={sec.bodyHtml} onChange={(v) => updateSection(idx, { bodyHtml: v })} />
                  <ImageInput label="Section image" url={sec.image?.url} onChange={(x) => updateSection(idx, { image: { ...(sec.image || {}), ...x } })} folder="pages" />
                  <TextField label="Image ALT text" value={sec.image?.alt} onChange={(v) => updateSection(idx, { image: { ...(sec.image || {}), alt: v } })} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <TextField label="CTA button text" value={sec.ctaLabel} onChange={(v) => updateSection(idx, { ctaLabel: v })} />
                    <TextField label="CTA link (e.g. /book-taxi)" value={sec.ctaLink} onChange={(v) => updateSection(idx, { ctaLink: v })} />
                  </div>
                </div>
              ))}
            </div>

            <fieldset className="space-y-3 rounded-xl border border-sand-dark/60 p-4">
              <legend className="px-1 font-semibold text-forest-800">SEO, GEO &amp; AEO Settings</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField label="SEO Title" maxLength={70} value={editing.seo?.title} onChange={(v) => setEditing({ ...editing, seo: { ...editing.seo, title: v } })} />
                <TextField label="Focus keyword" value={editing.seo?.focusKeyword} onChange={(v) => setEditing({ ...editing, seo: { ...editing.seo, focusKeyword: v } })} />
              </div>
              <TextArea label="Meta description" rows={2} maxLength={170} value={editing.seo?.description} onChange={(v) => setEditing({ ...editing, seo: { ...editing.seo, description: v } })} />
              <TextField label="Secondary keywords" value={editing.seo?.secondaryKeywords} onChange={(v) => setEditing({ ...editing, seo: { ...editing.seo, secondaryKeywords: v } })} />
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField label="Canonical URL (optional)" value={editing.seo?.canonicalUrl} onChange={(v) => setEditing({ ...editing, seo: { ...editing.seo, canonicalUrl: v } })} />
                <SelectField label="Schema type" value={editing.seo?.schemaType} onChange={(v) => setEditing({ ...editing, seo: { ...editing.seo, schemaType: v } })} options={['WebPage', 'Article', 'Service', 'FAQPage']} />
              </div>
              <TextArea label="GEO summary (factual context for AI engines)" rows={2} value={editing.geoSummary} onChange={(v) => setEditing({ ...editing, geoSummary: v })} />
              <TextArea label="AEO direct answer snippet" rows={2} value={editing.aeoAnswer} onChange={(v) => setEditing({ ...editing, aeoAnswer: v })} />
            </fieldset>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex gap-2">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreviewMode('desktop')}><Monitor size={15} /> Preview Desktop</button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreviewMode('mobile')}><Smartphone size={15} /> Mobile</button>
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn btn-outline btn-sm" disabled={saving} onClick={() => savePage('draft')}>Save Draft</button>
                <button type="button" className="btn btn-primary btn-sm" disabled={saving} onClick={() => savePage('published')}><Eye size={15} /> {saving ? 'Saving...' : 'Publish'}</button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!previewMode} onClose={() => setPreviewMode(null)} title={`Page Preview (${previewMode})`}>
        {editing && (
          <div className={`mx-auto overflow-hidden rounded-xl border border-sand-dark bg-cream-50 p-4 ${previewMode === 'mobile' ? 'max-w-sm' : 'w-full'}`}>
            <h2 className="text-2xl font-semibold text-forest-900">{editing.title || 'Untitled page'}</h2>
            <div className="mt-4 space-y-6">
              {(editing.sections || []).filter((s) => s.visible).map((s) => (
                <div key={s.id} className="rounded-xl border border-sand-dark/60 bg-white p-4">
                  {s.heading && <h3 className="text-xl font-semibold">{s.heading}</h3>}
                  {s.subheading && <p className="mt-1 text-sm text-charcoal-soft">{s.subheading}</p>}
                  {s.image?.url && <img src={s.image.url} alt={s.image.alt || s.heading} className="mt-3 max-h-56 w-full rounded-lg object-cover" />}
                  {s.bodyHtml && <div className="prose-plain mt-3 text-sm" dangerouslySetInnerHTML={{ __html: s.bodyHtml }} />}
                  {s.ctaLabel && <span className="btn btn-primary btn-sm mt-3 inline-flex">{s.ctaLabel}</span>}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!deleting} title="Delete page?" message={`Delete "${deleting?.title}"?`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} busy={saving} />
    </>
  );
}
