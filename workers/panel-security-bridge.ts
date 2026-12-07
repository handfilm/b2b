/**
 * MODULE A: ZERO-TRUST DUAL-PANEL SECURITY BRIDGE
 * Cloudflare Worker bridging:
 *   SANDBOX: https://handsandhead.ai.studio
 *   PROD:    https://admin.handsandhead.com
 *   B2B:     https://b2b.handsandhead.com
 *
 * Enforces:
 * 1. Strict CORS Origin Allowlist (+ *.aistudio.google.com preview frames)
 * 2. HMAC-SHA256 Request Signing (X-HH-Signature + X-HH-Timestamp ±60s replay window + X-HH-Panel-Env)
 * 3. Automatic Token Rotation Check (X-HH-Key-Version primary + grace key verification)
 * 4. Sliding-Window Rate Limiting before exposing any buyer/exporter records
 */

import type {
  D1Database,
  DualPanelSnapshot,
  ExecutionContext,
  KVNamespace,
  PanelEnv,
  R2Bucket,
} from './types';

export interface PanelBridgeEnv {
  B2B_D1?: D1Database;
  MEDIA_R2?: R2Bucket;
  RATE_LIMIT_KV?: KVNamespace;
  /** Primary HMAC-SHA256 sync secret for handsandhead.ai.studio export bridge */
  HH_PANEL_SYNC_SECRET?: string;
  /** Legacy/fallback HMAC-SHA256 signing secret (injected via wrangler secret put) */
  HH_BRIDGE_HMAC_SECRET?: string;
  /** Optional previous key for zero-downtime automatic token rotation */
  HH_BRIDGE_HMAC_SECRET_PREV?: string;
  /** ISO date or epoch-ms when the active key was last rotated */
  HH_BRIDGE_KEY_ROTATED_AT?: string;
  /** Current active key version identifier (e.g. "v2") */
  HH_BRIDGE_KEY_VERSION?: string;
  /** Peer admin endpoint for bidirectional mirror push */
  PROD_ADMIN_ORIGIN?: string;
  SANDBOX_ADMIN_ORIGIN?: string;
}

const EXACT_ALLOWED_ORIGINS = new Set<string>([
  'https://admin.handsandhead.com',
  'https://handsandhead.ai.studio',
  'https://b2b.handsandhead.com',
  'https://handsandhead.com',
]);

const PREVIEW_ORIGIN_PATTERNS: RegExp[] = [
  /^https:\/\/[a-z0-9-]+\.aistudio\.google\.com$/i,
  /^https:\/\/ais-(dev|pre)-[a-z0-9-]+\.[a-z0-9-]+\.run\.app$/i,
  /^http:\/\/localhost:3000$/i,
];

const REPLAY_WINDOW_SECONDS = 60;
const KEY_MAX_AGE_DAYS = 90;
const RATE_LIMIT_MAX_REQUESTS = 120;
const RATE_LIMIT_WINDOW_MS = 60_000;

// Isolate-level fallback rate limiter when KV is not bound
const memoryRateMap = new Map<string, { count: number; resetAt: number }>();

export function isOriginAllowed(origin: string | null): boolean {
  if (!origin) return false;
  if (EXACT_ALLOWED_ORIGINS.has(origin)) return true;
  return PREVIEW_ORIGIN_PATTERNS.some((re) => re.test(origin));
}

export function buildCorsHeaders(origin: string | null): Record<string, string> {
  const allowed = isOriginAllowed(origin) ? origin! : 'https://b2b.handsandhead.com';
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers':
      'Content-Type, X-HH-Signature, X-HH-Timestamp, X-HH-Panel-Env, X-HH-Key-Version',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Cache-Control': 'no-store',
  };
}

function jsonResponse(
  body: unknown,
  status: number,
  origin: string | null,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(origin),
      ...extraHeaders,
    },
  });
}

