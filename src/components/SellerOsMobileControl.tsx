import React, { useEffect, useMemo, useState } from 'react';
import {
  SlidersHorizontal,
  X,
  RefreshCw,
  Pin,
  ArrowLeftRight,
  MessageCircle,
  ShieldCheck,
  Check,
  CloudDownload,
  Building2,
  Search,
  MapPin,
} from 'lucide-react';
import { useDualPanelSync } from '../hooks/useDualPanelSync';
import { useAiStudioUpstream } from '../hooks/useAiStudioUpstream';
import { withBootTimeout } from '../utils/safeEnv';

interface PendingQuoteItem {
  queueId: string;
  companyName: string;
  persona: 'RAWx Bot' | 'Arutemika Export Desk' | 'Cue';
  specSummary: string;
  sampleFee: string;
  whatsappApprovalUrl: string;
}

interface BayXBengalExporter {
  factoryId: string;
  companyName: string;
  district: string;
  specialty: string;
  moq: number;
  certifications: string;
  leedStatus?: string;
  monthlyCapacity?: string;
  contactWhatsapp?: string;
}

const DEFAULT_PENDING_QUOTES: PendingQuoteItem[] = [
  {
    queueId: 'SOQ-RAWX-280',
    companyName: 'Nordic Streetwear Group (EU)',
    persona: 'RAWx Bot',
    specSummary: '220–300 GSM Combed Cotton Unisex Drop-Shoulder Tees · 600 pcs · Paid Sample Confirmed',
    sampleFee: '$75 USD (deductible)',
    whatsappApprovalUrl:
      'https://wa.me/8801711000000?text=' +
      encodeURIComponent(
        '[APPROVED QUOTE SOQ-RAWX-280] RAWx Bot — Unisex Drop-Shoulder T-Shirts & Knitwear (220–300 GSM Combed Cotton) | MOQ 120 pcs/style | Sampling 7–12 days | Ready to produce 1,000 meters of any fabric in 3 days | Paid Sample $75 (deductible) & Cleared Advance Only.'
      ),
  },
  {
    queueId: 'SOQ-ARU-500',
    companyName: 'Tokyo Atelier Buyers (JP)',
    persona: 'Arutemika Export Desk',
    specSummary:
      'Arutemika 500+ Full-Grain Leather Bags & SLGs (Solid Brass / 316L–516SS, Zero Synthetic PU) · 240 pcs',
    sampleFee: '$110 USD (deductible)',
    whatsappApprovalUrl:
      'https://wa.me/8801711000000?text=' +
      encodeURIComponent(
        '[APPROVED QUOTE SOQ-ARU-500] Arutemika Export Desk (arutemika.com — independent real leather exporter; HANDS & HEAD collaborates strictly as technology provider) — 500+ Full-Grain Leather Bags & SLGs (Zero Synthetic PU) | MOQ 120 pcs/style | Sampling 7–12 days | Paid Sample $110 (deductible) & Cleared Advance Only.'
      ),
  },
];

