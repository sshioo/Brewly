import { Link } from 'react-router-dom'
import { getIdentidad } from '../../data/identidades'
import HeroScene from './HeroScene'

export default function RubroCard({ id, name, detail, theme, to }) {
  const { font, fontUrl } = getIdentidad(id)
  return (
    <>
      {fontUrl && <link rel="stylesheet" href={fontUrl} precedence="default" />}
      <Link
        to={to}
        className="group relative block h-96 overflow-hidden rounded-3xl p-7 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cafe-900"
        style={{ backgroundColor: theme.primary }}
      >
        <span className="block text-4xl leading-none" style={{ fontFamily: font }}>{name}</span>
        <span className="mt-2 block text-base leading-snug">{detail}</span>
        <HeroScene rubro={id} accent={theme.accent} className="absolute -bottom-24 left-1/2 w-[21rem] -translate-x-1/2 transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none" />
      </Link>
    </>
  )
}
