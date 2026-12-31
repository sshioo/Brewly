import { supabase } from './supabase'

export const DEFAULT_THEME = {
  primary: '#5a3a24',
  accent: '#c48a3a',
  background: '#fbf8f4',
}

export const LAYOUTS = [
  { id: 'lista', name: 'Lista', hint: 'Producto, detalle y foto pequeña.' },
  { id: 'vitrina', name: 'Vitrina', hint: 'Tarjetas grandes; luce mejor con fotos.' },
  { id: 'carta', name: 'Carta', hint: 'Como un menú impreso, con precios alineados.' },
]

export const DAYS_OF_WEEK = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
]

export const DEFAULT_OPEN_HOURS = DAYS_OF_WEEK.map((day, index) => ({
  day,
  closed: index === 6,
  open: '08:00',
  close: '20:00',
}))

export const CURRENCY_OPTIONS = [
  { code: 'PEN', label: 'PEN — Sol peruano', locale: 'es-PE' },
  { code: 'USD', label: 'USD — Dólar estadounidense', locale: 'es-US' },
  { code: 'CLP', label: 'CLP — Peso chileno', locale: 'es-CL' },
  { code: 'COP', label: 'COP — Peso colombiano', locale: 'es-CO' },
  { code: 'MXN', label: 'MXN — Peso mexicano', locale: 'es-MX' },
  { code: 'EUR', label: 'EUR — Euro', locale: 'es-ES' },
]

export function formatPriceCents(priceCents, locale = 'es-PE', currency = 'PEN') {
  const safeCents = Number.isFinite(priceCents) ? priceCents : 0
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    }).format(safeCents / 100)
  } catch {
    return `${currency} ${(safeCents / 100).toFixed(2)}`
  }
}

export function formatCentsToInput(priceCents) {
  if (!Number.isFinite(priceCents)) return '0.00'
  return (priceCents / 100).toFixed(2)
}

export function parsePriceToCents(rawValue) {
  const normalized = String(rawValue ?? '')
    .trim()
    .replace(/\s+/g, '')
    .replace(',', '.')

  if (!normalized || !/^\d+(?:\.\d{1,2})?$/.test(normalized)) {
    return null
  }

  const parsed = Number(normalized)
  if (!Number.isFinite(parsed) || parsed < 0) return null
  return Math.round(parsed * 100)
}

export function sanitizeHexColor(value, fallback) {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim().toLowerCase()
  }
  return fallback
}

export function normalizeTheme(theme) {
  return {
    primary: sanitizeHexColor(theme?.primary, DEFAULT_THEME.primary),
    accent: sanitizeHexColor(theme?.accent, DEFAULT_THEME.accent),
    background: sanitizeHexColor(theme?.background, DEFAULT_THEME.background),
    layout: LAYOUTS.some((item) => item.id === theme?.layout) ? theme.layout : 'lista',
    ...(typeof theme?.rubro === 'string' && { rubro: theme.rubro }),
  }
}

export function normalizeOpenHours(openHours) {
  if (!Array.isArray(openHours) || openHours.length === 0) {
    return []
  }
  return openHours
    .filter((entry) => entry && typeof entry.day === 'string')
    .map((entry) => ({
      day: entry.day,
      closed: Boolean(entry.closed),
      open: typeof entry.open === 'string' ? entry.open : '08:00',
      close: typeof entry.close === 'string' ? entry.close : '20:00',
    }))
}

export function mergeWithDefaultOpenHours(openHours) {
  const existing = normalizeOpenHours(openHours)
  if (existing.length === 0) {
    return DEFAULT_OPEN_HOURS.map((item) => ({ ...item }))
  }
  const byDay = new Map(existing.map((entry) => [entry.day.toLowerCase(), entry]))
  return DAYS_OF_WEEK.map((day) => {
    const match = byDay.get(day.toLowerCase())
    return match ? { ...match } : { day, closed: true, open: '08:00', close: '20:00' }
  })
}

export function isExternalUrl(value) {
  return typeof value === 'string' && (/^https?:\/\//i.test(value) || value.startsWith('/'))
}

export function resolveMediaUrl(pathOrUrl) {
  if (!pathOrUrl || typeof pathOrUrl !== 'string') return ''
  if (isExternalUrl(pathOrUrl)) return pathOrUrl
  if (!supabase) return ''
  const { data } = supabase.storage.from('venue-media').getPublicUrl(pathOrUrl)
  return data?.publicUrl ?? ''
}

// La referencia va en la misma dirección; se quita al buscar en el mapa porque lo confundiría.
export function joinAddress(address, reference) {
  return reference?.trim() ? `${address.trim()} (Ref.: ${reference.trim()})` : address.trim()
}

export function getMapsUrl(name, address) {
  if (!address) return null
  const place = address.replace(/ \(Ref\.: .*\)$/, '')
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${place}`)}`
}

export function normalizeInstagramHandle(value) {
  if (!value || typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  const handle = trimmed.replace(/^@+/, '')
  return `https://instagram.com/${encodeURIComponent(handle)}`
}

export function normalizeWebsiteUrl(value) {
  if (!value || typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

const INK = '#2b1a12'

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// El local elige cualquier color: si es claro, el texto blanco no se leería encima ni ese color sobre blanco.
export function getReadableColors(hex) {
  const hasContrastWithWhite = 1.05 / (luminance(hex) + 0.05) >= 4.5
  return hasContrastWithWhite ? { onColor: '#ffffff', onWhite: hex } : { onColor: INK, onWhite: INK }
}

const WEEKDAY_INDEX = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }

export function getOpenStatus(openHours, timezone, now = new Date()) {
  if (!openHours?.length) return null
  let parts
  try {
    parts = Object.fromEntries(
      new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      })
        .formatToParts(now)
        .map((part) => [part.type, part.value]),
    )
  } catch {
    return null
  }
  const todayIndex = WEEKDAY_INDEX[parts.weekday]
  const time = `${parts.hour}:${parts.minute}`
  const entryFor = (index) =>
    openHours.find((entry) => entry.day.toLowerCase() === DAYS_OF_WEEK[index].toLowerCase() && !entry.closed)
  const today = entryFor(todayIndex)
  const yesterday = entryFor((todayIndex + 6) % 7)
  const status = { today: DAYS_OF_WEEK[todayIndex] }

  // Un cierre menor que la apertura significa que cierra después de medianoche.
  if (yesterday && yesterday.close < yesterday.open && time < yesterday.close) {
    return { ...status, isOpen: true, label: `Abierto ahora, cierra ${yesterday.close}` }
  }
  if (today && time >= today.open && (time < today.close || today.close < today.open)) {
    return { ...status, isOpen: true, label: `Abierto ahora, cierra ${today.close}` }
  }
  if (today && time < today.open) {
    return { ...status, isOpen: false, label: `Cerrado ahora, abre ${today.open}` }
  }
  return { ...status, isOpen: false, label: 'Cerrado ahora' }
}

// wa.me exige el código de país; sin él no se puede armar un enlace fiable.
export function getWhatsappLink(phone) {
  if (!phone?.trim().startsWith('+')) return null
  const digits = phone.replace(/\D/g, '')
  return digits.length >= 8 ? `https://wa.me/${digits}` : null
}
