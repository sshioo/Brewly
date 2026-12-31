import { PLANTILLAS } from './plantillas.js'

// Combinaciones listas: el fondo siempre es claro para que la carta se lea bien.
const COMBINACIONES = [
  { name: 'Rojo brasa', primary: '#9c341b', accent: '#e0a030', background: '#fbeae0' },
  { name: 'Frambuesa', primary: '#b0305f', accent: '#f2a6bf', background: '#fdebf1' },
  { name: 'Verde fresco', primary: '#2c6e30', accent: '#f29a1f', background: '#edf5df' },
  { name: 'Azul marino', primary: '#1d3f6e', accent: '#e8b04a', background: '#eef3f9' },
  { name: 'Turquesa', primary: '#0f6b6b', accent: '#f2785c', background: '#e6f4f2' },
  { name: 'Morado uva', primary: '#5b2a7a', accent: '#e59ad0', background: '#f5edf9' },
  { name: 'Mostaza', primary: '#f2b632', accent: '#8a3b12', background: '#fff8e3' },
  { name: 'Negro clásico', primary: '#1f1c1a', accent: '#c9a45c', background: '#f6f3ee' },
]

export function getPaletas(rubro) {
  const original = PLANTILLAS.find((item) => item.id === rubro)?.theme
  if (!original) return COMBINACIONES
  const { primary, accent, background } = original
  return [
    { name: 'Original', primary, accent, background },
    ...COMBINACIONES.filter((item) => item.primary !== primary),
  ]
}
