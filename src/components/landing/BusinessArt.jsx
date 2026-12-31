const DRAWINGS = {
  cafeteria: (a, b) => (
    <>
      <path d="M46 30c-6-8 6-12 0-20M64 30c-6-8 6-12 0-20" fill="none" stroke={b} strokeWidth="5" strokeLinecap="round" />
      <path d="M84 50h9a14 14 0 0 1 0 28H82" fill="none" stroke={a} strokeWidth="8" />
      <path d="M24 42h62v28a27 27 0 0 1-27 27h-8a27 27 0 0 1-27-27z" fill={a} />
      <rect x="16" y="102" width="78" height="8" rx="4" fill={b} />
    </>
  ),
  heladeria: (a, b) => (
    <>
      <path d="M36 58h48L60 114z" fill={b} />
      <path d="M44 74l24 22M76 74L52 96" stroke={a} strokeWidth="3" opacity=".45" />
      <circle cx="46" cy="46" r="18" fill={a} />
      <circle cx="74" cy="46" r="18" fill="#fff" />
      <circle cx="60" cy="26" r="18" fill={b} />
      <circle cx="60" cy="7" r="6" fill={a} />
    </>
  ),
  jugueria: (a, b) => (
    <>
      <path d="M66 40L78 6h14" fill="none" stroke={a} strokeWidth="5" strokeLinecap="round" />
      <path d="M30 34h60l-8 76H38z" fill="#fff" />
      <path d="M33 54h54l-6 52H39z" fill={b} />
      <circle cx="32" cy="34" r="19" fill={b} />
      <circle cx="32" cy="34" r="13" fill="#fff" />
      <path d="M32 21v26M19 34h26M23 25l18 18M41 25L23 43" stroke={b} strokeWidth="3" />
    </>
  ),
  restaurante: (a, b) => (
    <>
      <path d="M18 82a42 42 0 0 1 84 0z" fill={a} />
      <circle cx="60" cy="34" r="7" fill={b} />
      <path d="M32 74a28 28 0 0 1 20-22" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".6" />
      <rect x="8" y="88" width="104" height="10" rx="5" fill={b} />
    </>
  ),
  otro: (a, b) => (
    <>
      <path d="M22 56h76v50H22z" fill={a} />
      <path d="M34 68h22v38H34zM66 68h22v20H66z" fill="#fff" />
      <path d="M24 16h72l14 34H10z" fill={b} />
      <path d="M10 50a12.5 12.5 0 0 0 25 0 12.5 12.5 0 0 0 25 0 12.5 12.5 0 0 0 25 0 12.5 12.5 0 0 0 25 0z" fill={a} />
    </>
  ),
  panaderia: (a, b) => (
    <>
      <path d="M14 62c0-24 20-34 46-34s46 10 46 34c0 8-5 12-10 13v23a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8V75c-5-1-10-5-10-13z" fill={a} />
      <path d="M26 62c0-15 14-23 34-23s34 8 34 23c0 4-4 6-8 6v24a4 4 0 0 1-4 4H38a4 4 0 0 1-4-4V68c-4 0-8-2-8-6z" fill={b} />
    </>
  ),
}

export default function BusinessArt({ type, primary, accent, className = '' }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className}>
      {Object.hasOwn(DRAWINGS, type) && DRAWINGS[type](primary, accent)}
    </svg>
  )
}
