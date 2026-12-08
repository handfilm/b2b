import React, { useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  MessageCircle,
  Plus,
  X,
  ShieldCheck,
} from 'lucide-react';
import { WingId, buildWhatsAppUrl } from '../config/wings';

interface UnifiedWingsOverviewStripProps {
  onNavigate: (path: string) => void;
  onOpenRfq: () => void;
  onOpenSuppliers?: () => void;
  onOpenAiAssistant?: () => void;
  onFilterDivision?: (slug: string) => void;
  theme?: 'dark' | 'light';
}

interface EditorialShowcaseCard {
  id: string;
  row: '01' | '02' | '03';
  title: string; // Strictly 2–4 words
  badge: string; // Compact spec/MOQ badge
  image: string;
  fallbackImage: string;
  specs: string[];
  disclosure?: string;
  entityTag?: 'RAWx' | 'Arutemika' | 'HANDS & HEAD';
  primaryCtaLabel: string;
  primaryAction: 'nav' | 'rfq' | 'suppliers' | 'ai' | 'division' | 'external';
  targetPath?: string;
  targetDivision?: string;
  externalUrl?: string;
  wingForWa: WingId | 'swatch';
  waIntent?: 'quote' | 'swatch' | 'sample';
}

const EDITORIAL_ROWS: {
  id: '01' | '02' | '03';
  code: string;
  label: string;
  accentClass: string;
  cards: EditorialShowcaseCard[];
}[] = [
  {
    id: '01',
    code: 'ROW 01',
    label: 'CORE VOLUME & SEO AUTHORITY',
    accentClass: 'bg-[#e11d48] text-white',
    cards: [
      {
        id: 'row1-leather-bags',
        row: '01',
        title: 'Leather Bags',
        badge: '500+ Styles · Zero PU',
        image: '/Arutemika Artisan Full-Grain Cowhide Work Tote.jpg',
        fallbackImage: '/Arutemika Full-Grain Vegetable-Tanned Cowhide Weekender Duffle.jpg',
        entityTag: 'HANDS & HEAD',
        specs: [
          '500+ styles · Full-grain cowhide & calfskin',
          'Zero synthetic PU · Veg-tan & drum-dyed hides',
          'MOQ 120 pcs/style · 7–12 day sampling',
        ],
        primaryCtaLabel: 'Explore Bags',
        primaryAction: 'nav',
        targetPath: '/leather',
        wingForWa: 'leather',
        waIntent: 'quote',
      },
      {
        id: 'row1-slg-hardware',
        row: '01',
        title: 'SLG & Hardware Craft',
        badge: 'Wallets · Belts · Brass',
        image: '/Full-Grain Cowhide Artisan Leather Belt (Solid Brass Buckle).jpg',
        fallbackImage: '/Custom Debossed Solid Brass Key Shackle Carabiner.jpg',
        entityTag: 'HANDS & HEAD',
        specs: [
          'Bifold wallets, cardholders & bridle belts',
          'Solid forged brass & 316L–516SS minor trims',
          'Custom debossing · MOQ 120 pcs/style',
        ],
        primaryCtaLabel: 'View SLGs',
        primaryAction: 'nav',
        targetPath: '/hardware',
        wingForWa: 'hardware',
        waIntent: 'quote',
      },
      {
        id: 'row1-knitwear-rmg',
        row: '01',
        title: 'Knitwear & Heavyweight RMG',
        badge: '220–300+ GSM · 1,000m/3d',
        image: '/300 GSM Ultra-Heavyweight Vintage Boxy Blank Tee.jpg',
        fallbackImage: '/Tokyo Atelier Standard 280 GSM Heavyweight Combed Cotton Blank.jpg',
        entityTag: 'RAWx',
        specs: [
          '220–300+ GSM combed ring-spun cotton',
          'Drop-shoulder boxy tees & 420 GSM hoodies',
          '1,000m fabric in 3 days · MOQ 120 pcs/style',
        ],
        primaryCtaLabel: 'Enter RMG',
        primaryAction: 'nav',
        targetPath: '/rmg',
        wingForWa: 'rmg',
        waIntent: 'quote',
      },
      {
        id: 'row1-jackets-sneakers',
        row: '01',
        title: 'Jackets & Sneakers',
        badge: 'Full-Grain · Calfskin',
        image: '/RAWx Atelier Stealth Matte Technical Leather Minimalist Bomber Jacket  1.jpg',
        fallbackImage: '/RAWx Minimalist Full-Grain Calfskin Leather Low-Top Sneakers 1.jpg',
        entityTag: 'RAWx',
        specs: [
          'Secondary Highlights: Leather Jackets & Sneakers',
          '1.2mm drum-dyed calfskin moto & bomber cuts',
          'Goodyear welted boots & full-grain low-tops',
        ],
        primaryCtaLabel: 'View Highlights',
        primaryAction: 'nav',
        targetPath: '/jacket',
        wingForWa: 'leather',
        waIntent: 'quote',
      },
    ],
  },
  {
    id: '02',
    code: 'ROW 02',
    label: 'EXPORT INFRASTRUCTURE & EXECUTION',
    accentClass: 'bg-[#10b981] text-[#0a0a0a]',
    cards: [
      {
        id: 'row2-arutemika-export',
        row: '02',
        title: 'Arutemika Export',
        badge: 'arutemika.com · Independent',
        image: '/ARUTEMIKA Origami Triangle Slouch Bovine Calfskin Leather Shoulder Tote Bag 1.jpg',
        fallbackImage: '/Arutemika Executive Slim Full-Grain Leather Briefcase.jpg',
        entityTag: 'Arutemika',
        disclosure:
          'Arutemika (arutemika.com) is an independent real leather exporter. HANDS & HEAD collaborates strictly as its technology provider.',
        specs: [
          'LWG-audited Savar tannery hides · Japan JIS QC',
          'Direct export bags, duffles & heritage leather',
        ],
        primaryCtaLabel: 'arutemika.com',
        primaryAction: 'external',
        externalUrl: 'https://arutemika.com',
        wingForWa: 'leather',
        waIntent: 'quote',
      },
      {
        id: 'row2-exporter-network',
        row: '02',
        title: 'Verified Exporter Network',
        badge: '2,400+ Factories',
        image: '/1. handsandhead.ai.studio (Master Portal).jpg',
        fallbackImage: '/4. rmg.handsandhead.com (RMG Knits & Wovens).jpg',
        entityTag: 'HANDS & HEAD',
        specs: [
          '2,400+ verified EPB & LEED Bangladesh factories',
          'Direct Gazipur, Narayanganj & Savar mill routing',
          '4-Point AQL 1.5 Dhaka source-level inspection',
        ],
        primaryCtaLabel: 'Factory Directory',
        primaryAction: 'suppliers',
        wingForWa: 'rmg',
        waIntent: 'quote',
      },
      {
        id: 'row2-corporate-oem',
        row: '02',
        title: 'Corporate & Custom OEM',
        badge: 'TechPack · Private Label',
        image: '/Tokyo Atelier Standard 280 GSM Heavyweight Combed Cotton Blank.jpg',
        fallbackImage: '/420 GSM French Terry Cotton Zip Hoodie with YKK Anti-Brass Hardware 1.jpg',
        entityTag: 'HANDS & HEAD',
        specs: [
          'Custom CAD patterns, Pantone TCX lab dips',
          'High-density puff print, woven labels & cartons',
          'USA, Saudi Arabia, Bahrain, EU & Japan lanes',
        ],
        primaryCtaLabel: 'Submit TechPack',
        primaryAction: 'rfq',
        wingForWa: 'rmg',
        waIntent: 'quote',
      },
      {
        id: 'row2-paid-sampling',
        row: '02',
        title: 'Paid Sampling & RFQ',
        badge: '7–12d · MOQ 120 pcs',
        image: '/4. rmg.handsandhead.com (RMG Knits & Wovens).jpg',
        fallbackImage: '/300 GSM Ultra-Heavyweight Vintage Boxy Blank Tee.jpg',
        entityTag: 'HANDS & HEAD',
        specs: [
          'Paid Sampling (7–12 days) · MOQ 120 pcs/style',
          '3–4 day DHL Express global swatch dispatch',
          'Cleared advances & protected liquidity escrow',
        ],
        primaryCtaLabel: 'Direct RFQ',
        primaryAction: 'rfq',
        wingForWa: 'swatch',
        waIntent: 'swatch',
      },
    ],
  },
  {
    id: '03',
    code: 'ROW 03',
    label: 'VISUAL HOOKS ONLY',
    accentClass: 'bg-zinc-900 text-white border border-white/20',
    cards: [
      {
        id: 'row3-rawx-activewear',
        row: '03',
        title: 'RAWx Activewear',
        badge: 'Visual Hook · Compression',
        image: '/RAWx Crimson Red Performance Activewear 2-Piece Athletic Set 1.jpg',
        fallbackImage: '/RAWx Crimson Red Performance Activewear 2-Piece Athletic Set  2.jpg',
        entityTag: 'RAWx',
        specs: [
          '4-way stretch high-compression athletic sets',
          'Moisture-wicking technical nylon-spandex knit',
          'Curated visual hook · MOQ 120 pcs/style',
        ],
        primaryCtaLabel: 'Open Drops',
        primaryAction: 'nav',
        targetPath: '/d2c',
        wingForWa: 'd2c',
        waIntent: 'quote',
      },
      {
        id: 'row3-rawx-intimates',
        row: '03',
        title: 'RAWx Intimates',
        badge: 'Visual Hook · Lingerie',
        image: '/10. lingerie.handsandhead.com (Intimates & Seamless).jpg',
        fallbackImage: '/RAWx Crimson Red Performance Activewear 2-Piece Athletic Set 1.jpg',
        entityTag: 'RAWx',
        specs: [
          'Seamless intimates & sculpted lingerie sets',
          'Bonded micro-modal & OEKO-TEX Class I trims',
          'Curated visual hook · Private label OEM',
        ],
        primaryCtaLabel: 'View Capability',
        primaryAction: 'division',
        targetDivision: 'lingerie-intimates',
        targetPath: '/d2c',
        wingForWa: 'd2c',
        waIntent: 'quote',
      },
      {
        id: 'row3-rawx-harnesses',
        row: '03',
        title: 'Streetwear & Harnesses',
        badge: 'RAWx · Tactical Gear',
        image: '/11. harness.handsandhead.com (Tactical & Heavy Gear).jpg',
        fallbackImage: '/Rapid Turnaround Edition • Heavy Structural Latigo Harness Suspender System with Solid Brass Trigger Snaps.jpg',
        entityTag: 'RAWx',
        specs: [
          'Structural Latigo harnesses & tactical streetwear',
          'Heavy webbing, solid brass snaps & boxed tees',
          'Curated visual hook · Rapid capsule drops',
        ],
        primaryCtaLabel: 'Explore Drops',
        primaryAction: 'nav',
        targetPath: '/d2c',
        wingForWa: 'd2c',
        waIntent: 'quote',
      },
      {
        id: 'row3-editorial-lookbook',
        row: '03',
        title: 'Editorial Lookbook',
        badge: 'RAWx · Runway Archive',
        image: '/RAWx Junior Runway Lookbook — Signature Red Logo Tee 1.jpg',
        fallbackImage: '/RAWx Junior Runway Lookbook — Signature Red Logo Tee 2.jpg',
        entityTag: 'RAWx',
        specs: [
          'Runway capsule styling & brand campaign references',
          'Full-look outerwear, denim & heavyweight blanks',
          'Curated visual hook · Instant AI factory match',
        ],
        primaryCtaLabel: 'AI Match',
        primaryAction: 'ai',
        targetPath: '/d2c',
        wingForWa: 'd2c',
        waIntent: 'quote',
      },
    ],
  },
];

