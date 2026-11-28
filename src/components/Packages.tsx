import type {MouseEvent} from 'react';
import {packages} from '../content';
import {useReveals} from '../hooks/useReveals';
import {scrollToHash} from '../lib/scroll';

const toBook = (e: MouseEvent<HTMLAnchorElement>, name: string) => {
  e.preventDefault();
  const select = document.querySelector<HTMLSelectElement>('#book select[name="package"]');
  if (select) select.value = name;
  scrollToHash('#book');
};

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** Three reel packages, each with its total and per-reel price. */
export function Packages() {
  const ref = useReveals<HTMLElement>();
  return (
    <section ref={ref} id="packages" aria-labelledby="packages-title" className="relative px-4 py-28 sm:px-6 md:px-[6vw] md:py-40">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between" data-reveal>
        <div>
          <p className="font-mono text-label text-rec uppercase">{packages.eyebrow}</p>
          <h2 id="packages-title" className="mt-4 font-display text-display font-bold text-white">
            {packages.heading}
          </h2>
        </div>
        <p className="font-mono text-label text-bone/50 uppercase">{packages.note}</p>
      </div>

      <ol className="tilt-stage mt-14 grid gap-4 md:mt-20 md:grid-cols-3 md:gap-5">
        {packages.items.map((m, i) => (
          <li
            key={m.name}
            data-reveal
            data-tilt
            style={{transitionDelay: `${i * 110}ms`}}
            className={`group relative flex flex-col overflow-hidden rounded-[8px] p-6 ring-1 hover:-translate-y-1.5 md:p-8 ${
              m.featured ? 'bg-ink-2 ring-rec/60 hover:shadow-[0_30px_80px_-30px_rgb(255_77_46/0.45)]' : 'bg-ink-2/60 ring-white/10 hover:ring-white/25'
            }`}
          >
            {m.featured && <span className="self-start rounded-[3px] bg-rec px-2 py-1 font-mono text-[0.625rem] tracking-[0.12em] text-ink uppercase">Best value</span>}
            <h3 className={`font-display text-[1.5rem] font-semibold text-white ${m.featured ? 'mt-5' : ''}`}>{m.name}</h3>
            <p className="mt-6 flex items-baseline gap-2">
              <span className="font-display text-[2.75rem] leading-none font-bold text-white">{inr(m.price)}</span>
            </p>
            <p className="mt-2 font-mono text-label text-bone/60 uppercase">
              {m.reels} reels · about {inr(Math.round(m.price / m.reels))} per reel
            </p>
            <ul className="mt-8 space-y-2.5 border-t border-white/10 pt-6">
              {m.lines.map((l) => (
                <li key={l} className="flex gap-3 text-[0.9375rem] text-bone/80">
                  <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-rec" />
                  {l}
                </li>
              ))}
            </ul>
            <a
              href="#book"
              onClick={(e) => toBook(e, m.name)}
              className={`shine mt-10 rounded-[4px] px-5 py-3.5 text-center font-mono text-label uppercase transition-colors ${
                m.featured ? 'bg-rec text-ink hover:bg-white' : 'text-white ring-1 ring-white/25 hover:bg-white hover:text-ink'
              }`}
            >
              {m.cta}
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
