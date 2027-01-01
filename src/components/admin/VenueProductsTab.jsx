import { useEffect, useMemo, useRef, useState } from 'react'
import { getIdentidad } from '../../data/identidades'
import { getErrorText } from '../../lib/errores'
import {
  formatCentsToInput,
  formatPriceCents,
  getReadableColors,
  normalizeTheme,
  parsePriceToCents,
} from '../../lib/format'
import { useUnsavedWarning } from '../../lib/useUnsavedWarning'
import {
  createProduct,
  deleteProduct,
  removeReplacedImage,
  swapSortOrders,
  updateProduct,
} from '../../services/venueRepository'
import FoodArt from '../store/FoodArt'
import ImageUploadField from './ImageUploadField'
import RowActions from './RowActions'
import Switch from './Switch'

const LABEL = 'block text-sm font-medium'
const FIELD = 'mt-1 w-full rounded-xl border border-cafe-900/20 bg-white px-3.5 py-2.5 text-base focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20'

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
  const [original, setOriginal] = useState(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })
  const dialogRef = useRef(null)
  const theme = normalizeTheme(venue.theme)
  const { font, fontUrl } = getIdentidad(theme.rubro)
  const artStyle = { backgroundColor: `color-mix(in srgb, ${theme.accent} 32%, white)` }
  const soldOutCount = products.filter((item) => !item.isAvailable).length
  const isEditing = Boolean(draft)
  const isDirty = isEditing && Object.keys(original).some((key) => draft[key] !== original[key])
  useUnsavedWarning(isDirty)

  useEffect(() => {
    if (!isEditing) return
    dialogRef.current.showModal()
    // Sin esto el foco cae en la X; en un campo abriría el teclado del celular.
    dialogRef.current.querySelector('h2').focus()
  }, [isEditing])

  const visibleProducts = useMemo(() => {
    if (filterCategoryId === 'all') return products
    return products.filter((item) => item.categoryId === filterCategoryId)
  }, [products, filterCategoryId])

  function openDraft(next) {
    setDraft(next)
    setOriginal(next)
    setStatus({ type: '', message: '' })
  }

  function confirmDiscard() {
    return !isDirty || window.confirm('Tienes cambios sin guardar en este producto. ¿Cerrar y perderlos?')
  }

  function requestClose() {
    if (confirmDiscard()) dialogRef.current?.close()
  }

  function openCreate() {
    const defaultCategoryId =
      filterCategoryId !== 'all' ? filterCategoryId : categories[0]?.id ?? ''
    openDraft(buildEmptyDraft(defaultCategoryId))
  }

  function openEdit(product) {
    openDraft({
      formKey: nextFormKey++,
      id: product.id,
      categoryId: product.categoryId,
      name: product.name,
      description: product.description ?? '',
      priceInput: formatCentsToInput(product.priceCents),
      imagePath: product.imagePath ?? '',
      // Si solo repite el nombre se deja vacío, para que siga al nombre cuando cambie.
      imageAlt: product.imageAlt === product.name ? '' : product.imageAlt ?? '',
      isAvailable: product.isAvailable,
    })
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

      dialogRef.current?.close()
      await onSaved()
    } catch (err) {
      setStatus({ type: 'error', message: getErrorText(err, 'No se pudo guardar el producto.') })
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
      setStatus({ type: 'error', message: getErrorText(err, 'No se pudo cambiar la disponibilidad.') })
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
      setStatus({ type: 'error', message: getErrorText(err, 'No se pudo reordenar.') })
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
      await onSaved()
    } catch (err) {
      setStatus({ type: 'error', message: getErrorText(err, 'No se pudo eliminar el producto.') })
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
      {fontUrl && <link rel="stylesheet" href={fontUrl} />}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-base text-cafe-900/80">
          {products.length} {products.length === 1 ? 'producto' : 'productos'}
          {soldOutCount > 0 && <strong className="font-semibold text-amber-800"> · {soldOutCount} {soldOutCount === 1 ? 'agotado' : 'agotados'}</strong>}
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="min-h-[44px] rounded-full bg-cafe-900 px-6 text-sm font-semibold text-white transition hover:bg-cafe-700"
        >
          Nuevo producto
        </button>
      </div>
      <div role="group" aria-label="Filtrar productos por categoría" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
        {[{ id: 'all', name: 'Todas' }, ...categories].map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={filterCategoryId === category.id}
            onClick={() => setFilterCategoryId(category.id)}
            className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-medium transition ${
              filterCategoryId === category.id
                ? 'border-cafe-900 bg-cafe-900 text-white'
                : 'border-cafe-900/15 bg-white text-cafe-900/75 hover:bg-cafe-50'
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {status.message && !draft && (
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
        <dialog
          ref={dialogRef}
          aria-labelledby="prod-title"
          onClose={(event) => event.target === event.currentTarget && setDraft(null)}
          onCancel={(event) => event.target === event.currentTarget && !confirmDiscard() && event.preventDefault()}
          className="m-0 !mt-auto max-h-[94dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-white text-cafe-900 backdrop:bg-black/55 sm:!m-auto sm:max-w-xl sm:rounded-3xl"
        >
          <form onSubmit={handleSubmit} className="flex max-h-[94dvh] flex-col">
            <div className="flex items-center justify-between gap-4 px-5 pb-2 pt-4 sm:px-7 sm:pt-6">
              <h2 id="prod-title" tabIndex={-1} className="font-display text-3xl leading-none tracking-tight outline-none">
                {draft.id ? 'Editar producto' : 'Nuevo producto'}
              </h2>
              <button
                type="button"
                onClick={requestClose}
                aria-label="Cerrar"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-2xl leading-none hover:bg-cafe-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cafe-900"
              >
                ×
              </button>
            </div>

            <div className="relative min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pb-5 pt-2 sm:px-7">
              <label className={LABEL}>
                Nombre
                <input
                  id="prod-name"
                  type="text"
                  required
                  maxLength={120}
                  value={draft.name}
                  onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
                  className={FIELD}
                />
              </label>

              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3">
                <label className={LABEL}>
                  Precio ({venue.currency})
                  <input
                    id="prod-price"
                    type="text"
                    inputMode="decimal"
                    required
                    value={draft.priceInput}
                    onChange={(event) => setDraft((prev) => ({ ...prev, priceInput: event.target.value }))}
                    placeholder="8.50"
                    className={FIELD}
                  />
                </label>
                <label className={LABEL}>
                  Categoría
                  <select
                    id="prod-category"
                    required
                    value={draft.categoryId}
                    onChange={(event) => setDraft((prev) => ({ ...prev, categoryId: event.target.value }))}
                    className={FIELD}
                  >
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <Switch
                checked={draft.isAvailable}
                label="Disponible en la carta"
                onChange={() => setDraft((prev) => ({ ...prev, isAvailable: !prev.isAvailable }))}
              >
                {draft.isAvailable ? 'Disponible' : 'Agotado'}
              </Switch>

              <label className={LABEL}>
                Descripción (opcional)
                <textarea
                  id="prod-desc"
                  rows={2}
                  maxLength={500}
                  value={draft.description}
                  onChange={(event) => setDraft((prev) => ({ ...prev, description: event.target.value }))}
                  className={FIELD}
                />
              </label>

              <ImageUploadField
                key={draft.formKey}
                label="Foto del producto"
                hint="JPG, PNG o WebP. Si pesa mucho, la achicamos."
                venueId={venue.id}
                folder="products"
                value={draft.imagePath}
                onChange={(path) => patchDraft(draft.formKey, { imagePath: path })}
                onUploadingChange={(uploading) => patchDraft(draft.formKey, { uploading })}
                previewClassName="h-44 w-full object-cover"
                placeholder={
                  <>
                    <span className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl" style={artStyle}>
                      <FoodArt product={draft} rubro={theme.rubro} className="h-14 w-14" />
                    </span>
                    <span className="max-w-[14rem] text-sm text-cafe-900/75">Mientras no tenga foto, mostraremos este dibujo.</span>
                  </>
                }
              />

              {draft.imagePath && (
                <label className={LABEL}>
                  ¿Qué se ve en la foto? (opcional)
                  <input
                    id="prod-alt"
                    type="text"
                    maxLength={200}
                    value={draft.imageAlt}
                    onChange={(event) => setDraft((prev) => ({ ...prev, imageAlt: event.target.value }))}
                    placeholder="Ej. Taza de cappuccino con espuma"
                    className={FIELD}
                  />
                  <span className="mt-1 block font-normal text-cafe-900/75">Se lo lee el celular a quien no puede verla.</span>
                </label>
              )}
            </div>

            <div className="border-t border-cafe-900/10 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-7">
              {status.type === 'error' && (
                <p role="alert" className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                  {status.message}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busy || draft.uploading}
                  className="min-h-[48px] flex-1 rounded-full bg-cafe-900 px-4 sm:px-6 text-base font-semibold text-white transition hover:bg-cafe-700 disabled:opacity-60 sm:flex-none"
                >
                  {draft.uploading ? 'Subiendo foto...' : busy ? 'Guardando...' : draft.id ? 'Guardar cambios' : 'Crear producto'}
                </button>
                <button
                  type="button"
                  onClick={requestClose}
                  className="min-h-[48px] rounded-full border border-cafe-900/20 px-5 text-sm font-medium hover:bg-cafe-50"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </form>
        </dialog>
      )}

      {visibleProducts.length === 0 && (
        <p className="rounded-3xl bg-white p-8 text-center text-base text-cafe-900/75">
          No hay productos en esta vista todavía.
        </p>
      )}
      {categories.map((category) => {
        const rows = visibleProducts.map((product, index) => ({ product, index })).filter(({ product }) => product.categoryId === category.id)
        if (rows.length === 0) return null
        return (
          <section key={category.id} aria-labelledby={`prod-cat-${category.id}`}>
            <h2 id={`prod-cat-${category.id}`} className="text-3xl leading-tight" style={{ fontFamily: font, color: getReadableColors(theme.primary).onWhite }}>
              {category.name}
              {!category.isActive && <span className="ml-2 font-sans text-sm text-cafe-900/70">(oculta)</span>}
            </h2>
            <ul className="mt-3 divide-y divide-cafe-900/10 rounded-3xl bg-white px-4 sm:px-6">
              {rows.map(({ product, index }) => (
                <li key={product.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                  <div className={`flex min-w-0 flex-[1_1_16rem] items-center gap-4 ${product.isAvailable ? '' : 'opacity-60'}`}>
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.imageAlt || product.name} className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
                    ) : (
                      <span className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl" style={artStyle}>
                        <FoodArt product={product} rubro={theme.rubro} className="h-14 w-14" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <h3 className="break-words text-lg font-semibold leading-snug">{product.name}</h3>
                      {product.description && <p className="line-clamp-1 text-sm text-cafe-900/70">{product.description}</p>}
                      <p className="mt-0.5 font-semibold tabular-nums">{formatPriceCents(product.priceCents, venue.locale, venue.currency)}</p>
                    </div>
                  </div>

                  <Switch
                    checked={product.isAvailable}
                    label={`${product.name} disponible`}
                    disabled={busy}
                    onChange={() => toggleAvailability(product)}
                  >
                    {product.isAvailable ? 'Disponible' : 'Agotado'}
                  </Switch>
                  <RowActions
                    name={product.name}
                    busy={busy}
                    canMove={(direction) => canMove(index, direction)}
                    onMove={(direction) => moveProduct(index, direction)}
                    onEdit={() => openEdit(product)}
                    onDelete={() => handleDelete(product)}
                  />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
