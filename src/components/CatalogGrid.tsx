import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Loader2, Filter, ExternalLink, ShieldCheck, Clock, FileCheck, X } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { Product, CurrencyConfig } from '../types';
import { useI18n } from '../context/I18nContext';
import { isArutemikaProduct, isDummyOrPlaceholderProduct } from '../utils/catalogEntityPolicy';
import { useArutemikaExportCatalog, ArutemikaExportItem } from '../hooks/useArutemikaExportCatalog';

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

export interface ArutemikaMoldCardProps {
  item: ArutemikaExportItem;
  currency: CurrencyConfig;
  onRequestRfq: (item: ArutemikaExportItem) => void;
  onSelectItem?: (item: ArutemikaExportItem) => void;
}

export const ArutemikaMoldCard: React.FC<ArutemikaMoldCardProps> = ({
  item,
  currency,
  onRequestRfq,
  onSelectItem,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isTappedOpen, setIsTappedOpen] = useState(false);
  const wasTouchRef = useRef(false);

  const isOverlayActive = isHovered || isTappedOpen;

  const formattedFobRange = useMemo(() => {
    if (currency.code === 'USD' && item.fobPriceRange) {
      return item.fobPriceRange;
    }
    const minConverted = (item.minPriceUSD * currency.rate).toFixed(2);
    const maxConverted = (item.maxPriceUSD * currency.rate).toFixed(2);
    if (minConverted === maxConverted) {
      return `${currency.symbol}${minConverted}`;
    }
    return `${currency.symbol}${minConverted} – ${currency.symbol}${maxConverted}`;
  }, [currency.code, currency.rate, currency.symbol, item.fobPriceRange, item.maxPriceUSD, item.minPriceUSD]);

  const handleCardTouchStart = () => {
    wasTouchRef.current = true;
  };

  const handleCardClick = () => {
    if (wasTouchRef.current) {
      wasTouchRef.current = false;
      setIsTappedOpen((prev) => !prev);
      return;
    }
    if (onSelectItem) {
      onSelectItem(item);
    } else {
      onRequestRfq(item);
    }
  };

  return (
    <article
      id={`arutemika-mold-card-${item.id}`}
      tabIndex={0}
      aria-label={`${item.moldNumber} ${item.title}`}
      onTouchStart={handleCardTouchStart}
      onMouseEnter={() => {
        if (!wasTouchRef.current) setIsHovered(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
      }}
      onFocus={() => setIsHovered(true)}
      onBlur={() => {
        setIsHovered(false);
        setIsTappedOpen(false);
      }}
      onClick={handleCardClick}
      className="group relative aspect-[4/5] bg-[#0a0a0a] border border-white/20 hover:border-[#10b981] overflow-hidden cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] transition-colors duration-200"
    >
      {/* Clean Studio Bag / Leather Image */}
      <img
        src={item.imageUrl}
        alt={item.title}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* Top MOLD # Badge (Strictly NO RAWx / RAWx Bot / Sub-Venture Labels) */}
      <div className="absolute inset-x-0 top-0 p-3 flex items-start justify-between gap-2 pointer-events-none z-10 bg-gradient-to-b from-[#0a0a0a]/85 via-[#0a0a0a]/35 to-transparent">
        <span className="inline-flex items-center px-2.5 py-1 bg-[#0a0a0a]/95 border border-[#10b981] text-[#10b981] text-[10px] font-mono font-black tracking-wider uppercase">
          {item.moldNumber}
        </span>

        {isTappedOpen && (
          <button
            type="button"
            aria-label="Close specs"
            onClick={(e) => {
              e.stopPropagation();
              setIsTappedOpen(false);
              setIsHovered(false);
            }}
            className="pointer-events-auto p-1 bg-[#0a0a0a]/95 border border-white/25 text-white hover:border-[#e11d48] hover:text-[#e11d48] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Default View Bottom Bar: Title & FOB Price / MOQ */}
      {!isOverlayActive && (
        <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/90 to-transparent pointer-events-none z-10 space-y-1.5">
          <h4 className="text-white text-xs sm:text-sm font-black leading-snug line-clamp-2 tracking-tight">
            {item.title}
          </h4>
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-xs sm:text-sm font-mono font-black text-[#10b981]">
              FOB {formattedFobRange}
            </span>
            <span className="text-[10px] font-mono font-bold text-white bg-white/10 border border-white/20 px-2 py-0.5 shrink-0">
              MOQ: {item.moq} {item.unit}
            </span>
          </div>
        </div>
      )}

      {/* Hover (Desktop) & Tap (Mobile) Spec Overlay */}
      {isOverlayActive && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute inset-x-0 bottom-0 top-11 bg-[#0a0a0a]/95 backdrop-blur-md border-t-2 border-[#e11d48] p-3.5 flex flex-col justify-between z-20 text-white"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
              <span className="text-[#10b981] font-black uppercase tracking-wider">
                ARUTEMIKA · EST. 1998
              </span>
              <span className="text-zinc-400">HS {item.hsCode}</span>
            </div>

            <h4 className="text-xs sm:text-sm font-black leading-snug line-clamp-2 text-white">
              {item.title}
            </h4>

            <div className="border-y border-white/15 py-2 space-y-1.5 font-mono text-[10.5px]">
              <div className="flex items-start justify-between gap-2">
                <span className="text-zinc-400 uppercase shrink-0">Leather</span>
                <span className="text-right text-zinc-100 font-semibold line-clamp-2">
                  {item.leatherSpec}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400 uppercase shrink-0">Sample Lead</span>
                <span className="text-[#10b981] font-bold inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{item.sampleLeadTime}</span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-400 uppercase shrink-0">FOB / MOQ</span>
                <span className="text-white font-bold">
                  {formattedFobRange} · {item.moq} {item.unit}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRequestRfq(item);
              }}
              className="w-full py-2 px-3 bg-[#e11d48] hover:bg-[#ff1e42] text-white text-[11px] font-mono font-black uppercase tracking-wide flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>Request Sample / RFQ</span>
            </button>

            <a
              href={item.inspectUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="w-full py-1.5 px-3 bg-[#0a0a0a] hover:bg-[#10b981]/15 border border-[#10b981]/60 text-[#10b981] text-[10.5px] font-mono font-bold flex items-center justify-center gap-1 transition-colors"
            >
              <span>Inspect on arutemika.com ↗</span>
            </a>
          </div>
        </div>
      )}
    </article>
  );
};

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
  const { items: arutemikaExportItems } = useArutemikaExportCatalog();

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

  const { rawxProducts, hasArutemikaScope } = useMemo(() => {
    const clean = products.filter(
      (p) => !isDummyOrPlaceholderProduct(p) && !isRestrictedBrandOrClubItem(p)
    );
    const rawx: Product[] = [];
    for (const item of clean) {
      if (!isArutemikaProduct(item)) {
        rawx.push(item);
      }
    }
    const arutemikaInFeed = products.some(
      (p) => isArutemikaProduct(p) || p.categoryId === 'leather-footwear'
    );
    return { rawxProducts: rawx, hasArutemikaScope: arutemikaInFeed };
  }, [products]);

  const visibleArutemikaItems = hasArutemikaScope ? arutemikaExportItems : [];
  const visibleProductCount = rawxProducts.length + visibleArutemikaItems.length;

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
      {visibleArutemikaItems.length > 0 && (
        <section
          id="arutemika-independent-catalog-section"
          aria-label="ARUTEMIKA (arutemika.com) — Independent Real Leather Exporter (Est. 1998)"
          className="border border-white/15 bg-[#0a0a0a] p-4 sm:p-5 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-white/15">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-black uppercase tracking-wider px-2.5 py-0.5 bg-[#10b981] text-[#0a0a0a]">
                  <ShieldCheck className="w-3 h-3" />
                  <span>ARUTEMIKA</span>
                </span>
                <span className="text-[11px] font-mono font-bold text-[#e11d48] uppercase tracking-wide">
                  Live MOLD # Export Registry
                </span>
              </div>
              <h3 className="text-xs sm:text-sm font-mono font-bold text-white leading-snug">
                ARUTEMIKA (arutemika.com) — Independent Real Leather Exporter (Est. 1998) · Digital Platform Powered by HANDS &amp; HEAD
              </h3>
            </div>

            <a
              href="https://arutemika.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 self-start sm:self-center px-3 py-1.5 border border-[#10b981]/60 bg-[#10b981]/10 hover:bg-[#10b981]/20 text-[#10b981] text-[11px] font-mono font-bold transition-colors shrink-0"
            >
              <span>arutemika.com</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
            {visibleArutemikaItems.map((item) => (
              <ArutemikaMoldCard
                key={item.id}
                item={item}
                currency={currency}
                onSelectItem={(selected) => onSelectProduct(selected.asProduct)}
                onRequestRfq={(selected) => {
                  if (onRequestSample) {
                    onRequestSample(selected.asProduct);
                  } else {
                    onInquire(selected.asProduct);
                  }
                }}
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
