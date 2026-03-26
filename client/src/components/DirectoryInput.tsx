import { useState } from 'react';

interface Props {
  onLoad: (directory: string, images: string[]) => void;
  currentDirectory: string;
}

export default function DirectoryInput({ onLoad, currentDirectory }: Props) {
  const [dirPath, setDirPath] = useState(currentDirectory);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScan = async () => {
    if (!dirPath.trim()) return;
    setIsLoading(true);
    setError(null);

    try {
      // Set directory on server
      const setRes = await fetch('/api/directory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ directory: dirPath.trim() }),
      });

      if (!setRes.ok) {
        const data = await setRes.json();
        throw new Error(data.error ?? 'Failed to set directory');
      }

      // Fetch image list
      const listRes = await fetch('/api/images');
      if (!listRes.ok) {
        const data = await listRes.json();
        throw new Error(data.error ?? 'Failed to fetch images');
      }

      const data = await listRes.json() as { images: string[]; directory: string };

      if (data.images.length === 0) {
        throw new Error('No images found in this directory (looking for jpg, jpeg, png, gif, webp, avif, bmp)');
      }

      onLoad(data.directory, data.images);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleScan();
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="font-mono text-xs text-white/40 uppercase tracking-widest">
        Image Directory Path
      </label>

      <div className="flex gap-2">
        <input
          type="text"
          value={dirPath}
          onChange={(e) => setDirPath(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="/Users/you/Pictures/characters"
          className="
            flex-1 bg-black/40 border border-white/15 rounded px-4 py-2.5
            font-mono text-sm text-white/80 placeholder-white/20
            focus:outline-none focus:border-white/30 focus:bg-black/60
            transition-colors
          "
        />
        <button
          onClick={handleScan}
          disabled={isLoading || !dirPath.trim()}
          className="
            px-6 py-2.5 rounded font-label text-sm tracking-widest
            bg-white/10 hover:bg-white/15 active:bg-white/20
            border border-white/20 hover:border-white/30
            text-white/80 hover:text-white
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-all duration-150
          "
        >
          {isLoading ? 'SCANNING…' : 'SCAN'}
        </button>
      </div>

      {error && (
        <p className="font-mono text-xs text-[#FF7043] mt-1">{error}</p>
      )}
    </div>
  );
}
