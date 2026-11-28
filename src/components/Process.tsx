import {useEffect, useRef, useState} from 'react';
import {process} from '../content';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * Brief to delivery, drawn as an edit timeline. The section pins while the
 * line inks itself across five stops and a playhead rides its tip; the day
 * counter ticks up with it. Everything is a function of one scroll progress.
 */

const SECTION_VH = 380;
const WINDOW = [0.06, 0.92] as const;
const TOTAL_DAYS = 14;

const XS = [100, 350, 600, 850, 1100];
const PATH = 'M100 150 C 225 70, 225 70, 350 150 S 475 230, 600 150 S 725 70, 850 150 S 975 230, 1100 150';

export function Process() {
  const rootRef = useRef<HTMLElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const nodeRefs = useRef<SVGCircleElement[]>([]);
  const dayRef = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    let lastP = -1;
    let current = 0;
    return onFrame(() => {
      const root = rootRef.current;
      const line = lineRef.current;
      if (!root || !line) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const k = range(p, ...WINDOW);
      const s = clamp(Math.round(k * (XS.length - 1)), 0, XS.length - 1);
      if (s !== current) {
        current = s;
        setStep(s);
      }
      line.style.strokeDashoffset = String(1 - k);
      const pt = line.getPointAtLength(line.getTotalLength() * k);
      headRef.current!.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
      nodeRefs.current.forEach((n, i) => {
        const on = k * (XS.length - 1) >= i - 0.001;
        n.style.fill = on ? '#ff4d2e' : '#0a0a0b';
        n.style.stroke = on ? '#ff4d2e' : 'rgba(233,230,223,0.4)';
      });
      dayRef.current!.textContent = String(Math.round(k * TOTAL_DAYS)).padStart(2, '0');
    });
  }, []);

  const current = process.steps[step];

  return (
    <section ref={rootRef} id="process" aria-labelledby="process-title" className="relative" style={{height: `${SECTION_VH}svh`}}>
      <div className="sticky top-0 flex h-screen-s flex-col overflow-hidden px-4 pt-20 pb-8 sm:px-6 md:px-[6vw] md:pt-24">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-label text-rec uppercase">{process.eyebrow}</p>
            <h2 id="process-title" className="mt-3 max-w-[22ch] font-display text-display font-bold text-white">
              {process.heading}
            </h2>
          </div>
          <p className="font-mono text-label text-bone/60 uppercase" aria-live="off">
            Day <span ref={dayRef} className="text-white tabular-nums">00</span> / {TOTAL_DAYS}
          </p>
        </div>

        <div className="relative flex min-h-0 flex-1 items-center">
          <svg viewBox="0 0 1200 300" className="h-auto max-h-full w-full" role="img" aria-label="A timeline from brief to delivery in five stages.">
            {/* Frame ticks, like a timeline ruler. */}
            <g stroke="#e9e6df" strokeOpacity="0.18">
              {Array.from({length: 61}, (_, i) => (
                <line key={i} x1={100 + i * (1000 / 60)} x2={100 + i * (1000 / 60)} y1={270} y2={i % 5 === 0 ? 250 : 260} />
              ))}
            </g>
            <path d={PATH} fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="1.5" strokeDasharray="3 6" />
            <path ref={lineRef} d={PATH} pathLength={1} fill="none" stroke="#ff4d2e" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset="1" />
            {XS.map((x, i) => (
              <circle
                key={i}
                ref={(el) => {
                  if (el) nodeRefs.current[i] = el;
                }}
                cx={x}
                cy={150}
                r="9"
                fill="#0a0a0b"
                stroke="rgba(233,230,223,0.4)"
                strokeWidth="2"
              />
            ))}
            <g fontFamily="JetBrains Mono, monospace" fontSize="13" letterSpacing="2" fill="#8d8a84" textAnchor="middle">
              {process.steps.map((s, i) => (
                <text key={s.title} x={XS[i]} y={210 + (i % 2 === 0 ? 0 : -110)}>
                  {s.title.toUpperCase()}
                </text>
              ))}
            </g>
            <g ref={headRef} transform="translate(100 150)">
              <line y1="-60" y2="110" stroke="#f0b429" strokeWidth="1.5" />
              <path d="M-8 -60 H8 L0 -48 Z" fill="#f0b429" />
            </g>
          </svg>
        </div>

        <div className="grid gap-4 border-t border-white/10 pt-5 md:grid-cols-[auto_1fr_auto] md:items-end md:gap-10">
          <p className="font-mono text-label text-rec uppercase">
            {current.day} · Stage {step + 1}/{process.steps.length}
          </p>
          <div key={step} className="animate-[step-in_0.6s_cubic-bezier(0.2,0.7,0.1,1)]" aria-live="polite">
            <h3 className="font-display text-[1.25rem] font-semibold text-white md:text-[1.5rem]">{current.title}</h3>
            <p className="mt-1.5 max-w-[40rem] text-body text-bone/70">{current.body}</p>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {process.steps.map((_, i) => (
              <span key={i} className={`h-1 w-8 rounded-full transition-colors duration-500 ${i <= step ? 'bg-rec' : 'bg-white/15'}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
