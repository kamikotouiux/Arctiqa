import { useRef, useState } from 'react';

type IconName = 'arrow' | 'download' | 'check' | 'grid' | 'expand' | 'reset' | 'chevron';
function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const paths: Record<IconName, string> = {
    arrow: 'M5 12h14M13 6l6 6-6 6', download: 'M12 3v12m-5-5 5 5 5-5M5 16v5h14v-5',
    check: 'm5 12 4 4L19 6', grid: 'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
    expand: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
    reset: 'M3 10a9 9 0 1 1 2 8M3 4v6h6', chevron: 'm9 5 7 7-7 7',
  };
  return <svg className={`h-4 w-4 shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

const palettes = [
  { name: 'Blueprint', bg: '#214ee5', fg: '#f3f3e9', line: '#7793ee' },
  { name: 'Paper', bg: '#f1f0e8', fg: '#2249cf', line: '#a9b7dd' },
  { name: 'Midnight', bg: '#172b42', fg: '#f1f0e8', line: '#405a70' },
];
const defaults = {
  title: 'One designer instead of three.',
  subtitle: 'Product, website and pitch deck for AI & SaaS startups.',
};
const blueprint = { module: 44, safeLeft: 440, textLeft: 484, textRight: 1232 };
const assetPathPrefix = '/assets';
const projects = [
  { name: 'BoxExchanger', file: 'b6313.svg', x: 259.5, y: 176, width: 405, height: 133, code: '01' },
  { name: 'ShardX', file: 'e023d.svg', x: 272, y: 207, width: 381, height: 76, code: '02' },
  { name: 'Curvo.AI', file: 'a506b.svg', x: -6, y: 0, width: 936, height: 488, code: '03' },
  { name: 'Acquire.com', file: '9851c.svg', x: 202, y: 202, width: 521, height: 86, code: '04' },
];

function fitText(value: string, maxWidth: number, preferredSize: number, minimumSize: number, widthFactor = 0.54) {
  return Math.max(minimumSize, Math.min(preferredSize, maxWidth / Math.max(value.length * widthFactor, 1)));
}

function splitHeading(value: string, targetLength = 18) {
  if (value.length <= targetLength) return [value];
  const words = value.split(' ');
  let bestIndex = 1;
  let bestDifference = Number.POSITIVE_INFINITY;
  for (let index = 1; index < words.length; index += 1) {
    const difference = Math.abs(words.slice(0, index).join(' ').length - words.slice(index).join(' ').length);
    if (difference < bestDifference) {
      bestDifference = difference;
      bestIndex = index;
    }
  }
  return [words.slice(0, bestIndex).join(' '), words.slice(bestIndex).join(' ')];
}

function ProjectCard({ project, palette, guides, format, exporting, onDownload }: {
  project: typeof projects[number]; palette: number; guides: boolean; format: string; exporting: boolean;
  onDownload: (source: SVGSVGElement | null, name: string) => void;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [failed, setFailed] = useState(false);
  const { bg, fg, line } = palettes[palette];
  const id = `cover-${project.code}`;
  return (
    <article className="min-w-0 border border-[#daddd0] bg-[#fafbf6]">
      <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 936 488" className="block h-auto w-full" role="img" aria-label={`${project.name}, blueprint product design project cover`}>
        <defs>
          <pattern id={`${id}-grid`} width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" fill="none" stroke={line} strokeWidth=".5" /></pattern>
          <pattern id={`${id}-fine`} width="11" height="11" patternUnits="userSpaceOnUse"><path d="M11 0H0V11" fill="none" stroke={line} strokeWidth=".15" /></pattern>
          <filter id={`${id}-monochrome`} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.333333 -.333333 -.333333 1 0" result="ink" />
            <feFlood floodColor={fg} /><feComposite in2="ink" operator="in" />
          </filter>
        </defs>
        <path fill={bg} d="M0 0h936v488H0z" />
        {guides && <><path fill={`url(#${id}-fine)`} d="M0 0h936v488H0z" /><path fill={`url(#${id}-grid)`} d="M0 0h936v488H0z" /></>}
        <g fill="none" stroke={line} strokeWidth=".8">
          <path d="M44 44H880V440H44ZM44 88H880M44 396H880" />
          {guides && <path d="M88 88V396M836 88V396M44 242H880M462 88V396" strokeDasharray="3 8" />}
          <path d="M88 154V132H836V154M88 126V138M836 126V138M88 330V352H836V330" />
        </g>
        <g fill={fg} dominantBaseline="middle">
          <g fontFamily="'Space Grotesk', Arial, sans-serif" fontSize="13" fontWeight="500">
            <text x="88" y="66">{project.name}</text>
            <text x="88" y="418">Product design</text>
            <text x="836" y="418" textAnchor="end">Daniel Kurilenko</text>
          </g>
          <g fontFamily="'Space Grotesk', Arial, sans-serif" fontSize="11" style={{ fontVariantNumeric: 'tabular-nums' }} letterSpacing=".2">
            <text x="836" y="66" textAnchor="end">#120901</text>
          </g>
        </g>
        {failed ? <g><path d="M380 210h176v66H380z" fill="none" stroke={fg} /><text x="468" y="250" textAnchor="middle" fill={fg} fontSize="24" fontFamily="Arial">{project.name}</text></g> :
          <image href={`${assetPathPrefix}/${project.file}`} x={project.x} y={project.y} width={project.width} height={project.height} filter={`url(#${id}-monochrome)`} onError={() => setFailed(true)} />}
        {[[44,44], [880,44], [44,440], [880,440]].map(([x,y]) => <path key={`${x}-${y}`} d={`M${x-5.5} ${y}h11M${x} ${y-5.5}v11`} stroke={fg} strokeWidth=".8" />)}
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#daddd0] px-4 py-2">
        <div className="flex items-center gap-3"><span className="font-mono text-xs text-[#626b56]">{project.code}</span><h2 className="text-sm font-medium">{project.name}</h2></div>
        <button disabled={exporting} onClick={() => onDownload(ref.current, project.name.toLowerCase())} className="flex min-h-11 cursor-pointer items-center gap-2 px-2 text-sm text-[#425337] hover:bg-[#e9edde] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#61784d] disabled:cursor-wait"><Icon name="download" />{exporting ? 'Preparing…' : `Download ${format}`}</button>
      </div>
    </article>
  );
}