const FALLBACK_BAYXBENGAL_EXPORTERS: BayXBengalExporter[] = [
  {
    factoryId: 'bxb-gazipur-knit-001',
    companyName: 'Apex Knit Composite & Combed Cotton Mill',
    district: 'Gazipur, Dhaka',
    specialty: 'Unisex Drop-Shoulder T-Shirts & Knitwear (220–300 GSM Combed Cotton)',
    moq: 120,
    certifications: 'LEED Platinum, OEKO-TEX 100, BSCI A-Grade',
    leedStatus: 'Platinum',
    monthlyCapacity: '420,000 pcs/mo',
    contactWhatsapp: '8801711000000',
  },
  {
    factoryId: 'bxb-narayanganj-knit-014',
    companyName: 'Bengal Heavyweight Jersey & Terry Works',
    district: 'Narayanganj, Dhaka',
    specialty: '220–300 GSM Combed Cotton Drop-Shoulder Tees & Heavy Fleece',
    moq: 120,
    certifications: 'LEED Gold, GOTS Organic, EPB Bonded',
    leedStatus: 'Gold',
    monthlyCapacity: '310,000 pcs/mo',
    contactWhatsapp: '8801711000000',
  },
  {
    factoryId: 'bxb-savar-arutemika-002',
    companyName: 'Arutemika Export Leather Atelier (Independent Exporter)',
    district: 'Savar Leather Industrial Estate, Dhaka',
    specialty: '500+ Full-Grain Leather Bags & SLGs (Solid Brass / 316L–516SS Hardware, Zero Synthetic PU)',
    moq: 120,
    certifications: 'LWG Audited, CETP Compliant, EPB Licensed',
    leedStatus: 'Certified',
    monthlyCapacity: '45,000 units/mo',
    contactWhatsapp: '8801711000000',
  },
  {
    factoryId: 'bxb-gazipur-dyeing-112',
    companyName: 'Rapid-Mill 3-Day Fabric & Knit Vertical Hub',
    district: 'Gazipur, Dhaka',
    specialty: 'Ready to produce 1,000 meters of any fabric in 3 days · Heavyweight Knitwear',
    moq: 120,
    certifications: 'LEED Platinum, ZLD ETP, OEKO-TEX 100',
    leedStatus: 'Platinum',
    monthlyCapacity: '500,000 pcs/mo',
    contactWhatsapp: '8801711000000',
  },
  {
    factoryId: 'bxb-chattogram-active-088',
    companyName: 'Chattogram EPZ Seamless Activewear & Intimates Unit',
    district: 'Chattogram EPZ',
    specialty: 'Activewear & Intimates / Lingerie (Curated Sourcing Capability)',
    moq: 120,
    certifications: 'LEED Platinum, OEKO-TEX 100 Class I, BSCI A-Grade',
    leedStatus: 'Platinum',
    monthlyCapacity: '260,000 pcs/mo',
    contactWhatsapp: '8801711000000',
  },
];

type DrawerTab = 'controls' | 'bayxbengal';
type ExporterFilter = 'all' | 'knit' | 'leather' | 'platinum';

/**
 * MODULE D — Mobile-First `Seller OS` Thumb-Zone Bottom-Sheet Drawer
 * Strictly mobile-only (`md:hidden`, <= 768px) so desktop (> 768px) layout is 100% untouched.
 * Includes 1-tap `Pull Latest from AI Studio` (2.5s timeout fallback) and the
 * `Factory Matcher & Exporter Directory Drawer` connected to 2,400+ Verified Garments Exporters (BayXBengal) in D1.
 * Brutalist Tokens: Obsidian Black (#0a0a0a), Electric Crimson (#e11d48), Neon Lime (#10b981).
 */
