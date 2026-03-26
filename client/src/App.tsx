import { useState, useCallback } from 'react';
import type { TierKey, TierState } from './types';
import { TIER_CONFIGS, TIER_KEYS, initialTiers, downloadCSV, stripExtension } from './types';
import TierRow from './components/TierRow';
import ImagePool from './components/ImagePool';
import DirectoryInput from './components/DirectoryInput';
import CsvImport, { type ImportResult } from './components/CsvImport';
import ViewerPanel from './components/ViewerPanel';

export default function App() {
  const [directory, setDirectory] = useState('');
  const [allImages, setAllImages] = useState<string[]>([]);
  const [pool, setPool] = useState<string[]>([]);
  const [tiers, setTiers] = useState<TierState>(initialTiers());
  const [isLoaded, setIsLoaded] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // ── Derived stats ──────────────────────────────────────────────────────────
  const rankedCount = TIER_KEYS.reduce((sum, k) => sum + tiers[k].length, 0);
  const totalCount = allImages.length;
  const progress = totalCount > 0 ? Math.round((rankedCount / totalCount) * 100) : 0;
  const isComplete = totalCount > 0 && pool.length === 0;

  // ── Load images ────────────────────────────────────────────────────────────
  const handleLoad = useCallback((dir: string, images: string[]) => {
    setDirectory(dir);
    setAllImages(images);
    setPool([...images]);
    setTiers(initialTiers());
    setIsLoaded(true);
  }, []);

  // ── Drop onto a tier ───────────────────────────────────────────────────────
  const handleDropToTier = useCallback(
    (imageId: string, fromZone: TierKey | 'pool', toTier: TierKey) => {
      if (fromZone === toTier) return; // already in this tier — no-op

      setPool((prev) =>
        fromZone === 'pool' ? prev.filter((x) => x !== imageId) : prev
      );

      setTiers((prev) => {
        const next = { ...prev };

        // Remove from source tier if coming from one
        if (fromZone !== 'pool') {
          next[fromZone] = next[fromZone].filter((x) => x !== imageId);
        }

        // Add to target tier (avoid duplicates)
        if (!next[toTier].includes(imageId)) {
          next[toTier] = [...next[toTier], imageId];
        }

        return next;
      });
    },
    []
  );

  // ── Return image to pool ───────────────────────────────────────────────────
  const handleReturnToPool = useCallback((imageId: string, fromTier: TierKey) => {
    setTiers((prev) => ({
      ...prev,
      [fromTier]: prev[fromTier].filter((x) => x !== imageId),
    }));
    setPool((prev) => {
      if (prev.includes(imageId)) return prev;
      // Restore at original position if possible
      const origIndex = allImages.indexOf(imageId);
      const next = [...prev];
      if (origIndex >= 0) {
        next.splice(origIndex, 0, imageId);
      } else {
        next.push(imageId);
      }
      return next;
    });
  }, [allImages]);

  // ── Drop back to pool ──────────────────────────────────────────────────────
  const handleDropToPool = useCallback((imageId: string, fromZone: TierKey | 'pool') => {
    if (fromZone === 'pool') return;
    handleReturnToPool(imageId, fromZone as TierKey);
  }, [handleReturnToPool]);

  // ── Import from CSV ────────────────────────────────────────────────────────
  const handleImport = useCallback((result: ImportResult) => {
    const { tierMap } = result;

    // Build stem→filename lookup
    const stemToFile: Record<string, string> = {};
    for (const img of allImages) {
      stemToFile[stripExtension(img)] = img;
    }

    const newTiers = initialTiers();
    const rankedFilenames = new Set<string>();

    // Place images into their saved tiers where the file still exists
    for (const [stem, tier] of Object.entries(tierMap)) {
      const filename = stemToFile[stem];
      if (filename) {
        newTiers[tier].push(filename);
        rankedFilenames.add(filename);
      }
    }

    // Everything not in the CSV goes to pool (preserving original order)
    const newPool = allImages.filter((img) => !rankedFilenames.has(img));

    setTiers(newTiers);
    setPool(newPool);
    setSelectedImage(null);
  }, [allImages]);

  // ── Select image for viewer ────────────────────────────────────────────────
  const handleSelect = useCallback((filename: string) => {
    setSelectedImage(filename);
  }, []);

  // ── Reset ──────────────────────────────────────────────────────────────────
  const handleReset = () => {
    setPool([...allImages]);
    setTiers(initialTiers());
    setSelectedImage(null);
  };

  // ── Export ─────────────────────────────────────────────────────────────────
  const handleExport = () => {
    downloadCSV(tiers);
  };

  return (
    <div className="grain min-h-screen bg-obsidian flex flex-col">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="border-b border-white/10 bg-black/60 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl italic font-light tracking-wider text-white/90">
              The Elite Standard
            </h1>
            <p className="font-mono text-[10px] tracking-[0.3em] text-white/30 uppercase mt-0.5">
              Attractiveness Tier Organizer
            </p>
          </div>

          {isLoaded && (
            <div className="flex items-center gap-6">
              {/* Progress */}
              <div className="flex flex-col items-end gap-1">
                <span className="font-mono text-xs text-white/40">
                  {rankedCount} / {totalCount} ranked
                </span>
                <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="progress-bar-fill h-full bg-gradient-to-r from-white/40 to-white/80 rounded-full"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={handleReset}
                  className="px-4 py-1.5 font-label text-xs tracking-widest text-white/40 hover:text-white/70 border border-white/10 hover:border-white/25 rounded transition-all"
                >
                  RESET
                </button>
                <button
                  onClick={handleExport}
                  disabled={rankedCount === 0}
                  className={`
                    px-4 py-1.5 font-label text-xs tracking-widest rounded transition-all
                    ${isComplete
                      ? 'bg-[#FFD700] text-black border border-[#FFD700] hover:bg-[#FFE040]'
                      : 'border border-white/20 text-white/60 hover:text-white hover:border-white/40'
                    }
                    disabled:opacity-30 disabled:cursor-not-allowed
                  `}
                >
                  {isComplete ? '★ EXPORT CSV' : 'EXPORT CSV'}
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* ── Main content ───────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-6 py-6 flex gap-6">

        {/* ── Left column — board + pool ─────────────────────────────────── */}
        <div className="flex-1 min-w-0 flex flex-col gap-6">

          {/* Directory input */}
          <section className="bg-[#0f0f12] border border-white/10 rounded-lg p-5">
            <div className="flex gap-4 items-start">
              <div className="flex-1 min-w-0">
                <DirectoryInput onLoad={handleLoad} currentDirectory={directory} />
              </div>
              <div className="flex-shrink-0 pt-[22px]">
                <CsvImport
                  allImages={allImages}
                  onImport={handleImport}
                  disabled={!isLoaded}
                />
              </div>
            </div>
            {isLoaded && (
              <p className="font-mono text-[10px] text-white/25 mt-3 truncate">
                ↳ {directory} — {totalCount} images loaded
              </p>
            )}
          </section>

          {isLoaded && (
            <>
              {/* Tier board */}
              <section className="bg-[#0f0f12] border border-white/10 rounded-lg overflow-hidden">
                <div className="px-4 py-2 border-b border-white/10 flex items-center gap-2">
                  <span className="font-label text-sm tracking-widest text-white/40">TIER BOARD</span>
                  <span className="font-mono text-[10px] text-white/20">— drag images from the pool below</span>
                </div>

                {TIER_CONFIGS.map((config) => (
                  <TierRow
                    key={config.key}
                    config={config}
                    images={tiers[config.key]}
                    onDrop={handleDropToTier}
                    onReturnToPool={handleReturnToPool}
                    onSelect={handleSelect}
                  />
                ))}
              </section>

              {/* Scoring guide */}
              <details className="group bg-[#0f0f12] border border-white/10 rounded-lg overflow-hidden">
                <summary className="px-4 py-3 cursor-pointer flex items-center gap-2 text-white/30 hover:text-white/50 transition-colors select-none">
                  <span className="font-label text-sm tracking-widest">SCORING PROTOCOL</span>
                  <span className="font-mono text-[10px] ml-auto group-open:rotate-180 transition-transform">▾</span>
                </summary>
                <div className="px-5 pb-5 pt-1 grid grid-cols-2 gap-x-8 gap-y-3">
                  {[
                    { q: '1. The Flawless Filter', a: 'Zero flaws → S   |   Any flaw → A' },
                    { q: '2. The Intimidation Filter', a: 'Intimidating hot → A   |   Comfortable hot → B' },
                    { q: '3. The Heat Filter', a: 'Heat / Sexiness → B   |   Charm / Pretty → C' },
                    { q: '4. The Memory Filter', a: 'Remember a feature → D   |   Blank → F' },
                  ].map(({ q, a }) => (
                    <div key={q}>
                      <p className="font-mono text-[10px] text-white/50 uppercase tracking-wider mb-0.5">{q}</p>
                      <p className="font-body text-xs text-white/30">{a}</p>
                    </div>
                  ))}
                </div>
              </details>

              {/* Image pool */}
              <ImagePool images={pool} onDropToPool={handleDropToPool} onSelect={handleSelect} />

              {/* Completion banner */}
              {isComplete && (
                <div className="bg-[#FFD700]/10 border border-[#FFD700]/30 rounded-lg px-6 py-4 flex items-center justify-between">
                  <div>
                    <p className="font-label text-lg tracking-widest text-[#FFD700]">ALL {totalCount} IMAGES RANKED</p>
                    <p className="font-body text-xs text-white/40 mt-0.5">Export your results as a CSV file with tier, character name, and image name.</p>
                  </div>
                  <button
                    onClick={handleExport}
                    className="px-6 py-2.5 bg-[#FFD700] text-black font-label text-sm tracking-widest rounded hover:bg-[#FFE040] transition-colors"
                  >
                    EXPORT CSV
                  </button>
                </div>
              )}
            </>
          )}

          {/* Empty state */}
          {!isLoaded && (
            <div className="flex-1 flex flex-col items-center justify-center py-24 text-center">
              <p className="font-display text-4xl italic text-white/10 font-light mb-3">
                "Separate the truly captivating<br />from the merely pleasant."
              </p>
              <p className="font-mono text-xs text-white/20 tracking-widest uppercase">
                Enter a directory path above to begin ranking
              </p>
            </div>
          )}
        </div>

        {/* ── Right column — sticky viewer ───────────────────────────────── */}
        <div className="w-72 flex-shrink-0">
          <div className="sticky top-[73px] bg-[#0f0f12] border border-white/10 rounded-lg p-4">
            <ViewerPanel filename={selectedImage} tiers={tiers} />
          </div>
        </div>

      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 px-6 py-3">
        <p className="font-mono text-[10px] text-white/15 text-center tracking-widest uppercase">
          Drag images from the pool → drop onto a tier row &nbsp;·&nbsp; Double-click a ranked image to return it to the pool
        </p>
      </footer>
    </div>
  );
}
