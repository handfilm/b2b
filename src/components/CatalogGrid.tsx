import React, { useRef, useEffect, useMemo } from 'react';
import { Loader2, Filter, Layers, ExternalLink, ShieldCheck } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { Product, CurrencyConfig } from '../types';
import { useI18n } from '../context/I18nContext';
import { isArutemikaProduct, isDummyOrPlaceholderProduct } from '../utils/catalogEntityPolicy';

interface CatalogGridProps {
  products: Product[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  currency: CurrencyConfig;
  onSelectProduct: (product: Product) => void;
  onRequestSample?: (product: Product) => void;
  onInquire: (product: Product) => void;
  onOpenAiAssistant?: (product: Product) => void;
  onAddToTechPack?: (product: Product) => void;
  onProcureDirect?: (product: Product) => void;
  theme?: 'dark' | 'light';
  emptyAction?: () => void;
}

const RESTRICTED_BRAND_CLUB_TERMS = [
  'adidas',
  'arsenal',
  'bayern',
  'real madrid',
  'fc barcelona',
  'barcelona',
  'barca',
  'fcb 1899',
  'air jordan',
  'jordan',
  'cactus jack',
  'travis scott',
  'emirates',
  'fly better',
  'qatar airways',
  'spotify',
  'highbury',
  'benq',
  'siemens',
  'telekom',
  'psg',
  'paris saint-germain',
  'borussia dortmund',
  'bvb 09',
  'vodafone',
  'manchester city',
  'man city',
  'etihad',
  'ac milan',
  'rossoneri',
  'fifa club world',
];

const BLOCKED_VECTOR_AND_JUNK_IMAGE_PATTERNS: RegExp[] = [
  // Generic knitwear filenames whose public JPGs depict black/dark vector club jerseys
  /architectural 260-300 gsm heavyweight box-tee/,
  /acid-washed vintage heavyweight streetwear blank/,
  /architectural 300 gsm double-faced heavyweight box-tee/,
  /acid-washed vintage dual-tone ombre oversized tee/,
  /washed lavender 260 gsm vintage enzyme streetwear tee/,
  /tokyo atelier standard 280 gsm heavyweight combed cotton blank/,
  /garment-dyed dual-tone ocean ombre dip-dye boxy fit tee/,
  // Explicit club / vector jersey directories & files
  /\/catalog\/club-football\//,
  /(?:^|\/)club-\d{2}\b/,
  /football_club/,
  /\badidas-/,
  /\bair-jordan-/,
  /\bcactus-jack-/,
  /\bnike-/,
  /fifa[- ]club[- ]world/,
  /fifa[- ]champions[- ]shield/,
  /travis[- ]scott/,
  /qatar[- ]airways/,
  /\bemirates\b/,
  /\bspotify\b/,
  /\bbenq\b/,
  /\btelekom\b/,
  /\bhighbury\b/,
  /fc[- ]barcelona/,
  /paris[- ]saint[- ]germain/,
  /\breal[- ]madrid\b/,
  /\barsenal\b/,
  /\bbayern\b/,
  // Green-leaf blue-crystal costume jewelry photo
  /arutemika full-grain braided cowhide bracelet/,
  // Mismatched jute fallback assets (water bottles / beach garbage)
  /\/catalog\/jute\//,
  /golden-jute-burlap\.jpg/,
  /jute-card-hero\.jpg/,
  /raw-golden-fiber\.jpg/,
  // Placeholders / broken raw bucket links
  /\/test\.jpg$/,
  /placeholder/,
  /dummyimage/,
  /cloudflarestorage\.com/,
];

const SYNTHETIC_ARUTEMIKA_FILLER_TITLE_RX = /^\s*(bulk\s+custom\s+batch|rapid\s+turnaround\s+edition)\b/i;

const GENUINE_ARUTEMIKA_CATEGORY_RX =
  /\b(bag|bags|tote|duffle|briefcase|satchel|rolltop|backpack|belt|chelsea|boot|boots|oxford|wholecut|shoe|shoes)\b/i;

function normalizeMediaToken(value: unknown): string {
  if (typeof value !== 'string') return '';
  let decoded = value.trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // keep original string if URI sequence is malformed
  }
  return decoded
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function collectProductImageTokens(item: Product): string[] {
  const candidates: unknown[] = [
    item.image,
    item.hoverImage,
    ...(Array.isArray(item.images) ? item.images : []),
  ];
  return candidates
    .map((src) => normalizeMediaToken(src))
    .filter(Boolean);
}

function hasValidPhotographicPrimaryImage(item: Product): boolean {
  const primaryRaw =
    (typeof item.image === 'string' && item.image.trim()) ||
    (Array.isArray(item.images) && typeof item.images[0] === 'string' && item.images[0].trim()) ||
    '';
  if (!primaryRaw) return false;
  const normalized = normalizeMediaToken(primaryRaw);
  if (!normalized || normalized.includes('cloudflarestorage.com')) return false;
  if (!(normalized.startsWith('/') || /^https?:\/\//i.test(normalized))) return false;
  return !BLOCKED_VECTOR_AND_JUNK_IMAGE_PATTERNS.some((rx) => rx.test(normalized));
}

function hasCategoryToImageMismatch(item: Product, imageTokens: string[]): boolean {
  const primary = imageTokens[0] || '';
  if (!primary) return true;

  const title = normalizeMediaToken(item.title);
  const categoryContext = normalizeMediaToken(
    [item.categoryId, item.category, item.subcategorySlug, item.divisionSlug].filter(Boolean).join(' ')
  );

  // Green-leaf jewelry photo or bracelet SKU mismatch
  if (title.includes('arutemika full-grain braided cowhide bracelet')) return true;

  // Service boot mapped to black leather duffle bag photo (12. arutemika.com)
  if (/\b(boot|boots|shoe|shoes|footwear)\b/i.test(`${title} ${categoryContext}`) && primary.includes('12. arutemika.com')) {
    return true;
  }

  // Briefcase mapped to slouch origami shoulder tote image
  if (/\bbriefcase\b/i.test(title) && primary.includes('origami triangle slouch')) {
    return true;
  }

  // Caps/headwear displaying apparel tees, bags, or footwear
  if (/\b(cap|caps|headwear|beanie|hat)\b/i.test(`${title} ${categoryContext}`) && /\b(tee|t-shirt|shirt|hoodie|denim|boot|shoe|bag|duffle|jute|bracelet)\b/i.test(primary)) {
    return true;
  }

  // Jute/burlap items displaying non-jute imagery
  if (/\b(jute|burlap|hessian)\b/i.test(`${title} ${categoryContext}`) && /\b(tee|t-shirt|shirt|hoodie|denim|boot|shoe|bracelet|briefcase|golden-jute-burlap|jute-card-hero|raw-golden-fiber)\b/i.test(primary)) {
    return true;
  }

  // Apparel/knitwear displaying footwear, bags, jewelry, jute, food, or pottery
  if (
    /\b(t-shirt|box-tee|crewneck|hoodie|sweatshirt|kurta|jeans|denim|activewear)\b/i.test(`${title} ${categoryContext}`) &&
    /\b(boot|oxford|shoe|duffle|briefcase|work tote|backpack|rolltop|bracelet|burlap|jute|shrimp|terracotta|bone china|towel)\b/i.test(primary)
  ) {
    return true;
  }

  // Leather bags/belts/footwear displaying tees, shrimp, towels, or ceramic pottery
  if (
    /\b(leather|cowhide|calfskin|duffle|briefcase|rolltop|backpack|belt|chelsea|oxford|wholecut|boot)\b/i.test(`${title} ${categoryContext}`) &&
    /\b(box-tee|streetwear tee|cotton blank|crewneck|hoodie|shrimp|terracotta|bone china|towel|burlap|jute)\b/i.test(primary)
  ) {
    return true;
  }

  return false;
}

function isRestrictedBrandOrClubItem(item: Product): boolean {
  const rawTags = (item as unknown as { tags?: string[] | string }).tags;
  const tagsText = Array.isArray(rawTags) ? rawTags.join(' ') : rawTags || '';
  const searchable = normalizeMediaToken(
    [
      item.title,
      item.brand,
      tagsText,
      item.description,
      item.club,
      item.frontPrint,
      item.backPrint,
      item.category,
      item.subcategorySlug,
      item.slug,
      item.sku,
      item.id,
    ]
      .filter(Boolean)
      .join(' ')
  );

  if (RESTRICTED_BRAND_CLUB_TERMS.some((term) => searchable.includes(term))) {
    return true;
  }

  if (!hasValidPhotographicPrimaryImage(item)) {
    return true;
  }

  const imageTokens = collectProductImageTokens(item);
  if (imageTokens.some((img) => BLOCKED_VECTOR_AND_JUNK_IMAGE_PATTERNS.some((rx) => rx.test(img)))) {
    return true;
  }

  return hasCategoryToImageMismatch(item, imageTokens);
}

function sanitizeArutemikaProduct(item: Product): Product | null {
  const title = (item.title || '').trim();
  if (!title) return null;

  // Purge synthetic filler titles in the Arutemika section
  if (SYNTHETIC_ARUTEMIKA_FILLER_TITLE_RX.test(title)) {
    return null;
  }

  // Exclude costume/braided bracelets & cuffs; keep only verified Arutemika bags, briefcases, rolltops, belts, boots, shoes
  if (/\b(bracelet|cuff)\b/i.test(title) || !GENUINE_ARUTEMIKA_CATEGORY_RX.test(title)) {
    return null;
  }

  // Strip any cross-brand RAWx or blocked images from the secondary carousel array
  const cleanImages = Array.isArray(item.images)
    ? item.images.filter((src) => {
        const token = normalizeMediaToken(src);
        if (!token) return false;
        if (/\br[ao]wx\b/i.test(token)) return false;
        return !BLOCKED_VECTOR_AND_JUNK_IMAGE_PATTERNS.some((rx) => rx.test(token));
      })
    : undefined;

  if (cleanImages && cleanImages.length > 0) {
    return {
      ...item,
      image: item.image && cleanImages.includes(item.image) ? item.image : cleanImages[0],
      images: cleanImages,
    };
  }

  return item;
}

export const CatalogGrid: React.FC<CatalogGridProps> = ({
  products,
  isLoading,
  isLoadingMore,
  hasMore,
  onLoadMore,
  currency,
  onSelectProduct,
  onRequestSample,
  onInquire,
  onOpenAiAssistant,
  onAddToTechPack,
  onProcureDirect,
  theme = 'dark',
  emptyAction,
}) => {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const isDark = theme === 'dark';
  const { toDigits, lang } = useI18n();
  const isBn = lang === 'BN';

  // IntersectionObserver for auto-infinite scrolling
  useEffect(() => {
    if (!sentinelRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoadingMore && hasMore && !isLoading) {
          onLoadMore();
        }
      },
      { threshold: 0.1, rootMargin: '350px' }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [onLoadMore, isLoadingMore, hasMore, isLoading]);

  const { rawxProducts, arutemikaProducts } = useMemo(() => {
    const clean = products.filter(
      (p) => !isDummyOrPlaceholderProduct(p) && !isRestrictedBrandOrClubItem(p)
    );
    const rawx: Product[] = [];
    const arutemika: Product[] = [];
    for (const item of clean) {
      if (isArutemikaProduct(item)) {
        const verified = sanitizeArutemikaProduct(item);
        if (verified) {
          arutemika.push(verified);
        }
      } else {
        rawx.push(item);
      }
    }
    return { rawxProducts: rawx, arutemikaProducts: arutemika };
  }, [products]);

  const visibleProductCount = rawxProducts.length + arutemikaProducts.length;

  // Compact Loading Banner (no blank skeleton card boxes)
  if (isLoading && products.length === 0) {
    return (
      <div
        id="catalog-grid-loading-banner"
        className={`py-12 text-center space-y-2 rounded-2xl border ${
          isDark
            ? 'bg-[#0a0a0a] border-white/10 text-zinc-300'
            : 'bg-white border-slate-200 text-slate-700'
        }`}
      >
        <Loader2 className="w-6 h-6 animate-spin text-[#e11d48] mx-auto" />
        <p className="text-xs font-mono">
          {isBn ? 'যাচাইকৃত ক্যাটালগ লোড হচ্ছে...' : 'Loading verified export catalog...'}
        </p>
      </div>
    );
  }

  // Empty State
  if (!isLoading && visibleProductCount === 0) {
    return (
      <div
        id="catalog-grid-empty-state"
        className={`py-16 text-center space-y-3 rounded-2xl border shadow-xs ${
          isDark
            ? 'bg-[#141414] border-white/10 text-white'
            : 'bg-white border-slate-200 text-slate-800'
        }`}
      >
        <div className="w-12 h-12 rounded-xl bg-white/10 text-slate-400 mx-auto flex items-center justify-center">
          <Filter className="w-6 h-6" />
        </div>
        <h3 className="font-bold text-base">
          {isBn ? 'কোনো মানানসই রপ্তানি পণ্য পাওয়া যায়নি' : 'No matching export products found'}
        </h3>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          {isBn
            ? 'অনুসন্ধান ফিল্টার পরিবর্তন বা রিসেট করে যাচাইকৃত বাংলাদেশি পণ্য খুঁজুন।'
            : 'Try clearing your search query or reset your domain feed filter to discover verified Bangladesh products.'}
        </p>
        {emptyAction && (
          <div className="pt-2">
            <button
              onClick={emptyAction}
              className="px-4 py-2 rounded-xl bg-[#e11d48] hover:bg-[#ff1e42] text-white text-xs font-bold cursor-pointer transition-colors"
            >
              {isBn ? 'সব ফিল্টার রিসেট করুন' : 'Reset All Filters'}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div id="catalog-grid-container" className="space-y-8">
      {/* Primary RAWx Production Catalog Grid */}
      {rawxProducts.length > 0 && (
        <div
          id="rawx-production-catalog-grid"
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5"
        >
          {rawxProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currency={currency}
              onSelectProduct={onSelectProduct}
              onRequestSample={onRequestSample}
              onInquire={onInquire}
              onOpenAiAssistant={onOpenAiAssistant}
              onAddToTechPack={onAddToTechPack}
              onProcureDirect={onProcureDirect}
              theme={theme}
            />
          ))}
        </div>
      )}

      {/* Independent Real Leather Exporter Section: Arutemika (arutemika.com) */}
      {arutemikaProducts.length > 0 && (
        <section
          id="arutemika-independent-catalog-section"
          aria-label="Arutemika Independent Real Leather Exporter"
          className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${
            isDark
              ? 'bg-[#0d0e11] border-amber-500/25'
              : 'bg-amber-50/40 border-amber-200'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-amber-500/20">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-600/90 text-white">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Arutemika</span>
                </span>
                <span className="text-[11px] font-mono text-amber-400 font-bold">
                  arutemika.com · Independent Real Leather Exporter
                </span>
              </div>
              <p className={`text-xs ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>
                Arutemika (<span className="font-mono text-amber-400">arutemika.com</span>) is an independent real leather exporter. HANDS &amp; HEAD collaborates strictly as its technology provider.
              </p>
            </div>

            <a
              href="https://arutemika.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 self-start sm:self-center px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-[11px] font-mono font-bold transition-colors shrink-0"
            >
              <span>arutemika.com</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
            {arutemikaProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={currency}
                onSelectProduct={onSelectProduct}
                onRequestSample={onRequestSample}
                onInquire={onInquire}
                onOpenAiAssistant={onOpenAiAssistant}
                onAddToTechPack={onAddToTechPack}
                onProcureDirect={onProcureDirect}
                theme={theme}
              />
            ))}
          </div>
        </section>
      )}

      {/* Infinite Scroll Sentinel & Glassmorphic Loader */}
      <div
        ref={sentinelRef}
        id="catalog-infinite-sentinel"
        className="py-8 flex flex-col items-center justify-center space-y-2"
      >
        {isLoadingMore && (
          <div
            className={`flex items-center space-x-2 text-xs px-4 py-2 rounded-full border shadow-xs animate-in fade-in backdrop-blur-md ${
              isDark
                ? 'bg-[#121212]/80 border-white/15 text-white'
                : 'bg-white/80 border-slate-200 text-slate-600'
            }`}
          >
            <Loader2 className="w-4 h-4 animate-spin text-[#e11d48]" />
            <span>
              {isBn
                ? 'ফেডারেটেড ক্লাউড এসকিউএল ও ফায়ারস্টোর থেকে ক্যাটালগ সিঙ্ক হচ্ছে...'
                : 'Hydrating catalog from federated Cloud SQL & Firestore...'}
            </span>
          </div>
        )}

        {!isLoadingMore && hasMore && (
          <button
            onClick={onLoadMore}
            className={`px-5 py-2 rounded-full border text-xs font-bold shadow-xs transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#141414] hover:bg-white/10 border-white/20 text-white hover:text-[#ff1e42]'
                : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700 hover:text-[#e11d48]'
            }`}
          >
            {isBn ? 'পরবর্তী ২৪টি রপ্তানি লট লোড করুন' : 'Load Next 24 Export Lots'}
          </button>
        )}

        {!hasMore && visibleProductCount > 0 && (
          <div className="text-[11px] font-mono text-slate-500 py-2">
            {isBn
              ? `✓ ফেডারেটেড ক্যাটালগ সম্পূর্ণ সিঙ্কড (${toDigits(visibleProductCount)}টি সক্রিয় লট)`
              : `✓ Federated catalog fully synchronized (${visibleProductCount} active lots)`}
          </div>
        )}
      </div>
    </div>
  );
};