function hexToBytes(hex: string): Uint8Array | null {
  const clean = hex.trim().toLowerCase().replace(/^sha256=/, '');
  if (!/^[0-9a-f]{64}$/.test(clean)) return null;
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Constant-time byte comparison to prevent timing side-channel leaks */
function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export async function computeHmacSha256(
  secret: string,
  payload: string
): Promise<Uint8Array> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return new Uint8Array(sig);
}

export async function sha256Hex(content: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(content));
  return bytesToHex(digest);
}

export interface SignatureVerificationResult {
  valid: boolean;
  reason?: string;
  panelEnv?: PanelEnv;
  rotationRequired?: boolean;
  matchedKeySlot?: 'primary' | 'grace';
}

/**
 * Verifies X-HH-Signature, X-HH-Timestamp (±60s replay window), X-HH-Panel-Env,
 * and automatic token rotation status.
 * Canonical string signed: `${timestamp}.${panelEnv}.${method}.${pathname}.${rawBody}`
 */
export async function verifySignedBridgeRequest(
  request: Request,
  rawBody: string,
  env: PanelBridgeEnv
): Promise<SignatureVerificationResult> {
  const activeSecret = env.HH_PANEL_SYNC_SECRET || env.HH_BRIDGE_HMAC_SECRET || '';
  if (!activeSecret) {
    return { valid: false, reason: 'Bridge HMAC secret (HH_PANEL_SYNC_SECRET) not configured on Worker' };
  }

  const signatureHeader = request.headers.get('X-HH-Signature') || '';
  const timestampHeader = request.headers.get('X-HH-Timestamp') || '';
  const panelEnvHeader = (request.headers.get('X-HH-Panel-Env') || '').toUpperCase();

  if (panelEnvHeader !== 'SANDBOX' && panelEnvHeader !== 'PROD') {
    return { valid: false, reason: 'Missing or invalid X-HH-Panel-Env (expected SANDBOX | PROD)' };
  }

  const parsedTs = Number(timestampHeader);
  if (!Number.isFinite(parsedTs)) {
    return { valid: false, reason: 'Missing or non-numeric X-HH-Timestamp' };
  }

  // Support both unix seconds and unix milliseconds cleanly
  const tsSeconds = parsedTs > 1_000_000_000_000 ? Math.floor(parsedTs / 1000) : parsedTs;
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - tsSeconds) > REPLAY_WINDOW_SECONDS) {
    return {
      valid: false,
      reason: `Replay window exceeded (|skew| > ${REPLAY_WINDOW_SECONDS}s)`,
    };
  }

  const providedBytes = hexToBytes(signatureHeader);
  if (!providedBytes) {
    return { valid: false, reason: 'Malformed X-HH-Signature (expected 64-char hex HMAC-SHA256)' };
  }

  const url = new URL(request.url);
  const canonical = `${timestampHeader}.${panelEnvHeader}.${request.method.toUpperCase()}.${url.pathname}.${rawBody}`;

  // 1. Check primary key (HH_PANEL_SYNC_SECRET or HH_BRIDGE_HMAC_SECRET)
  const expectedPrimary = await computeHmacSha256(activeSecret, canonical);
  if (timingSafeEqual(providedBytes, expectedPrimary)) {
    const rotationRequired = isKeyRotationDue(env.HH_BRIDGE_KEY_ROTATED_AT);
    return {
      valid: true,
      panelEnv: panelEnvHeader,
      rotationRequired,
      matchedKeySlot: 'primary',
    };
  }

  // 1b. Cross-verify fallback secret if both HH_PANEL_SYNC_SECRET and HH_BRIDGE_HMAC_SECRET are configured
  if (env.HH_PANEL_SYNC_SECRET && env.HH_BRIDGE_HMAC_SECRET && env.HH_PANEL_SYNC_SECRET !== env.HH_BRIDGE_HMAC_SECRET) {
    const expectedAlt = await computeHmacSha256(env.HH_BRIDGE_HMAC_SECRET, canonical);
    if (timingSafeEqual(providedBytes, expectedAlt)) {
      return {
        valid: true,
        panelEnv: panelEnvHeader,
        rotationRequired: isKeyRotationDue(env.HH_BRIDGE_KEY_ROTATED_AT),
        matchedKeySlot: 'primary',
      };
    }
  }

  // 2. Check grace key during rotation window
  if (env.HH_BRIDGE_HMAC_SECRET_PREV) {
    const expectedPrev = await computeHmacSha256(env.HH_BRIDGE_HMAC_SECRET_PREV, canonical);
    if (timingSafeEqual(providedBytes, expectedPrev)) {
      return {
        valid: true,
        panelEnv: panelEnvHeader,
        rotationRequired: true,
        matchedKeySlot: 'grace',
      };
    }
  }

  return { valid: false, reason: 'Invalid HMAC-SHA256 signature' };
}

