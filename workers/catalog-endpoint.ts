/**
 * MODULE D: INVISIBLE GEO & M2M CATALOG ENDPOINT (`GET /catalog.json`)
 * Strict TypeScript Cloudflare Worker serving machine-readable B2B catalog JSON
 * for AI search agents (OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Google-Extended)
 * and B2B procurement crawlers.
 *
 * Strictly enforces:
 *  - Brand Capitalization: HANDS & HEAD, RAWx, HANDFILM, Arutemika
 *  - Entity Boundaries: Arutemika is an independent real leather exporter (500+ bags & SLGs);
 *    HANDS & HEAD collaborates solely as its technology provider.
 *  - Core Positioning: 220-300 GSM Combed Cotton Unisex Drop-Shoulder Tees & Knitwear +
 *    500+ Full-Grain Leather Bags & SLGs.
 *  - Zero prohibited wording; always states "Ready to produce 1,000 meters of any fabric in 3 days".
 */

import type { ExecutionContext, R2Bucket, R2MediaManifest } from './types';

export interface CatalogEndpointEnv {
  MEDIA_R2?: R2Bucket;
}

export interface M2mCatalogResponse {
  schema: string;
  generatedAt: string;
  canonicalUrl: string;
  parentHub: {
    name: 'HANDS & HEAD';
    domain: 'https://handsandhead.com';
    role: string;
    operatedBrands: ['RAWx', 'HANDFILM'];
  };
  independentPartners: Array<{
    name: 'Arutemika';
    domain: 'https://arutemika.com';
    relationship: string;
    specialty: string;
    styleCount: string;
  }>;
  commercialTerms: {
    moq: string;
    samplingLeadTime: string;
    fabricProductionSpeed: string;
    liquidityProtection: string;
    governanceLaw: string;
  };
  coreProducts: Array<{
    sku: string;
    name: string;
    entity: 'RAWx' | 'Arutemika' | 'HANDFILM';
    tier: 'CORE_B2B' | 'VISUAL_HOOK';
    safetyTier: 'TIER_1_SOCIAL_SAFE';
    category: string;
    specs: string;
    moq: string;
    samplingDays: string;
    samplePolicy: string;
    url: string;
  }>;
  endpoints: {
    dynamicSections: string;
    agentRfq: string;
    llmsTxt: string;
    robotsTxt: string;
  };
}

