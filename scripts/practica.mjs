// Modo de práctica: abre Brewly con seis negocios de prueba, sin tocar Supabase.
// Imita solo las consultas que usa el panel; los permisos reales están en supabase/migrations.
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { createServer as createVite } from 'vite'
import { getPlantilla } from '../src/data/plantillas.js'
import { toSlug } from '../src/lib/slug.js'

const WEB = 'http://localhost:5180'
const API_PORT = 5181
const DIR = fileURLToPath(new URL('../practica/', import.meta.url))
const DATA = `${DIR}datos.json`
const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }
const USER = {
  id: '00000000-0000-4000-8000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'practica@brewly.test',
  app_metadata: {},
  user_metadata: { full_name: 'Jeix' },
  created_at: '2026-12-31T00:00:00Z',
}

const NEGOCIOS = [
  ['restaurante', 'El Fogón Norteño', 'Av. Grau 450, Piura'],
  ['heladeria', 'Heladería Copo Dulce', 'Jr. Lima 215, Piura'],
  ['jugueria', 'Juguería Fruta Viva', 'Calle Tacna 180, Piura'],
  ['cafeteria', 'Café La Esquina', 'Av. Loreto 320, Piura'],
  ['panaderia', 'Panadería Trigo de Oro', 'Calle Arequipa 95, Piura'],
  ['otro', 'Sánguches Don Beto', 'Av. Sánchez Cerro 610, Piura', 'Sanguchería'],
]

const DEFAULTS = {
  categories: { description: '', sort_order: 0, is_active: true },
  products: { description: '', image_path: null, image_alt: '', sort_order: 0, is_available: true },
}

function createData() {
  const db = { venues: [], venue_memberships: [], venue_verifications: [], categories: [], products: [] }
  for (const [plantilla, name, address, description] of NEGOCIOS) {
    const base = getPlantilla(plantilla)
    const venueId = randomUUID()
    db.venues.push({
      id: venueId,
      slug: toSlug(name),
      name,
      description: description ?? base.description,
      address,
      logo_path: null,
      hero_path: null,
      phone: null,
      email: null,
      instagram: null,
      website: null,
      timezone: 'America/Lima',
      currency: 'PEN',
      locale: 'es-PE',
      open_hours: base.openHours,
      theme: base.theme,
      is_published: false,
    })
    db.venue_memberships.push({ venue_id: venueId, user_id: USER.id, role: 'owner' })
    base.categories.forEach((category, index) => {
      const categoryId = randomUUID()
      db.categories.push({
        ...DEFAULTS.categories,
        id: categoryId,
        venue_id: venueId,
        name: category.name,
        description: category.description,
        sort_order: index + 1,
      })
      category.products.forEach((product, position) =>
        db.products.push({
          ...DEFAULTS.products,
          id: randomUUID(),
          venue_id: venueId,
          category_id: categoryId,
          name: product.name,
          description: product.description,
          price_cents: product.priceCents,
          image_alt: product.name,
          sort_order: position + 1,
        }),
      )
    })
  }
  return db
}

mkdirSync(DIR, { recursive: true })
if (process.argv.includes('--reiniciar')) rmSync(DATA, { force: true })
const db = existsSync(DATA) ? JSON.parse(readFileSync(DATA, 'utf8')) : createData()
const save = () => writeFileSync(DATA, JSON.stringify(db, null, 2))
save()

// Los nombres los genera el panel; se validan porque terminan en una ruta del disco.
function imageFile(path) {
  if (!/^[\w./-]+\.(jpg|png|webp)$/.test(path)) throw new Error('Nombre de imagen no válido.')
  return DIR + path.replaceAll('/', '_')
}

