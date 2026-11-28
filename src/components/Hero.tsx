import {useEffect, useRef} from 'react';
import {hero} from '../content';
import {clamp, easeOutCubic, lerp, pinProgress, range, smoothstep} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * Hero. One continuous shot, built from layers instead of swapped pictures.
 *
 *   studio at sunset → the overlay camera pops out of the studio camera →
 *   it glides to centre, facing right → it turns from facing right to
 *   facing left while its beam sweeps right to left across one
 *   merged landscape (mountain · city · park) → it ends facing left.
 *
 * Layers, bottom to top, in one 1764×891 stage scaled to cover the screen:
 *
 *   bg       dark hazy background with bokeh (camera removed)
 *   studio   the opening scene; it pushes in towards its camera
 *   dim      darkens the studio as the overlay camera arrives
 *   scenes   ONE merged backdrop, drawn on a canvas, visible only inside the beam
 *   camera   the camera facing right and facing left, both registered on the lens
 *   glow     the beam's light, drawn above the camera so it leaves the lens itself
 *   bloom    a soft flash on the lens
 *
 * The camera sits on a stand that never moves. It turns about a pivot just above
 * the stand, so its lens swings along a semicircle; every camera cut-out is placed
 * with its lens on that point and the beam is drawn from it, so the beam always
 * begins at the lens.
 *
 *   0.00 – 0.26  intro: the studio pushes in, the camera pops out (opaque, under a flash)
 *   0.26 – 0.88  the sweep: beam angle 0° → −180° in one eased pass
 *   0.88 – 1.00  hold on the camera facing left
 *
 * On an upright phone the 1764×891 stage would be cropped hard, so every layer is
 * laid out in screen pixels instead: the camera is sized to the screen's width,
 * the lens travels a short arc low down, and the scenery pans across the space
 * above it inside a wider beam.
 *
 * Progress is damped a little so the motion stays smooth whatever the scroll
 * input does, and snaps when the page jumps (a nav click), so nothing replays.
 * Everything is written straight to the DOM from the shared scroll loop.
 */

const STAGE_VH = 600;
const FPS = 24;
const IMG = {w: 1764, h: 891};
/** The beam canvases draw at two thirds of stage size; the beam is soft, so it costs nothing. */
const CS = 2 / 3;

/** The camera facing right and facing left, each with the lens point it is anchored on. */
const SPRITES = [
  {src: '/hero/cam-p1.webp', w: 801, h: 545, lx: 577, ly: 285},
  {src: '/hero/cam-p5.webp', w: 801, h: 545, lx: 224, ly: 285},
] as const;
/** Beam angles over which the camera rolls about its own lens axis, passing the top of the arc. */
const ROLL_FROM = 62;
const ROLL_TO = 118;
/** How thin the roll gets at the very top, where the two pictures change places. */
const ROLL_MIN = 0.34;

/** The studio camera's lens in the studio image. */
const STUDIO_LENS = {x: 350, y: 320};
/** The fixed point the camera turns about, on the landscape stage, and its size there. */
const PIVOT = {x: 882, y: 545};
const CAM_SCALE = 0.8;
/** In the cut-out: lens distance from the pivot, and the pivot's height above the stand head. */
const REACH = 217;
const HEAD_DROP = 152;
/** Cuts off the blurred reflection under the camera, so it sits cleanly on the stand. */
const CUT = 'linear-gradient(to bottom, #000 80.4%, transparent 82%)';

/** Beam angle (screen degrees: 0 = right, −90 = up, −180 = left) at each headline spot. */
const PHI = [0, -27, -90, -139, -180];