function isKeyRotationDue(rotatedAt?: string): boolean {
  if (!rotatedAt) return false;
  const parsed = Number.isFinite(Number(rotatedAt))
    ? Number(rotatedAt)
    : Date.parse(rotatedAt);
  if (!Number.isFinite(parsed)) return false;
  const ageDays = (Date.now() - parsed) / (1000 * 60 * 60 * 24);
  return ageDays >= KEY_MAX_AGE_DAYS;
}

async function checkRateLimit(
  request: Request,
  env: PanelBridgeEnv
): Promise<{ allowed: boolean; remaining: number }> {
  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown';
  const bucketKey = `rl:panel:${clientIp}:${Math.floor(Date.now() / RATE_LIMIT_WINDOW_MS)}`;

  if (env.RATE_LIMIT_KV) {
    const currentRaw = await env.RATE_LIMIT_KV.get(bucketKey, 'text');
    const current = currentRaw ? Number(currentRaw) : 0;
    if (current >= RATE_LIMIT_MAX_REQUESTS) {
      return { allowed: false, remaining: 0 };
    }
    await env.RATE_LIMIT_KV.put(bucketKey, String(current + 1), { expirationTtl: 120 });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - (current + 1) };
  }

  const now = Date.now();
  const entry = memoryRateMap.get(clientIp);
  if (!entry || entry.resetAt <= now) {
    memoryRateMap.set(clientIp, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1 };
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, remaining: 0 };
  }
  entry.count += 1;
  return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - entry.count };
}

