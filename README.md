# The Elite Standard — Attractiveness Tier Organizer

> *"This system is designed to separate the truly captivating from the merely pleasant."*

A local drag-and-drop tier ranking application for sorting character images into the Elite Standard tier system.

---

## Tier System

| Tier | Label | Definition |
|------|-------|------------|
| **S** | Perfect 10 | The absolute pinnacle. Flawless beauty, peak fitness, and world-class sex appeal. Zero visible flaws. |
| **A** | Bombshell | High-impact and incredibly sexy. Intimidatingly attractive; they stop people in their tracks. |
| **B** | Super Hot | High-intensity attraction. Clearly sexy and very beautiful, but lacks the "explosive" impact of A-tier. |
| **C** | Cute | Approachable and pretty/handsome. Charming and pleasant, but lacks the heat or sexiness of higher tiers. |
| **D** | Borderline | The bare minimum. 1–2 attractive traits, but generally doesn't stand out. |
| **F** | Forgettable | Does not meet the criteria. Leaves zero impression. |

---

## Prerequisites

- **Node.js** v18+ (v20 recommended)
- **npm** v9+

---

## Installation

```bash
# 1. Clone / download this project
cd tier-organizer

# 2. Install all dependencies (root + server + client)
npm run install:all
```

---

## Running the App

```bash
npm run dev
```

This starts two processes simultaneously:
- **Server** → `http://localhost:3001` (Express, scans images)
- **Client** → `http://localhost:5173` (Vite + React, the UI)

Open your browser to **http://localhost:5173**

---

## Image Naming Convention

Images are expected to follow this naming pattern for best results:

```
CharacterName-SeriesName-Year.ext
```

For example:
- `Jill_Valentine-Resident_Evil-1996.jpg` → Character: **Jill Valentine**
- `Lara_Croft-Tomb_Raider-2013.png` → Character: **Lara Croft**
- `Tifa_Lockhart-Final_Fantasy_VII-1997.webp` → Character: **Tifa Lockhart**

The **character name** is derived from the part before the first dash, with underscores replaced by spaces.

---

## How to Use

1. **Enter your image directory path** in the input field (e.g., `/Users/you/Pictures/characters`)
2. Click **SCAN** to load all images into the unranked pool
3. **Drag images** from the pool onto a tier row (S, A, B, C, D, or F)
4. **Double-click** a ranked image to return it to the pool
5. You can also **drag between tier rows** to re-rank images
6. Once all images are ranked, click **EXPORT CSV**

---

## CSV Export Format

```csv
"Tier","Character Name","Image Name"
"S","Lara Croft","Lara_Croft-Tomb_Raider-2013"
"A","Jill Valentine","Jill_Valentine-Resident_Evil-1996"
...
```

---

## Project Structure

```
tier-organizer/
├── package.json          ← Root scripts (concurrently)
├── README.md
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       └── index.ts      ← Express server (image scanning + serving)
└── client/
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx        ← Main application + state management
        ├── types.ts       ← Types, tier config, CSV utilities
        ├── index.css      ← Global styles + Tailwind
        └── components/
            ├── TierRow.tsx         ← Individual tier row with drop zone
            ├── ImageCard.tsx       ← Draggable image thumbnail
            ├── ImagePool.tsx       ← Unsorted images container
            └── DirectoryInput.tsx  ← Directory path input
```

---

## Supported Image Formats

`.jpg` · `.jpeg` · `.png` · `.gif` · `.webp` · `.avif` · `.bmp`

---

## Tip: Pre-configure Directory

Set the `IMAGES_DIR` environment variable to skip manual entry:

```bash
IMAGES_DIR=/path/to/images npm run dev
```
