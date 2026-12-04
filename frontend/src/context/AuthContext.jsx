import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearSession, getStoredUser, getToken, saveSession, UNAUTHORIZED_EVENT } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (getToken() ? getStoredUser() : null));
  const [booting, setBooting] = useState(() => Boolean(getToken()));

  // A stored token is only trusted after /auth/me confirms it: the account may have been
  // deactivated, its role changed, or the token may have expired since the last visit.
  useEffect(() => {
    let alive = true;
    if (!getToken()) {
      setBooting(false);
      return () => { alive = false; };
    }
    api
      .get('/auth/me')
      .then((res) => {
        if (!alive) return;
        if (res && res.user) {
          setUser(res.user);
          saveSession(getToken(), res.user);
        }
      })
      .catch(() => {
        if (!alive) return;
        clearSession();
        setUser(null);
      })
      .finally(() => {
        if (alive) setBooting(false);
      });
    return () => { alive = false; };
  }, []);

  // Any 401 from any screen drops the session once, here, so no page has to handle it.
  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const login = useCallback(async (username, password, remember = false) => {
    const res = await api.post('/auth/login', { username, password, rememberMe: Boolean(remember) }, { auth: false });
    saveSession(res.token, res.user, remember);
    setUser(res.user);
    return res.user;
  }, []);

  const signup = useCallback(async (form) => {
    const res = await api.post('/auth/signup', form, { auth: false });
    if (res && res.token) {
      saveSession(res.token, res.user, true);
      setUser(res.user);
    }
    return (res && res.user) || null;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, booting, isAuthenticated: Boolean(user), login, signup, logout, setUser }),
    [user, booting, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
