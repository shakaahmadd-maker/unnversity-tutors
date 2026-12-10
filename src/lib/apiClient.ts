// Centralized API Client with 30s timeout, AbortController cancellation,
// in-flight GET deduplication, 401 session-expiry handling, and safe diagnostics.

export const DEFAULT_API_TIMEOUT_MS = 30_000;
export const SESSION_EXPIRED_EVENT = 'ut:session-expired';

export class ApiError extends Error {
  status: number;
  code: string;
  isTimeout: boolean;
  isAborted: boolean;
  route: string;

  constructor(
    message: string,
    status = 500,
    code = 'API_ERROR',
    opts?: { isTimeout?: boolean; isAborted?: boolean; route?: string }
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.isTimeout = Boolean(opts?.isTimeout);
    this.isAborted = Boolean(opts?.isAborted);
    this.route = opts?.route || '';
  }
}

export interface ApiMetricSample {
  id: string;
  method: string;
  route: string;
  status: number;
  durationMs: number;
  ok: boolean;
  slow: boolean; // >= 2000ms
  verySlow: boolean; // >= 10000ms
  error?: string;
  timestamp: string;
}

export interface TabFailureSample {
  tab: string;
  role?: string;
  message: string;
  timestamp: string;
  count: number;
}

export interface ApiDiagnosticsSnapshot {
  totalRequests: number;
  slowRequests: ApiMetricSample[];
  verySlowRequests: ApiMetricSample[];
  failedRequests: ApiMetricSample[];
  slowestRoutes: Array<{
    method: string;
    route: string;
    count: number;
    avgMs: number;
    maxMs: number;
    failedCount: number;
  }>;
  failedTabs: TabFailureSample[];
}

export const PRODUCTION_API_BASE_URL = 'https://api.university-tutors.com/api';

function isDisallowedApiBaseUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    // Never call localhost, loopback, or unspecified addresses
    if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '[::1]' || host === '::1') {
      return true;
    }
    // Never call internal Docker/Kubernetes service hostnames (single-label or internal suffixes)
    if (
      !host.includes('.') ||
      host.endsWith('.internal') ||
      host.endsWith('.local') ||
      host.endsWith('.docker') ||
      host.endsWith('.svc') ||
      host.endsWith('.cluster.local')
    ) {
      return true;
    }
    // Never call ephemeral preview or legacy tunnel domains
    if (
      host.endsWith('.run.app') ||
      host.endsWith('.nip.io') ||
      host.endsWith('.sslip.io') ||
      host.endsWith('.traefik.me') ||
      host.endsWith('.pages.dev') ||
      host.endsWith('.vercel.app') ||
      host.endsWith('.netlify.app')
    ) {
      return true;
    }
    // Never call /api on the frontend-only domain; production API lives on api.university-tutors.com
    if (
      host === 'university-tutors.com' ||
      host === 'www.university-tutors.com' ||
      host === 'universitytutors.com' ||
      host === 'www.universitytutors.com'
    ) {
      return true;
    }
    // Never allow insecure HTTP for api.university-tutors.com or when page is served over HTTPS
    if (host === 'api.university-tutors.com' && parsed.protocol !== 'https:') {
      return true;
    }
    if (typeof window !== 'undefined' && window.location.protocol === 'https:' && parsed.protocol === 'http:') {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

export function resolveBackendApiBaseUrl(): string {
  try {
    const rawViteBase =
      typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_API_BASE_URL : '';
    const rawAltBase =
      typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_API_URL : '';
    const raw = String(rawViteBase || rawAltBase || '').trim().replace(/\/+$/, '');
    const isProdBuild = Boolean(
      typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.PROD : false
    );
    const onProdDomain =
      typeof window !== 'undefined' && /^(www\.)?university-tutors\.com$/i.test(window.location.hostname);

    if (raw && /^https?:\/\//i.test(raw) && !isDisallowedApiBaseUrl(raw)) {
      if (/^https:\/\/api\.university-tutors\.com$/i.test(raw)) {
        return PRODUCTION_API_BASE_URL;
      }
      return raw;
    }

    if (isProdBuild || onProdDomain) {
      return PRODUCTION_API_BASE_URL;
    }

    return '';
  } catch {
    return PRODUCTION_API_BASE_URL;
  }
}

function joinBaseAndPath(base: string, normalizedPath: string): string {
  const cleanBase = base.replace(/\/+$/, '');
  if (normalizedPath.startsWith('/uploads/')) {
    try {
      const parsed = new URL(cleanBase);
      return `${parsed.origin}${normalizedPath}`;
    } catch {
      return `${cleanBase}${normalizedPath}`;
    }
  }
  if (cleanBase.toLowerCase().endsWith('/api')) {
    if (normalizedPath === '/api') return cleanBase;
    if (normalizedPath.startsWith('/api/')) {
      return `${cleanBase}${normalizedPath.slice(4)}`;
    }
    if (normalizedPath.startsWith('/api?')) {
      return `${cleanBase}${normalizedPath.slice(4)}`;
    }
  }
  return `${cleanBase}${normalizedPath}`;
}

export function resolveApiUrl(url: string): string {
  if (!url) return url;
  const base = resolveBackendApiBaseUrl();
  if (/^https?:\/\//i.test(url)) {
    if (isDisallowedApiBaseUrl(url)) {
      try {
        const parsed = new URL(url);
        const pathWithQuery = `${parsed.pathname}${parsed.search}`;
        return base ? joinBaseAndPath(base, pathWithQuery) : pathWithQuery;
      } catch {
        return url;
      }
    }
    return url;
  }
  const normalizedPath = url.startsWith('/') ? url : `/${url}`;
  if (!base) return normalizedPath;
  return joinBaseAndPath(base, normalizedPath);
}

/**
 * Resolves uploaded media and protected download URLs (`/uploads/...`, `/api/files/download/...`,
 * `/api/documents/download/...`, or frontend-domain `/uploads/...`)
 * to the live backend origin (`https://api.university-tutors.com/...` in production)
 * while leaving external CDN URLs, `data:`, and `blob:` URLs untouched.
 */
export function resolveMediaUrl(url: string | undefined | null): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return trimmed;
  if (
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/api/files/') ||
    trimmed.startsWith('/api/documents/') ||
    trimmed.startsWith('/api/service-assets/')
  ) {
    return resolveApiUrl(trimmed);
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const isUploadOrFilePath =
        parsed.pathname.startsWith('/uploads/') ||
        parsed.pathname.startsWith('/api/files/') ||
        parsed.pathname.startsWith('/api/documents/') ||
        parsed.pathname.startsWith('/api/service-assets/');
      if (isUploadOrFilePath && isDisallowedApiBaseUrl(trimmed)) {
        return resolveApiUrl(`${parsed.pathname}${parsed.search}`);
      }
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

export function isPlaceholderAttachmentUrl(url: string | undefined | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim().toLowerCase();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://example.com/') ||
    trimmed.startsWith('http://example.com/') ||
    trimmed === '#download'
  );
}

export function resolveProtectedFileUrl(url: string | undefined | null): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return trimmed;

  // Map legacy bare `/uploads/<filename>` links (without avatars/blogs/documents/general/reports subfolder)
  // to the authenticated `/api/documents/download/<filename>` route on the API host.
  const normalizeLegacyUploadPath = (pathname: string, search = ''): string => {
    if (
      pathname.startsWith('/uploads/') &&
      !pathname.startsWith('/uploads/avatars/') &&
      !pathname.startsWith('/uploads/blogs/') &&
      !pathname.startsWith('/uploads/documents/') &&
      !pathname.startsWith('/uploads/general/') &&
      !pathname.startsWith('/uploads/reports/')
    ) {
      const bareName = pathname.slice('/uploads/'.length);
      if (bareName && !bareName.includes('/')) {
        return `/api/documents/download/${bareName}${search}`;
      }
    }
    return `${pathname}${search}`;
  };

  if (trimmed.startsWith('/')) {
    return resolveApiUrl(normalizeLegacyUploadPath(trimmed));
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (isDisallowedApiBaseUrl(trimmed) || parsed.hostname.toLowerCase() === 'api.university-tutors.com') {
        const mappedPath = normalizeLegacyUploadPath(parsed.pathname, parsed.search);
        if (
          mappedPath.startsWith('/api/files/') ||
          mappedPath.startsWith('/api/documents/') ||
          mappedPath.startsWith('/uploads/')
        ) {
          return resolveApiUrl(mappedPath);
        }
      }
    } catch {
      return trimmed;
    }
  }

  return trimmed;
}

