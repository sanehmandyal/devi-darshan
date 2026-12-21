import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminApi } from '../adminApi';
import { errorMessage } from '../../services/api';
import { EmptyState, ErrorState, Loading } from '../../components/States';
import Modal from '../../components/Modal';
import { Checkbox, ConfirmDialog, ImageInput, Notice, PageTitle, SelectField, TextArea, TextField } from '../components/ui';

/**
 * Generic list + create/edit/delete manager.
 * fields: [{ name, label, type: text|textarea|number|checkbox|select|image, options?, hint? }]
 */
export default function CrudManager({ title, subtitle, path, fields, blank, itemTitle, itemSubtitle, imageFolder, singular }) {
  const [state, setState] = useState({ loading: true, error: '', data: [] });
  const [editing, setEditing] = useState(null); // null | {…item}
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState({ error: '', success: '' });

  const load = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    adminApi.list(path).then((r) => setState({ loading: false, error: '', data: r.data })).catch((e) => setState((s) => ({ ...s, loading: false, error: errorMessage(e) })));
  }, [path]);
  useEffect(load, [load]);

  const doDelete = async () => {
    try { await adminApi.remove(path, deleting._id); setNotice({ error: '', success: `${singular} deleted.` }); load(); }
    catch (e) { setNotice({ error: errorMessage(e), success: '' }); }
    setDeleting(null);
  };

  return (
    <>
      <PageTitle title={title} text={subtitle}><button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing({ ...blank })}><Plus size={16} /> Add {singular}</button></PageTitle>
      <Notice {...notice} />
      <div className="mt-4 rounded-md border border-sand-dark/60 bg-white">
        {state.loading ? <Loading /> : state.error ? <ErrorState message={state.error} onRetry={load} /> : !state.data.length ? <EmptyState title={`No ${title.toLowerCase()} yet`}><button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing({ ...blank })}>Add {singular}</button></EmptyState> : (
          <ul className="divide-y divide-sand">
            {state.data.map((it) => (
              <li key={it._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  {it.image?.url && <img src={it.image.url} alt="" className="h-12 w-16 shrink-0 rounded object-cover" />}
                  <div className="min-w-0"><p className="truncate font-semibold">{itemTitle(it)} {it.isActive === false && <span className="ml-1 rounded bg-sand px-2 py-0.5 text-xs">Hidden</span>}</p>{itemSubtitle && <p className="truncate text-sm text-charcoal-soft">{itemSubtitle(it)}</p>}</div>
                </div>
                <div className="flex gap-2">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing({ ...blank, ...it })}><Pencil size={15} /> Edit</button>
                  <button type="button" className="btn btn-sm text-red-700 hover:bg-red-50" aria-label={`Delete ${itemTitle(it)}`} onClick={() => setDeleting(it)}><Trash2 size={15} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {editing && <EditModal key={editing._id || 'new'} item={editing} fields={fields} path={path} singular={singular} imageFolder={imageFolder} onClose={() => setEditing(null)} onSaved={(m) => { setEditing(null); setNotice({ error: '', success: m }); load(); }} />}
      <ConfirmDialog open={!!deleting} title={`Delete ${singular}?`} message={deleting ? `"${itemTitle(deleting)}" will be permanently deleted from the website.` : ''} onConfirm={doDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}

function EditModal({ item, fields, path, singular, imageFolder, onClose, onSaved }) {
  const [f, setF] = useState(item);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const isNew = !item._id;

  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setErr('');
    try {
      const body = {};
      fields.forEach((fl) => { body[fl.name] = fl.type === 'number' ? Number(f[fl.name] || 0) : f[fl.name]; });
      if (isNew) await adminApi.create(path, body); else await adminApi.update(path, item._id, body);
      onSaved(`${singular} ${isNew ? 'created' : 'updated'}.`);
    } catch (ex) {
      const d = ex.response?.data?.details;
      setErr(d?.length ? d.map((x) => x.message).join(' • ') : errorMessage(ex));
    } finally { setSaving(false); }
  };

  return (
    <Modal open onClose={onClose} title={`${isNew ? 'Add' : 'Edit'} ${singular}`} wide>
      <form onSubmit={save} className="space-y-4">
        {fields.map((fl) => {
          const v = f[fl.name];
          if (fl.type === 'textarea') return <TextArea key={fl.name} label={fl.label} hint={fl.hint} value={v} onChange={set(fl.name)} />;
          if (fl.type === 'checkbox') return <Checkbox key={fl.name} label={fl.label} hint={fl.hint} checked={v} onChange={set(fl.name)} />;
          if (fl.type === 'select') return <SelectField key={fl.name} label={fl.label} hint={fl.hint} value={v} onChange={set(fl.name)} options={fl.options} />;
          if (fl.type === 'image') {
            const img = v || {};
            return (
              <div key={fl.name} className="space-y-3 rounded-md border border-sand-dark/60 p-3">
                <ImageInput label={fl.label} url={img.url} publicId={img.publicId} folder={imageFolder} onChange={(x) => set(fl.name)({ ...img, ...x })} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField label="Image description (alt text)" value={img.alt} onChange={(a) => set(fl.name)({ ...img, alt: a })} hint="Describe the photo for accessibility and SEO." />
                  {fl.credit && <TextField label="Photo credit / licence" value={img.credit} onChange={(a) => set(fl.name)({ ...img, credit: a })} hint="Photographer and licence, if required." />}
                </div>
              </div>
            );
          }
          return <TextField key={fl.name} label={fl.label} hint={fl.hint} type={fl.type === 'number' ? 'number' : 'text'} value={v} onChange={set(fl.name)} />;
        })}
        <Notice error={err} />
        <div className="flex justify-end gap-3"><button type="button" className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></div>
      </form>
    </Modal>
  );
}
