import { VoiceBeam } from 'voice-glow';
import type { ReactNode } from 'react';

/*
 * Dither kit: LinkedIn banner + project covers in the libraries.dev visual language
 * (dark #121212 ground, frosted #1d1d1d cards with a 1px ring, grey secondary text)
 * with the voice-glow "dither" look as the colourful accent.
 * The glow is drawn on a <canvas>, so these are exported as PNG screenshots
 * (see render-dither.cjs), not through the SVG exporter in App.tsx.
 */

const ink = {
  ground: '#121212',
  card: 'rgba(29, 29, 29, 0.7)',
  ring: 'inset 0 0 0 1px rgba(44, 47, 54, 0.52), inset 0 0 50px 0 rgba(255, 255, 255, 0.02)',
  text: '#eeeeef',
  muted: '#8b8b8f',
  faint: '#5a5a5f',
};
const font = "'Geist', 'Inter', system-ui, sans-serif";

// A frozen frame: fixed level, no drift, no flow, so every render is identical.
const still = { level: 0.78, staticColors: true, flow: 0, idle: 0, theme: 'dark' as const, look: 'dither' as const };

function Glow({ children, radius, scale = 1, type = 'default' as 'default' | 'pill' | 'mobile', level = still.level }: {
  children: ReactNode; radius: number; scale?: number; type?: 'default' | 'pill' | 'mobile'; level?: number;
}) {
  return <VoiceBeam {...still} level={level} type={type} scale={scale} borderRadius={radius}>{children}</VoiceBeam>;
}

/* ---------- LinkedIn banner, 1584 × 396 ---------- */

export function LinkedInDither({ variant }: { variant: 'composer' | 'edge' }) {
  return (
    <div data-shot={`linkedin-${variant}`} style={{ width: 1584, height: 396, background: ink.ground, position: 'relative', overflow: 'hidden', fontFamily: font, color: ink.text }}>
      {variant === 'edge' ? <EdgeBanner /> : <ComposerBanner />}
    </div>
  );
}

function Copy({ width }: { width: number }) {
  return (
    <div style={{ position: 'absolute', left: 484, top: 0, bottom: 0, width, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ fontSize: 15, color: ink.muted, marginBottom: 18, letterSpacing: '-0.01em' }}>Design partner for AI &amp; SaaS startups</div>
      <div style={{ fontSize: 54, lineHeight: 1.04, fontWeight: 500, letterSpacing: '-0.035em' }}>One designer<br />instead of three.</div>
      <div style={{ fontSize: 18, color: ink.muted, marginTop: 20, letterSpacing: '-0.01em' }}>Product, website and pitch deck.</div>
    </div>
  );
}

function ComposerBanner() {
  return <>
    <Copy width={560} />
    <div style={{ position: 'absolute', left: 1100, top: 108, width: 396 }}>
      <Glow radius={20} scale={1.1} level={0.5}>
        <div style={{ borderRadius: 20, background: ink.card, boxShadow: ink.ring, padding: '18px 18px 16px' }}>
          <div style={{ fontSize: 13, color: ink.muted }}>Brief</div>
          <div style={{ fontSize: 16, marginTop: 8, lineHeight: 1.4 }}>Design our product, website<br />and investor deck.</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 44 }}>
            <span style={{ width: 34, height: 34, borderRadius: 17, background: '#262626', display: 'grid', placeItems: 'center', color: ink.text, fontSize: 18 }}>+</span>
            <span style={{ height: 34, padding: '0 16px', borderRadius: 17, background: '#262626', display: 'flex', alignItems: 'center', fontSize: 13, color: ink.muted }}>Start</span>
          </div>
        </div>
      </Glow>
    </div>
  </>;
}

function EdgeBanner() {
  return <>
    <Copy width={640} />
    {/* The whole banner is the host: the dither rises from its bottom edge, right of the avatar zone. */}
    <div style={{ position: 'absolute', left: 1100, right: 44, top: 44, bottom: 44 }}>
      <Glow radius={28} scale={1.35} type="mobile" level={0.62}>
        <div style={{ width: '100%', height: 308, borderRadius: 28, background: '#171717', boxShadow: ink.ring }} />
      </Glow>
    </div>
  </>;
}

/* ---------- Project covers, 936 × 488 ---------- */

const covers = [
  { name: 'BoxExchanger', file: 'b6313.svg', w: 300, h: 98.5, what: 'Exchange admin' },
  { name: 'ShardX', file: 'e023d.svg', w: 290, h: 58, what: 'Proxy dashboard' },
  // The Curvo file is a 936×488 white frame; its mark sits at 217,205 503×80 and is cropped out by viewBox.
  { name: 'Curvo.AI', file: 'a506b.svg', w: 330, h: 52.5, crop: '217 205 503 80', what: 'AI sales assistant' },
  { name: 'Acquire.com', file: '9851c.svg', w: 330, h: 54.5, what: 'Marketplace' },
];

function Logo({ c }: { c: typeof covers[number] }) {
  // Logos are dark (#1E1E1E) on transparent; the Curvo file is a full white frame. Recolour to light ink.
  const style = { width: c.w, height: c.h, display: 'block' } as const;
  return c.crop
    ? <svg viewBox={c.crop} width={c.w} height={c.h} style={{ display: 'block', filter: 'invert(1) brightness(0.93)', mixBlendMode: 'screen' }} role="img" aria-label={c.name}><image href={`/assets/${c.file}`} width="936" height="488" /></svg>
    : <img src={`/assets/${c.file}`} style={{ ...style, filter: 'invert(1) brightness(0.93)' }} alt={c.name} />;
}

export function CoverDither({ index }: { index: number }) {
  const c = covers[index];
  return (
    <div data-shot={`cover-0${index + 1}`} style={{ width: 936, height: 488, background: ink.ground, position: 'relative', overflow: 'hidden', fontFamily: font, color: ink.text }}>
      <div style={{ position: 'absolute', left: 44, top: 36, fontSize: 14, color: ink.muted }}>{c.name}</div>
      <div style={{ position: 'absolute', right: 44, top: 36, fontSize: 14, color: ink.faint }}>{c.what}</div>
      <div style={{ position: 'absolute', left: 168, right: 168, top: 104, height: 280 }}>
        <Glow radius={24} scale={1.5} level={0.6}>
          <div style={{ height: 280, borderRadius: 24, background: ink.card, boxShadow: ink.ring, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
            <div style={{ marginTop: -36 }}><Logo c={c} /></div>
          </div>
        </Glow>
      </div>
      <div style={{ position: 'absolute', left: 44, bottom: 34, fontSize: 14, color: ink.faint }}>Product design</div>
      <div style={{ position: 'absolute', right: 44, bottom: 34, fontSize: 14, color: ink.faint }}>0{index + 1}</div>
    </div>
  );
}

export default function DitherKit() {
  return (
    <div style={{ background: '#0b0b0b', minHeight: '100vh', padding: 40, display: 'flex', flexDirection: 'column', gap: 40, alignItems: 'flex-start' }}>
      <LinkedInDither variant="composer" />
      <LinkedInDither variant="edge" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 936px)', gap: 40 }}>
        {covers.map((_, i) => <CoverDither key={i} index={i} />)}
      </div>
    </div>
  );
}