function normalizeRouteForMetrics(url: string): string {
  const pathOnly = (url || '/').replace(/^https?:\/\/[^/]+/i, '').split('?')[0];
  return pathOnly
    .replace(/\/[0-9a-f]{8,}/gi, '/:id')
    .replace(/\/(ord|usr|tut|tutor|room|msg|qte|inv|pay|notif|log|file|doc)_[a-zA-Z0-9_-]+/gi, '/:id')
    .replace(/\/tutor-\d+/gi, '/:id')
    .replace(/\/\d+/g, '/:id');
}

const MAX_SAMPLES = 250;
const metricSamples: ApiMetricSample[] = [];
const failedTabsMap = new Map<string, TabFailureSample>();
const diagListeners = new Set<() => void>();
let totalTrackedCount = 0;

function notifyDiagListeners() {
  diagListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore
    }
  });
}

function recordApiMetric(sample: ApiMetricSample) {
  totalTrackedCount += 1;
  metricSamples.push(sample);
  if (metricSamples.length > MAX_SAMPLES) {
    metricSamples.shift();
  }
  notifyDiagListeners();
}

export function recordTabDiagnosticError(tab: string, message: string, role?: string) {
  const key = `${role || 'user'}:${tab}`;
  const existing = failedTabsMap.get(key);
  failedTabsMap.set(key, {
    tab,
    role,
    message: message.slice(0, 240),
    timestamp: new Date().toISOString(),
    count: (existing?.count || 0) + 1,
  });
  notifyDiagListeners();
}

export function clearTabDiagnosticError(tab: string, role?: string) {
  const key = `${role || 'user'}:${tab}`;
  if (failedTabsMap.delete(key)) {
    notifyDiagListeners();
  }
}

export function clearApiDiagnostics() {
  metricSamples.length = 0;
  failedTabsMap.clear();
  totalTrackedCount = 0;
  notifyDiagListeners();
}

export function subscribeApiDiagnostics(cb: () => void): () => void {
  diagListeners.add(cb);
  return () => diagListeners.delete(cb);
}

export function getApiDiagnostics(): ApiDiagnosticsSnapshot {
  const byRoute = new Map<
    string,
    { method: string; route: string; count: number; totalMs: number; maxMs: number; failedCount: number }
  >();

  for (const s of metricSamples) {
    const key = `${s.method} ${s.route}`;
    const cur = byRoute.get(key) || {
      method: s.method,
      route: s.route,
      count: 0,
      totalMs: 0,
      maxMs: 0,
      failedCount: 0,
    };
    cur.count += 1;
    cur.totalMs += s.durationMs;
    if (s.durationMs > cur.maxMs) cur.maxMs = s.durationMs;
    if (!s.ok) cur.failedCount += 1;
    byRoute.set(key, cur);
  }

  const slowestRoutes = Array.from(byRoute.values())
    .map((r) => ({
      method: r.method,
      route: r.route,
      count: r.count,
      avgMs: Math.round(r.totalMs / r.count),
      maxMs: r.maxMs,
      failedCount: r.failedCount,
    }))
    .sort((a, b) => b.maxMs - a.maxMs)
    .slice(0, 20);

  return {
    totalRequests: totalTrackedCount,
    slowRequests: metricSamples.filter((m) => m.slow).slice(-25).reverse(),
    verySlowRequests: metricSamples.filter((m) => m.verySlow).slice(-20).reverse(),
    failedRequests: metricSamples.filter((m) => !m.ok).slice(-25).reverse(),
    slowestRoutes,
    failedTabs: Array.from(failedTabsMap.values()),
  };
}

let lastSessionExpiredAt = 0;
function emitSessionExpiredIfNeeded(url: string, status: number) {
  if (status !== 401) return;
  if (
    url.includes('/api/auth/login') ||
    url.includes('/api/auth/admin/login') ||
    url.includes('/api/auth/admin/status') ||
    url.includes('/api/auth/register') ||
    url.includes('/api/auth/me')
  ) {
    return;
  }
  const now = Date.now();
  if (now - lastSessionExpiredAt > 3000) {
    lastSessionExpiredAt = now;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT, { detail: { route: normalizeRouteForMetrics(url) } }));
    }
  }
}

