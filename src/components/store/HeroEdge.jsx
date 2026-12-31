// Remata la portada con una forma propia del rubro. El goteo cae sobre la carta; las demás recortan la portada.
const CUTS = {
  ola: 'M0 60C120 10 240 10 360 48S600 96 720 54 960 0 1080 34s240 50 360 16v50H0z',
  curva: 'M0 100V20Q720 120 1440 20v80z',
}

export default function HeroEdge({ edge, color, background }) {
  if (edge === 'goteo') {
    return (
      <svg viewBox="0 0 1440 110" preserveAspectRatio="xMidYMin slice" overflow="visible" aria-hidden="true" className="absolute inset-x-0 top-[calc(100%-1px)] h-16 w-full sm:h-24">
        <path
          d="M0 0h1440v34c-20 34-56 34-70 4-14 60-72 62-84 6-14 26-52 26-64 0-10 84-74 84-84 4-16 30-60 30-74 0-14 54-70 54-82 0-14 30-56 30-70 2-10 86-78 88-90 2-14 26-54 26-68 0-14 62-74 62-86 0-14 28-54 28-68 0-12 76-76 78-88 2-14 28-58 28-72 0-14 52-68 54-82 0-14 30-56 30-70 0-12 82-78 80-88 0-14 28-54 28-68 0-14 48-60 48-68 6-20 28-50 18-64-6z"
          fill={color}
        />
      </svg>
    )
  }
  if (edge === 'festón') {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-px h-5"
        style={{ backgroundImage: `radial-gradient(circle at 20px 22px, ${background} 19px, transparent 20px)`, backgroundSize: '40px 20px', backgroundPosition: 'center' }}
      />
    )
  }
  if (!Object.hasOwn(CUTS, edge)) return null
  return (
    <svg viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 -bottom-px h-10 w-full sm:h-20">
      <path d={CUTS[edge]} fill={background} />
    </svg>
  )
}
