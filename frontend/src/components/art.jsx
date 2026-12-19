import { useMemo } from 'react';

export const C = {
  ink: '#1E1B3A',
  paper: '#F4F1FF',
  orange: '#FF6B1A',
  yellow: '#FFD43B',
  teal: '#19C3B0',
  lime: '#C5E86C',
  lav: '#CFC6FF',
  violet: '#6C5CE7',
  pink: '#FF9EB5',
  skin: '#D79A6B',
};

/* ------------------------------------------------------------------ */
/* Skyline backgrounds, generated once as tiling SVG data URIs.        */
/* ------------------------------------------------------------------ */
function skyline(w, h, fill, win, seed, minW, maxW, minH, maxH) {
  let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  let x = 0;
  let out = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>`;
  while (x < w) {
    const bw = Math.min(w - x, Math.round(minW + rnd() * (maxW - minW)));
    const bh = Math.round(minH + rnd() * (maxH - minH));
    out += `<rect x='${x}' y='${h - bh}' width='${bw}' height='${bh + 4}' rx='8' fill='${fill}'/>`;
    if (win) {
      for (let wy = h - bh + 14; wy < h - 14; wy += 20) {
        for (let wx = x + 10; wx < x + bw - 14; wx += 17) {
          if (rnd() > 0.6) out += `<rect x='${wx}' y='${wy}' width='7' height='10' rx='2' fill='${win}'/>`;
        }
      }
    }
    x += bw + Math.round(rnd() * 8);
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`${out}</svg>`)}")`;
}
const FAR = skyline(640, 150, '#BDB2F7', null, 7, 50, 90, 50, 140);
const NEAR = skyline(960, 120, '#8E80EC', C.yellow, 21, 60, 110, 46, 108);

/* ------------------------------------------------------------------ */
/* The delivery rider                                                  */
/* ------------------------------------------------------------------ */
function Wheel({ cx, cy }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r="17" fill={C.ink} />
      <circle r="10.5" fill={C.lav} />
      <g className="spin">
        <line x1="-10" y1="0" x2="10" y2="0" stroke={C.ink} strokeWidth="2.5" />
        <line x1="0" y1="-10" x2="0" y2="10" stroke={C.ink} strokeWidth="2.5" />
        <line x1="-7" y1="-7" x2="7" y2="7" stroke={C.ink} strokeWidth="2" />
        <line x1="7" y1="-7" x2="-7" y2="7" stroke={C.ink} strokeWidth="2" />
      </g>
      <circle r="3.5" fill={C.yellow} stroke={C.ink} strokeWidth="2" />
    </g>
  );
}

