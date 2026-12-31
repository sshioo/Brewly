import { BUSINESS_TYPES } from './businessTypes.js'

// Punto de partida de cada negocio nuevo. Los productos son [nombre, descripción, precio en céntimos].
// Para añadir un rubro: agrégalo en businessTypes.js, su dibujo en BusinessArt.jsx y su carta aquí.
const CARTAS = {
  restaurante: {
    layout: 'carta',
    hours: ['12:00', '22:00'],
    categories: [
      ['Entradas', 'Para abrir el apetito.', [
        ['Ceviche', 'Pescado fresco, limón, cebolla y camote.', 2800],
        ['Causa rellena', 'Papa amarilla con pollo y palta.', 1600],
        ['Papa a la huancaína', 'Crema de ají amarillo y queso fresco.', 1400],
      ]],
      ['Platos de fondo', 'Servidos con su guarnición.', [
        ['Lomo saltado', 'Res al wok con papas fritas y arroz.', 3200],
        ['Ají de gallina', 'Crema de ají amarillo, papa y arroz.', 2600],
        ['Arroz con mariscos', 'Mariscos del día y culantro.', 3400],
        ['Tallarines verdes', 'Con bistec a la plancha.', 2800],
      ]],
      ['Menú del día', 'De lunes a viernes, hasta agotar.', [
        ['Menú completo', 'Entrada, fondo y refresco.', 1500],
      ]],
      ['Bebidas', '', [
        ['Chicha morada', 'Vaso.', 600],
        ['Limonada', 'Vaso.', 700],
        ['Gaseosa personal', '', 500],
      ]],
      ['Postres', '', [
        ['Suspiro a la limeña', 'Manjar y merengue al oporto.', 1200],
        ['Arroz con leche', 'Con canela.', 900],
      ]],
    ],
  },
  heladeria: {
    layout: 'vitrina',
    hours: ['11:00', '21:00'],
    categories: [
      ['Conos y vasos', 'Elige entre los sabores del día.', [
        ['Una bola', 'Un sabor a elección.', 600],
        ['Dos bolas', 'Combina dos sabores.', 1000],
        ['Tres bolas', 'Tres sabores y un barquillo.', 1300],
      ]],
      ['Copas', 'Para compartir, o no.', [
        ['Copa de fresa', 'Fresa, crema y barquillo.', 1500],
        ['Banana split', 'Tres sabores, plátano y chocolate.', 1800],
        ['Copa brownie', 'Brownie tibio con vainilla.', 1900],
      ]],
      ['Paletas', '', [
        ['Paleta de mango', 'Fruta natural, sin leche.', 500],
        ['Paleta de lúcuma', 'Cremosa, con cobertura.', 700],
      ]],
      ['Para llevar', '', [
        ['Medio litro', 'Hasta dos sabores.', 2200],
        ['Un litro', 'Hasta tres sabores.', 3800],
      ]],
    ],
  },
  jugueria: {
    layout: 'vitrina',
    hours: ['07:00', '19:00'],
    categories: [
      ['Jugos', 'Exprimidos al momento.', [
        ['Naranja', 'Vaso grande.', 700],
        ['Papaya', 'Con o sin azúcar.', 800],
        ['Piña con hierbabuena', 'Refrescante.', 800],
        ['Surtido', 'Papaya, piña, plátano y betarraga.', 1000],
      ]],
      ['Batidos', 'Con leche fresca o vegetal.', [
        ['Lúcuma con leche', '', 1100],
        ['Fresa con leche', '', 1000],
        ['Plátano con avena', '', 900],
      ]],
      ['Ensaladas de fruta', '', [
        ['Clásica', 'Fruta de estación.', 900],
        ['Con yogur y granola', 'Fruta, yogur, granola y miel.', 1200],
      ]],
      ['Sánguches', '', [
        ['Pollo con palta', 'En pan francés.', 1000],
        ['Triple', 'Palta, tomate y huevo.', 900],
      ]],
    ],
  },
  cafeteria: {
    layout: 'lista',
    hours: ['08:00', '20:00'],
    categories: [
      ['Cafés', 'Café recién molido.', [
        ['Espresso', '', 600],
        ['Americano', '', 700],
        ['Cappuccino', 'Espresso con leche espumada.', 850],
        ['Flat white', 'Doble espresso y leche sedosa.', 950],
      ]],
      ['Bebidas frías', '', [
        ['Café helado', 'Con leche y hielo.', 1100],
        ['Limonada de la casa', '', 800],
      ]],
      ['Postres', 'Horneados del día.', [
        ['Croissant', 'De mantequilla.', 750],
        ['Torta de chocolate', 'Porción.', 1200],
        ['Cheesecake de fresa', 'Porción.', 1300],
      ]],
      ['Desayunos', 'Hasta las 11:30.', [
        ['Desayuno de la casa', 'Café, jugo, pan y huevos.', 1900],
        ['Tostada con palta', 'Pan de masa madre.', 1500],
      ]],
    ],
  },
  panaderia: {
    layout: 'lista',
    hours: ['06:30', '20:30'],
    categories: [
      ['Panes', 'Salen por la mañana y por la tarde.', [
        ['Pan de yema', 'Unidad.', 100],
        ['Ciabatta', 'Unidad.', 150],
        ['Pan integral de molde', 'Bolsa.', 1200],
      ]],
      ['Pasteles y bocaditos', '', [
        ['Empanada de carne', '', 600],
        ['Pie de limón', 'Porción.', 900],
        ['Alfajor de maicena', 'Relleno de manjar.', 350],
      ]],
      ['Tortas', 'Por encargo, con 48 horas de anticipación.', [
        ['Torta de chocolate', 'Para 12 personas.', 6500],
        ['Torta tres leches', 'Para 12 personas.', 7000],
      ]],
    ],
  },
}

// Para rubros sin plantilla propia. No sale en la portada ni en la galería, solo en el registro.
const OTRO = {
  id: 'otro',
  name: 'Otro',
  exampleName: 'Mi negocio',
  tagline: 'Bienvenidos a nuestro negocio',
  theme: { primary: '#5a3a24', accent: '#c48a3a', background: '#fbf8f4' },
}

CARTAS.otro = {
  layout: 'lista',
  hours: ['09:00', '20:00'],
  categories: [
    ['Productos', 'Cambia esta categoría por la tuya.', [
      ['Producto de ejemplo', 'Describe aquí lo que ofreces.', 1000],
      ['Otro producto', 'Añade una foto para que luzca más.', 1500],
    ]],
    ['Bebidas', '', [['Bebida de ejemplo', '', 500]]],
  ],
}

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

function toPlantilla(type) {
  const { layout, hours, categories } = CARTAS[type.id]
  return {
    id: type.id,
    name: type.name,
    exampleName: type.exampleName,
    description: type.tagline,
    theme: { ...type.theme, layout, rubro: type.id },
    openHours: DAYS.map((day) => ({ day, closed: false, open: hours[0], close: hours[1] })),
    categories: categories.map(([name, description, products]) => ({
      name,
      description,
      products: products.map(([productName, detail, priceCents]) => ({
        name: productName,
        description: detail,
        priceCents,
      })),
    })),
  }
}

export const PLANTILLAS = BUSINESS_TYPES.map(toPlantilla)
export const PLANTILLA_OTRO = toPlantilla(OTRO)

export function getPlantilla(id) {
  return [...PLANTILLAS, PLANTILLA_OTRO].find((plantilla) => plantilla.id === id) ?? null
}
