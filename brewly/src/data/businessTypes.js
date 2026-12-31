// Ejemplos ficticios para la landing: muestran cómo cambia la misma plantilla según el rubro.
export const BUSINESS_TYPES = [
  {
    id: 'restaurante',
    name: 'Restaurante',
    exampleName: 'Restaurante El Fogón',
    tagline: 'Cocina casera, de la olla a tu mesa',
    menuIdeas: 'Entradas, platos de fondo, menú del día y bebidas',
    theme: { primary: '#9c341b', accent: '#eeb04c', background: '#fbeadf' },
    sections: [
      { title: 'Entradas', items: [['Ceviche', 2800], ['Causa', 1600]] },
      { title: 'Fondos', items: [['Lomo saltado', 3200], ['Ají de gallina', 2600, true]] },
    ],
  },
  {
    id: 'heladeria',
    name: 'Heladería',
    exampleName: 'Heladería La Plaza',
    tagline: 'Helados artesanales y copas para compartir',
    menuIdeas: 'Sabores, tamaños, copas y paletas',
    theme: { primary: '#b0305f', accent: '#f7a8c1', background: '#fdebf1' },
    sections: [
      { title: 'Conos', items: [['Una bola', 600], ['Dos bolas', 1000]] },
      { title: 'Copas', items: [['Copa de fresa', 1500], ['Banana split', 1800, true]] },
    ],
  },
  {
    id: 'jugueria',
    name: 'Juguería',
    exampleName: 'Juguería Fruta Viva',
    tagline: 'Fruta del día, exprimida al momento',
    menuIdeas: 'Jugos, batidos, ensaladas de fruta y sánguches',
    theme: { primary: '#2c6e30', accent: '#f6a623', background: '#edf5df' },
    sections: [
      { title: 'Jugos', items: [['Naranja', 700], ['Papaya', 800]] },
      { title: 'Batidos', items: [['Lúcuma con leche', 1100], ['Fresa con leche', 1000, true]] },
    ],
  },
  {
    id: 'cafeteria',
    name: 'Cafetería',
    exampleName: 'Café de la esquina',
    tagline: 'Café recién molido y algo dulce',
    menuIdeas: 'Cafés, bebidas frías, postres y desayunos',
    theme: { primary: '#5a3a24', accent: '#d9a15a', background: '#f8eee2' },
    sections: [
      { title: 'Cafés', items: [['Cappuccino', 850], ['Flat white', 950]] },
      { title: 'Postres', items: [['Croissant', 750], ['Torta de chocolate', 1200, true]] },
    ],
  },
  {
    id: 'panaderia',
    name: 'Panadería',
    exampleName: 'Panadería San Martín',
    tagline: 'Pan caliente, mañana y tarde',
    menuIdeas: 'Panes, pasteles, tortas por encargo y bocaditos',
    theme: { primary: '#7d4f0e', accent: '#edc36a', background: '#faf1d9' },
    sections: [
      { title: 'Panes', items: [['Pan de yema', 100], ['Ciabatta', 150]] },
      { title: 'Pasteles', items: [['Empanada', 600], ['Pie de limón', 900, true]] },
    ],
  },
]
