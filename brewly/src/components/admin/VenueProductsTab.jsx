import { useMemo, useState } from 'react'
import {
  formatCentsToInput,
  formatPriceCents,
  parsePriceToCents,
} from '../../lib/format'
import {
  createProduct,
  deleteProduct,
  removeReplacedImage,
  swapSortOrders,
  updateProduct,
} from '../../services/venueRepository'
import ImageUploadField from './ImageUploadField'

let nextFormKey = 1

function buildEmptyDraft(defaultCategoryId) {
  return {
    formKey: nextFormKey++,
    id: null,
    categoryId: defaultCategoryId ?? '',
    name: '',
    description: '',
    priceInput: '',
    imagePath: '',
    imageAlt: '',
    isAvailable: true,
  }
}

export default function VenueProductsTab({ venue, onSaved }) {
  const categories = venue.categories ?? []
  const products = useMemo(() => venue.products ?? [], [venue.products])
  const [filterCategoryId, setFilterCategoryId] = useState('all')
  const [draft, setDraft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })

  const visibleProducts = useMemo(() => {
    if (filterCategoryId === 'all') return products
    return products.filter((item) => item.categoryId === filterCategoryId)
  }, [products, filterCategoryId])

  function openCreate() {
    const defaultCategoryId =
      filterCategoryId !== 'all' ? filterCategoryId : categories[0]?.id ?? ''
    setDraft(buildEmptyDraft(defaultCategoryId))
    setStatus({ type: '', message: '' })
  }

  function openEdit(product) {
    setDraft({
      formKey: nextFormKey++,
      id: product.id,
      categoryId: product.categoryId,
      name: product.name,
      description: product.description ?? '',
      priceInput: formatCentsToInput(product.priceCents),
      imagePath: product.imagePath ?? '',
      imageAlt: product.imageAlt ?? product.name,
      isAvailable: product.isAvailable,
    })
    setStatus({ type: '', message: '' })
  }

  // Una subida lenta puede terminar cuando ya se abrió otro producto: solo afecta a su formulario.
  function patchDraft(formKey, patch) {
    setDraft((prev) => (prev?.formKey === formKey ? { ...prev, ...patch } : prev))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!draft || draft.uploading) return
    const priceCents = parsePriceToCents(draft.priceInput)
    if (priceCents === null) {
      setStatus({ type: 'error', message: 'Ingresa un precio válido (ejemplo: 8.50).' })
      return
    }
    if (!draft.categoryId) {
      setStatus({ type: 'error', message: 'Selecciona una categoría.' })
      return
    }

    setBusy(true)
    setStatus({ type: '', message: '' })
    try {
      const payload = {
        categoryId: draft.categoryId,
        name: draft.name,
        description: draft.description,
        priceCents,
        imagePath: draft.imagePath,
        imageAlt: draft.imageAlt || draft.name,
        isAvailable: draft.isAvailable,
      }

      if (draft.id) {
        const previousImage = products.find((item) => item.id === draft.id)?.imagePath
        await updateProduct(draft.id, payload)
        await removeReplacedImage(previousImage, payload.imagePath)
        setStatus({ type: 'success', message: 'Producto actualizado.' })
      } else {
        const nextOrder =
          products
            .filter((item) => item.categoryId === draft.categoryId)
            .reduce((max, item) => Math.max(max, item.sortOrder), 0) + 1
        await createProduct(venue.id, { ...payload, sortOrder: nextOrder })
        setStatus({ type: 'success', message: 'Producto agregado.' })
      }

      setDraft(null)
      await onSaved()
    } catch (err) {
      setStatus({ type: 'error', message: err?.message || 'No se pudo guardar el producto.' })
    } finally {
      setBusy(false)
    }
  }

  async function toggleAvailability(product) {
    setBusy(true)
    setStatus({ type: '', message: '' })
    try {
      await updateProduct(product.id, { isAvailable: !product.isAvailable })
      await onSaved()
    } catch (err) {
      setStatus({ type: 'error', message: err?.message || 'No se pudo cambiar la disponibilidad.' })
    } finally {
      setBusy(false)
    }
  }

  function canMove(index, direction) {
    return visibleProducts[index + direction]?.categoryId === visibleProducts[index].categoryId
  }

  async function moveProduct(index, direction) {
    if (!canMove(index, direction)) return
    setBusy(true)
    setStatus({ type: '', message: '' })
    try {
      const top = Math.min(index, index + direction)
      await swapSortOrders('products', visibleProducts[top], visibleProducts[top + 1])
      await onSaved()
    } catch (err) {
      setStatus({ type: 'error', message: err?.message || 'No se pudo reordenar.' })
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`¿Eliminar "${product.name}"? No se puede deshacer.`)) return
    setBusy(true)
    setStatus({ type: '', message: '' })
    try {
      await deleteProduct(product.id)
      setStatus({ type: 'success', message: `Eliminado: ${product.name}` })
      if (draft?.id === product.id) setDraft(null)
      await onSaved()
    } catch (err) {
      setStatus({ type: 'error', message: err?.message || 'No se pudo eliminar el producto.' })
    } finally {
      setBusy(false)
    }
  }

  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-cafe-900/10 bg-white p-8 text-center">
        <p className="font-medium text-cafe-900">Primero crea al menos una categoría</p>
        <p className="mt-1 text-sm text-cafe-900/65">
          Ve a la pestaña <strong>Categorías</strong> para organizar tu carta antes de agregar productos.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFilterCategoryId('all')}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              filterCategoryId === 'all'
                ? 'border-cafe-700 bg-cafe-700 text-white'
                : 'border-cafe-900/15 bg-white text-cafe-900/75 hover:bg-cafe-50'
            }`}
          >
            Todas ({products.length})
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setFilterCategoryId(category.id)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                filterCategoryId === category.id
                  ? 'border-cafe-700 bg-cafe-700 text-white'
                  : 'border-cafe-900/15 bg-white text-cafe-900/75 hover:bg-cafe-50'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-full bg-cafe-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-cafe-900"
        >
          + Nuevo producto
        </button>
      </div>

      {status.message && (
        <p
          role={status.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            status.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-emerald-50 text-emerald-900'
          }`}
        >
          {status.message}
        </p>
      )}

      {draft && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-cafe-700/30 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-cafe-900">
              {draft.id ? 'Editar producto' : 'Nuevo producto'}
            </h2>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="text-xs font-medium text-cafe-900/60 hover:text-cafe-900"
            >
              Cerrar
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-name" className="block text-sm font-medium text-cafe-900">
                Nombre
              </label>
              <input
                id="prod-name"
                type="text"
                required
                value={draft.name}
                onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prod-category" className="block text-sm font-medium text-cafe-900">
                Categoría
              </label>
              <select
                id="prod-category"
                required
                value={draft.categoryId}
                onChange={(event) => setDraft((prev) => ({ ...prev, categoryId: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-cafe-900/20 bg-white px-3.5 py-2.5 text-sm"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-price" className="block text-sm font-medium text-cafe-900">
                Precio ({venue.currency})
              </label>
              <input
                id="prod-price"
                type="text"
                inputMode="decimal"
                required
                value={draft.priceInput}
                onChange={(event) => setDraft((prev) => ({ ...prev, priceInput: event.target.value }))}
                placeholder="8.50"
                className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm font-medium text-cafe-900">
                <input
                  type="checkbox"
                  checked={draft.isAvailable}
                  onChange={(event) => setDraft((prev) => ({ ...prev, isAvailable: event.target.checked }))}
                  className="rounded border-cafe-900/30 text-cafe-700 focus:ring-cafe-700"
                />
                Disponible en la carta pública
              </label>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prod-desc" className="block text-sm font-medium text-cafe-900">
                Descripción (opcional)
              </label>
              <textarea
                id="prod-desc"
                rows={2}
                value={draft.description}
                onChange={(event) => setDraft((prev) => ({ ...prev, description: event.target.value }))}
                className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <ImageUploadField
                key={draft.formKey}
                label="Foto del producto"
                hint="JPG, PNG o WebP. Máximo 5 MB."
                venueId={venue.id}
                folder="products"
                value={draft.imagePath}
                onChange={(path) => patchDraft(draft.formKey, { imagePath: path })}
                onUploadingChange={(uploading) => patchDraft(draft.formKey, { uploading })}
                previewClassName="h-44 w-full object-cover"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prod-alt" className="block text-sm font-medium text-cafe-900">
                Texto alternativo de la imagen (accesibilidad)
              </label>
              <input
                id="prod-alt"
                type="text"
                value={draft.imageAlt}
                onChange={(event) => setDraft((prev) => ({ ...prev, imageAlt: event.target.value }))}
                placeholder="Ej. Taza de cappuccino con espuma"
                className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="mt-5 flex gap-2">
            <button
              type="submit"
              disabled={busy || draft.uploading}
              className="rounded-full bg-cafe-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-cafe-900 disabled:opacity-60"
            >
              {draft.uploading ? 'Subiendo foto...' : busy ? 'Guardando...' : draft.id ? 'Guardar cambios' : 'Crear producto'}
            </button>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded-full border border-cafe-900/20 px-5 py-2 text-sm font-medium text-cafe-900/75"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {visibleProducts.length === 0 ? (
          <p className="rounded-2xl border border-cafe-900/10 bg-white p-8 text-center text-sm text-cafe-900/65">
            No hay productos en esta vista todavía.
          </p>
        ) : (
          visibleProducts.map((product, index) => (
            <article
              key={product.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cafe-900/10 bg-white p-4"
            >
              <div className="flex items-center gap-4">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.imageAlt || product.name}
                    className="h-16 w-16 rounded-xl object-cover"
                  />
                ) : (
                  <div className="grid h-16 w-16 place-items-center rounded-xl bg-cafe-50 text-xs font-medium text-cafe-700">
                    Sin foto
                  </div>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-cafe-900">{product.name}</h3>
                    <span className="text-sm font-semibold text-cafe-700">
                      {formatPriceCents(product.priceCents, venue.locale, venue.currency)}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        product.isAvailable
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {product.isAvailable ? 'Disponible' : 'Agotado'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-cafe-900/55">{product.categoryName}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-label={`Subir ${product.name}`}
                  disabled={busy || !canMove(index, -1)}
                  onClick={() => moveProduct(index, -1)}
                  className="rounded-lg border border-cafe-900/15 px-2.5 py-1 text-xs disabled:opacity-40"
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Bajar ${product.name}`}
                  disabled={busy || !canMove(index, 1)}
                  onClick={() => moveProduct(index, 1)}
                  className="rounded-lg border border-cafe-900/15 px-2.5 py-1 text-xs disabled:opacity-40"
                >
                  ↓
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => toggleAvailability(product)}
                  className="rounded-full border border-cafe-900/20 px-3 py-1 text-xs font-medium text-cafe-900 hover:bg-cafe-50"
                >
                  {product.isAvailable ? 'Marcar agotado' : 'Marcar disponible'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => openEdit(product)}
                  className="rounded-full border border-cafe-700/30 px-3 py-1 text-xs font-semibold text-cafe-700 hover:bg-cafe-50"
                >
                  Editar
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDelete(product)}
                  className="rounded-full px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  )
}
