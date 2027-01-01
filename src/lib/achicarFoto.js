export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MAX_SIDE = 1600

const toBlob = (canvas, type) => new Promise((resolve) => canvas.toBlob(resolve, type, 0.85))

// Más liviana, derecha y sin los datos del celular (ubicación). Si no se reduce, se sube la original tal cual.
export async function shrinkImage(file) {
  let blob = null
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const context = canvas.getContext('2d')
    context.imageSmoothingQuality = 'high'
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    blob = await toBlob(canvas, 'image/webp')
    // Safari no crea WebP y entrega PNG, que pesa demasiado para una foto.
    if (blob?.type !== 'image/webp' && file.type === 'image/jpeg') blob = await toBlob(canvas, 'image/jpeg')
  } catch {
    // Sin conversión queda la original, si su peso lo permite.
  }
  const result = blob && blob.size < file.size ? blob : file
  if (result.size > MAX_IMAGE_BYTES) {
    throw new Error('No pudimos achicar esta foto y pesa más de 5 MB. Prueba con otra.')
  }
  return result
}
