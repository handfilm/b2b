import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Filter,
  SlidersHorizontal,
  Package,
  ShieldCheck,
  Building2,
  Sparkles,
  Layers,
  ArrowRight,
  ChevronDown,
  RotateCcw,
  CheckCircle2,
  Globe2,
  FileCheck,
  ExternalLink
} from 'lucide-react';
import {
  getCatalogCategories,
  getCatalogCategory,
  getCatalogProducts,
  getCatalogProductBySlug,
  getSubcategoriesForCategory
} from '../data/b2bCatalogService';
import { B2bCatalogCategory, B2bCatalogProduct, CurrencyConfig } from '../types';
import { B2bCatalogCard } from '../components/B2bCatalogCard';
import { B2bProductDetailModal } from '../components/B2bProductDetailModal';
import { ArutemikaMoldCard } from '../components/CatalogGrid';
import { isArutemikaProduct, isDummyOrPlaceholderProduct } from '../utils/catalogEntityPolicy';
import { useArutemikaExportCatalog } from '../hooks/useArutemikaExportCatalog';

interface B2bCatalogPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  currency: CurrencyConfig;
  onRequestSample: (product: B2bCatalogProduct) => void;
  onRequestTechPack: (product: B2bCatalogProduct) => void;
  onAddToCart?: (product: B2bCatalogProduct) => void;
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

function collectCatalogImageTokens(item: B2bCatalogProduct): string[] {
  const candidates: unknown[] = [
    item.image,
    ...(Array.isArray(item.images) ? item.images : []),
  ];
  return candidates
    .map((src) => normalizeMediaToken(src))
    .filter(Boolean);
}