export function getAuthHeaders(extraHeaders?: HeadersInit): Record<string, string> {
  const headers: Record<string, string> = {};
  if (extraHeaders) {
    if (extraHeaders instanceof Headers) {
      extraHeaders.forEach((v, k) => {
        headers[k] = v;
      });
    } else if (Array.isArray(extraHeaders)) {
      for (const [k, v] of extraHeaders) {
        headers[k] = v;
      }
    } else {
      Object.assign(headers, extraHeaders);
    }
  }

  try {
    const rawUser = typeof window !== 'undefined' ? window.localStorage.getItem('ut_current_user') : null;
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      if (parsed?.token && !headers['Authorization'] && !headers['authorization']) {
        headers['Authorization'] = `Bearer ${parsed.token}`;
      }
    }
  } catch {
    // ignore storage errors
  }

  return headers;
}

export interface ApiFetchOptions extends RequestInit {
  timeoutMs?: number;
  dedupe?: boolean;
  skipAuthEvent?: boolean;
}

interface BufferedFetchResult {
  status: number;
  statusText: string;
  ok: boolean;
  headers: Array<[string, string]>;
  bodyText: string;
}

const inFlightGetRequests = new Map<string, Promise<BufferedFetchResult>>();

async function executeTimedFetch(
  url: string,
  options: ApiFetchOptions,
  internalSignal?: AbortSignal
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_API_TIMEOUT_MS;
  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const externalSignals = [options.signal, internalSignal].filter(Boolean) as AbortSignal[];
  const abortHandlers: Array<{ sig: AbortSignal; fn: () => void }> = [];

  for (const sig of externalSignals) {
    if (sig.aborted) {
      clearTimeout(timer);
      throw new ApiError('Request cancelled', 0, 'ABORTED', { isAborted: true, route: normalizeRouteForMetrics(url) });
    }
    const fn = () => controller.abort();
    sig.addEventListener('abort', fn, { once: true });
    abortHandlers.push({ sig, fn });
  }

  const headers = getAuthHeaders(options.headers);
  if (
    options.body &&
    !(typeof FormData !== 'undefined' && options.body instanceof FormData) &&
    !headers['Content-Type'] &&
    !headers['content-type']
  ) {
    headers['Content-Type'] = 'application/json';
  }

  const startMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const method = (options.method || 'GET').toUpperCase();
  const normRoute = normalizeRouteForMetrics(url);

  const resolvedUrl = resolveApiUrl(url);
  const isApiRoute = normRoute.startsWith('/api/');
  if (isApiRoute && !headers['Accept'] && !headers['accept']) {
    headers['Accept'] = 'application/json';
  }

  try {
    const res = await fetch(resolvedUrl, {
      ...options,
      method,
      credentials: options.credentials || 'include',
      headers,
      signal: controller.signal,
    });

    const durationMs = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startMs);
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (isApiRoute && contentType.includes('text/html')) {
      const isProxyGatewayError = res.status === 502 || res.status === 503 || res.status === 504;
      const reportedStatus = res.status && res.status >= 400 ? res.status : 502;
      recordApiMetric({
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        method,
        route: normRoute,
        status: reportedStatus,
        durationMs,
        ok: false,
        slow: durationMs >= 2000,
        verySlow: durationMs >= 10000,
        error: isProxyGatewayError ? `Proxy gateway HTTP ${res.status}` : `Unexpected HTML on API route (HTTP ${res.status})`,
        timestamp: new Date().toISOString(),
      });
      throw new ApiError(
        isProxyGatewayError
          ? `Reverse proxy returned HTTP ${res.status} while contacting ${normRoute}. Verify the Node.js backend on port 3000 is running.`
          : `Endpoint ${normRoute} returned HTML instead of JSON (HTTP ${res.status}). Verify reverse-proxy routing forwards /api/* to port 3000.`,
        reportedStatus,
        isProxyGatewayError ? 'PROXY_ERROR' : 'API_ROUTING_MISMATCH',
        { route: normRoute }
      );
    }

    recordApiMetric({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      method,
      route: normRoute,
      status: res.status,
      durationMs,
      ok: res.ok,
      slow: durationMs >= 2000,
      verySlow: durationMs >= 10000,
      error: res.ok ? undefined : `HTTP ${res.status}`,
      timestamp: new Date().toISOString(),
    });

    if (res.status === 401 && !options.skipAuthEvent) {
      emitSessionExpiredIfNeeded(url, res.status);
    }

    return res;
  } catch (err: any) {
    const durationMs = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startMs);
    if (err instanceof ApiError) throw err;

    const wasCallerAborted = externalSignals.some((s) => s.aborted);
    if (wasCallerAborted && !timedOut) {
      throw new ApiError('Request cancelled', 0, 'ABORTED', { isAborted: true, route: normRoute });
    }

    if (timedOut || err?.name === 'AbortError') {
      const timeoutMsg = `Request timed out after ${Math.round(timeoutMs / 1000)} seconds. Please retry.`;
      recordApiMetric({
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        method,
        route: normRoute,
        status: 408,
        durationMs,
        ok: false,
        slow: true,
        verySlow: durationMs >= 10000,
        error: 'Timeout (30s)',
        timestamp: new Date().toISOString(),
      });
      throw new ApiError(timeoutMsg, 408, 'TIMEOUT', { isTimeout: true, route: normRoute });
    }

    const rawMsg = String(err?.message || '');
    const rawCauseCode = String(err?.cause?.code || err?.code || '');
    const certPattern = /err_cert|cert_|sec_error|ssl|tls|certificate|self_signed|unable_to_verify|depth_zero_self_signed/i;
    const isCertificateFailure = certPattern.test(rawMsg) || certPattern.test(rawCauseCode);
    const netMsg = isCertificateFailure
      ? 'HTTPS / SSL certificate verification failed when contacting the backend API. Verify a valid TLS certificate is installed on api.university-tutors.com.'
      : rawMsg || 'Network connection failed. Please check your HTTPS/CORS configuration and connection, then retry.';
    recordApiMetric({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      method,
      route: normRoute,
      status: 0,
      durationMs,
      ok: false,
      slow: durationMs >= 2000,
      verySlow: durationMs >= 10000,
      error: netMsg.slice(0, 120),
      timestamp: new Date().toISOString(),
    });
    throw new ApiError(netMsg, 0, isCertificateFailure ? 'CERTIFICATE_ERROR' : 'NETWORK_ERROR', { route: normRoute });
  } finally {
    clearTimeout(timer);
    for (const { sig, fn } of abortHandlers) {
      sig.removeEventListener('abort', fn);
    }
  }
}

