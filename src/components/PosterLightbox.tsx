import {useCallback, useEffect, useLayoutEffect, useRef} from 'react';
import {createPortal} from 'react-dom';
import {setScrollLocked} from '../lib/scroll';

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

/**
 * One poster, large and centred, over a blurred page. It grows out of the card
 * that was clicked and shrinks back into it on close.
 */
export function PosterLightbox({src, alt, from, onClose}: {src: string; alt: string; from: HTMLElement; onClose: () => void}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);

  const duration = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 520);

  /** The transform that lays the large image exactly over the small card. */
  const atCard = useCallback(() => {
    const img = imgRef.current!;
    const small = from.getBoundingClientRect();
    const x = small.left + small.width / 2 - window.innerWidth / 2;
    const y = small.top + small.height / 2 - window.innerHeight / 2;
    // The card may be tilted and scaled, so read both from its transform.
    const card = from.closest<HTMLElement>('[data-card]')!;
    const m = new DOMMatrix(getComputedStyle(card).transform);
    const scale = (from.offsetWidth * Math.hypot(m.a, m.b)) / img.offsetWidth;
    const angle = (Math.atan2(m.b, m.a) * 180) / Math.PI;
    return `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`;
  }, [from]);

  useLayoutEffect(() => {
    const options = {duration: duration(), easing: EASE};
    imgRef.current!.animate([{transform: atCard()}, {transform: 'none'}], options);
    backRef.current!.animate([{opacity: 0}, {opacity: 1}], options);
    from.style.visibility = 'hidden';
    return () => {
      from.style.visibility = '';
    };
  }, [atCard, from]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const options = {duration: duration(), easing: EASE, fill: 'forwards' as const};
    backRef.current!.animate([{opacity: 1}, {opacity: 0}], options);
    imgRef.current!.animate([{transform: 'none'}, {transform: atCard()}], options).finished.then(() => {
      from.style.visibility = '';
      from.focus({preventScroll: true});
      onClose();
    });
  }, [atCard, from, onClose]);

  useEffect(() => {
    setScrollLocked(true);
    closeRef.current?.focus({preventScroll: true});
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      // The close button is the only control, so keep focus on it.
      if (e.key === 'Tab') e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      setScrollLocked(false);
    };
  }, [close]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={alt} data-lenis-prevent onClick={close} className="fixed inset-0 z-[70] flex cursor-zoom-out touch-none items-center justify-center">
      <div ref={backRef} className="absolute inset-0 bg-ink/70 backdrop-blur-xl" />
      <img ref={imgRef} src={src} alt={alt} className="relative w-[min(92vw,56svh)] rounded-[14px] shadow-[0_50px_140px_-30px_rgb(240_180_41/0.35)] ring-1 ring-gold/30 will-change-transform" />
      <button ref={closeRef} type="button" onClick={close} className="absolute top-4 right-4 cursor-pointer rounded-full bg-white px-5 py-3 font-mono text-label text-ink uppercase transition-colors hover:bg-gold">
        Close ✕
      </button>
    </div>,
    document.body,
  );
}
