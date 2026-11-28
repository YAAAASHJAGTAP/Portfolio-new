import {useEffect, useRef, useState} from 'react';
import type {PointerEvent} from 'react';
import {reel} from '../content';
import {clamp, pinProgress, range} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * The reel. The section pins and a row of videos slides sideways with the
 * scroll. With a mouse, a video plays while the pointer is over it. On phones the
 * video nearest the middle of the screen plays by itself, with no tap: it starts
 * muted, which iOS and Android allow. The first tap anywhere on the page switches
 * sound on for every video; after that, tapping a playing video mutes it. Only one plays at a time. Each card shows only its shoot category.
 *
 * Every video is the same height, so they line up top and bottom. Upright ones
 * are 9:16 and landscape ones 16:9, which makes them wider: scrolling slides
 * them across the screen.
 */

const SECTION_VH = 760;
/** Phones and touch screens, where nothing can be hovered. */
const AUTO = '(hover: none), (max-width: 767px)';

export function Showreel() {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const activeRef = useRef(-1);
  /**
   * Whether videos should have sound. Phones begin without it: asking for sound
   * before a tap makes them refuse to play at all. A tap turns it on.
   */
  const soundRef = useRef(!window.matchMedia(AUTO).matches);
  const barRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(-1);
  /** True once a tap, click or key press has let the page play sound. */
  const unlockedRef = useRef(false);

  const stop = () => {
    const v = videoRefs.current[activeRef.current];
    if (v) {
      v.pause();
      v.currentTime = 0;
    }
    activeRef.current = -1;
    setActive(-1);
  };

  const play = (i: number) => {
    const v = videoRefs.current[i];
    if (!v) return;
    if (activeRef.current !== i) stop();
    activeRef.current = i;
    setActive(i);
    v.muted = !soundRef.current;
    // Have the neighbours ready, so the next one starts without a wait.
    for (const next of [videoRefs.current[i - 1], videoRefs.current[i + 1]]) {
      if (next) next.preload = 'auto';
    }
    v.play().catch((err: DOMException) => {
        // Browsers refuse sound until the visitor has clicked or tapped once, so play it quietly.
        if (err.name !== 'NotAllowedError' || activeRef.current !== i) return;
        v.muted = true;
        v.play().catch(() => {});
      });
  };

  /**
   * Must run inside a tap, click or key press. iOS permits sound one video element
   * at a time, so each is started once here to be allowed to play aloud later.
   */
  const unlockSound = () => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    soundRef.current = true;
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      v.muted = false;
      if (i === activeRef.current) {
        if (v.paused) v.play().catch(() => {});
        return;
      }
      v.play().catch(() => {});
      v.pause();
    });
  };

  // The first tap or key press anywhere unlocks sound. (Scrolling does not count as one.)
  useEffect(() => {
    const unlock = (e: Event) => {
      // The cards handle their own taps.
      if (!(e.target instanceof Element && e.target.closest('#reel button'))) unlockSound();
    };
    window.addEventListener('pointerup', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerup', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Never leave sound running once the section has scrolled away.
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
    });
    if (rootRef.current) io.observe(rootRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let lastKey = '';
    let lastY = -1;
    let lastCheck = 0;
    const auto = window.matchMedia(AUTO);
    const followCentre = (rect: DOMRect, vh: number) => {
      const onStage = rect.top < vh * 0.35 && rect.bottom > vh * 0.65;
      if (!onStage) {
        if (activeRef.current !== -1) stop();
        return;
      }
      let best = -1;
      let distance = Infinity;
      videoRefs.current.forEach((v, i) => {
        if (!v) return;
        const r = v.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - window.innerWidth / 2);
        if (d < distance) {
          distance = d;
          best = i;
        }
      });
      // Also try again if the centred video has not started (still loading, or refused).
      if (best !== activeRef.current || videoRefs.current[best]?.paused) play(best);
    };
    return onFrame((time) => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (!root || !track) return;
      const {p, rect, vh} = pinProgress(root);
      if (rect.bottom < 0 || rect.top > vh) {
        lastY = -1;
        return;
      }
      const vw = window.innerWidth;
      const k = range(p, 0.04, 0.96);
      const travel = Math.max(0, track.offsetLeft + track.scrollWidth - vw * 0.96);
      const key = `${k.toFixed(5)}:${travel}`;
      if (key !== lastKey) {
        lastKey = key;
        track.style.transform = `translate3d(${-k * travel}px, 0, 0)`;
      barRef.current!.style.transform = `scaleX(${k})`;
      const n = Math.round(clamp(k) * (reel.items.length - 1)) + 1;
      countRef.current!.textContent = String(n).padStart(2, '0');
      }
      if (auto.matches && (window.scrollY !== lastY || time - lastCheck > 500)) {
        lastY = window.scrollY;
        lastCheck = time;
        followCentre(rect, vh);
      }
    });
  }, []);

  const hover = (e: PointerEvent, i: number, entering: boolean) => {
    if (e.pointerType !== 'mouse') return;
    if (entering) play(i);
    else if (activeRef.current === i) stop();
  };

  return (
    <section ref={rootRef} id="reel" aria-labelledby="reel-title" className="relative" style={{height: `${SECTION_VH}svh`}}>
      <div className="sticky top-0 flex h-screen-s flex-col justify-center overflow-hidden pt-16 md:flex-row md:items-center md:pt-0">
        <div className="relative z-10 shrink-0 px-4 sm:px-6 md:w-[28vw] md:pl-[5vw] md:pr-8">
          <p className="font-mono text-label text-rec uppercase">{reel.eyebrow}</p>
          <h2 id="reel-title" className="mt-4 font-display text-[clamp(1.75rem,3vw,3rem)] leading-[1.05] font-bold tracking-tight text-white">
            {reel.heading}
          </h2>
          <div className="mt-8 flex items-center gap-4 font-mono text-label text-bone/60 uppercase max-md:hidden" aria-hidden="true">
            <span>
              <span ref={countRef} className="text-white">
                01
              </span>{' '}
              / {String(reel.items.length).padStart(2, '0')}
            </span>
            <span className="relative h-px w-32 bg-white/15">
              <span ref={barRef} className="absolute inset-0 origin-left bg-rec" style={{transform: 'scaleX(0)'}} />
            </span>
          </div>
        </div>

        {/* The window the cards slide through; they fade out at its left edge. */}
        <div className="mt-8 w-full overflow-hidden md:mt-0 md:min-w-0 md:flex-1 md:[mask-image:linear-gradient(to_right,transparent,black_2.5rem)]">
          <ol ref={trackRef} className="flex w-max items-start [--long:min(80vw,46svh)] md:[--long:min(62svh,36vw)] gap-5 pl-4 will-change-transform sm:pl-6 md:gap-6 md:pl-10">
            {reel.items.map((item, i) => (
              <li key={item.video} className={`flex shrink-0 flex-col transition-opacity duration-500 ${active !== -1 && active !== i ? 'opacity-35' : 'opacity-100'}`}>
                {/* One row height for every card, so the labels line up. */}
                <div className="flex h-[var(--long)] items-center">
                <button
                  type="button"
                  aria-label={`Play ${item.category}`}
                  onPointerEnter={(e) => hover(e, i, true)}
                  onPointerLeave={(e) => hover(e, i, false)}
                  onFocus={(e) => e.currentTarget.matches(':focus-visible') && play(i)}
                  onBlur={() => !window.matchMedia(AUTO).matches && activeRef.current === i && stop()}
                  onClick={() => {
                    const v = videoRefs.current[i];
                    const first = !unlockedRef.current;
                    unlockSound();
                    if (!first && window.matchMedia(AUTO).matches && v && activeRef.current === i && !v.paused) {
                      soundRef.current = v.muted;
                      v.muted = !soundRef.current;
                    } else {
                      soundRef.current = true;
                      play(i);
                    }
                  }}
                  className={`relative block ring-1 transition-[box-shadow] duration-500 ${active === i ? 'shadow-[0_0_60px_-12px_rgb(240_180_41/0.55)] ring-gold/70' : 'ring-white/10'} cursor-pointer overflow-hidden rounded-[8px] bg-black h-[var(--long)] ${item.wide ? 'aspect-video' : 'aspect-[9/16]'}`}
                >
                  <video
                    ref={(el) => {
                      videoRefs.current[i] = el;
                      if (!el) return;
                      // Phone browsers look for these in the markup before allowing autoplay.
                      el.setAttribute('webkit-playsinline', '');
                      if (window.matchMedia(AUTO).matches) el.setAttribute('muted', '');
                    }}
                    src={item.video}
                    poster={item.poster}
                    loop
                    playsInline
                    disablePictureInPicture
                    preload="metadata"
                    className="absolute inset-0 size-full object-contain"
                  />
                </button>
                </div>
                <p className="mt-4 flex items-center gap-3 font-mono text-label text-white uppercase">
                  <span aria-hidden="true" className={`h-px bg-gold transition-all duration-500 ${active === i ? 'w-10' : 'w-4'}`} />
                  {item.category}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
