import { B2BProduct, B2bCatalogProduct, Product } from '../types';

export type CatalogEntity = 'RAWx' | 'Arutemika';

const BLOCKED_EXACT_TITLES = [
  'test leather belt',
  'architectural cutout leather-pocket tee',
  'artisanal raw-hem oversized drop tee',
  'test product',
  'sample test',
  'dummy product',
  'mockup product',
  'placeholder product',
];

const BLOCKED_TITLE_PATTERNS: RegExp[] = [
  /\btest\s+leather\s+belt\b/i,
  /\barchitectural\s+cutout\s+leather[- ]pocket\s+tee\b/i,
  /\bartisanal\s+raw[- ]hem\s+oversized\s+drop\s+tee\b/i,
  /^(test|dummy|mockup|mock-up|placeholder|demo|sample\s+test|untitled)\b/i,
  /\b(dummy|mockup|mock-up|placeholder|lorem\s+ipsum|asdf|qwerty)\b/i,
  /\btest\s+(item|sku|lot|tee|shirt|belt|bag|jacket|product|hoodie|leather)\b/i,
];

const BLOCKED_SKU_PATTERNS: RegExp[] = [
  /^(TEST|DUMMY|MOCK|DEMO|PLACEHOLDER|TMP|SAMPLE-TEST)[-_]?/i,
];

const BLOCKED_IMAGE_PATTERNS: RegExp[] = [
  /\/test\.jpg$/i,
  /placeholder\.com/i,
  /via\.placeholder/i,
  /placehold\.co/i,
  /dummyimage\.com/i,
];

/**
 * Returns true if a raw or normalized product record is a dummy, test,
 * mockup, or placeholder entry that must NEVER appear in the B2B catalog.
 */
export function isDummyOrPlaceholderProduct(raw: any): boolean {
  if (!raw || typeof raw !== 'object') return true;

  const title = String(raw.title || raw.name || '').trim();
  const sku = String(raw.sku || raw.id || '').trim();
  const slug = String(raw.slug || '').trim();

  if (!title || title.length < 3) return true;

  const normalizedTitle = title.toLowerCase().replace(/\s+/g, ' ');
  if (BLOCKED_EXACT_TITLES.includes(normalizedTitle)) {
    return true;
  }

  if (BLOCKED_TITLE_PATTERNS.some((rx) => rx.test(title))) {
    return true;
  }

  if (sku && BLOCKED_SKU_PATTERNS.some((rx) => rx.test(sku))) {
    return true;
  }

  if (slug && BLOCKED_SKU_PATTERNS.some((rx) => rx.test(slug))) {
    return true;
  }

  // Flag explicit test flags if emitted by upstream staging databases
  if (raw.isTest === true || raw.isMock === true || raw.isDummy === true || raw.placeholder === true) {
    return true;
  }

  return false;
}

/**
 * Returns true if an image URL points to a valid real asset (local public/ path,
 * /api/r2/b2b/ proxy, or real HTTPS R2/domain asset — never test.jpg or placeholder services).
 */
export function isRealProductImageUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.includes('cloudflarestorage.com')) return false;
  if (BLOCKED_IMAGE_PATTERNS.some((rx) => rx.test(trimmed))) return false;
  return trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed);
}

/**
 * Strictly classifies a product into its single legal/brand entity:
 * - 'Arutemika': Independent real leather exporter (arutemika.com).
 *   HANDS & HEAD collaborates strictly as its technology provider.
 * - 'RAWx': HANDS & HEAD operated apparel, knitwear, and genuine leather hardware goods.
 *
 * NEVER returns both. If a product explicitly belongs to RAWx (e.g. RAWx jacket,
 * RAWx sneakers, RAWx cuffs), it is strictly 'RAWx' even if leather is used.
 */
export function resolveProductEntity(
  product: Partial<Product | B2BProduct | B2bCatalogProduct> & { entity?: string }
): CatalogEntity {
  const title = String(product.title || '').toLowerCase();
  const brand = String(product.brand || '').toLowerCase();
  const entity = String((product as any).entity || '').toLowerCase();
  const supplierName = String(product.supplierName || '').toLowerCase();
  const sourceDomain = String((product as any).sourceDomain || '').toLowerCase();
  const divisionSlug = String((product as any).divisionSlug || '').toLowerCase();
  const divisionTitle = String((product as any).divisionTitle || '').toLowerCase();
  const id = String(product.id || '').toLowerCase();
  const sku = String((product as any).sku || '').toLowerCase();

  // Explicit RAWx products ALWAYS stay RAWx (even if leather outerwear / leather hardware)
  if (
    entity === 'rawx' ||
    /\br[ao]wx\b/i.test(title) ||
    /\br[ao]wx\b/i.test(brand) ||
    supplierName.includes('rawx')
  ) {
    return 'RAWx';
  }

  // Explicit Arutemika real leather exporter products
  const mentionsArutemika =
    entity === 'arutemika' ||
    brand.includes('arutemika') ||
    title.includes('arutemika') ||
    supplierName.includes('arutemika') ||
    divisionTitle.includes('arutemika') ||
    sourceDomain.includes('arutemika') ||
    id.startsWith('artm-') ||
    id.startsWith('fed-arut-') ||
    sku.startsWith('artm-');

  if (mentionsArutemika) {
    // Non-leather craft items (Khadi, Jute, Jamdani, Terracotta) belong to HANDS & HEAD / RAWx, not Arutemika real leather exporter
    const isNonLeatherCraft =
      (product as any).categoryId === 'jute-eco' ||
      (product as any).categoryId === 'ceramics-tableware' ||
      /\b(khadi|kurta|jute|palm leaf|jamdani|terracotta|ceramic|silk stole)\b/i.test(title);
    if (!isNonLeatherCraft) {
      return 'Arutemika';
    }
  }

  if (divisionSlug === 'flagship-leather' && /\b(goodyear|chelsea|origami|weekender|briefcase|work tote|braided cowhide)\b/i.test(title)) {
    return 'Arutemika';
  }

  return 'RAWx';
}

