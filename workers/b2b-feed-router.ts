/**
 * MODULE B: UNIFIED DYNAMIC FEED & AUTO-ROTATION WORKER
 * Strict TypeScript Cloudflare Worker with 24h Cron Trigger (see wrangler.toml: "0 *\/24 * * *")
 *
 * Bridges:
 *  - Cloudflare R2 (`media-manifest.json`)
 *  - Firebase Firestore REST (optional live override feed)
 *  - Cloudflare D1 SQLite (`b2b_section_pins`, `b2b_rotation_state`)
 *
 * Asset Safety Tiering:
 *  - TIER_1_SOCIAL_SAFE   -> Public hero & grid on b2b.handsandhead.com
 *  - TIER_2_WEB_EDITORIAL -> Strictly gated to lingerie.handsandhead.com & storyboard.handsandhead.com
 *  - TIER_3_QUARANTINE    -> Strictly excluded from all public and editorial responses
 *
 * Sections rotated every 24-48h (respecting `pinned: true` overrides from PROD or SANDBOX):
 *  - hero_slider
 *  - core_knitwear_tees      (Unisex Drop-Shoulder T-Shirts & Knitwear, 220-300 GSM Combed Cotton)
 *  - arutemika_leather_500   (Arutemika independent real leather exporter: 500+ Bags & SLGs)
 *  - visual_hooks_sourcing   (Leather outerwear, activewear, intimates/lingerie visual hooks)
 */

import type {
  D1Database,
  ExecutionContext,
  R2Bucket,
  R2MediaManifest,
  R2MediaManifestItem,
  ScheduledController,
} from './types';
import {
  buildCorsHeaders,
  computeHmacSha256,
  isOriginAllowed,
  PanelBridgeEnv,
  verifySignedBridgeRequest,
} from './panel-security-bridge';

export interface B2bFeedRouterEnv extends PanelBridgeEnv {
  B2B_D1?: D1Database;
  MEDIA_R2?: R2Bucket;
  FIREBASE_PROJECT_ID?: string;
  R2_PUBLIC_BASE_URL?: string;
  ROTATION_INTERVAL_HOURS?: string;
  AI_STUDIO_UPSTREAM_EXPORT_URL?: string;
}

export type DynamicSectionKey =
  | 'hero_slider'
  | 'core_knitwear_tees'
  | 'arutemika_leather_500'
  | 'visual_hooks_sourcing';

export interface DynamicSectionsPayload {
  schemaVersion: '2.0';
  rotationEpoch: number;
  rotationIntervalHours: number;
  lastRotatedAt: string;
  nextRotationAt: string;
  requestDomain: string;
  editorialGateUnlocked: boolean;
  commercialTerms: {
    moq: string;
    sampling: string;
    fabricSpeed: string;
    liquidityProtection: string;
    pullLaw: string;
  };
  sections: Record<DynamicSectionKey, R2MediaManifestItem[]>;
}

const TIER_2_ALLOWED_HOSTS = new Set<string>([
  'lingerie.handsandhead.com',
  'storyboard.handsandhead.com',
]);