function bufferResponse(res: Response): Promise<BufferedFetchResult> {
  return res.text().then((bodyText) => ({
    status: res.status,
    statusText: res.statusText,
    ok: res.ok,
    headers: Array.from(res.headers.entries()),
    bodyText,
  }));
}

function raceWithAbort<T>(promise: Promise<T>, signal?: AbortSignal, url = ''): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) {
    return Promise.reject(new ApiError('Request cancelled', 0, 'ABORTED', { isAborted: true, route: normalizeRouteForMetrics(url) }));
  }
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => {
      reject(new ApiError('Request cancelled', 0, 'ABORTED', { isAborted: true, route: normalizeRouteForMetrics(url) }));
    };
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (val) => {
        signal.removeEventListener('abort', onAbort);
        resolve(val);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      }
    );
  });
}

/**
 * Drop-in replacement for window.fetch with:
 * - 30s default timeout
 * - Bearer/cookie auth headers
 * - In-flight GET deduplication (reconstructing fresh Response per caller)
 * - Safe AbortController propagation
 * - 401 session-expiry broadcast
 */
export async function apiFetch(url: string, options: ApiFetchOptions = {}): Promise<Response> {
  const method = (options.method || 'GET').toUpperCase();
  const shouldDedupe = method === 'GET' && options.dedupe !== false && !options.body;

  if (!shouldDedupe) {
    return executeTimedFetch(url, options);
  }

  const cacheKey = `${resolveApiUrl(url)}`;
  let existing = inFlightGetRequests.get(cacheKey);
  if (!existing) {
    // Run the shared network fetch without individual caller abort signal so one unmounting widget doesn't kill another caller's shared GET
    const { signal: _ignoredSignal, ...sharedOptions } = options;
    existing = executeTimedFetch(url, sharedOptions)
      .then(bufferResponse)
      .finally(() => {
        inFlightGetRequests.delete(cacheKey);
      });
    inFlightGetRequests.set(cacheKey, existing);
  }

  const buffered = await raceWithAbort(existing, options.signal, url);
  return new Response(buffered.bodyText, {
    status: buffered.status,
    statusText: buffered.statusText,
    headers: buffered.headers,
  });
}

