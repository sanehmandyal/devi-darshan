import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Shield } from 'lucide-react';
import { adminApi } from '../adminApi';
import { errorMessage } from '../../services/api';
import { ErrorState, Loading } from '../../components/States';
import Modal from '../../components/Modal';
import { ConfirmDialog, Notice, PageTitle, SelectField, TextField } from '../components/ui';
import { useAuth } from '../AuthContext';

export default function ManageUsers() {
  const { admin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState({ error: '', success: '' });
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'admin' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi
      .users()
      .then((r) => setUsers(r.data || []))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice({ error: '', success: '' });
    try {
      await adminApi.createUser(form);
      setCreating(false);
      setForm({ name: '', email: '', password: '', role: 'admin' });
      setNotice({ error: '', success: 'Admin user created.' });
      load();
    } catch (ex) {
      setNotice({ error: errorMessage(ex), success: '' });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u) => {
    setNotice({ error: '', success: '' });
    try {
      await adminApi.updateUser(u._id, { isActive: !u.isActive });
      load();
    } catch (ex) {
      setNotice({ error: errorMessage(ex), success: '' });
    }
  };

  const confirmDelete = async () => {
    setSaving(true);
    try {
      await adminApi.deleteUser(deleting._id);
      setDeleting(null);
      setNotice({ error: '', success: 'Admin user deleted.' });
      load();
    } catch (ex) {
      setNotice({ error: errorMessage(ex), success: '' });
    } finally {
      setSaving(false);
    }
  };

  if (admin?.role !== 'superadmin') {
    return <ErrorState message="Only superadmins can manage admin users." />;
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Admin Users" text="Manage staff and owner accounts with role-based access." />
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setCreating(true)}>
          <Plus size={16} /> Add admin
        </button>
      </div>

      <div className="mb-4"><Notice {...notice} /></div>

      {error ? <ErrorState message={error} onRetry={load} /> : loading ? <Loading /> : (
        <ul className="divide-y divide-sand rounded-xl border border-sand-dark/60 bg-white">
          {users.map((u) => (
            <li key={u._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="flex items-center gap-2 font-semibold text-forest-900">
                  <Shield size={15} className="text-gold-dark" /> {u.name}
                  <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-xs text-forest-800">{u.role}</span>
                  {!u.isActive && <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs text-red-800">Inactive</span>}
                </p>
                <p className="text-sm text-charcoal-soft">{u.email}</p>
              </div>
              {String(u._id) !== String(admin?.id) && (
                <div className="flex gap-2">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleActive(u)}>
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button type="button" className="btn btn-sm text-red-700 hover:bg-red-50" onClick={() => setDeleting(u)} aria-label="Delete user">
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="Create admin user">
        <form onSubmit={handleCreate} className="space-y-4">
          <TextField label="Full name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
          <TextField label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
          <TextField label="Password (min 10 chars, letters & numbers)" type="password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} required />
          <SelectField label="Role" value={form.role} onChange={(v) => setForm({ ...form, role: v })} options={['admin', 'superadmin']} />
          <div className="flex justify-end gap-3">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setCreating(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>{saving ? 'Creating...' : 'Create'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleting} title="Delete user?" message={`Remove "${deleting?.email}"?`} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} busy={saving} />
    </>
  );
}
