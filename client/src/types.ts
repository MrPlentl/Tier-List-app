export type TierKey = 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
export const TIER_KEYS: TierKey[] = ['S', 'A', 'B', 'C', 'D', 'F'];

export interface TierConfig {
  key: TierKey;
  label: string;
  definition: string;
  colorClass: string;
  labelClass: string;
  borderClass: string;
  bgClass: string;
}

export const TIER_CONFIGS: TierConfig[] = [
  {
    key: 'S',
    label: 'Perfect 10',
    definition: 'The absolute pinnacle. Flawless beauty, peak fitness, and world-class sex appeal. Zero visible flaws.',
    colorClass: 'text-[#FFD700]',
    labelClass: 'tier-s-label',
    borderClass: 'tier-s-border',
    bgClass: 'tier-s-bg',
  },
  {
    key: 'A',
    label: 'Bombshell',
    definition: 'High-impact and incredibly sexy. Intimidatingly attractive; they stop people in their tracks.',
    colorClass: 'text-[#E5E4E2]',
    labelClass: 'tier-a-label',
    borderClass: 'tier-a-border',
    bgClass: 'tier-a-bg',
  },
  {
    key: 'B',
    label: 'Super Hot',
    definition: 'High-intensity attraction. Clearly sexy and very beautiful, but lacks the explosive impact of A-tier.',
    colorClass: 'text-[#CD7F32]',
    labelClass: 'tier-b-label',
    borderClass: 'tier-b-border',
    bgClass: 'tier-b-bg',
  },
  {
    key: 'C',
    label: 'Cute',
    definition: 'Approachable and pretty/handsome. Charming and pleasant to look at, but lacks the heat or sexiness of higher tiers.',
    colorClass: 'text-[#4FC3F7]',
    labelClass: 'tier-c-label',
    borderClass: 'tier-c-border',
    bgClass: 'tier-c-bg',
  },
  {
    key: 'D',
    label: 'Borderline',
    definition: 'The bare minimum requirement. They have 1–2 attractive traits, but generally do not stand out in a crowd.',
    colorClass: 'text-[#FF7043]',
    labelClass: 'tier-d-label',
    borderClass: 'tier-d-border',
    bgClass: 'tier-d-bg',
  },
  {
    key: 'F',
    label: 'Forgettable',
    definition: 'Does not meet the criteria for attractiveness. Leaves zero impression and is excluded from the ranking.',
    colorClass: 'text-[#546E7A]',
    labelClass: 'tier-f-label',
    borderClass: 'tier-f-border',
    bgClass: 'tier-f-bg',
  },
];

export interface DragPayload {
  imageId: string;
  fromZone: TierKey | 'pool';
}

export type TierState = Record<TierKey, string[]>;

export interface AppState {
  directory: string;
  allImages: string[];
  pool: string[];
  tiers: TierState;
  isLoading: boolean;
  error: string | null;
}

export const initialTiers = (): TierState =>
  ({ S: [], A: [], B: [], C: [], D: [], F: [] });

// ── Utilities ────────────────────────────────────────────────────────────────

/** Derives character name from filename.
 *  e.g. "Jill_Valentine-Resident_Evil-1996.jpg" → "Jill Valentine"
 */
export function deriveCharacterName(filename: string): string {
  const noExt = filename.replace(/\.[^.]+$/, '');          // strip extension
  const beforeDash = noExt.split('-')[0];                  // take first segment
  return beforeDash.replace(/_/g, ' ').trim();             // underscores → spaces
}

/** Strip extension from filename */
export function stripExtension(filename: string): string {
  return filename.replace(/\.[^.]+$/, '');
}

/** Build CSV content from tier state */
export function buildCSV(tiers: TierState): string {
  const rows: string[] = ['"Tier","Character Name","Image Name"'];
  for (const key of TIER_KEYS) {
    for (const img of tiers[key]) {
      const tier = key;
      const charName = deriveCharacterName(img);
      const imageName = stripExtension(img);
      rows.push(`"${tier}","${charName}","${imageName}"`);
    }
  }
  return rows.join('\n');
}

export interface ParsedCSVResult {
  tierMap: Record<string, TierKey>; // imageStem → TierKey
  totalRows: number;
  skippedRows: number;
}

/** Parse an exported CSV back into a tier map keyed by image stem (no extension).
 *  Handles both quoted and unquoted fields, ignores blank lines and the header row.
 */
export function parseCSV(text: string): ParsedCSVResult {
  const validTiers = new Set<string>(TIER_KEYS);
  const tierMap: Record<string, TierKey> = {};
  let totalRows = 0;
  let skippedRows = 0;

  const lines = text.split(/\r?\n/).filter((l) => l.trim());

  for (const line of lines) {
    // Parse CSV fields — strip surrounding quotes
    const fields = line.split(',').map((f) => f.trim().replace(/^"|"$/g, ''));
    if (fields.length < 3) continue;

    const [tier, , imageName] = fields;

    // Skip header row
    if (tier.toUpperCase() === 'TIER') continue;

    totalRows++;

    if (!validTiers.has(tier.toUpperCase())) {
      skippedRows++;
      continue;
    }

    if (!imageName.trim()) {
      skippedRows++;
      continue;
    }

    tierMap[imageName.trim()] = tier.toUpperCase() as TierKey;
  }

  return { tierMap, totalRows, skippedRows };
}

/** Trigger CSV download in the browser */
export function downloadCSV(tiers: TierState, filename = 'elite-standard-rankings.csv'): void {
  const csv = buildCSV(tiers);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