export async function apiJson<T = any>(url: string, options: ApiFetchOptions = {}): Promise<T> {
  const res = await apiFetch(url, options);
  const rawText = await res.text();
  let parsed: any = null;
  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const message =
      parsed?.error ||
      parsed?.message ||
      (res.status === 401
        ? 'Your session has expired. Please sign in again.'
        : res.status === 403
        ? 'You do not have permission to access this resource.'
        : `Request failed with status ${res.status}.`);
    const code = parsed?.code || (res.status === 401 ? 'UNAUTHORIZED' : res.status === 403 ? 'FORBIDDEN' : 'HTTP_ERROR');
    throw new ApiError(message, res.status, code, { route: normalizeRouteForMetrics(url) });
  }

  return (parsed ?? {}) as T;
}

export function isAbortError(err: unknown): boolean {
  if (!err) return false;
  if (err instanceof ApiError && err.isAborted) return true;
  if (err instanceof Error && err.name === 'AbortError') return true;
  return false;
}

export function getFriendlyErrorMessage(err: unknown, fallback = 'Unable to load data. Please retry.'): string {
  if (!err) return fallback;
  if (err instanceof ApiError) return err.message || fallback;
  if (err instanceof Error) return err.message || fallback;
  if (typeof err === 'string') return err;
  return fallback;
}

export interface UploadedPrivateDocumentResult {
  fileId: string;
  fileName: string;
  fileSize: number;
  downloadUrl: string;
}

export async function uploadPrivateDocument(
  file: File,
  opts?: { orderId?: string; roomId?: string; fileType?: string }
): Promise<UploadedPrivateDocumentResult> {
  if (!file) {
    throw new Error('Please choose a file to upload.');
  }
  if (file.size === 0) {
    throw new Error(`"${file.name}" is empty (0 bytes).`);
  }
  if (file.size > 50 * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds the 50MB maximum file size.`);
  }

  const formData = new FormData();
  formData.append('file', file, file.name);
  formData.append('fileName', file.name);
  if (opts?.orderId) formData.append('orderId', opts.orderId);
  if (opts?.roomId) formData.append('roomId', opts.roomId);
  if (opts?.fileType) formData.append('fileType', opts.fileType);

  const res = await apiFetch('/api/upload-document', {
    method: 'POST',
    body: formData,
    timeoutMs: 60_000,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.downloadUrl) {
    throw new Error(data?.error || `Failed to upload "${file.name}" (HTTP ${res.status}).`);
  }

  return {
    fileId: String(data.fileId || ''),
    fileName: String(data.fileName || file.name),
    fileSize: Number(data.fileSize || file.size),
    downloadUrl: String(data.downloadUrl),
  };
}

function parseFilenameFromContentDisposition(headerVal: string | null): string | null {
  if (!headerVal) return null;
  const utf8Match = headerVal.match(/filename\*\s*=\s*UTF-8''([^;]+)/i);
  if (utf8Match && utf8Match[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim().replace(/^["']|["']$/g, ''));
    } catch {
      return utf8Match[1].trim().replace(/^["']|["']$/g, '');
    }
  }
  const plainMatch = headerVal.match(/filename\s*=\s*"?([^";]+)"?/i);
  if (plainMatch && plainMatch[1]) {
    return plainMatch[1].trim();
  }
  return null;
}

export async function downloadProtectedFile(
  url: string | undefined | null,
  fallbackFileName?: string
): Promise<{ ok: boolean; error?: string; fileName?: string }> {
  const cleanName = (fallbackFileName || 'document').trim() || 'document';
  if (!url || !url.trim()) {
    return {
      ok: false,
      error: 'No file URL is attached to this assignment. Ask the student to re-upload their brief.',
    };
  }

  if (isPlaceholderAttachmentUrl(url)) {
    return {
      ok: false,
      error: `The attachment "${cleanName}" used a legacy placeholder link and was never uploaded to server storage. Ask the student to upload the file again.`,
    };
  }

  const trimmed = url.trim();
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    if (typeof document !== 'undefined') {
      const a = document.createElement('a');
      a.href = trimmed;
      a.download = cleanName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
    return { ok: true, fileName: cleanName };
  }

  const resolvedUrl = resolveProtectedFileUrl(trimmed);

  try {
    const res = await apiFetch(resolvedUrl, {
      method: 'GET',
      dedupe: false,
      headers: { Accept: '*/*' },
      timeoutMs: 60_000,
    });

    if (!res.ok) {
      let errMsg = `Unable to download "${cleanName}" (HTTP ${res.status}).`;
      try {
        const text = await res.text();
        if (text) {
          const parsed = JSON.parse(text);
          if (parsed?.error) errMsg = parsed.error;
        }
      } catch {
        // keep default errMsg
      }
      if (res.status === 404) {
        errMsg = `File "${cleanName}" was not found on backend storage. If it was submitted before the upload fix, please ask the student to re-upload it.`;
      }
      return { ok: false, error: errMsg };
    }

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('application/json')) {
      const jsonErr = await res.json().catch(() => null);
      return {
        ok: false,
        error: jsonErr?.error || `Unable to download "${cleanName}".`,
      };
    }

    const blob = await res.blob();
    if (!blob || blob.size === 0) {
      return { ok: false, error: `Downloaded file "${cleanName}" is empty.` };
    }

    const resolvedName =
      parseFilenameFromContentDisposition(res.headers.get('content-disposition')) || cleanName;

    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = resolvedName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => {
        window.URL.revokeObjectURL(objectUrl);
      }, 1500);
    }

    return { ok: true, fileName: resolvedName };
  } catch (err: any) {
    return {
      ok: false,
      error: getFriendlyErrorMessage(err, `Failed to download "${cleanName}".`),
    };
  }
}

export interface AdminEmailConfigStatus {
  configured: boolean;
  senderEmail: string;
  fromHeader: string;
  replyTo: string;
  smtpSenderMatchesSupport: boolean;
}

export async function fetchAdminEmailConfigStatus(): Promise<AdminEmailConfigStatus> {
  const res = await apiFetch('/api/admin/email-config-status', {
    method: 'GET',
    dedupe: false,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Failed to inspect email status (HTTP ${res.status}).`);
  }
  return {
    configured: Boolean(data?.configured),
    senderEmail: String(data?.senderEmail || 'support@university-tutors.com'),
    fromHeader: String(data?.fromHeader || 'University Tutors <support@university-tutors.com>'),
    replyTo: String(data?.replyTo || 'support@university-tutors.com'),
    smtpSenderMatchesSupport: Boolean(data?.smtpSenderMatchesSupport),
  };
}

