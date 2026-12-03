# Blueprint banner kit — Claude handoff

This archive contains the complete source for a client-only React/Vite banner studio.
It produces one LinkedIn banner and four project covers in a shared blueprint system.

## Deliverables

- LinkedIn banner: 1584 × 396 px (PNG export supports 2×: 3168 × 792)
- Project covers: 936 × 488 px
- Projects: BoxExchanger, ShardX, Curvo.AI, Acquire.com
- Export: self-contained PNG or SVG; fonts and SVG logos are embedded as data URLs
- No backend

## Source of truth

- `src/App.tsx` — all compositions, controls, SVG geometry and export logic
- `src/index.css` — Google font imports and Tailwind v4 font tokens
- `public/assets/*.svg` — original Figma logos
- `src/main.tsx`, `index.html`, `vite.config.ts`, `package.json` — runnable Vite shell

## Visual system

- Main module: 44 px; fine grid: 11 px; half-step: 22 px
- Default LinkedIn color: Midnight `#172b42`
- Foreground: `#f1f0e8`; construction lines: `#405a70`
- Alternate colorways: Blueprint and Paper
- Typeface options: Geist Sans and Space Grotesk; Geist is the current default
- Avatar safe zone: 440 px / 10 modules
- Main text begins at x=484
- Text column ends at x=1232
- Right illustration column: x=1276…1540, exactly 6 modules
- Illustration center: x=1408

## Current LinkedIn copy

- Title: “One designer instead of three.”
- Description: “Product, website and pitch deck for AI & SaaS startups.”
- Header: “Design partner” / “AI + SaaS startups” / “No. 120921”
- Footer label: “Product design”

## Important constraints

1. Preserve the 440 px avatar-safe area.
2. Keep visible construction frames on the 44 px major grid (or 11 px fine grid where documented).
3. Do not reintroduce IBM Plex Mono or dotted-zero typography.
4. Keep project logos sourced from the included original SVG assets.
5. Preserve self-contained SVG export and 2× LinkedIn PNG export.
6. The rejected Pixel Glow / Voice Glow experiment is intentionally not included.

## Run

```bash
pnpm install
pnpm dev
```

The original Make environment starts the dev server automatically; outside Make, use the command above.

## Dither kit (libraries.dev style)

`/?kit=dither` opens `src/Dither.tsx`: the same banner and covers redrawn in the libraries.dev
look (dark ground, frosted cards) with the `voice-glow` dither (MIT, Jakub Antalik) as the
colourful accent. The glow is a canvas, so export with `node render-dither.cjs <outdir> 2`
while `pnpm dev` runs; the in-app SVG exporter does not apply to this kit.