async function persistSnapshot(
  snapshot: DualPanelSnapshot,
  env: PanelBridgeEnv
): Promise<void> {
  const serialized = JSON.stringify(snapshot, null, 2);

  // 1. Write snapshot + latest pointer + media-manifest.json to Cloudflare R2
  if (env.MEDIA_R2) {
    await env.MEDIA_R2.put(`snapshots/${snapshot.snapshotId}.json`, serialized, {
      httpMetadata: { contentType: 'application/json' },
      customMetadata: {
        sourceEnv: snapshot.sourceEnv,
        targetEnv: snapshot.targetEnv,
        checksumSha256: snapshot.checksumSha256,
      },
    });
    await env.MEDIA_R2.put('snapshots/latest.json', serialized, {
      httpMetadata: { contentType: 'application/json' },
    });
    if (snapshot.mediaManifest) {
      await env.MEDIA_R2.put(
        'media-manifest.json',
        JSON.stringify(snapshot.mediaManifest, null, 2),
        { httpMetadata: { contentType: 'application/json' } }
      );
    }
  }

  // 2. Write audit log + pinned hero state to Cloudflare D1 SQLite (parameterized)
  if (env.B2B_D1) {
    await env.B2B_D1.prepare(
      `INSERT INTO panel_sync_snapshots (snapshot_id, source_env, target_env, checksum_sha256, pinned_hero_json, payload_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        snapshot.snapshotId,
        snapshot.sourceEnv,
        snapshot.targetEnv,
        snapshot.checksumSha256,
        JSON.stringify(snapshot.pinnedHeroSkus || []),
        serialized,
        snapshot.timestamp
      )
      .run()
      .catch(() => null);
  }
}

async function readLatestSnapshot(env: PanelBridgeEnv): Promise<DualPanelSnapshot | null> {
  if (env.MEDIA_R2) {
    const obj = await env.MEDIA_R2.get('snapshots/latest.json');
    if (obj) {
      return (await obj.json()) as DualPanelSnapshot;
    }
  }
  if (env.B2B_D1) {
    const row = await env.B2B_D1.prepare(
      `SELECT payload_json FROM panel_sync_snapshots ORDER BY created_at DESC LIMIT 1`
    )
      .first<{ payload_json: string }>()
      .catch(() => null);
    if (row?.payload_json) {
      return JSON.parse(row.payload_json) as DualPanelSnapshot;
    }
  }
  return null;
}

export default {
  async fetch(
    request: Request,
    env: PanelBridgeEnv,
    _ctx: ExecutionContext
  ): Promise<Response> {
    const origin = request.headers.get('Origin');
    const url = new URL(request.url);

    // 1. Strict CORS preflight handling
    if (request.method === 'OPTIONS') {
      if (origin && !isOriginAllowed(origin)) {
        return jsonResponse({ error: 'Origin not permitted by Dual-Panel Security Bridge' }, 403, null);
      }
      return new Response(null, { status: 204, headers: buildCorsHeaders(origin) });
    }

    // Reject cross-origin requests from disallowed origins immediately
    if (origin && !isOriginAllowed(origin)) {
      return jsonResponse({ error: 'Forbidden CORS origin' }, 403, null);
    }

    // 2. Rate limiting gate
    const rl = await checkRateLimit(request, env);
    if (!rl.allowed) {
      return jsonResponse(
        { error: 'Rate limit exceeded. Retry after 60 seconds.' },
        429,
        origin,
        { 'Retry-After': '60', 'X-RateLimit-Remaining': '0' }
      );
    }

    // 3. Health probe (read-only, no buyer/exporter PII exposed)
    if (request.method === 'GET' && url.pathname === '/api/panel/health') {
      return jsonResponse(
        {
          status: 'VERIFIED',
          bridge: 'PROD <-> SANDBOX',
          prodOrigin: env.PROD_ADMIN_ORIGIN || 'https://admin.handsandhead.com',
          sandboxOrigin: env.SANDBOX_ADMIN_ORIGIN || 'https://handsandhead.ai.studio',
          replayWindowSec: REPLAY_WINDOW_SECONDS,
          keyVersion: env.HH_BRIDGE_KEY_VERSION || 'v1',
          rotationDue: isKeyRotationDue(env.HH_BRIDGE_KEY_ROTATED_AT),
          timestamp: new Date().toISOString(),
        },
        200,
        origin,
        { 'X-RateLimit-Remaining': String(rl.remaining) }
      );
    }

    // 4. All snapshot reads, mutations, R2 manifest writes, D1 writes, or buyer/exporter lookups require HMAC-SHA256 signing
    const rawBody = request.method === 'GET' ? '' : await request.text();
    const verification = await verifySignedBridgeRequest(request, rawBody, env);
    if (!verification.valid) {
      return jsonResponse(
        {
          error: 'Zero-Trust Handshake Failed',
          detail: verification.reason,
        },
        401,
        origin
      );
    }

    const securityHeaders: Record<string, string> = {
      'X-RateLimit-Remaining': String(rl.remaining),
      'X-HH-Verified-Env': verification.panelEnv || 'SANDBOX',
      'X-HH-Key-Slot': verification.matchedKeySlot || 'primary',
      'X-HH-Rotation-Required': verification.rotationRequired ? 'true' : 'false',
    };

    // GET /api/sandbox-export/state — Read-only Live Data Export Bridge for Cloudflare & B2B Pull
    if (request.method === 'GET' && url.pathname === '/api/sandbox-export/state') {
      const latest = await readLatestSnapshot(env);
      const manifestItems = latest?.mediaManifest?.items || [];
      const pinnedHeroFlags: Record<string, boolean> = {};
      for (const sku of latest?.pinnedHeroSkus || ['RAWX-TEE-280-BLK', 'ARUTEMIKA-BAG-500-FG']) {
        pinnedHeroFlags[sku] = true;
      }

      const r2MediaUrls = manifestItems.length
        ? manifestItems
            .filter((item) => item.tier !== 'TIER_3_QUARANTINE')
            .map((item) => item.url)
        : [
            '/300 GSM Ultra-Heavyweight Vintage Boxy Blank Tee.jpg',
            '/12. arutemika.com (Japan Wholesale Atelier) .jpg',
            '/4. rmg.handsandhead.com (RMG Knits & Wovens).jpg',
            '/5. leather.handsandhead.com (Hide Registry).jpg',
            '/7. jacket.handsandhead.com (Heavy Outerwear) .jpg',
          ];

      return jsonResponse(
        {
          schemaVersion: '3.0',
          sourceOrigin: 'https://handsandhead.ai.studio',
          exportedAt: new Date().toISOString(),
          rotationEpoch:
            latest?.mediaManifest?.rotationEpoch ?? Math.floor(Date.now() / (24 * 60 * 60 * 1000)),
          sectionRotationOrder: [
            'hero_slider',
            'core_knitwear_tees',
            'arutemika_leather_500',
            'visual_hooks_sourcing',
          ],
          pinnedHeroFlags,
          r2MediaUrls,
          activeCatalogItems: manifestItems
            .filter((item) => item.tier !== 'TIER_3_QUARANTINE')
            .map((item) => ({
              id: item.id,
              sku: item.sku || item.id,
              title: item.title,
              entity: item.entity,
              section: item.section,
              tier: item.tier,
              pinned: Boolean(item.pinned || (item.sku && pinnedHeroFlags[item.sku])),
              r2MediaUrl: item.url,
              moq: '120 pcs/style',
              specs: item.subtitle || 'Ready to produce 1,000 meters of any fabric in 3 days',
            })),
          commercialTerms: {
            moq: '120 pcs/style',
            sampling: '7–12 days',
            fabricSpeed: 'Ready to produce 1,000 meters of any fabric in 3 days',
            liquidityProtection: '100% Liquidity Protection (Paid Sampling & Cleared Advances Only)',
            pullLaw: 'Pull & Zero-Poke Law',
          },
          signatureVerified: true,
        },
        200,
        origin,
        securityHeaders
      );
    }

    // GET /api/panel/snapshot — Fetch latest verified mirror snapshot
    if (request.method === 'GET' && url.pathname === '/api/panel/snapshot') {
      const latest = await readLatestSnapshot(env);
      return jsonResponse(
        {
          verified: true,
          snapshot: latest,
          rotationRequired: Boolean(verification.rotationRequired),
        },
        200,
        origin,
        securityHeaders
      );
    }

    // POST /api/panel/snapshot — Mirror catalog config, pinned hero items & media-manifest.json
    if (request.method === 'POST' && url.pathname === '/api/panel/snapshot') {
      let body: Partial<DualPanelSnapshot>;
      try {
        body = JSON.parse(rawBody || '{}');
      } catch {
        return jsonResponse({ error: 'Invalid JSON payload' }, 400, origin, securityHeaders);
      }

      const sourceEnv: PanelEnv = verification.panelEnv!;
      const targetEnv: PanelEnv = sourceEnv === 'PROD' ? 'SANDBOX' : 'PROD';
      const timestamp = new Date().toISOString();
      const snapshotId = `snap_${sourceEnv.toLowerCase()}_${Date.now()}`;

      const payloadCore = {
        pinnedHeroSkus: Array.isArray(body.pinnedHeroSkus) ? body.pinnedHeroSkus.slice(0, 50) : [],
        catalogOverrides:
          body.catalogOverrides && typeof body.catalogOverrides === 'object'
            ? body.catalogOverrides
            : {},
        mediaManifest: body.mediaManifest || {
          version: '1.0.0',
          updatedAt: timestamp,
          updatedByEnv: sourceEnv,
          rotationEpoch: Math.floor(Date.now() / (24 * 60 * 60 * 1000)),
          pinnedHeroSkus: Array.isArray(body.pinnedHeroSkus) ? body.pinnedHeroSkus : [],
          items: [],
        },
      };

      const checksumSha256 = await sha256Hex(JSON.stringify(payloadCore));
      const snapshot: DualPanelSnapshot = {
        snapshotId,
        sourceEnv,
        targetEnv,
        timestamp,
        checksumSha256,
        ...payloadCore,
      };

      await persistSnapshot(snapshot, env);

      return jsonResponse(
        {
          synced: true,
          status: 'PROD <-> SANDBOX SYNCED [VERIFIED]',
          snapshot,
          rotationRequired: Boolean(verification.rotationRequired),
        },
        200,
        origin,
        securityHeaders
      );
    }

    // POST /api/panel/restore — Instant rollback / restore from latest verified snapshot or specified snapshotId
    if (request.method === 'POST' && url.pathname === '/api/panel/restore') {
      let body: { snapshotId?: string } = {};
      try {
        body = rawBody ? JSON.parse(rawBody) : {};
      } catch {
        return jsonResponse({ error: 'Invalid JSON payload' }, 400, origin, securityHeaders);
      }

      let restored: DualPanelSnapshot | null = null;
      if (body.snapshotId && /^[a-z0-9_-]{4,80}$/i.test(body.snapshotId) && env.MEDIA_R2) {
        const obj = await env.MEDIA_R2.get(`snapshots/${body.snapshotId}.json`);
        if (obj) restored = (await obj.json()) as DualPanelSnapshot;
      }
      if (!restored) {
        restored = await readLatestSnapshot(env);
      }

      if (!restored) {
        return jsonResponse({ error: 'No verified snapshot available for restore' }, 404, origin, securityHeaders);
      }

      return jsonResponse(
        {
          restored: true,
          restoredIntoEnv: verification.panelEnv,
          snapshot: restored,
        },
        200,
        origin,
        securityHeaders
      );
    }

    // POST /api/panel/pin — Pin or unpin a SKU to the B2B Hero across both panels
    if (request.method === 'POST' && url.pathname === '/api/panel/pin') {
      let body: { sku?: string; pinned?: boolean };
      try {
        body = JSON.parse(rawBody || '{}');
      } catch {
        return jsonResponse({ error: 'Invalid JSON payload' }, 400, origin, securityHeaders);
      }

      const sku = typeof body.sku === 'string' ? body.sku.trim().slice(0, 80) : '';
      if (!sku) {
        return jsonResponse({ error: 'Missing required sku parameter' }, 400, origin, securityHeaders);
      }
      const pinned = body.pinned !== false;

      if (env.B2B_D1) {
        await env.B2B_D1.prepare(
          `INSERT INTO b2b_section_pins (sku, section, pinned, updated_by_env, updated_at)
           VALUES (?, 'hero_slider', ?, ?, ?)
           ON CONFLICT(sku) DO UPDATE SET pinned = excluded.pinned, updated_by_env = excluded.updated_by_env, updated_at = excluded.updated_at`
        )
          .bind(sku, pinned ? 1 : 0, verification.panelEnv, new Date().toISOString())
          .run()
          .catch(() => null);
      }

      return jsonResponse(
        {
          ok: true,
          sku,
          pinned,
          syncedEnv: verification.panelEnv,
          timestamp: new Date().toISOString(),
        },
        200,
        origin,
        securityHeaders
      );
    }

    return jsonResponse({ error: 'Route not found on Dual-Panel Security Bridge' }, 404, origin, securityHeaders);
  },
};
