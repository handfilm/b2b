import { useCallback, useEffect, useState } from 'react';
import { detectPanelEnv, getSafeEnv, withBootTimeout } from '../utils/safeEnv';

export interface SandboxExportCatalogItem {
  id: string;
  sku: string;
  title: string;
  entity: 'HANDS & HEAD' | 'RAWx' | 'HANDFILM' | 'Arutemika';
  section:
    | 'hero_slider'
    | 'core_knitwear_tees'
    | 'arutemika_leather_500'
    | 'visual_hooks_sourcing';
  tier: 'TIER_1_SOCIAL_SAFE' | 'TIER_2_WEB_EDITORIAL';
  pinned: boolean;
  r2MediaUrl: string;
  moq: string;
  specs: string;
}

export interface SandboxExportState {
  schemaVersion: '3.0';
  sourceOrigin: 'https://handsandhead.ai.studio';
  exportedAt: string;
  rotationEpoch: number;
  sectionRotationOrder: Array<
    'hero_slider' | 'core_knitwear_tees' | 'arutemika_leather_500' | 'visual_hooks_sourcing'
  >;
  pinnedHeroFlags: Record<string, boolean>;
  r2MediaUrls: string[];
  activeCatalogItems: SandboxExportCatalogItem[];
  commercialTerms: {
    moq: string;
    sampling: string;
    fabricSpeed: string;
    liquidityProtection: string;
    pullLaw: string;
  };
  signatureVerified?: boolean;
}

export interface UseAiStudioUpstreamResult {
  upstreamState: SandboxExportState;
  sourceMode: 'UPSTREAM_LIVE' | 'LOCAL_D1_CACHE';
  isPulling: boolean;
  lastPulledAt: string | null;
  lastError: string | null;
  pullLatestFromAiStudio: () => Promise<{ ok: boolean; source: 'UPSTREAM_LIVE' | 'LOCAL_D1_CACHE' }>;
}

const UPSTREAM_CACHE_KEY = 'hh_aistudio_upstream_export_v3';
const UPSTREAM_TIMEOUT_MS = 2500;

const FALLBACK_UPSTREAM_STATE: SandboxExportState = {
  schemaVersion: '3.0',
  sourceOrigin: 'https://handsandhead.ai.studio',
  exportedAt: new Date().toISOString(),
  rotationEpoch: Math.floor(Date.now() / (24 * 60 * 60 * 1000)),
  sectionRotationOrder: [
    'hero_slider',
    'core_knitwear_tees',
    'arutemika_leather_500',
    'visual_hooks_sourcing',
  ],
  pinnedHeroFlags: {
    'RAWX-TEE-280-BLK': true,
    'ARUTEMIKA-BAG-500-FG': true,
  },
  r2MediaUrls: [
    '/300 GSM Ultra-Heavyweight Vintage Boxy Blank Tee.jpg',
    '/12. arutemika.com (Japan Wholesale Atelier) .jpg',
    '/4. rmg.handsandhead.com (RMG Knits & Wovens).jpg',
    '/5. leather.handsandhead.com (Hide Registry).jpg',
    '/7. jacket.handsandhead.com (Heavy Outerwear) .jpg',
  ],
  activeCatalogItems: [
    {
      id: 'rawx-tee-280-core',
      sku: 'RAWX-TEE-280-BLK',
      title: 'Unisex Drop-Shoulder T-Shirt & Knitwear (220–300 GSM Combed Cotton)',
      entity: 'RAWx',
      section: 'core_knitwear_tees',
      tier: 'TIER_1_SOCIAL_SAFE',
      pinned: true,
      r2MediaUrl: '/300 GSM Ultra-Heavyweight Vintage Boxy Blank Tee.jpg',
      moq: '120 pcs/style',
      specs: '220–300 GSM Combed Cotton · Ready to produce 1,000 meters of any fabric in 3 days',
    },
    {
      id: 'arutemika-leather-500-core',
      sku: 'ARUTEMIKA-BAG-500-FG',
      title: '500+ Styles of Full-Grain Leather Bags & SLGs (Solid Brass / 316L–516SS Hardware, Zero Synthetic PU)',
      entity: 'Arutemika',
      section: 'arutemika_leather_500',
      tier: 'TIER_1_SOCIAL_SAFE',
      pinned: true,
      r2MediaUrl: '/12. arutemika.com (Japan Wholesale Atelier) .jpg',
      moq: '120 pcs/style',
      specs: 'Arutemika (arutemika.com) independent real leather exporter · Solid Brass / 316L–516SS Hardware · Zero Synthetic PU',
    },
    {
      id: 'handfilm-visual-hook-outerwear',
      sku: 'HANDFILM-HOOK-OUTER-01',
      title: 'Curated Visual Hooks: Custom Leather Outerwear, Activewear & Intimates',
      entity: 'HANDFILM',
      section: 'visual_hooks_sourcing',
      tier: 'TIER_1_SOCIAL_SAFE',
      pinned: false,
      r2MediaUrl: '/7. jacket.handsandhead.com (Heavy Outerwear) .jpg',
      moq: '120 pcs/style',
      specs: 'Curated sourcing capability · Paid sampling & cleared advances only',
    },
  ],
  commercialTerms: {
    moq: '120 pcs/style',
    sampling: '7–12 days',
    fabricSpeed: 'Ready to produce 1,000 meters of any fabric in 3 days',
    liquidityProtection: '100% Liquidity Protection (Paid Sampling & Cleared Advances Only)',
    pullLaw: 'Pull & Zero-Poke Law',
  },
};

