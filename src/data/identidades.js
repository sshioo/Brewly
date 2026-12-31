// Letra y borde de portada de cada rubro. Su ilustración está en components/store/HeroScene.jsx.
const fontUrl = (family) => `https://fonts.googleapis.com/css2?family=${family.replaceAll(' ', '+')}&display=swap`
const identity = (family, fallback, edge) => ({ font: `"${family}", ${fallback}`, fontUrl: fontUrl(family), edge })

const IDENTIDADES = {
  restaurante: identity('Young Serif', 'Georgia, serif', 'recto'),
  heladeria: identity('Bagel Fat One', 'system-ui, sans-serif', 'goteo'),
  jugueria: identity('Lilita One', 'system-ui, sans-serif', 'ola'),
  cafeteria: identity('Gloock', 'Georgia, serif', 'curva'),
  panaderia: identity('Abril Fatface', 'Georgia, serif', 'festón'),
}

const BASE = { font: '"Instrument Serif", Georgia, serif', fontUrl: null, edge: 'recto' }

export function getIdentidad(rubro) {
  return Object.hasOwn(IDENTIDADES, rubro) ? IDENTIDADES[rubro] : BASE
}
