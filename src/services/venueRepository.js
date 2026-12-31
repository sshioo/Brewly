import { getPlantilla } from '../data/plantillas'
import { venues as demoVenues } from '../data/venues'
import {
  DEFAULT_THEME,
  isExternalUrl,
  joinAddress,
  normalizeOpenHours,
  normalizeTheme,
  resolveMediaUrl,
} from '../lib/format'
import { toSlug } from '../lib/slug'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { apiRequest, isApiConfigured } from './apiClient'

const MEDIA_BUCKET = 'venue-media'

function fromApiVenue(row) {
  return {
    ...row,
    logo_path: row.logoPath ?? null,
    hero_path: row.heroPath ?? null,
    open_hours: row.openHours ?? [],
    is_published: Boolean(row.isPublished),
  }
}

function fromApiCategory(row) {
  return {
    id: row.id,
    venue_id: row.venueId,
    name: row.name,
    description: row.description ?? '',
    sort_order: row.sortOrder ?? 0,
    is_active: Boolean(row.isActive),
  }
}

function fromApiProduct(row) {
  return {
    id: row.id,
    venue_id: row.venueId,
    category_id: row.categoryId,
    name: row.name,
    description: row.description ?? '',
    price_cents: row.priceCents ?? 0,
    image_path: row.imagePath ?? null,
    image_alt: row.imageAlt ?? row.name,
    is_available: Boolean(row.isAvailable),
    sort_order: row.sortOrder ?? 0,
  }
}
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const ALLOWED_MIME_TYPES = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
])

function ensureClient() {
  if (!supabase) {
    throw new Error('Supabase no está configurado. Define VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.')
  }
  return supabase
}

function normalizeDemoVenue(rawVenue) {
  const categoryNames = [...new Set(rawVenue.products.map((item) => item.category))]
  const categories = categoryNames.map((name, index) => ({
    id: `demo-cat-${index + 1}`,
    venueId: rawVenue.id,
    name,
    description: '',
    sortOrder: index + 1,
    isActive: true,
  }))
  const categoryIdByName = new Map(categories.map((cat) => [cat.name, cat.id]))

  const products = rawVenue.products.map((item, index) => ({
    id: item.id,
    venueId: rawVenue.id,
    categoryId: categoryIdByName.get(item.category),
    categoryName: item.category,
    name: item.name,
    description: item.description ?? '',
    priceCents: Math.round(Number(item.price) * 100),
    imagePath: item.image ?? null,
    imageUrl: item.image ?? '',
    imageAlt: item.imageAlt ?? item.name,
    isAvailable: true,
    sortOrder: index + 1,
  }))

  return {
    id: rawVenue.id,
    slug: rawVenue.slug,
    name: rawVenue.name,
    description: rawVenue.description ?? '',
    logoPath: null,
    logoUrl: '',
    heroPath: rawVenue.heroImage ?? null,
    heroUrl: rawVenue.heroImage ?? '',
    address: rawVenue.location ?? '',
    phone: '',
    email: '',
    instagram: '',
    website: '',
    timezone: 'America/Lima',
    currency: rawVenue.currency ?? 'PEN',
    locale: rawVenue.locale ?? 'es-PE',
    openHours: [],
    theme: DEFAULT_THEME,
    isPublished: true,
    role: null,
    categories,
    products,
  }
}

