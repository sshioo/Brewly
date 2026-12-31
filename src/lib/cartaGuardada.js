// Copia de la última carta vista, para mostrarla si la base de datos no responde.
// Cambia "v1" si cambia la forma de los datos de la tienda.
const keyFor = (slug) => `brewly:carta:v1:${slug}`

export function saveVenueCopy(slug, venue) {
  // Las fotos están en el mismo servicio que falla: en la copia se usan los dibujos.
  const copy = {
    ...venue,
    logoUrl: '',
    heroUrl: '',
    products: venue.products.map((product) => ({ ...product, imageUrl: '' })),
  }
  try {
    localStorage.setItem(keyFor(slug), JSON.stringify({ savedAt: Date.now(), venue: copy }))
  } catch {
    // Sin espacio o en modo privado, la tienda funciona igual pero sin copia.
  }
}

export function readVenueCopy(slug) {
  try {
    const copy = JSON.parse(localStorage.getItem(keyFor(slug)))
    return copy?.venue && copy.savedAt ? copy : null
  } catch {
    return null
  }
}

export function removeVenueCopy(slug) {
  try {
    localStorage.removeItem(keyFor(slug))
  } catch {
    // Sin almacenamiento no hay copia que borrar.
  }
}