const DEFAULT_FALLBACK_ITEMS: R2MediaManifestItem[] = [
  {
    id: 'rawx-tee-280-hero',
    key: 'r2/rawx/unisex-drop-shoulder-280gsm.jpg',
    url: '/4. rmg.handsandhead.com (RMG Knits & Wovens).jpg',
    mediaType: 'image',
    tier: 'TIER_1_SOCIAL_SAFE',
    section: 'hero_slider',
    title: 'RAWx 280 GSM Unisex Drop-Shoulder Heavyweight Tee',
    subtitle: 'Combed Compact Cotton | MOQ: 120 pcs/style | Ready to produce 1,000 meters of any fabric in 3 days',
    sku: 'RAWX-TEE-280-BLK',
    entity: 'RAWx',
    pinned: true,
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'arutemika-bags-500-hero',
    key: 'r2/arutemika/full-grain-leather-500-archive.jpg',
    url: '/12. arutemika.com (Japan Wholesale Atelier) .jpg',
    mediaType: 'image',
    tier: 'TIER_1_SOCIAL_SAFE',
    section: 'hero_slider',
    title: 'Arutemika 500+ Full-Grain Real Leather Bags & SLGs',
    subtitle: 'Independent Real Leather Exporter (arutemika.com) | HANDS & HEAD Tech Partner',
    sku: 'ARUTEMIKA-BAG-500-FG',
    entity: 'Arutemika',
    pinned: true,
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'rawx-knit-220-drop',
    key: 'r2/rawx/knitwear-220gsm-combed.jpg',
    url: '/3. shop.handsandhead.com (D2C & Rapid Wholesale).jpg',
    mediaType: 'image',
    tier: 'TIER_1_SOCIAL_SAFE',
    section: 'core_knitwear_tees',
    title: '220–300 GSM Combed Cotton Unisex Drop-Shoulder Knitwear',
    subtitle: 'MOQ: 120 pcs/style | Sampling: 7–12 days | Ready to produce 1,000 meters of any fabric in 3 days',
    sku: 'RAWX-KNIT-220-300',
    entity: 'RAWx',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'rawx-knit-300-boxy',
    key: 'r2/rawx/boxy-300gsm-heavy-jersey.jpg',
    url: '/4. rmg.handsandhead.com (RMG Knits & Wovens).jpg',
    mediaType: 'image',
    tier: 'TIER_1_SOCIAL_SAFE',
    section: 'core_knitwear_tees',
    title: '300 GSM Heavyweight Boxy Drop-Shoulder Jersey',
    subtitle: 'Custom Pantone Dyed in 3 Days | Dhaka Direct QC',
    sku: 'RAWX-TEE-300-OBS',
    entity: 'RAWx',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'arutemika-slg-bifold',
    key: 'r2/arutemika/full-grain-slg-wallet-series.jpg',
    url: '/5. leather.handsandhead.com (Hide Registry).jpg',
    mediaType: 'image',
    tier: 'TIER_1_SOCIAL_SAFE',
    section: 'arutemika_leather_500',
    title: 'Arutemika Full-Grain Calfskin SLGs & Executive Bags',
    subtitle: '500+ Real Leather Bag & SLG Styles | Independent Exporter (arutemika.com)',
    sku: 'ARUTEMIKA-SLG-042',
    entity: 'Arutemika',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'handfilm-outerwear-hook',
    key: 'r2/handfilm/leather-outerwear-reel.mp4',
    url: '/7. jacket.handsandhead.com (Heavy Outerwear) .jpg',
    mediaType: 'image',
    tier: 'TIER_1_SOCIAL_SAFE',
    section: 'visual_hooks_sourcing',
    title: 'HANDFILM Visual Hook: Leather Outerwear & Activewear Capsules',
    subtitle: 'Curated Sourcing Showcase | Paid Sampling & Cleared Advances Only',
    sku: 'HANDFILM-HOOK-OUTER-01',
    entity: 'HANDFILM',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'editorial-intimates-gated',
    key: 'r2/editorial/lingerie-seamless-lookbook.jpg',
    url: '/1. handsandhead.ai.studio (Master Portal).jpg',
    mediaType: 'image',
    tier: 'TIER_2_WEB_EDITORIAL',
    section: 'visual_hooks_sourcing',
    title: 'Seamless Intimates & Lingerie Editorial Lookbook',
    subtitle: 'Gated exclusively to lingerie.handsandhead.com & storyboard.handsandhead.com',
    sku: 'HH-EDITORIAL-INT-01',
    entity: 'HANDFILM',
    allowedDomains: ['lingerie.handsandhead.com', 'storyboard.handsandhead.com'],
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
];

function isEditorialHostUnlocked(hostname: string): boolean {
  const clean = hostname.toLowerCase().trim();
  return (
    TIER_2_ALLOWED_HOSTS.has(clean) ||
    clean.includes('lingerie.handsandhead.com') ||
    clean.includes('storyboard')
  );
}

/**
 * Deterministic rotation preserving all `pinned: true` items at the front of each section.
 */
export function rotateSectionItems(
  items: R2MediaManifestItem[],
  rotationEpoch: number,
  pinnedSkuSet: Set<string>
): R2MediaManifestItem[] {
  const pinned: R2MediaManifestItem[] = [];
  const rotatable: R2MediaManifestItem[] = [];

  for (const item of items) {
    const isPinned = Boolean(item.pinned) || (item.sku ? pinnedSkuSet.has(item.sku) : false);
    if (isPinned) {
      pinned.push({ ...item, pinned: true });
    } else {
      rotatable.push({ ...item, pinned: false });
    }
  }

  if (rotatable.length <= 1) {
    return [...pinned, ...rotatable];
  }

  const offset = Math.abs(rotationEpoch) % rotatable.length;
  const rotated = [...rotatable.slice(offset), ...rotatable.slice(0, offset)];
  return [...pinned, ...rotated];
}

async function loadUpstreamAiStudioExport(
  env: B2bFeedRouterEnv
): Promise<{ items: R2MediaManifestItem[]; pinnedSkus: string[] } | null> {
  const upstreamUrl =
    env.AI_STUDIO_UPSTREAM_EXPORT_URL || 'https://handsandhead.ai.studio/api/sandbox-export/state';
  const secret = env.HH_PANEL_SYNC_SECRET || env.HH_BRIDGE_HMAC_SECRET;
  if (!secret) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const ts = String(Math.floor(Date.now() / 1000));
    const urlObj = new URL(upstreamUrl);
    const canonical = `${ts}.PROD.GET.${urlObj.pathname}.`;
    const sigBytes = await computeHmacSha256(secret, canonical);
    const sigHex = Array.from(sigBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const res = await fetch(upstreamUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'X-HH-Panel-Env': 'PROD',
        'X-HH-Timestamp': ts,
        'X-HH-Signature': sigHex,
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      pinnedHeroFlags?: Record<string, boolean>;
      activeCatalogItems?: Array<{
        id: string;
        sku: string;
        title: string;
        entity: R2MediaManifestItem['entity'];
        section: DynamicSectionKey;
        tier: R2MediaManifestItem['tier'];
        pinned?: boolean;
        r2MediaUrl: string;
        specs?: string;
      }>;
    };

    const pinnedSkus = Object.entries(data.pinnedHeroFlags || {})
      .filter(([, v]) => Boolean(v))
      .map(([k]) => k);

    const items: R2MediaManifestItem[] = (data.activeCatalogItems || []).map((item) => ({
      id: item.id,
      key: item.r2MediaUrl,
      url: item.r2MediaUrl,
      mediaType: 'image',
      tier: item.tier || 'TIER_1_SOCIAL_SAFE',
      section: item.section || 'core_knitwear_tees',
      title: item.title,
      subtitle: item.specs,
      sku: item.sku,
      entity: item.entity || 'RAWx',
      pinned: Boolean(item.pinned),
      updatedAt: new Date().toISOString(),
    }));

    return { items, pinnedSkus };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function loadR2Manifest(env: B2bFeedRouterEnv): Promise<R2MediaManifest | null> {
  if (!env.MEDIA_R2) return null;
  try {
    const obj = await env.MEDIA_R2.get('media-manifest.json');
    if (!obj) return null;
    const parsed = (await obj.json()) as R2MediaManifest;
    return parsed && Array.isArray(parsed.items) ? parsed : null;
  } catch {
    return null;
  }
}

async function loadPinnedSkusFromD1(env: B2bFeedRouterEnv): Promise<Set<string>> {
  const pins = new Set<string>();
  if (!env.B2B_D1) return pins;
  try {
    const result = await env.B2B_D1.prepare(
      `SELECT sku FROM b2b_section_pins WHERE pinned = 1`
    ).all<{ sku: string }>();
    for (const row of result.results || []) {
      if (row.sku) pins.add(row.sku);
    }
  } catch {
    // D1 table optional on fresh bootstrap
  }
  return pins;
}

async function loadOrAdvanceRotationState(
  env: B2bFeedRouterEnv,
  forceIncrement = false
): Promise<{ epoch: number; lastRotatedAt: string; intervalHours: number }> {
  const intervalHours = Math.max(24, Math.min(48, Number(env.ROTATION_INTERVAL_HOURS) || 24));
  const computedEpoch = Math.floor(Date.now() / (intervalHours * 60 * 60 * 1000));
  const nowIso = new Date().toISOString();

  if (!env.B2B_D1) {
    return {
      epoch: forceIncrement ? computedEpoch + 1 : computedEpoch,
      lastRotatedAt: nowIso,
      intervalHours,
    };
  }

  try {
    const existing = await env.B2B_D1.prepare(
      `SELECT rotation_epoch, last_rotated_at FROM b2b_rotation_state WHERE id = 'singleton'`
    ).first<{ rotation_epoch: number; last_rotated_at: string }>();

    const nextEpoch = forceIncrement
      ? (existing?.rotation_epoch ?? computedEpoch) + 1
      : Math.max(existing?.rotation_epoch ?? computedEpoch, computedEpoch);

    if (!existing || forceIncrement || nextEpoch > existing.rotation_epoch) {
      await env.B2B_D1.prepare(
        `INSERT INTO b2b_rotation_state (id, rotation_epoch, last_rotated_at)
         VALUES ('singleton', ?, ?)
         ON CONFLICT(id) DO UPDATE SET rotation_epoch = excluded.rotation_epoch, last_rotated_at = excluded.last_rotated_at`
      )
        .bind(nextEpoch, nowIso)
        .run();
      return { epoch: nextEpoch, lastRotatedAt: nowIso, intervalHours };
    }

    return {
      epoch: existing.rotation_epoch,
      lastRotatedAt: existing.last_rotated_at || nowIso,
      intervalHours,
    };
  } catch {
    return {
      epoch: forceIncrement ? computedEpoch + 1 : computedEpoch,
      lastRotatedAt: nowIso,
      intervalHours,
    };
  }
}

async function buildDynamicSections(
  env: B2bFeedRouterEnv,
  requestHost: string,
  forceRotate = false
): Promise<DynamicSectionsPayload> {
  const [upstream, manifest, d1Pins, rotation] = await Promise.all([
    loadUpstreamAiStudioExport(env),
    loadR2Manifest(env),
    loadPinnedSkusFromD1(env),
    loadOrAdvanceRotationState(env, forceRotate),
  ]);

  for (const sku of upstream?.pinnedSkus || []) {
    d1Pins.add(sku);
  }
  for (const sku of manifest?.pinnedHeroSkus || []) {
    d1Pins.add(sku);
  }

  const editorialUnlocked = isEditorialHostUnlocked(requestHost);
  const rawItems = upstream?.items?.length
    ? upstream.items
    : manifest?.items?.length
    ? manifest.items
    : DEFAULT_FALLBACK_ITEMS;

  // Enforce strict TIER_1 / TIER_2 / TIER_3 asset gating
  const gatedItems = rawItems.filter((item) => {
    if (item.tier === 'TIER_3_QUARANTINE') return false;
    if (item.tier === 'TIER_2_WEB_EDITORIAL') {
      return editorialUnlocked;
    }
    return item.tier === 'TIER_1_SOCIAL_SAFE';
  });

  const bucketed: Record<DynamicSectionKey, R2MediaManifestItem[]> = {
    hero_slider: [],
    core_knitwear_tees: [],
    arutemika_leather_500: [],
    visual_hooks_sourcing: [],
  };

  for (const item of gatedItems) {
    if (bucketed[item.section]) {
      bucketed[item.section].push(item);
    }
  }

  const nextRotationMs =
    Date.parse(rotation.lastRotatedAt) + rotation.intervalHours * 60 * 60 * 1000;

  return {
    schemaVersion: '2.0',
    rotationEpoch: rotation.epoch,
    rotationIntervalHours: rotation.intervalHours,
    lastRotatedAt: rotation.lastRotatedAt,
    nextRotationAt: new Date(
      Number.isFinite(nextRotationMs) ? nextRotationMs : Date.now() + 86_400_000
    ).toISOString(),
    requestDomain: requestHost,
    editorialGateUnlocked: editorialUnlocked,
    commercialTerms: {
      moq: '120 pcs/style',
      sampling: '7–12 days',
      fabricSpeed: 'Ready to produce 1,000 meters of any fabric in 3 days',
      liquidityProtection: '100% Liquidity Protection (Paid Sampling & Cleared Advances Only)',
      pullLaw: 'Pull & Zero-Poke Law',
    },
    sections: {
      hero_slider: rotateSectionItems(bucketed.hero_slider, rotation.epoch, d1Pins),
      core_knitwear_tees: rotateSectionItems(bucketed.core_knitwear_tees, rotation.epoch, d1Pins),
      arutemika_leather_500: rotateSectionItems(
        bucketed.arutemika_leather_500,
        rotation.epoch,
        d1Pins
      ),
      visual_hooks_sourcing: rotateSectionItems(
        bucketed.visual_hooks_sourcing,
        rotation.epoch,
        d1Pins
      ),
    },
  };
}

export default {
  // Cron Trigger (0 */24 * * * in wrangler.toml):
  // Advances rotation epoch every 24h while preserving `pinned: true` overrides
  // and writes a fresh pre-computed feed cache back to R2.
  async scheduled(
    _controller: ScheduledController,
    env: B2bFeedRouterEnv,
    ctx: ExecutionContext
  ): Promise<void> {
    ctx.waitUntil(
      (async () => {
        const payload = await buildDynamicSections(env, 'b2b.handsandhead.com', true);
        if (env.MEDIA_R2) {
          await env.MEDIA_R2.put(
            'cache/b2b-dynamic-sections.json',
            JSON.stringify(payload, null, 2),
            { httpMetadata: { contentType: 'application/json' } }
          );
        }
      })()
    );
  },

  async fetch(
    request: Request,
    env: B2bFeedRouterEnv,
    _ctx: ExecutionContext
  ): Promise<Response> {
    const origin = request.headers.get('Origin');
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      if (origin && !isOriginAllowed(origin)) {
        return new Response(JSON.stringify({ error: 'Forbidden CORS origin' }), { status: 403 });
      }
      return new Response(null, { status: 204, headers: buildCorsHeaders(origin) });
    }

    // Determine requesting domain for TIER_2_WEB_EDITORIAL gating
    const domainParam = url.searchParams.get('domain');
    const requestHost =
      domainParam ||
      (origin ? new URL(origin).hostname : '') ||
      request.headers.get('X-Forwarded-Host') ||
      url.hostname ||
      'b2b.handsandhead.com';

    if (request.method === 'GET' && url.pathname === '/api/b2b-dynamic-sections') {
      const payload = await buildDynamicSections(env, requestHost, false);
      return new Response(JSON.stringify(payload), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          ...buildCorsHeaders(origin),
          'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
        },
      });
    }

    // Authenticated manual 1-tap rotation from Admin Panel / Mobile Seller OS
    if (request.method === 'POST' && url.pathname === '/api/b2b-dynamic-sections/rotate') {
      const rawBody = await request.text();
      const verified = await verifySignedBridgeRequest(request, rawBody, env);
      if (!verified.valid) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized rotation trigger', detail: verified.reason }),
          {
            status: 401,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              ...buildCorsHeaders(origin),
            },
          }
        );
      }

      const payload = await buildDynamicSections(env, requestHost, true);
      if (env.MEDIA_R2) {
        await env.MEDIA_R2.put(
          'cache/b2b-dynamic-sections.json',
          JSON.stringify(payload, null, 2),
          { httpMetadata: { contentType: 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ rotated: true, ...payload }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          ...buildCorsHeaders(origin),
        },
      });
    }

    return new Response(JSON.stringify({ error: 'Not Found' }), {
      status: 404,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        ...buildCorsHeaders(origin),
      },
    });
  },
};