/** The tripod: head plate, centre column and three braced legs. Its top centre is (200, 0). */
function Stand() {
  return (
    <svg width="400" height="330" viewBox="0 0 400 330" fill="none">
      <defs>
        <linearGradient id="stand-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0b0b0c" />
          <stop offset="0.28" stopColor="#4a3a28" />
          <stop offset="0.5" stopColor="#1c1b1b" />
          <stop offset="0.8" stopColor="#6b4a24" />
          <stop offset="1" stopColor="#0b0b0c" />
        </linearGradient>
        <linearGradient id="stand-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.7" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="stand-mask">
          <rect width="400" height="330" fill="url(#stand-fade)" />
        </mask>
      </defs>
      <g mask="url(#stand-mask)">
        {/* Legs, behind the hub: two out to the sides and one towards the viewer. */}
        <path d="M184 92 70 330M216 92 330 330" stroke="#17161a" strokeWidth="17" strokeLinecap="round" />
        <path d="M181 92 67 330M213 92 327 330" stroke="#8a6330" strokeOpacity="0.55" strokeWidth="2.5" />
        <path d="M200 96V330" stroke="#222024" strokeWidth="20" />
        <path d="M194 96V330" stroke="#8a6330" strokeOpacity="0.5" strokeWidth="2.5" />
        <path d="M126 214 200 188 274 214" stroke="#2a272a" strokeWidth="6" />
        {/* Centre column, hub, and the head the camera rests on. */}
        <rect x="186" y="26" width="28" height="68" fill="url(#stand-metal)" />
        <rect x="170" y="80" width="60" height="24" rx="8" fill="url(#stand-metal)" />
        <ellipse cx="200" cy="30" rx="40" ry="15" fill="url(#stand-metal)" />
        <rect x="128" y="0" width="144" height="19" rx="6" fill="url(#stand-metal)" />
        <path d="M134 1.5h132" stroke="#f0b429" strokeOpacity="0.55" strokeWidth="1.5" />
        {/* Pan handle and locking knobs. */}
        <path d="M232 32 316 82" stroke="#1d1c1f" strokeWidth="9" strokeLinecap="round" />
        <path d="M296 70 320 84" stroke="#0e0e10" strokeWidth="14" strokeLinecap="round" />
        <circle cx="164" cy="32" r="9" fill="#17161a" stroke="#8a6330" strokeOpacity="0.7" />
        <circle cx="200" cy="92" r="6" fill="#f0b429" fillOpacity="0.7" />
      </g>
    </svg>
  );
}

/** Headline spot at each of those angles: centre as a fraction of the screen, plus scale. */
const KF = [
  {x: 0.503, y: 0.254, s: 1},
  {x: 0.27, y: 0.27, s: 0.72},
  {x: 0.19, y: 0.4, s: 0.55},
  {x: 0.769, y: 0.388, s: 0.61},
  {x: 0.503, y: 0.254, s: 1},
];
/** On a phone the headline stays centred near the top. */
const KF_NARROW = [
  {x: 0.5, y: 0.26, s: 1},
  {x: 0.5, y: 0.23, s: 0.85},
  {x: 0.5, y: 0.23, s: 0.85},
  {x: 0.5, y: 0.23, s: 0.85},
  {x: 0.5, y: 0.26, s: 1},
];

const pad = (n: number) => String(Math.floor(n)).padStart(2, '0');
const LETTERS = Array.from(hero.title);
const DEG = Math.PI / 180;

/** The drawing surface: size in layout units, and the canvas pixels per unit. */
type View = {w: number; h: number; k: number};

/**
 * Draws a soft wedge of light from (ax, ay) aimed at `theta`. With an image, the wedge
 * reveals that image (placed at `dest`); without, it is the beam's gold light.
 */
