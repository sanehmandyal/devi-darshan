import { useCallback, useEffect, useState } from 'react';
import { adminApi } from './adminApi';
import { errorMessage } from '../services/api';

export function useSettingsDraft() {
  const [draft, setDraft] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState({ error: '', success: '' });
  const [saving, setSaving] = useState('');

  const load = useCallback(() => {
    setLoadError('');
    adminApi.settings().then((r) => setDraft(r.data)).catch((e) => setLoadError(errorMessage(e)));
  }, []);
  useEffect(load, [load]);

  const set = useCallback((group, key, value) => setDraft((d) => ({ ...d, [group]: key === null ? value : { ...d[group], [key]: value } })), []);

  const save = async (groups, label) => {
    setSaving(label); setNotice({ error: '', success: '' });
    try {
      const body = Object.fromEntries(groups.map((g) => [g, draft[g]]));
      const r = await adminApi.saveSettings(body);
      setDraft(r.data);
      setNotice({ error: '', success: `${label} saved. Public pages refresh within about a minute.` });
    } catch (e) {
      const d = e.response?.data?.details;
      setNotice({ error: d?.length ? d.map((x) => x.message).join(' • ') : errorMessage(e), success: '' });
    } finally { setSaving(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };
  return { draft, set, save, saving, notice, loadError, reload: load };
}
