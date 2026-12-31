// Supabase responde en inglés: solo se muestran tal cual los mensajes escritos por Brewly.
export function getErrorText(err, fallback) {
  const message = err?.message ?? ''
  const status = Number(err?.status ?? err?.statusCode)

  if (/failed to fetch|networkerror|load failed|fetch failed/i.test(message)) {
    return 'No hay conexión. Revisa tu internet e intenta nuevamente.'
  }
  // P0001 son los avisos de nuestras reglas en la base; ApiError, los de la API Rust.
  if (err?.code === 'P0001' || err?.name === 'ApiError') return message || fallback
  if (err?.code === 'PGRST301' || err?.code === 'PGRST303' || err?.name === 'AuthSessionMissingError' || status === 401 || /jwt expired/i.test(message)) {
    return 'Tu sesión venció. Vuelve a iniciar sesión.'
  }
  if (err?.code === '42501' || status === 403 || /row-level security/i.test(message)) {
    return 'Tu cuenta no tiene permiso para hacer esto.'
  }
  if (status === 413) return 'El archivo es demasiado pesado.'
  if (err?.name === 'Error' && !err.code && !err.status && message) return message
  return fallback
}
