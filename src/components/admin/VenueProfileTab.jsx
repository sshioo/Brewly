import { useEffect, useState } from 'react'
import { getErrorText } from '../../lib/errores'
import { CURRENCY_OPTIONS, getWhatsappLink, mergeWithDefaultOpenHours } from '../../lib/format'
import { updateVenueProfile } from '../../services/venueRepository'
import Switch from './Switch'

const FIELD = 'mt-1 w-full rounded-xl border border-cafe-900/20 bg-white px-3.5 py-2.5 text-base focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20'
const TIME = 'min-h-[44px] rounded-xl border border-cafe-900/20 px-2.5 text-base focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20'

const savedProfile = (venue) => ({
  name: venue.name ?? '',
  description: venue.description ?? '',
  address: venue.address ?? '',
  phone: venue.phone ?? '',
  email: venue.email ?? '',
  instagram: venue.instagram ?? '',
  website: venue.website ?? '',
  currency: venue.currency ?? 'PEN',
  locale: venue.locale ?? 'es-PE',
  openHours: mergeWithDefaultOpenHours(venue.openHours),
})

function Section({ title, hint, children }) {
  return (
    <section className="grid gap-x-10 gap-y-5 rounded-3xl bg-white p-5 sm:p-8 md:grid-cols-[13rem_minmax(0,1fr)]">
      <div>
        <h2 className="font-display text-3xl leading-none tracking-tight">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-cafe-900/75">{hint}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

export default function VenueProfileTab({ venue, onSaved, onDirtyChange }) {
  const [form, setForm] = useState(() => savedProfile(venue))
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState({ type: '', message: '' })
  const dirty = JSON.stringify(form) !== JSON.stringify(savedProfile(venue))
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange])
  // Tras guardar, un cambio nuevo vuelve a mostrar "Sin guardar".
  const saved = status.type === 'success' && !dirty
  const receivesOrders = Boolean(getWhatsappLink(form.phone))

  function updateField(field, value) {
    setStatus({ type: '', message: '' })
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function updateHour(index, field, value) {
    setForm((prev) => ({
      ...prev,
      openHours: prev.openHours.map((entry, i) =>
        i === index ? { ...entry, [field]: value } : entry,
      ),
    }))
  }

  function copyFirstDay() {
    setForm((prev) => {
      const { closed, open, close } = prev.openHours[0]
      return { ...prev, openHours: prev.openHours.map((entry) => ({ ...entry, closed, open, close })) }
    })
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
    if (!form.name.trim()) {
      setStatus({ type: 'error', message: 'El nombre del negocio es obligatorio.' })
      return
    }
    setSaving(true)
    setStatus({ type: '', message: '' })
    try {
      const clean = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]))
      await updateVenueProfile(venue.id, { ...venue, ...clean })
      setForm(clean)
      await onSaved()
      setStatus({ type: 'success', message: 'Perfil guardado.' })
    } catch (err) {
      setStatus({ type: 'error', message: getErrorText(err, 'No se pudieron guardar los cambios.') })
    } finally {
      setSaving(false)
    }
  }

  const textField = (field, label, props) => (
    <label className="block text-sm font-medium">
      {label}
      <input type="text" value={form[field]} onChange={(event) => updateField(field, event.target.value)} className={FIELD} {...props} />
    </label>
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Section title="Tu negocio" hint="Es lo primero que se lee en tu tienda y en tu cartel.">
        <div className="space-y-4">
          {textField('name', 'Nombre del negocio', { id: 'venue-name', required: true, maxLength: 80 })}
          <label className="block text-sm font-medium">
            Descripción breve
            <textarea
              rows={2}
              maxLength={300}
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
              placeholder="Ej. Helados artesanales, jugos naturales o cocina casera."
              className={FIELD}
            />
          </label>
          <label className="block text-sm font-medium">
            Moneda de tus precios
            <select value={form.currency} onChange={(event) => handleCurrencyChange(event.target.value)} className={FIELD}>
              {CURRENCY_OPTIONS.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </Section>

      <Section title="Contacto" hint="Lo que dejes vacío no aparece en tu tienda.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            {textField('phone', 'WhatsApp', { id: 'venue-phone', type: 'tel', maxLength: 30, placeholder: '+51 999 999 999', 'aria-describedby': 'venue-phone-hint' })}
            <p id="venue-phone-hint" className={`mt-1.5 text-sm ${receivesOrders ? 'text-emerald-800' : 'text-amber-800'}`}>
              {receivesOrders
                ? 'Aquí te llegarán los pedidos.'
                : 'Para recibir pedidos, escribe el número con código de país. Ej. +51 999 999 999.'}
            </p>
          </div>
          <div className="sm:col-span-2">
            {textField('address', 'Dirección y referencia', { maxLength: 300, placeholder: 'Ej. Av. Grau 120, frente a la plaza' })}
          </div>
          {textField('instagram', 'Instagram', { maxLength: 200, placeholder: '@tunegocio' })}
          {textField('email', 'Correo público', { type: 'email', maxLength: 254 })}
          <div className="sm:col-span-2">{textField('website', 'Otra página web', { maxLength: 300, placeholder: 'https://...' })}</div>
        </div>
      </Section>

      <Section title="Horario" hint="Tu tienda avisa sola si estás abierto o cerrado.">
        <ul className="divide-y divide-cafe-900/10">
          {form.openHours.map((entry, index) => (
            <li key={entry.day} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
              <span className="w-24 text-base font-medium">{entry.day}</span>
              <Switch checked={!entry.closed} label={`${entry.day} abierto`} onChange={() => updateHour(index, 'closed', !entry.closed)}>
                {entry.closed ? 'Cerrado' : 'Abierto'}
              </Switch>
              {!entry.closed && (
                <span className="flex flex-wrap items-center gap-2 text-sm">
                  <input type="time" required aria-label={`Apertura ${entry.day}`} value={entry.open} onChange={(event) => updateHour(index, 'open', event.target.value)} className={TIME} />
                  a
                  <input type="time" required aria-label={`Cierre ${entry.day}`} value={entry.close} onChange={(event) => updateHour(index, 'close', event.target.value)} className={TIME} />
                </span>
              )}
            </li>
          ))}
        </ul>
        <button type="button" onClick={copyFirstDay} className="mt-3 min-h-[44px] rounded-full border border-cafe-900/20 px-5 text-sm font-medium hover:bg-cafe-50">
          Usar el horario del lunes todos los días
        </button>
      </Section>

      <div className="sticky bottom-0 z-20 -mx-5 flex flex-wrap items-center justify-between gap-3 border-t border-cafe-900/10 bg-white px-5 py-3 sm:mx-0 sm:rounded-2xl sm:border sm:shadow-lg">
        <p
          role={status.type === 'error' ? 'alert' : 'status'}
          className={`text-sm font-medium ${status.type === 'error' ? 'text-red-700' : saved ? 'text-emerald-800' : 'text-cafe-900/75'}`}
        >
          {status.type === 'error' || saved ? status.message : dirty ? 'Sin guardar' : 'Todo guardado'}
        </p>
        <button
          type="submit"
          disabled={saving || !dirty}
          className="min-h-[44px] rounded-full bg-cafe-900 px-6 text-sm font-semibold text-white transition hover:bg-cafe-700 disabled:opacity-50"
        >
          {saving ? 'Guardando...' : 'Guardar perfil'}
        </button>
      </div>
    </form>
  )
}
