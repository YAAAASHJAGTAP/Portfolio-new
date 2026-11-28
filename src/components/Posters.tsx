import {useCallback, useEffect, useRef, useState} from 'react';
import {posters} from '../content';
import {easeOutCubic, lerp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';
import {PosterLightbox} from './PosterLightbox';

/**
 * Your three package posters. The section pins; the posters rise from below
 * in a stack, then fan out as you scroll, and their names and prices appear.
 *
 * The heading and the posters each get their own row, and the posters are sized
 * to the height of theirs, so they can never cover the heading.
 */

const SECTION_VH = 260;

export function Posters() {
  const rootRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<HTMLDivElement[]>([]);
  const capRefs = useRef<HTMLParagraphElement[]>([]);
  const [open, setOpen] = useState<{index: number; from: HTMLElement} | null>(null);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    let lastP = -1;
    return onFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) return;
      if (Math.abs(p - lastP) < 0.00005) return;
      lastP = p;

      const narrow = window.innerWidth < 768;
      const rise = easeOutCubic(range(p, 0, 0.3));
      const spread = easeOutCubic(range(p, 0.2, 0.65));
      cardRefs.current.forEach((el, i) => {
        const side = i - 1;
        const x = side * spread * (narrow ? 24 : 27);
        const y = lerp(60, 0, rise) + Math.abs(side) * spread * 1.5;
        const rot = side * spread * 7 + (1 - rise) * side * 4;
        const sc = lerp(0.8, side === 0 ? 1.05 : 1, rise);
        el.style.transform = `translate3d(calc(-50% + ${x}vw), calc(-50% + ${y}vh), 0) rotate(${rot}deg) scale(${sc})`;
        el.style.opacity = String(Math.min(1, rise * 2));
        capRefs.current[i].style.opacity = String(range(p, 0.55, 0.75));
      });
    });
  }, []);

  return (
    <section ref={rootRef} id="posters" aria-labelledby="posters-title" className="relative" style={{height: `${SECTION_VH}svh`}}>
      <div className="sticky top-0 flex h-screen-s flex-col overflow-hidden">
        <div className="shrink-0 px-4 pt-20 text-center sm:px-6 md:pt-24">
          <p className="font-mono text-label text-rec uppercase">{posters.eyebrow}</p>
          <h2 id="posters-title" className="mt-3 font-display text-display font-bold text-white">
            {posters.heading}
          </h2>
        </div>
        {/* The posters' own row: everything below the heading, after a clear gap. */}
        <div className="relative mx-0 mt-8 mb-5 min-h-0 flex-1 [container-type:size] md:mt-10">
        {posters.items.map((it, i) => (
          <div
            key={it.name}
            data-card
            ref={(el) => {
              if (el) cardRefs.current[i] = el;
            }}
            className="absolute top-1/2 left-1/2 w-[min(46vw,15rem,52cqh)] will-change-transform md:w-[min(22vw,19rem,52cqh)]"
            style={{opacity: 0, zIndex: i === 1 ? 2 : 1}}
          >
            <button
              type="button"
              aria-label={`View ${it.name} package poster larger`}
              onClick={(e) => setOpen({index: i, from: e.currentTarget})}
              className="block w-full cursor-zoom-in transition-[filter] duration-300 hover:brightness-110"
            >
              <img src={it.src} alt={it.alt} width={800} height={1200} loading="lazy" decoding="async" className="w-full rounded-[10px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/15" />
            </button>
            <p
              ref={(el) => {
                if (el) capRefs.current[i] = el;
              }}
              className="mt-4 text-center font-mono text-label text-bone/80 uppercase"
              style={{opacity: 0}}
            >
              {it.name} · <span className="text-gold">{it.price}</span>
            </p>
          </div>
        ))}
        </div>
      </div>
      {open && <PosterLightbox src={posters.items[open.index].src} alt={posters.items[open.index].alt} from={open.from} onClose={close} />}
    </section>
  );
}
