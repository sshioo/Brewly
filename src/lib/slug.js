export function toSlug(name) {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 64)
    .replace(/^-+|-+$/g, '')
  // La base exige al menos 3 caracteres.
  return slug.length >= 3 ? slug : `negocio-${slug}`.replace(/-$/, '')
}