function hasValidPhotographicPrimaryImage(item: B2bCatalogProduct): boolean {
  const validImages = Array.isArray(item.images)
    ? item.images.filter((src): src is string => typeof src === 'string' && Boolean(src.trim()))
    : [];
  const primaryRaw = validImages[0] || (typeof item.image === 'string' ? item.image.trim() : '');
  if (!primaryRaw) return false;
  const normalized = normalizeMediaToken(primaryRaw);
  if (!normalized || normalized.includes('cloudflarestorage.com')) return false;
  if (!(normalized.startsWith('/') || /^https?:\/\//i.test(normalized))) return false;
  return !BLOCKED_VECTOR_AND_JUNK_IMAGE_PATTERNS.some((rx) => rx.test(normalized));
}

function hasCategoryToImageMismatch(item: B2bCatalogProduct, imageTokens: string[]): boolean {
  const primary = imageTokens[0] || '';
  if (!primary) return true;

  const title = normalizeMediaToken(item.title);
  const categoryContext = normalizeMediaToken(
    [item.category, item.categorySlug, item.subcategorySlug, item.subdivision].filter(Boolean).join(' ')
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

function isRestrictedBrandOrClubItem(item: B2bCatalogProduct): boolean {
  if (isDummyOrPlaceholderProduct(item)) return true;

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

  const imageTokens = collectCatalogImageTokens(item);
  if (imageTokens.some((img) => BLOCKED_VECTOR_AND_JUNK_IMAGE_PATTERNS.some((rx) => rx.test(img)))) {
    return true;
  }

  return hasCategoryToImageMismatch(item, imageTokens);
}

function isAllowedCatalogItem(item: B2bCatalogProduct): boolean {
  if (isRestrictedBrandOrClubItem(item)) return false;

  if (isArutemikaProduct(item)) {
    const title = (item.title || '').trim();
    if (!title) return false;
    if (SYNTHETIC_ARUTEMIKA_FILLER_TITLE_RX.test(title)) return false;
    if (/\b(bracelet|cuff)\b/i.test(title)) return false;
    if (!GENUINE_ARUTEMIKA_CATEGORY_RX.test(title)) return false;
  }

  return true;
}

export const B2bCatalogPage: React.FC<B2bCatalogPageProps> = ({
  currentPath,
  onNavigate,
  currency,
  onRequestSample,
  onRequestTechPack,
  onAddToCart,
}) => {
  // Categories from decoupled data layer
  const categories = useMemo(() => getCatalogCategories(), []);

  // Parse path: /catalog, /catalog/[category], /catalog/[category]/[slug]
  const pathParts = useMemo(() => {
    const clean = currentPath.split('?')[0];
    const segments = clean.split('/').filter(Boolean); // ['catalog', 't-shirts', 'slug']
    return {
      isCatalog: segments[0] === 'catalog',
      categorySlug: segments[1] || 'all',
      productSlug: segments[2] || null,
    };
  }, [currentPath]);

  const [activeCategorySlug, setActiveCategorySlug] = useState<string>(pathParts.categorySlug);
  const [activeSubcategorySlug, setActiveSubcategorySlug] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'moq-asc'>('featured');
  const [activeModalProduct, setActiveModalProduct] = useState<B2bCatalogProduct | null>(null);
  const { items: arutemikaExportItems } = useArutemikaExportCatalog();

  // Sync state when currentPath changes (e.g. user hits back/forward or route change)
  useEffect(() => {
    const cat = pathParts.categorySlug || 'all';
    setActiveCategorySlug(cat);

    // If a product slug is in the URL, open its modal
    if (pathParts.productSlug) {
      const liveArutemikaMatch = arutemikaExportItems.find(
        (item) => item.asProduct.slug === pathParts.productSlug
      );
      if (liveArutemikaMatch) {
        setActiveModalProduct(liveArutemikaMatch.asProduct);
        return;
      }
      const prod = getCatalogProductBySlug(cat, pathParts.productSlug);
      if (prod && isAllowedCatalogItem(prod)) {
        setActiveModalProduct(prod);
      } else {
        setActiveModalProduct(null);
      }
    } else {
      setActiveModalProduct(null);
    }
  }, [currentPath, pathParts, arutemikaExportItems]);

  // Subcategories for current category
  const subcategories = useMemo(() => {
    return getSubcategoriesForCategory(activeCategorySlug).filter(
      (sub) => !/club/i.test(sub.name || '') && !/club/i.test(sub.slug || '')
    );
  }, [activeCategorySlug]);

  // Filtered non-Arutemika products list (UI-layer compliance filter excludes vector club graphics and mismatched assets)
  const rawxProducts = useMemo(() => {
    return getCatalogProducts({
      categorySlug: activeCategorySlug,
      subcategorySlug: activeSubcategorySlug !== 'all' ? activeSubcategorySlug : undefined,
      query: searchQuery,
      sortBy: sortBy === 'featured' ? undefined : sortBy,
    }).filter((item) => !isArutemikaProduct(item) && isAllowedCatalogItem(item));
  }, [activeCategorySlug, activeSubcategorySlug, searchQuery, sortBy]);

  // Live Arutemika MOLD # items filtered by active category, subcategory, search query, and sort order
  const visibleArutemikaItems = useMemo(() => {
    let filtered = arutemikaExportItems.filter((item) => {
      if (activeCategorySlug !== 'all') {
        if (activeCategorySlug === 'leather-bags') {
          if (item.categorySlug !== 'leather-bags') return false;
        } else if (activeCategorySlug === 'accessories') {
          if (item.categorySlug !== 'accessories') return false;
        } else {
          return false;
        }
      }
      if (activeSubcategorySlug !== 'all' && item.subcategorySlug !== activeSubcategorySlug) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const haystack = `${item.title} ${item.moldNumber} ${item.leatherSpec} ${item.hsCode} ${item.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      filtered = [...filtered].sort((a, b) => a.minPriceUSD - b.minPriceUSD);
    } else if (sortBy === 'price-desc') {
      filtered = [...filtered].sort((a, b) => b.minPriceUSD - a.minPriceUSD);
    } else if (sortBy === 'moq-asc') {
      filtered = [...filtered].sort((a, b) => a.moq - b.moq);
    }

    return filtered;
  }, [arutemikaExportItems, activeCategorySlug, activeSubcategorySlug, searchQuery, sortBy]);

  const totalDisplayedStyles = rawxProducts.length + visibleArutemikaItems.length;

  // Handle top-level category switcher click
  const handleSelectCategory = (catSlug: string) => {
    setActiveCategorySlug(catSlug);
    setActiveSubcategorySlug('all');
    onNavigate(`/catalog/${catSlug}`);
  };

  // Handle subcategory filter click
  const handleSelectSubcategory = (subSlug: string) => {
    setActiveSubcategorySlug(subSlug);
  };

  // Open product detail and push route /catalog/[category]/[slug]
  const handleSelectProduct = (product: B2bCatalogProduct) => {
    setActiveModalProduct(product);
    onNavigate(`/catalog/${product.categorySlug}/${product.slug}`);
  };

  // Close modal and revert route to /catalog/[category]
  const handleCloseModal = () => {
    setActiveModalProduct(null);
    onNavigate(`/catalog/${activeCategorySlug}`);
  };

  const activeCategoryObj = categories.find((c) => c.slug === activeCategorySlug) || categories[0];

  return (
    <div className="min-h-screen bg-[#0d1017] text-slate-100 pb-20">
      {/* Hero / Pavilion Header */}
      <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#141926] via-[#10141f] to-[#0d1017] pt-8 pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Breadcrumbs & Tenant Tag */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold flex items-center gap-1.5">
              <Globe2 className="w-3.5 h-3.5" />
              <span>b2b.handsandhead.com</span>
            </span>
            <span>•</span>
            <span className="text-slate-300">Catalog Pavilion</span>
            <span>•</span>
            <span className="text-white font-bold">{activeCategoryObj.name}</span>
          </div>

          {/* Heading & Value Prop */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                {activeCategoryObj.title || 'Direct Factory B2B Export Catalog'}
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {activeCategoryObj.description ||
                  'Factory-direct sourcing with Tokyo Standard export QC certification, low MOQs, and instant TechPack generation.'}
              </p>
            </div>

            {/* Quick Sourcing Assurance Badges */}
            <div className="flex flex-wrap gap-2 shrink-0">
              <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-bold text-emerald-400">TOKYO STANDARD</div>
                  <div className="text-[10px] text-slate-400">100% Export QC Inspected</div>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-black">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-bold text-rose-400">SAMPLE ON DEMAND</div>
                  <div className="text-[10px] text-slate-400">3-5 Day DHL Air Courier</div>
                </div>
              </div>
            </div>
          </div>

          {/* Top-Level Category Switcher */}
          {/* Required: (All, T-Shirts, Accessories, Leather Bags) */}
          <div className="pt-4 border-t border-white/10">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {categories.map((cat) => {
                const isActive = activeCategorySlug === cat.slug;
                return (
                  <button
                    key={cat.id || cat.slug}
                    type="button"
                    onClick={() => handleSelectCategory(cat.slug)}
                    className={`px-5 py-3 rounded-2xl font-bold text-sm sm:text-base transition-all duration-200 shrink-0 flex items-center gap-2.5 cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-rose-600 to-rose-700 text-white shadow-xl shadow-rose-950/60 ring-2 ring-rose-500/40'
                        : 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10'
                    }`}
                  >
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Catalog Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Subcategories Filter Chips & Search/Sort Bar */}
        <div className="space-y-4">
          {/* Subcategories Chips Bar (e.g. for T-Shirts: Club Football, Heavyweight Oversized, etc.) */}
          {subcategories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-xs font-mono text-slate-400 uppercase mr-1 shrink-0">Subcategory:</span>
              <button
                type="button"
                onClick={() => handleSelectSubcategory('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                  activeSubcategorySlug === 'all'
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                }`}
              >
                All {activeCategoryObj.name}
              </button>

              {subcategories.map((sub) => {
                const isSubActive = activeSubcategorySlug === sub.slug;
                return (
                  <button
                    key={sub.id || sub.slug}
                    type="button"
                    onClick={() => handleSelectSubcategory(sub.slug)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                      isSubActive
                        ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                        : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                    }`}
                  >
                    <span>{sub.name}</span>
                    {sub.count && (
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                          isSubActive ? 'bg-slate-950 text-emerald-400' : 'bg-white/10 text-slate-400'
                        }`}
                      >
                        {sub.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Search Input & Sort Controls */}
          <div className="p-3 rounded-2xl bg-[#141824] border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search knitwear GSM, denim, jute, leather, HS code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-black/40 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-hidden focus:border-rose-500 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Results count & Sort dropdown */}
            <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto text-xs">
              <span className="text-slate-400 font-mono">
                Showing <strong className="text-white">{totalDisplayedStyles}</strong> styles
              </span>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Sort products by"
                  className="bg-black/50 border border-white/10 text-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-hidden focus:border-emerald-500 cursor-pointer"
                >
                  <option value="featured">Featured Export</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="moq-asc">MOQ: Lowest First</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Product Cards Grid */}
        {totalDisplayedStyles === 0 ? (
          <div className="py-20 text-center rounded-3xl bg-white/[0.02] border border-dashed border-white/10 p-8 space-y-4">
            <Package className="w-12 h-12 text-slate-500 mx-auto" />
            <h3 className="text-lg font-bold text-white">No products found in this selection</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Try adjusting your subcategory filter or search query, or clear your filters to view all products.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveSubcategorySlug('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs cursor-pointer inline-flex items-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {rawxProducts.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {rawxProducts.map((product) => (
                  <B2bCatalogCard
                    key={product.id}
                    product={product}
                    currency={currency}
                    onSelectProduct={handleSelectProduct}
                    onRequestSample={onRequestSample}
                    onRequestTechPack={onRequestTechPack}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            )}

            {visibleArutemikaItems.length > 0 && (
              <section
                id="arutemika-independent-catalog-section"
                aria-label="ARUTEMIKA (arutemika.com) — Independent Real Leather Exporter (Est. 1998)"
                className="border border-white/15 bg-[#0a0a0a] p-5 space-y-5"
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

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {visibleArutemikaItems.map((item) => (
                    <ArutemikaMoldCard
                      key={item.id}
                      item={item}
                      currency={currency}
                      onSelectItem={(selected) => handleSelectProduct(selected.asProduct)}
                      onRequestRfq={(selected) => onRequestSample(selected.asProduct)}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {/* Product Detail Modal for /catalog/[category]/[slug] */}
      <B2bProductDetailModal
        product={activeModalProduct}
        currency={currency}
        isOpen={Boolean(activeModalProduct)}
        onClose={handleCloseModal}
        onRequestSample={onRequestSample}
        onRequestTechPack={onRequestTechPack}
        onAddToCart={onAddToCart}
      />
    </div>
  );
};
