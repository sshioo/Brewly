import { useEffect, useRef, useState } from 'react'
import { getIdentidad } from '../../data/identidades'
import { getErrorText } from '../../lib/errores'
import { getReadableColors, normalizeTheme } from '../../lib/format'
import {
  createCategory,
  deleteCategory,
  swapSortOrders,
  updateCategory,
} from '../../services/venueRepository'
import FoodArt from '../store/FoodArt'
import RowActions from './RowActions'
import Switch from './Switch'

const FIELD = 'mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-base focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20'

export default function VenueCategoriesTab({ venue, onSaved }) {
  const [draft, setDraft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })

  const dialogRef = useRef(null)
  const theme = normalizeTheme(venue.theme)
  const { font, fontUrl } = getIdentidad(theme.rubro)
  const isEditing = Boolean(draft)

  useEffect(() => {
    if (isEditing) dialogRef.current?.showModal()
  }, [isEditing])

  const categories = venue.categories ?? []
  const productCountByCategory = (venue.products ?? []).reduce((map, product) => {
    map.set(product.categoryId, (map.get(product.categoryId) ?? 0) + 1)
    return map
  }, new Map())

  function openDraft(category) {
    setDraft({ id: category?.id ?? null, name: category?.name ?? '', description: category?.description ?? '' })
    setStatus({ type: '', message: '' })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!draft.name.trim()) {
      setStatus({ type: 'error', message: 'Escribe el nombre de la categoría.' })
      return
    }
    setBusy(true)
    setStatus({ type: '', message: '' })
    try {
      const { id, name, description } = draft
      if (id) {
        await updateCategory(id, { name, description })
      } else {
        const nextOrder = categories.reduce((max, item) => Math.max(max, item.sortOrder), 0) + 1
        await createCategory(venue.id, { name, description, sortOrder: nextOrder, isActive: true })
      }
      dialogRef.current?.close()
      setStatus({ type: 'success', message: id ? 'Categoría actualizada.' : 'Categoría creada.' })
      await onSaved()
    } catch (err) {
      setStatus({ type: 'error', message: getErrorText(err, 'No se pudo guardar la categoría.') })
    } finally {
      setBusy(false)
    }
  }

  async function toggleActive(category) {
    setBusy(true)
    setStatus({ type: '', message: '' })
    try {
      await updateCategory(category.id, { isActive: !category.isActive })
      await onSaved()
    } catch (err) {
      setStatus({ type: 'error', message: getErrorText(err, 'No se pudo cambiar el estado.') })
    } finally {
      setBusy(false)
    }
  }

  async function moveCategory(index, direction) {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= categories.length) return
    setBusy(true)
    setStatus({ type: '', message: '' })
    try {
      const top = Math.min(index, targetIndex)
      await swapSortOrders('categories', categories[top], categories[top + 1])
      await onSaved()
    } catch (err) {
      setStatus({ type: 'error', message: getErrorText(err, 'No se pudo reordenar.') })
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(category) {
    const count = productCountByCategory.get(category.id) ?? 0
    if (count > 0) {
      setStatus({
        type: 'error',
        message: `"${category.name}" tiene ${count} ${count === 1 ? 'producto' : 'productos'}. Muévelos o elimínalos primero, o usa el interruptor para ocultarla.`,
      })
      return
    }
    if (!window.confirm(`¿Eliminar la categoría "${category.name}"? No se puede deshacer.`)) return
    setBusy(true)
    setStatus({ type: '', message: '' })
    try {
      await deleteCategory(category.id)
      setStatus({ type: 'success', message: 'Categoría eliminada.' })
      await onSaved()
    } catch (err) {
      setStatus({
        type: 'error',
        message: getErrorText(err, 'No se pudo eliminar la categoría.'),
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      {fontUrl && <link rel="stylesheet" href={fontUrl} />}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-md text-base text-cafe-900/80">Así se ordena tu carta. Las ocultas no las ven tus clientes.</p>
        <button
          type="button"
          onClick={() => openDraft()}
          className="min-h-[44px] rounded-full bg-cafe-900 px-6 text-sm font-semibold text-white transition hover:bg-cafe-700"
        >
          Nueva categoría
        </button>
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
          aria-labelledby="cat-title"
          onClose={() => setDraft(null)}
          className="m-0 !mt-auto max-h-[94dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-white text-cafe-900 backdrop:bg-black/55 sm:!m-auto sm:max-w-md sm:rounded-3xl"
        >
          <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-7">
            <h2 id="cat-title" className="text-lg font-semibold">{draft.id ? 'Editar categoría' : 'Nueva categoría'}</h2>
            <label className="block text-sm font-medium">
              Nombre
              <input
                type="text"
                required
                maxLength={80}
                value={draft.name}
                onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="Ej. Bebidas calientes"
                className={FIELD}
              />
            </label>
            <label className="block text-sm font-medium">
              Descripción (opcional)
              <input
                type="text"
                maxLength={300}
                value={draft.description}
                onChange={(event) => setDraft((prev) => ({ ...prev, description: event.target.value }))}
                placeholder="Ej. Preparadas al momento"
                className={FIELD}
              />
            </label>
            {status.type === 'error' && (
              <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{status.message}</p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <button type="submit" disabled={busy} className="min-h-[44px] rounded-full bg-cafe-900 px-6 text-sm font-semibold text-white transition hover:bg-cafe-700 disabled:opacity-60">
                {busy ? 'Guardando...' : draft.id ? 'Guardar cambios' : 'Crear categoría'}
              </button>
              <button type="button" onClick={() => dialogRef.current?.close()} className="min-h-[44px] rounded-full border border-cafe-900/20 px-5 text-sm font-medium hover:bg-cafe-50">
                Cancelar
              </button>
            </div>
          </form>
        </dialog>
      )}

      {categories.length === 0 ? (
        <p className="rounded-3xl bg-white p-8 text-center text-base text-cafe-900/75">
          Aún no hay categorías. Crea la primera para empezar tu carta.
        </p>
      ) : (
        <ul className="divide-y divide-cafe-900/10 rounded-3xl bg-white px-4 sm:px-6">
          {categories.map((category, index) => {
            const productCount = productCountByCategory.get(category.id) ?? 0
            const sample = venue.products.find((product) => product.categoryId === category.id) ?? category
            return (
              <li key={category.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                <div className={`flex min-w-0 flex-[1_1_16rem] items-center gap-4 ${category.isActive ? '' : 'opacity-60'}`}>
                  <span
                    className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl"
                    style={{ backgroundColor: `color-mix(in srgb, ${theme.accent} 32%, white)` }}
                  >
                    <FoodArt product={sample} rubro={theme.rubro} className="h-14 w-14" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="break-words text-2xl leading-tight" style={{ fontFamily: font, color: getReadableColors(theme.primary).onWhite }}>
                      {category.name}
                    </h3>
                    {category.description && <p className="line-clamp-1 text-sm text-cafe-900/75">{category.description}</p>}
                    <p className="mt-0.5 text-sm font-medium">
                      {productCount} {productCount === 1 ? 'producto' : 'productos'}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={category.isActive}
                  label={`${category.name} visible`}
                  disabled={busy}
                  onChange={() => toggleActive(category)}
                >
                  {category.isActive ? 'Visible' : 'Oculta'}
                </Switch>
                <RowActions
                  name={category.name}
                  busy={busy}
                  canMove={(direction) => Boolean(categories[index + direction])}
                  onMove={(direction) => moveCategory(index, direction)}
                  onEdit={() => openDraft(category)}
                  onDelete={() => handleDelete(category)}
                />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
