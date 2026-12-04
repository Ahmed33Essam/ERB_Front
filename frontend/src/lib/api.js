// One place that talks to the DEFAULT API.
// The base URL comes from VITE_API_URL at build time. In development the Vite proxy sends
// /api to the backend, so the default '/api' works without touching CORS.
const RAW_BASE = import.meta.env.VITE_API_URL || '/api';
export const API_BASE = RAW_BASE.replace(/\/+$/, '');

const TOKEN_KEY = 'default.token';
const USER_KEY = 'default.user';
const REMEMBER_KEY = 'default.remember';

export const UNAUTHORIZED_EVENT = 'default:unauthorized';

export class ApiError extends Error {
  constructor(message, status = 0, body = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
    this.code = (body && body.code) || null;
  }
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function remembered() {
  try {
    return localStorage.getItem(REMEMBER_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveSession(token, user, remember = true) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user || null));
    if (remember) localStorage.setItem(REMEMBER_KEY, '1');
    else localStorage.removeItem(REMEMBER_KEY);
  } catch {
    // Private mode: the session just does not survive a reload.
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    // ignore
  }
}

export async function request(path, { method = 'GET', body, auth = true, headers = {} } = {}) {
  // no-store keeps the browser from answering a repeat call with a 304 and no body,
  // which used to leave a screen with the empty result of its own earlier request.
  const opts = { method, headers: { Accept: 'application/json', ...headers }, cache: 'no-store' };
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const token = getToken();
  if (auth && token) opts.headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, opts);
  } catch {
    throw new ApiError('Cannot reach the server.', 0, null);
  }

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    if (res.status === 401 && auth) {
      clearSession();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    const message = (data && data.message) || `HTTP ${res.status}`;
    throw new ApiError(message, res.status, data);
  }
  return data;
}

export const api = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
};

// The API answers in English. When the interface is Arabic, translate the cases users hit most.
const AR_BY_STATUS = {
  0: 'مش قادر أوصل للسيرفر. اتأكد إن الـ API شغال.',
  401: 'اسم الدخول أو الباسورد غلط.',
  403: 'الحساب ده مش مسموح له بالإجراء ده.',
  404: 'الحاجة المطلوبة مش موجودة.',
  409: 'البيانات دي مستخدمة قبل كده.',
  429: 'محاولات كتير، استنى شوية وجرب تاني.',
};

export function errorText(error, lang = 'en') {
  const status = error instanceof ApiError ? error.status : 0;
  if (lang === 'ar' && AR_BY_STATUS[status]) return AR_BY_STATUS[status];
  if (status === 0) return 'Cannot reach the server. Is the API running?';
  return (error && error.message) || 'Something went wrong.';
}
