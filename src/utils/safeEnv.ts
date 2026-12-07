/**
 * Safe Environment & Asset Resolution Utilities
 * Guards all `import.meta.env` and `process.env` reads so missing keys in
 * Sandbox (handsandhead.ai.studio) vs Production (b2b.handsandhead.com / admin.handsandhead.com)
 * never throw Uncaught TypeError on boot.
 */

export type PanelEnvironment = 'SANDBOX' | 'PROD';

type EnvRecord = Record<string, string | boolean | undefined>;

function readImportMetaEnv(): EnvRecord {
  try {
    if (typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: EnvRecord }).env) {
      return (import.meta as unknown as { env: EnvRecord }).env;
    }
  } catch {
    // Ignore environments without import.meta.env
  }
  return {};
}

function readProcessEnv(): EnvRecord {
  try {
    if (typeof process !== 'undefined' && process && process.env) {
      return process.env as EnvRecord;
    }
  } catch {
    // Ignore browser environments without process.env
  }
  return {};
}

/**
 * Safely reads a string environment variable across Vite (`import.meta.env`)
 * and Node/Worker (`process.env`) runtimes with a guaranteed fallback.
 */
export function getSafeEnv(key: string, fallback = ''): string {
  const metaEnv = readImportMetaEnv();
  const metaVal = metaEnv[key];
  if (typeof metaVal === 'string' && metaVal.trim().length > 0) {
    return metaVal.trim();
  }

  const procEnv = readProcessEnv();
  const procVal = procEnv[key];
  if (typeof procVal === 'string' && procVal.trim().length > 0) {
    return procVal.trim();
  }

  return fallback;
}

/**
 * Detects whether the current host is running inside AI Studio Sandbox
 * (`handsandhead.ai.studio` / `*.aistudio.google.com` / `*.run.app` / `localhost`)
 * or Production (`b2b.handsandhead.com` / `admin.handsandhead.com`).
 */
export function detectPanelEnv(): PanelEnvironment {
  const explicit = getSafeEnv('VITE_PANEL_ENV', '').toUpperCase();
  if (explicit === 'PROD' || explicit === 'SANDBOX') {
    return explicit;
  }

  if (typeof window !== 'undefined' && window.location?.hostname) {
    const host = window.location.hostname.toLowerCase();
    if (
      host === 'admin.handsandhead.com' ||
      host === 'b2b.handsandhead.com' ||
      host === 'handsandhead.com'
    ) {
      return 'PROD';
    }
  }

  return 'SANDBOX';
}

export const PANEL_ENDPOINTS = {
  PROD_ADMIN: getSafeEnv('VITE_PROD_ADMIN_URL', 'https://admin.handsandhead.com'),
  SANDBOX_ADMIN: getSafeEnv('VITE_SANDBOX_ADMIN_URL', 'https://handsandhead.ai.studio'),
  B2B_PUBLIC: getSafeEnv('VITE_B2B_PUBLIC_URL', 'https://b2b.handsandhead.com'),
  WORKER_BRIDGE: getSafeEnv('VITE_PANEL_BRIDGE_URL', '/api/panel'),
  FEED_ROUTER: getSafeEnv('VITE_FEED_ROUTER_URL', '/api/b2b-dynamic-sections'),
  AGENT_SWARM: getSafeEnv('VITE_AGENT_SWARM_URL', '/api/agent-swarm'),
  R2_PUBLIC_BASE: getSafeEnv('VITE_R2_PUBLIC_BASE', '/api/r2/b2b'),
} as const;

/**
 * Resolves relative and R2 asset URLs cleanly without throwing on malformed paths.
 */
export function resolveSafeAssetUrl(rawUrl: unknown, fallback = ''): string {
  if (typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;

  // Reject unsafe schemes
  if (/^(javascript|vbscript|data:text\/html)/i.test(trimmed)) {
    return fallback;
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed;
  }

  return `/${trimmed.replace(/^\.?\//, '')}`;
}

/**
 * Race any async boot promise against a hard timeout (default 3000ms)
 * so hanging external Firebase / R2 / Worker fetches never block initial render.
 */
export async function withBootTimeout<T>(
  promise: Promise<T>,
  fallbackValue: T,
  timeoutMs = 3000
): Promise<{ data: T; timedOut: boolean }> {
  let timerId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<{ data: T; timedOut: boolean }>((resolve) => {
    timerId = setTimeout(() => {
      resolve({ data: fallbackValue, timedOut: true });
    }, timeoutMs);
  });

  try {
    const result = await Promise.race([
      promise
        .then((data) => ({ data, timedOut: false }))
        .catch(() => ({ data: fallbackValue, timedOut: true })),
      timeoutPromise,
    ]);
    return result;
  } finally {
    if (timerId !== undefined) clearTimeout(timerId);
  }
}