function drawWedge(ctx: CanvasRenderingContext2D, view: View, ax: number, ay: number, theta: number, half: number, soft: number, source: CanvasImageSource | null, dest?: [number, number, number, number]) {
  ctx.setTransform(view.k, 0, 0, view.k, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, view.w, view.h);
  if (source) {
    ctx.drawImage(source, ...(dest ?? [0, 0, view.w, view.h]));
  } else {
    const g = ctx.createRadialGradient(ax, ay, 0, ax, ay, Math.max(view.h * 1.4, view.w * 0.75));
    g.addColorStop(0, 'rgba(255,205,120,0.9)');
    g.addColorStop(0.2, 'rgba(255,165,60,0.45)');
    g.addColorStop(0.45, 'rgba(255,140,40,0.18)');
    g.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  ctx.globalCompositeOperation = 'destination-in';
  if (typeof ctx.createConicGradient === 'function') {
    const c = ctx.createConicGradient((theta - half - soft) * DEG, ax, ay);
    c.addColorStop(0, 'rgba(0,0,0,0)');
    c.addColorStop(soft / 360, '#000');
    c.addColorStop((soft + 2 * half) / 360, '#000');
    c.addColorStop((2 * soft + 2 * half) / 360, 'rgba(0,0,0,0)');
    c.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, view.w, view.h);
  } else {
    // Older browsers: a hard-edged wedge.
    const R = 4000;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + R * Math.cos((theta - half) * DEG), ay + R * Math.sin((theta - half) * DEG));
    ctx.lineTo(ax + R * Math.cos((theta + half) * DEG), ay + R * Math.sin((theta + half) * DEG));
    ctx.closePath();
    ctx.fillStyle = '#000';
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
}

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const standRef = useRef<HTMLDivElement>(null);
  const studioRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const scenesRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLCanvasElement>(null);
  const spriteRefs = useRef<HTMLImageElement[]>([]);
  const bloomRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const letterRefs = useRef<HTMLSpanElement[]>([]);
  const hudRef = useRef<HTMLDivElement>(null);
  const tcRef = useRef<HTMLParagraphElement>(null);
  const isoRef = useRef<HTMLSpanElement>(null);
  const shutRef = useRef<HTMLSpanElement>(null);
  const fRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    // Decode every picture up front so nothing hitches the first time it appears.
    root.querySelectorAll('img').forEach((img) => {
      img.decode().catch(() => {});
    });
    const backdrop = new Image();
    backdrop.decoding = 'async';
    let backdropReady = false;
    let dirty = true;
    backdrop.onload = () => {
      backdropReady = true;
      dirty = true;
    };
    backdrop.src = '/hero/scenes.jpg';
    const scenesCtx = scenesRef.current!.getContext('2d')!;
    const glowCtx = glowRef.current!.getContext('2d')!;

    let ps = -1; // damped progress
    let lastDrawn = -2;
    let lastW = 0;
    let lastH = 0;
    let lastT = 0;

    const off = onFrame((time) => {
      const {p: target, rect, vh} = pinProgress(root);
      if (rect.bottom < 0) return;
      const dt = lastT ? Math.min(0.05, (time - lastT) / 1000) : 1 / 60;
      lastT = time;
      // Smooth the progress a little; snap if the page jumped (nav click, anchor).
      if (ps < 0 || Math.abs(target - ps) > 0.1) ps = target;
      else {
        ps += (target - ps) * (1 - Math.exp(-dt * 9));
        if (Math.abs(target - ps) < 0.00003) ps = target;
      }
      const p = ps;
      const W = window.innerWidth;
      if (Math.abs(p - lastDrawn) < 0.00002 && W === lastW && vh === lastH && !dirty) return;
      lastDrawn = p;
      lastW = W;
      lastH = vh;
      dirty = false;

      // ---- Timeline -------------------------------------------------------
      // Intro: the studio pushes in towards its camera and tilts up a touch; the overlay
      // camera pops out of it (opaque, under a flash), turns to face us and glides to centre.
      const zoom = 1 + 0.73 * easeOutCubic(range(p, 0, 0.14));
      const tilt = -5 * easeOutCubic(range(p, 0, 0.1));
      const studioOpacity = 1 - smoothstep(range(p, 0.1, 0.2));
      const dim = 0.6 * smoothstep(range(p, 0.03, 0.1)) * (1 - smoothstep(range(p, 0.1, 0.2)));
      const camOpacity = smoothstep(range(p, 0.097, 0.103));
      const intro = p < 0.26;
      const glide = smoothstep(range(p, 0.1, 0.26));
      const settle = smoothstep(range(p, 0.1, 0.22));
      const introRot = tilt * (1 - settle);
      const introSquash = lerp(0.86, 1, settle);

      // The sweep: one eased pass for the beam's angle.
      const q = range(p, 0.26, 0.88);
      const qe = 0.5 * q + 0.5 * smoothstep(q);
      const theta = -180 * qe;
      const s = -theta / 180;
      // Upright phone: layers are in screen pixels. Otherwise: the scaled stage.
      const portrait = W < 900 && vh > W;
      const fit = Math.max(W / IMG.w, vh / IMG.h);
      // How big the camera cut-outs are, in the units the layers use, and where it turns.
      const camFit = portrait ? Math.min((W * 0.46) / 441, (vh * 0.3) / 545) : CAM_SCALE;
      const pivot = portrait ? {x: W / 2, y: vh * 0.7} : PIVOT;
      const camScale = portrait ? camFit * lerp(1.15, 1, glide) : lerp(Math.min(1, 0.578 * zoom), camFit, glide);
      // Where the studio camera's lens is on a phone screen.
      const studioX = clamp(W / 2 - STUDIO_LENS.x * fit, W - IMG.w * fit, 0) + STUDIO_LENS.x * fit;
      const studioY = (vh - IMG.h * fit) / 2 + STUDIO_LENS.y * fit;
      // The lens swings on a semicircle about the fixed pivot; the beam leaves from it.
      const reach = REACH * camFit;
      const lensX = pivot.x + reach * Math.cos(theta * DEG);
      const lensY = pivot.y + reach * Math.sin(theta * DEG);
      const ax = intro ? lerp(portrait ? studioX : STUDIO_LENS.x, pivot.x + reach, glide) : lensX;
      const ay = intro ? lerp(portrait ? studioY : STUDIO_LENS.y, pivot.y, glide) : lensY;
      const beam = range(q, 0, 0.07) * (1 - range(q, 0.93, 1));

      // ---- Stage: scaled to cover the screen, or laid out 1:1 on a phone ------
      const view: View = portrait ? {w: W, h: vh, k: 1} : {w: IMG.w, h: IMG.h, k: CS};
      const ox = portrait ? 0 : (W - IMG.w * fit) / 2;
      const oy = portrait ? 0 : (vh - IMG.h * fit) / 2;
      stageRef.current!.style.transform = portrait ? 'none' : `translate3d(${ox}px, ${oy}px, 0) scale(${fit})`;
      for (const el of [stageRef.current!, bgRef.current!, dimRef.current!, scenesRef.current!, glowRef.current!]) {
        el.style.width = `${view.w}px`;
        el.style.height = `${view.h}px`;
      }
      bgRef.current!.style.objectFit = 'cover';
      for (const canvas of [scenesRef.current!, glowRef.current!]) {
        const cw = Math.round(view.w * view.k);
        const ch = Math.round(view.h * view.k);
        if (canvas.width !== cw || canvas.height !== ch) {
          canvas.width = cw;
          canvas.height = ch;
        }
      }

      // ---- Layers ---------------------------------------------------------
      const studio = studioRef.current!;
      studio.style.opacity = String(studioOpacity);
      studio.style.transformOrigin = portrait ? '0 0' : `${STUDIO_LENS.x}px ${STUDIO_LENS.y}px`;
      studio.style.transform = portrait
        ? `translate(${studioX}px, ${studioY}px) rotate(${tilt}deg) scale(${zoom * fit}) translate(${-STUDIO_LENS.x}px, ${-STUDIO_LENS.y}px)`
        : `rotate(${tilt}deg) scale(${zoom})`;
      dimRef.current!.style.opacity = String(dim);

      // The beam: the merged backdrop and the gold light, both drawn from the lens.
      scenesRef.current!.style.opacity = String(beam);
      glowRef.current!.style.opacity = String(beam * (portrait ? 0.42 : 0.75));
      // Solid on a phone, so the scenery keeps its colour; blended into the haze elsewhere.
      scenesRef.current!.style.mixBlendMode = portrait ? 'normal' : 'screen';
      titleRef.current!.style.filter = portrait ? 'drop-shadow(0 2px 10px rgb(0 0 0 / 0.95))' : '';
      if (beam > 0 && backdropReady) {
        if (portrait) {
          // The panorama fills the height above the lens and pans with the beam,
          // from the park (right), through the city, to the mountain (left).
          const height = pivot.y - reach * 0.6;
          const width = (height * IMG.w) / IMG.h;
          // The reveal stays aimed upwards, so the whole picture shows even when the beam is low.
          const aim = clamp(theta, -122, -58);
          drawWedge(scenesCtx, view, ax, ay, aim, 66, 24, backdrop, [(W - width) * (1 - s), 0, width, height]);
          // Fade the bottom edge into the haze behind the camera.
          const fade = scenesCtx.createLinearGradient(0, height * 0.55, 0, height);
          fade.addColorStop(0, '#000');
          fade.addColorStop(1, 'rgba(0,0,0,0)');
          scenesCtx.globalCompositeOperation = 'destination-in';
          scenesCtx.fillStyle = fade;
          scenesCtx.fillRect(0, 0, view.w, view.h);
          scenesCtx.globalCompositeOperation = 'source-over';
          drawWedge(glowCtx, view, ax, ay, theta, 18, 18, null);
        } else {
          drawWedge(scenesCtx, view, ax, ay, theta, 26, 10, backdrop);
          drawWedge(glowCtx, view, ax, ay, theta, 15, 9, null);
        }
      }

      // The stand arrives with the camera and then never moves.
      const stand = standRef.current!;
      stand.style.opacity = String(smoothstep(range(p, 0.17, 0.26)));
      stand.style.transform = `translate3d(${pivot.x - 200 * camFit}px, ${pivot.y + HEAD_DROP * camFit}px, 0) scale(${camFit})`;

      // The original camera photo, turned about its lens so it always points straight along
      // the beam. At the top of the arc it rolls over about its own lens axis. Only one
      // picture is ever on screen: no blending and no blur.
      const d = -theta;
      const roll = range(d, ROLL_FROM, ROLL_TO);
      const thin = Math.max(ROLL_MIN, Math.abs(Math.cos(Math.PI * roll)));
      SPRITES.forEach((sp, k) => {
        const el = spriteRefs.current[k];
        const shown = k === 0 ? d <= 90 : d > 90;
        el.style.opacity = shown ? String(k === 0 ? camOpacity : 1) : '0';
        if (!shown) return;
        const rot = k === 0 ? theta + introRot : theta + 180;
        const sc = k === 0 ? camScale : camFit;
        const sx = k === 0 ? introSquash : 1;
        el.style.transform = `translate3d(${ax - sp.lx}px, ${ay - sp.ly}px, 0) rotate(${rot}deg) scale(${sx * sc}, ${sc * thin})`;
      });

      // The light at the lens: a flash at the pop-in, then the source of the beam.
      const pop = intro ? Math.sin(Math.PI * range(p, 0.06, 0.14)) : 0;
      const bloom = clamp(0.4 * beam + 0.95 * pop);
      bloomRef.current!.style.opacity = String(bloom);
      bloomRef.current!.style.transform = `translate3d(${ax - 350}px, ${ay - 350}px, 0) scale(${(intro ? 1 + 1.6 * pop : 0.45) * (portrait ? camFit * 1.4 : 1)})`;

      // ---- Prompt, headline, HUD -------------------------------------------
      const cue = range(p, 0, 0.06);
      veilRef.current!.style.opacity = String(1 - cue);
      veilRef.current!.style.transform = `translate3d(0, ${-cue * 6}vh, 0)`;

      const kf = W < 768 ? KF_NARROW : KF;
      let f = 4;
      for (let i = 0; i < 4; i++) {
        if (theta >= PHI[i + 1]) {
          f = i + (PHI[i] - theta) / (PHI[i] - PHI[i + 1]);
          break;
        }
      }
      const i0 = Math.min(kf.length - 2, Math.floor(f));
      const fr = clamp(f - i0);
      const k = {x: lerp(kf[i0].x, kf[i0 + 1].x, fr), y: lerp(kf[i0].y, kf[i0 + 1].y, fr), s: lerp(kf[i0].s, kf[i0 + 1].s, fr)};
      titleRef.current!.style.transform = `translate3d(${k.x * W}px, ${k.y * vh}px, 0) translate(-50%, -50%) scale(${k.s})`;

      const lead = easeOutCubic(range(p, 0.16, 0.24));
      leadRef.current!.style.opacity = String(lead);
      leadRef.current!.style.filter = lead < 0.99 ? `blur(${(1 - lead) * 8}px)` : '';
      const tRaw = range(p, 0.18, 0.28);
      LETTERS.forEach((_, i) => {
        const li = easeOutCubic(clamp((tRaw * (LETTERS.length + 4) - i) / 4));
        const el = letterRefs.current[i];
        el.style.opacity = String(li);
        el.style.transform = `translate3d(0, ${(1 - li) * 0.6}em, 0)`;
        el.style.filter = li < 0.99 ? `blur(${(1 - li) * 8}px)` : '';
      });

      hudRef.current!.style.opacity = String(range(p, 0.26, 0.33) * (1 - range(p, 0.8, 0.88)));
      const frames = p * 90 * FPS;
      tcRef.current!.textContent = `${pad(frames / (3600 * FPS))}:${pad((frames / (60 * FPS)) % 60)}:${pad((frames / FPS) % 60)}:${pad(frames % FPS)}`;
      isoRef.current!.textContent = String(Math.round(lerp(100, 1600, p) / 50) * 50);
      shutRef.current!.textContent = `1/${Math.round(lerp(48, 500, p))}`;
      fRef.current!.textContent = `f/${lerp(1.8, 8, p).toFixed(1)}`;
    });
    return off;
  }, []);

  const layer = 'absolute top-0 left-0 block max-w-none will-change-transform';

  return (
    <section id="top" ref={rootRef} aria-label="Intro" className="relative" style={{height: `${STAGE_VH}svh`}}>
      <div className="sticky top-0 h-screen-s overflow-hidden bg-ink">
        {/* The stage: every layer shares one 1764×891 coordinate space, scaled to cover the screen. */}
        <div ref={stageRef} aria-hidden="true" className="absolute top-0 left-0 origin-top-left isolate will-change-transform" style={{width: IMG.w, height: IMG.h}}>
          <img ref={bgRef} src="/hero/bg.jpg" alt="" width={IMG.w} height={IMG.h} decoding="async" className={layer} />

          {/* The opening scene: a film studio at sunset. */}
          <div ref={studioRef} className={layer} style={{width: IMG.w, height: IMG.h, transformOrigin: `${STUDIO_LENS.x}px ${STUDIO_LENS.y}px`}}>
            <img src="/hero/studio.jpg" alt="" width={IMG.w} height={IMG.h} decoding="async" fetchPriority="high" className="block max-w-none" />
          </div>
          <div ref={dimRef} className={`${layer} bg-black`} style={{width: IMG.w, height: IMG.h, opacity: 0}} />

          {/* One merged backdrop, drawn through the beam's wedge. */}
          <canvas ref={scenesRef} width={Math.round(IMG.w * CS)} height={Math.round(IMG.h * CS)} className={`${layer} mix-blend-screen`} style={{width: IMG.w, height: IMG.h, opacity: 0}} />

          <div ref={standRef} className={`${layer} origin-top-left`} style={{opacity: 0}}>
            <Stand />
          </div>

          {/* The camera: both pictures registered on the lens. */}
          {SPRITES.map((sp, i) => (
            <img
              key={sp.src}
              ref={(el) => {
                if (el) spriteRefs.current[i] = el;
              }}
              src={sp.src}
              alt=""
              width={sp.w}
              height={sp.h}
              decoding="async"
              fetchPriority={i === 0 ? 'high' : 'auto'}
              className={layer}
              style={{opacity: 0, transformOrigin: `${sp.lx}px ${sp.ly}px`, maskImage: CUT, WebkitMaskImage: CUT}}
            />
          ))}

          {/* The beam's light, above the camera, so it leaves the lens itself. */}
          <canvas ref={glowRef} width={Math.round(IMG.w * CS)} height={Math.round(IMG.h * CS)} className={`${layer} mix-blend-screen`} style={{width: IMG.w, height: IMG.h, opacity: 0}} />

          <div ref={bloomRef} className={`${layer} mix-blend-screen`} style={{width: 700, height: 700, opacity: 0, background: 'radial-gradient(closest-side, rgba(255,210,125,1), rgba(255,150,50,0.3) 50%, transparent)'}} />
        </div>

        {/* The headline: a serif lead line over a heavy sans title. It glides between spots. */}
        <div ref={titleRef} className="pointer-events-none absolute top-0 left-0 w-max text-center will-change-transform">
          <p ref={leadRef} aria-hidden="true" className="bg-gradient-to-r from-[#f2d9b8] via-white to-white/40 bg-clip-text font-serif text-[clamp(2rem,5.6vw,6.5rem)] leading-[1.05] whitespace-nowrap text-transparent" style={{opacity: 0}}>
            {hero.lead}
          </p>
          <h1 aria-label={`${hero.lead} ${hero.title}`} className="-mt-[0.1em] font-display text-[clamp(2.75rem,9.4vw,10.5rem)] leading-[0.95] font-extrabold tracking-[-0.025em] whitespace-nowrap text-white [text-shadow:0_0_60px_rgb(255_200_140/0.25)]">
            {LETTERS.map((ch, i) => (
              <span
                key={i}
                aria-hidden="true"
                ref={(el) => {
                  if (el) letterRefs.current[i] = el;
                }}
                className="inline-block will-change-transform"
                style={{opacity: 0}}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
          </h1>
        </div>

        {/* Soft vignette. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{background: 'radial-gradient(130% 100% at 50% 55%, transparent 55%, rgba(5,5,6,0.65))'}} />

        {/* The scroll prompt, over the studio. */}
        <div ref={veilRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute top-1/2 left-1/2 h-[42vh] w-[min(70vw,46rem)] -translate-x-1/2 -translate-y-1/2" style={{background: 'radial-gradient(closest-side, rgba(5,5,6,0.6), transparent)'}} />
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
            <p className="font-mono text-label text-bone/80 uppercase">{hero.kicker}</p>
            <p className="mt-3 font-display text-[1rem] font-semibold tracking-[0.3em] text-white/90 uppercase" style={{marginRight: '-0.3em'}}>
              Scroll to roll
            </p>
            <span aria-hidden="true" className="mt-6 inline-block animate-bounce text-bone/70 motion-reduce:animate-none">
              ↓
            </span>
          </div>
        </div>

        {/* Camera HUD. */}
        <div ref={hudRef} aria-hidden="true" className="pointer-events-none absolute inset-4 font-mono text-[0.625rem] tracking-[0.12em] text-bone/80 uppercase sm:inset-6 md:text-label" style={{opacity: 0}}>
          <div className="brackets absolute inset-0 text-bone/40" />
          <div className="absolute top-16 left-3 space-y-1 md:top-20 md:left-4">
            <p className="flex items-center gap-2">
              <span className="size-2 animate-pulse rounded-full bg-rec motion-reduce:animate-none" /> REC
            </p>
            <p ref={tcRef} className="tabular-nums">00:00:00:00</p>
          </div>
          <div className="absolute top-16 right-3 space-y-1 text-right md:top-20 md:right-4">
            <p>
              ISO <span ref={isoRef} className="text-gold">100</span>
            </p>
            <p>
              <span ref={shutRef} className="text-gold">1/48</span> · <span ref={fRef} className="text-gold">f/1.8</span>
            </p>
          </div>
          <div className="absolute bottom-3 left-3 md:bottom-4 md:left-4">{hero.base}</div>
          <div className="absolute right-3 bottom-3 flex items-center gap-2 max-sm:hidden md:right-4 md:bottom-4">
            Scroll <span className="inline-block animate-bounce motion-reduce:animate-none">↓</span>
          </div>
        </div>
      </div>
    </section>
  );
}