export const UnifiedWingsOverviewStrip: React.FC<UnifiedWingsOverviewStripProps> = ({
  onNavigate,
  onOpenRfq,
  onOpenSuppliers,
  onOpenAiAssistant,
  onFilterDivision,
  theme = 'dark',
}) => {
  const isDark = theme === 'dark';
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [hiddenCardIds, setHiddenCardIds] = useState<Record<string, boolean>>({});
  const swatchWaUrl = buildWhatsAppUrl({ wing: 'swatch', intent: 'swatch' });

  const handlePrimaryAction = (card: EditorialShowcaseCard) => {
    if (card.primaryAction === 'external' && card.externalUrl) {
      window.open(card.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (card.primaryAction === 'rfq') {
      onOpenRfq();
      return;
    }
    if (card.primaryAction === 'suppliers') {
      if (onOpenSuppliers) {
        onOpenSuppliers();
      } else {
        onNavigate('/rmg');
      }
      return;
    }
    if (card.primaryAction === 'ai') {
      if (onOpenAiAssistant) {
        onOpenAiAssistant();
      } else {
        onNavigate(card.targetPath || '/d2c');
      }
      return;
    }
    if (card.primaryAction === 'division') {
      if (onFilterDivision && card.targetDivision) {
        onFilterDivision(card.targetDivision);
      } else {
        onNavigate(card.targetPath || '/d2c');
      }
      return;
    }
    onNavigate(card.targetPath || '/rmg');
  };

  return (
    <section
      id="unified-b2b-wings-hub"
      aria-labelledby="b2b-portal-h1"
      className={`border-b transition-colors ${
        isDark
          ? 'bg-[#0a0a0a] border-white/10 text-white'
          : 'bg-zinc-50 border-zinc-200 text-[#0a0a0a]'
      }`}
    >
      <div className="w-full max-w-[1720px] mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:px-10 py-5 sm:py-7 space-y-6">
        {/* Compact Brutalist Header Lockup (Zero Prose Walls) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-black uppercase tracking-[0.12em]">
                <span className="w-2 h-4 bg-[#e11d48] inline-block" aria-hidden="true" />
                <span>HANDS &amp; HEAD</span>
              </span>
              <span className="text-[#e11d48] font-black">×</span>
              <span className="px-2 py-0.5 bg-[#e11d48] text-white font-black tracking-tight">
                RAWx
              </span>
              <span className="text-[#10b981] font-bold px-2 py-0.5 border border-[#10b981]/40 bg-[#10b981]/10">
                1,000m / 3 Days · MOQ 120
              </span>
            </div>

            <h1
              id="b2b-portal-h1"
              className={`text-xl sm:text-2xl lg:text-3xl font-black tracking-tight uppercase ${
                isDark ? 'text-white' : 'text-[#0a0a0a]'
              }`}
            >
              Direct Dhaka B2B Export Manufacturing
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={swatchWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-4 py-2 bg-[#e11d48] hover:bg-[#ff1e42] text-white font-mono text-xs font-black uppercase tracking-wider inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Book Swatch Kit</span>
            </a>

            <button
              type="button"
              onClick={onOpenRfq}
              className={`min-h-[42px] px-4 py-2 font-mono text-xs font-black uppercase tracking-wider border transition-colors cursor-pointer whitespace-nowrap ${
                isDark
                  ? 'bg-[#0a0a0a] border-[#10b981] text-[#10b981] hover:bg-[#10b981] hover:text-[#0a0a0a]'
                  : 'bg-white border-[#0a0a0a] text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white'
              }`}
            >
              Submit RFQ
            </button>
          </div>
        </div>

        {/* Exact 3-Row Editorial Showcase (4:5 Full-Bleed Cards) */}
        <div className="space-y-6">
          {EDITORIAL_ROWS.map((row) => {
            const visibleCards = row.cards.filter((c) => !hiddenCardIds[c.id]);
            if (visibleCards.length === 0) return null;

            return (
              <div key={row.id} id={`editorial-row-${row.id}`} className="space-y-2.5">
                {/* Single-line Row Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-widest ${row.accentClass}`}
                    >
                      {row.code}
                    </span>
                    <h2
                      className={`font-mono text-xs sm:text-sm font-black uppercase tracking-wider ${
                        isDark ? 'text-zinc-100' : 'text-[#0a0a0a]'
                      }`}
                    >
                      {row.label}
                    </h2>
                  </div>
                  <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-widest text-zinc-500">
                    Hover or Tap Specs
                  </span>
                </div>

                {/* 4-Column 4:5 Card Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  {visibleCards.map((card) => {
                    const isExpanded = expandedCardId === card.id;
                    const waUrl = buildWhatsAppUrl({
                      wing: card.wingForWa,
                      intent: card.waIntent || 'quote',
                      productTitle: card.title,
                    });

                    return (
                      <article
                        key={card.id}
                        id={`editorial-card-${card.id}`}
                        onClick={() =>
                          setExpandedCardId((prev) => (prev === card.id ? null : card.id))
                        }
                        className={`group relative aspect-[4/5] w-full overflow-hidden rounded-xl border cursor-pointer select-none bg-[#0a0a0a] transition-colors ${
                          isExpanded
                            ? 'border-[#10b981]'
                            : isDark
                            ? 'border-white/15 hover:border-[#e11d48]'
                            : 'border-zinc-300 hover:border-[#e11d48]'
                        }`}
                      >
                        {/* Full-Bleed Verified Image */}
                        <img
                          src={card.image}
                          alt={card.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (!img.dataset.fallbackApplied && card.fallbackImage) {
                              img.dataset.fallbackApplied = '1';
                              img.src = card.fallbackImage;
                            } else {
                              setHiddenCardIds((prev) => ({ ...prev, [card.id]: true }));
                            }
                          }}
                          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                        />

                        {/* Resting Bottom Gradient Scrim */}
                        <div
                          className={`absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/95 via-[#0a0a0a]/25 to-transparent transition-opacity duration-200 ${
                            isExpanded ? 'opacity-0' : 'md:group-hover:opacity-0'
                          }`}
                        />

                        {/* Mobile Tap Hint */}
                        <button
                          type="button"
                          aria-label={`Inspect ${card.title} specs`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedCardId((prev) => (prev === card.id ? null : card.id));
                          }}
                          className={`md:hidden absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-[#0a0a0a]/85 border border-white/25 text-white flex items-center justify-center transition-opacity ${
                            isExpanded ? 'opacity-0 pointer-events-none' : 'opacity-100'
                          }`}
                        >
                          <Plus className="w-4 h-4 text-[#10b981]" />
                        </button>

                        {/* Default Resting State: ONLY 2–4 Word Title + 1 Compact Spec Badge */}
                        <div
                          className={`absolute inset-x-0 bottom-0 p-3 sm:p-4 z-10 flex flex-col gap-1.5 transition-all duration-200 ${
                            isExpanded
                              ? 'opacity-0 translate-y-2 pointer-events-none'
                              : 'md:group-hover:opacity-0 md:group-hover:translate-y-2'
                          }`}
                        >
                          <span className="self-start px-2 py-0.5 bg-[#0a0a0a]/90 border border-[#10b981]/60 text-[#10b981] font-mono text-[10px] font-black uppercase tracking-wider">
                            {card.badge}
                          </span>
                          <h3 className="text-sm sm:text-base font-black text-white leading-tight tracking-tight drop-shadow-md">
                            {card.title}
                          </h3>
                        </div>

                        {/* Hover (Desktop) & Tap-to-Expand (Mobile) Specs + CTA Overlay */}
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className={`absolute inset-0 z-30 p-3 sm:p-4 bg-[#0a0a0a]/95 backdrop-blur-md flex flex-col justify-between transition-all duration-200 ${
                            isExpanded
                              ? 'opacity-100 pointer-events-auto'
                              : 'opacity-0 pointer-events-none md:group-hover:opacity-100 md:group-hover:pointer-events-auto'
                          }`}
                        >
                          {/* Top Row: Tag + Mobile Close */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {card.entityTag && (
                                <span
                                  className={`px-2 py-0.5 font-mono text-[10px] font-black uppercase tracking-wider ${
                                    card.entityTag === 'Arutemika'
                                      ? 'bg-[#10b981] text-[#0a0a0a]'
                                      : card.entityTag === 'RAWx'
                                      ? 'bg-[#e11d48] text-white'
                                      : 'bg-white text-[#0a0a0a]'
                                  }`}
                                >
                                  {card.entityTag}
                                </span>
                              )}
                              <span className="px-2 py-0.5 border border-white/20 text-zinc-200 font-mono text-[10px] font-bold">
                                {card.badge}
                              </span>
                            </div>

                            {isExpanded && (
                              <button
                                type="button"
                                aria-label="Close card details"
                                onClick={() => setExpandedCardId(null)}
                                className="md:hidden w-8 h-8 border border-white/20 bg-black text-white flex items-center justify-center shrink-0"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </div>

                          {/* Middle: Concise Specs & Single Arutemika Disclosure */}
                          <div className="space-y-2 my-auto py-2">
                            <h3 className="text-sm sm:text-base font-black text-white uppercase tracking-tight">
                              {card.title}
                            </h3>

                            {card.disclosure && (
                              <div className="p-2 border border-[#10b981]/50 bg-[#10b981]/10 text-[10.5px] leading-snug text-zinc-100 font-mono">
                                <span className="inline-flex items-center gap-1 text-[#10b981] font-black uppercase mr-1">
                                  <ShieldCheck className="w-3 h-3 inline" />
                                  Independent Exporter:
                                </span>
                                {card.disclosure}
                              </div>
                            )}

                            <ul className="space-y-1 text-[11px] sm:text-xs text-zinc-300 font-mono">
                              {card.specs.map((spec) => (
                                <li key={spec} className="flex items-start gap-1.5 leading-snug">
                                  <span className="text-[#10b981] font-black">▸</span>
                                  <span>{spec}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Bottom CTAs */}
                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/15">
                            <button
                              type="button"
                              onClick={() => handlePrimaryAction(card)}
                              className="min-h-[38px] px-2.5 py-1.5 bg-white hover:bg-[#10b981] text-[#0a0a0a] font-mono text-[10.5px] font-black uppercase tracking-wider inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                            >
                              <span className="truncate">{card.primaryCtaLabel}</span>
                              {card.primaryAction === 'external' ? (
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              ) : (
                                <ArrowRight className="w-3 h-3 shrink-0" />
                              )}
                            </button>

                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[38px] px-2.5 py-1.5 bg-[#e11d48] hover:bg-[#ff1e42] text-white font-mono text-[10.5px] font-black uppercase tracking-wider inline-flex items-center justify-center gap-1 transition-colors"
                            >
                              <MessageCircle className="w-3 h-3 shrink-0" />
                              <span>Quote</span>
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