function queryTable(table, method, params, body, single) {
  const rows = db[table]
  if (!rows) return [404, { message: `Tabla ${table} no disponible en práctica.` }]
  const filters = [...params].filter(([, value]) => value.startsWith('eq.'))
  const matches = (row) => filters.every(([key, value]) => String(row[key]) === value.slice(3))
  let result = rows.filter(matches)

  if (method === 'POST') {
    result = [body].flat().map((row) => ({ ...DEFAULTS[table], id: randomUUID(), ...row }))
    rows.push(...result)
  }
  if (method === 'PATCH') result.forEach((row) => Object.assign(row, body))
  if (method === 'DELETE') {
    if (table === 'categories' && db.products.some((p) => result.some((c) => c.id === p.category_id))) {
      return [409, { code: '23503', message: 'La categoría tiene productos.' }]
    }
    db[table] = rows.filter((row) => !matches(row))
  }
  if (method !== 'GET') save()

  if (table === 'venue_memberships') {
    result = result.map((row) => ({ ...row, venue: db.venues.find((venue) => venue.id === row.venue_id) }))
  }
  if (table === 'categories' || table === 'products') {
    result = result.toSorted((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name))
  }
  if (!single) return [200, result]
  return result.length === 1
    ? [200, result[0]]
    : [406, { code: 'PGRST116', message: 'No se encontró el registro.', details: `${result.length} rows` }]
}

async function handle(request) {
  const { pathname, searchParams } = new URL(request.url, WEB)
  const chunks = []
  for await (const chunk of request) chunks.push(chunk)
  const raw = Buffer.concat(chunks)
  const { method, headers } = request

  if (pathname.startsWith('/storage/v1/object/')) {
    const path = decodeURIComponent(pathname.replace(/^\/storage\/v1\/object\/(public\/)?venue-media\/?/, ''))
    if (method === 'GET') return [200, readFileSync(imageFile(path)), MIME[path.split('.').pop()]]
    if (method === 'DELETE') {
      for (const item of JSON.parse(raw).prefixes) rmSync(imageFile(item), { force: true })
      return [200, []]
    }
    const form = await new Response(raw, { headers: { 'content-type': headers['content-type'] } }).formData()
    const file = [...form.values()].find((value) => typeof value !== 'string')
    writeFileSync(imageFile(path), Buffer.from(await file.arrayBuffer()))
    return [200, { Id: randomUUID(), Key: `venue-media/${path}` }]
  }

  const name = pathname.split('/').pop()
  if (pathname.startsWith('/auth/v1/')) {
    if (name === 'signup') return [422, { code: 'signup_disabled', message: 'Sin registro en modo de práctica.' }]
    if (name === 'user') return [200, USER]
    if (name !== 'token') return [200, {}]
    const day = 86400
    return [200, {
      access_token: 'practica.practica.practica',
      refresh_token: 'practica',
      token_type: 'bearer',
      expires_in: day,
      expires_at: Math.floor(Date.now() / 1000) + day,
      user: USER,
    }]
  }
  if (pathname.startsWith('/rest/v1/rpc/')) {
    return name === 'list_venue_reviews' ? [200, []] : [400, { message: 'No disponible en modo de práctica.' }]
  }
  const single = headers.accept?.includes('vnd.pgrst.object')
  return queryTable(name, method, searchParams, raw.length ? JSON.parse(raw) : null, single)
}

createServer(async (request, response) => {
  const cors = {
    'access-control-allow-origin': WEB,
    'access-control-allow-headers': request.headers['access-control-request-headers'] ?? '*',
    'access-control-allow-methods': 'GET, POST, PATCH, PUT, DELETE',
  }
  let result = [200, {}]
  try {
    if (request.method !== 'OPTIONS') result = await handle(request)
  } catch (error) {
    result = [400, { message: error.message }]
  }
  const [status, body, type = 'application/json'] = result
  response.writeHead(status, { ...cors, 'content-type': type })
  response.end(type === 'application/json' ? JSON.stringify(body) : body)
}).listen(API_PORT, 'localhost')

// Tienen prioridad sobre .env.local, así que nada llega al Supabase real.
process.env.VITE_SUPABASE_URL = `http://localhost:${API_PORT}`
process.env.VITE_SUPABASE_ANON_KEY = 'practica'
process.env.VITE_API_BASE_URL = ''
process.env.VITE_TURNSTILE_SITE_KEY = ''

const vite = await createVite({
  cacheDir: 'node_modules/.vite-practica',
  server: { port: 5180, strictPort: true, watch: { ignored: ['**/practica/**'] } },
})
await vite.listen()
console.log(`
Brewly en modo de práctica: ${WEB}/admin
  Correo:     ${USER.email}
  Contraseña: cualquiera

Los cambios se guardan en la carpeta practica/. Para empezar de cero: npm run practica -- --reiniciar
Ctrl + C para cerrar.
`)
