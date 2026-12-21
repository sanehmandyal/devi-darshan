import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { adminApi } from './adminApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancel = false;
    adminApi.me().then((d) => !cancel && setAdmin(d.admin)).catch(() => !cancel && setAdmin(null)).finally(() => !cancel && setChecking(false));
    return () => { cancel = true; };
  }, []);

  const login = useCallback(async (email, password) => {
    const d = await adminApi.login(email, password);
    setAdmin(d.admin);
  }, []);
  const logout = useCallback(async () => {
    try { await adminApi.logout(); } finally { setAdmin(null); }
  }, []);

  // Any 401 from the API while signed in means the session ended
  useEffect(() => {
    const id = import('../services/api').then(({ api }) => {
      const interceptor = api.interceptors.response.use((r) => r, (err) => {
        if (err.response?.status === 401 && !String(err.config?.url).includes('/auth/')) setAdmin(null);
        return Promise.reject(err);
      });
      return () => api.interceptors.response.eject(interceptor);
    });
    return () => { id.then((cleanup) => cleanup()); };
  }, []);

  const value = useMemo(() => ({ admin, checking, login, logout }), [admin, checking, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
