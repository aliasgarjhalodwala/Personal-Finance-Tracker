const PROD_API_BASE = 'https://expense-tracker-api.jhalodwalaaliasgar53.workers.dev';
// In production, default to the deployed Worker API. In dev, Vite proxies /api to the local server.
const API_BASE = (import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? PROD_API_BASE : '/api')).replace(/\/$/, '');

export class ApiError extends Error {
  statusCode: number;
  details?: any;

  constructor(message: string, statusCode: number, details?: any) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('auth_token');
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = `${API_BASE}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  try {
    const res = await fetch(url, {
      ...options,
      headers
    });

    const isJson = res.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await res.json() : await res.text();

    if (!res.ok) {
      const errorMessage = (data && typeof data === 'object')
        ? (data.message || data.error || `Request failed with status ${res.status}`)
        : (typeof data === 'string' && data ? data : `Request failed with status ${res.status}`);
      if (res.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/register')) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        window.dispatchEvent(new CustomEvent('auth:expired'));
      }
      throw new ApiError(errorMessage, res.status, data?.details);
    }

    return data.data !== undefined ? data.data : data;
  } catch (err: any) {
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(err.message || 'Network connection error. Please check your connection.', 0);
  }
}
