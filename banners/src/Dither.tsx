import { VoiceBeam } from 'voice-glow';
import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { DitherCanvas, spectrum, imageMask, blurSampler, type Field } from './ditherField';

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
  // Banner secondary text: brighter than the site's grey so it survives LinkedIn's downscale and compression.
  soft: '#b9b9bd',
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

export function LinkedInDither({ variant }: { variant: 'composer' | 'edge' | 'layers' | 'labeled' | 'stats' | 'clean' }) {
  return (
    <div data-shot={`linkedin-${variant}`} style={{ width: 1584, height: 396, background: ink.ground, position: 'relative', overflow: 'hidden', fontFamily: font, color: ink.text }}>
      {variant === 'edge' ? <EdgeBanner /> : variant === 'layers' ? <LayersBanner /> : variant === 'labeled' ? <LabeledBanner labels /> : variant === 'stats' ? <LabeledBanner stats labels /> : variant === 'clean' ? <LabeledBanner /> : <ComposerBanner />}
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

/* ---------- Layers banner: the blueprint's isometric design stack, drawn in dither ---------- */

const STACK = { w: 440, h: 356, S: 194, gap: 42 };

// Three plates in the blueprint's projection (matrix 1 .5 -1 .5): x = u − v, y = (u + v) / 2.
// The top plate carries a small UI wireframe; edges glow, faces stay dark and opaque.
function stackField(): Field {
  const { w, h, S, gap } = STACK;
  const cx = w / 2, top = (h - (S + 2 * gap)) / 2;
  const k = S / 110; // blueprint plate was 110 units
  const inRect = (u: number, v: number, x0: number, y0: number, x1: number, y1: number) => u >= x0 * k && u <= x1 * k && v >= y0 * k && v <= y1 * k;
  const line = (d: number, at: number, width = 1.6) => Math.max(0, 1 - Math.abs(d - at) / width);
  return {
    light(x, y) {
      for (let i = 0; i < 3; i++) {
        const oy = top + i * gap, dx = x - cx, dy = 2 * (y - oy);
        const u = (dx + dy) / 2, v = (dy - dx) / 2;
        if (u < 0 || u > S || v < 0 || v > S) continue;
        const d = Math.min(u, S - u, v, S - v);
        const edge = Math.min(1, Math.exp(-d / 3.6) * 1.3);
        if (i > 0) return Math.max(edge * (1 - i * 0.15), 0.006);
        // top plate: an app window — chrome with three dots, sidebar nav, title + button, two cards, a wide panel.
        // u runs along the window's x, v along its y (plate units 0–110).
        let ui = 0.006;
        const R = (x0: number, y0: number, x1: number, y1: number, fill: number, rim = 0) => {
          if (!inRect(u, v, x0, y0, x1, y1)) return;
          const e = Math.min(u - x0 * k, x1 * k - u, v - y0 * k, y1 * k - v);
          ui = Math.max(ui, e < 2.8 ? Math.max(fill, rim) : fill);
        };
        R(8, 8, 102, 18, 0.006, 0.55);                            // title bar
        for (const dx of [14, 19.5, 25]) if (Math.hypot(u - dx * k, v - 13 * k) < 2.1 * k) ui = 1;   // window dots
        R(8, 18, 30, 102, 0.006, 0.5);                            // sidebar
        for (const ny of [28, 36, 44, 52]) R(13, ny, 25, ny + 2.4, ny === 28 ? 1 : 0.6);            // nav items
        R(37, 26, 70, 30, 0.95);                                  // page title
        R(84, 25, 98, 31, 0.85);                                  // primary button
        R(37, 38, 65, 62, 0.006, 0.75); R(37, 44, 52, 46.5, 0.6);   // card 1 + its label
        R(70, 38, 98, 62, 0.006, 0.75); R(70, 44, 85, 46.5, 0.6);   // card 2 + its label
        R(37, 68, 98, 98, 0.006, 0.6);                            // wide panel
        for (const ry of [76, 83, 90]) R(42, ry, ry === 76 ? 80 : 92, ry + 2, 0.45);                 // its rows
        // the window frame itself
        const wf = Math.min(u - 8 * k, 102 * k - u, v - 8 * k, 102 * k - v);
        if (wf > -1.2 && wf < 1.4 && u > 6 * k && v > 6 * k) ui = Math.max(ui, 0.6);
        return Math.max(edge, ui);
      }
      return 0;
    },
    color: (x, y) => spectrum(x / w * 0.85 + y / h * 0.3 + 0.05),
  };
}

function LayersBanner() {
  return <>
    <Copy width={600} />
    <DitherCanvas width={STACK.w} height={STACK.h} build={stackField} cell={3.6} halo={0.8} style={{ left: 1110, top: 20 }} />
  </>;
}


/* ---------- Layers banner v2: the three plates are labelled, so the graphic proves the offer ---------- */

const mono = "'Geist Mono', ui-monospace, monospace";
const STACK_LEFT = 1130, STACK_TOP = 20;
// Left corner of each plate in banner coordinates (see stackField: corner = cx − S, top + S/2 + i·gap).
const plateCorner = (i: number) => {
  const top = (STACK.h - (STACK.S + 2 * STACK.gap)) / 2;
  return { x: STACK_LEFT + STACK.w / 2 - STACK.S, y: STACK_TOP + top + STACK.S / 2 + i * STACK.gap };
};

function Status({ text }: { text?: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, color: ink.soft, letterSpacing: '-0.01em' }}>
      <span style={{ width: 10, height: 10, background: 'rgb(60, 220, 130)', boxShadow: '0 0 12px rgba(60, 220, 130, 0.7)' }} />
      {text ?? 'Available for new projects'}
    </div>
  );
}

