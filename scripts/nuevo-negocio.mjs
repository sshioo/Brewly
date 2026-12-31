// Genera el SQL que da de alta un negocio completo a partir de una plantilla.
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { PLANTILLAS as RUBROS, PLANTILLA_OTRO, getPlantilla } from '../src/data/plantillas.js'
import { toSlug } from '../src/lib/slug.js'

const PLANTILLAS = [...RUBROS, PLANTILLA_OTRO]
const text = (value) => `'${String(value).replaceAll("'", "''")}'`
const json = (value) => `${text(JSON.stringify(value))}::jsonb`

export function buildSql({ plantilla, nombre, slug = toSlug(nombre), correo }) {
  const base = getPlantilla(plantilla)
  if (!base) throw new Error(`Plantilla desconocida. Usa una de: ${PLANTILLAS.map((p) => p.id).join(', ')}`)
  if (!nombre?.trim()) throw new Error('Falta el nombre del negocio.')
  if (slug.length < 3 || slug.length > 64 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error('El enlace debe tener de 3 a 64 letras minúsculas, números o guiones.')
  }

  if (correo && !/^[^\s@$]+@[^\s@$]+$/.test(correo)) throw new Error('El correo no es válido.')

  const venueId = randomUUID()
  const categories = base.categories.map((category) => ({ ...category, id: randomUUID() }))
  const categoryRows = categories.map(
    (c, i) => `  ('${c.id}', '${venueId}', ${text(c.name)}, ${text(c.description)}, ${i + 1})`,
  )
  const productRows = categories.flatMap((c) =>
    c.products.map(
      (p, i) =>
        `  ('${venueId}', '${c.id}', ${text(p.name)}, ${text(p.description)}, ${p.priceCents}, ${text(p.name)}, ${i + 1})`,
    ),
  )
  const owner = correo
    ? `
do $$
begin
  insert into public.venue_memberships (venue_id, user_id, role)
  select '${venueId}', id, 'owner' from auth.users where lower(email) = lower(${text(correo)});
  if not found then
    raise exception 'No existe un usuario con ese correo. Créalo primero en Authentication > Users.';
  end if;
end $$;
`
    : ''

  return `-- Plantilla: ${base.id}. Nace como borrador: la carta y los precios son de muestra.
begin;

insert into public.venues (id, slug, name, description, open_hours, theme, is_published)
values ('${venueId}', ${text(slug)}, ${text(nombre.trim())}, ${text(base.description)},
  ${json(base.openHours)},
  ${json(base.theme)}, false);

insert into public.categories (id, venue_id, name, description, sort_order)
values
${categoryRows.join(',\n')};

insert into public.products (venue_id, category_id, name, description, price_cents, image_alt, sort_order)
values
${productRows.join(',\n')};
${owner}
commit;
`
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { values } = parseArgs({
      options: {
        plantilla: { type: 'string' },
        nombre: { type: 'string' },
        slug: { type: 'string' },
        correo: { type: 'string' },
      },
    })
    if (!values.plantilla || !values.nombre) {
      throw new Error(
        `Uso: npm run nuevo-negocio -- --plantilla=heladeria --nombre="Mi Heladería" [--slug=mi-heladeria] [--correo=dueno@ejemplo.com]\nPlantillas: ${PLANTILLAS.map((p) => p.id).join(', ')}`,
      )
    }
    const slug = values.slug ?? toSlug(values.nombre)
    const sql = buildSql({ ...values, slug })
    const file = `nuevos-negocios/${slug}.sql`
    if (existsSync(file)) throw new Error(`Ya existe ${file}. Bórralo o usa otro --slug.`)
    mkdirSync('nuevos-negocios', { recursive: true })
    writeFileSync(file, sql)
    console.log(`Listo: ${file}\nPégalo en el SQL Editor de Supabase. Luego edítalo en /admin/${slug}`)
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