export async function fetchAdminSentEmails(params?: {
  studentId?: string;
  email?: string;
}): Promise<any[]> {
  const query = new URLSearchParams();
  if (params?.studentId) query.set('studentId', params.studentId);
  if (params?.email) query.set('email', params.email);
  const qs = query.toString();
  const res = await apiFetch(`/api/admin/emails${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    dedupe: false,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Failed to load sent emails (HTTP ${res.status}).`);
  }
  return Array.isArray(data?.emails) ? data.emails : [];
}

export async function sendAdminStudentEmail(payload: {
  studentId?: string;
  studentName?: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  bodyHtml: string;
  bodyText: string;
  attachments?: File[];
}): Promise<{ email: any; deliveredFrom: string }> {
  const formData = new FormData();
  if (payload.studentId) formData.append('studentId', payload.studentId);
  if (payload.studentName) formData.append('studentName', payload.studentName);
  formData.append('to', JSON.stringify(payload.to));
  if (payload.cc && payload.cc.length > 0) formData.append('cc', JSON.stringify(payload.cc));
  if (payload.bcc && payload.bcc.length > 0) formData.append('bcc', JSON.stringify(payload.bcc));
  formData.append('subject', payload.subject);
  formData.append('bodyHtml', payload.bodyHtml);
  formData.append('bodyText', payload.bodyText);

  if (payload.attachments && payload.attachments.length > 0) {
    for (const file of payload.attachments) {
      formData.append('attachments', file, file.name);
    }
  }

  const res = await apiFetch('/api/admin/send-email', {
    method: 'POST',
    body: formData,
    timeoutMs: 45_000,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Failed to send email (HTTP ${res.status}).`);
  }
  return {
    email: data.email,
    deliveredFrom: String(data?.deliveredFrom || 'support@university-tutors.com'),
  };
}

export async function resendAdminUserVerification(userId: string): Promise<{
  success: boolean;
  alreadyVerified?: boolean;
  verificationEmailSent?: boolean;
  message: string;
}> {
  const res = await apiFetch(`/api/admin/users/${encodeURIComponent(userId)}/resend-verification`, {
    method: 'POST',
    timeoutMs: 30_000,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Failed to send verification link (HTTP ${res.status}).`);
  }
  return {
    success: Boolean(data?.success),
    alreadyVerified: Boolean(data?.alreadyVerified),
    verificationEmailSent: data?.verificationEmailSent !== false,
    message: String(data?.message || 'Verification link dispatched.'),
  };
}

