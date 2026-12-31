import { useState } from 'react'
import {
  createCategory,
  deleteCategory,
  swapSortOrders,
  updateCategory,
} from '../../services/venueRepository'

export default function VenueCategoriesTab({ venue, onSaved }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editDraft, setEditDraft] = useState({ name: '', description: '' })
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })

  const categories = venue.categories ?? []
  const productCountByCategory = (venue.products ?? []).reduce((map, product) => {
    map.set(product.categoryId, (map.get(product.categoryId) ?? 0) + 1)
    return map
  }, new Map())

  async function handleCreate(event) {
    event.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    setStatus({ type: '', message: '' })
    try {
      const nextOrder = categories.reduce((max, item) => Math.max(max, item.sortOrder), 0) + 1
      await createCategory(venue.id, { name, description, sortOrder: nextOrder, isActive: true })
      setName('')
      setDescription('')
      setStatus({ type: 'success', message: 'Categoría creada.' })
      await onSaved()
    } catch (err) {
      setStatus({ type: 'error', message: err?.message || 'No se pudo crear la categoría.' })
    } finally {
      setBusy(false)
    }
  }

  function startEdit(category) {
    setEditingId(category.id)
    setEditDraft({ name: category.name, description: category.description ?? '' })
  }

  async function saveEdit(categoryId) {
    if (!editDraft.name.trim()) return
    setBusy(true)
    setStatus({ type: '', message: '' })
    try {
      await updateCategory(categoryId, editDraft)
      setEditingId(null)
      setStatus({ type: 'success', message: 'Categoría actualizada.' })
      await onSaved()
    } catch (err) {
      setStatus({ type: 'error', message: err?.message || 'No se pudo actualizar la categoría.' })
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
      setStatus({ type: 'error', message: err?.message || 'No se pudo cambiar el estado.' })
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
      setStatus({ type: 'error', message: err?.message || 'No se pudo reordenar.' })
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(category) {
    const count = productCountByCategory.get(category.id) ?? 0
    if (count > 0) {
      setStatus({
        type: 'error',
        message: `Esta categoría tiene ${count} producto(s). Mueve o elimina esos productos primero.`,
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
        message: err?.message || 'No se pudo eliminar la categoría.',
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="rounded-2xl border border-cafe-900/10 bg-white p-6">
        <h2 className="text-lg font-semibold text-cafe-900">Nueva categoría</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor="cat-name" className="block text-sm font-medium text-cafe-900">
              Nombre
            </label>
            <input
              id="cat-name"
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ej. Bebidas calientes"
              className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20"
            />
          </div>
          <div>
            <label htmlFor="cat-desc" className="block text-sm font-medium text-cafe-900">
              Descripción (opcional)
            </label>
            <input
              id="cat-desc"
              type="text"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Breve subtítulo"
              className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-cafe-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cafe-900 disabled:opacity-60"
          >
            Agregar
          </button>
        </div>
      </form>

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

      <div className="space-y-3">
        {categories.length === 0 ? (
          <p className="rounded-2xl border border-cafe-900/10 bg-white p-8 text-center text-sm text-cafe-900/65">
            Aún no hay categorías. Crea la primera para empezar a cargar tu carta.
          </p>
        ) : (
          categories.map((category, index) => {
            const productCount = productCountByCategory.get(category.id) ?? 0
            const isEditing = editingId === category.id

            return (
              <article
                key={category.id}
                className="rounded-2xl border border-cafe-900/10 bg-white p-5"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      aria-label="Nombre de categoría"
                      value={editDraft.name}
                      onChange={(event) => setEditDraft((prev) => ({ ...prev, name: event.target.value }))}
                      className="w-full rounded-xl border border-cafe-900/20 px-3.5 py-2 text-sm"
                    />
                    <input
                      type="text"
                      aria-label="Descripción de categoría"
                      value={editDraft.description}
                      onChange={(event) => setEditDraft((prev) => ({ ...prev, description: event.target.value }))}
                      placeholder="Descripción (opcional)"
                      className="w-full rounded-xl border border-cafe-900/20 px-3.5 py-2 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => saveEdit(category.id)}
                        className="rounded-full bg-cafe-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-cafe-900"
                      >
                        Guardar
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-full border border-cafe-900/20 px-4 py-1.5 text-xs font-medium text-cafe-900/75"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-cafe-900">{category.name}</h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            category.isActive
                              ? 'bg-emerald-100 text-emerald-900'
                              : 'bg-cafe-900/10 text-cafe-900/65'
                          }`}
                        >
                          {category.isActive ? 'Visible' : 'Oculta'}
                        </span>
                        <span className="text-xs text-cafe-900/50">
                          {productCount} {productCount === 1 ? 'producto' : 'productos'}
                        </span>
                      </div>
                      {category.description && (
                        <p className="mt-1 text-sm text-cafe-900/65">{category.description}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Subir ${category.name}`}
                        disabled={busy || index === 0}
                        onClick={() => moveCategory(index, -1)}
                        className="rounded-lg border border-cafe-900/15 px-2.5 py-1 text-xs disabled:opacity-40"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label={`Bajar ${category.name}`}
                        disabled={busy || index === categories.length - 1}
                        onClick={() => moveCategory(index, 1)}
                        className="rounded-lg border border-cafe-900/15 px-2.5 py-1 text-xs disabled:opacity-40"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => toggleActive(category)}
                        className="rounded-full border border-cafe-900/20 px-3 py-1 text-xs font-medium text-cafe-900 hover:bg-cafe-50"
                      >
                        {category.isActive ? 'Ocultar' : 'Mostrar'}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => startEdit(category)}
                        className="rounded-full border border-cafe-700/30 px-3 py-1 text-xs font-semibold text-cafe-700 hover:bg-cafe-50"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDelete(category)}
                        className="rounded-full px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                )}
              </article>
            )
          })
        )}
      </div>
    </div>
  )
}
