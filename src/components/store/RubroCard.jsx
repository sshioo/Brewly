import { Link } from 'react-router-dom'
import { getIdentidad } from '../../data/identidades'

export default function RubroCard({ id, name, detail, theme, to }) {
  const { font, fontUrl } = getIdentidad(id)
  return (
    <>
      {fontUrl && <link rel="stylesheet" href={fontUrl} />}
      <Link
        to={to}
        className="group relative block h-96 overflow-hidden rounded-3xl p-7 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cafe-900"
        style={{ backgroundColor: theme.primary }}
      >
        <span className="block text-4xl leading-none" style={{ fontFamily: font }}>{name}</span>
        <span className="mt-2 block text-base leading-snug">{detail}</span>
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 h-52 w-52 -translate-x-1/2 rounded-t-full"
          style={{ backgroundColor: theme.background }}
        />
        <img
          src={`/inicio/3d-${id}.webp`}
          alt=""
          width="560"
          height="560"
          loading="lazy"
          className="absolute -bottom-3 left-1/2 h-auto w-[18rem] max-w-none -translate-x-1/2 transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-105 motion-reduce:transition-none"
        />
      </Link>
    </>
  )
}
