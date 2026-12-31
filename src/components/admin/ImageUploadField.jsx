import { useId, useState } from 'react'
import { getErrorText } from '../../lib/errores'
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
      setError(getErrorText(err, 'No se pudo subir la imagen.'))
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
        <div className="flex min-h-24 items-center justify-center gap-4 p-3 rounded-xl border border-dashed border-cafe-900/25 bg-cafe-50/50 text-sm text-cafe-900/75">
          {placeholder}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={inputId}
          className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-cafe-700/40 bg-white px-5 text-sm font-semibold has-[+:focus-visible]:outline has-[+:focus-visible]:outline-2 has-[+:focus-visible]:outline-offset-2 text-cafe-700 transition hover:bg-cafe-50 ${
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
            className="min-h-[44px] rounded-full px-4 text-sm font-medium text-red-700 transition hover:bg-red-50"
          >
            Quitar
          </button>
        )}
      </div>
      {hint && <p className="text-sm text-cafe-900/75">{hint}</p>}
      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