const STATS = [['7+', 'years'], ['#1', 'on Product Hunt'], ['US · UK · EU', 'teams']];

function LabeledBanner({ stats = false, labels = false, left = 484, noStack = false, eyebrow, title, titleSize = 72, status, apple = false }: { apple?: boolean; status?: ReactNode; stats?: boolean; labels?: boolean; left?: number; noStack?: boolean; eyebrow?: ReactNode; title?: ReactNode; titleSize?: number }) {
  if (apple) return (
    // Apple-style hierarchy: small bold white eyebrow, heavy tight display headline, large regular grey support line.
    <div style={{ position: 'absolute', left, top: 0, bottom: 0, width: 660, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: "'Inter', system-ui, sans-serif", fontOpticalSizing: 'auto' }}>
      <div style={{ fontSize: 26, fontWeight: 600, color: '#f5f5f7', letterSpacing: '-0.012em', marginBottom: 10 }}>{eyebrow}</div>
      <div style={{ fontSize: titleSize, lineHeight: 1.04, fontWeight: 650, color: '#f5f5f7', letterSpacing: '-0.022em', whiteSpace: 'nowrap' }}>{title}</div>
      <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, fontWeight: 400, color: '#a1a1a6', letterSpacing: '-0.01em' }}>
        <span style={{ width: 10, height: 10, borderRadius: 5, background: 'rgb(60, 220, 130)', boxShadow: '0 0 12px rgba(60, 220, 130, 0.7)' }} />
        {status ?? 'Available for new projects'}
      </div>
    </div>
  );
  return <>
    <div style={{ position: 'absolute', left, top: 0, bottom: 0, width: 620, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ fontSize: 24, color: ink.soft, marginBottom: 16, letterSpacing: '-0.01em' }}>{eyebrow ?? <>Design partner for AI &amp; SaaS startups</>}</div>
      <div style={{ fontSize: titleSize, lineHeight: 1.02, fontWeight: 500, letterSpacing: '-0.035em', whiteSpace: 'nowrap' }}>{title ?? <>One designer<br />instead of three.</>}</div>
      <div style={{ marginTop: stats ? 22 : 26, marginLeft: 4 }}><Status text={status} /></div>
      {stats && <div style={{ display: 'flex', gap: 28, marginTop: 18, alignItems: 'baseline' }}>
        {STATS.map(([n, l]) => <span key={n} style={{ fontSize: 19, color: ink.soft }}><span style={{ color: ink.text, fontWeight: 500 }}>{n}</span> {l}</span>)}
      </div>}
    </div>
    {!noStack && <DitherCanvas width={STACK.w} height={STACK.h} build={stackField} cell={3.5} halo={0.4} style={{ left: STACK_LEFT, top: STACK_TOP }} stack />}
    {labels && ['Product', 'Website', 'Pitch deck'].map((label, i) => {
      const c = plateCorner(i);
      return <div key={label} style={{ position: 'absolute', right: 1584 - c.x + 4, top: c.y - 11, height: 22, display: 'flex', alignItems: 'center', gap: 10, fontFamily: mono, fontSize: 16, color: ink.soft, letterSpacing: '0.02em', textTransform: 'uppercase' }}>
        {label}<span style={{ width: 22, height: 1, background: ink.soft, opacity: 0.6 }} />
      </div>;
    })}
  </>;
}


/* ---------- Halo banner: dithered rings behind the LinkedIn avatar ---------- */

// Avatar position on the desktop profile, measured from a live profile screenshot (banner coordinates).
const AVATAR = { x: 208, y: 366, r: 160 };
const RINGS = [188, 232, 276];

// Thin rims like border-beam: each ring carries one short beam (bright, pastel, white-hot head,
// fading tail); the rest of the ring is only a scatter of faint pixels. Seeded per ring.
const HALO_SEED = 11;
function haloField(): Field {
  const r = rng(HALO_SEED);
  const beams = RINGS.map((_, i) => ({ head: -Math.PI * (0.12 + i * 0.13 + r() * 0.12), len: 0.6 + r() * 0.45, dir: -1, hue: r() }));
  const TAU = Math.PI * 2;
  return {
    light(x, y) {
      const dx = x - AVATAR.x, dy = y - AVATAR.y, rad = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
      let v = 0;
      RINGS.forEach((R, i) => {
        const rim = Math.exp(-(((rad - R) / 3.2) ** 2));
        if (rim < 0.05) return;
        const b = beams[i];
        const d = (((b.dir * (b.head - th)) % TAU) + TAU) % TAU;
        const beam = d < b.len ? Math.pow(1 - d / b.len, 1.8) + (d < 0.05 ? 0.4 : 0) : 0;
        v = Math.max(v, rim * Math.max(0.09 * (1 - i * 0.2), Math.min(1, beam)));
      });
      return v;
    },
    color(x, y) {
      const th = Math.atan2(y - AVATAR.y, x - AVATAR.x), rad = Math.hypot(x - AVATAR.x, y - AVATAR.y);
      const i = RINGS.reduce((best, R, k) => Math.abs(rad - R) < Math.abs(rad - RINGS[best]) ? k : best, 0);
      const b = beams[i], d = (((b.dir * (b.head - th)) % TAU) + TAU) % TAU;
      return spectrum(b.hue + d / b.len * 0.5);
    },
  };
}

