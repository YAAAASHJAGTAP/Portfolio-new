import {useEffect, useRef} from 'react';
import type {CSSProperties} from 'react';
import {clamp} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * The studio lighting behind the whole page, in a film grade of warm tungsten
 * against cool teal:
 *
 *   washes   large colour glows that travel with the scroll
 *   lamps    two hanging spotlights whose beams slowly sway
 *   flares   anamorphic lens streaks
 *   bokeh    out-of-focus light points drifting upwards
 *
 * Only transform and opacity ever animate, so it stays cheap.
 */

const BLOBS = [
  {color: '255,122,40', size: 80, peak: 0.1, from: [-5, 10], to: [35, 45]},
  {color: '240,180,41', size: 65, peak: 0.75, from: [95, 70], to: [25, 15]},
  {color: '30,170,190', size: 85, peak: 0.45, from: [100, 15], to: [0, 70]},
  {color: '255,77,46', size: 60, peak: 0.95, from: [10, 90], to: [75, 40]},
];

const FLARES = [
  {top: '22%', delay: '0s', time: '17s', color: '90,190,255'},
  {top: '71%', delay: '-8s', time: '23s', color: '255,180,90'},
];

/** Fixed values rather than random ones, so the layout never changes between renders. */
const BOKEH = [
  [6, 22, 15, 0], [14, 9, 21, -6], [23, 34, 26, -14], [31, 12, 18, -3], [42, 18, 24, -19], [51, 8, 16, -11],
  [58, 28, 29, -2], [67, 11, 19, -15], [74, 20, 23, -8], [83, 40, 31, -21], [91, 10, 17, -5], [96, 16, 22, -13],
];

export function Ambient() {
  const refs = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    let last = -1;
    return onFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? clamp(window.scrollY / max) : 0;
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      BLOBS.forEach((b, i) => {
        const el = refs.current[i];
        if (!el) return;
        const x = b.from[0] + (b.to[0] - b.from[0]) * p;
        const y = b.from[1] + (b.to[1] - b.from[1]) * p;
        el.style.transform = `translate3d(${x}vw, ${y}vh, 0) scale(${1 + Math.sin(p * Math.PI * 2 + i) * 0.12})`;
        el.style.opacity = String(0.16 + clamp(1 - Math.abs(p - b.peak) * 2.6) * 0.16);
      });
    });
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="hud-grid absolute inset-0" />
      {BLOBS.map((b, i) => (
        <div
          key={i}
          ref={(el) => {
            if (el) refs.current[i] = el;
          }}
          className="absolute top-0 left-0 rounded-full will-change-transform"
          style={{width: `${b.size}vmax`, height: `${b.size}vmax`, marginLeft: `-${b.size / 2}vmax`, marginTop: `-${b.size / 2}vmax`, background: `radial-gradient(closest-side, rgba(${b.color},0.85), rgba(${b.color},0) 100%)`, opacity: 0.16}}
        />
      ))}

      <div className="lamp lamp-warm" />
      <div className="lamp lamp-cool" />

      {FLARES.map((f) => (
        <div key={f.top} className="flare" style={{top: f.top, animationDelay: f.delay, animationDuration: f.time, '--c': f.color} as CSSProperties} />
      ))}

      {BOKEH.map(([left, size, time, delay], i) => (
        <span key={left} className={`bokeh ${i % 3 === 2 ? 'bokeh-cool' : ''}`} style={{left: `${left}%`, width: size, height: size, animationDuration: `${time}s`, animationDelay: `${delay}s`}} />
      ))}
    </div>
  );
}
