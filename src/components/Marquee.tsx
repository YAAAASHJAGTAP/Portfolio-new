import {useEffect, useRef} from 'react';
import {marquee} from '../content';
import {onFrame} from '../lib/scroll';

/**
 * Two rows of big type that slide in opposite directions as you scroll, so
 * the page has a loud foreground beat between the hero and the reel.
 */

const Row = ({solid}: {solid?: boolean}) => (
  <>
    {marquee.map((w, i) => (
      <span key={w} className="flex shrink-0 items-center gap-[4vw] pr-[4vw]">
        <span className={`font-display text-[clamp(3rem,9vw,8rem)] leading-none font-extrabold tracking-tight uppercase ${(i % 2 === 0) === !solid ? 'text-bone' : 'text-transparent [-webkit-text-stroke:1px_rgba(233,230,223,0.4)]'}`}>{w}</span>
        <span aria-hidden="true" className="size-[1.2vw] min-h-2.5 min-w-2.5 shrink-0 rounded-full bg-rec" />
      </span>
    ))}
  </>
);

export function Marquee() {
  const rootRef = useRef<HTMLDivElement>(null);
  const aRef = useRef<HTMLDivElement>(null);
  const bRef = useRef<HTMLDivElement>(null);
  const segA = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return onFrame(() => {
      const root = rootRef.current;
      const seg = segA.current;
      if (!root || !seg) return;
      const r = root.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const w = seg.offsetWidth || 1;
      const x = (window.scrollY * 0.45) % w;
      aRef.current!.style.transform = `translate3d(${-x}px, 0, 0)`;
      bRef.current!.style.transform = `translate3d(${x - w}px, 0, 0)`;
    });
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="relative overflow-hidden bg-ink/40 py-9 backdrop-blur-sm md:py-14">
      {/* Film perforations along both edges, so the band reads as a strip of film. */}
      <span className="sprockets absolute inset-x-0 top-0" />
      <span className="sprockets absolute inset-x-0 bottom-0" />
      <div ref={aRef} className="flex w-max will-change-transform">
        <div ref={segA} className="flex">
          <Row />
        </div>
        <div className="flex"><Row /></div>
        <div className="flex"><Row /></div>
      </div>
      <div ref={bRef} className="mt-3 flex w-max will-change-transform md:mt-5">
        <div className="flex"><Row solid /></div>
        <div className="flex"><Row solid /></div>
        <div className="flex"><Row solid /></div>
      </div>
    </div>
  );
}
