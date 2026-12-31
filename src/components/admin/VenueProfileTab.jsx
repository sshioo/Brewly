import { useState } from 'react'
import {
  CURRENCY_OPTIONS,
  LAYOUTS,
  mergeWithDefaultOpenHours,
  normalizeTheme,
} from '../../lib/format'
import { removeReplacedImage, updateVenueProfile } from '../../services/venueRepository'
import ImageUploadField from './ImageUploadField'

export default function VenueProfileTab({ venue, onSaved }) {
  const [form, setForm] = useState(() => ({
    name: venue.name ?? '',
    description: venue.description ?? '',
    address: venue.address ?? '',
    phone: venue.phone ?? '',
    email: venue.email ?? '',
    instagram: venue.instagram ?? '',
    website: venue.website ?? '',
    currency: venue.currency ?? 'PEN',
    locale: venue.locale ?? 'es-PE',
    logoPath: venue.logoPath ?? '',
    heroPath: venue.heroPath ?? '',
    theme: normalizeTheme(venue.theme),
    openHours: mergeWithDefaultOpenHours(venue.openHours),
  }))
  const [saving, setSaving] = useState(false)
  const [activeUploads, setActiveUploads] = useState(0)
  const [status, setStatus] = useState({ type: '', message: '' })

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function trackUpload(uploading) {
    setActiveUploads((count) => count + (uploading ? 1 : -1))
  }

  function updateTheme(key, value) {
    setForm((prev) => ({
      ...prev,
      theme: { ...prev.theme, [key]: value },
    }))
  }

  function updateHour(index, field, value) {
    setForm((prev) => ({
      ...prev,
      openHours: prev.openHours.map((entry, i) =>
        i === index ? { ...entry, [field]: value } : entry,
      ),
    }))
  }

  function handleCurrencyChange(code) {
    const option = CURRENCY_OPTIONS.find((item) => item.code === code)
    setForm((prev) => ({
      ...prev,
      currency: code,
      locale: option?.locale ?? prev.locale,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (activeUploads > 0) return
    if (!form.name.trim()) {
      setStatus({ type: 'error', message: 'El nombre del local es obligatorio.' })
      return
    }
    setSaving(true)
    setStatus({ type: '', message: '' })
    try {
      await updateVenueProfile(venue.id, form)
      await Promise.all([
        removeReplacedImage(venue.logoPath, form.logoPath),
        removeReplacedImage(venue.heroPath, form.heroPath),
      ])
      setStatus({ type: 'success', message: 'Perfil guardado correctamente.' })
      await onSaved()
    } catch (err) {
      setStatus({ type: 'error', message: err?.message || 'No se pudieron guardar los cambios.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="rounded-2xl border border-cafe-900/10 bg-white p-6">
        <h2 className="text-lg font-semibold text-cafe-900">Identidad de la tienda</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="venue-name" className="block text-sm font-medium text-cafe-900">
              Nombre del negocio
            </label>
            <input
              id="venue-name"
              type="text"
              required
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="venue-description" className="block text-sm font-medium text-cafe-900">
              Descripción breve
            </label>
            <textarea
              id="venue-description"
              rows={3}
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
              placeholder="Ej. Helados artesanales, jugos naturales o cocina casera."
              className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20"
            />
          </div>

          <div>
            <label htmlFor="venue-currency" className="block text-sm font-medium text-cafe-900">
              Moneda
            </label>
            <select
              id="venue-currency"
              value={form.currency}
              onChange={(event) => handleCurrencyChange(event.target.value)}
              className="mt-1 w-full rounded-xl border border-cafe-900/20 bg-white px-3.5 py-2.5 text-sm focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20"
            >
              {CURRENCY_OPTIONS.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="venue-slug" className="block text-sm font-medium text-cafe-900">
              Enlace (slug)
            </label>
            <input
              id="venue-slug"
              type="text"
              readOnly
              value={`/c/${venue.slug}`}
              className="mt-1 w-full rounded-xl border border-cafe-900/15 bg-cafe-50/50 px-3.5 py-2.5 text-sm text-cafe-900/70"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <ImageUploadField
            label="Logo"
            hint="JPG, PNG o WebP. Máximo 5 MB. Recomendado cuadrado."
            venueId={venue.id}
            folder="logo"
            value={form.logoPath}
            onChange={(path) => updateField('logoPath', path)}
            onUploadingChange={trackUpload}
            previewClassName="h-28 w-28 mx-auto my-3 rounded-full object-cover"
          />
          <ImageUploadField
            label="Imagen principal (portada)"
            hint="JPG, PNG o WebP. Máximo 5 MB. Formato horizontal."
            venueId={venue.id}
            folder="hero"
            value={form.heroPath}
            onChange={(path) => updateField('heroPath', path)}
            onUploadingChange={trackUpload}
            previewClassName="h-36 w-full object-cover"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-cafe-900/10 bg-white p-6">
        <h2 className="text-lg font-semibold text-cafe-900">Diseño y colores</h2>
        <p className="mt-1 text-sm text-cafe-900/65">
          Cambiar el diseño no modifica tus productos. Revísalo en la vista previa después de guardar.
        </p>
        <fieldset className="mt-4 grid gap-4 sm:grid-cols-3">
          <legend className="sr-only">Diseño de la carta</legend>
          {LAYOUTS.map((layout) => (
            <label key={layout.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-cafe-900/15 p-3 has-[:checked]:border-cafe-700 has-[:checked]:bg-cafe-50">
              <input
                type="radio"
                name="layout"
                value={layout.id}
                checked={form.theme.layout === layout.id}
                onChange={() => updateTheme('layout', layout.id)}
                className="mt-1 accent-cafe-700"
              />
              <span>
                <span className="block text-sm font-medium text-cafe-900">{layout.name}</span>
                <span className="block text-xs text-cafe-900/65">{layout.hint}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            { key: 'primary', label: 'Color principal' },
            { key: 'accent', label: 'Color de acento' },
            { key: 'background', label: 'Fondo de página' },
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-3 rounded-xl border border-cafe-900/15 p-3">
              <input
                type="color"
                value={form.theme[item.key]}
                onChange={(event) => updateTheme(item.key, event.target.value)}
                className="h-10 w-10 cursor-pointer rounded-lg border-0 bg-transparent p-0"
              />
              <div>
                <span className="block text-sm font-medium text-cafe-900">{item.label}</span>
                <span className="block font-mono text-xs text-cafe-900/55">{form.theme[item.key]}</span>
              </div>
            </label>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-cafe-900/10 bg-white p-6">
        <h2 className="text-lg font-semibold text-cafe-900">Ubicación y contacto</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="venue-address" className="block text-sm font-medium text-cafe-900">
              Dirección o referencia
            </label>
            <input
              id="venue-address"
              type="text"
              value={form.address}
              onChange={(event) => updateField('address', event.target.value)}
              className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20"
            />
          </div>
          <div>
            <label htmlFor="venue-phone" className="block text-sm font-medium text-cafe-900">
              Teléfono / WhatsApp
            </label>
            <input
              id="venue-phone"
              type="tel"
              value={form.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20"
            />
          </div>
          <div>
            <label htmlFor="venue-email" className="block text-sm font-medium text-cafe-900">
              Correo público
            </label>
            <input
              id="venue-email"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20"
            />
          </div>
          <div>
            <label htmlFor="venue-instagram" className="block text-sm font-medium text-cafe-900">
              Instagram
            </label>
            <input
              id="venue-instagram"
              type="text"
              value={form.instagram}
              onChange={(event) => updateField('instagram', event.target.value)}
              placeholder="@tunegocio"
              className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20"
            />
          </div>
          <div>
            <label htmlFor="venue-website" className="block text-sm font-medium text-cafe-900">
              Sitio web (opcional)
            </label>
            <input
              id="venue-website"
              type="text"
              value={form.website}
              onChange={(event) => updateField('website', event.target.value)}
              placeholder="https://..."
              className="mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-sm focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-cafe-900/10 bg-white p-6">
        <h2 className="text-lg font-semibold text-cafe-900">Horarios de atención</h2>
        <div className="mt-4 divide-y divide-cafe-900/10">
          {form.openHours.map((entry, index) => (
            <div key={entry.day} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="w-28 text-sm font-medium text-cafe-900">{entry.day}</span>
              <label className="flex items-center gap-2 text-xs text-cafe-900/75">
                <input
                  type="checkbox"
                  checked={entry.closed}
                  onChange={(event) => updateHour(index, 'closed', event.target.checked)}
                  className="rounded border-cafe-900/30 text-cafe-700 focus:ring-cafe-700"
                />
                Cerrado
              </label>
              {!entry.closed && (
                <div className="flex items-center gap-2 text-sm">
                  <input
                    type="time"
                    aria-label={`Apertura ${entry.day}`}
                    value={entry.open}
                    onChange={(event) => updateHour(index, 'open', event.target.value)}
                    className="rounded-lg border border-cafe-900/20 px-2.5 py-1.5 text-xs"
                  />
                  <span className="text-cafe-900/50">a</span>
                  <input
                    type="time"
                    aria-label={`Cierre ${entry.day}`}
                    value={entry.close}
                    onChange={(event) => updateHour(index, 'close', event.target.value)}
                    className="rounded-lg border border-cafe-900/20 px-2.5 py-1.5 text-xs"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-h-[1.5rem]">
          {status.message && (
            <p
              role={status.type === 'error' ? 'alert' : 'status'}
              className={`text-sm font-medium ${
                status.type === 'error' ? 'text-red-700' : 'text-emerald-800'
              }`}
            >
              {status.message}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={saving || activeUploads > 0}
          className="rounded-full bg-cafe-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-cafe-900 disabled:opacity-60"
        >
          {activeUploads > 0 ? 'Subiendo foto...' : saving ? 'Guardando...' : 'Guardar perfil'}
        </button>
      </div>
    </form>
  )
}
