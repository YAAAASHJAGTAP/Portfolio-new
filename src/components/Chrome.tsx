import {useState, type MouseEvent} from 'react';
import {brand, nav, socials} from '../content';
import {scrollToHash} from '../lib/scroll';

function go(e: MouseEvent<HTMLAnchorElement>, then?: () => void) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  then?.();
  scrollToHash(hash);
}

/** A lens: the mark. */
function Lens({className = ''}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 text-white">
      {/* A soft shade so the menu stays readable over large type. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-ink via-ink/70 to-transparent" />
      <div className="flex items-center justify-between px-4 pt-4 sm:px-6 sm:pt-5 md:px-[3vw]">
        <a href="#top" onClick={(e) => go(e)} className="flex items-center gap-2.5" aria-label={`${brand.name} — back to top`}>
          <Lens className="size-5" />
          <span className="font-display text-[0.9375rem] font-semibold tracking-[0.12em]">{brand.wordmark}</span>
        </a>
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {nav.slice(0, -1).map((item) => (
            <a key={item.href} href={item.href} data-section-link onClick={(e) => go(e)} className="font-mono text-label text-white/75 uppercase transition-colors hover:text-white">
              {item.label}
            </a>
          ))}
          <a href="#book" onClick={(e) => go(e)} className="shine rounded-[4px] bg-white px-4 py-2.5 font-mono text-label text-ink uppercase transition-colors hover:bg-rec">
            Book a shoot
          </a>
        </nav>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="menu" className="font-mono text-label uppercase md:hidden">
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <div id="menu" inert={!open} className={`fixed inset-0 -z-10 flex flex-col justify-center gap-6 bg-ink/95 px-6 backdrop-blur-xl transition-opacity md:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        {nav.map((item) => (
          <a key={item.href} href={item.href} onClick={(e) => go(e, () => setOpen(false))} className="font-display text-[2.25rem] font-semibold tracking-tight">
            {item.label}
          </a>
        ))}
        <p className="flex gap-5 font-mono text-label text-bone/60 uppercase">
          {socials.map((x) => (
            <a key={x.label} href={x.href} target="_blank" rel="noopener noreferrer">
              {x.label}
            </a>
          ))}
        </p>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ink/60 px-4 backdrop-blur-sm py-8 sm:px-6 md:px-[6vw]">
      <p aria-hidden="true" className="mb-8 overflow-hidden text-center font-display text-[10.5vw] leading-[0.95] font-extrabold tracking-tight whitespace-nowrap text-gradient-gold select-none">
        {brand.wordmark}
      </p>
      <div className="flex flex-col gap-4 font-mono text-label text-bone/50 uppercase md:flex-row md:items-center md:justify-between">
        <span className="flex items-center gap-2.5 text-white/80">
          <Lens className="size-4" />
          {brand.name}
        </span>
        <span className="flex flex-wrap gap-x-5 gap-y-2">
          <a href={`mailto:${brand.email}`} className="hover:text-white">
            {brand.email}
          </a>
          {socials.map((x) => (
            <a key={x.label} href={x.href} target="_blank" rel="noopener noreferrer" className="hover:text-white">
              {x.label}
            </a>
          ))}
        </span>
        <span>© {new Date().getFullYear()}</span>
        <a href="#top" onClick={(e) => go(e)} className="hover:text-white">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
