import { API_CONFIG } from '../config/api';
import { getTelegramInitData } from './telegram';

export class ApiError extends Error {
  status?: number;
  unavailable?: boolean;

  constructor(message: string, options?: { status?: number; unavailable?: boolean }) {
    super(message);
    this.name = 'ApiError';
    this.status = options?.status;
    this.unavailable = options?.unavailable;
  }
}

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

/**
 * Shared HTTP client for communicating with the Python backend hosted on Render.
 * Sends X-Telegram-Init-Data so the backend can cryptographically verify identity.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!API_CONFIG.isBackendConfigured) {
    throw new ApiError('Backend API URL is not configured.', { unavailable: true });
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? API_CONFIG.requestTimeoutMs
  );

  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('Accept', 'application/json');

  const initData = getTelegramInitData();
  if (initData) {
    headers.set('X-Telegram-Init-Data', initData);
  }

  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = `Request failed (${response.status})`;
      try {
        const body = (await response.json()) as { detail?: string; message?: string };
        detail = body.detail ?? body.message ?? detail;
      } catch {
        // Keep status fallback message
      }
      throw new ApiError(detail, {
        status: response.status,
        unavailable: response.status === 501 || response.status === 503,
      });
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('Request timed out. Please try again.', { unavailable: true });
    }
    throw new ApiError('Unable to reach backend server.', { unavailable: true });
  } finally {
    window.clearTimeout(timeout);
  }
}
