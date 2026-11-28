import {useEffect, useRef} from 'react';
import {editSuite, reel} from '../content';
import {useReveals} from '../hooks/useReveals';
import {clamp} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * An editing desk: the work laid out on a timeline with a playhead that scrubs
 * as you scroll, and three colour-grading wheels.
 */

const FPS = 24;
const pad = (n: number) => String(Math.floor(n)).padStart(2, '0');

/** Relative clip lengths on the video track. */
const LENGTHS = [16, 11, 13, 18, 14, 12, 16];
const WAVE = Array.from({length: 90}, (_, i) => 18 + Math.abs(Math.sin(i * 0.9) * 46 + Math.sin(i * 0.23) * 34));
const WHEELS = [
  {name: 'Lift', x: -18, y: 14},
  {name: 'Gamma', x: 8, y: -10},
  {name: 'Gain', x: 20, y: -18},
];

export function EditSuite() {
  const ref = useReveals<HTMLElement>();
  const deskRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let last = -1;
    return onFrame(() => {
      const desk = deskRef.current;
      if (!desk) return;
      const r = desk.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp((vh - r.top) / (vh + r.height * 0.4));
      if (p === last) return;
      last = p;
      headRef.current!.style.transform = `translate3d(${p * 100}%, 0, 0)`;
      const f = p * 60 * FPS;
      tcRef.current!.textContent = `00:${pad(f / (60 * FPS))}:${pad((f / FPS) % 60)}:${pad(f % FPS)}`;
    });
  }, []);

  const track = 'grid grid-cols-[2.5rem_1fr] items-stretch gap-2';
  const label = 'flex items-center font-mono text-[0.625rem] tracking-[0.12em] text-bone/50';

  return (
    <section ref={ref} aria-labelledby="edit-title" className="relative px-4 py-24 sm:px-6 md:px-[6vw] md:py-36">
      <div data-reveal>
        <p className="font-mono text-label text-rec uppercase">{editSuite.eyebrow}</p>
        <h2 id="edit-title" className="mt-4 font-display text-display font-bold text-white">
          {editSuite.heading}
        </h2>
        <p className="mt-5 max-w-[34rem] text-body text-bone/75">{editSuite.body}</p>
      </div>

      <div ref={deskRef} data-reveal aria-hidden="true" className="mt-12 overflow-hidden rounded-[16px] bg-ink-2/80 ring-1 ring-white/12 backdrop-blur-sm md:mt-16">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 font-mono text-label text-bone/60 uppercase">
          <span className="flex items-center gap-2">
            <span className="size-2 animate-pulse rounded-full bg-rec motion-reduce:animate-none" /> Timeline
          </span>
          <span ref={tcRef} className="text-gold tabular-nums">00:00:00:00</span>
          <span className="max-sm:hidden">{FPS} fps · 4:2:2</span>
        </div>

        <div className="space-y-2 p-3 sm:p-4">
          <div className="relative space-y-2">
            <div className={track}>
              <span className={label}>V2</span>
              <div className="flex h-7 gap-1">
                {editSuite.titles.map((t, i) => (
                  <span key={t} className="truncate rounded-[3px] bg-gold/20 px-1 font-mono text-[0.625rem] leading-7 text-gold sm:px-2 uppercase ring-1 ring-gold/30" style={{width: '26%', marginLeft: i ? '6%' : '2%'}}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className={track}>
              <span className={label}>V1</span>
              <div className="flex h-16 gap-1 md:h-24">
                {reel.items.map((item, i) => (
                  <span key={item.video} className="min-w-0 rounded-[4px] bg-cover bg-center ring-1 ring-white/20" style={{flexGrow: LENGTHS[i % LENGTHS.length], flexBasis: 0, backgroundImage: `url(${item.poster})`}} />
                ))}
              </div>
            </div>
            <div className={track}>
              <span className={label}>A1</span>
              <div className="flex h-12 items-center justify-between rounded-[4px] bg-[#1eaabe]/12 px-1 ring-1 ring-[#1eaabe]/30">
                {WAVE.map((h, i) => (
                  <span key={i} className={`w-px bg-[#5fd6e6]/80 sm:w-[2px] ${i % 2 ? 'max-sm:hidden' : ''}`} style={{height: `${Math.min(92, h)}%`}} />
                ))}
              </div>
            </div>

            {/* The playhead, over the tracks only (not their labels). */}
            <div className="pointer-events-none absolute inset-y-0 right-0 left-12">
              <div ref={headRef} className="absolute inset-0 will-change-transform">
                <span className="absolute -top-1 bottom-0 left-0 w-[2px] bg-rec shadow-[0_0_14px_2px_rgb(255_77_46/0.7)]" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 border-t border-white/10 px-4 py-6 md:py-8">
          {WHEELS.map((w) => (
            <div key={w.name} className="flex flex-col items-center gap-3">
              <span className="grade-wheel relative block aspect-square w-[min(100%,7.5rem)] rounded-full">
                <span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white" style={{left: `${50 + w.x}%`, top: `${50 + w.y}%`}} />
              </span>
              <span className="font-mono text-label text-bone/60 uppercase">{w.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
