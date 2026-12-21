import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { publicApi } from '../services/api';
import { DEFAULT_SETTINGS } from '../data/defaults';
import { FLEET } from '../data/fleet';

const SiteContext = createContext(null);

function mergeSettings(remote) {
  const out = { ...DEFAULT_SETTINGS };
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const d = DEFAULT_SETTINGS[key];
    const r = remote?.[key];
    out[key] = d && typeof d === 'object' && !Array.isArray(d) ? { ...d, ...(r || {}) } : r ?? d;
  }
  return out;
}

export function SiteProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: false, settings: DEFAULT_SETTINGS, services: [], destinations: [], faqs: [], vehicles: FLEET });

  useEffect(() => {
    let cancelled = false;
    publicApi
      .site()
      .then((d) => !cancelled && setState({
        loading: false,
        error: false,
        settings: mergeSettings(d.settings),
        services: d.services || [],
        destinations: d.destinations || [],
        faqs: d.faqs || [],
        vehicles: d.vehicles?.length ? d.vehicles : FLEET,
      }))
      .catch(() => !cancelled && setState((s) => ({ ...s, loading: false, error: true })));
    return () => { cancelled = true; };
  }, []);

  const value = useMemo(() => state, [state]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
};
