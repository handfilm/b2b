import { useState, useEffect } from 'react';
import { B2bCatalogProduct } from '../types';

export const ARUTEMIKA_EXPORT_CATALOG_URL = 'https://arutemika.com/export-catalog.json';

export interface ArutemikaExportItem {
  id: string;
  moldNumber: string;
  title: string;
  imageUrl: string;
  images: string[];
  leatherSpec: string;
  fobPriceRange: string;
  minPriceUSD: number;
  maxPriceUSD: number;
  moq: number;
  unit: string;
  sampleLeadTime: string;
  hsCode: string;
  categorySlug: 'leather-bags' | 'accessories';
  subcategorySlug: string;
  inspectUrl: string;
  description: string;
  asProduct: B2bCatalogProduct;
}

export interface UseArutemikaExportCatalogResult {
  items: ArutemikaExportItem[];
  isLoading: boolean;
  source: 'live' | 'fallback';
}

const VERIFIED_FALLBACK_ITEMS_RAW: Array<{
  id: string;
  moldNumber: string;
  title: string;
  imageUrl: string;
  images?: string[];
  leatherSpec: string;
  minPriceUSD: number;
  maxPriceUSD: number;
  moq: number;
  unit: string;
  sampleLeadTime: string;
  hsCode: string;
  categorySlug: 'leather-bags' | 'accessories';
  subcategorySlug: string;
  inspectUrl: string;
  description: string;
}> = [
  {
    id: 'artm-mold-01',
    moldNumber: 'MOLD #ARTM-01',
    title: 'Arutemika Full-Grain Vegetable-Tanned Cowhide Weekender Duffle',
    imageUrl: '/Arutemika Full-Grain Vegetable-Tanned Cowhide Weekender Duffle.jpg',
    leatherSpec: '1.8mm Full-Grain Veg-Tan Bovine Cowhide · Solid Cast Brass',
    minPriceUSD: 58,
    maxPriceUSD: 72,
    moq: 30,
    unit: 'pcs',
    sampleLeadTime: '7–10 Days',
    hsCode: '4202.91.00',
    categorySlug: 'leather-bags',
    subcategorySlug: 'full-grain-duffles',
    inspectUrl: 'https://arutemika.com/export-catalog?mold=ARTM-01',
    description:
      '45L weekender duffle cut from 1.8mm drum-dyed vegetable-tanned cowhide with waterproof olive cotton drill lining and heavy-duty solid brass hardware.',
  },
  {
    id: 'artm-mold-02',
    moldNumber: 'MOLD #ARTM-02',
    title: 'Arutemika Executive Slim Full-Grain Leather Briefcase',
    imageUrl: '/Arutemika Executive Slim Full-Grain Leather Briefcase.jpg',
    leatherSpec: '2.0mm Smooth Full-Grain Veg-Tan Cowhide · Solid Brass Key-Lock',
    minPriceUSD: 52,
    maxPriceUSD: 65,
    moq: 30,
    unit: 'pcs',
    sampleLeadTime: '7–10 Days',
    hsCode: '4202.11.00',
    categorySlug: 'leather-bags',
    subcategorySlug: 'executive-briefcases',
    inspectUrl: 'https://arutemika.com/export-catalog?mold=ARTM-02',
    description:
      'Architectural slim executive briefcase featuring twin document compartments, padded 16-inch laptop sleeve, trolley pass-through, and forged brass lock.',
  },
  {
    id: 'artm-mold-03',
    moldNumber: 'MOLD #ARTM-03',
    title: 'Arutemika Minimalist Commuter Rolltop Full-Grain Leather Backpack',
    imageUrl: '/Minimalist Commuter Rolltop Full-Grain Leather Backpack.jpg',
    leatherSpec: 'Full-Grain Drum-Dyed Cowhide · Fidlock V-Buckle & Brass',
    minPriceUSD: 42,
    maxPriceUSD: 59,
    moq: 30,
    unit: 'pcs',
    sampleLeadTime: '7–10 Days',
    hsCode: '4202.92.00',
    categorySlug: 'leather-bags',
    subcategorySlug: 'artisan-backpacks',
    inspectUrl: 'https://arutemika.com/export-catalog?mold=ARTM-03',
    description:
      'Expandable 22–28L architectural box-silhouette rolltop backpack built with magnetic Fidlock closure, quick-access passport pocket, and padded laptop bay.',
  },
  {
    id: 'artm-mold-04',
    moldNumber: 'MOLD #ARTM-04',
    title: 'Arutemika Artisan Full-Grain Cowhide Work Tote',
    imageUrl: '/Arutemika Artisan Full-Grain Cowhide Work Tote.jpg',
    leatherSpec: '2.2mm Full-Grain Veg-Tan Cowhide · YKK Excella Antique Brass',
    minPriceUSD: 38,
    maxPriceUSD: 48,
    moq: 50,
    unit: 'pcs',
    sampleLeadTime: '7–10 Days',
    hsCode: '4202.91.00',
    categorySlug: 'leather-bags',
    subcategorySlug: 'tote-bags',
    inspectUrl: 'https://arutemika.com/export-catalog?mold=ARTM-04',
    description:
      'Savar atelier handcrafted structured work tote meeting Tokyo JIS export standards with saddle-stitched handles and padded 16-inch laptop divider.',
  },
  {
    id: 'artm-mold-05',
    moldNumber: 'MOLD #ARTM-05',
    title: 'Arutemika Origami Triangle Slouch Calfskin Shoulder Tote',
    imageUrl: '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 1.jpg',
    images: [
      '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 1.jpg',
      '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 2.jpg',
    ],
    leatherSpec: 'Supple Full-Grain Drum-Dyed Calfskin · Origami Gusset',
    minPriceUSD: 44,
    maxPriceUSD: 56,
    moq: 40,
    unit: 'pcs',
    sampleLeadTime: '7–10 Days',
    hsCode: '4202.21.00',
    categorySlug: 'leather-bags',
    subcategorySlug: 'tote-bags',
    inspectUrl: 'https://arutemika.com/export-catalog?mold=ARTM-05',
    description:
      'Geometric origami-fold base crafted from supple drum-dyed bovine calfskin in Noir Black, Espresso, Cognac Tan, and Oxblood colorways.',
  },
  {
    id: 'artm-mold-06',
    moldNumber: 'MOLD #ARTM-06',
    title: 'Arutemika Full-Grain Cowhide Artisan Leather Belt',
    imageUrl: '/Full-Grain Cowhide Artisan Leather Belt (Solid Brass Buckle).jpg',
    leatherSpec: '3.8mm Veg-Tan Saddle Cowhide · Japanese Solid Brass Roller',
    minPriceUSD: 9.2,
    maxPriceUSD: 12.5,
    moq: 50,
    unit: 'pcs',
    sampleLeadTime: '7–10 Days',
    hsCode: '4203.30.00',
    categorySlug: 'accessories',
    subcategorySlug: 'leather-belts',
    inspectUrl: 'https://arutemika.com/export-catalog?mold=ARTM-06',
    description:
      'Single-bend 3.8mm vegetable-tanned saddle leather belt with beveled beeswax-burnished edges and nickel-free cast Japanese solid brass buckle.',
  },
  {
    id: 'artm-mold-07',
    moldNumber: 'MOLD #ARTM-07',
    title: 'Arutemika Goodyear Welted Full-Grain Veg-Tan Chelsea Boot',
    imageUrl:
      '/Rapid Turnaround Edition • Arutemika Goodyear Welted Full-Grain Veg-Tan Leather Chelsea BootsBenchmade by master cordwainers with cork bed filling.jpg',
    leatherSpec: 'Full-Grain Pull-Up Veg-Tan Cowhide · 360° Goodyear Storm Welt',
    minPriceUSD: 39,
    maxPriceUSD: 48,
    moq: 50,
    unit: 'pairs',
    sampleLeadTime: '7–10 Days',
    hsCode: '6403.51.00',
    categorySlug: 'leather-bags',
    subcategorySlug: 'footwear-atelier',
    inspectUrl: 'https://arutemika.com/export-catalog?mold=ARTM-07',
    description:
      'Benchmade by master cordwainers with cork bed filling, tempered steel shank, Italian leather midsole, and Vibram mini-lug commando outsole.',
  },
  {
    id: 'artm-mold-08',
    moldNumber: 'MOLD #ARTM-08',
    title: 'Arutemika Wholecut Veg-Tan Oxford Dress Shoe (Goodyear Welted)',
    imageUrl:
      '/Rapid Turnaround Edition • Full-Grain Vegetable-Tanned Cow Leather Oxford Dress Shoes (Goodyear Welted).jpg',
    leatherSpec: 'Grade-A Veg-Tan Calfskin Crust · Hand-Sponged Museum Patina',
    minPriceUSD: 44,
    maxPriceUSD: 55,
    moq: 50,
    unit: 'pairs',
    sampleLeadTime: '7–10 Days',
    hsCode: '6403.59.00',
    categorySlug: 'leather-bags',
    subcategorySlug: 'footwear-atelier',
    inspectUrl: 'https://arutemika.com/export-catalog?mold=ARTM-08',
    description:
      'Wholecut bespoke silhouette lasting from a single unblemished hide with channeled 5mm vegetable-tanned leather sole and brass toe taps.',
  },
];

