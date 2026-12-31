import { pickFoodArt } from '../../lib/foodArt'

const CREAM = '#fff6e6'
const CRUST = '#d8923f'
const CRUST_DARK = '#b06a24'
const GLASS = '#ffffff'

const shine = (d) => <path d={d} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".55" />

function Slice({ x, y, r, color }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={color} />
      <circle r={r * 0.82} fill={CREAM} />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path key={angle} d={`M0 0L${r * 0.68} ${-r * 0.3}A${r * 0.75} ${r * 0.75} 0 0 1 ${r * 0.68} ${r * 0.3}z`} transform={`rotate(${angle})`} fill={color} />
      ))}
    </g>
  )
}

const DRAWINGS = {
  cono: (c) => (
    <>
      <path d="M36 60h48L60 114z" fill="#e3a251" />
      <path d="M44 62l24 34M58 62l15 21M76 62L52 96M62 62L47 83" stroke="#b9752b" strokeWidth="2.5" />
      <circle cx="60" cy="38" r="27" fill={c} />
      <path d="M31 52c0-6 58-6 58 0 0 9-9 10-11 4-2 8-13 9-16 2-2 9-13 8-14 0-3 7-17 4-17-6z" fill={c} />
      {shine('M42 34a19 19 0 0 1 12-14')}
      <path d="M66 24l5 3M74 36l1 6M60 40l5-2M48 46l5 2" stroke={CREAM} strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  conoDoble: (c) => (
    <>
      <path d="M38 66h44l-22 50z" fill="#e3a251" />
      <path d="M46 68l20 28M60 68l13 18M74 68L54 98M60 68L47 86" stroke="#b9752b" strokeWidth="2.5" />
      <circle cx="42" cy="46" r="23" fill={c} />
      <circle cx="78" cy="46" r="23" fill={CREAM} />
      <path d="M17 58h86c0 9-11 10-14 3-3 8-14 8-17 1-3 9-15 9-18 0-3 7-14 7-17-1-4 8-20 7-20-3z" fill={c} />
      {shine('M27 42a16 16 0 0 1 10-11')}
    </>
  ),
  conoTriple: (c) => (
    <>
      <path d="M38 70h44l-22 47z" fill="#e3a251" />
      <path d="M46 72l19 26M60 72l13 17M74 72L55 100M60 72L47 89" stroke="#b9752b" strokeWidth="2.5" />
      <circle cx="42" cy="54" r="21" fill="#7a4329" />
      <circle cx="78" cy="54" r="21" fill={CREAM} />
      <circle cx="60" cy="28" r="23" fill={c} />
      <path d="M36 38c0-5 48-5 48 0 0 8-9 9-11 3-3 8-11 8-14 0-2 7-10 7-12 1-3 5-11 3-11-4z" fill={c} />
      <path d="M20 64h80c0 8-10 9-13 3-3 7-13 7-16 0-3 8-14 8-17 0-3 7-13 7-16 0-3 6-18 5-18-3z" fill={CREAM} />
      {shine('M44 26a16 16 0 0 1 10-12')}
    </>
  ),
  copa: (c) => (
    <>
      <circle cx="44" cy="40" r="17" fill={CREAM} />
      <circle cx="76" cy="40" r="17" fill={c} />
      <circle cx="60" cy="28" r="17" fill={c} opacity=".8" />
      <circle cx="60" cy="9" r="6" fill="#c81f3f" />
      <path d="M22 46h76c0 24-15 34-32 37v17h16v8H38v-8h16V83C37 80 22 70 22 46z" fill="#cfe4ea" />
      <path d="M28 52h64c-2 16-14 24-32 24S30 68 28 52z" fill={c} opacity=".75" />
      {shine('M33 58c3 8 8 12 14 15')}
    </>
  ),
  paleta: (c) => (
    <>
      <rect x="53" y="80" width="14" height="34" rx="7" fill="#e6bd85" />
      <path d="M34 36a26 26 0 0 1 52 0v46a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6z" fill={c} />
      <path d="M34 36a26 26 0 0 1 52 0v12c-6 8-11 0-16 5s-12 3-17-2-13 5-19-1z" fill={CREAM} opacity=".55" />
      {shine('M44 62V36')}
    </>
  ),
  pote: (c) => (
    <>
      <circle cx="44" cy="38" r="17" fill={c} />
      <circle cx="76" cy="38" r="17" fill={CREAM} />
      <circle cx="60" cy="28" r="17" fill="#f3b6c8" />
      <path d="M24 48h72l-8 58a6 6 0 0 1-6 5H38a6 6 0 0 1-6-5z" fill={c} />
      <path d="M30 68h60l-3 22H33z" fill={CREAM} />
      <rect x="20" y="42" width="80" height="12" rx="6" fill={CREAM} />
    </>
  ),
  vaso: (c) => (
    <>
      <path d="M66 50L76 8h16" fill="none" stroke="#e84f6b" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M30 32h60l-7 74a6 6 0 0 1-6 5H43a6 6 0 0 1-6-5z" fill={GLASS} opacity=".75" />
      <path d="M33 46c9-6 18 5 27 0s18-5 27 0l-6 57a4 4 0 0 1-4 3H43a4 4 0 0 1-4-3z" fill={c} />
      <Slice x={33} y={33} r={18} color={c} />
      {shine('M46 66l3 28')}
    </>
  ),
  batido: (c) => (
    <>
      <path d="M68 34L76 4" stroke="#e84f6b" strokeWidth="6" strokeLinecap="round" />
      <path d="M34 40a13 13 0 0 1 12-20 17 17 0 0 1 30 0 13 13 0 0 1 10 20z" fill={CREAM} />
      <path d="M32 38h56l-9 62H41z" fill={c} />
      <path d="M32 38h56l-2 12c-8 8-12-2-18 3s-12 3-17-1-11 4-17-1z" fill={CREAM} />
      <rect x="38" y="99" width="44" height="11" rx="5" fill="#cfe4ea" />
      {shine('M46 62l3 26')}
    </>
  ),
  frio: (c) => (
    <>
      <path d="M64 40L72 6" stroke="#2c6e30" strokeWidth="6" strokeLinecap="round" />
      <path d="M32 34h56l-7 72a6 6 0 0 1-6 5H45a6 6 0 0 1-6-5z" fill={GLASS} opacity=".8" />
      <path d="M34 50h52l-5 54a4 4 0 0 1-4 3H43a4 4 0 0 1-4-3z" fill={c} />
      <g fill={GLASS} opacity=".6">
        <rect x="42" y="42" width="17" height="17" rx="4" transform="rotate(-12 50 50)" />
        <rect x="62" y="46" width="17" height="17" rx="4" transform="rotate(16 70 54)" />
        <rect x="48" y="64" width="15" height="15" rx="4" transform="rotate(24 55 71)" />
      </g>
      <rect x="28" y="30" width="64" height="8" rx="4" fill={CREAM} />
    </>
  ),
  taza: (c) => (
    <>
      <path d="M46 26c-6-8 6-11 0-19M64 26c-6-8 6-11 0-19" fill="none" stroke="#b9a08a" strokeWidth="5" strokeLinecap="round" />
      <path d="M84 50h8a14 14 0 0 1 0 28H80" fill="none" stroke={CREAM} strokeWidth="9" />
      <path d="M22 42h66v24a30 30 0 0 1-30 30h-6a30 30 0 0 1-30-30z" fill={CREAM} />
      <ellipse cx="55" cy="42" rx="33" ry="8" fill={c} />
      <path d="M43 42c6-5 18-5 24 0-6 4-18 4-24 0z" fill="#e6bd85" />
      <ellipse cx="55" cy="103" rx="46" ry="7" fill={CREAM} />
      <path d="M32 58c1 10 5 17 11 21" fill="none" stroke="#e2cfb8" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  ensalada: () => (
    <>
      <circle cx="38" cy="46" r="15" fill="#e84f6b" />
      <circle cx="82" cy="46" r="15" fill="#7fb84a" />
      <circle cx="82" cy="46" r="6" fill={CREAM} />
      <Slice x={60} y={36} r={20} color="#f59a23" />
      <circle cx="52" cy="54" r="7" fill="#5a3b86" />
      <circle cx="70" cy="56" r="7" fill="#5a3b86" />
      <path d="M12 56h96a48 46 0 0 1-34 46H46a48 46 0 0 1-34-46z" fill={CREAM} />
      <rect x="42" y="100" width="36" height="9" rx="4" fill="#e6bd85" />
      <path d="M24 68c4 12 11 20 20 25" fill="none" stroke="#e2cfb8" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  sanguche: () => (
    <>
      <path d="M14 48c0-20 20-30 46-30s46 10 46 30z" fill={CRUST} />
      <path d="M40 30l6-3M60 26h6M78 34l5 3M54 38l6-2" stroke={CREAM} strokeWidth="4" strokeLinecap="round" />
      <path d="M10 52c8-6 14 6 24 0s16 6 26 0 16 6 26 0 16 6 24 0v10H10z" fill="#6fae3f" />
      <rect x="14" y="60" width="92" height="9" rx="4" fill="#dd4030" />
      <path d="M14 68h92L88 82 76 70z" fill="#f7c531" />
      <rect x="14" y="72" width="92" height="9" rx="4" fill="#8a4a2a" />
      <path d="M14 84h92v6a14 14 0 0 1-14 14H28a14 14 0 0 1-14-14z" fill={CRUST} />
    </>
  ),
  croissant: () => (
    <>
      <path d="M10 84c0-36 22-58 50-58s50 22 50 58c-8 6-18 2-22-8-6-10-16-16-28-16s-22 6-28 16c-4 10-14 14-22 8z" fill={CRUST} />
      <path d="M46 28l-6 36M74 28l6 36M26 42l6 34M94 42l-6 34" stroke={CRUST_DARK} strokeWidth="5" strokeLinecap="round" />
      {shine('M52 38c5-2 11-2 16 0')}
    </>
  ),
  empanada: () => (
    <>
      <path d="M8 84a52 52 0 0 1 104 0c0 8-6 12-14 12H22c-8 0-14-4-14-12z" fill={CRUST} />
      <path d="M10 82c6 10 10 0 16 6s10-3 17 3 11-3 17 2 11-5 17 0 10-7 17-3 9-2 16-8" fill="none" stroke={CRUST_DARK} strokeWidth="5" strokeLinecap="round" />
      <path d="M48 56l5 7M62 52l3 8M76 58l1 8" stroke={CRUST_DARK} strokeWidth="4" strokeLinecap="round" />
      {shine('M26 66a38 38 0 0 1 18-20')}
    </>
  ),
  alfajor: () => (
    <>
      <rect x="16" y="28" width="88" height="24" rx="12" fill="#f1d9a8" />
      <rect x="20" y="50" width="80" height="16" rx="8" fill="#b9652a" />
      <rect x="16" y="64" width="88" height="24" rx="12" fill="#f1d9a8" />
      <path d="M30 36h.1M46 42h.1M62 35h.1M78 41h.1M92 37h.1" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="60" cy="101" rx="50" ry="6" fill={CREAM} />
    </>
  ),
  porcion: (c) => (
    <>
      <path d="M12 54L86 30a22 22 0 0 1 22 24z" fill={CREAM} />
      <path d="M12 54h96v44H12z" fill={c} />
      <path d="M12 70h96v9H12z" fill={CREAM} />
      <path d="M12 54h96v6c-6 9-11 1-17 5s-12 4-17-1-12 6-18 0-12 5-18 0-10 5-14 1-8 4-12-1z" fill={CREAM} />
      <circle cx="82" cy="28" r="10" fill="#d42a48" />
      <path d="M82 18c1-6 5-9 10-10" fill="none" stroke="#2c6e30" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="60" cy="103" rx="54" ry="6" fill="#fff" />
    </>
  ),
  tortaEntera: (c) => (
    <>
      <path d="M22 40h76v56H22z" fill={c} />
      <path d="M22 66h76v9H22z" fill={CREAM} />
      <path d="M18 44a12 12 0 0 1 12-12h60a12 12 0 0 1 12 12v6c-5 10-12 8-14 1-3 10-12 9-14 0-3 11-12 9-14 0-3 9-12 10-14 0-3 9-11 9-14 0-2 7-9 9-14-1z" fill={CREAM} />
      {[36, 60, 84].map((x) => <circle key={x} cx={x} cy="25" r="9" fill="#d42a48" />)}
      <path d="M8 96h104l-6 8H14zM50 104h20v8H50z" fill="#cfe4ea" />
    </>
  ),
  pan: () => (
    <>
      <path d="M8 70c0-24 24-38 52-38s52 14 52 38c0 14-10 24-24 24H32C18 94 8 84 8 70z" fill={CRUST} />
      <path d="M32 46c8 4 11 14 9 24M56 40c8 5 11 16 9 27M80 44c7 5 10 14 8 23" fill="none" stroke="#f4d08f" strokeWidth="9" strokeLinecap="round" />
      <path d="M18 80c6 8 14 8 22 8h40c8 0 16 0 22-8" fill="none" stroke={CRUST_DARK} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  panRedondo: () => (
    <>
      <ellipse cx="60" cy="100" rx="44" ry="6" fill={CREAM} />
      <circle cx="60" cy="60" r="42" fill={CRUST} />
      <path d="M60 24c-5 22-5 50 0 72M24 60c22-5 50-5 72 0" fill="none" stroke="#f4d08f" strokeWidth="9" strokeLinecap="round" />
      {shine('M28 46a34 34 0 0 1 14-16')}
    </>
  ),
  molde: () => (
    <>
      <path d="M40 26h50c14 0 22 8 22 18 0 7-4 11-8 13v41H40z" fill={CRUST_DARK} />
      <path d="M8 44c0-11 10-18 32-18s32 7 32 18c0 7-4 11-8 13v41H16V57c-4-2-8-6-8-13z" fill={CRUST} />
      <path d="M16 45c0-7 8-11 24-11s24 4 24 11c0 4-3 6-8 7v38H24V52c-5-1-8-3-8-7z" fill="#f7dfae" />
      <path d="M34 50h.1M46 60h.1M36 72h.1M46 82h.1M44 46h.1" stroke={CRUST} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  plato: (c) => (
    <>
      <circle cx="60" cy="60" r="52" fill="#fff" />
      <circle cx="60" cy="60" r="38" fill="#f1e6d8" />
      <path d="M34 62c-2-18 12-28 28-26s26 12 24 28-14 22-28 21-22-9-24-23z" fill={c} />
      <path d="M48 52l12 6M66 48l-4 14M54 70l14-2M74 62l4 8" stroke={CREAM} strokeWidth="5" strokeLinecap="round" />
      <path d="M50 40c-8-2-12 4-10 10 7 1 11-4 10-10zM80 52c2-8-4-12-10-10-1 7 4 11 10 10z" fill="#4f8f34" />
    </>
  ),
}

export default function FoodArt({ product, rubro, className = '' }) {
  const { kind, color } = pickFoodArt(product, rubro)
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className}>
      {DRAWINGS[kind](color)}
    </svg>
  )
}
