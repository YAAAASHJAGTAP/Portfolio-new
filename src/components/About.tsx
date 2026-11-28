import {useEffect, useRef} from 'react';
import {about, socials} from '../content';
import {useReveals} from '../hooks/useReveals';
import {clamp} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * Who is behind the camera: a large statement whose words light up as it is
 * scrolled into view, then the description, the four jobs handled and a few facts.
 */
export function About() {
  const ref = useReveals<HTMLElement>();
  const statementRef = useRef<HTMLHeadingElement>(null);
  const words = about.statement.split(' ');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last = -1;
    return onFrame(() => {
      const el = statementRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 as the statement enters low on screen, 1 once it sits in the upper half.
      const p = clamp((vh * 0.88 - r.top) / (vh * 0.5));
      if (p === last) return;
      last = p;
      const lit = p * (words.length + 3);
      el.querySelectorAll<HTMLElement>('[data-word]').forEach((w, i) => {
        w.style.opacity = String(0.14 + 0.86 * clamp((lit - i) / 3));
      });
    });
  }, [words.length]);

  return (
    <section ref={ref} id="about" aria-labelledby="about-title" className="relative px-4 py-28 sm:px-6 md:px-[6vw] md:py-44">
      <p className="font-mono text-label text-rec uppercase">{about.eyebrow}</p>
      <h2 id="about-title" ref={statementRef} aria-label={about.statement} className="mt-6 max-w-[22ch] font-display text-[clamp(2.25rem,5.6vw,5.75rem)] leading-[1.04] font-extrabold tracking-tight">
        {words.map((w, i) => (
          <span key={i} data-word aria-hidden="true" className={about.highlight.includes(w) ? 'font-serif font-normal text-gold italic' : 'text-white'}>
            {w}{' '}
          </span>
        ))}
      </h2>

      <div className="mt-14 grid gap-12 md:mt-24 md:grid-cols-[1.1fr_1fr] md:gap-20">
        <div data-reveal>
          <p className="font-serif text-[clamp(1.25rem,1.9vw,1.75rem)] leading-snug text-[#f2d9b8]">{about.name}</p>
          <p className="mt-2 font-mono text-label text-bone/50 uppercase">{about.role}</p>
          {about.paragraphs.map((t) => (
            <p key={t} className="mt-6 max-w-[34rem] text-[1.0625rem] leading-relaxed text-bone/80">
              {t}
            </p>
          ))}
          <p className="mt-8 flex flex-wrap gap-3">
            {socials.map((x) => (
              <a key={x.label} href={x.href} target="_blank" rel="noopener noreferrer" className="rounded-full px-5 py-3 font-mono text-label text-white uppercase ring-1 ring-gold/40 transition-colors hover:bg-gold hover:text-ink">
                {x.label} ↗
              </a>
            ))}
          </p>
        </div>

        <ol data-reveal>
          {about.craft.map((c, i) => (
            <li key={c.title} className="group flex items-baseline gap-6 border-t border-white/10 py-6 last:border-b">
              <span className="font-mono text-label text-gold">0{i + 1}</span>
              <span>
                <span className="block font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-none font-bold text-white uppercase transition-colors duration-300 group-hover:text-gold">{c.title}</span>
                <span className="mt-3 block text-[0.9375rem] text-bone/65">{c.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <dl data-reveal className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-[14px] bg-white/10 md:mt-24 md:grid-cols-4">
        {about.facts.map((f) => (
          <div key={f.label} className="flex flex-col-reverse justify-end gap-3 bg-ink p-6 md:p-8">
            <dt className="font-mono text-label text-bone/55 uppercase">{f.label}</dt>
            <dd className="font-display text-[clamp(2rem,4.4vw,4rem)] leading-none font-extrabold text-gradient-gold">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
