import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ExternalLink,
  MessageCircle,
  Plus,
  X,
  ShieldCheck,
  Layers,
  Clock,
  PackageCheck,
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

interface OemDrawerDetail {
  categoryCode: string;
  headline: string;
  galleryImage: string;
  fabricSpec: string;
  constructionSpec: string;
  hardwareSpec: string;
  moqWindow: string;
  samplingWindow: string;
  deliverables: string[];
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
  primaryAction: 'nav' | 'rfq' | 'suppliers' | 'ai' | 'division' | 'external' | 'oem-drawer';
  targetPath?: string;
  targetDivision?: string;
  externalUrl?: string;
  wingForWa: WingId | 'swatch';
  waIntent?: 'quote' | 'swatch' | 'sample';
  oemDetails?: OemDrawerDetail;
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
          '4-way stretch technical knit compression sets',
          'Seamless gusset & flatlock moisture-wicking finish',
          'MOQ 120 pcs/style · 7–12 day sampling',
        ],
        primaryCtaLabel: 'OEM Specs',
        primaryAction: 'oem-drawer',
        wingForWa: 'd2c',
        waIntent: 'quote',
        oemDetails: {
          categoryCode: 'RAWX-OEM-ACT-01',
          headline: 'RAWx Activewear — Private Label OEM Spec',
          galleryImage: '/RAWx Crimson Red Performance Activewear 2-Piece Athletic Set  2.jpg',
          fabricSpec: '4-way stretch technical knit (240–280 GSM interlock nylon-spandex & matte interlock)',
          constructionSpec: 'Seamless construction & 4-needle 6-thread flatlock anti-chafe seams',
          hardwareSpec: 'Full-grain leather & solid brass / 316L hardware trim options for branded capsules',
          moqWindow: 'MOQ 120 pcs/style (40 pcs per colorway across XS–XXL)',
          samplingWindow: '7–12 day sampling · 3–4 day DHL fabric swatch kit',
          deliverables: [
            'Custom Pantone TCX lab dips & silicone heat-transfer branding',
            'OEKO-TEX 100 Class I & 4-point Dhaka AQL 1.5 inspection',
            'Paid sampling deductible upon cleared commercial PO',
          ],
        },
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
          'Seamless construction & bonded micro-modal',
          '4-way stretch technical knit · Hypoallergenic trims',
          'MOQ 120 pcs/style · 7–12 day sampling',
        ],
        primaryCtaLabel: 'OEM Specs',
        primaryAction: 'oem-drawer',
        wingForWa: 'd2c',
        waIntent: 'quote',
        oemDetails: {
          categoryCode: 'RAWX-OEM-INT-02',
          headline: 'RAWx Intimates / Lingerie — Private Label OEM Spec',
          galleryImage: '/RAWx Crimson Red Performance Activewear 2-Piece Athletic Set 1.jpg',
          fabricSpec: '4-way stretch technical knit, micro-modal & breathable power-mesh',
          constructionSpec: 'Seamless Santoni circular knit & ultrasonic bonded edge construction',
          hardwareSpec: 'Nickel-free 316L surgical steel adjusters & custom solid brass clasps',
          moqWindow: 'MOQ 120 pcs/style (40 pcs per colorway)',
          samplingWindow: '7–12 day sampling · Confidential NDA TechPack studio',
          deliverables: [
            'OEKO-TEX Standard 100 skin-safe dye certification',
            'Custom Jacquard elastic waistbands & retail box packaging',
            'Chattogram FOB sea cargo or DAC air express dispatch',
          ],
        },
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
          'Full-grain leather & solid brass / 316L hardware',
          '280–300 GSM heavyweight streetwear pairings',
          'MOQ 120 pcs/style · 7–12 day sampling',
        ],
        primaryCtaLabel: 'OEM Specs',
        primaryAction: 'oem-drawer',
        wingForWa: 'd2c',
        waIntent: 'quote',
        oemDetails: {
          categoryCode: 'RAWX-OEM-STR-03',
          headline: 'RAWx Streetwear & Harnesses — Private Label OEM Spec',
          galleryImage:
            '/Rapid Turnaround Edition • Heavy Structural Latigo Harness Suspender System with Solid Brass Trigger Snaps.jpg',
          fabricSpec: '4-way stretch technical knit linings paired with 260–300 GSM heavyweight cotton fleece & jersey',
          constructionSpec: 'Reinforced saddlery box-stitching, bar-tack stress joints & seamless rib collars',
          hardwareSpec: 'Full-grain leather & solid brass / 316L hardware (trigger snaps, D-rings, CNC shackles)',
          moqWindow: 'MOQ 120 pcs/style (custom logo stamp tooling included)',
          samplingWindow: '7–12 day sampling · Savar leather & Dhaka RMG dual line',
          deliverables: [
            'Full-grain Latigo & bridle leather straps — zero synthetic PU',
            'PVD Matte Black, Raw Brushed Brass, or Mirror 316L finishes',
            'Laser engraved brand plates & serialized hangtags',
          ],
        },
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
          'Complete runway capsule & private-label archive',
          '4-way stretch knits, seamless fits & leather trims',
          'MOQ 120 pcs/style · 7–12 day sampling',
        ],
        primaryCtaLabel: 'Lookbook Drawer',
        primaryAction: 'oem-drawer',
        wingForWa: 'd2c',
        waIntent: 'quote',
        oemDetails: {
          categoryCode: 'RAWX-OEM-LKB-04',
          headline: 'RAWx Editorial Lookbook — Capsule Manufacturing Spec',
          galleryImage: '/RAWx Junior Runway Lookbook — Signature Red Logo Tee 2.jpg',
          fabricSpec: '4-way stretch technical knit & 220–300 GSM combed ring-spun cotton (1,000m in 3 days)',
          constructionSpec: 'Seamless construction accents & dropped architectural shoulder pattern grading',
          hardwareSpec: 'Full-grain leather & solid brass / 316L hardware across outerwear & accessory capsules',
          moqWindow: 'MOQ 120 pcs/style across seasonal private-label drops',
          samplingWindow: '7–12 day sampling · Complete multi-piece proto pack',
          deliverables: [
            'Full-capsule TechPack grading from S–XXL with fit comments',
            'Custom woven neck labels, barcode polybags & rigid lookbook cartons',
            'Direct Dhaka export consolidation for USA, EU, GCC & Japan',
          ],
        },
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
  const [activeOemCard, setActiveOemCard] = useState<EditorialShowcaseCard | null>(null);
  const swatchWaUrl = buildWhatsAppUrl({ wing: 'swatch', intent: 'swatch' });

  useEffect(() => {
    if (!activeOemCard) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveOemCard(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [activeOemCard]);

  const handlePrimaryAction = (card: EditorialShowcaseCard) => {
    if (card.row === '03' || card.primaryAction === 'oem-drawer') {
      setActiveOemCard(card);
      return;
    }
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
                    {row.id === '03' ? 'Click for In-App OEM Spec Drawer' : 'Hover or Tap Specs'}
                  </span>
                </div>

                {/* 4-Column 4:5 Card Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  {visibleCards.map((card) => {
                    const isRow3 = card.row === '03';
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
                        onClick={() => {
                          if (isRow3) {
                            setActiveOemCard(card);
                          } else {
                            setExpandedCardId((prev) => (prev === card.id ? null : card.id));
                          }
                        }}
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
                          aria-label={isRow3 ? `Open ${card.title} OEM Drawer` : `Inspect ${card.title} specs`}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (isRow3) {
                              setActiveOemCard(card);
                            } else {
                              setExpandedCardId((prev) => (prev === card.id ? null : card.id));
                            }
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
                          onClick={(e) => {
                            if (isRow3) {
                              setActiveOemCard(card);
                            } else {
                              e.stopPropagation();
                            }
                          }}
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
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExpandedCardId(null);
                                }}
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
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePrimaryAction(card);
                              }}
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
                              onClick={(e) => e.stopPropagation()}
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

      {/* IN-APP BRUTALIST OEM SPEC & LOOKBOOK DRAWER (Row 03 Visual Hooks — Zero External Bounce) */}
      {activeOemCard && activeOemCard.oemDetails && (
        <div
          id="row3-oem-spec-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="oem-drawer-title"
          className="fixed inset-0 z-[95] flex justify-end bg-black/80 backdrop-blur-xs"
          onClick={() => setActiveOemCard(null)}
        >
          <aside
            id="row3-oem-spec-drawer"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl h-full bg-[#0a0a0a] border-l-2 border-[#e11d48] text-white flex flex-col overflow-hidden shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="px-5 py-4 bg-[#0a0a0a] border-b border-white/15 flex items-center justify-between gap-3 shrink-0">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 font-mono text-[10px]">
                  <span className="px-2 py-0.5 bg-[#e11d48] text-white font-black uppercase tracking-wider">
                    RAWx OEM SPEC
                  </span>
                  <span className="px-2 py-0.5 border border-[#10b981]/50 bg-[#10b981]/10 text-[#10b981] font-bold">
                    {activeOemCard.oemDetails.categoryCode}
                  </span>
                </div>
                <h3
                  id="oem-drawer-title"
                  className="text-base sm:text-lg font-black uppercase tracking-tight text-white truncate"
                >
                  {activeOemCard.oemDetails.headline}
                </h3>
              </div>

              <button
                type="button"
                aria-label="Close OEM Spec Drawer"
                onClick={() => setActiveOemCard(null)}
                className="w-10 h-10 border border-white/20 bg-black hover:border-[#e11d48] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Dual 4:5 Lookbook Visual Pair */}
              <div className="grid grid-cols-2 gap-3">
                <div className="relative aspect-[4/5] rounded-lg overflow-hidden border border-white/15 bg-black">
                  <img
                    src={activeOemCard.image}
                    alt={activeOemCard.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = activeOemCard.fallbackImage;
                    }}
                    className="w-full h-full object-cover object-center"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-[#0a0a0a]/90 border border-white/20 font-mono text-[9.5px] font-bold uppercase text-white">
                    Primary Silhouette
                  </span>
                </div>
                <div className="relative aspect-[4/5] rounded-lg overflow-hidden border border-white/15 bg-black">
                  <img
                    src={activeOemCard.oemDetails.galleryImage}
                    alt={`${activeOemCard.title} OEM view`}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = activeOemCard.image;
                    }}
                    className="w-full h-full object-cover object-center"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-[#0a0a0a]/90 border border-[#10b981]/50 font-mono text-[9.5px] font-bold uppercase text-[#10b981]">
                    Atelier Detail
                  </span>
                </div>
              </div>

              {/* Private-Label Manufacturing Spec Matrix */}
              <div className="border border-white/15 bg-black/60 divide-y divide-white/10">
                <div className="p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-wider text-[#10b981]">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Technical Knit &amp; Material Matrix</span>
                  </div>
                  <p className="text-xs text-zinc-200 font-mono leading-relaxed">
                    {activeOemCard.oemDetails.fabricSpec}
                  </p>
                </div>

                <div className="p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-wider text-[#e11d48]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Seamless &amp; Architectural Construction</span>
                  </div>
                  <p className="text-xs text-zinc-200 font-mono leading-relaxed">
                    {activeOemCard.oemDetails.constructionSpec}
                  </p>
                </div>

                <div className="p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-wider text-[#10b981]">
                    <PackageCheck className="w-3.5 h-3.5" />
                    <span>Leather &amp; Solid Brass / 316L Hardware</span>
                  </div>
                  <p className="text-xs text-zinc-200 font-mono leading-relaxed">
                    {activeOemCard.oemDetails.hardwareSpec}
                  </p>
                </div>

                <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
                  <div className="p-2.5 border border-[#e11d48]/40 bg-[#e11d48]/10">
                    <div className="text-[10px] uppercase text-zinc-400">Private Label MOQ</div>
                    <div className="text-xs font-black text-white mt-0.5">
                      {activeOemCard.oemDetails.moqWindow}
                    </div>
                  </div>
                  <div className="p-2.5 border border-[#10b981]/40 bg-[#10b981]/10">
                    <div className="text-[10px] uppercase text-zinc-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#10b981]" />
                      <span>Sampling Lead Time</span>
                    </div>
                    <div className="text-xs font-black text-[#10b981] mt-0.5">
                      {activeOemCard.oemDetails.samplingWindow}
                    </div>
                  </div>
                </div>
              </div>

              {/* Key Deliverables */}
              <div className="p-3.5 border border-white/15 bg-black/40 space-y-2">
                <div className="font-mono text-[10px] font-black uppercase tracking-wider text-zinc-400">
                  Private-Label OEM Deliverables
                </div>
                <ul className="space-y-1.5 font-mono text-xs text-zinc-200">
                  {activeOemCard.oemDetails.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-[#10b981] font-black">▸</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Sticky Drawer Footer CTAs */}
            <div className="p-4 sm:p-5 bg-[#0a0a0a] border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-2.5 shrink-0">
              <button
                type="button"
                id="btn-drawer-request-oem-quote"
                onClick={() => {
                  setActiveOemCard(null);
                  onOpenRfq();
                }}
                className="min-h-[46px] px-4 py-2.5 bg-[#e11d48] hover:bg-[#ff1e42] text-white font-mono text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>Request OEM Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={buildWhatsAppUrl({
                  wing: 'd2c',
                  intent: 'quote',
                  productTitle: `${activeOemCard.title} (Private Label OEM)`,
                  quantity: 120,
                  notes: `${activeOemCard.oemDetails.fabricSpec} | ${activeOemCard.oemDetails.moqWindow} | ${activeOemCard.oemDetails.samplingWindow}`,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-4 py-2.5 bg-[#0a0a0a] border-2 border-[#10b981] text-[#10b981] hover:bg-[#10b981] hover:text-[#0a0a0a] font-mono text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp OEM Spec</span>
              </a>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
};
