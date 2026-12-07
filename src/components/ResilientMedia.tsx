import React, { useState } from 'react';
import { resolveSafeAssetUrl } from '../utils/safeEnv';

const DEFAULT_FALLBACK_IMAGE = '/1. handsandhead.ai.studio (Master Portal).jpg';

export interface ResilientImgProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  fallbackSrc?: string;
  fallbackLabel?: string;
}

/**
 * ResilientImg: Guards any R2 / external image URL with automatic fallback
 * so a single broken URL never blanks or crashes a section.
 */
export const ResilientImg: React.FC<ResilientImgProps> = ({
  src,
  fallbackSrc = DEFAULT_FALLBACK_IMAGE,
  fallbackLabel = 'HANDS & HEAD // RAWx',
  alt = '',
  className = '',
  onError,
  ...rest
}) => {
  const initialSrc = resolveSafeAssetUrl(src, fallbackSrc);
  const [currentSrc, setCurrentSrc] = useState<string>(initialSrc);
  const [exhausted, setExhausted] = useState<boolean>(false);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setExhausted(true);
    }
    if (onError) onError(e);
  };

  if (exhausted) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackLabel}
        className={`flex flex-col items-center justify-center bg-[#0a0a0a] border border-white/10 text-zinc-400 p-4 text-center ${className}`}
      >
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#e11d48]">
          MEDIA FALLBACK
        </span>
        <span className="mt-1 text-xs font-semibold text-white truncate max-w-full">
          {alt || fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      {...rest}
      src={currentSrc}
      alt={alt}
      referrerPolicy={rest.referrerPolicy ?? 'no-referrer'}
      className={className}
      onError={handleError}
    />
  );
};

export interface ResilientVideoProps
  extends Omit<React.VideoHTMLAttributes<HTMLVideoElement>, 'src'> {
  src?: string | null;
  posterFallback?: string;
  fallbackTitle?: string;
}

/**
 * ResilientVideo: Guards R2 <video> streams with an onError fallback to a
 * Brutalist static poster frame so broken video URLs never crash a section.
 */
export const ResilientVideo: React.FC<ResilientVideoProps> = ({
  src,
  poster,
  posterFallback = DEFAULT_FALLBACK_IMAGE,
  fallbackTitle = 'HANDFILM // RAWx ARCHIVE',
  className = '',
  onError,
  ...rest
}) => {
  const [failed, setFailed] = useState<boolean>(!src);

  if (failed || !src) {
    return (
      <div className={`relative overflow-hidden bg-[#0a0a0a] border border-[#e11d48]/40 ${className}`}>
        <ResilientImg
          src={poster || posterFallback}
          fallbackSrc={posterFallback}
          alt={fallbackTitle}
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/90 via-transparent to-[#0a0a0a]/40 flex flex-col justify-between p-3">
          <div className="flex items-center justify-between text-[10px] font-mono">
            <span className="px-2 py-0.5 bg-[#0a0a0a]/90 border border-[#e11d48] text-[#e11d48] font-bold tracking-wider">
              {fallbackTitle}
            </span>
            <span className="px-2 py-0.5 bg-[#0a0a0a]/90 border border-[#10b981]/50 text-[#10b981] font-bold">
              STILL FRAME
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <video
      {...rest}
      src={resolveSafeAssetUrl(src, '')}
      poster={poster ? resolveSafeAssetUrl(poster, posterFallback) : posterFallback}
      className={className}
      onError={(e) => {
        setFailed(true);
        if (onError) onError(e);
      }}
    />
  );
};