function readCachedUpstream(): SandboxExportState {
  try {
    if (typeof window === 'undefined') return FALLBACK_UPSTREAM_STATE;
    const raw = window.localStorage.getItem(UPSTREAM_CACHE_KEY);
    if (!raw) return FALLBACK_UPSTREAM_STATE;
    const parsed = JSON.parse(raw) as SandboxExportState;
    if (parsed && Array.isArray(parsed.activeCatalogItems)) {
      return parsed;
    }
  } catch {
    // Ignore storage access failures
  }
  return FALLBACK_UPSTREAM_STATE;
}

function writeCachedUpstream(state: SandboxExportState): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(UPSTREAM_CACHE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Headless Upstream Data Pull Hook (`GET /api/sandbox-export/state`)
 * Pulls live catalog items, R2 media URLs, section rotation order, and pinned hero flags
 * from the `handsandhead.ai.studio` export bridge (via local server/worker proxy so
 * `HH_PANEL_SYNC_SECRET` HMAC signing remains strictly server-side).
 * Enforces a hard 2.5s timeout fallback to local/D1 cache so rendering never blocks.
 */
export function useAiStudioUpstream(autoPullOnMount = true): UseAiStudioUpstreamResult {
  const [upstreamState, setUpstreamState] = useState<SandboxExportState>(() =>
    readCachedUpstream()
  );
  const [sourceMode, setSourceMode] = useState<'UPSTREAM_LIVE' | 'LOCAL_D1_CACHE'>('LOCAL_D1_CACHE');
  const [isPulling, setIsPulling] = useState<boolean>(false);
  const [lastPulledAt, setLastPulledAt] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  const pullLatestFromAiStudio = useCallback(async () => {
    setIsPulling(true);
    setLastError(null);

    const panelEnv = detectPanelEnv();
    const endpoint = getSafeEnv('VITE_SANDBOX_EXPORT_URL', '/api/sandbox-export/state');

    try {
      const { data: res, timedOut } = await withBootTimeout<Response | null>(
        fetch(endpoint, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'X-HH-Panel-Env': panelEnv,
            'X-HH-Timestamp': String(Math.floor(Date.now() / 1000)),
          },
        }),
        null,
        UPSTREAM_TIMEOUT_MS
      );

      if (!timedOut && res && res.ok) {
        const json = (await res.json()) as SandboxExportState;
        if (json && Array.isArray(json.activeCatalogItems)) {
          setUpstreamState(json);
          writeCachedUpstream(json);
          setSourceMode('UPSTREAM_LIVE');
          setLastPulledAt(json.exportedAt || new Date().toISOString());
          return { ok: true, source: 'UPSTREAM_LIVE' as const };
        }
      }

      const cached = readCachedUpstream();
      setUpstreamState(cached);
      setSourceMode('LOCAL_D1_CACHE');
      setLastPulledAt(cached.exportedAt);
      if (timedOut) {
        setLastError('Upstream pull exceeded 2.5s — using local/D1 cache');
      }
      return { ok: true, source: 'LOCAL_D1_CACHE' as const };
    } catch {
      const cached = readCachedUpstream();
      setUpstreamState(cached);
      setSourceMode('LOCAL_D1_CACHE');
      setLastError('Upstream offline — rendered from local/D1 cache');
      return { ok: false, source: 'LOCAL_D1_CACHE' as const };
    } finally {
      setIsPulling(false);
    }
  }, []);

  useEffect(() => {
    if (autoPullOnMount) {
      pullLatestFromAiStudio();
    }
  }, [autoPullOnMount, pullLatestFromAiStudio]);

  return {
    upstreamState,
    sourceMode,
    isPulling,
    lastPulledAt,
    lastError,
    pullLatestFromAiStudio,
  };
}
