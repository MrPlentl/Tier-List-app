import { useRef, useState } from 'react';
import { parseCSV, stripExtension, type TierKey } from '../types';

export interface ImportResult {
  tierMap: Record<string, TierKey>; // imageStem → TierKey
  filename: string;
  restoredCount: number;
  newCount: number;
  missingCount: number;
}

interface Props {
  allImages: string[];
  onImport: (result: ImportResult) => void;
  disabled?: boolean;
}

export default function CsvImport({ allImages, onImport, disabled }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus(null);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        const { tierMap, totalRows } = parseCSV(text);

        if (totalRows === 0) {
          setStatus({ type: 'error', message: 'No valid rows found in CSV.' });
          return;
        }

        // Build a stem→filename lookup from the current image list
        const stemToFile: Record<string, string> = {};
        for (const img of allImages) {
          stemToFile[stripExtension(img)] = img;
        }

        // Count restored (CSV entry matches a current image) vs missing (CSV entry no longer exists)
        let restoredCount = 0;
        let missingCount = 0;
        for (const stem of Object.keys(tierMap)) {
          if (stemToFile[stem]) restoredCount++;
          else missingCount++;
        }

        // New images = in directory but not in CSV
        const csvStems = new Set(Object.keys(tierMap));
        const newCount = allImages.filter((img) => !csvStems.has(stripExtension(img))).length;

        onImport({
          tierMap,
          filename: file.name,
          restoredCount,
          newCount,
          missingCount,
        });

        setStatus({
          type: 'success',
          message: `Restored ${restoredCount} ranking${restoredCount !== 1 ? 's' : ''}${newCount > 0 ? ` · ${newCount} new image${newCount !== 1 ? 's' : ''} added to pool` : ''}${missingCount > 0 ? ` · ${missingCount} missing image${missingCount !== 1 ? 's' : ''} skipped` : ''}`,
        });
      } catch {
        setStatus({ type: 'error', message: 'Failed to parse CSV. Make sure it was exported from this app.' });
      }

      // Reset input so the same file can be re-imported if needed
      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={handleFileChange}
      />

      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled}
        className="
          px-4 py-2.5 rounded font-label text-sm tracking-widest
          border border-white/15 hover:border-white/30
          text-white/50 hover:text-white/80
          bg-white/5 hover:bg-white/10
          disabled:opacity-30 disabled:cursor-not-allowed
          transition-all duration-150 flex items-center gap-2
        "
        title={disabled ? 'Scan a directory first' : 'Load a previous ranking CSV'}
      >
        <span className="text-base leading-none">↑</span>
        LOAD CSV
      </button>

      {status && (
        <p className={`font-mono text-[10px] leading-relaxed ${status.type === 'success' ? 'text-[#4FC3F7]/70' : 'text-[#FF7043]'}`}>
          {status.message}
        </p>
      )}
    </div>
  );
}