export function isArutemikaProduct(
  product: Partial<Product | B2BProduct | B2bCatalogProduct> & { entity?: string }
): boolean {
  return resolveProductEntity(product) === 'Arutemika';
}

/**
 * Enforces strict single-entity separation on any B2BProduct before it enters
 * state or renders on a card. Guarantees RAWx and Arutemika NEVER co-occur
 * on the same product record (title, brand, SKU, divisionTitle, supplierName, provenance).
 */
export function enforceStrictEntitySeparation<T extends B2BProduct>(product: T): T {
  const entity = resolveProductEntity(product);

  if (entity === 'Arutemika') {
    const cleanSku = product.sku
      ? product.sku.replace(/^RAWX[-_]?/i, 'ARTM-')
      : `ARTM-${String(product.id || '001').toUpperCase()}`;

    const cleanCertifications = Array.isArray(product.certifications)
      ? product.certifications.filter((c) => !/\br[ao]wx\b/i.test(c))
      : ['LWG Gold Certified', 'Full-Grain Real Leather'];

    return {
      ...product,
      brand: 'Arutemika',
      sku: cleanSku,
      sourceDomain: 'arutemika.com',
      divisionSlug: 'flagship-leather',
      divisionTitle: 'Arutemika · Independent Leather Exporter',
      supplierName: 'Arutemika (arutemika.com) · Independent Real Leather Exporter',
      provenance: 'Independent Real Leather Exporter · Tech Provider: HANDS & HEAD',
      targetRoutingUrl:
        product.targetRoutingUrl && product.targetRoutingUrl.includes('arutemika.com')
          ? product.targetRoutingUrl
          : `https://arutemika.com/wholesale?sku=${encodeURIComponent(cleanSku)}&tech_provider=handsandhead`,
      certifications:
        cleanCertifications.length > 0
          ? cleanCertifications
          : ['LWG Gold Certified', 'Full-Grain Real Leather'],
      trendingRank: product.trendingRank?.replace(/\br[ao]wx\b/gi, 'Arutemika'),
    };
  }

  // Strictly RAWx (or verified third-party club jersey brand under HANDS & HEAD manufacturing)
  const rawBrand = (product.brand || '').trim();
  const safeBrand =
    !rawBrand || /arutemika/i.test(rawBrand) || /^r[ao]wx$/i.test(rawBrand)
      ? 'RAWx'
      : rawBrand.replace(/\br[ao]wx\b/gi, 'RAWx');

  const isLeatherOrHardware =
    product.categoryId === 'leather-footwear' ||
    product.divisionSlug === 'leather-cuffs' ||
    product.divisionSlug === 'leather-harness' ||
    product.divisionSlug === 'tannery-hides' ||
    /\b(leather|cowhide|calfskin|brass|316l|516ss|belt|harness|cuff|bracelet|sneaker|boot|wallet|backpack)\b/i.test(
      `${product.title || ''} ${product.divisionTitle || ''}`
    );

  const safeDivisionTitle =
    product.divisionTitle && !/arutemika/i.test(product.divisionTitle)
      ? product.divisionTitle
      : isLeatherOrHardware
      ? 'RAWx Leather & Hardware'
      : 'RAWx Apparel & Knitwear';

  const safeDivisionSlug =
    product.divisionSlug === 'flagship-leather'
      ? isLeatherOrHardware
        ? 'leather-cuffs'
        : 'rmg-knits'
      : product.divisionSlug;

  const safeSourceDomain =
    product.sourceDomain && /arutemika/i.test(product.sourceDomain)
      ? 'b2b.handsandhead.com'
      : product.sourceDomain || 'b2b.handsandhead.com';

  const safeSupplierName =
    product.supplierName && /arutemika/i.test(product.supplierName)
      ? 'HANDS & HEAD × RAWx Direct Factory'
      : product.supplierName || 'HANDS & HEAD × RAWx Direct Factory';

  const safeProvenance =
    product.provenance && /arutemika/i.test(product.provenance)
      ? isLeatherOrHardware
        ? 'RAWx Genuine Leather & Hardware'
        : 'RAWx 220–300 GSM Combed Cotton'
      : product.provenance;

  const safeSku = product.sku
    ? product.sku.replace(/^RAWX-ARU-/i, 'RAWX-HH-')
    : `RAWX-${String(product.id || '001').toUpperCase()}`;

  return {
    ...product,
    brand: safeBrand,
    sku: safeSku,
    divisionSlug: safeDivisionSlug,
    divisionTitle: safeDivisionTitle,
    sourceDomain: safeSourceDomain,
    supplierName: safeSupplierName,
    provenance: safeProvenance,
    trendingRank: product.trendingRank?.replace(/arutemika/gi, 'RAWx'),
  };
}
