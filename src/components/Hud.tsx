import {useEffect, useRef} from 'react';
import {nav} from '../content';
import {clamp} from '../lib/math';
import {onFrame, scrollToHash} from '../lib/scroll';

/**
 * The page's heads-up display: a gold progress line along the top, a section
 * rail down the right edge, a camera viewfinder (frame corners, running
 * timecode and scene number) once past the opening shot, and the pointer tilt
 * for any element marked `data-tilt`. Everything is written straight to the DOM.
 */
const pad = (n: number) => String(Math.floor(n)).padStart(2, '0');

export function Hud() {
  const barRef = useRef<HTMLSpanElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const finderRef = useRef<HTMLDivElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const sceneRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
    let tilted: HTMLElement | null = null;
    let lastY = -1;
    let current = '';

    const level = () => {
      if (tilted) tilted.style.rotate = '';
      tilted = null;
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target as HTMLElement;
      const card = target.closest<HTMLElement>('[data-tilt]');
      if (card !== tilted) level();
      if (!card) return;
      tilted = card;
      const r = card.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      const amount = Math.hypot(dx, dy);
      card.style.rotate = `${-dy} ${dx} 0 ${(amount * 9).toFixed(2)}deg`;
    };

    if (fine) {
      window.addEventListener('pointermove', move, {passive: true});
      document.documentElement.addEventListener('pointerleave', level);
    }

    const off = onFrame(() => {
      const y = window.scrollY;
      if (y === lastY) return;
      lastY = y;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      barRef.current!.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;

      // The viewfinder takes over after the opening shot and clears before the footer.
      const hero = document.querySelector('#top');
      const footer = document.querySelector('footer');
      const past = !!hero && hero.getBoundingClientRect().bottom < window.innerHeight * 0.4;
      const atEnd = !!footer && footer.getBoundingClientRect().top < window.innerHeight;
      finderRef.current!.style.opacity = past && !atEnd ? '1' : '0';
      const frames = y / 12;
      tcRef.current!.textContent = `00:${pad((frames / 1440) % 60)}:${pad((frames / 24) % 60)}:${pad(frames % 24)}`;

      // The section crossing the middle of the screen is the current one.
      let here = '';
      for (const item of nav) {
        const section = document.querySelector(item.href);
        if (section && section.getBoundingClientRect().top <= window.innerHeight / 2) here = item.href;
      }
      if (here === current) return;
      current = here;
      const scene = nav.findIndex((item) => item.href === here);
      sceneRef.current!.textContent = scene < 0 ? 'SC 00' : `SC ${pad(scene + 1)} · ${nav[scene].label}`;
      railRef.current!.style.opacity = here ? '1' : '0';
      document.querySelectorAll('[data-section-link]').forEach((a) => {
        if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    });

    return () => {
      off();
      level();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', level);
    };
  }, []);

  return (
    <>
      <span ref={barRef} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-gradient-to-r from-[#ffd98a] via-gold to-rec shadow-[0_0_14px_rgb(240_180_41/0.8)]" style={{transform: 'scaleX(0)'}} />

      <nav ref={railRef} aria-label="Sections" className="fixed top-1/2 right-4 z-40 hidden -translate-y-1/2 flex-col items-end gap-1 transition-opacity duration-500 lg:flex" style={{opacity: 0}}>
        {nav.map((item) => (
          <a
            key={item.href}
            href={item.href}
            data-section-link
            onClick={(e) => {
              e.preventDefault();
              scrollToHash(item.href);
            }}
            className="group flex items-center gap-3 py-1.5 font-mono text-[0.625rem] tracking-[0.18em] text-white uppercase"
          >
            <span className="translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">{item.label}</span>
            <span className="h-px w-4 bg-white/35 transition-all duration-500 group-aria-[current]:w-9 group-aria-[current]:bg-gold group-aria-[current]:shadow-[0_0_8px_var(--color-gold)]" />
          </a>
        ))}
      </nav>

      <div ref={finderRef} aria-hidden="true" className="pointer-events-none fixed inset-2 z-30 hidden font-mono text-[0.625rem] tracking-[0.16em] text-bone/70 uppercase transition-opacity duration-500 md:block" style={{opacity: 0}}>
        <div className="brackets absolute inset-0 text-gold/50" />
        <p className="absolute bottom-1 left-4 flex items-center gap-2 rounded-[4px] bg-ink/90 px-2.5 py-1.5">
          <span className="size-2 animate-pulse rounded-full bg-rec motion-reduce:animate-none" /> REC
          <span ref={tcRef} className="text-gold tabular-nums">00:00:00:00</span>
          <span>24 FPS</span>
        </p>
        <p className="absolute right-4 bottom-1 rounded-[4px] bg-ink/90 px-2.5 py-1.5">
          <span ref={sceneRef}>SC 00</span>
        </p>
      </div>
    </>
  );
}
