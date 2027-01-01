import assert from 'node:assert/strict'
import test from 'node:test'
import { getPaletas } from '../src/data/paletas.js'
import { PLANTILLAS, PLANTILLA_OTRO } from '../src/data/plantillas.js'
import { getErrorText } from '../src/lib/errores.js'
import { pickFoodArt } from '../src/lib/foodArt.js'
import { getOrderLines, getOrderMessage, setQuantity } from '../src/lib/pedido.js'
import { isValidRuc } from '../src/lib/ruc.js'
import { toSlug } from '../src/lib/slug.js'
import { buildSql } from './nuevo-negocio.mjs'

test('cada plantilla genera un borrador con toda su carta', () => {
  for (const plantilla of [...PLANTILLAS, PLANTILLA_OTRO]) {
    const sql = buildSql({ plantilla: plantilla.id, nombre: 'Local de prueba' })
    assert.match(sql, /::jsonb, false\);/)
    for (const category of plantilla.categories) {
      assert.ok(category.products.length > 0)
      for (const product of category.products) {
        assert.ok(Number.isInteger(product.priceCents) && product.priceCents > 0)
        assert.ok(sql.includes(`'${product.name}'`))
      }
    }
  }
})

test('escapa comillas y rechaza datos inválidos', () => {
  const sql = buildSql({ plantilla: 'cafeteria', nombre: "D'Lucho'); drop table venues;--", correo: "o'x@a.pe" })
  assert.ok(sql.includes("'D''Lucho''); drop table venues;--'"))
  assert.ok(sql.includes("lower('o''x@a.pe')"))
  assert.throws(() => buildSql({ plantilla: 'cafeteria', nombre: 'A', slug: "x'; --" }))
  assert.throws(() => buildSql({ plantilla: 'cafeteria', nombre: 'Local', correo: '$$;drop@a.pe' }))
  assert.throws(() => buildSql({ plantilla: 'nada', nombre: 'Local' }))
})

test('el enlace sale del nombre', () => {
  assert.equal(toSlug('  Juguería Ñandú & Más '), 'jugueria-nandu-mas')
  assert.equal(toSlug('Ñ'), 'negocio-n')
  assert.equal(toSlug('寿司'), 'negocio')
})

test('el RUC exige 11 números con su dígito de control', () => {
  assert.ok(isValidRuc('20131312955')) // SUNAT
  assert.ok(isValidRuc('20100047218')) // BCP
  for (const ruc of ['20131312954', '30131312955', '2013131295', '', 'abcdefghijk']) assert.ok(!isValidRuc(ruc))
})

test('cada producto sin foto recibe un dibujo acorde', () => {
  const pick = (name, rubro, extra) => pickFoodArt({ name, ...extra }, rubro)
  assert.deepEqual(pick('Paleta de mango', 'heladeria'), { kind: 'paleta', color: '#f6b02c' })
  assert.deepEqual(pick('Lúcuma con leche', 'jugueria'), { kind: 'batido', color: '#dd8a2e' })
  assert.equal(pick('Torta de chocolate', 'panaderia', { description: 'Para 12 personas.' }).kind, 'tortaEntera')
  assert.equal(pick('Algo nuevo', 'restaurante', { description: null }).kind, 'plato')
  assert.equal(pick('Tres bolas', 'heladeria').kind, 'conoTriple')
  assert.equal(pick('Pan integral de molde', 'panaderia').kind, 'molde')
  assert.equal(pick('Algo nuevo', 'constructor').kind, 'plato')
})

test('cada rubro ofrece combinaciones válidas y empieza por la suya', () => {
  for (const { id, theme } of [...PLANTILLAS, PLANTILLA_OTRO]) {
    const paletas = getPaletas(id)
    assert.equal(new Set(paletas.map((item) => item.name)).size, paletas.length)
    if (id !== 'otro') assert.equal(paletas[0].primary, theme.primary)
    for (const item of paletas) {
      for (const key of ['primary', 'accent', 'background']) assert.match(item[key], /^#[0-9a-f]{6}$/)
    }
  }
})

test('el pedido suma bien e ignora lo agotado o retirado', () => {
  const products = [
    { id: 'a', name: 'Dos bolas', priceCents: 1050, isAvailable: true },
    { id: 'b', name: 'Paleta', priceCents: 500, isAvailable: false },
    { id: 'c', name: 'Copa', priceCents: 1500, isAvailable: true },
  ]
  let cart = setQuantity({}, 'a', 3)
  cart = setQuantity(cart, 'b', 2)
  cart = setQuantity(cart, 'retirado', 1)
  cart = setQuantity(setQuantity(cart, 'c', 1), 'c', 0)
  assert.equal(setQuantity(cart, 'a', 500).a, 99)

  const lines = getOrderLines(cart, products)
  const formatPrice = (cents) => (cents / 100).toFixed(2)
  assert.equal(
    getOrderMessage({ venueName: 'Copo', lines, name: ' Ana ', note: '', formatPrice }),
    'Hola, quiero hacer un pedido en *Copo*:\n\n3 x Dos bolas: 31.50\n\n*Total: 31.50*\n\nNombre: Ana',
  )
})

test('los errores se muestran en español', () => {
  const text = (err) => getErrorText(err, 'No se pudo.')
  assert.equal(text(new Error('La imagen supera el límite de 5 MB.')), 'La imagen supera el límite de 5 MB.')
  assert.equal(text({ code: 'P0001', message: 'Tu negocio aún no está aprobado.' }), 'Tu negocio aún no está aprobado.')
  assert.equal(text({ code: '23514', message: 'new row violates check constraint' }), 'No se pudo.')
  assert.match(text(new TypeError('Failed to fetch')), /conexión/)
  assert.match(text({ statusCode: '403', message: 'new row violates row-level security policy' }), /permiso/)
  assert.match(text({ code: 'PGRST303', message: 'JWT expired' }), /sesión/)
  assert.equal(text(undefined), 'No se pudo.')
})

test('la carta guardada vuelve sin fotos y no falla sin almacenamiento', async () => {
  const { readVenueCopy, removeVenueCopy, saveVenueCopy } = await import('../src/lib/cartaGuardada.js')
  const venue = { name: 'Demo', heroUrl: 'h', logoUrl: 'l', products: [{ id: '1', priceCents: 650, imageUrl: 'f' }] }
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const setStorage = (value) => Object.defineProperty(globalThis, 'localStorage', { value, configurable: true })
  try {
    setStorage(null)
    saveVenueCopy('demo', venue)
    assert.equal(readVenueCopy('demo'), null)

    const data = new Map()
    setStorage({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) })
    saveVenueCopy('demo', venue)
    assert.deepEqual(readVenueCopy('demo').venue.products, [{ id: '1', priceCents: 650, imageUrl: '' }])
    assert.equal(readVenueCopy('otra'), null)
    removeVenueCopy('demo')
    assert.equal(readVenueCopy('demo'), null)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})

test('si no se puede achicar una foto, sube la original solo si pesa poco', async () => {
  const { MAX_IMAGE_BYTES, shrinkImage } = await import('../src/lib/achicarFoto.js')
  const small = { size: MAX_IMAGE_BYTES, type: 'image/jpeg' }
  assert.equal(await shrinkImage(small), small)
  await assert.rejects(shrinkImage({ size: MAX_IMAGE_BYTES + 1, type: 'image/jpeg' }), /No pudimos achicar/)
})
