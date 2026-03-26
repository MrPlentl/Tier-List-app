import { useState } from 'react';
import type { DragPayload, TierKey } from '../types';
import ImageCard from './ImageCard';

interface Props {
  images: string[];
  onDropToPool: (imageId: string, fromZone: TierKey | 'pool') => void;
  onSelect: (filename: string) => void;
}

export default function ImagePool({ images, onDropToPool, onSelect }: Props) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    try {
      const raw = e.dataTransfer.getData('application/json');
      if (!raw) return;
      const payload = JSON.parse(raw) as DragPayload;
      if (payload.fromZone !== 'pool') {
        onDropToPool(payload.imageId, payload.fromZone);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div
      className={`
        rounded-lg border transition-colors duration-150
        ${isDragOver
          ? 'border-white/30 bg-white/5'
          : 'border-white/10 bg-[#0f0f12]'
        }
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Pool header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
        <div className="flex items-center gap-3">
          <span className="font-label text-xl text-white/60 tracking-widest">UNRANKED POOL</span>
          {images.length > 0 && (
            <span className="font-mono text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded">
              {images.length} remaining
            </span>
          )}
        </div>
        {isDragOver && (
          <span className="font-mono text-xs text-white/50 tracking-wider">↓ Return here</span>
        )}
      </div>

      {/* Images */}
      <div className="p-4 min-h-[140px]">
        {images.length === 0 ? (
          <div className="flex items-center justify-center h-24 text-white/20 font-mono text-xs tracking-widest uppercase">
            {isDragOver ? 'Drop to unrank' : 'All images have been ranked ✓'}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {images.map((img) => (
              <ImageCard key={img} filename={img} zone="pool" size="md" onSelect={onSelect} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