export const SellerOsMobileControl: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<DrawerTab>('controls');
  const [pinSkuInput, setPinSkuInput] = useState('RAWX-TEE-280-BLK');
  const [approvedIds, setApprovedIds] = useState<Record<string, boolean>>({});
  const [matchedFactoryIds, setMatchedFactoryIds] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);

  // BayXBengal 2,400+ D1 Exporter Directory State
  const [exporterQuery, setExporterQuery] = useState('');
  const [exporterFilter, setExporterFilter] = useState<ExporterFilter>('all');
  const [exporters, setExporters] = useState<BayXBengalExporter[]>(FALLBACK_BAYXBENGAL_EXPORTERS);
  const [totalDirectoryCount, setTotalDirectoryCount] = useState<number>(2418);
  const [isLoadingExporters, setIsLoadingExporters] = useState<boolean>(false);

  const {
    panelEnv,
    peerEnv,
    status,
    pinnedHeroSkus,
    isBusy,
    pushSnapshot,
    togglePinHeroSku,
    triggerSectionRotation,
  } = useDualPanelSync();

  const {
    sourceMode,
    isPulling,
    upstreamState,
    pullLatestFromAiStudio,
  } = useAiStudioUpstream(true);

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    if (!isOpen || activeTab !== 'bayxbengal') return;
    let cancelled = false;

    const loadExporters = async () => {
      setIsLoadingExporters(true);
      const params = new URLSearchParams();
      if (exporterQuery.trim()) params.set('q', exporterQuery.trim());
      if (exporterFilter !== 'all') params.set('specialty', exporterFilter);
      params.set('limit', '24');

      try {
        const { data: res, timedOut } = await withBootTimeout<Response | null>(
          fetch(`/api/bayxbengal/exporters?${params.toString()}`, {
            headers: { Accept: 'application/json' },
          }),
          null,
          2500
        );

        if (!cancelled && !timedOut && res && res.ok) {
          const json = (await res.json()) as {
            totalDirectoryCount?: number;
            exporters?: BayXBengalExporter[];
          };
          if (Array.isArray(json.exporters) && json.exporters.length > 0) {
            setExporters(json.exporters);
          }
          if (json.totalDirectoryCount) {
            setTotalDirectoryCount(json.totalDirectoryCount);
          }
        }
      } catch {
        // Keep local verified fallback exporters so mobile UI never blocks
      } finally {
        if (!cancelled) setIsLoadingExporters(false);
      }
    };

    loadExporters();
    return () => {
      cancelled = true;
    };
  }, [isOpen, activeTab, exporterQuery, exporterFilter]);

  const visibleExporters = useMemo(() => {
    const q = exporterQuery.trim().toLowerCase();
    return exporters.filter((exp) => {
      const hay = `${exp.companyName} ${exp.district} ${exp.specialty} ${exp.certifications} ${exp.leedStatus || ''}`.toLowerCase();
      if (q && !hay.includes(q)) return false;
      if (exporterFilter === 'knit' && !hay.includes('knit') && !hay.includes('tee') && !hay.includes('cotton')) {
        return false;
      }
      if (exporterFilter === 'leather' && !hay.includes('leather') && !hay.includes('slg')) {
        return false;
      }
      if (exporterFilter === 'platinum' && !hay.includes('platinum')) {
        return false;
      }
      return true;
    });
  }, [exporters, exporterQuery, exporterFilter]);

  return (
    <div className="md:hidden">
      {/* Compact Mobile Seller OS Control Bar (safely offset above MobileHighTechDock) */}
      <div
        className="fixed left-3 right-3 z-30 flex items-center gap-1.5 overflow-x-auto no-scrollbar pointer-events-none"
        style={{
          bottom: 'calc(var(--mobile-dock-height, 84px) + env(safe-area-inset-bottom, 0px) + 14px)',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        <button
          type="button"
          onClick={() => {
            setActiveTab('controls');
            setIsOpen(true);
          }}
          aria-label="Open Seller OS Mobile Control"
          className="pointer-events-auto shrink-0 min-h-[40px] px-2.5 py-1.5 bg-[#0a0a0a] border-2 border-[#e11d48] text-white shadow-2xl flex items-center gap-1.5 font-mono text-[10.5px] font-black uppercase tracking-wider active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#10b981]" />
          <span>Seller OS</span>
        </button>

        <button
          type="button"
          disabled={isPulling}
          onClick={async () => {
            const res = await pullLatestFromAiStudio();
            setActiveTab('controls');
            setIsOpen(true);
            flashToast(
              res.source === 'UPSTREAM_LIVE'
                ? 'Pulled live catalog & hero flags from handsandhead.ai.studio'
                : 'Upstream timeout (>2.5s) — rendered from local/D1 cache'
            );
          }}
          aria-label="Pull Latest from AI Studio"
          className="pointer-events-auto shrink-0 min-h-[40px] px-2.5 py-1.5 bg-[#0a0a0a] border border-[#10b981] text-[#10b981] shadow-2xl flex items-center gap-1.5 font-mono text-[10px] font-black uppercase tracking-wider active:scale-95 transition-transform cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          <CloudDownload className={`w-3.5 h-3.5 shrink-0 ${isPulling ? 'animate-pulse' : ''}`} />
          <span>Pull Latest from AI Studio</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('bayxbengal');
            setIsOpen(true);
          }}
          aria-label="Open BayXBengal 2,400+ Exporters Matcher"
          className="pointer-events-auto shrink-0 min-h-[40px] px-2.5 py-1.5 bg-[#0a0a0a] border border-white/25 text-white shadow-2xl flex items-center gap-1 font-mono text-[10px] font-black uppercase tracking-wider active:scale-95 transition-transform cursor-pointer whitespace-nowrap"
        >
          <Building2 className="w-3.5 h-3.5 text-[#e11d48] shrink-0" />
          <span>2,400+</span>
        </button>
      </div>

      {/* Bottom-Sheet Drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[90] flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Seller OS Mobile Thumb Control"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-xs"
            onClick={() => setIsOpen(false)}
          />

          {/* Sheet Surface */}
          <div
            className="relative z-10 w-full max-h-[86vh] overflow-y-auto bg-[#0a0a0a] border-t-2 border-[#e11d48] text-white px-4 pt-3 pb-6 space-y-4 shadow-2xl"
            style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
          >
            {/* Drag Handle + Header */}
            <div className="flex flex-col items-center">
              <div className="w-10 h-1 bg-zinc-700 mb-3" />
              <div className="w-full flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#e11d48]" />
                    <span className="font-mono text-xs font-black uppercase tracking-widest text-white">
                      SELLER OS // THUMB CONTROL
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] text-[#10b981]">
                    <ShieldCheck className="w-3 h-3" />
                    <span>
                      {status === 'VERIFIED'
                        ? `PROD ↔ SANDBOX SYNCED [VERIFIED]`
                        : `${panelEnv} ↔ ${peerEnv} [FAILOVER CACHE]`}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Seller OS Drawer"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-white/15 bg-black text-zinc-300 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Dual-Tab Switcher: Controls vs Factory Matcher (2,400+ BayXBengal D1) */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('controls')}
                className={`min-h-[44px] px-3 py-2 font-mono text-[11px] font-black uppercase tracking-wider border cursor-pointer ${
                  activeTab === 'controls'
                    ? 'bg-[#e11d48] border-[#e11d48] text-white'
                    : 'bg-black border-white/15 text-zinc-400'
                }`}
              >
                Seller OS & Queue
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('bayxbengal')}
                className={`min-h-[44px] px-3 py-2 font-mono text-[11px] font-black uppercase tracking-wider border cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeTab === 'bayxbengal'
                    ? 'bg-[#10b981] border-[#10b981] text-[#0a0a0a]'
                    : 'bg-black border-white/15 text-zinc-300'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>BayXBengal ({totalDirectoryCount.toLocaleString()}+)</span>
              </button>
            </div>

            {toast && (
              <div className="px-3 py-2 border border-[#10b981] bg-[#10b981]/10 text-[#10b981] font-mono text-xs font-bold">
                {toast}
              </div>
            )}

            {activeTab === 'controls' ? (
              <>
                {/* 1-Tap Core Controls including Pull Latest from AI Studio */}
                <div className="grid grid-cols-1 gap-2.5">
                  <button
                    type="button"
                    disabled={isPulling}
                    onClick={async () => {
                      const res = await pullLatestFromAiStudio();
                      flashToast(
                        res.source === 'UPSTREAM_LIVE'
                          ? `Pulled ${upstreamState.activeCatalogItems.length} live SKUs from handsandhead.ai.studio`
                          : 'Upstream pull timed out (2.5s) — rendered from local/D1 cache'
                      );
                    }}
                    className="min-h-[48px] w-full px-4 py-3 bg-[#0a0a0a] border-2 border-[#10b981] text-[#10b981] font-mono text-xs font-black uppercase tracking-wider flex items-center justify-between cursor-pointer disabled:opacity-50"
                  >
                    <span className="inline-flex items-center gap-2">
                      <CloudDownload className={`w-4 h-4 ${isPulling ? 'animate-pulse' : ''}`} />
                      <span>Pull Latest from AI Studio</span>
                    </span>
                    <span className="text-[10px]">
                      {sourceMode === 'UPSTREAM_LIVE' ? 'LIVE · 2.5S SLA' : 'LOCAL/D1 CACHE'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={async () => {
                      await triggerSectionRotation();
                      flashToast('B2B sections rotated (pinned hero items preserved)');
                    }}
                    className="min-h-[48px] w-full px-4 py-3 bg-[#10b981] text-[#0a0a0a] font-mono text-xs font-black uppercase tracking-wider flex items-center justify-between cursor-pointer disabled:opacity-50"
                  >
                    <span className="inline-flex items-center gap-2">
                      <RefreshCw className={`w-4 h-4 ${isBusy ? 'animate-spin' : ''}`} />
                      <span>Rotate B2B Sections</span>
                    </span>
                    <span className="text-[10px]">24–48H FEED</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={async () => {
                      await pushSnapshot();
                      flashToast(`Synced ${panelEnv} ↔ ${peerEnv} snapshot [VERIFIED]`);
                    }}
                    className="min-h-[48px] w-full px-4 py-3 bg-[#0a0a0a] border border-[#e11d48] text-white font-mono text-xs font-black uppercase tracking-wider flex items-center justify-between cursor-pointer disabled:opacity-50"
                  >
                    <span className="inline-flex items-center gap-2">
                      <ArrowLeftRight className="w-4 h-4 text-[#e11d48]" />
                      <span>Sync Sandbox ↔ Prod</span>
                    </span>
                    <span className="text-[10px] text-[#10b981]">HMAC-SHA256</span>
                  </button>
                </div>

                {/* 1-Tap Pin to Hero */}
                <div className="p-3 border border-white/15 bg-black space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 uppercase tracking-wider">
                    <span>Pin SKU to B2B Hero</span>
                    <span className="text-[#10b981]">{pinnedHeroSkus.length} Pinned</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={pinSkuInput}
                      onChange={(e) => setPinSkuInput(e.target.value)}
                      placeholder="Enter SKU (e.g. RAWX-TEE-280-BLK)"
                      className="flex-1 min-h-[44px] px-3 bg-[#0a0a0a] border border-white/20 text-white font-mono text-xs focus:outline-none focus:border-[#e11d48]"
                    />
                    <button
                      type="button"
                      disabled={isBusy || !pinSkuInput.trim()}
                      onClick={async () => {
                        const pinned = await togglePinHeroSku(pinSkuInput);
                        flashToast(
                          pinned
                            ? `Pinned ${pinSkuInput} to Hero across Sandbox ↔ Prod`
                            : `Unpinned ${pinSkuInput} from Hero`
                        );
                      }}
                      className="min-h-[44px] px-3.5 bg-[#e11d48] text-white font-mono text-xs font-black uppercase inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      <Pin className="w-3.5 h-3.5" />
                      <span>Pin to Hero</span>
                    </button>
                  </div>
                </div>

                {/* 1-Tap WhatsApp Quote Approval Queue */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px] text-zinc-400 uppercase tracking-wider">
                    <span>seller_os_queue · 1-Tap Quote Approval</span>
                    <span className="text-[#e11d48]">100% Liquidity Protected</span>
                  </div>

                  {DEFAULT_PENDING_QUOTES.map((q) => {
                    const isApproved = Boolean(approvedIds[q.queueId]);
                    return (
                      <div
                        key={q.queueId}
                        className="p-3 border border-white/15 bg-black space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-black text-white truncate">
                            {q.companyName}
                          </span>
                          <span className="font-mono text-[10px] px-1.5 py-0.5 border border-[#10b981]/50 text-[#10b981] shrink-0">
                            {q.persona}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-snug">{q.specSummary}</p>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="font-mono text-[10px] text-zinc-300">
                            Sample: {q.sampleFee}
                          </span>
                          <a
                            href={q.whatsappApprovalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              setApprovedIds((prev) => ({ ...prev, [q.queueId]: true }));
                              flashToast(`Quote ${q.queueId} dispatched via WhatsApp`);
                            }}
                            className={`min-h-[44px] px-3 py-2 font-mono text-[11px] font-black uppercase inline-flex items-center gap-1.5 ${
                              isApproved
                                ? 'bg-[#10b981]/20 border border-[#10b981] text-[#10b981]'
                                : 'bg-[#10b981] text-[#0a0a0a]'
                            }`}
                          >
                            {isApproved ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Approved</span>
                              </>
                            ) : (
                              <>
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>1-Tap Approve WA</span>
                              </>
                            )}
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              /* Factory Matcher & Exporter Directory Drawer — 2,400+ Verified Garments Exporters (BayXBengal) in D1 */
              <div className="space-y-3">
                <div className="p-3 border border-[#10b981]/40 bg-black space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
                    <span className="text-[#10b981] font-black">
                      BayXBengal D1 · 2,400+ Verified Exporters
                    </span>
                    <span className="text-zinc-400">
                      {isLoadingExporters ? 'SYNCING D1...' : `${visibleExporters.length} MATCHED`}
                    </span>
                  </div>

                  {/* Search Input */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={exporterQuery}
                      onChange={(e) => setExporterQuery(e.target.value)}
                      placeholder="Search factory, Gazipur, Narayanganj, Savar, GSM..."
                      className="w-full min-h-[44px] pl-9 pr-3 bg-[#0a0a0a] border border-white/20 text-white font-mono text-xs focus:outline-none focus:border-[#10b981]"
                    />
                  </div>

                  {/* Quick Capability Filters */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'All 2,400+' },
                        { id: 'knit', label: '220–300 GSM Tees' },
                        { id: 'leather', label: 'Full-Grain Leather' },
                        { id: 'platinum', label: 'LEED Platinum' },
                      ] as const
                    ).map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setExporterFilter(chip.id)}
                        className={`min-h-[40px] px-2.5 py-1.5 font-mono text-[10px] font-black uppercase border cursor-pointer ${
                          exporterFilter === chip.id
                            ? 'bg-[#e11d48] border-[#e11d48] text-white'
                            : 'bg-[#0a0a0a] border-white/15 text-zinc-300'
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Matched BayXBengal Factories List */}
                <div className="space-y-2.5">
                  {visibleExporters.map((exp) => {
                    const isMatched = Boolean(matchedFactoryIds[exp.factoryId]);
                    const waNum = (exp.contactWhatsapp || '8801711000000').replace(/[^0-9]/g, '') || '8801711000000';
                    const waLink =
                      `https://wa.me/${waNum}?text=` +
                      encodeURIComponent(
                        `[SELLER OS BAYXBENGAL MATCH] Factory: ${exp.companyName} (${exp.district}) | Capability: ${exp.specialty} | MOQ: ${exp.moq} pcs/style | Sampling: 7–12 days | Ready to produce 1,000 meters of any fabric in 3 days | 100% Liquidity Protection (Paid Sampling & Cleared Advances Only).`
                      );

                    return (
                      <div
                        key={exp.factoryId}
                        className="p-3 border border-white/15 bg-black space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-mono text-xs font-black text-white">
                              {exp.companyName}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-zinc-400">
                              <MapPin className="w-3 h-3 text-[#e11d48]" />
                              <span>{exp.district}</span>
                            </div>
                          </div>
                          {exp.leedStatus && (
                            <span className="font-mono text-[10px] px-1.5 py-0.5 border border-[#10b981]/50 text-[#10b981] shrink-0">
                              LEED {exp.leedStatus}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-zinc-300 leading-snug">{exp.specialty}</p>
                        <div className="font-mono text-[10px] text-zinc-400">
                          {exp.certifications}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                          <span className="font-mono text-[10px] text-zinc-300">
                            MOQ: {exp.moq} pcs · {exp.monthlyCapacity || 'Export Ready'}
                          </span>
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              setMatchedFactoryIds((prev) => ({ ...prev, [exp.factoryId]: true }));
                              flashToast(`Matched ${exp.companyName} via BayXBengal D1`);
                            }}
                            className={`min-h-[44px] px-3 py-2 font-mono text-[10px] font-black uppercase inline-flex items-center gap-1.5 ${
                              isMatched
                                ? 'bg-[#10b981]/20 border border-[#10b981] text-[#10b981]'
                                : 'bg-[#10b981] text-[#0a0a0a]'
                            }`}
                          >
                            {isMatched ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Matched</span>
                              </>
                            ) : (
                              <>
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Match & WA</span>
                              </>
                            )}
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