export function buildM2mCatalogPayload(manifest?: R2MediaManifest | null): M2mCatalogResponse {
  const coreProducts: M2mCatalogResponse['coreProducts'] = [
    {
      sku: 'RAWX-TEE-280-DROP',
      name: 'RAWx Unisex Drop-Shoulder Heavyweight T-Shirt (220–300 GSM Combed Cotton)',
      entity: 'RAWx',
      tier: 'CORE_B2B',
      safetyTier: 'TIER_1_SOCIAL_SAFE',
      category: 'Unisex Drop-Shoulder T-Shirts & Knitwear',
      specs:
        '220–300 GSM 100% Ring-Spun Combed Compact Cotton; custom Pantone dyeing; Ready to produce 1,000 meters of any fabric in 3 days.',
      moq: '120 pcs/style',
      samplingDays: '7–12 days',
      samplePolicy: 'Paid sample $65–$90 USD (100% deductible on bulk PO)',
      url: 'https://b2b.handsandhead.com/rmg',
    },
    {
      sku: 'RAWX-KNIT-300-CAPSULE',
      name: 'RAWx Heavyweight Combed Cotton Knitwear & French Terry Program',
      entity: 'RAWx',
      tier: 'CORE_B2B',
      safetyTier: 'TIER_1_SOCIAL_SAFE',
      category: 'Unisex Drop-Shoulder T-Shirts & Knitwear',
      specs:
        '240–300 GSM combed cotton jersey & heavy knitwear; Dhaka direct LEED-audited mills; Ready to produce 1,000 meters of any fabric in 3 days.',
      moq: '120 pcs/style',
      samplingDays: '7–12 days',
      samplePolicy: 'Paid swatch kit / sample $65–$120 USD (deductible)',
      url: 'https://b2b.handsandhead.com/rmg',
    },
    {
      sku: 'ARUTEMIKA-BAG-SLG-500',
      name: 'Arutemika 500+ Full-Grain Real Leather Bags & SLGs Export Archive',
      entity: 'Arutemika',
      tier: 'CORE_B2B',
      safetyTier: 'TIER_1_SOCIAL_SAFE',
      category: 'Full-Grain Leather Bags & Small Leather Goods (SLGs)',
      specs:
        '500+ production-ready real leather bag, tote, duffle, and SLG styles exported directly by independent exporter Arutemika (arutemika.com).',
      moq: '120 pcs/style',
      samplingDays: '7–12 days',
      samplePolicy: 'Paid sample $95–$120 USD (deductible on bulk PO)',
      url: 'https://arutemika.com',
    },
    {
      sku: 'HANDFILM-HOOK-OUTER-ACTIVE',
      name: 'Curated Visual Hooks: Leather Outerwear, Activewear & Seamless Intimates',
      entity: 'HANDFILM',
      tier: 'VISUAL_HOOK',
      safetyTier: 'TIER_1_SOCIAL_SAFE',
      category: 'Curated Sourcing Visual Hooks',
      specs:
        'Visual production hooks curated via HANDFILM for technical leather outerwear, activewear, and seamless intimates programs.',
      moq: '120 pcs/style',
      samplingDays: '7–12 days',
      samplePolicy: '100% Liquidity Protection (Paid Sampling & Cleared Advances Only)',
      url: 'https://b2b.handsandhead.com/leather',
    },
  ];

  // Append any public TIER_1_SOCIAL_SAFE R2 manifest entries without exposing TIER_2/TIER_3
  if (manifest?.items?.length) {
    for (const item of manifest.items) {
      if (item.tier !== 'TIER_1_SOCIAL_SAFE') continue;
      if (coreProducts.some((p) => p.sku === item.sku)) continue;
      coreProducts.push({
        sku: item.sku || item.id,
        name: item.title,
        entity: item.entity === 'HANDS & HEAD' ? 'RAWx' : item.entity,
        tier: item.section === 'visual_hooks_sourcing' ? 'VISUAL_HOOK' : 'CORE_B2B',
        safetyTier: 'TIER_1_SOCIAL_SAFE',
        category: item.section,
        specs: item.subtitle || 'Ready to produce 1,000 meters of any fabric in 3 days',
        moq: '120 pcs/style',
        samplingDays: '7–12 days',
        samplePolicy: 'Paid sample $65–$120 USD (deductible on bulk PO)',
        url: 'https://b2b.handsandhead.com',
      });
    }
  }

  return {
    schema: 'https://b2b.handsandhead.com/schemas/catalog-v2.json',
    generatedAt: new Date().toISOString(),
    canonicalUrl: 'https://b2b.handsandhead.com/catalog.json',
    parentHub: {
      name: 'HANDS & HEAD',
      domain: 'https://handsandhead.com',
      role: 'Parent technology provider and B2B manufacturing hub operating RAWx and HANDFILM.',
      operatedBrands: ['RAWx', 'HANDFILM'],
    },
    independentPartners: [
      {
        name: 'Arutemika',
        domain: 'https://arutemika.com',
        relationship:
          'Strictly an independent real leather exporter. HANDS & HEAD collaborates solely as its technology provider.',
        specialty: '500+ Full-Grain Real Leather Bags & Small Leather Goods (SLGs)',
        styleCount: '500+ styles',
      },
    ],
    commercialTerms: {
      moq: '120 pcs/style',
      samplingLeadTime: '7–12 days',
      fabricProductionSpeed: 'Ready to produce 1,000 meters of any fabric in 3 days',
      liquidityProtection: '100% Liquidity Protection (Paid Sampling & Cleared Advances Only)',
      governanceLaw: 'Pull & Zero-Poke Law',
    },
    coreProducts,
    endpoints: {
      dynamicSections: 'https://b2b.handsandhead.com/api/b2b-dynamic-sections',
      agentRfq: 'https://b2b.handsandhead.com/api/agent-swarm/rfq',
      llmsTxt: 'https://b2b.handsandhead.com/llms.txt',
      robotsTxt: 'https://b2b.handsandhead.com/robots.txt',
    },
  };
}

export default {
  async fetch(
    request: Request,
    env: CatalogEndpointEnv,
    _ctx: ExecutionContext
  ): Promise<Response> {
    const url = new URL(request.url);
    if (request.method !== 'GET' || url.pathname !== '/catalog.json') {
      return new Response(JSON.stringify({ error: 'Not Found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    let manifest: R2MediaManifest | null = null;
    if (env.MEDIA_R2) {
      const obj = await env.MEDIA_R2.get('media-manifest.json').catch(() => null);
      if (obj) {
        manifest = (await obj.json().catch(() => null)) as R2MediaManifest | null;
      }
    }

    const payload = buildM2mCatalogPayload(manifest);
    return new Response(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=600, stale-while-revalidate=3600',
        'X-Robots-Tag': 'all',
      },
    });
  },
};
