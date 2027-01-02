const rawNumber = import.meta.env.VITE_WHATSAPP_NUMBER?.trim() ?? ''
const digits = rawNumber.replace(/\D/g, '')

export const whatsappNumber = digits
export const isWhatsappConfigured = digits.length >= 8

const DEFAULT_MESSAGE =
  'Hola, quiero una página para mi negocio en Brewly. ¿Me cuentan cómo empezar?'

export function getWhatsappUrl(customMessage = DEFAULT_MESSAGE) {
  if (!isWhatsappConfigured) return null
  return `https://wa.me/${digits}?text=${encodeURIComponent(customMessage)}`
}

// El responsable figura en las páginas legales; el correo, también en la portada.
export const legalName = import.meta.env.VITE_LEGAL_NAME?.trim() ?? ''
export const contactEmail = import.meta.env.VITE_CONTACT_EMAIL?.trim() ?? ''

export const contactMailUrl = `mailto:${contactEmail}?subject=${encodeURIComponent('Consulta sobre Brewly')}&body=${encodeURIComponent('Hola, mi negocio se llama:\r\n\r\nMi consulta es:\r\n')}`
