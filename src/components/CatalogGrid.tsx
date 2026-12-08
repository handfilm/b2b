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
  'air jordan',
  'jordan',
  'cactus jack',
  'travis scott',
  'emirates',
  'qatar airways',
  'spotify',
  'highbury',
  'benq',
  'telekom',
];

function isRestrictedBrandOrClubItem(item: Product): boolean {
  const rawTags = (item as unknown as { tags?: string[] | string }).tags;
  const tagsText = Array.isArray(rawTags) ? rawTags.join(' ') : rawTags || '';
  const searchable = [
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
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return RESTRICTED_BRAND_CLUB_TERMS.some((term) => searchable.includes(term));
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
        arutemika.push(item);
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

        {!hasMore && products.length > 0 && (
          <div className="text-[11px] font-mono text-slate-500 py-2">
            {isBn
              ? `✓ ফেডারেটেড ক্যাটালগ সম্পূর্ণ সিঙ্কড (${toDigits(products.length)}টি সক্রিয় লট)`
              : `✓ Federated catalog fully synchronized (${products.length} active lots)`}
          </div>
        )}
      </div>
    </div>
  );
};
