import { useEffect, useState } from 'react';
import { deriveCharacterName, TIER_CONFIGS, type TierKey, type TierState } from '../types';

interface Props {
  filename: string | null;
  tiers: TierState;
}

export default function ViewerPanel({ filename, tiers }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [prevFilename, setPrevFilename] = useState<string | null>(null);

  // Animate in whenever a new image is selected
  useEffect(() => {
    if (filename !== prevFilename) {
      setLoaded(false);
      setPrevFilename(filename);
    }
  }, [filename, prevFilename]);

  const charName = filename ? deriveCharacterName(filename) : null;
  const imageUrl = filename ? `/api/image/${encodeURIComponent(filename)}` : null;

  // Find which tier this image is currently in
  const currentTierKey = filename
    ? (Object.entries(tiers).find(([, imgs]) => imgs.includes(filename))?.[0] as TierKey | undefined)
    : undefined;
  const currentTierConfig = currentTierKey
    ? TIER_CONFIGS.find((t) => t.key === currentTierKey)
    : undefined;

  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Panel label */}
      <div className="flex items-center gap-2">
        <span className="font-label text-sm tracking-widest text-white/30">VIEWER</span>
        {filename && (
          <span className="font-mono text-[9px] text-white/15 truncate max-w-[160px]">{filename}</span>
        )}
      </div>

      {/* Image display */}
      <div
        className="
          relative rounded-lg overflow-hidden border border-white/10 bg-black/40
          flex items-center justify-center
          aspect-square w-full
        "
      >
        {imageUrl ? (
          <>
            {/* Blur placeholder shown while loading */}
            {!loaded && (
              <div className="absolute inset-0 bg-white/5 animate-pulse" />
            )}
            <img
              key={filename}
              src={imageUrl}
              alt={charName ?? ''}
              onLoad={() => setLoaded(true)}
              className={`
                w-full h-full object-contain
                transition-opacity duration-300
                ${loaded ? 'opacity-100' : 'opacity-0'}
              `}
              draggable={false}
            />
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 p-6 text-center">
            <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center">
              <span className="text-white/20 text-xl">◎</span>
            </div>
            <p className="font-mono text-[10px] text-white/20 tracking-widest uppercase leading-relaxed">
              Click or drag<br />an image to<br />preview it here
            </p>
          </div>
        )}
      </div>

      {/* Character info */}
      {filename && (
        <div
          className={`
            rounded-lg border p-4 flex flex-col gap-3
            transition-all duration-300
            ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}
            ${currentTierConfig ? currentTierConfig.borderClass : 'border-white/10'}
            ${currentTierConfig ? currentTierConfig.bgClass : 'bg-black/20'}
          `}
        >
          {/* Name */}
          <div>
            <p className="font-mono text-[9px] text-white/30 uppercase tracking-widest mb-1">Character</p>
            <p className="font-display text-xl italic font-light text-white/90 leading-tight">
              {charName}
            </p>
          </div>

          {/* Current tier badge */}
          {currentTierConfig ? (
            <div className="flex items-center gap-2">
              <span
                className={`
                  font-label text-3xl leading-none
                  ${currentTierConfig.labelClass}
                `}
              >
                {currentTierConfig.key}
              </span>
              <div className="flex flex-col">
                <span className={`font-body text-xs font-medium ${currentTierConfig.colorClass}`}>
                  {currentTierConfig.label}
                </span>
                <span className="font-mono text-[9px] text-white/25 leading-tight mt-0.5">
                  Current rank
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="font-label text-xl text-white/20">—</span>
              <span className="font-mono text-[9px] text-white/25 uppercase tracking-wider">Unranked</span>
            </div>
          )}

          {/* Tier definition */}
          {currentTierConfig && (
            <p className="font-body text-[10px] text-white/30 leading-relaxed border-t border-white/5 pt-3">
              {currentTierConfig.definition}
            </p>
          )}
        </div>
      )}

      {/* Scoring quick-ref — only when no image selected */}
      {!filename && (
        <div className="rounded-lg border border-white/5 bg-black/20 p-4 flex flex-col gap-3">
          <p className="font-label text-xs tracking-widest text-white/20">SCORING GUIDE</p>
          {[
            { tier: 'S', q: 'Zero flaws?', yes: 'S', no: '↓' },
            { tier: 'A', q: 'Intimidatingly hot?', yes: 'A', no: '↓' },
            { tier: 'B', q: '"Heat" appeal?', yes: 'B', no: '↓' },
            { tier: 'C', q: 'Charming/pretty?', yes: 'C', no: '↓' },
            { tier: 'D', q: 'Memorable feature?', yes: 'D', no: 'F' },
          ].map(({ tier, q, yes, no }) => (
            <div key={tier} className="flex items-start gap-2">
              <span className={`font-label text-base leading-none w-4 flex-shrink-0 tier-${tier.toLowerCase()}-label`}>
                {tier}
              </span>
              <div className="flex-1">
                <p className="font-mono text-[9px] text-white/30">{q}</p>
                <p className="font-mono text-[9px] text-white/15">
                  Yes → <span className="text-white/30">{yes}</span>
                  &nbsp; No → <span className="text-white/30">{no}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
