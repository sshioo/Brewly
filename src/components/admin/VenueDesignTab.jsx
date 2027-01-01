import { useEffect, useRef, useState } from 'react'
import { getPaletas } from '../../data/paletas'
import { getErrorText } from '../../lib/errores'
import { LAYOUTS, getReadableColors, normalizeTheme, resolveMediaUrl } from '../../lib/format'
import { removeReplacedImage, updateVenueProfile } from '../../services/venueRepository'
import ImageUploadField from './ImageUploadField'

const COLORS = [
  { key: 'primary', label: 'Color principal' },
  { key: 'accent', label: 'Color de acento' },
  { key: 'background', label: 'Fondo de página' },
]

const LAYOUT_ART = {
  lista: 'M4 6h12v10H4zM20 8h28v2H20zM20 12h18v2H20zM4 22h12v10H4zM20 24h28v2H20zM20 28h18v2H20z',
  vitrina: 'M4 6h20v17H4zM4 26h14v2H4zM4 30h9v2H4zM28 6h20v17H28zM28 26h14v2H28zM28 30h9v2H28z',
  carta: 'M4 8h16v2H4zM40 8h8v2h-8zM4 15h20v2H4zM40 15h8v2h-8zM4 22h13v2H4zM40 22h8v2h-8zM4 29h18v2H4zM40 29h8v2h-8z',
}

const savedDesign = (venue) => ({
  theme: normalizeTheme(venue.theme),
  logoPath: venue.logoPath ?? '',
  heroPath: venue.heroPath ?? '',
})

