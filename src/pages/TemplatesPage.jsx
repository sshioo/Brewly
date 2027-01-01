import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import RubroCard from '../components/store/RubroCard'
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
        <div className="bg-cafe-900 px-5 py-3 text-sm text-[#fbf8f4] sm:px-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <Link to="/plantillas" className="inline-flex min-h-[44px] items-center gap-2 font-medium underline-offset-4 hover:underline">
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M17 10H4M9.5 4.5 4 10l5.5 5.5" />
              </svg>
              Ver todas
            </Link>
            <p className="order-last w-full text-center text-[#fbf8f4]/85 sm:order-none sm:w-auto">
              Plantilla de {plantilla.name.toLowerCase()}, con datos de muestra
            </p>
            <Link to={`/admin?modo=registro&rubro=${plantilla.id}`} className="cta-inverse !px-5 !py-2">Crear mi página</Link>
          </div>
        </div>
        <StorefrontPage key={plantilla.id} venue={toSampleVenue(plantilla)} shareable={false} />
      </>
    )
  }

  return (
    <div className="min-h-screen bg-[#fbf8f4] text-cafe-900">
      <header className="sticky top-0 z-40 bg-[#fbeadf]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8 sm:py-4">
          <Link to="/" aria-label="Volver al inicio de Brewly" className="inline-flex min-h-[44px] shrink-0 items-center">
            <BrandLogo className="object-cover object-left max-[389px]:w-9" />
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <Link to="/admin" className="hidden min-h-[44px] items-center rounded-full px-4 text-[15px] font-medium transition hover:bg-cafe-900/5 sm:inline-flex">
              Entrar
            </Link>
            <Link to="/admin?modo=registro" className="cta-primary !px-4 sm:!px-6">Crear mi página</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
        <h1 className="max-w-3xl font-display text-5xl leading-none tracking-tight sm:text-6xl">
          Elige un punto de partida
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-cafe-900/75">
          Cada plantilla trae diseño, colores, horario y una carta de muestra. Después se cambia todo a gusto del negocio.
        </p>
        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {PLANTILLAS.map((item) => (
            <li key={item.id} className="max-sm:last:col-span-2">
              <RubroCard
                id={item.id}
                name={item.name}
                detail={`Diseño ${LAYOUTS.find((layout) => layout.id === item.theme.layout).name.toLowerCase()} con ${item.categories.length} categorías`}
                theme={item.theme}
                to={`/plantillas/${item.id}`}
              />
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}
