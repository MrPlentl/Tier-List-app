import { useState } from 'react';
import type { DragPayload, TierKey } from '../types';
import { deriveCharacterName } from '../types';

interface Props {
  filename: string;
  zone: TierKey | 'pool';
  size?: 'sm' | 'md';
  onReturnToPool?: (imageId: string, fromTier: TierKey) => void;
  onSelect?: (filename: string) => void;
}

export default function ImageCard({ filename, zone, size = 'sm', onReturnToPool, onSelect }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const imageUrl = `/api/image/${encodeURIComponent(filename)}`;
  const charName = deriveCharacterName(filename);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    const payload: DragPayload = { imageId: filename, fromZone: zone };
    e.dataTransfer.setData('application/json', JSON.stringify(payload));
    e.dataTransfer.effectAllowed = 'move';
    setIsDragging(true);
    onSelect?.(filename);
  };

  const handleDragEnd = () => setIsDragging(false);

  const handleClick = () => {
    onSelect?.(filename);
  };

  const handleDoubleClick = () => {
    if (zone !== 'pool' && onReturnToPool) {
      onReturnToPool(filename, zone as TierKey);
    }
  };

  const dim = size === 'sm' ? 72 : 96;

  return (
    <div
      className={`image-card relative flex-shrink-0 rounded overflow-hidden border border-white/10 ${isDragging ? 'dragging' : ''}`}
      style={{ width: dim, height: dim }}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      title={charName}
    >
      <img
        src={imageUrl}
        alt={charName}
        className="w-full h-full object-cover pointer-events-none"
        draggable={false}
      />

      {/* Hover overlay with name */}
      <div
        className={`absolute inset-0 bg-black/80 flex items-end justify-center pb-1 transition-opacity duration-150 ${showTooltip ? 'opacity-100' : 'opacity-0'}`}
      >
        <span className="text-white font-mono text-[9px] leading-tight text-center px-1 truncate w-full text-center">
          {charName}
        </span>
      </div>

      {/* Double-click to return hint — shown on hover for tier items */}
      {zone !== 'pool' && showTooltip && (
        <div className="absolute top-0.5 right-0.5">
          <span className="text-[7px] text-white/50 font-mono">2× ↩</span>
        </div>
      )}
    </div>
  );
}
