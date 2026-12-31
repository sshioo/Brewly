// Elige el dibujo y el color de un producto sin foto a partir de su nombre.
const KINDS = [
  ['paleta', /paleta/],
  ['pote', /litro|pote/],
  ['conoTriple', /\b(tres|3) bolas/],
  ['conoDoble', /\b(dos|2) bolas|doble/],
  ['cono', /bola|cono|barquillo/],
  ['copa', /copa|split|sundae|suspiro|mousse|arroz con leche|mazamorra/],
  ['ensalada', /ensalada|granola|bowl|clasica|yogur/],
  ['sanguche', /sanguch|sandwich|triple|hamburguesa|tostada|butifarra/],
  ['croissant', /croissant|cachito/],
  ['empanada', /empanada/],
  ['alfajor', /alfajor|galleta/],
  ['porcion', /torta|cheesecake|pie |pastel|keke|brownie/],
  ['batido', /batido|con leche|con avena|milkshake|frappe/],
  ['frio', /helad[ao]\b|limonada|chicha|gaseosa|refresco|cerveza|iced/],
  ['taza', /cafe|espresso|americano|cappuccino|capuchino|latte|flat white|mocha|te |infusion|desayuno/],
  ['vaso', /jugo|naranja|papaya|pina|surtido|maracuya|bebida/],
  ['molde', /molde/],
  ['panRedondo', /yema|frances|bollo|panecillo/],
  ['pan', /pan |ciabatta|baguette/],
]

const FLAVORS = [
  ['#b9793f', /cappuccino|capuchino|latte|flat white|macchiato/],
  ['#f0c04a', /causa|huancaina|gallina|\baji\b/],
  ['#7a3d20', /lomo|bistec|parrilla|carne/],
  ['#f0a58a', /ceviche|mariscos|pescado/],
  ['#7fb84a', /verdes|pesto/],
  ['#e8743b', /papaya|surtido/],
  ['#f59a23', /naranja|mandarina/],
  ['#f7c531', /pina|maracuya|limon/],
  ['#f6b02c', /mango/],
  ['#dd8a2e', /lucuma|manjar/],
  ['#e84f6b', /fresa|frutilla|sandia/],
  ['#5b2f1c', /chocolate|brownie|mocha/],
  ['#6d2350', /chicha|morada|arandano|uva/],
  ['#f3dd97', /platano|vainilla|avena|leche/],
  ['#7fb84a', /menta|palta|kiwi|hierba/],
  ['#4a2716', /cafe|espresso|americano|gaseosa/],
]

const DEFAULTS = {
  heladeria: ['cono', '#f08bab'],
  jugueria: ['vaso', '#f59a23'],
  cafeteria: ['taza', '#4a2716'],
  panaderia: ['pan', '#d8923f'],
  restaurante: ['plato', '#d9662c'],
}

const plain = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const find = (list, matches) => list.find((entry) => matches(entry))

export function pickFoodArt({ name, description = '', categoryName = '' }, rubro) {
  const [title, detail, category] = [name, description, categoryName].map((text) => plain(`${text ?? ''} `))
  const [defaultKind, defaultColor] = Object.hasOwn(DEFAULTS, rubro) ? DEFAULTS[rubro] : ['plato', '#d9a15a']
  const texts = [title, `${title}${detail}`.trim(), category]
  const kind = rubro === 'panaderia' && /personas/.test(detail)
    ? 'tortaEntera'
    : (find(KINDS, ([, pattern]) => pattern.test(title)) ?? find(KINDS, ([, pattern]) => pattern.test(category)))?.[0]
  const color = texts.map((text) => find(FLAVORS, ([, pattern]) => pattern.test(text))?.[0]).find(Boolean)
  return { kind: kind ?? defaultKind, color: color ?? defaultColor }
}
