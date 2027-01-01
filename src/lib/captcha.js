// Sin clave no se muestra la comprobación; con ella, Supabase debe tener la clave secreta del mismo widget.
export const captchaKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() ?? ''