function Limb({ d, color, w = 9 }) {
  return (
    <>
      <path d={d} fill="none" stroke={C.ink} strokeWidth={w + 5} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

export function Rider({ className = '', parked = false, label = '' }) {
  return (
    <svg viewBox="0 0 260 170" className={`rider ${parked ? 'is-parked' : ''} ${className}`} role="img" aria-label="Delivery rider on a scooter">
      <g className="speed" stroke={C.ink} strokeWidth="4" strokeLinecap="round" opacity="0.4">
        <line x1="4" y1="68" x2="22" y2="68" />
        <line x1="0" y1="86" x2="14" y2="86" />
        <line x1="6" y1="104" x2="22" y2="104" />
      </g>
      <g className="bob">
        {/* delivery box */}
        <rect x="26" y="34" width="62" height="54" rx="10" fill={C.orange} stroke={C.ink} strokeWidth="4" />
        <rect x="26" y="34" width="62" height="14" rx="8" fill={C.yellow} stroke={C.ink} strokeWidth="4" />
        <text x="57" y="79" textAnchor="middle" fontFamily="'Bricolage Grotesque Variable','Bricolage Grotesque',sans-serif" fontWeight="800" fontSize="30" fill="#fff" stroke={C.ink} strokeWidth="1.5" paintOrder="stroke">
          ₹
        </text>
        {/* scooter body */}
        <path d="M42 128 C40 104 58 94 86 94 L132 94 L142 114 L190 114 L196 128 Z" fill={C.teal} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
        <rect x="76" y="82" width="58" height="15" rx="7.5" fill={C.ink} />
        {/* front column and bars */}
        <path d="M190 114 L202 62" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
        <path d="M188 60 L210 60" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
        <circle cx="212" cy="74" r="8" fill={C.yellow} stroke={C.ink} strokeWidth="3.5" />
        <path d="M188 130 Q206 108 224 130" fill="none" stroke={C.ink} strokeWidth="4.5" strokeLinecap="round" />
        {/* rider */}
        <Limb d="M114 86 L150 98 L170 120" color={C.violet} w={10} />
        <ellipse cx="176" cy="122" rx="9" ry="5" fill={C.ink} />
        <Limb d="M108 84 L118 50" color={C.yellow} w={20} />
        <Limb d="M120 54 L168 62 L196 61" color={C.yellow} w={8} />
        <circle cx="198" cy="61" r="5" fill={C.skin} stroke={C.ink} strokeWidth="2.5" />
        <circle cx="124" cy="34" r="12" fill={C.skin} stroke={C.ink} strokeWidth="4" />
        <path d="M111 33 A13 13 0 0 1 137 33 L137 36 L111 36 Z" fill={C.pink} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
        <rect x="128" y="33" width="12" height="6" rx="3" fill={C.lav} stroke={C.ink} strokeWidth="3" />
      </g>
      <Wheel cx={64} cy={134} />
      <Wheel cx={206} cy={134} />
      {label && (
        <text x="130" y="165" textAnchor="middle" fontSize="12" fill={C.ink}>{label}</text>
      )}
    </svg>
  );
}

/* A full-bleed city scene with the rider driving across it. */
export function RoadScene({ tag, className = '', height = 250 }) {
  return (
    <div className={`scene ${className}`} style={{ height }} aria-hidden="true">
      <svg className="cloud" style={{ top: 18, animationDuration: '70s' }} width="96" height="40" viewBox="0 0 96 40">
        <path d="M14 36 C0 36 0 18 16 18 C18 4 40 2 46 16 C58 6 78 14 74 28 C90 26 94 36 80 36 Z" fill="#fff" stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <svg className="cloud" style={{ top: 70, animationDuration: '95s', animationDelay: '-40s' }} width="72" height="32" viewBox="0 0 96 40">
        <path d="M14 36 C0 36 0 18 16 18 C18 4 40 2 46 16 C58 6 78 14 74 28 C90 26 94 36 80 36 Z" fill="#fff" stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <div className="far" style={{ backgroundImage: FAR }} />
      <div className="near" style={{ backgroundImage: NEAR }} />
      <div className="road" />
      <div className="rider-track">
        {tag && (
          <div className="pop absolute -top-11 left-28 z-10 rounded-2xl border-[2.5px] border-ink bg-white px-3 py-1 font-display text-xl font-extrabold tabular" style={{ boxShadow: '3px 3px 0 #1E1B3A' }}>
            {tag}
          </div>
        )}
        <Rider className="relative w-full" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mascot and object illustrations                                     */
/* ------------------------------------------------------------------ */
export function Tiffin({ className = '', mood = 'none', animate = true }) {
  return (
    <svg viewBox="0 0 120 120" className={`${animate ? 'wobble' : ''} ${className}`} role="img" aria-label="Tiffin box">
      <ellipse cx="60" cy="110" rx="34" ry="5" fill={C.ink} opacity="0.15" />
      <rect x="26" y="80" width="68" height="26" rx="9" fill={C.teal} stroke={C.ink} strokeWidth="4" />
      <rect x="26" y="54" width="68" height="26" rx="9" fill={C.yellow} stroke={C.ink} strokeWidth="4" />
      <rect x="26" y="28" width="68" height="26" rx="9" fill={C.orange} stroke={C.ink} strokeWidth="4" />
      <path d="M44 28 C44 6 76 6 76 28" fill="none" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      <line x1="34" y1="26" x2="34" y2="106" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      <line x1="86" y1="26" x2="86" y2="106" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      {mood !== 'none' && (
        <g>
          <circle cx="50" cy="66" r="4" fill={C.ink} />
          <circle cx="70" cy="66" r="4" fill={C.ink} />
          {mood === 'happy' ? (
            <path d="M50 72 Q60 84 70 72" fill="none" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
          ) : (
            <path d="M51 78 Q60 70 69 78" fill="none" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
          )}
        </g>
      )}
    </svg>
  );
}

export function Thali({ className = '' }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="A plate of food">
      <g stroke={C.ink} strokeWidth="2.5" fill="none" strokeLinecap="round">
        <path className="steam" d="M46 22 q-6 -8 0 -14" />
        <path className="steam" style={{ animationDelay: '0.6s' }} d="M60 20 q-6 -8 0 -14" />
        <path className="steam" style={{ animationDelay: '1.2s' }} d="M74 22 q-6 -8 0 -14" />
      </g>
      <circle cx="60" cy="70" r="44" fill="#fff" stroke={C.ink} strokeWidth="4" />
      <circle cx="60" cy="70" r="33" fill={C.lav} stroke={C.ink} strokeWidth="3" />
      <circle cx="46" cy="58" r="11" fill={C.orange} stroke={C.ink} strokeWidth="3" />
      <circle cx="76" cy="62" r="11" fill={C.lime} stroke={C.ink} strokeWidth="3" />
      <circle cx="58" cy="84" r="11" fill={C.yellow} stroke={C.ink} strokeWidth="3" />
      <circle cx="80" cy="84" r="6" fill={C.pink} stroke={C.ink} strokeWidth="3" />
    </svg>
  );
}

export function Friends({ className = '' }) {
  const Person = ({ x, y, body, size = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-22 56 C-22 28 22 28 22 56 Z" fill={body} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
      <circle cy="14" r="15" fill={C.skin} stroke={C.ink} strokeWidth="4" />
      <path d="M-14 8 C-12 -6 12 -6 14 8 C6 2 -6 2 -14 8" fill={C.ink} />
    </g>
  );
  return (
    <svg viewBox="0 0 160 110" className={className} role="img" aria-label="Three friends sharing a bill">
      <Person x={36} y={44} body={C.pink} size={0.9} />
      <Person x={124} y={44} body={C.teal} size={0.9} />
      <Person x={80} y={36} body={C.yellow} size={1.1} />
      <g className="wobble" style={{ transformOrigin: '80px 18px' }}>
        <circle cx="80" cy="14" r="12" fill={C.orange} stroke={C.ink} strokeWidth="3.5" />
        <text x="80" y="20" textAnchor="middle" fontSize="16" fontWeight="800" fontFamily="'Bricolage Grotesque Variable',sans-serif" fill="#fff" stroke={C.ink} strokeWidth="1" paintOrder="stroke">₹</text>
      </g>
    </svg>
  );
}

export function BookCup({ className = '' }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Book and a cup of chai">
      <path d="M8 56 L56 66 L56 108 L8 98 Z" fill={C.lav} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M56 66 L104 56 L104 98 L56 108 Z" fill="#fff" stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
      <g stroke={C.ink} strokeWidth="3" strokeLinecap="round" opacity="0.5">
        <line x1="18" y1="72" x2="46" y2="78" /><line x1="18" y1="82" x2="46" y2="88" />
        <line x1="66" y1="78" x2="94" y2="72" /><line x1="66" y1="88" x2="94" y2="82" />
      </g>
      <g stroke={C.ink} strokeWidth="3" fill="none" strokeLinecap="round">
        <path className="steam" d="M70 34 q-6 -8 0 -14" />
        <path className="steam" style={{ animationDelay: '0.8s' }} d="M82 34 q-6 -8 0 -14" />
      </g>
      <path d="M62 38 L90 38 L86 62 L66 62 Z" fill={C.orange} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M90 42 C102 42 102 56 88 56" fill="none" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function Shop({ className = '' }) {
  return (
    <svg viewBox="0 0 80 80" className={className} role="img" aria-label="Restaurant">
      <rect x="10" y="34" width="60" height="38" rx="4" fill="#fff" stroke={C.ink} strokeWidth="4" />
      <path d="M6 34 L12 14 L68 14 L74 34 Z" fill={C.orange} stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M26 14 L22 34 M40 14 L40 34 M54 14 L58 34" stroke={C.ink} strokeWidth="3" />
      <rect x="32" y="46" width="16" height="26" rx="3" fill={C.yellow} stroke={C.ink} strokeWidth="3.5" />
    </svg>
  );
}

export function Hostel({ className = '' }) {
  return (
    <svg viewBox="0 0 80 80" className={className} role="img" aria-label="Your hostel or home">
      <rect x="12" y="18" width="56" height="54" rx="4" fill={C.lav} stroke={C.ink} strokeWidth="4" />
      <g fill={C.yellow} stroke={C.ink} strokeWidth="3">
        <rect x="20" y="26" width="10" height="10" rx="2" /><rect x="35" y="26" width="10" height="10" rx="2" /><rect x="50" y="26" width="10" height="10" rx="2" />
        <rect x="20" y="44" width="10" height="10" rx="2" /><rect x="50" y="44" width="10" height="10" rx="2" />
      </g>
      <rect x="33" y="52" width="14" height="20" rx="3" fill={C.orange} stroke={C.ink} strokeWidth="3.5" />
      <path d="M40 18 L40 6 L54 10 L40 14" fill={C.pink} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

export function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: ((i * 53) % 100) / 100,
        dur: 1.6 + ((i * 29) % 12) / 10,
        color: [C.orange, C.yellow, C.teal, C.pink, C.violet, C.lime][i % 6],
        w: 8 + (i % 3) * 3,
      })),
    []
  );
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-64 overflow-hidden" aria-hidden="true">
      {bits.map((b, i) => (
        <span
          key={i}
          className="confetti-bit absolute top-0 block"
          style={{ left: `${b.left}%`, width: b.w, height: b.w * 1.5, background: b.color, border: '2px solid #1E1B3A', borderRadius: 3, animation: `confetti ${b.dur}s ${b.delay}s ease-in both` }}
        />
      ))}
    </div>
  );
}

export function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className="grid h-10 w-10 place-items-center rounded-2xl border-[2.5px] border-ink bg-yellow font-display text-2xl font-extrabold text-ink" style={{ boxShadow: '2px 3px 0 #1E1B3A', transform: 'rotate(-6deg)' }} aria-hidden="true">
        ₹
      </span>
      <span className="font-display text-2xl font-extrabold tracking-tight">POCKET</span>
    </span>
  );
}
