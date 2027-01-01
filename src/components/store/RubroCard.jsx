import { Link } from 'react-router-dom'
import { getIdentidad } from '../../data/identidades'

export default function RubroCard({ id, name, detail, theme, to }) {
  const { font, fontUrl } = getIdentidad(id)
  return (
    <>
      {fontUrl && <link rel="stylesheet" href={fontUrl} />}
      <Link
        to={to}
        className="group relative block h-60 overflow-hidden rounded-3xl p-4 text-white sm:h-96 sm:p-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cafe-900"
        style={{ backgroundColor: theme.primary }}
      >
        <span className="block text-[clamp(1.05rem,5.2vw,1.5rem)] leading-none sm:text-4xl" style={{ fontFamily: font }}>{name}</span>
        <span className="mt-2 hidden text-base leading-snug sm:block">{detail}</span>
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 h-36 w-36 -translate-x-1/2 rounded-t-full sm:h-52 sm:w-52"
          style={{ backgroundColor: theme.background }}
        />
        <img
          src={`/inicio/3d-${id}.webp`}
          alt=""
          width="560"
          height="560"
          loading="lazy"
          className="absolute -bottom-3 left-1/2 h-auto w-48 max-w-none sm:w-[18rem] -translate-x-1/2 transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-105 motion-reduce:transition-none"
        />
      </Link>
    </>
  )
}
