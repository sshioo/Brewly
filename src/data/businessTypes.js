// Ejemplos ficticios para la landing: muestran cómo cambia la misma plantilla según el rubro.
export const BUSINESS_TYPES = [
  {
    id: 'restaurante',
    name: 'Restaurante',
    exampleName: 'Restaurante El Fogón',
    tagline: 'Cocina casera, de la olla a tu mesa',
    menuIdeas: 'Entradas, platos de fondo, menú del día y bebidas',
    theme: { primary: '#9c341b', accent: '#eeb04c', background: '#fbeadf' },
  },
  {
    id: 'heladeria',
    name: 'Heladería',
    exampleName: 'Heladería La Plaza',
    tagline: 'Helados artesanales y copas para compartir',
    menuIdeas: 'Sabores, tamaños, copas y paletas',
    theme: { primary: '#b0305f', accent: '#f7a8c1', background: '#fdebf1' },
  },
  {
    id: 'jugueria',
    name: 'Juguería',
    exampleName: 'Juguería Fruta Viva',
    tagline: 'Fruta del día, exprimida al momento',
    menuIdeas: 'Jugos, batidos, ensaladas de fruta y sánguches',
    theme: { primary: '#2c6e30', accent: '#f6a623', background: '#edf5df' },
  },
  {
    id: 'cafeteria',
    name: 'Cafetería',
    exampleName: 'Café de la esquina',
    tagline: 'Café recién molido y algo dulce',
    menuIdeas: 'Cafés, bebidas frías, postres y desayunos',
    theme: { primary: '#5a3a24', accent: '#d9a15a', background: '#f8eee2' },
  },
  {
    id: 'panaderia',
    name: 'Panadería',
    exampleName: 'Panadería San Martín',
    tagline: 'Pan caliente, mañana y tarde',
    menuIdeas: 'Panes, pasteles, tortas por encargo y bocaditos',
    theme: { primary: '#7d4f0e', accent: '#edc36a', background: '#faf1d9' },
  },
]

// Última tarjeta de la portada y de las plantillas; su verde azulado es el del camión de la imagen.
export const OTRO_RUBRO = {
  id: 'otro',
  name: '¿Otro rubro?',
  detail: 'Pastelerías, food trucks o bares: las categorías las defines tú.',
  theme: { primary: '#14605c', background: '#e3f3ef' },
  to: '/admin?modo=registro&rubro=otro',
}