function Banner({ title, subtitle, palette, guides, typeface, svgRef }: typeof defaults & {
  palette: number; guides: boolean; typeface: 'space' | 'geist'; svgRef?: React.RefObject<SVGSVGElement | null>;
}) {
  const { bg, fg, line } = palettes[palette];
  const bannerFont = typeface === 'geist' ? "'Geist', Arial, sans-serif" : "'Space Grotesk', Arial, sans-serif";
  const titleLines = splitHeading(title);
  const hasWrappedTitle = titleLines.length > 1;
  const titleSize = Math.min(...titleLines.map(lineText => fitText(lineText, 748, hasWrappedTitle ? 64 : 82, 48, 0.56)));
  const subtitleSize = fitText(subtitle, 748, 22, 18, 0.51);
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1584 396" className="block h-auto w-full" role="img" aria-label={`${title}. ${subtitle}`}>
      <defs>
        <pattern id="blueprint-grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" fill="none" stroke={line} strokeWidth=".5" /></pattern>
        <pattern id="blueprint-fine" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M11 0H0V11" fill="none" stroke={line} strokeWidth=".17" /></pattern>
      </defs>
      <path fill={bg} d="M0 0h1584v396H0z" />
      {guides && <><path fill="url(#blueprint-fine)" d="M0 0h1584v396H0z" /><path fill="url(#blueprint-grid)" d="M0 0h1584v396H0z" /></>}
      <g fill="none" stroke={line} strokeWidth=".8">
        <path d="M44 44H1540V352H44zM44 88H1540M440 308H1540M1276 44V352" />
        {guides && <path d={`M${blueprint.safeLeft} 44V352M${blueprint.textLeft} 88V352M${blueprint.textRight} 88V352M440 220H1276M440 264H1276`} strokeDasharray="4 7" />}
      </g>
      <g fill={fg} dominantBaseline="middle">
        <g fontFamily={bannerFont} fontSize="13" fontWeight="500">
          <text x={blueprint.textLeft} y="66">Design partner</text>
          <text x={blueprint.textRight} y="66" textAnchor="end">AI + SaaS startups</text>
          <text x="1408" y="330" textAnchor="middle">Product design</text>
        </g>
        <g fontFamily={bannerFont} fontSize="11" style={{ fontVariantNumeric: 'tabular-nums' }} letterSpacing=".1">
          <text x="1408" y="66" textAnchor="middle">No. 120921</text>
        </g>
      </g>
      <text x={blueprint.textLeft} y={hasWrappedTitle ? 215 : 287} fill={fg} fontFamily={bannerFont} fontSize={titleSize} fontWeight="500" letterSpacing={titleSize > 64 ? '-3.5' : '-2'}>
        {titleLines.map((lineText, index) => <tspan key={lineText} x={blueprint.textLeft} dy={index === 0 ? 0 : titleSize * 1.12}>{lineText}</tspan>)}
      </text>
      <text x={blueprint.textLeft} y="330" fill={fg} fontFamily={bannerFont} fontSize={subtitleSize} dominantBaseline="middle" letterSpacing="-.2">{subtitle}</text>
      <g transform="translate(1298 110)" stroke={fg} fill="none" strokeWidth="1.2">
        {/* Every contour and UI detail uses the same axonometric projection. */}
        {[66, 33, 0].map((y, index) => (
          <g key={y} transform={`translate(0 ${y})`}>
            <g transform="matrix(1 .5 -1 .5 110 0)" strokeLinejoin="round">
              <rect width="110" height="110" rx="3" fill={bg} />
              <rect x="11" y="11" width="88" height="88" rx="1" stroke={line} strokeWidth=".7" />
              {index === 2 ? <>
                <path d="M11 33H99M33 33V99" stroke={line} strokeWidth=".7" />
                <path d="M44 44H88V66H44ZM44 77H66V88H44ZM77 77H88V88H77Z" />
                <path d="M44 22H77M22 44V77" strokeWidth="2" />
              </> : <path d="M22 22H88M22 33H66M22 88H88" stroke={line} strokeWidth=".7" />}
            </g>
          </g>
        ))}
        <path d="M0 55V121M220 55V121M110 110V176" stroke={line} strokeDasharray="3 5" strokeWidth=".8" />
        {[ [0,55], [110,0], [220,55], [110,176] ].map(([cx,cy], i) => <circle key={i} cx={cx} cy={cy} r="2.5" fill={bg} />)}
      </g>
      {[ [44,44], [1540,44], [44,352], [1540,352] ].map(([x,y], i) => <path key={i} d={`M${x-5.5} ${y}h11M${x} ${y-5.5}v11`} stroke={fg} strokeWidth="1" />)}
    </svg>
  );
}

