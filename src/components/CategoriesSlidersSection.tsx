import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronRight,
  ChevronLeft,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Star,
  CheckCircle2,
  MessageSquare,
  Layers,
  Plus,
  X,
  Package,
} from 'lucide-react';
import { CategoryId, Product, CurrencyConfig } from '../types';
import { FEDERATED_DIVISIONS } from '../data/divisions';
import { SEED_SHOP_HANDSANDHEAD, SEED_ARUTEMIKA_HANDSANDHEAD } from '../data/unlimitedCatalog';
import { useI18n } from '../context/I18nContext';

interface CategoriesSlidersSectionProps {
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  selectedDivision?: string;
  onSelectDivision?: (slug: string) => void;
  currency: CurrencyConfig;
  onSelectProduct: (product: Product) => void;
  onRequestSample: (product: Product) => void;
  onInquire: (product: Product) => void;
  onOpenAiAssistant: (product?: Product) => void;
  onExploreFactories: () => void;
  theme?: 'dark' | 'light';
}

function toShortEditorialTitle(title: string): string {
  const cleaned = (title || 'Export Lot')
    .replace(/^(Bulk Custom Batch|Rapid Turnaround Edition|Premium Export Spec)\s*[•·-]\s*/i, '')
    .replace(/[—–]/g, ' ')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length <= 4) return words.join(' ');
  return words.slice(0, 4).join(' ');
}

