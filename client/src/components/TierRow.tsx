import { useState } from 'react';
import type { TierConfig, TierKey, DragPayload } from '../types';
import ImageCard from './ImageCard';

interface Props {
  config: TierConfig;
  images: string[];
  onDrop: (imageId: string, fromZone: TierKey | 'pool', toTier: TierKey) => void;
  onReturnToPool: (imageId: string, fromTier: TierKey) => void;
  onSelect: (filename: string) => void;
}

export default function TierRow({ config, images, onDrop, onReturnToPool, onSelect }: Props) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    // Only clear if leaving the container entirely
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
      onDrop(payload.imageId, payload.fromZone, config.key);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className={`
        flex items-stretch border-b ${config.borderClass} last:border-b-0
        ${isDragOver ? config.bgClass : ''}
        transition-colors duration-100
      `}
    >
      {/* Tier Label */}
      <div
        className={`
          flex-shrink-0 flex flex-col items-center justify-center
          w-20 min-h-[88px] border-r ${config.borderClass}
          bg-black/30
        `}
      >
        <span className={`font-label text-5xl leading-none ${config.labelClass}`}>
          {config.key}
        </span>
        <span className={`font-body text-[9px] uppercase tracking-widest mt-1 ${config.colorClass} opacity-70`}>
          {config.label}
        </span>
      </div>

      {/* Drop zone — image thumbnails */}
      <div
        className={`
          tier-drop-zone flex-1 min-h-[88px] px-3 py-2
          flex flex-wrap gap-2 content-start
          relative
        `}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {images.length === 0 && (
          <div className={`
            absolute inset-0 flex items-center justify-center
            font-mono text-xs tracking-widest uppercase
            transition-opacity duration-150
            ${isDragOver ? 'opacity-60' : 'opacity-15'}
            ${config.colorClass}
          `}>
            {isDragOver ? `→ Drop into ${config.key}` : 'Empty'}
          </div>
        )}

        {images.map((img) => (
          <ImageCard
            key={img}
            filename={img}
            zone={config.key}
            size="sm"
            onReturnToPool={onReturnToPool}
            onSelect={onSelect}
          />
        ))}
      </div>

      {/* Count badge */}
      <div className="flex-shrink-0 flex items-center pr-4 pl-2">
        {images.length > 0 && (
          <span className={`font-mono text-xs ${config.colorClass} opacity-60`}>
            {images.length}
          </span>
        )}
      </div>
    </div>
  );
}