function App() {
  const [copy, setCopy] = useState(defaults);
  const [palette, setPalette] = useState(2);
  const [workspace, setWorkspace] = useState('projects');
  const [guides, setGuides] = useState(true);
  const [tab, setTab] = useState('Design');
  const [format, setFormat] = useState('PNG');
  const [bannerScale, setBannerScale] = useState(2);
  const [typeface, setTypeface] = useState<'space' | 'geist'>('geist');
  const [notice, setNotice] = useState('');
  const [preview, setPreview] = useState(true);
  const [exporting, setExporting] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function notify(message: string) {
    setNotice(message); clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(''), 4000);
  }
  function save() {
    try { localStorage.setItem('blueprint-banner', JSON.stringify({ copy, palette, guides, typeface })); notify('Design saved in this browser.'); }
    catch { notify('Browser storage is unavailable. You can still export your banner.'); }
  }
  function restore() {
    try {
      const saved = localStorage.getItem('blueprint-banner');
      if (!saved) { notify('No saved design in this browser yet.'); return; }
      const data = JSON.parse(saved);
      setCopy(data.copy); setPalette(data.palette); setGuides(data.guides); setTypeface(data.typeface ?? 'geist'); notify('Your saved design is restored.');
    } catch { notify('The saved design could not be restored.'); }
  }
  async function download(source = svgRef.current, filename = 'product-designer-linkedin', pngScale = 1) {
    if (!source) return;
    setExporting(true);
    try {
      await document.fonts.ready;
      const clone = source.cloneNode(true) as SVGSVGElement;
      const { width, height } = source.viewBox.baseVal;
      clone.setAttribute('width', String(width)); clone.setAttribute('height', String(height));
      for (const image of Array.from(clone.querySelectorAll('image'))) {
        const href = image.getAttribute('href');
        if (!href) continue;
        const blob = await (await fetch(href)).blob();
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader(); reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject; reader.readAsDataURL(blob);
        });
        image.setAttribute('href', dataUrl);
      }
      // Embed public font files to keep exported lettering consistent and self-contained.
      try {
        const css = await (await fetch('https://fonts.googleapis.com/css2?family=Geist:wght@400;500&family=Space+Grotesk:wght@400;500&display=swap')).text();
        const urls = [...new Set(css.match(/https:\/\/[^)]+/g) || [])];
        let embedded = css;
        for (const url of urls) {
          const blob = await (await fetch(url)).blob();
          const dataUrl = await new Promise<string>((resolve) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.readAsDataURL(blob); });
          embedded = embedded.split(url).join(dataUrl);
        }
        const style = document.createElementNS('http://www.w3.org/2000/svg', 'style'); style.textContent = embedded; clone.prepend(style);
      } catch { /* System font fallback remains usable offline. */ }
      const svg = new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' });
      let output: Blob = svg;
      if (format === 'PNG') {
        const url = URL.createObjectURL(svg);
        try {
          const image = new Image(); image.src = url;
          await image.decode();
          const canvas = document.createElement('canvas'); canvas.width = width * pngScale; canvas.height = height * pngScale;
          canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
          output = await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Export failed')), 'image/png'));
        } finally { URL.revokeObjectURL(url); }
      }
      const scaleSuffix = format === 'PNG' && pngScale > 1 ? `@${pngScale}x` : '';
      const link = document.createElement('a'); link.href = URL.createObjectURL(output); link.download = `${filename}${scaleSuffix}.${format.toLowerCase()}`; link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 2000); notify(`${format} exported. Your design is ready.`);
    } catch { notify('Export could not finish. Please try SVG instead.'); }
    finally { setExporting(false); }
  }
  const button = 'min-h-11 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2';
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f7f7f2] font-sans text-[#292d27]">
      <header className="flex min-h-21 items-center justify-between border-b border-[#dedfd6] px-6 lg:px-10">
        <a href="#" aria-label="Form and Field home" className="flex min-h-11 items-center gap-3"><span className="flex h-8 w-8 items-center justify-center bg-[#2d3828] font-mono text-xl text-[#f7f7f2]">f.</span><span className="text-lg font-medium tracking-[-.7px]">form &amp; field<span className="ml-3 hidden text-xs font-medium tracking-normal text-[#68705f] sm:inline">/ Banner studio</span></span></a>
        <div className="flex items-center gap-3"><span className="hidden items-center gap-2 text-sm text-[#59614f] lg:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#647b4d]" />Made to make an impression.</span><a href="/blueprint-claude-handoff.zip" download className={`${button} hidden items-center border border-[#cdd0c3] px-4 text-sm hover:bg-[#e9ebdf] sm:flex`}>Claude handoff</a><button onClick={save} className={`${button} border border-[#cdd0c3] px-4 text-sm hover:bg-[#e9ebdf]`}>Save design</button></div>
      </header>
      <main className="mx-auto max-w-[1600px] px-6 pb-9 pt-10 lg:px-10 lg:pt-12">
        <nav className="mb-8 flex gap-1 border-b border-[#d8dccf]" aria-label="Studio workspace">
          {[['projects', 'Project covers'], ['banner', 'LinkedIn banner']].map(([value, label]) => <button key={value} aria-pressed={workspace === value} onClick={() => setWorkspace(value)} className={`${button} border-b-2 px-4 text-sm ${workspace === value ? 'border-[#34452b] font-medium' : 'border-transparent text-[#626858] hover:bg-[#eef0e6]'}`}>{label}</button>)}
        </nav>
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div><div className="mb-3 flex items-center gap-2 text-xs font-medium text-[#626a58]"><span className="h-1.5 w-1.5 bg-[#677651]" />The personal branding collection</div><h1 className="text-4xl font-medium tracking-[-1.8px] lg:text-[44px]">{workspace === 'projects' ? 'Different projects. One signature.' : 'Good design starts here.'}</h1><p className="mt-3 text-sm text-[#626858]">{workspace === 'projects' ? 'Four projects. Original identities. A shared blueprint.' : 'A little structure. A clear point of view. A banner that feels like you.'}</p></div>
          <div className="flex items-center gap-2 border border-[#d6d9cc] bg-[#eef0e6] px-3 py-2 text-xs font-medium text-[#58634b]"><span className="h-1.5 w-1.5 rounded-full bg-[#647b4d]" />{workspace === 'projects' ? 'Project series' : 'LinkedIn cover'}<span className="font-mono text-[11px]">/ {workspace === 'projects' ? '936 × 488' : '1584 × 396'}</span></div>
        </div>
        {workspace === 'projects' ? <section aria-label="Project cover collection">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-y border-[#d8dccf] py-3">
            <div className="flex flex-wrap items-center gap-3"><span className="mr-2 font-mono text-xs text-[#626b56]">COLORWAY</span>{palettes.map((color, index) => <button key={color.name} aria-pressed={palette === index} onClick={() => setPalette(index)} className={`${button} flex items-center gap-2 border px-3 text-sm ${palette === index ? 'border-[#667953] bg-[#e8eddf]' : 'border-[#d8dccf]'}`}><span style={{ backgroundColor: color.bg }} className="h-4 w-4 border border-[#abb59e]" />{color.name}{palette === index && <Icon name="check" />}</button>)}</div>
            <div className="flex items-center gap-4"><button aria-pressed={guides} onClick={() => setGuides(!guides)} className={`${button} flex items-center gap-2 text-sm`}><Icon name="grid" />Grid {guides ? 'on' : 'off'}</button><select aria-label="Project cover export format" value={format} onChange={event => setFormat(event.target.value)} className="min-h-11 border border-[#cdd3c3] bg-[#fafbf6] px-3 text-sm focus-visible:ring-2 focus-visible:ring-[#61784d]"><option>PNG</option><option>SVG</option></select></div>
          </div>
          <div className="grid min-w-0 gap-6 md:grid-cols-2">{projects.map(project => <ProjectCard key={project.code} project={project} palette={palette} guides={guides} format={format} exporting={exporting} onDownload={download} />)}</div>
          <div className="mt-5 flex flex-wrap justify-between gap-3 text-xs text-[#626b56]"><span><span className="font-mono">44 px</span> module · Original Figma logos</span><span>Self-contained exports · No avatar zone needed</span></div>
        </section> : <>
        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_308px]">
          <section className="min-w-0">
            <div className="border border-[#daddd0] bg-[#eeefe7]">
              <div className="flex min-h-14 items-center justify-between border-b border-[#daddd0] px-5"><div className="flex items-center gap-3"><span className="font-mono text-xs text-[#646c59]">01</span><span className="text-sm font-medium">The Blueprint</span><span className="hidden border border-[#cfd4c4] px-2 py-0.5 font-mono text-xs text-[#5b654f] sm:inline">EDITORIAL / MINIMAL</span></div><button aria-label={preview ? 'Exit profile preview' : 'Preview on LinkedIn'} aria-pressed={preview} onClick={() => setPreview(!preview)} className={`${button} flex items-center gap-2 text-sm text-[#525c47]`}><Icon name="expand" /><span className="hidden sm:inline">{preview ? 'Back to canvas' : 'Preview'}</span></button></div>
              <div className="relative flex min-h-[345px] items-center px-5 py-14 lg:min-h-[410px] lg:px-8" style={{ backgroundImage: 'radial-gradient(#c6cbbd .75px, transparent .75px)', backgroundSize: '12px 12px' }}>
                <span className="absolute left-8 top-6 font-mono text-xs tracking-wider text-[#646d58]">{preview ? 'PROFILE PREVIEW' : 'ARTBOARD — 01'}</span>
                <div className={`w-full min-w-0 shadow-[0_10px_25px_-12px_#1c2d3750] ${preview ? 'overflow-hidden rounded-t-lg border border-[#d3d6cc] bg-white' : ''}`}>
                  <div className="relative">
                    <Banner {...copy} palette={palette} guides={guides} typeface={typeface} svgRef={svgRef} />
                    {preview && <div aria-label="Profile avatar overlap preview, not included in export" className="absolute left-[3%] top-[52%] flex aspect-square w-[20%] items-center justify-center rounded-full border-[3px] border-white bg-[#dfe5d8] font-medium text-[#435537] sm:border-[5px]"><span className="text-lg sm:text-3xl">PD</span></div>}
                  </div>
                  {preview && <div className="px-[3%] pb-5 pt-[9%]"><p className="text-lg font-medium">Daniel Kurilenko</p><p className="mt-1 text-sm text-slate-600">{copy.title} for AI &amp; SaaS startups</p><p className="mt-3 text-xs text-slate-600">Avatar is a preview only · Not included in your download</p></div>}
                </div>
                <div className="absolute bottom-5 left-8 right-8 flex justify-between font-mono text-xs text-[#646d58]"><span>1584 × 396 PX</span><span>4:1 <span className="ml-4">FIT TO VIEW</span></span></div>
              </div>
              <div className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-t border-[#daddd0] bg-[#f5f6ef] px-5 py-2"><span className="flex items-center gap-2 text-xs text-[#5c6551]"><Icon name="check" />{blueprint.safeLeft} px avatar zone · {blueprint.safeLeft / blueprint.module} grid modules</span><span className="font-mono text-xs text-[#626b56]">44 PX GRID / 22 PX HALF-STEP</span></div>
            </div>
            <div className="mt-7 grid gap-5 md:grid-cols-[1fr_1.1fr]">
              <div className="border-t border-[#d6d9cd] pt-4"><p className="mb-2 text-xs font-medium text-[#626b56]">The thinking behind it</p><p className="max-w-md text-sm leading-6 text-[#58614f]">Precision meets personality. Architectural lines and expressive type — a blueprint for the way you build products.</p></div>
              <div className="border-t border-[#d6d9cd] pt-4"><p className="mb-3 text-xs font-medium text-[#626b56]">Your practice, distilled</p><div className="flex flex-wrap gap-2">{['AI & SaaS', 'Web & desktop', 'Onboarding', 'Pricing & paywalls', 'Admin panels', 'Websites & pitch decks'].map(tag => <span key={tag} className="border border-[#d8dbcf] px-2 py-1 text-xs text-[#59614f]">{tag}</span>)}</div></div>
            </div>
          </section>
          <aside className="min-w-0 self-start border border-[#daddd0] bg-[#fafbf6]">
            <div className="grid grid-cols-2 border-b border-[#daddd0]" role="tablist" aria-label="Banner settings">{['Design', 'Export'].map(item => <button key={item} role="tab" aria-selected={tab === item} onClick={() => setTab(item)} className={`${button} relative min-h-14 text-sm ${tab === item ? 'font-medium text-[#2b3824] after:absolute after:inset-x-5 after:bottom-0 after:h-0.5 after:bg-[#455338]' : 'text-[#69705f] hover:bg-[#f0f2e8]'}`}>{item}</button>)}</div>
            <div className="space-y-6 p-5">
              {tab === 'Design' ? <>
                <div><div className="mb-4 flex items-center justify-between"><h2 className="text-xs font-medium text-[#626b56]">Make it yours</h2><button onClick={() => { setCopy(defaults); setPalette(0); setGuides(true); setTypeface('geist'); notify('Design reset to the original.'); }} aria-label="Reset design" className={`${button} -my-3 flex w-11 items-center justify-center text-[#68715c]`}><Icon name="reset" /></button></div>
                  {([{ key: 'title', label: 'Your title', max: 40 }, { key: 'subtitle', label: 'A little about your approach', max: 65 }] as const).map(field => <label key={field.key} className="mb-4 block last:mb-0"><span className="mb-2 block text-sm text-[#545e49]">{field.label}</span>{field.key === 'title' ? <input maxLength={field.max} value={copy[field.key]} onChange={e => setCopy({ ...copy, [field.key]: e.target.value })} className="min-h-11 w-full border border-[#d4d8c9] bg-[#f7f8f1] px-3 text-sm outline-none focus:border-[#61784d] focus:ring-2 focus:ring-[#61784d]" /> : <textarea rows={2} maxLength={field.max} value={copy[field.key]} onChange={e => setCopy({ ...copy, [field.key]: e.target.value })} className="w-full resize-none border border-[#d4d8c9] bg-[#f7f8f1] px-3 py-2.5 text-sm leading-5 outline-none focus:border-[#61784d] focus:ring-2 focus:ring-[#61784d]" />}</label>)}
                </div>
                <div className="border-t border-[#e0e3d7] pt-5"><h3 className="mb-3 text-sm text-[#545e49]">Colorway <span className="float-right font-mono text-xs text-[#68715c]">{palettes[palette].name}</span></h3><div className="flex gap-3">{palettes.map((color, index) => <button key={color.name} aria-label={`${color.name} colorway`} aria-pressed={palette === index} onClick={() => setPalette(index)} style={{ backgroundColor: color.bg, color: color.fg }} className={`${button} flex h-11 w-11 items-center justify-center border border-[#c8cebc] ${palette === index ? 'outline outline-1 outline-offset-3 outline-[#657450]' : ''}`}>{palette === index ? <Icon name="check" /> : <span className="font-serif text-lg">Aa</span>}</button>)}</div></div>
                <div className="border-t border-[#e0e3d7] pt-5">
                  <h3 className="mb-3 text-sm text-[#545e49]">Banner typeface</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {([['space', 'Space Grotesk'], ['geist', 'Geist Sans']] as const).map(([value, label]) => <button key={value} aria-pressed={typeface === value} onClick={() => setTypeface(value)} className={`${button} border px-3 text-left text-sm ${typeface === value ? 'border-[#667953] bg-[#e8eddf]' : 'border-[#d8dccf] bg-[#f7f8f1]'}`} style={{ fontFamily: value === 'geist' ? "'Geist', sans-serif" : "'Space Grotesk', sans-serif" }}>{label}</button>)}
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-[#e0e3d7] pt-4"><span className="flex items-center gap-2 text-sm text-[#545e49]"><Icon name="grid" />Construction grid</span><button onClick={() => setGuides(!guides)} aria-label="Construction grid" aria-pressed={guides} className={`${button} flex w-11 items-center`}><span className={`flex h-6 w-10 items-center rounded-full p-1 ${guides ? 'bg-[#697c53]' : 'bg-[#c1c7b8]'}`}><span className={`h-4 w-4 rounded-full bg-white transition-transform ${guides ? 'translate-x-4' : ''}`} /></span></button></div>
              </> : <div className="space-y-5"><div><h2 className="text-lg font-medium">Ready for your next chapter.</h2><p className="mt-2 text-sm leading-6 text-[#5e6754]">Export a 2× PNG for crisper type after LinkedIn compression. SVG stays editable and scales beautifully.</p></div><label className="block text-sm">File format<select value={format} onChange={e => setFormat(e.target.value)} className="mt-2 min-h-11 w-full border border-[#d4d8c9] bg-[#f7f8f1] px-3 outline-none focus:ring-2 focus:ring-[#61784d]"><option>PNG</option><option>SVG</option></select></label>{format === 'PNG' && <label className="block text-sm">PNG resolution<select value={bannerScale} onChange={e => setBannerScale(Number(e.target.value))} className="mt-2 min-h-11 w-full border border-[#d4d8c9] bg-[#f7f8f1] px-3 outline-none focus:ring-2 focus:ring-[#61784d]"><option value={2}>2× · 3168 × 792</option><option value={1}>1× · 1584 × 396</option></select></label>}<div className="border border-[#d6ddca] bg-[#edf1e5] p-4 text-sm leading-6 text-[#515e44]">On LinkedIn, open your profile and select the pencil on your cover image to upload your new banner.</div><button onClick={restore} className={`${button} text-sm underline underline-offset-4`}>Restore locally saved design</button></div>}
              <div className="border-t border-[#e0e3d7] pt-5"><button disabled={exporting} onClick={() => download(svgRef.current, 'product-designer-linkedin', format === 'PNG' ? bannerScale : 1)} className={`${button} flex w-full items-center justify-center gap-2 bg-[#34452b] px-4 text-sm text-[#f7f8f0] hover:bg-[#25371d] disabled:cursor-wait`}>{exporting ? 'Preparing your banner…' : 'Download banner'}<Icon name="download" /></button><p className="mt-3 text-center font-mono text-xs text-[#69725e]">{format === 'PNG' && bannerScale === 2 ? '3168 × 792' : '1584 × 396'} px · {format} · Yours to keep</p></div>
            </div>
          </aside>
        </div>
        </>}
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#d8dccf] pt-5 text-xs text-[#626c57]"><span className="flex items-center gap-2"><span className="font-serif text-base">✳</span>A considered first impression.</span><span className="font-medium">Less noise. More you.</span><span>Designed with intention. By you.</span></footer>
      </main>
      {notice && <div role="status" className="fixed bottom-6 left-1/2 z-20 w-max max-w-[90vw] -translate-x-1/2 border border-[#5d704a] bg-[#34452b] px-5 py-3 text-sm text-white shadow-lg">{notice}</div>}
    </div>
  );
}
export default App;
