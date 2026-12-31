import { useId, useState } from 'react'
import { resolveMediaUrl } from '../../lib/format'
import { uploadVenueImage } from '../../services/venueRepository'

// No borra archivos: el formulario elimina la imagen reemplazada tras guardar.
export default function ImageUploadField({
  label,
  hint,
  venueId,
  folder,
  value,
  onChange,
  onUploadingChange,
  previewClassName = 'h-32 w-full object-cover',
  placeholder = 'Sin imagen cargada',
}) {
  const inputId = useId()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const previewUrl = resolveMediaUrl(value)

  async function handleFileChange(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setError('')
    setUploading(true)
    onUploadingChange?.(true)
    try {
      onChange(await uploadVenueImage(venueId, folder, file))
    } catch (err) {
      setError(err?.message || 'No se pudo subir la imagen.')
    } finally {
      setUploading(false)
      onUploadingChange?.(false)
    }
  }

  function handleRemove() {
    setError('')
    onChange('')
  }

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-medium text-cafe-900">
        {label}
      </label>
      {previewUrl ? (
        <div className="overflow-hidden rounded-xl border border-cafe-900/15 bg-cafe-50">
          <img src={previewUrl} alt={label} className={previewClassName} />
        </div>
      ) : (
        <div className="flex min-h-24 items-center justify-center gap-4 p-3 rounded-xl border border-dashed border-cafe-900/25 bg-cafe-50/50 text-xs text-cafe-900/55">
          {placeholder}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={inputId}
          className={`inline-flex cursor-pointer items-center rounded-full border border-cafe-700/30 bg-white px-4 py-1.5 text-xs font-semibold text-cafe-700 transition hover:bg-cafe-50 ${
            uploading ? 'pointer-events-none opacity-60' : ''
          }`}
        >
          {uploading ? 'Subiendo...' : value ? 'Cambiar imagen' : 'Subir imagen'}
        </label>
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
          className="sr-only"
        />
        {value && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={uploading}
            className="rounded-full px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50"
          >
            Quitar
          </button>
        )}
      </div>
      {hint && <p className="text-xs text-cafe-900/55">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