function formatMoldBadge(rawMold: unknown, fallbackIndex: number): string {
  const cleaned = String(rawMold || '')
    .trim()
    .replace(/^mold\s*#?\s*/i, '')
    .trim();
  if (!cleaned) {
    return `MOLD #ARTM-${String(fallbackIndex + 1).padStart(2, '0')}`;
  }
  return `MOLD #${cleaned.toUpperCase()}`;
}

function resolveArutemikaImageUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) {
    return `https://arutemika.com${trimmed}`;
  }
  return `https://arutemika.com/${trimmed.replace(/^\/+/, '')}`;
}

function resolveInspectUrl(rawUrl: unknown, moldNumber: string): string {
  if (typeof rawUrl === 'string' && rawUrl.trim()) {
    const trimmed = rawUrl.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://arutemika.com/${trimmed.replace(/^\/+/, '')}`;
  }
  const cleanCode = moldNumber.replace(/^MOLD\s*#?\s*/i, '');
  return `https://arutemika.com/export-catalog?mold=${encodeURIComponent(cleanCode)}`;
}

function parsePriceBounds(raw: any): { minPriceUSD: number; maxPriceUSD: number; fobPriceRange: string } {
  const explicitRange =
    typeof raw.fobPriceRange === 'string'
      ? raw.fobPriceRange.trim()
      : typeof raw.fob_price_range === 'string'
      ? raw.fob_price_range.trim()
      : typeof raw.priceRange === 'string'
      ? raw.priceRange.trim()
      : '';

  let min = Number(
    raw.minPriceUSD ?? raw.minFobUSD ?? raw.fobMinUSD ?? raw.fobPrice ?? raw.wholesalePriceUSD ?? raw.price
  );
  let max = Number(raw.maxPriceUSD ?? raw.maxFobUSD ?? raw.fobMaxUSD ?? min);

  if ((!Number.isFinite(min) || min <= 0) && explicitRange) {
    const numericMatches = explicitRange.match(/\d+(?:\.\d+)?/g);
    if (numericMatches && numericMatches.length > 0) {
      const parsedNums = numericMatches.map(Number).filter((n: number) => Number.isFinite(n) && n > 0);
      if (parsedNums.length > 0) {
        min = Math.min(...parsedNums);
        max = Math.max(...parsedNums);
      }
    }
  }

  if (!Number.isFinite(min) || min <= 0) min = 42;
  if (!Number.isFinite(max) || max < min) max = min;

  const fobPriceRange =
    explicitRange ||
    (min === max ? `$${min.toFixed(2)}` : `$${min.toFixed(2)} – $${max.toFixed(2)}`);

  return { minPriceUSD: min, maxPriceUSD: max, fobPriceRange };
}

function buildProductPayload(item: Omit<ArutemikaExportItem, 'asProduct'>): B2bCatalogProduct {
  const cleanMoldCode = item.moldNumber.replace(/^MOLD\s*#?\s*/i, '');
  const slugBase = item.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const midPrice = Number(((item.minPriceUSD + item.maxPriceUSD) / 2).toFixed(2));

  return {
    id: item.id,
    slug: slugBase || `arutemika-${cleanMoldCode.toLowerCase()}`,
    sku: item.moldNumber,
    brand: 'Arutemika',
    title: item.title,
    categoryId: 'leather-footwear',
    categorySlug: item.categorySlug,
    subcategorySlug: item.subcategorySlug,
    subdivision: 'Arutemika Export Mold Registry',
    hsCode: item.hsCode,
    description: item.description,
    moq: item.moq,
    moqBadge: `MOQ: ${item.moq} ${item.unit}`,
    unit: item.unit,
    price: item.minPriceUSD,
    exportComplianceStatus: 'LWG Gold Certified',
    complianceBadges: ['LWG Gold Certified', 'Savar CETP Veg-Tan', 'Tokyo JIS Spec'],
    priceTiers: [
      { minQty: item.moq, maxQty: item.moq * 3 - 1, priceUSD: item.maxPriceUSD },
      { minQty: item.moq * 3, maxQty: item.moq * 8 - 1, priceUSD: midPrice },
      { minQty: item.moq * 8, priceUSD: item.minPriceUSD },
    ],
    leadTimeDays: 28,
    portOfLoading: 'Chattogram Port (CGP) / DAC Air Express',
    incoterms: ['FOB', 'CIF', 'EXW'],
    certifications: ['LWG Gold Certified', 'Full-Grain Real Leather', 'Tokyo JIS Standard'],
    supplierId: 'sup-arutemika',
    supplierName: 'ARUTEMIKA (arutemika.com) · Independent Real Leather Exporter',
    supplierLocation: 'Savar Ecological Tannery & Tokyo Atelier',
    supplierVerified: true,
    supplierRating: 4.98,
    image: item.imageUrl,
    images: item.images,
    specifications: [
      { label: 'Mold Reference', value: item.moldNumber },
      { label: 'Leather Grade', value: item.leatherSpec },
      { label: 'Sample Lead Time', value: item.sampleLeadTime },
      { label: 'FOB Range', value: item.fobPriceRange },
    ],
    materials: [item.leatherSpec],
    ecoFriendly: true,
    sampleAvailable: true,
    samplePriceUSD: 85,
    customizationOffered: true,
    techPackAvailable: true,
    sourceDomain: 'arutemika.com',
    divisionSlug: 'flagship-leather',
    divisionTitle: 'ARUTEMIKA (arutemika.com)',
    targetRoutingUrl: item.inspectUrl,
    provenance: 'Independent Real Leather Exporter (Est. 1998) · Digital Platform: HANDS & HEAD',
    gsmSpec: item.leatherSpec,
  };
}

function buildFallbackCatalog(): ArutemikaExportItem[] {
  return VERIFIED_FALLBACK_ITEMS_RAW.map((entry) => {
    const fobPriceRange =
      entry.minPriceUSD === entry.maxPriceUSD
        ? `$${entry.minPriceUSD.toFixed(2)}`
        : `$${entry.minPriceUSD.toFixed(2)} – $${entry.maxPriceUSD.toFixed(2)}`;
    const images = entry.images && entry.images.length > 0 ? entry.images : [entry.imageUrl];
    const base: Omit<ArutemikaExportItem, 'asProduct'> = {
      ...entry,
      fobPriceRange,
      images,
    };
    return {
      ...base,
      asProduct: buildProductPayload(base),
    };
  });
}

function normalizeLiveItem(raw: any, index: number): ArutemikaExportItem | null {
  if (!raw || typeof raw !== 'object') return null;

  const title = String(raw.title || raw.name || raw.productTitle || '').trim();
  if (!title || /^\s*(bulk\s+custom\s+batch|rapid\s+turnaround\s+edition)\b/i.test(title)) {
    return null;
  }

  // Strip any accidental non-Arutemika or junk graphic entries
  if (/\b(bracelet|cuff|rawx|football|club|jersey|adidas|jordan|cactus jack)\b/i.test(title)) {
    return null;
  }

  const rawImages = Array.isArray(raw.images)
    ? raw.images.map(resolveArutemikaImageUrl).filter(Boolean)
    : [];
  const primaryImage =
    resolveArutemikaImageUrl(raw.imageUrl || raw.image || raw.studioImage || raw.photoUrl) ||
    rawImages[0] ||
    '';

  if (!primaryImage || /placeholder|dummyimage|test\.jpg|club-|football_club/i.test(primaryImage)) {
    return null;
  }

  const moldNumber = formatMoldBadge(
    raw.moldNumber || raw.mold_number || raw.moldNo || raw.mold || raw.sku || raw.id,
    index
  );
  const { minPriceUSD, maxPriceUSD, fobPriceRange } = parsePriceBounds(raw);
  const moq = Math.max(10, Number(raw.moq || raw.minOrderQty || raw.minimumOrderQuantity) || 30);
  const sampleLeadTime =
    String(raw.sampleLeadTime || raw.sample_lead_time || '').trim() || '7–10 Days';
  const leatherSpec =
    String(
      raw.leatherSpec || raw.leather_spec || raw.leatherGrade || raw.leatherType || raw.material || ''
    ).trim() || 'Full-Grain Vegetable-Tanned Cowhide';

  const isBeltOrSmallAcc = /\bbelt\b/i.test(title) || raw.categorySlug === 'accessories';
  const categorySlug: 'leather-bags' | 'accessories' = isBeltOrSmallAcc ? 'accessories' : 'leather-bags';
  const subcategorySlug = String(
    raw.subcategorySlug || (isBeltOrSmallAcc ? 'leather-belts' : 'full-grain-duffles')
  ).trim();

  const base: Omit<ArutemikaExportItem, 'asProduct'> = {
    id: String(raw.id || `artm-live-${index + 1}`),
    moldNumber,
    title,
    imageUrl: primaryImage,
    images: rawImages.length > 0 ? rawImages : [primaryImage],
    leatherSpec,
    fobPriceRange,
    minPriceUSD,
    maxPriceUSD,
    moq,
    unit: String(raw.unit || (/\b(boot|shoe|oxford)\b/i.test(title) ? 'pairs' : 'pcs')).trim(),
    sampleLeadTime,
    hsCode: String(raw.hsCode || '4202.91.00').trim(),
    categorySlug,
    subcategorySlug,
    inspectUrl: resolveInspectUrl(raw.inspectUrl || raw.productUrl || raw.url || raw.arutemikaUrl, moldNumber),
    description:
      String(raw.description || '').trim() ||
      `${title} crafted at Arutemika atelier using ${leatherSpec}. Verified export-grade real leather.`,
  };

  return {
    ...base,
    asProduct: buildProductPayload(base),
  };
}

// Module-level in-memory cache shared across CatalogGrid & B2bCatalogPage
let cachedCatalogItems: ArutemikaExportItem[] | null = null;
let cachedCatalogSource: 'live' | 'fallback' = 'fallback';
let inFlightFetch: Promise<{ items: ArutemikaExportItem[]; source: 'live' | 'fallback' }> | null = null;

async function loadArutemikaCatalog(): Promise<{
  items: ArutemikaExportItem[];
  source: 'live' | 'fallback';
}> {
  if (cachedCatalogItems) {
    return { items: cachedCatalogItems, source: cachedCatalogSource };
  }
  if (inFlightFetch) {
    return inFlightFetch;
  }

  inFlightFetch = (async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(ARUTEMIKA_EXPORT_CATALOG_URL, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const payload = await response.json();
      const rawList: unknown[] = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.items)
        ? payload.items
        : Array.isArray(payload?.products)
        ? payload.products
        : Array.isArray(payload?.catalog)
        ? payload.catalog
        : Array.isArray(payload?.molds)
        ? payload.molds
        : Array.isArray(payload?.data)
        ? payload.data
        : [];

      const normalized = rawList
        .map((entry, idx) => normalizeLiveItem(entry, idx))
        .filter((entry): entry is ArutemikaExportItem => entry !== null);

      if (normalized.length > 0) {
        cachedCatalogItems = normalized;
        cachedCatalogSource = 'live';
        return { items: cachedCatalogItems, source: 'live' as const };
      }
    } catch {
      // Network/CORS/404 failure seamlessly falls back to verified local leather assets
    } finally {
      clearTimeout(timeoutId);
      inFlightFetch = null;
    }

    const fallback = buildFallbackCatalog();
    cachedCatalogItems = fallback;
    cachedCatalogSource = 'fallback';
    return { items: fallback, source: 'fallback' as const };
  })();

  return inFlightFetch;
}

export function useArutemikaExportCatalog(): UseArutemikaExportCatalogResult {
  const [items, setItems] = useState<ArutemikaExportItem[]>(
    () => cachedCatalogItems ?? buildFallbackCatalog()
  );
  const [source, setSource] = useState<'live' | 'fallback'>(() => cachedCatalogSource);
  const [isLoading, setIsLoading] = useState<boolean>(() => cachedCatalogItems === null);

  useEffect(() => {
    let mounted = true;
    loadArutemikaCatalog().then((result) => {
      if (!mounted) return;
      setItems(result.items);
      setSource(result.source);
      setIsLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return { items, isLoading, source };
}
