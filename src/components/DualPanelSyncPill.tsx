import React, { useState } from 'react';
import { RefreshCw, ShieldCheck, ArrowLeftRight, RotateCcw, CloudDownload } from 'lucide-react';
import { useDualPanelSync } from '../hooks/useDualPanelSync';
import { useAiStudioUpstream } from '../hooks/useAiStudioUpstream';

interface DualPanelSyncPillProps {
  compact?: boolean;
}

/**
 * Subtle Brutalist Admin Header Status Pill:
 * Displays "PROD ↔ SANDBOX SYNCED [VERIFIED]" with 1-tap "Restore / Push Snapshot"
 * and "Pull Latest from AI Studio" upstream bridge control (2.5s timeout fallback).
 * Palette: Obsidian Black (#0a0a0a), Electric Crimson (#e11d48), Neon Lime (#10b981).
 */
export const DualPanelSyncPill: React.FC<DualPanelSyncPillProps> = ({ compact = false }) => {
  const {
    panelEnv,
    peerEnv,
    status,
    isBusy,
    statusMessage,
    pushSnapshot,
    restoreSnapshot,
  } = useDualPanelSync();

  const {
    sourceMode,
    isPulling,
    upstreamState,
    pullLatestFromAiStudio,
  } = useAiStudioUpstream(true);

  const [showActions, setShowActions] = useState(false);

  const isVerified = status === 'VERIFIED';

  return (
    <div className="relative inline-flex items-center gap-2 flex-wrap">
      <button
        type="button"
        onClick={() => setShowActions((prev) => !prev)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-none border text-[11px] font-mono font-bold tracking-wider transition-colors cursor-pointer ${
          isVerified
            ? 'bg-[#0a0a0a] border-[#10b981]/60 text-[#10b981] hover:border-[#10b981]'
            : 'bg-[#0a0a0a] border-[#e11d48]/70 text-[#e11d48] hover:border-[#e11d48]'
        }`}
        title={`Active Environment: ${panelEnv} | Peer Mirror: ${peerEnv} | Upstream: ${sourceMode}`}
      >
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        <span>
          <strong className="text-white">RAWx</strong> ·{' '}
          {compact
            ? 'PROD ↔ SANDBOX [VERIFIED]'
            : isVerified
            ? 'PROD ↔ SANDBOX SYNCED [VERIFIED]'
            : 'PROD ↔ SANDBOX FAILOVER [CACHE]'}
        </span>
      </button>

      <button
        type="button"
        disabled={isBusy}
        onClick={() => pushSnapshot()}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-none border border-[#e11d48] bg-[#0a0a0a] hover:bg-[#e11d48] text-white text-[11px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
        title={`Push or restore snapshot between ${panelEnv} and ${peerEnv}`}
      >
        <RefreshCw className={`w-3 h-3 shrink-0 ${isBusy ? 'animate-spin' : ''}`} />
        <span>Restore / Push Snapshot</span>
      </button>

      {showActions && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 z-50 w-76 bg-[#0a0a0a] border border-[#e11d48] shadow-2xl p-3 space-y-2.5 text-left"
        >
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 border-b border-white/10 pb-2">
            <span>ACTIVE: {panelEnv}</span>
            <span className="text-[#10b981]">
              {sourceMode === 'UPSTREAM_LIVE' ? 'AI STUDIO LIVE' : 'D1/LOCAL CACHE'}
            </span>
          </div>

          <button
            type="button"
            disabled={isPulling}
            onClick={async () => {
              await pullLatestFromAiStudio();
            }}
            className="w-full px-2.5 py-2 bg-[#0a0a0a] hover:bg-[#10b981] hover:text-[#0a0a0a] border border-[#10b981] text-[#10b981] text-[11px] font-mono font-black uppercase inline-flex items-center justify-between gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
          >
            <span className="inline-flex items-center gap-1.5">
              <CloudDownload className={`w-3.5 h-3.5 ${isPulling ? 'animate-pulse' : ''}`} />
              <span>Pull Latest from AI Studio</span>
            </span>
            <span className="text-[9px] opacity-80">{upstreamState.activeCatalogItems.length} SKUs</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={async () => {
                await pushSnapshot();
                setShowActions(false);
              }}
              className="px-2.5 py-2 bg-[#10b981] hover:bg-[#059669] text-[#0a0a0a] text-[11px] font-mono font-black uppercase inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <ArrowLeftRight className="w-3 h-3" />
              <span>Push → {peerEnv}</span>
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={async () => {
                await restoreSnapshot();
                setShowActions(false);
              }}
              className="px-2.5 py-2 bg-[#0a0a0a] hover:bg-[#e11d48] border border-[#e11d48] text-white text-[11px] font-mono font-black uppercase inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restore</span>
            </button>
          </div>

          {statusMessage && (
            <div className="text-[10px] font-mono text-[#10b981] bg-[#10b981]/10 border border-[#10b981]/30 px-2 py-1.5">
              {statusMessage}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
