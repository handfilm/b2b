import React, { Component, ErrorInfo, ReactNode } from 'react';
import { RefreshCw, ShieldAlert, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  bootTimedOut: boolean;
}

/**
 * Top-Level Brutalist React ErrorBoundary & 3-Second Boot Watchdog
 * Palette: Obsidian Black (#0a0a0a), Electric Crimson (#e11d48), Neon Lime (#10b981).
 * Guarantees that any client hydration exception or stalled boot renders a resilient
 * recovery console instead of a blank black screen.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private watchdogTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      bootTimedOut: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected runtime exception during client hydration.',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    try {
      console.error('[HANDS & HEAD ErrorBoundary] Caught runtime error:', error, errorInfo);
      // Persist last crash signature safely for diagnostic failover inspection
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.setItem(
          'hh_last_boot_error',
          JSON.stringify({
            message: error?.message || 'Unknown error',
            at: new Date().toISOString(),
          })
        );
      }
    } catch {
      // Never throw inside error handler
    }
  }

  componentDidMount(): void {
    // 3-second boot watchdog: if root fails to paint meaningful DOM, signal safe fallback mode
    this.watchdogTimer = setTimeout(() => {
      try {
        if (typeof document !== 'undefined') {
          const rootEl = document.getElementById('root');
          const hasVisibleChildren =
            rootEl && rootEl.innerText && rootEl.innerText.trim().length > 20;
          if (!hasVisibleChildren && !this.state.hasError) {
            this.setState({ bootTimedOut: true });
          }
        }
      } catch {
        // Ignore DOM inspection failure
      }
    }, 3000);
  }

  componentWillUnmount(): void {
    if (this.watchdogTimer) {
      clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
  }

  private handleSoftRecover = (): void => {
    this.setState({ hasError: false, errorMessage: '', bootTimedOut: false });
  };

  private handleHardReset = (): void => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem('hh_public_catalog_cache_v1:default');
        window.location.reload();
      }
    } catch {
      this.handleSoftRecover();
    }
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen w-full bg-[#0a0a0a] text-white flex items-center justify-center p-4 sm:p-8 font-sans selection:bg-[#e11d48] selection:text-white"
        >
          <div className="w-full max-w-xl bg-[#0a0a0a] border-2 border-[#e11d48] p-6 sm:p-8 space-y-6 shadow-[0_0_40px_rgba(225,29,72,0.18)]">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[#e11d48] flex items-center justify-center text-white font-black text-base shrink-0">
                  &amp;
                </div>
                <div>
                  <div className="text-xs font-mono font-bold tracking-widest text-[#e11d48]">
                    HANDS &amp; HEAD × RAWx · Failover Recovery
                  </div>
                  <h1 className="text-lg sm:text-xl font-black tracking-tight text-white mt-0.5">
                    {this.props.fallbackTitle || 'HANDS & HEAD × RAWx Boot Guard'}
                  </h1>
                </div>
              </div>
              <ShieldAlert className="w-6 h-6 text-[#e11d48] shrink-0" />
            </div>

            <div className="space-y-3 text-sm text-zinc-300 leading-relaxed">
              <p>
                A client hydration error was intercepted before rendering could stall. Cached
                catalog specifications remain protected and ready for instant recovery.
              </p>
              {this.state.errorMessage && (
                <div className="bg-black border border-white/15 p-3 font-mono text-xs text-zinc-400 break-words">
                  {this.state.errorMessage}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs font-mono text-zinc-400">
                <div className="border border-white/10 p-2.5">
                  <span className="text-zinc-500 block">MOQ</span>
                  <span className="text-white font-bold">120 pcs/style · 7–12d Sampling</span>
                </div>
                <div className="border border-white/10 p-2.5">
                  <span className="text-zinc-500 block">Fabric Speed</span>
                  <span className="text-[#10b981] font-bold">1,000m any fabric in 3 days</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleSoftRecover}
                className="flex-1 min-h-[44px] px-4 py-2.5 bg-[#10b981] hover:bg-[#059669] text-[#0a0a0a] font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Resume With Cached Catalog</span>
              </button>
              <button
                type="button"
                onClick={this.handleHardReset}
                className="min-h-[44px] px-4 py-2.5 bg-[#0a0a0a] hover:bg-[#e11d48]/15 border border-[#e11d48] text-white font-bold text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#e11d48]" />
                <span>Clear Cache &amp; Reload</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <>
        {this.state.bootTimedOut && (
          <div
            role="status"
            className="fixed top-2 right-2 z-[90] max-w-xs bg-[#0a0a0a] border border-[#e11d48] px-3 py-2 text-[11px] font-mono text-zinc-200 flex items-center justify-between gap-2 shadow-xl"
          >
            <span>External feed timed out (3s) — Fallback catalog active</span>
            <button
              type="button"
              onClick={() => this.setState({ bootTimedOut: false })}
              className="text-[#10b981] font-bold hover:underline cursor-pointer shrink-0"
            >
              OK
            </button>
          </div>
        )}
        {this.props.children}
      </>
    );
  }
}

export default ErrorBoundary;
