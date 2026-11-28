/** Drawn sample frames for the reel cards. Replace with real stills via `poster` in content.ts. */
export function Scene({kind}: {kind: number}) {
  const common = {viewBox: '0 0 300 400', preserveAspectRatio: 'xMidYMid slice', className: 'absolute inset-0 size-full', 'aria-hidden': true} as const;
  switch (kind % 4) {
    case 0: // Skincare bottle.
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="s0-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f3c9a5" />
              <stop offset="1" stopColor="#7a3f2c" />
            </linearGradient>
            <linearGradient id="s0-glass" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7a4a35" />
              <stop offset="0.4" stopColor="#f6dcc3" />
              <stop offset="1" stopColor="#5a2f20" />
            </linearGradient>
          </defs>
          <rect width="300" height="400" fill="url(#s0-bg)" />
          <circle cx="220" cy="90" r="90" fill="#fff" opacity="0.18" />
          <ellipse cx="150" cy="332" rx="70" ry="9" fill="#000" opacity="0.3" />
          <rect x="136" y="96" width="28" height="40" rx="4" fill="#2a1a14" />
          <rect x="112" y="132" width="76" height="196" rx="16" fill="url(#s0-glass)" />
          <rect x="124" y="190" width="52" height="64" rx="4" fill="#fff" opacity="0.8" />
          <rect x="112" y="132" width="20" height="196" rx="8" fill="#fff" opacity="0.28" className="animate-[sweep_4s_ease-in-out_infinite] motion-reduce:animate-none" />
          <rect x="132" y="206" width="36" height="4" fill="#7a3f2c" />
          <rect x="132" y="218" width="28" height="3" fill="#7a3f2c" opacity="0.6" />
        </svg>
      );
    case 1: // Open road at sunrise.
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="s1-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1d3550" />
              <stop offset="0.6" stopColor="#e07a4f" />
              <stop offset="1" stopColor="#f6c37a" />
            </linearGradient>
          </defs>
          <rect width="300" height="400" fill="url(#s1-sky)" />
          <circle cx="150" cy="226" r="46" fill="#ffe1a8" className="animate-[float_6s_ease-in-out_infinite] motion-reduce:animate-none" />
          <path d="M0 250 L70 190 L120 235 L190 175 L300 250 V400 H0Z" fill="#1b2230" opacity="0.85" />
          <path d="M120 400 L146 236 H154 L180 400Z" fill="#0d0f14" />
          <path d="M150 396 V360 M150 340 V316 M150 300 V284 M150 272 V262" stroke="#f0b429" strokeWidth="3" />
        </svg>
      );
    case 2: // Watch.
      return (
        <svg {...common}>
          <rect width="300" height="400" fill="#16202c" />
          <circle cx="150" cy="200" r="150" fill="#2f5568" opacity="0.4" />
          <rect x="116" y="30" width="68" height="120" rx="14" fill="#0c1218" />
          <rect x="116" y="250" width="68" height="120" rx="14" fill="#0c1218" />
          <circle cx="150" cy="200" r="76" fill="#d9d6cf" />
          <circle cx="150" cy="200" r="64" fill="#0b1218" />
          {Array.from({length: 12}, (_, i) => (
            <line key={i} x1="150" y1="142" x2="150" y2={i % 3 === 0 ? 154 : 148} stroke="#e9e6df" strokeWidth={i % 3 === 0 ? 3 : 1.5} transform={`rotate(${i * 30} 150 200)`} />
          ))}
          <line x1="150" y1="200" x2="150" y2="160" stroke="#fff" strokeWidth="3" strokeLinecap="round" transform="rotate(-35 150 200)" />
          <line x1="150" y1="200" x2="150" y2="150" stroke="#fff" strokeWidth="2" strokeLinecap="round" transform="rotate(80 150 200)" />
          <g className="animate-[spin_8s_linear_infinite] motion-reduce:animate-none" style={{transformOrigin: '150px 200px'}}>
            <line x1="150" y1="212" x2="150" y2="146" stroke="#ff4d2e" strokeWidth="1.5" />
          </g>
          <circle cx="150" cy="200" r="4" fill="#ff4d2e" />
        </svg>
      );
    default: // Vertical reel on a phone.
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="s3-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#6b4a9a" />
              <stop offset="1" stopColor="#1c2a3a" />
            </linearGradient>
          </defs>
          <rect width="300" height="400" fill="url(#s3-bg)" />
          <circle cx="60" cy="70" r="60" fill="#ff4d2e" opacity="0.25" />
          <rect x="88" y="52" width="124" height="256" rx="20" fill="#0b0b0d" stroke="#fff" strokeOpacity="0.25" strokeWidth="2" />
          <rect x="96" y="64" width="108" height="232" rx="12" fill="#3d6446" />
          <circle cx="150" cy="170" r="22" fill="#000" opacity="0.45" />
          <path d="M143 160 v20 l18 -10z" fill="#fff" />
          <rect x="104" y="268" width="70" height="4" rx="2" fill="#fff" opacity="0.7" />
          <rect x="104" y="278" width="46" height="4" rx="2" fill="#fff" opacity="0.4" />
          <circle cx="190" cy="236" r="6" fill="#ff4d2e" className="animate-[float_2.4s_ease-in-out_infinite] motion-reduce:animate-none" />
          <circle cx="190" cy="254" r="6" fill="#fff" opacity="0.8" />
        </svg>
      );
  }
}