export const CategoriesSlidersSection: React.FC<CategoriesSlidersSectionProps> = ({
  onSelectCategory,
  selectedDivision = 'all',
  onSelectDivision,
  currency,
  onSelectProduct,
  onRequestSample,
  onInquire,
  onOpenAiAssistant,
  theme = 'dark',
}) => {
  const shopSliderRef = useRef<HTMLDivElement>(null);
  const arutemikaSliderRef = useRef<HTMLDivElement>(null);
  const hubsTrackRef = useRef<HTMLDivElement>(null);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [hiddenCardIds, setHiddenCardIds] = useState<Record<string, boolean>>({});

  const isDark = theme === 'dark';
  const { toDigits, lang } = useI18n();
  const isBn = lang === 'BN';

  const scrollSlider = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -280 : 280;
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const sampleAiPrompts = [
    '240 GSM organic tees < $3.00',
    '13.5 oz Raw Selvedge Denim',
    'Goodyear Welted Boots FOB',
    'Jute shopping bags MOQ 200',
  ];

  const shopCards = SEED_SHOP_HANDSANDHEAD.slice(0, 6).filter((p) => !hiddenCardIds[p.id]);
  const arutemikaCards = SEED_ARUTEMIKA_HANDSANDHEAD.slice(0, 6).filter((p) => !hiddenCardIds[p.id]);

  return (
    <section
      id="categories-sliders-section"
      aria-label="Federated Pavilion Showcase"
      className="w-full max-w-[1720px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-10 py-3 sm:py-4 space-y-3.5 sm:space-y-4"
    >
      {/* 1. SPECIALIZED SOURCING HUBS COMMAND STRIP */}
      <div
        id="sourcing-hubs-command-strip"
        className={`rounded-xl border p-3 sm:p-3.5 transition-colors ${
          isDark
            ? 'bg-[#0a0a0a] border-white/10 text-white'
            : 'bg-white border-zinc-200 text-[#0a0a0a]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-inherit">
          <div className="flex items-center space-x-2">
            <span className="p-1 bg-[#e11d48]/15 text-[#e11d48] border border-[#e11d48]/30">
              <Star className="w-3.5 h-3.5 fill-[#e11d48] text-[#e11d48]" />
            </span>
            <span className="font-extrabold text-xs sm:text-sm tracking-tight uppercase">
              {isBn ? 'বিশেষায়িত সোর্সিং হাব' : 'Specialized Sourcing Hubs'}
            </span>
            <span className="text-[9.5px] font-mono font-bold text-[#10b981] px-2 py-0.5 bg-[#10b981]/15 border border-[#10b981]/30 shrink-0">
              {isBn ? '৯টি নোড লাইভ' : '9 Nodes Live'}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <div
              className={`hidden md:flex items-center space-x-1.5 px-2.5 py-1 text-[10.5px] font-mono border ${
                isDark
                  ? 'bg-[#10b981]/10 text-[#10b981] border-[#10b981]/30'
                  : 'bg-emerald-50 text-emerald-900 border-emerald-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#10b981] shrink-0" />
              <span>
                {isBn ? '৫,০০০+ বন্ডেড ইপিবি মিল' : '2,400+ Verified Exporters · Direct Customs'}
              </span>
            </div>

            {selectedDivision !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectDivision && onSelectDivision('all')}
                className="px-2.5 py-1 bg-[#e11d48] hover:bg-[#ff1e42] text-white text-[10.5px] font-mono font-bold transition-colors cursor-pointer"
              >
                {isBn ? 'রিসেট' : 'Reset'}
              </button>
            )}
          </div>
        </div>

        <div
          ref={hubsTrackRef}
          className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-0.5 scroll-smooth"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelectDivision && onSelectDivision('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 border flex items-center space-x-1.5 ${
              selectedDivision === 'all'
                ? 'bg-[#e11d48] text-white border-[#e11d48] font-black'
                : isDark
                ? 'bg-white/5 hover:bg-white/10 text-zinc-300 border-white/10'
                : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border-zinc-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{isBn ? 'সকল ক্লাস্টার' : 'All Clusters'}</span>
          </motion.button>

          {FEDERATED_DIVISIONS.slice(1, 9).map((div) => {
            const isActive = selectedDivision === div.slug;
            return (
              <motion.button
                key={div.slug}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  if (onSelectDivision) onSelectDivision(div.slug);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer shrink-0 border flex items-center space-x-2 group ${
                  isActive
                    ? 'bg-[#e11d48] text-white border-[#e11d48] font-black'
                    : isDark
                    ? 'bg-white/5 hover:bg-white/10 text-zinc-300 border-white/10 hover:border-[#e11d48]/50'
                    : 'bg-zinc-50 hover:bg-white text-zinc-700 border-zinc-200 hover:border-[#e11d48]/50'
                }`}
              >
                <span className="font-bold text-[11.5px] whitespace-nowrap">
                  {div.divisionTitle}
                </span>
                <ChevronRight
                  className={`w-3 h-3 transition-transform group-hover:translate-x-0.5 shrink-0 ${
                    isActive ? 'text-white' : 'text-zinc-400'
                  }`}
                />
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* 2. FLAGSHIP PAVILION 4:5 EDITORIAL SLIDERS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
        {/* SLIDER 1: Commercial Knit & Denim (shop.handsandhead.com) */}
        <div
          id="pavilion-slider-commercial"
          className={`rounded-xl border p-3.5 sm:p-4 flex flex-col justify-between relative transition-colors ${
            isDark ? 'bg-[#0a0a0a] border-white/10 text-white' : 'bg-white border-zinc-200 text-[#0a0a0a]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[10.5px] uppercase font-bold text-[#e11d48] tracking-wider flex items-center space-x-1.5 font-mono">
                  <span className="w-2 h-2 rounded-full bg-[#e11d48] inline-block" />
                  <span>shop.handsandhead.com</span>
                </div>
                <h3 className="font-black text-sm sm:text-base mt-0.5 tracking-tight uppercase">
                  {isBn ? 'বাণিজ্যিক নিট ও ডেনিম' : 'Commercial Knit & Denim'}
                </h3>
              </div>

              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  aria-label="Scroll Knit and Denim Left"
                  onClick={() => scrollSlider(shopSliderRef, 'left')}
                  className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                    isDark
                      ? 'bg-white/10 hover:bg-white/20 text-white'
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-200'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Scroll Knit and Denim Right"
                  onClick={() => scrollSlider(shopSliderRef, 'right')}
                  className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                    isDark
                      ? 'bg-white/10 hover:bg-white/20 text-white'
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-200'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Horizontal 4:5 Full-Bleed Editorial Track */}
            <div
              ref={shopSliderRef}
              className="flex space-x-3 sm:space-x-3.5 overflow-x-auto no-scrollbar scroll-smooth py-1"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {shopCards.map((p) => {
                const lowestPrice = p.priceTiers[p.priceTiers.length - 1].priceUSD;
                const isExpanded = expandedCardId === p.id;
                const shortTitle = toShortEditorialTitle(p.title);
                const imgSrc =
                  p.image ||
                  p.images?.[0] ||
                  '/300 GSM Ultra-Heavyweight Vintage Boxy Blank Tee.jpg';

                return (
                  <article
                    key={p.id}
                    id={`slider-card-${p.id}`}
                    onClick={() => setExpandedCardId((prev) => (prev === p.id ? null : p.id))}
                    className={`w-44 sm:w-48 md:w-52 shrink-0 aspect-[4/5] relative rounded-xl overflow-hidden border cursor-pointer select-none bg-[#0a0a0a] group/card transition-colors ${
                      isExpanded
                        ? 'border-[#10b981]'
                        : isDark
                        ? 'border-white/15 hover:border-[#e11d48]'
                        : 'border-zinc-300 hover:border-[#e11d48]'
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={p.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallbackApplied) {
                          img.dataset.fallbackApplied = '1';
                          img.src = '/300 GSM Ultra-Heavyweight Vintage Boxy Blank Tee.jpg';
                        } else {
                          setHiddenCardIds((prev) => ({ ...prev, [p.id]: true }));
                        }
                      }}
                      className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover/card:scale-105"
                    />

                    {/* Resting Gradient */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/95 via-[#0a0a0a]/25 to-transparent transition-opacity duration-200 ${
                        isExpanded ? 'opacity-0' : 'md:group-hover/card:opacity-0'
                      }`}
                    />

                    {/* Mobile Tap Hint */}
                    <button
                      type="button"
                      aria-label={`Expand ${shortTitle} specs`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedCardId((prev) => (prev === p.id ? null : p.id));
                      }}
                      className={`md:hidden absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-[#0a0a0a]/85 border border-white/25 text-white flex items-center justify-center ${
                        isExpanded ? 'opacity-0 pointer-events-none' : 'opacity-100'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5 text-[#10b981]" />
                    </button>

                    {/* Default Resting State: Title (2–4 words) + Compact Spec/MOQ Badge */}
                    <div
                      className={`absolute inset-x-0 bottom-0 p-3 z-10 flex flex-col gap-1 transition-all duration-200 ${
                        isExpanded
                          ? 'opacity-0 translate-y-2 pointer-events-none'
                          : 'md:group-hover/card:opacity-0 md:group-hover/card:translate-y-2'
                      }`}
                    >
                      <span className="self-start px-1.5 py-0.5 bg-[#0a0a0a]/90 border border-[#10b981]/60 text-[#10b981] font-mono text-[9.5px] font-black">
                        {currency.symbol}
                        {toDigits((lowestPrice * currency.rate).toFixed(2))} · MOQ {toDigits(p.moq)}
                      </span>
                      <h4 className="text-xs sm:text-sm font-black text-white leading-tight line-clamp-2 drop-shadow">
                        {shortTitle}
                      </h4>
                    </div>

                    {/* Desktop Hover & Mobile Tap-to-Expand Overlay */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className={`absolute inset-0 z-30 p-3 bg-[#0a0a0a]/95 backdrop-blur-md flex flex-col justify-between transition-all duration-200 ${
                        isExpanded
                          ? 'opacity-100 pointer-events-auto'
                          : 'opacity-0 pointer-events-none md:group-hover/card:opacity-100 md:group-hover/card:pointer-events-auto'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="px-1.5 py-0.5 bg-[#e11d48] text-white font-mono text-[9.5px] font-black uppercase">
                          RAWx · Direct Mill
                        </span>
                        {isExpanded && (
                          <button
                            type="button"
                            aria-label="Close card specs"
                            onClick={() => setExpandedCardId(null)}
                            className="md:hidden w-7 h-7 border border-white/20 bg-black text-white flex items-center justify-center shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="space-y-1.5 my-auto py-1">
                        <h4 className="text-xs font-black text-white line-clamp-2 leading-snug">
                          {p.title}
                        </h4>
                        <div className="font-mono text-[10px] text-[#10b981] font-bold">
                          {currency.symbol}
                          {toDigits((lowestPrice * currency.rate).toFixed(2))} / {p.unit.toLowerCase().replace(/s$/, '')} · MOQ {toDigits(p.moq)}
                        </div>
                        <div className="font-mono text-[9.5px] text-zinc-300 truncate">
                          {p.materials?.[0] || '220–300 GSM Combed Cotton'}
                        </div>
                        <div className="font-mono text-[9.5px] text-zinc-400 truncate">
                          {p.certifications?.[0] || 'OEKO-TEX 100'} · {p.deliveryDate || '7–12d Sample'}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-1 pt-2 border-t border-white/15">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(p)}
                          className="min-h-[34px] px-1.5 bg-white text-[#0a0a0a] hover:bg-[#10b981] font-mono text-[9.5px] font-black uppercase cursor-pointer"
                        >
                          Specs
                        </button>
                        <button
                          type="button"
                          id={`btn-slider-inquire-${p.id}`}
                          onClick={() => onInquire(p)}
                          className="min-h-[34px] px-1.5 bg-[#e11d48] hover:bg-[#ff1e42] text-white font-mono text-[9.5px] font-black uppercase flex items-center justify-center gap-0.5 cursor-pointer"
                        >
                          <MessageSquare className="w-2.5 h-2.5" />
                          <span>{isBn ? 'কোট' : 'Quote'}</span>
                        </button>
                        <button
                          type="button"
                          id={`btn-slider-ai-${p.id}`}
                          onClick={() => onOpenAiAssistant(p)}
                          aria-label="Match factory via RAWx AI"
                          className="min-h-[34px] px-1.5 bg-black border border-[#10b981]/50 text-[#10b981] hover:bg-[#10b981] hover:text-[#0a0a0a] font-mono text-[9.5px] font-black uppercase flex items-center justify-center gap-0.5 cursor-pointer"
                        >
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>AI</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-inherit flex items-center justify-between text-xs">
            <span className="text-zinc-400 text-[11px] font-mono">
              {isBn ? '১,০০০ মিটার / ৩ দিন' : '1,000m Fabric / 3 Days · FOB'}
            </span>
            <button
              type="button"
              onClick={() => onSelectCategory('rmg-apparel')}
              className="text-[#e11d48] font-black hover:underline cursor-pointer flex items-center space-x-0.5 text-xs uppercase font-mono"
            >
              <span>{isBn ? 'ক্যাটালগ' : 'View Catalog'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* SLIDER 2: Arutemika Real Leather (arutemika.com) */}
        <div
          id="pavilion-slider-artisanal"
          className={`rounded-xl border p-3.5 sm:p-4 flex flex-col justify-between relative transition-colors ${
            isDark ? 'bg-[#0a0a0a] border-white/10 text-white' : 'bg-white border-zinc-200 text-[#0a0a0a]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[10.5px] uppercase font-bold text-[#10b981] tracking-wider flex items-center space-x-1.5 font-mono">
                  <span className="w-2 h-2 rounded-full bg-[#10b981] inline-block" />
                  <span>arutemika.com</span>
                </div>
                <h3 className="font-black text-sm sm:text-base mt-0.5 tracking-tight uppercase">
                  {isBn ? 'Arutemika রিয়েল লেদার' : 'Arutemika · Real Leather'}
                </h3>
              </div>

              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  aria-label="Scroll Artisanal Left"
                  onClick={() => scrollSlider(arutemikaSliderRef, 'left')}
                  className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                    isDark
                      ? 'bg-white/10 hover:bg-white/20 text-white'
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-200'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Scroll Artisanal Right"
                  onClick={() => scrollSlider(arutemikaSliderRef, 'right')}
                  className={`w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                    isDark
                      ? 'bg-white/10 hover:bg-white/20 text-white'
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-200'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Horizontal 4:5 Full-Bleed Editorial Track */}
            <div
              ref={arutemikaSliderRef}
              className="flex space-x-3 sm:space-x-3.5 overflow-x-auto no-scrollbar scroll-smooth py-1"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {arutemikaCards.map((p) => {
                const lowestPrice = p.priceTiers[p.priceTiers.length - 1].priceUSD;
                const isExpanded = expandedCardId === p.id;
                const shortTitle = toShortEditorialTitle(p.title);
                const imgSrc =
                  p.image ||
                  p.images?.[0] ||
                  '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 1.jpg';

                return (
                  <article
                    key={p.id}
                    id={`slider-card-${p.id}`}
                    onClick={() => setExpandedCardId((prev) => (prev === p.id ? null : p.id))}
                    className={`w-44 sm:w-48 md:w-52 shrink-0 aspect-[4/5] relative rounded-xl overflow-hidden border cursor-pointer select-none bg-[#0a0a0a] group/card transition-colors ${
                      isExpanded
                        ? 'border-[#10b981]'
                        : isDark
                        ? 'border-white/15 hover:border-[#10b981]'
                        : 'border-zinc-300 hover:border-[#10b981]'
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={p.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.fallbackApplied) {
                          img.dataset.fallbackApplied = '1';
                          img.src =
                            '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 1.jpg';
                        } else {
                          setHiddenCardIds((prev) => ({ ...prev, [p.id]: true }));
                        }
                      }}
                      className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover/card:scale-105"
                    />

                    {/* Resting Gradient */}
                    <div
                      className={`absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/95 via-[#0a0a0a]/25 to-transparent transition-opacity duration-200 ${
                        isExpanded ? 'opacity-0' : 'md:group-hover/card:opacity-0'
                      }`}
                    />

                    {/* Mobile Tap Hint */}
                    <button
                      type="button"
                      aria-label={`Expand ${shortTitle} specs`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedCardId((prev) => (prev === p.id ? null : p.id));
                      }}
                      className={`md:hidden absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-[#0a0a0a]/85 border border-white/25 text-white flex items-center justify-center ${
                        isExpanded ? 'opacity-0 pointer-events-none' : 'opacity-100'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5 text-[#10b981]" />
                    </button>

                    {/* Default Resting State: Title (2–4 words) + Compact Spec/MOQ Badge */}
                    <div
                      className={`absolute inset-x-0 bottom-0 p-3 z-10 flex flex-col gap-1 transition-all duration-200 ${
                        isExpanded
                          ? 'opacity-0 translate-y-2 pointer-events-none'
                          : 'md:group-hover/card:opacity-0 md:group-hover/card:translate-y-2'
                      }`}
                    >
                      <span className="self-start px-1.5 py-0.5 bg-[#0a0a0a]/90 border border-[#10b981]/60 text-[#10b981] font-mono text-[9.5px] font-black">
                        {currency.symbol}
                        {toDigits((lowestPrice * currency.rate).toFixed(2))} · MOQ {toDigits(p.moq)}
                      </span>
                      <h4 className="text-xs sm:text-sm font-black text-white leading-tight line-clamp-2 drop-shadow">
                        {shortTitle}
                      </h4>
                    </div>

                    {/* Desktop Hover & Mobile Tap-to-Expand Overlay */}
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className={`absolute inset-0 z-30 p-3 bg-[#0a0a0a]/95 backdrop-blur-md flex flex-col justify-between transition-all duration-200 ${
                        isExpanded
                          ? 'opacity-100 pointer-events-auto'
                          : 'opacity-0 pointer-events-none md:group-hover/card:opacity-100 md:group-hover/card:pointer-events-auto'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="px-1.5 py-0.5 bg-[#10b981] text-[#0a0a0a] font-mono text-[9.5px] font-black uppercase">
                          Arutemika · LWG
                        </span>
                        {isExpanded && (
                          <button
                            type="button"
                            aria-label="Close card specs"
                            onClick={() => setExpandedCardId(null)}
                            className="md:hidden w-7 h-7 border border-white/20 bg-black text-white flex items-center justify-center shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="space-y-1.5 my-auto py-1">
                        <h4 className="text-xs font-black text-white line-clamp-2 leading-snug">
                          {p.title}
                        </h4>
                        <div className="font-mono text-[10px] text-[#10b981] font-bold">
                          {currency.symbol}
                          {toDigits((lowestPrice * currency.rate).toFixed(2))} / {p.unit.toLowerCase().replace(/s$/, '')} · MOQ {toDigits(p.moq)}
                        </div>
                        <div className="font-mono text-[9.5px] text-zinc-300 truncate">
                          {p.materials?.[0] || 'Full-Grain Real Leather · Zero PU'}
                        </div>
                        <div className="font-mono text-[9.5px] text-zinc-400 truncate">
                          arutemika.com · {p.deliveryDate || '7–12d Sample'}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-1 pt-2 border-t border-white/15">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(p)}
                          className="min-h-[34px] px-1.5 bg-white text-[#0a0a0a] hover:bg-[#10b981] font-mono text-[9.5px] font-black uppercase cursor-pointer"
                        >
                          Specs
                        </button>
                        <button
                          type="button"
                          id={`btn-slider-inquire-${p.id}`}
                          onClick={() => onInquire(p)}
                          className="min-h-[34px] px-1.5 bg-[#e11d48] hover:bg-[#ff1e42] text-white font-mono text-[9.5px] font-black uppercase flex items-center justify-center gap-0.5 cursor-pointer"
                        >
                          <MessageSquare className="w-2.5 h-2.5" />
                          <span>{isBn ? 'কোট' : 'Quote'}</span>
                        </button>
                        <button
                          type="button"
                          id={`btn-slider-sample-${p.id}`}
                          onClick={() => onRequestSample(p)}
                          aria-label="Order sample"
                          className="min-h-[34px] px-1.5 bg-black border border-[#10b981]/50 text-[#10b981] hover:bg-[#10b981] hover:text-[#0a0a0a] font-mono text-[9.5px] font-black uppercase flex items-center justify-center gap-0.5 cursor-pointer"
                        >
                          <Package className="w-2.5 h-2.5" />
                          <span>Smpl</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-inherit flex items-center justify-between text-xs">
            <span className="text-zinc-400 text-[11px] font-mono">
              {isBn ? 'স্বাধীন রিয়েল লেদার রপ্তানিকারক' : 'Full-Grain Real Leather · arutemika.com'}
            </span>
            <a
              href="https://arutemika.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#10b981] font-black hover:underline cursor-pointer flex items-center space-x-0.5 text-xs uppercase font-mono"
            >
              <span>{isBn ? 'arutemika.com' : 'Visit arutemika.com'}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* 3. RAWx BOT AGENTIC SOURCING COMMAND BAR */}
      <div
        id="rawx-bot-command-strip"
        className="rounded-xl p-3.5 sm:p-4 bg-[#0a0a0a] text-white border border-[#e11d48]/40 relative overflow-hidden"
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center space-x-2">
              <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 bg-[#e11d48] text-white text-[10px] font-black uppercase tracking-wider font-mono">
                <Sparkles className="w-3 h-3 text-white" />
                <span>{isBn ? 'র-এক্স সোর্সিং বট' : 'RAWx SOURCING BOT'}</span>
              </div>
              <span className="text-[10px] font-mono text-[#10b981] flex items-center space-x-1 font-bold">
                <CheckCircle2 className="w-3 h-3 text-[#10b981]" />
                <span>{isBn ? 'তাৎক্ষণিক মিল ম্যাচিং' : 'Instant Mill Match · 5-min Quotes'}</span>
              </span>
            </div>

            <div className="flex items-center flex-wrap gap-1.5 pt-0.5">
              {sampleAiPrompts.map((promptText) => (
                <button
                  key={promptText}
                  type="button"
                  onClick={() => onOpenAiAssistant()}
                  className="text-[10px] font-mono px-2 py-1 bg-white/5 hover:bg-[#e11d48]/20 border border-white/15 hover:border-[#e11d48] text-zinc-200 hover:text-white transition-colors cursor-pointer flex items-center space-x-1"
                >
                  <span>"{promptText}"</span>
                  <ArrowRight className="w-2.5 h-2.5 text-[#10b981]" />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            id="btn-launch-rawx-bot"
            onClick={() => onOpenAiAssistant()}
            className="w-full sm:w-auto px-5 py-2.5 bg-[#e11d48] hover:bg-[#ff1e42] text-white font-mono font-black uppercase text-xs tracking-wider transition-colors flex items-center justify-center space-x-2 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-white" />
            <span>{isBn ? 'র-এক্স বট চালু করুন' : 'Launch RAWx Bot'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
