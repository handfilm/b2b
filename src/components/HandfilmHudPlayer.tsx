import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { resolveSafeAssetUrl } from '../utils/safeEnv';

export interface HandfilmHudPlayerProps {
  /** Raw R2 video stream URL */
  src: string;
  /** Poster / fallback frame if R2 video fails to load */
  poster?: string;
  /** Optional archive label override (defaults to HANDFILM // RAWx ARCHIVE) */
  badgeLabel?: string;
  /** Optional SKU or reel code shown in the bottom corner */
  reelCode?: string;
  /** Auto-play muted loop on mount */
  autoPlay?: boolean;
  /** Optional container Tailwind classes */
  className?: string;
  /** Frame rate used for SMPTE timecode display */
  fps?: number;
}

function formatSmpteTimecode(seconds: number, fps: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00:00:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const frames = Math.floor((seconds % 1) * fps);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}:${pad(frames)}`;
}

/**
 * MODULE B — Zero-Render Video HUD Overlay (`HANDFILM // RAWx ARCHIVE`)
 * Renders a crisp Brutalist CSS/Canvas HUD with live SMPTE timecode directly over
 * raw Cloudflare R2 `<video>` streams without server-side video re-rendering.
 * Includes resilient `onError` fallback so a broken R2 URL never crashes a section.
 */
export const HandfilmHudPlayer: React.FC<HandfilmHudPlayerProps> = ({
  src,
  poster = '/7. jacket.handsandhead.com (Heavy Outerwear) .jpg',
  badgeLabel = 'RAWx // HANDFILM ARCHIVE',
  reelCode = 'DHAKA-R2-MASTER',
  autoPlay = true,
  className = '',
  fps = 24,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [timecode, setTimecode] = useState<string>('00:00:00:00');
  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [mediaFailed, setMediaFailed] = useState<boolean>(!src);
  const [posterFailed, setPosterFailed] = useState<boolean>(false);

  const safeSrc = resolveSafeAssetUrl(src, '');
  const safePoster = resolveSafeAssetUrl(
    poster,
    '/1. handsandhead.ai.studio (Master Portal).jpg'
  );

  useEffect(() => {
    if (mediaFailed) return;
    let rafId = 0;

    const tick = () => {
      const el = videoRef.current;
      if (el) {
        setTimecode(formatSmpteTimecode(el.currentTime, fps));
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [fps, mediaFailed]);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el || mediaFailed) return;
    if (el.paused) {
      el.play().catch(() => undefined);
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  return (
    <div
      className={`relative overflow-hidden bg-[#0a0a0a] border border-white/15 select-none ${className}`}
      aria-label={badgeLabel}
    >
      {/* Raw R2 Video or Resilient Poster Fallback */}
      {!mediaFailed && safeSrc ? (
        <video
          ref={videoRef}
          src={safeSrc}
          poster={safePoster}
          autoPlay={autoPlay}
          muted={isMuted}
          loop
          playsInline
          preload="metadata"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onError={() => setMediaFailed(true)}
          className="w-full h-full object-cover block"
        />
      ) : !posterFailed ? (
        <img
          src={safePoster}
          alt={badgeLabel}
          referrerPolicy="no-referrer"
          onError={() => setPosterFailed(true)}
          className="w-full h-full object-cover block opacity-85"
        />
      ) : (
        <div className="w-full h-full min-h-[220px] bg-[#0a0a0a] flex items-center justify-center">
          <span className="font-mono text-xs uppercase tracking-widest text-zinc-500">
            {badgeLabel}
          </span>
        </div>
      )}

      {/* Subtle Brutalist Corner Viewfinder Reticle (pointer-events-none) */}
      <div className="pointer-events-none absolute inset-0 border border-white/10">
        <span className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#e11d48]" />
        <span className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#e11d48]" />
        <span className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-[#10b981]" />
        <span className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-[#10b981]" />
      </div>

      {/* Top Brutalist HUD Bar */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#0a0a0a]/90 border border-[#e11d48] text-white font-mono text-[10px] sm:text-[11px] font-black tracking-wider">
          <span className="w-2 h-2 rounded-full bg-[#e11d48] animate-pulse" />
          <span>{badgeLabel.replace(/\br[ao]wx\b/gi, 'RAWx')}</span>
        </div>

        <div className="px-2.5 py-1 bg-[#0a0a0a]/90 border border-[#10b981]/60 text-[#10b981] font-mono text-[10px] sm:text-[11px] font-bold tabular-nums tracking-wider">
          TC {timecode}
        </div>
      </div>

      {/* Bottom HUD Controls & Reel Metadata */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
        <div className="pointer-events-none px-2 py-1 bg-[#0a0a0a]/85 border border-white/15 font-mono text-[10px] text-zinc-300 tracking-wider truncate">
          <span className="text-[#e11d48] font-black">RAWx</span> · {reelCode} · 220–300 GSM · 1,000m / 3 Days · Zero Synthetic PU · {mediaFailed ? 'FALLBACK STILL' : 'RAW R2'}
        </div>

        {!mediaFailed && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              className="w-8 h-8 bg-[#0a0a0a]/90 hover:bg-[#e11d48] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className="w-8 h-8 bg-[#0a0a0a]/90 hover:bg-[#10b981] hover:text-[#0a0a0a] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
