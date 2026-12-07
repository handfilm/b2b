import React, { useState } from 'react';
import {
  SlidersHorizontal,
  X,
  RefreshCw,
  Pin,
  ArrowLeftRight,
  MessageCircle,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { useDualPanelSync } from '../hooks/useDualPanelSync';

interface PendingQuoteItem {
  queueId: string;
  companyName: string;
  persona: 'RAWx Bot' | 'Arutemika Export Desk' | 'Cue';
  specSummary: string;
  sampleFee: string;
  whatsappApprovalUrl: string;
}

const DEFAULT_PENDING_QUOTES: PendingQuoteItem[] = [
  {
    queueId: 'SOQ-RAWX-280',
    companyName: 'Nordic Streetwear Group (EU)',
    persona: 'RAWx Bot',
    specSummary: '280 GSM Unisex Drop-Shoulder Tees · 600 pcs · Paid Sample Confirmed',
    sampleFee: '$75 USD (deductible)',
    whatsappApprovalUrl:
      'https://wa.me/8801711000000?text=' +
      encodeURIComponent(
        '[APPROVED QUOTE SOQ-RAWX-280] RAWx Bot — 280 GSM Combed Cotton Unisex Drop-Shoulder Tees | MOQ 120 pcs/style | Sampling 7–12 days | Ready to produce 1,000 meters of any fabric in 3 days | Paid Sample $75 (deductible) & Cleared Advance Only.'
      ),
  },
  {
    queueId: 'SOQ-ARU-500',
    companyName: 'Tokyo Atelier Buyers (JP)',
    persona: 'Arutemika Export Desk',
    specSummary: 'Arutemika Full-Grain Leather Bags & SLGs · 240 pcs · Paid Sample Confirmed',
    sampleFee: '$110 USD (deductible)',
    whatsappApprovalUrl:
      'https://wa.me/8801711000000?text=' +
      encodeURIComponent(
        '[APPROVED QUOTE SOQ-ARU-500] Arutemika Export Desk (Independent Leather Exporter) — 500+ Full-Grain Bags & SLGs | MOQ 120 pcs/style | Sampling 7–12 days | Paid Sample $110 (deductible) & Cleared Advance Only.'
      ),
  },
];

/**
 * MODULE D — Mobile-First `Seller OS` Thumb-Zone Bottom-Sheet Drawer
 * Strictly mobile-only (`md:hidden`, <= 768px) so desktop (> 768px) layout is 100% untouched.
 * Brutalist Tokens: Obsidian Black (#0a0a0a), Electric Crimson (#e11d48), Neon Lime (#10b981).
 */
export const SellerOsMobileControl: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [pinSkuInput, setPinSkuInput] = useState('RAWX-TEE-280-BLK');
  const [approvedIds, setApprovedIds] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);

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

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  return (
    <div className="md:hidden">
      {/* Compact Thumb-Zone Floating Trigger (above MobileHighTechDock) */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open Seller OS Mobile Control"
        className="fixed left-3 bottom-24 z-40 min-h-[44px] px-3 py-2 bg-[#0a0a0a] border-2 border-[#e11d48] text-white shadow-2xl flex items-center gap-2 font-mono text-[11px] font-black uppercase tracking-wider active:scale-95 transition-transform cursor-pointer"
      >
        <SlidersHorizontal className="w-4 h-4 text-[#10b981]" />
        <span>Seller OS</span>
      </button>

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
            className="relative z-10 w-full max-h-[84vh] overflow-y-auto bg-[#0a0a0a] border-t-2 border-[#e11d48] text-white px-4 pt-3 pb-6 space-y-4 shadow-2xl"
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

            {toast && (
              <div className="px-3 py-2 border border-[#10b981] bg-[#10b981]/10 text-[#10b981] font-mono text-xs font-bold">
                {toast}
              </div>
            )}

            {/* 1-Tap Core Controls */}
            <div className="grid grid-cols-1 gap-2.5">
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
          </div>
        </div>
      )}
    </div>
  );
};