export default function VenueDesignTab({ venue, onSaved, onDirtyChange }) {
  const [design, setDesign] = useState(() => savedDesign(venue))
  const [saving, setSaving] = useState(false)
  const [activeUploads, setActiveUploads] = useState(0)
  const [status, setStatus] = useState({ type: '', message: '' })
  const frameRef = useRef(null)
  const { theme } = design
  const dirty = JSON.stringify(design) !== JSON.stringify(savedDesign(venue))
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange])
  const darkBackground = getReadableColors(theme.background).onColor === '#ffffff'

  // La vista en vivo es la tienda real en un marco: así responde como en un celular.
  useEffect(() => {
    function send() {
      frameRef.current?.contentWindow?.postMessage(
        {
          type: 'brewly:draft',
          venue: {
            ...venue,
            theme: design.theme,
            logoUrl: resolveMediaUrl(design.logoPath),
            heroUrl: resolveMediaUrl(design.heroPath),
          },
        },
        window.location.origin,
      )
    }
    function handleMessage(event) {
      if (event.source === frameRef.current?.contentWindow && event.data?.type === 'brewly:ready') send()
    }
    send()
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [venue, design])

  function update(changes) {
    setStatus({ type: '', message: '' })
    setDesign((prev) => ({ ...prev, ...changes }))
  }

  function updateTheme(changes) {
    setStatus({ type: '', message: '' })
    setDesign((prev) => ({ ...prev, theme: { ...prev.theme, ...changes } }))
  }

  // La carta queda debajo de la portada: sin bajar hasta ella, el cambio no se vería.
  function chooseLayout(layout) {
    updateTheme({ layout })
    const frame = frameRef.current?.contentWindow
    const menu = frame?.document.getElementById('carta')
    if (menu) frame.scrollTo({ top: menu.offsetTop + 120, behavior: 'smooth' })
  }

  function trackUpload(uploading) {
    setActiveUploads((count) => count + (uploading ? 1 : -1))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (activeUploads > 0) return
    setSaving(true)
    setStatus({ type: '', message: '' })
    try {
      await updateVenueProfile(venue.id, { ...venue, ...design })
      await Promise.all([
        removeReplacedImage(venue.logoPath, design.logoPath),
        removeReplacedImage(venue.heroPath, design.heroPath),
      ])
      await onSaved()
      setStatus({ type: 'success', message: 'Diseño guardado.' })
    } catch (err) {
      setStatus({ type: 'error', message: getErrorText(err, 'No se pudo guardar el diseño.') })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-8">
      <div className="sticky top-0 z-20 -mx-5 bg-[#fbf8f4] px-5 pb-3 pt-2 sm:mx-0 sm:px-0 lg:top-6 lg:order-2 lg:p-0">
        <div className="mx-auto h-[42vh] max-w-[390px] overflow-hidden rounded-[1.75rem] border-[6px] border-cafe-900 bg-white shadow-xl lg:h-[min(700px,calc(100vh-7rem))] lg:rounded-[2.5rem] lg:border-8">
          <iframe
            ref={frameRef}
            src={`/admin/${venue.slug}/preview?vivo=1`}
            title="Tu tienda en vivo"
            className="h-full w-full"
          />
        </div>
        <p className="mt-3 hidden text-center text-xs text-cafe-900/65 lg:block">
          Así la verán en un celular. Tus clientes no ven los cambios hasta que guardes.
        </p>
      </div>

      <div className="min-w-0 space-y-6">
        <section className="rounded-2xl border border-cafe-900/10 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-cafe-900">Colores</h2>
          <p className="mt-1 text-sm text-cafe-900/65">Elige una combinación lista o ajusta cada color.</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3" role="group" aria-label="Combinaciones de colores">
            {getPaletas(theme.rubro).map(({ name, ...colors }) => {
              const selected = COLORS.every(({ key }) => colors[key] === theme[key])
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateTheme(colors)}
                  className={`overflow-hidden rounded-xl border text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cafe-700 ${
                    selected ? 'border-cafe-700 ring-2 ring-cafe-700' : 'border-cafe-900/15 hover:border-cafe-900/40'
                  }`}
                >
                  <span className="flex h-12" aria-hidden="true">
                    <span className="flex-[3]" style={{ backgroundColor: colors.primary }} />
                    <span className="flex-1" style={{ backgroundColor: colors.accent }} />
                    <span className="flex-[2]" style={{ backgroundColor: colors.background }} />
                  </span>
                  <span className="block px-3 py-2 text-sm font-medium text-cafe-900">{name}</span>
                </button>
              )
            })}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {COLORS.map((item) => (
              <label key={item.key} className="flex cursor-pointer items-center gap-3 rounded-xl border border-cafe-900/15 p-3">
                <input
                  type="color"
                  value={theme[item.key]}
                  onChange={(event) => updateTheme({ [item.key]: event.target.value })}
                  className="h-10 w-10 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                />
                <span className="text-sm font-medium text-cafe-900">{item.label}</span>
              </label>
            ))}
          </div>
          {darkBackground && (
            <p role="status" className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Ese fondo es muy oscuro y la carta se leerá mal. Prueba uno más claro.
            </p>
          )}
        </section>

        <fieldset className="rounded-2xl border border-cafe-900/10 bg-white p-5 sm:p-6">
          <legend className="sr-only">Forma de la carta</legend>
          <h2 className="text-lg font-semibold text-cafe-900">Forma de la carta</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {LAYOUTS.map((layout) => (
              <label key={layout.id} className="flex cursor-pointer items-center gap-4 rounded-xl border border-cafe-900/15 p-3 has-[:checked]:border-cafe-700 has-[:checked]:bg-cafe-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-cafe-700 sm:block">
                <input
                  type="radio"
                  name="layout"
                  value={layout.id}
                  checked={theme.layout === layout.id}
                  onChange={() => chooseLayout(layout.id)}
                  className="sr-only"
                />
                <svg viewBox="0 0 52 38" className="w-20 shrink-0 rounded-lg bg-cafe-900/5 text-cafe-700 sm:w-full" aria-hidden="true">
                  <path fill="currentColor" d={LAYOUT_ART[layout.id]} />
                </svg>
                <span className="block sm:mt-3">
                  <span className="block text-sm font-medium text-cafe-900">{layout.name}</span>
                  <span className="block text-xs text-cafe-900/65">{layout.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <section className="rounded-2xl border border-cafe-900/10 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-cafe-900">Logo y portada</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <ImageUploadField
              label="Logo"
              hint="JPG, PNG o WebP. Mejor si es cuadrado."
              venueId={venue.id}
              folder="logo"
              value={design.logoPath}
              onChange={(path) => update({ logoPath: path })}
              onUploadingChange={trackUpload}
              previewClassName="mx-auto my-3 h-28 w-28 rounded-full object-cover"
            />
            <ImageUploadField
              label="Foto de portada"
              hint="Reemplaza la ilustración. JPG, PNG o WebP; si pesa mucho, la achicamos."
              venueId={venue.id}
              folder="hero"
              value={design.heroPath}
              onChange={(path) => update({ heroPath: path })}
              onUploadingChange={trackUpload}
              previewClassName="h-36 w-full object-cover"
            />
          </div>
        </section>

        <div className="sticky bottom-0 z-20 -mx-5 flex flex-wrap items-center justify-between gap-3 border-t border-cafe-900/10 bg-white px-5 py-3 sm:mx-0 sm:rounded-2xl sm:border sm:shadow-lg">
          <p
            role={status.type === 'error' ? 'alert' : 'status'}
            className={`text-sm font-medium ${status.type === 'error' ? 'text-red-700' : status.type === 'success' ? 'text-emerald-800' : 'text-cafe-900/70'}`}
          >
            {status.message || (dirty ? 'Sin guardar' : 'Todo guardado')}
          </p>
          <div className="flex gap-2">
            {dirty && (
              <button
                type="button"
                disabled={saving || activeUploads > 0}
                onClick={() => update(savedDesign(venue))}
                className="min-h-[44px] rounded-full px-3 text-sm font-medium text-cafe-900/75 hover:bg-cafe-50 disabled:opacity-60"
              >
                Deshacer
              </button>
            )}
            <button
              type="submit"
              disabled={!dirty || saving || activeUploads > 0}
              className="min-h-[44px] rounded-full bg-cafe-900 px-5 text-sm font-semibold text-white transition hover:bg-cafe-700 disabled:opacity-50"
            >
              {activeUploads > 0 ? 'Subiendo foto...' : saving ? 'Guardando...' : 'Guardar diseño'}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