export function LinkedInHalo({ stack, preview }: { stack: boolean; preview?: boolean }) {
  return (
    <div data-shot={`linkedin-halo${stack ? '-stack' : ''}${preview ? '-preview' : ''}`} style={{ width: 1584, height: 396, background: ink.ground, position: 'relative', overflow: 'hidden', fontFamily: font, color: ink.text }}>
      <DitherCanvas width={560} height={396} build={haloField} cell={3} halo={0.7} style={{ left: 0, top: 0 }} />
      <LabeledBanner left={stack ? 540 : 560} />
      {!stack && <style>{`[data-shot="linkedin-halo${preview ? '-preview' : ''}"] canvas[data-stack] { display: none }`}</style>}
      {preview && <div style={{ position: 'absolute', left: AVATAR.x - AVATAR.r, top: AVATAR.y - AVATAR.r, width: AVATAR.r * 2, height: AVATAR.r * 2, borderRadius: '50%', background: '#c9c9c9', border: '8px solid #fff', boxSizing: 'border-box' }} />}
    </div>
  );
}


/* ---------- Halo + vector layers: plain UI plates, dither only as beams along their edges ---------- */

const PLATE_SEED = 5;
const plateTop = () => (STACK.h - (STACK.S + 2 * STACK.gap)) / 2;

// Beams ride each plate's perimeter like border-beam. Lower plates only show their front edges
// (u = S and v = S), so their beams are placed there. Points under a higher plate are occluded.
function plateBeamField(): Field {
  const { w, S, gap } = STACK, cx = w / 2, top = plateTop(), P = 4 * S;
  const r = rng(PLATE_SEED);
  const beams = [0, 1, 2].map(i => i === 0
    ? [{ head: r() * P, len: P * (0.22 + r() * 0.12) }, { head: r() * P, len: P * (0.08 + r() * 0.06) }]
    : [{ head: S * (1.3 + r() * 1.4), len: S * (0.5 + r() * 0.4) }]);
  const hues = [r(), r(), r()];
  const local = (x: number, y: number, i: number) => {
    const dx = x - cx, dy = 2 * (y - top - i * gap);
    return { u: (dx + dy) / 2, v: (dy - dx) / 2 };
  };
  const inside = (u: number, v: number) => u >= 0 && u <= S && v >= 0 && v <= S;
  const perim = (u: number, v: number) => {
    const cu = Math.max(0, Math.min(S, u)), cv = Math.max(0, Math.min(S, v));
    const d = [cv, S - cu, S - cv, cu];          // distances to edges v=0, u=S, v=S, u=0
    const e = d.indexOf(Math.min(...d));
    const t = e === 0 ? cu : e === 1 ? S + cv : e === 2 ? 3 * S - cu : 4 * S - cv;
    const out = Math.hypot(u - cu, v - cv);
    const dist = inside(u, v) ? Math.min(...d) : out;
    return { t, dist };
  };
  const along = (t: number, b: { head: number; len: number }) => {
    const d = ((b.head - t) % P + P) % P;
    return d < b.len ? Math.pow(1 - d / b.len, 1.7) + (d < 3 ? 0.4 : 0) : 0;
  };
  let lastT = 0, lastI = 0;
  return {
    light(x, y) {
      for (let i = 0; i < 3; i++) {
        const { u, v } = local(x, y, i);
        const { t, dist } = perim(u, v);
        if (dist > 7) { if (inside(u, v)) return 0; continue; }   // inside a plate, far from its edge: covered
        const rim = Math.exp(-((dist / 2.4) ** 2));
        const lit = Math.max(...beams[i].map(b => along(t, b)));
        lastT = t; lastI = i;
        return rim * Math.max(0.07, Math.min(1, lit));
      }
      return 0;
    },
    color(x, y) {
      // recompute for this cell (light() ran just before for the same cell)
      void x; void y;
      const b = beams[lastI][0], d = ((b.head - lastT) % P + P) % P;
      return spectrum(hues[lastI] + d / P * 1.4);
    },
  };
}

