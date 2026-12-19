import './illustrations.css';

// Line-art illustrations in the brand colours (navy and gold, read from theme.css variables). Decorative: hidden from screen readers.

export function ThankYouArt({ className = '' }) {
  return (
    <svg className={`ill ill-thanks ${className}`} viewBox="0 0 200 150" aria-hidden="true" focusable="false">
      <rect className="ill-fill" x="40" y="42" width="120" height="78" rx="8" strokeWidth="2.5" />
      <path className="ill-line" d="M44 48 L100 90 L156 48" strokeWidth="2.5" strokeLinejoin="round" fill="none" />
      <g className="ill-badge">
        <circle cx="148" cy="44" r="22" className="ill-gold" />
        <path className="ill-check" d="M137 44 L145 52 L160 36" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path className="ill-gold-line ill-spark" d="M26 36 v10 M21 41 h10" strokeWidth="2.5" strokeLinecap="round" />
      <circle className="ill-line ill-dot" cx="176" cy="96" r="3" fill="none" strokeWidth="2" />
      <path className="ill-gold-line" d="M52 134 h96" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="2 8" fill="none" />
    </svg>
  );
}

export function LoadingArt({ className = '' }) {
  return (
    <svg className={`ill ill-loading ${className}`} viewBox="0 0 200 110" aria-hidden="true" focusable="false">
      <path className="ill-route" d="M16 92 C 56 28, 116 112, 176 40" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="3 9" />
      <g className="ill-plane" transform="translate(176 40) rotate(-35)">
        <path d="M-16 0 L16 0 L8 -6 L-2 -6 L-8 -16 L-12 -16 L-8 -6 L-16 -6 Z" fill="#fff" />
        <path d="M-4 0 L-12 12 L-8 12 L2 0 Z" fill="#fff" />
      </g>
      <circle cx="30" cy="22" r="2.5" fill="#fff" className="ill-star" />
      <circle cx="74" cy="14" r="1.8" className="ill-gold ill-star ill-star--b" />
      <circle cx="132" cy="20" r="2" fill="#fff" className="ill-star ill-star--c" />
    </svg>
  );
}

export function NotFoundArt({ className = '' }) {
  return (
    <svg className={`ill ill-notfound ${className}`} viewBox="0 0 200 150" aria-hidden="true" focusable="false">
      <path className="ill-fill ill-stroke" d="M30 40 L70 30 L110 42 L150 30 L170 38 L170 118 L150 110 L110 122 L70 110 L30 120 Z" strokeWidth="2.5" strokeLinejoin="round" />
      <path className="ill-line" d="M70 30 V110 M110 42 V122 M150 30 V110" strokeWidth="1.5" strokeDasharray="3 5" fill="none" />
      <g className="ill-lens">
        <circle cx="104" cy="78" r="22" className="ill-bg" strokeWidth="3.5" />
        <path className="ill-gold-line" d="M120 94 L138 112" strokeWidth="5" strokeLinecap="round" />
        <path className="ill-line" d="M97 70 q7 -9 14 0 q0 6 -7 8 M104 88 v1" fill="none" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