export function normalizeVenueRecord(row, categories = [], products = [], role = null) {
  const normalizedCategories = categories.map((cat) => ({
    id: cat.id,
    venueId: cat.venueId ?? cat.venue_id,
    name: cat.name,
    description: cat.description ?? '',
    sortOrder: cat.sortOrder ?? cat.sort_order ?? 0,
    isActive: Boolean(cat.isActive ?? cat.is_active),
  }))

  const categoryMap = new Map(normalizedCategories.map((cat) => [cat.id, cat]))

  const categoryPosition = new Map(normalizedCategories.map((cat, index) => [cat.id, index]))

  const normalizedProducts = products.map((product) => ({
    id: product.id,
    venueId: product.venueId ?? product.venue_id,
    categoryId: product.categoryId ?? product.category_id,
    categoryName: categoryMap.get(product.categoryId ?? product.category_id)?.name ?? 'Sin categoría',
    categoryActive: categoryMap.get(product.categoryId ?? product.category_id)?.isActive ?? false,
    name: product.name,
    description: product.description ?? '',
    priceCents: product.priceCents ?? product.price_cents ?? 0,
    imagePath: product.imagePath ?? product.image_path ?? null,
    imageUrl: resolveMediaUrl(product.imagePath ?? product.image_path),
    imageAlt: product.imageAlt ?? product.image_alt ?? product.name,
    isAvailable: Boolean(product.isAvailable ?? product.is_available),
    sortOrder: product.sortOrder ?? product.sort_order ?? 0,
  }))
  // sort_order es por categoría: agrupa para no mezclar categorías en "Todos".
  normalizedProducts.sort(
    (a, b) =>
      (categoryPosition.get(a.categoryId) ?? Infinity) -
        (categoryPosition.get(b.categoryId) ?? Infinity) || a.sortOrder - b.sortOrder,
  )

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description ?? '',
    logoPath: row.logoPath ?? row.logo_path ?? null,
    logoUrl: resolveMediaUrl(row.logoPath ?? row.logo_path),
    heroPath: row.heroPath ?? row.hero_path ?? null,
    heroUrl: resolveMediaUrl(row.heroPath ?? row.hero_path),
    address: row.address ?? '',
    phone: row.phone ?? '',
    email: row.email ?? '',
    instagram: row.instagram ?? '',
    website: row.website ?? '',
    timezone: row.timezone ?? 'America/Lima',
    currency: row.currency ?? 'PEN',
    locale: row.locale ?? 'es-PE',
    openHours: normalizeOpenHours(row.openHours ?? row.open_hours),
    theme: normalizeTheme(row.theme),
    isPublished: Boolean(row.isPublished ?? row.is_published),
    role: role ?? row.role ?? null,
    categories: normalizedCategories,
    products: normalizedProducts,
  }
}

export async function getPublicStorefrontBySlug(slug) {
  if (isApiConfigured) {
    try {
      const data = await apiRequest(`/api/v1/storefronts/${encodeURIComponent(slug)}`)
      return {
        status: 'ok',
        source: 'api',
        venue: normalizeVenueRecord(
          fromApiVenue(data.venue ?? data),
          (data.categories ?? []).map(fromApiCategory),
          (data.products ?? []).map(fromApiProduct),
          data.role ?? null,
        ),
      }
    } catch (error) {
      if (error?.status === 404) {
        return { status: 'not_found', source: 'api', venue: null }
      }
      return { status: 'error', source: 'api', error, venue: null }
    }
  }

  if (!isSupabaseConfigured) {
    const match = demoVenues.find((item) => item.slug === slug)
    if (!match) return { status: 'not_found', source: 'demo', venue: null }
    return { status: 'ok', source: 'demo', venue: normalizeDemoVenue(match) }
  }

  try {
    const client = ensureClient()
    const { data: venueRow, error: venueError } = await client
      .from('venues')
      .select(
        'id, slug, name, description, logo_path, hero_path, address, phone, email, instagram, website, timezone, currency, locale, open_hours, theme, is_published',
      )
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle()

    if (venueError) return { status: 'error', source: 'supabase', error: venueError, venue: null }
    if (!venueRow) return { status: 'not_found', source: 'supabase', venue: null }

    const [categoriesRes, productsRes] = await Promise.all([
      client
        .from('categories')
        .select('id, venue_id, name, description, sort_order, is_active')
        .eq('venue_id', venueRow.id)
        .eq('is_active', true)
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true }),
      client
        .from('products')
        .select('id, venue_id, category_id, name, description, price_cents, image_path, image_alt, is_available, sort_order')
        .eq('venue_id', venueRow.id)
        .eq('is_available', true)
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true }),
    ])

    if (categoriesRes.error) {
      return { status: 'error', source: 'supabase', error: categoriesRes.error, venue: null }
    }
    if (productsRes.error) {
      return { status: 'error', source: 'supabase', error: productsRes.error, venue: null }
    }

    const activeCategoryIds = new Set((categoriesRes.data ?? []).map((cat) => cat.id))
    const visibleProducts = (productsRes.data ?? []).filter((product) =>
      activeCategoryIds.has(product.category_id),
    )

    return {
      status: 'ok',
      source: 'supabase',
      venue: normalizeVenueRecord(venueRow, categoriesRes.data ?? [], visibleProducts, null),
    }
  } catch (error) {
    return { status: 'error', source: 'supabase', error, venue: null }
  }
}

