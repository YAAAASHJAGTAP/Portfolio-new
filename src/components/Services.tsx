import type {MouseEvent, ReactNode} from 'react';
import {services} from '../content';
import {useReveals} from '../hooks/useReveals';

const ICONS: ReactNode[] = [
  <path key="0" d="M12 3 3 8v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8" />,
  <path key="1" d="M4 9h16v11H4zM4 9l2-5h4L8 9M10 9l2-5h4l-2 5M16 9l2-5h2l-2 5" />,
  <path key="2" d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 10v4l3-2z" />,
  <path key="3" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />,
  <path key="4" d="M4 11h16a8 8 0 0 1-16 0zM8 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4" />,
  <path key="5" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8.5a1 1 0 1 0 0 .01M8 12a1 1 0 1 0 0 .01M16 12a1 1 0 1 0 0 .01M12 15.5a1 1 0 1 0 0 .01" />,
];

const spot = (e: MouseEvent<HTMLLIElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

/** What I shoot: six tiles with drawn icons and a cursor-following spotlight. */
export function Services() {
  const ref = useReveals<HTMLElement>();
  return (
    <section ref={ref} id="services" aria-labelledby="services-title" className="relative px-4 py-28 sm:px-6 md:px-[6vw] md:py-40">
      <div data-reveal>
        <p className="font-mono text-label text-rec uppercase">{services.eyebrow}</p>
        <h2 id="services-title" className="mt-4 max-w-[18ch] font-display text-display font-bold text-white">
          {services.heading}
        </h2>
      </div>
      <ol className="tilt-stage mt-14 grid gap-4 sm:grid-cols-2 md:mt-20 md:grid-cols-3 md:gap-5">
        {services.items.map((s, i) => (
          <li
            key={s.title}
            data-reveal
            data-tilt
            onMouseMove={spot}
            style={{transitionDelay: `${(i % 3) * 110}ms`}}
            className="group relative overflow-hidden rounded-[10px] bg-ink-2/70 p-7 ring-1 ring-white/10 backdrop-blur-sm hover:-translate-y-1.5 hover:ring-white/25 md:p-9"
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{background: 'radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(255,77,46,0.18), transparent 70%)'}} />
            <span className="font-mono text-label text-bone/40">0{i + 1}</span>
            <span aria-hidden="true" className="pointer-events-none absolute -top-3 right-4 font-display text-[7rem] leading-none font-extrabold text-transparent transition-colors duration-500 [-webkit-text-stroke:1px_rgba(240,180,41,0.18)] group-hover:text-gold/10">
              0{i + 1}
            </span>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-6 size-11 text-rec transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
              {ICONS[i]}
            </svg>
            <h3 className="mt-6 font-display text-[1.375rem] font-semibold text-white">{s.title}</h3>
            <p className="mt-2 text-body text-bone/75">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