function Plates() {
  const { w, S, gap } = STACK, cx = w / 2, top = plateTop();
  const bar = (x: number, y: number, ww: number, h: number, o = 0.1, r = 3) => <rect key={`${x}-${y}`} x={x} y={y} width={ww} height={h} rx={r} fill={`rgba(238,238,239,${o})`} />;
  const k = S / 110;
  return (
    <svg width={w} height={STACK.h} style={{ position: 'absolute', left: STACK_LEFT, top: STACK_TOP }} aria-hidden="true">
      {[2, 1, 0].map(i => (
        <g key={i} transform={`translate(${cx} ${top + i * gap}) matrix(1 .5 -1 .5 0 0)`}>
          <rect width={S} height={S} rx={6} fill={i === 0 ? '#1c1c1d' : '#181819'} stroke="rgba(255,255,255,0.12)" strokeWidth={1} />
          {i === 0 && <g transform={`scale(${k})`}>
            {/* app window: chrome, sidebar, title + button, two cards, list */}
            <path d="M0 16H110" stroke="rgba(255,255,255,0.08)" strokeWidth={0.6} />
            {[8, 13, 18].map(dx => <circle key={dx} cx={dx} cy={8} r={1.8} fill="rgba(238,238,239,0.22)" />)}
            <path d="M28 16V110" stroke="rgba(255,255,255,0.07)" strokeWidth={0.6} />
            {[24, 31, 38, 45].map((y, n) => bar(6, y, n === 0 ? 16 : 13, 2.6, n === 0 ? 0.3 : 0.12, 1.3))}
            {bar(35, 24, 34, 4.2, 0.24, 2.1)}
            {bar(88, 23, 15, 6.4, 0.85, 3.2)}
            {[35, 70].map(x => <g key={x}><rect x={x} y={36} width={32} height={26} rx={3} fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" strokeWidth={0.6} />{bar(x + 4, 41, 14, 2.4, 0.2, 1.2)}{bar(x + 4, 52, 20, 5, 0.12, 1.5)}</g>)}
            <rect x={35} y={68} width={67} height={34} rx={3} fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)" strokeWidth={0.6} />
            {[75, 83, 91].map(y => bar(40, y, y === 75 ? 40 : 56, 2.6, 0.12, 1.3))}
          </g>}
        </g>
      ))}
    </svg>
  );
}

const EYE = 'Product, website and pitch deck for AI startups';
const HEADLINES: Record<string, { eyebrow: ReactNode; title: ReactNode; size?: number; status?: ReactNode; apple?: boolean }> = {
  growapple: { eyebrow: 'Product & Web Design', title: <>Are we<br />Good to Grow?</>, status: 'SaaS, AI, Startups, Software', size: 80, apple: true },
  grow: { eyebrow: 'Product & Web Design', title: <>Are we<br />Good to Grow?</>, status: 'SaaS, AI, Startups, Software' },
  sealed: { eyebrow: EYE, title: <>Designed, sealed &amp; delivered<br />Good to grow</>, size: 46 },
  growforit: { eyebrow: EYE, title: <>Grow for it<br />Designed, sealed &amp; delivered</>, size: 46 },
  shipshape: { eyebrow: EYE, title: <>Shipshape<br />and good to grow</> },
  question: { eyebrow: EYE, title: <>Are we<br />good to grow?</> },
  brief: { eyebrow: 'Product, website and pitch deck for AI startups', title: <>Just brief me<br />and I’ll ship.</> },
  handoffs: { eyebrow: 'Product, website and pitch deck for AI startups', title: <>No handoffs.<br />Just me.</> },
};

export function LinkedInHaloUI({ preview, copy }: { preview?: boolean; copy?: keyof typeof HEADLINES }) {
  const h = copy ? HEADLINES[copy] : undefined;
  return (
    <div data-shot={`linkedin-halo-ui${copy ? '-' + copy : ''}${preview ? '-preview' : ''}`} style={{ width: 1584, height: 396, background: ink.ground, position: 'relative', overflow: 'hidden', fontFamily: font, color: ink.text }}>
      <DitherCanvas width={560} height={396} build={haloField} cell={3} halo={0.7} style={{ left: 0, top: 0 }} />
      <LabeledBanner left={540} noStack eyebrow={h?.eyebrow} title={h?.title} titleSize={h?.size} status={h?.status} apple={h?.apple} />
      <Plates />
      <DitherCanvas width={STACK.w} height={STACK.h} build={plateBeamField} cell={3} halo={0.7} style={{ left: STACK_LEFT, top: STACK_TOP }} />
      {preview && <div style={{ position: 'absolute', left: AVATAR.x - AVATAR.r, top: AVATAR.y - AVATAR.r, width: AVATAR.r * 2, height: AVATAR.r * 2, borderRadius: '50%', background: '#c9c9c9', border: '8px solid #fff', boxSizing: 'border-box' }} />}
    </div>
  );
}

/* ---------- Project covers, 936 × 488 ---------- */

// Sizes balanced by optical weight (measured ink area, s ∝ 1.35·(5600/ink)^0.35), ~135% of the first pass.
const covers = [
  { name: 'BoxExchanger', file: 'b6313.svg', w: 386, h: 126.8, what: 'Exchange admin' },
  { name: 'ShardX', file: 'e023d.svg', w: 422, h: 84.2, what: 'Proxy dashboard' },
  // The Curvo file is a 936×488 white frame; its mark sits at 217,205 503×80 and is cropped out.
  { name: 'Curvo.AI', file: 'a506b.svg', w: 456, h: 72.5, crop: [217, 205, 503, 80] as [number, number, number, number], what: 'AI sales assistant' },
  { name: 'Acquire.com', file: '9851c.svg', w: 468, h: 77.3, what: 'Marketplace' },
];
type Cover = typeof covers[number];
const CW = 936, CH = 488;
const boxOf = (c: Cover) => ({ x: (CW - c.w) / 2, y: (CH - c.h) / 2, w: c.w, h: c.h });

function Logo({ c, dy = 0 }: { c: Cover; dy?: number }) {
  const b = boxOf(c);
  const pos = { position: 'absolute', left: b.x, top: b.y + dy, width: b.w, height: b.h, display: 'block', filter: 'invert(1) brightness(0.95)' } as const;
  return c.crop
    ? <svg viewBox={c.crop.join(' ')} style={{ ...pos, mixBlendMode: 'screen' }} role="img" aria-label={c.name}><image href={`/assets/${c.file}`} width="936" height="488" /></svg>
    : <img src={`/assets/${c.file}`} style={pos} alt={c.name} />;
}

const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Aura: the colourful light follows the logo's own contour, pooling more below it.
async function auraField(c: Cover): Promise<Field> {
  const b = boxOf(c);
  const mask = await imageMask(`/assets/${c.file}`, b, CW, CH, c.crop);
  const cut = blurSampler(mask, 2.5), rim = blurSampler(mask, 5), near = blurSampler(mask, 12), far = blurSampler(mask, 36);
  return {
    light(x, y) {
      if (cut(x, y) > 0.06) return 0;
      const pool = 0.35 + 0.65 * smooth(b.y, b.y + b.h + 40, y);
      return Math.min(1, (rim(x, y) * 1.4 + near(x, y) * 1.2 + far(x, y) * 1.5) * pool);
    },
    color: (x, y) => spectrum((x - b.x) / b.w * 0.9 + (y - b.y) / 300 * 0.15 + 0.02),
  };
}

// Stream: a dithered wave runs across the cover and passes behind the logo, cut around its letters.
async function streamField(c: Cover, phase: number): Promise<Field> {
  const b = boxOf(c);
  const mask = await imageMask(`/assets/${c.file}`, b, CW, CH, c.crop);
  const cut = blurSampler(mask, 5), rim = blurSampler(mask, 14);
  const cy = CH / 2 + b.h * 0.18;
  return {
    light(x, y) {
      const k = cut(x, y);
      if (k > 0.035) return 0;
      const centre = cy + 22 * Math.sin(x / 150 + phase) + 8 * Math.sin(x / 61 + phase * 2);
      const half = 26 + 12 * Math.sin(x / 97 + phase * 3);
      const band = Math.exp(-(((y - centre) / half) ** 2));
      const lobes = 0.7 + 0.3 * Math.sin(x / 47 + phase);
      const ends = smooth(0, 220, x) * smooth(CW, CW - 220, x);
      return Math.min(1, band * lobes * ends * 1.05 + rim(x, y) * band * 0.9);
    },
    color: (x, y) => spectrum(x / CW * 1.1 + (y - cy) / 400 + phase / 7),
  };
}

// Edge: the library's own VoiceBeam dither as a thin line along the cover's bottom (or top) edge,
// the way it sits under a chat input on libraries.dev. The logo stays clean in the centre.
export function CoverEdge({ index, side }: { index: number; side: 'bottom' | 'top' }) {
  const c = covers[index];
  return (
    <div data-shot={`cover-0${index + 1}-edge-${side}`} style={{ width: CW, height: CH, background: ink.ground, position: 'relative', overflow: 'hidden', fontFamily: font, color: ink.text }}>
      <div style={{ position: 'absolute', inset: 0, transform: side === 'top' ? 'rotate(180deg)' : undefined }}>
        <VoiceBeam {...still} level={0.26} type="default" scale={1.5} borderRadius={0} pixelSize={0.7}>
          <div style={{ width: CW, height: CH }} />
        </VoiceBeam>
      </div>
      <Logo c={c} />
      <div style={{ position: 'absolute', left: 44, top: 36, fontSize: 14, color: ink.muted }}>{c.name}</div>
      <div style={{ position: 'absolute', right: 44, top: 36, fontSize: 14, color: ink.faint }}>{c.what}</div>
      <div style={{ position: 'absolute', left: 44, bottom: 34, fontSize: 14, color: ink.faint }}>Product design</div>
      <div style={{ position: 'absolute', right: 44, bottom: 34, fontSize: 14, color: ink.faint }}>0{index + 1}</div>
    </div>
  );
}

/* ---------- Contour: a border-beam-style dithered beam running along the logo's own outline ---------- */

// Per-cover seeds: change a number to re-roll that cover's beam.
const seeds = [7, 23, 41, 58];

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// The outline is an iso-line of the blurred logo mask (so it hugs the shape at a small offset);
// a beam lights a stretch of it, bright at the head and fading along the tail, like border-beam.
async function contourField(c: Cover, seed: number, mode: 'letters' | 'hull'): Promise<Field> {
  const b = boxOf(c);
  const mask = await imageMask(`/assets/${c.file}`, b, CW, CH, c.crop);
  const R = mode === 'letters' ? 4 : 20, level = mode === 'letters' ? 0.12 : 0.1, width = mode === 'letters' ? 0.06 : 0.035;
  const gain = mode === 'letters' ? 1.8 : 1;
  const field = blurSampler(mask, R), cut = blurSampler(mask, 1.5);
  const r = rng(seed);
  const head = r() * Math.PI * 2, length = 1.5 + r() * 1.3, dir = r() < 0.5 ? 1 : -1, hue = r();
  const head2 = head + Math.PI * (0.8 + r() * 0.4), length2 = 0.5 + r() * 0.5;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2, rx = b.w / 2 + 24, ry = b.h / 2 + 24;
  const TAU = Math.PI * 2;
  const beam = (theta: number, h: number, len: number) => {
    const d = (((dir * (h - theta)) % TAU) + TAU) % TAU;
    return d < len ? Math.pow(1 - d / len, 1.4) + (d < 0.06 ? 0.5 : 0) : 0;
  };
  const angle = (x: number, y: number) => Math.atan2((y - cy) / ry, (x - cx) / rx);
  return {
    light(x, y) {
      if (cut(x, y) > 0.05) return 0;
      const ring = Math.exp(-(((field(x, y) - level) / width) ** 2));
      if (ring < 0.05) return 0;
      const th = angle(x, y);
      const lit = Math.max(beam(th, head, length), beam(th, head2, length2) * 0.6);
      return Math.min(1, ring * gain * Math.max(0.045, Math.min(1, lit)));
    },
    color(x, y) {
      const th = angle(x, y);
      const d = (((dir * (head - th)) % TAU) + TAU) % TAU;
      return spectrum(hue + d / length * 0.85);
    },
  };
}

export function CoverContour({ index, mode }: { index: number; mode: 'letters' | 'hull' }) {
  const c = covers[index];
  const build = useMemo(() => () => contourField(c, seeds[index], mode), [c, index, mode]);
  return (
    <div data-shot={`cover-0${index + 1}-contour-${mode}`} style={{ width: CW, height: CH, background: ink.ground, position: 'relative', overflow: 'hidden', fontFamily: font, color: ink.text }}>
      <DitherCanvas width={CW} height={CH} build={build} cell={mode === 'letters' ? 2.6 : 3} halo={0.9} style={{ left: 0, top: 0 }} />
      <Logo c={c} />
      <div style={{ position: 'absolute', left: 44, top: 36, fontSize: 16, color: ink.soft }}>{c.name}</div>
      <div style={{ position: 'absolute', right: 44, top: 36, fontSize: 16, color: ink.soft }}>{c.what}</div>
      <div style={{ position: 'absolute', left: 44, bottom: 34, fontSize: 16, color: ink.soft }}>Product design</div>
      <div style={{ position: 'absolute', right: 44, bottom: 34, fontSize: 16, color: ink.soft }}>0{index + 1}</div>
    </div>
  );
}

/* ---------- Rain: dither drops falling along thin vertical lines behind the logo ---------- */

const RAIN_CELL = 3.6, RAIN_EVERY = 5; // a line every 5 cells (18 px), aligned to the dither grid

// mode 'behind': the rain passes behind the logo (cut around its letters).
// mode 'shelter': the logo stops the rain — drops pile up on its top edges and the space below is dry.
async function rainField(c: Cover, seed: number, mode: 'behind' | 'shelter'): Promise<Field> {
  const b = boxOf(c);
  const mask = await imageMask(`/assets/${c.file}`, b, CW, CH, c.crop);
  const cut = blurSampler(mask, 3);
  const spacing = RAIN_CELL * RAIN_EVERY, n = Math.ceil(CW / spacing);
  const r = rng(seed), hue = r();
  const cols = Array.from({ length: n }, (_, k) => {
    const x = (k * RAIN_EVERY + 2.5) * RAIN_CELL;
    // first row where this line meets the logo (for the shelter)
    let roof = Infinity, floor = -Infinity;
    for (let y = 0; y < CH; y += 1) if (cut(x, y) > 0.05) { if (roof === Infinity) roof = y; floor = y; }
    const drip = r() < 0.35 ? { len: 14 + r() * 50, gap: r() * 30 } : null;
    const drops = Array.from({ length: r() < 0.45 ? 0 : 1 + Math.floor(r() * 1.6) }, () => ({
      head: 30 + r() * (CH - 20), len: 40 + r() * 150, power: 0.45 + r() * 0.55,
    }));
    return { x, roof, floor, drip, drops, pile: 0.5 + r() * 0.5 };
  });
  return {
    light(x, y) {
      const k = Math.round((x / RAIN_CELL - 2.5) / RAIN_EVERY), col = cols[k];
      if (!col || Math.abs(x - col.x) > RAIN_CELL / 2) return 0;
      if (cut(x, y) > 0.05) return 0;
      if (y < 70 && (x < 240 || x > CW - 240)) return 0; // keep the corner labels clear
      const edge = smooth(0, 60, y) * smooth(CH, CH - 60, y);
      if (mode === 'shelter' && y > col.roof) {
        // dry under the logo, except a few drips running off its lower edge
        if (!col.drip || y < col.floor) return 0;
        const t = (y - col.floor - col.drip.gap) / col.drip.len;
        return t >= 0 && t <= 1 ? 0.75 * Math.pow(1 - t, 1.3) * edge : 0;
      }
      const row = Math.floor(y / RAIN_CELL);
      let v = row % 2 === 0 ? 0.016 : 0; // the faint dotted line: below the lowest Bayer threshold, so only dim dots
      for (const d of col.drops) {
        const head = mode === 'shelter' ? Math.min(d.head, col.roof - RAIN_CELL) : d.head;
        const t = (head - y) / d.len;
        if (t >= 0 && t <= 1) v = Math.max(v, d.power * Math.pow(1 - t, 1.6) + (t < 0.03 ? 0.4 : 0));
      }
      if (mode === 'shelter' && col.roof < Infinity) {
        const above = col.roof - y; // pile of light resting on the letter
        if (above >= 0 && above < RAIN_CELL * 3) v = Math.max(v, col.pile * (1 - above / (RAIN_CELL * 3)) + 0.2);
      }
      return Math.min(1, v) * edge;
    },
    color: (x, y) => spectrum(hue + x / CW * 0.9 + y / CH * 0.12),
  };
}

export function CoverRain({ index, mode }: { index: number; mode: 'behind' | 'shelter' }) {
  const c = covers[index];
  const build = useMemo(() => () => rainField(c, seeds[index] * 3 + 1, mode), [c, index, mode]);
  return (
    <div data-shot={`cover-0${index + 1}-rain-${mode}`} style={{ width: CW, height: CH, background: ink.ground, position: 'relative', overflow: 'hidden', fontFamily: font, color: ink.text }}>
      <DitherCanvas width={CW} height={CH} build={build} cell={RAIN_CELL} halo={0.7} style={{ left: 0, top: 0 }} />
      <Logo c={c} />
      <div style={{ position: 'absolute', left: 44, top: 36, fontSize: 16, color: ink.soft }}>{c.name}</div>
      <div style={{ position: 'absolute', right: 44, top: 36, fontSize: 16, color: ink.soft }}>{c.what}</div>
    </div>
  );
}

/* ---------- Card: the logo in an Apple-style continuous-corner card, dither beams along its edge ---------- */

// Continuous (squircle) corners: each corner is a superellipse quadrant spread over 1.5× the radius,
// so curvature eases in instead of jumping like a circular arc. One polyline drives both the SVG
// outline and the dither, so they match exactly.
function squircle(x: number, y: number, w: number, h: number, R: number, n = 4.6, per = 40) {
  const E = Math.min(R * 1.5, w / 2, h / 2);
  const corners = [
    { cx: x + w - E, cy: y + E, sx: 1, sy: -1, a0: 0 },          // top-right
    { cx: x + w - E, cy: y + h - E, sx: 1, sy: 1, a0: 1 },       // bottom-right
    { cx: x + E, cy: y + h - E, sx: -1, sy: 1, a0: 2 },          // bottom-left
    { cx: x + E, cy: y + E, sx: -1, sy: -1, a0: 3 },             // top-left
  ];
  const pts: [number, number][] = [];
  corners.forEach(c => {
    for (let i = 0; i <= per; i++) {
      const q = (i / per) * Math.PI / 2;
      const ux = Math.pow(Math.sin(q), 2 / n), uy = Math.pow(Math.cos(q), 2 / n);
      // order so the outline runs clockwise: TR (top→right), BR (right→bottom), BL (bottom→left), TL (left→top)
      const [px, py] = c.a0 === 0 ? [ux, uy] : c.a0 === 1 ? [uy, ux] : c.a0 === 2 ? [ux, uy] : [uy, ux];
      pts.push([c.cx + c.sx * px * E, c.cy + c.sy * py * E]);
    }
  });
  const len: number[] = [0];
  for (let i = 1; i <= pts.length; i++) {
    const a = pts[i - 1], b = pts[i % pts.length];
    len.push(len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const d = 'M' + pts.map(p => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join('L') + 'Z';
  return { pts, len, total: len[pts.length], d };
}

const CARD = { w: 640, h: 300, R: 40 };
const cardBox = () => ({ x: (CW - CARD.w) / 2, y: (CH - CARD.h) / 2 + 6, w: CARD.w, h: CARD.h });

function cardBeamField(seed: number): Field {
  const b = cardBox();
  const sq = squircle(b.x, b.y, b.w, b.h, CARD.R);
  // densify: sample the outline every ~1.5 px with its arc position
  const samples: { x: number; y: number; t: number }[] = [];
  for (let i = 0; i < sq.pts.length; i++) {
    const a = sq.pts[i], c = sq.pts[(i + 1) % sq.pts.length], seg = sq.len[i + 1] - sq.len[i];
    const steps = Math.max(1, Math.ceil(seg / 1.5));
    for (let j = 0; j < steps; j++) samples.push({ x: a[0] + (c[0] - a[0]) * j / steps, y: a[1] + (c[1] - a[1]) * j / steps, t: sq.len[i] + seg * j / steps });
  }
  const G = 12, grid = new Map<string, typeof samples>();
  samples.forEach(p => { const key = `${Math.floor(p.x / G)},${Math.floor(p.y / G)}`; (grid.get(key) ?? grid.set(key, []).get(key)!).push(p); });
  const P = sq.total, r = rng(seed);
  const beams = [{ head: r() * P, len: P * (0.2 + r() * 0.1) }, { head: r() * P, len: P * (0.07 + r() * 0.05) }];
  const hue = r();
  const along = (t: number, bm: { head: number; len: number }) => {
    const d = ((bm.head - t) % P + P) % P;
    return d < bm.len ? Math.pow(1 - d / bm.len, 1.7) + (d < 4 ? 0.4 : 0) : 0;
  };
  let lastT = 0;
  return {
    light(x, y) {
      const gx = Math.floor(x / G), gy = Math.floor(y / G);
      let best = Infinity, bt = 0;
      for (let ix = gx - 1; ix <= gx + 1; ix++) for (let iy = gy - 1; iy <= gy + 1; iy++) {
        const cell = grid.get(`${ix},${iy}`); if (!cell) continue;
        for (const p of cell) { const dd = (p.x - x) ** 2 + (p.y - y) ** 2; if (dd < best) { best = dd; bt = p.t; } }
      }
      if (best > 100) return 0;
      lastT = bt;
      const rim = Math.exp(-((Math.sqrt(best) / 3.4) ** 2));
      return rim * Math.max(0.07, Math.min(1, Math.max(...beams.map(bm => along(bt, bm)))));
    },
    color() {
      const d = ((beams[0].head - lastT) % P + P) % P;
      return spectrum(hue + d / P * 1.4);
    },
  };
}

export function CoverCard({ index }: { index: number }) {
  const c = covers[index], b = cardBox();
  const sq = useMemo(() => squircle(b.x, b.y, b.w, b.h, CARD.R), [b.x, b.y, b.w, b.h]);
  const build = useMemo(() => () => cardBeamField(seeds[index] * 7 + 3), [index]);
  const logo = { ...c, w: c.w * 0.92, h: c.h * 0.92 };
  return (
    <div data-shot={`cover-0${index + 1}-card`} style={{ width: CW, height: CH, background: ink.ground, position: 'relative', overflow: 'hidden', fontFamily: font, color: ink.text }}>
      <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
        <defs>
          <radialGradient id={`card-sheen-${index}`} cx="50%" cy="0%" r="90%"><stop offset="0" stopColor="#fff" stopOpacity="0.035" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        </defs>
        <path d={sq.d} fill="#1b1b1c" />
        <path d={sq.d} fill={`url(#card-sheen-${index})`} />
        <path d={sq.d} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
      </svg>
      <DitherCanvas width={CW} height={CH} build={build} cell={3} halo={0.7} style={{ left: 0, top: 0 }} />
      <Logo c={logo} dy={6} />
      <div style={{ position: 'absolute', left: 44, top: 30, fontSize: 16, color: ink.soft }}>{c.name}</div>
      <div style={{ position: 'absolute', right: 44, top: 30, fontSize: 16, color: ink.soft }}>{c.what}</div>
    </div>
  );
}

export function CoverDither({ index, variant }: { index: number; variant: 'aura' | 'stream' }) {
  const c = covers[index];
  const build = useMemo(() => () => variant === 'aura' ? auraField(c) : streamField(c, index * 1.7), [c, variant, index]);
  return (
    <div data-shot={`cover-0${index + 1}-${variant}`} style={{ width: CW, height: CH, background: ink.ground, position: 'relative', overflow: 'hidden', fontFamily: font, color: ink.text }}>
      <DitherCanvas width={CW} height={CH} build={build} cell={3.6} halo={0.75} style={{ left: 0, top: 0 }} />
      <Logo c={c} />
      <div style={{ position: 'absolute', left: 44, top: 36, fontSize: 14, color: ink.muted }}>{c.name}</div>
      <div style={{ position: 'absolute', right: 44, top: 36, fontSize: 14, color: ink.faint }}>{c.what}</div>
      <div style={{ position: 'absolute', left: 44, bottom: 34, fontSize: 14, color: ink.faint }}>Product design</div>
      <div style={{ position: 'absolute', right: 44, bottom: 34, fontSize: 14, color: ink.faint }}>0{index + 1}</div>
    </div>
  );
}

export default function DitherKit() {
  return (
    <div style={{ background: '#0b0b0b', minHeight: '100vh', padding: 40, display: 'flex', flexDirection: 'column', gap: 40, alignItems: 'flex-start' }}>
      <LinkedInDither variant="composer" />
      <LinkedInDither variant="layers" />
      <LinkedInDither variant="clean" />
      <LinkedInHaloUI />
      <LinkedInHaloUI preview />
      {(['brief', 'handoffs', 'sealed', 'growforit', 'grow', 'growapple'] as const).flatMap(c => [<LinkedInHaloUI key={c} copy={c} />, <LinkedInHaloUI key={c + 'p'} copy={c} preview />])}
      <LinkedInHalo stack />
      <LinkedInHalo stack={false} />
      <LinkedInHalo stack preview />
      <LinkedInHalo stack={false} preview />
      <LinkedInDither variant="labeled" />
      <LinkedInDither variant="stats" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 936px)', gap: 40 }}>
        {covers.map((_, i) => <CoverCard key={`cc${i}`} index={i} />)}
        {covers.map((_, i) => <CoverRain key={`rb${i}`} index={i} mode="behind" />)}
        {covers.map((_, i) => <CoverRain key={`rs${i}`} index={i} mode="shelter" />)}
        {covers.map((_, i) => <CoverContour key={`cl${i}`} index={i} mode="letters" />)}
        {covers.map((_, i) => <CoverContour key={`ch${i}`} index={i} mode="hull" />)}
        {covers.map((_, i) => <CoverEdge key={`b${i}`} index={i} side="bottom" />)}
        {covers.map((_, i) => <CoverEdge key={`t${i}`} index={i} side="top" />)}
        {covers.map((_, i) => <CoverDither key={`a${i}`} index={i} variant="aura" />)}
        {covers.map((_, i) => <CoverDither key={`s${i}`} index={i} variant="stream" />)}
      </div>
    </div>
  );
}