export async function getAdminVenues() {
  if (isApiConfigured) {
    const rows = await apiRequest('/api/v1/admin/venues', { requireAuth: true })
    return (rows ?? [])
      .map((item) => ({
        ...normalizeVenueRecord(fromApiVenue(item), [], [], item.role),
        updatedAt: item.updatedAt ?? null,
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'es'))
  }

  const client = ensureClient()
  const { data: userRes, error: userError } = await client.auth.getUser()
  if (userError) throw userError
  const userId = userRes.user?.id
  if (!userId) return []

  const { data: memberships, error: membershipError } = await client
    .from('venue_memberships')
    .select(
      'role, venue:venues(id, slug, name, description, logo_path, hero_path, address, currency, locale, theme, is_published, updated_at)',
    )
    .eq('user_id', userId)

  if (membershipError) throw membershipError

  return (memberships ?? [])
    .filter((item) => item.venue)
    .map((item) => ({
      ...normalizeVenueRecord(item.venue, [], [], item.role),
      updatedAt: item.venue.updated_at,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
}

export async function getAdminVenueBySlug(slug) {
  if (isApiConfigured) {
    try {
      const data = await apiRequest(`/api/v1/admin/venues/${encodeURIComponent(slug)}`, {
        requireAuth: true,
      })
      return normalizeVenueRecord(
        fromApiVenue(data.venue ?? data),
        (data.categories ?? []).map(fromApiCategory),
        (data.products ?? []).map(fromApiProduct),
        data.role ?? null,
      )
    } catch (error) {
      if (error?.status === 404 || error?.status === 403) return null
      throw error
    }
  }

  const client = ensureClient()
  const { data: userRes, error: userError } = await client.auth.getUser()
  if (userError) throw userError
  const userId = userRes.user?.id
  if (!userId) return null

  const { data: venueRow, error: venueError } = await client
    .from('venues')
    .select(
      'id, slug, name, description, logo_path, hero_path, address, phone, email, instagram, website, timezone, currency, locale, open_hours, theme, is_published',
    )
    .eq('slug', slug)
    .maybeSingle()

  if (venueError) throw venueError
  if (!venueRow) return null

  const { data: membership, error: membershipError } = await client
    .from('venue_memberships')
    .select('role')
    .eq('venue_id', venueRow.id)
    .eq('user_id', userId)
    .maybeSingle()

  if (membershipError) throw membershipError
  if (!membership) return null

  const [categoriesRes, productsRes] = await Promise.all([
    client
      .from('categories')
      .select('id, venue_id, name, description, sort_order, is_active')
      .eq('venue_id', venueRow.id)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    client
      .from('products')
      .select('id, venue_id, category_id, name, description, price_cents, image_path, image_alt, is_available, sort_order')
      .eq('venue_id', venueRow.id)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
  ])

  if (categoriesRes.error) throw categoriesRes.error
  if (productsRes.error) throw productsRes.error

  return normalizeVenueRecord(
    venueRow,
    categoriesRes.data ?? [],
    productsRes.data ?? [],
    membership.role,
  )
}

// La API Rust no crea locales: el alta pasa siempre por la función de la base de datos.
export async function createMyVenue({ plantilla, name, address, reference, phone, owner, ruc, rubro }) {
  const base = getPlantilla(plantilla)
  if (!base) throw new Error('Elige el tipo de negocio.')
  const { data, error } = await ensureClient().rpc('create_my_venue', {
    p_name: name,
    p_slug: toSlug(name),
    // El rubro escrito a mano queda como descripción inicial; así también se ve al verificar el negocio.
    p_description: plantilla === 'otro' ? rubro : base.description,
    p_address: joinAddress(address, reference),
    p_phone: phone,
    p_open_hours: base.openHours,
    p_theme: base.theme,
    p_categories: base.categories,
    p_owner_name: owner,
    p_ruc: ruc,
  })
  if (error) throw error
  return data
}

// Los datos del registro esperan en la cuenta hasta que se confirma el correo, aunque sea en otro dispositivo.
export async function createVenueFromSignUp() {
  const { auth } = ensureClient()
  const { data, error } = await auth.getUser()
  if (error) throw error
  const pending = data.user?.user_metadata?.negocio
  if (!pending) return false
  try {
    await createMyVenue(pending)
  } catch (err) {
    if (err?.hint !== 'already_owner') throw err
  }
  await auth.updateUser({ data: { negocio: null } })
  return true
}

// Devuelve null si el local está aprobado o lo creó el equipo.
export async function getPendingReview(venueId) {
  const { data, error } = await ensureClient()
    .from('venue_verifications')
    .select('approved_at, rejection_reason')
    .eq('venue_id', venueId)
    .maybeSingle()
  if (error) throw error
  return data && !data.approved_at ? { reason: data.rejection_reason } : null
}

export async function listVenueReviews() {
  const { data, error } = await ensureClient().rpc('list_venue_reviews')
  if (error) throw error
  return data
}

export async function reviewVenue(venueId, approve, reason = null) {
  const { error } = await ensureClient().rpc('review_venue', {
    p_venue_id: venueId,
    p_approve: approve,
    p_reason: reason,
  })
  if (error) throw error
}

export async function updateVenueProfile(venueId, payload) {
  if (isApiConfigured) {
    const data = await apiRequest(`/api/v1/admin/venues/${encodeURIComponent(venueId)}`, {
      method: 'PATCH',
      requireAuth: true,
      body: {
        name: payload.name.trim(),
        description: (payload.description ?? '').trim(),
        address: (payload.address ?? '').trim() || null,
        phone: (payload.phone ?? '').trim() || null,
        email: (payload.email ?? '').trim() || null,
        instagram: (payload.instagram ?? '').trim() || null,
        website: (payload.website ?? '').trim() || null,
        currency: payload.currency,
        locale: payload.locale,
        openHours: payload.openHours,
        theme: payload.theme,
        logoPath: payload.logoPath || null,
        heroPath: payload.heroPath || null,
      },
    })
    return fromApiVenue(data)
  }

  const client = ensureClient()
  const { data, error } = await client
    .from('venues')
    .update({
      name: payload.name.trim(),
      description: (payload.description ?? '').trim(),
      address: (payload.address ?? '').trim() || null,
      phone: (payload.phone ?? '').trim() || null,
      email: (payload.email ?? '').trim() || null,
      instagram: (payload.instagram ?? '').trim() || null,
      website: (payload.website ?? '').trim() || null,
      currency: payload.currency,
      locale: payload.locale,
      open_hours: payload.openHours,
      theme: payload.theme,
      logo_path: payload.logoPath || null,
      hero_path: payload.heroPath || null,
    })
    .eq('id', venueId)
    .select(
      'id, slug, name, description, logo_path, hero_path, address, phone, email, instagram, website, timezone, currency, locale, open_hours, theme, is_published',
    )
    .single()

  if (error) throw error
  return data
}

export async function setVenuePublished(venueId, isPublished) {
  if (isApiConfigured) {
    return apiRequest(`/api/v1/admin/venues/${encodeURIComponent(venueId)}/publish`, {
      method: 'PATCH',
      requireAuth: true,
      body: { isPublished: Boolean(isPublished) },
    })
  }

  const client = ensureClient()
  const { data, error } = await client
    .from('venues')
    .update({ is_published: Boolean(isPublished) })
    .eq('id', venueId)
    .select('id, is_published')
    .single()

  if (error) throw error
  return data
}

export async function createCategory(venueId, payload) {
  if (isApiConfigured) {
    const data = await apiRequest(`/api/v1/admin/venues/${encodeURIComponent(venueId)}/categories`, {
      method: 'POST',
      requireAuth: true,
      body: {
        name: payload.name.trim(),
        description: (payload.description ?? '').trim(),
        sortOrder: payload.sortOrder ?? 0,
        isActive: payload.isActive ?? true,
      },
    })
    return fromApiCategory(data)
  }

  const client = ensureClient()
  const { data, error } = await client
    .from('categories')
    .insert({
      venue_id: venueId,
      name: payload.name.trim(),
      description: (payload.description ?? '').trim(),
      sort_order: payload.sortOrder ?? 0,
      is_active: payload.isActive ?? true,
    })
    .select('id, venue_id, name, description, sort_order, is_active')
    .single()

  if (error) throw error
  return data
}

export async function updateCategory(categoryId, payload) {
  if (isApiConfigured) {
    const body = {}
    if (payload.name !== undefined) body.name = payload.name.trim()
    if (payload.description !== undefined) body.description = payload.description.trim()
    if (payload.sortOrder !== undefined) body.sortOrder = payload.sortOrder
    if (payload.isActive !== undefined) body.isActive = Boolean(payload.isActive)

    const data = await apiRequest(`/api/v1/admin/categories/${encodeURIComponent(categoryId)}`, {
      method: 'PATCH',
      requireAuth: true,
      body,
    })
    return fromApiCategory(data)
  }

  const client = ensureClient()
  const updates = {}
  if (payload.name !== undefined) updates.name = payload.name.trim()
  if (payload.description !== undefined) updates.description = payload.description.trim()
  if (payload.sortOrder !== undefined) updates.sort_order = payload.sortOrder
  if (payload.isActive !== undefined) updates.is_active = Boolean(payload.isActive)

  const { data, error } = await client
    .from('categories')
    .update(updates)
    .eq('id', categoryId)
    .select('id, venue_id, name, description, sort_order, is_active')
    .single()

  if (error) throw error
  return data
}

export async function deleteCategory(categoryId) {
  if (isApiConfigured) {
    await apiRequest(`/api/v1/admin/categories/${encodeURIComponent(categoryId)}`, {
      method: 'DELETE',
      requireAuth: true,
    })
    return
  }

  const client = ensureClient()
  const { error } = await client.from('categories').delete().eq('id', categoryId)
  if (error) throw error
}

export async function createProduct(venueId, payload) {
  if (isApiConfigured) {
    const data = await apiRequest(`/api/v1/admin/venues/${encodeURIComponent(venueId)}/products`, {
      method: 'POST',
      requireAuth: true,
      body: {
        categoryId: payload.categoryId,
        name: payload.name.trim(),
        description: (payload.description ?? '').trim(),
        priceCents: payload.priceCents,
        imagePath: payload.imagePath || null,
        imageAlt: (payload.imageAlt ?? payload.name).trim(),
        isAvailable: payload.isAvailable ?? true,
        sortOrder: payload.sortOrder ?? 0,
      },
    })
    return fromApiProduct(data)
  }

  const client = ensureClient()
  const { data, error } = await client
    .from('products')
    .insert({
      venue_id: venueId,
      category_id: payload.categoryId,
      name: payload.name.trim(),
      description: (payload.description ?? '').trim(),
      price_cents: payload.priceCents,
      image_path: payload.imagePath || null,
      image_alt: (payload.imageAlt ?? payload.name).trim(),
      is_available: payload.isAvailable ?? true,
      sort_order: payload.sortOrder ?? 0,
    })
    .select('id, venue_id, category_id, name, description, price_cents, image_path, image_alt, is_available, sort_order')
    .single()

  if (error) throw error
  return data
}

export async function updateProduct(productId, payload) {
  if (isApiConfigured) {
    const body = {}
    if (payload.categoryId !== undefined) body.categoryId = payload.categoryId
    if (payload.name !== undefined) body.name = payload.name.trim()
    if (payload.description !== undefined) body.description = payload.description.trim()
    if (payload.priceCents !== undefined) body.priceCents = payload.priceCents
    if (payload.imagePath !== undefined) {
      body.imagePath = payload.imagePath || null
      body.clearImage = !payload.imagePath
    }
    if (payload.imageAlt !== undefined) body.imageAlt = payload.imageAlt.trim()
    if (payload.isAvailable !== undefined) body.isAvailable = Boolean(payload.isAvailable)
    if (payload.sortOrder !== undefined) body.sortOrder = payload.sortOrder

    const data = await apiRequest(`/api/v1/admin/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      requireAuth: true,
      body,
    })
    return fromApiProduct(data)
  }

  const client = ensureClient()
  const updates = {}
  if (payload.categoryId !== undefined) updates.category_id = payload.categoryId
  if (payload.name !== undefined) updates.name = payload.name.trim()
  if (payload.description !== undefined) updates.description = payload.description.trim()
  if (payload.priceCents !== undefined) updates.price_cents = payload.priceCents
  if (payload.imagePath !== undefined) updates.image_path = payload.imagePath || null
  if (payload.imageAlt !== undefined) updates.image_alt = payload.imageAlt.trim()
  if (payload.isAvailable !== undefined) updates.is_available = Boolean(payload.isAvailable)
  if (payload.sortOrder !== undefined) updates.sort_order = payload.sortOrder

  const { data, error } = await client
    .from('products')
    .update(updates)
    .eq('id', productId)
    .select('id, venue_id, category_id, name, description, price_cents, image_path, image_alt, is_available, sort_order')
    .single()

  if (error) throw error
  return data
}

export async function deleteProduct(productId) {
  if (isApiConfigured) {
    await apiRequest(`/api/v1/admin/products/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
      requireAuth: true,
    })
    return
  }

  const client = ensureClient()
  const { error } = await client.from('products').delete().eq('id', productId)
  if (error) throw error
}

// firstItem debe ser el que está arriba en la lista: así también funciona si ambos tienen el mismo orden.
export async function swapSortOrders(table, firstItem, secondItem) {
  if (isApiConfigured) {
    const resource = table === 'categories' ? 'categories' : 'products'
    const firstOrder = firstItem.sortOrder
    const secondOrder = secondItem.sortOrder === firstOrder ? firstOrder + 1 : secondItem.sortOrder

    await apiRequest(`/api/v1/admin/${resource}/${encodeURIComponent(firstItem.id)}`, {
      method: 'PATCH',
      requireAuth: true,
      body: { sortOrder: secondOrder },
    })
    await apiRequest(`/api/v1/admin/${resource}/${encodeURIComponent(secondItem.id)}`, {
      method: 'PATCH',
      requireAuth: true,
      body: { sortOrder: firstOrder },
    })
    return
  }

  const client = ensureClient()
  const firstOrder = firstItem.sortOrder
  const secondOrder = secondItem.sortOrder === firstOrder ? firstOrder + 1 : secondItem.sortOrder

  const [resA, resB] = await Promise.all([
    client.from(table).update({ sort_order: secondOrder }).eq('id', firstItem.id),
    client.from(table).update({ sort_order: firstOrder }).eq('id', secondItem.id),
  ])

  if (resA.error) throw resA.error
  if (resB.error) throw resB.error
}

export async function uploadVenueImage(venueId, folder, file) {
  const client = ensureClient()
  const extension = ALLOWED_MIME_TYPES.get(file.type)
  if (!extension) {
    throw new Error('Formato no permitido. Usa imágenes JPG, PNG o WebP.')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('La imagen supera el límite de 5 MB.')
  }

  const fileName = `${crypto.randomUUID()}.${extension}`
  const path = `${venueId}/${folder}/${fileName}`

  const { error } = await client.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '3600',
    contentType: file.type,
    upsert: false,
  })

  if (error) throw error
  return path
}

export async function removeVenueImage(path) {
  if (!path || isExternalUrl(path)) return
  const client = ensureClient()
  const { error } = await client.storage.from(MEDIA_BUCKET).remove([path])
  if (error) throw error
}

// Llamar solo después de guardar: hasta entonces la base sigue apuntando a la imagen anterior.
export async function removeReplacedImage(previousPath, savedPath) {
  if (!previousPath || previousPath === savedPath) return
  try {
    await removeVenueImage(previousPath)
  } catch {
    // El guardado ya es válido; como mucho queda un archivo sin usar en Storage.
  }
}
