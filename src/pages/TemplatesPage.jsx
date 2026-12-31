import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import BusinessArt from '../components/landing/BusinessArt'
import { PLANTILLAS, getPlantilla } from '../data/plantillas'
import { LAYOUTS } from '../lib/format'
import { normalizeVenueRecord } from '../services/venueRepository'
import StorefrontPage from './StorefrontPage'

function toSampleVenue(plantilla) {
  const categories = plantilla.categories.map((category, index) => ({
    id: `cat-${index}`,
    name: category.name,
    description: category.description,
    isActive: true,
    sortOrder: index,
  }))
  const products = plantilla.categories.flatMap((category, index) =>
    category.products.map((product, position) => ({
      ...product,
      id: `prod-${index}-${position}`,
      categoryId: `cat-${index}`,
      isAvailable: true,
      sortOrder: position,
    })),
  )
  return normalizeVenueRecord(
    {
      id: plantilla.id,
      slug: plantilla.id,
      name: plantilla.exampleName,
      description: plantilla.description,
      openHours: plantilla.openHours,
      theme: plantilla.theme,
      isPublished: true,
    },
    categories,
    products,
  )
}

export default function TemplatesPage() {
  const { id } = useParams()
  const plantilla = id ? getPlantilla(id) : null

  useEffect(() => {
    if (!plantilla) document.title = 'Plantillas | Brewly'
  }, [plantilla])

  if (plantilla) {
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-x-4 bg-cafe-900 px-5 py-2 text-sm text-white sm:px-8">
          <span>Plantilla de {plantilla.name.toLowerCase()}, con datos de muestra</span>
          <Link to="/plantillas" className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-4">
            Ver todas
          </Link>
        </div>
        <StorefrontPage venue={toSampleVenue(plantilla)} shareable={false} />
      </>
    )
  }

  return (
    <div className="min-h-screen bg-[#fbf8f4] text-cafe-900">
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
        <Link to="/" className="inline-flex min-h-[44px] items-center text-sm font-medium underline underline-offset-4">
          Volver a Brewly
        </Link>
        <h1 className="mt-6 max-w-3xl font-display text-5xl leading-none tracking-tight sm:text-6xl">
          Elige un punto de partida
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-cafe-900/75">
          Cada plantilla trae diseño, colores, horario y una carta de muestra. Después se cambia todo a gusto del negocio.
        </p>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PLANTILLAS.map((item) => (
            <li key={item.id}>
              <Link
                to={`/plantillas/${item.id}`}
                className="flex h-full items-center gap-5 rounded-3xl p-6 transition hover:brightness-95"
                style={{ backgroundColor: item.theme.background }}
              >
                <BusinessArt type={item.id} primary={item.theme.primary} accent={item.theme.accent} className="h-24 w-24 shrink-0" />
                <span>
                  <span className="block font-display text-3xl" style={{ color: item.theme.primary }}>{item.name}</span>
                  <span className="mt-1 block text-sm text-cafe-900/75">
                    Diseño {LAYOUTS.find((layout) => layout.id === item.theme.layout).name.toLowerCase()} con {item.categories.length} categorías
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
