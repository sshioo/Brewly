import { Suspense, lazy, useEffect, useLayoutEffect } from 'react'
import { Link, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import AvisoPage from './components/AvisoPage'
import LogoLoader from './components/LogoLoader'
import StorefrontRoute from './pages/StorefrontRoute'

// La tienda va en la descarga inicial: quien escanea un QR no necesita el código del panel.
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'))
const AdminPreviewPage = lazy(() => import('./pages/AdminPreviewPage'))
const AdminVenuePage = lazy(() => import('./pages/AdminVenuePage'))
const LandingPage = lazy(() => import('./pages/LandingPage'))
const PrivacyPage = lazy(() => import('./pages/LegalPages').then((module) => ({ default: module.PrivacyPage })))
const TermsPage = lazy(() => import('./pages/LegalPages').then((module) => ({ default: module.TermsPage })))
const ReviewPage = lazy(() => import('./pages/ReviewPage'))
const TemplatesPage = lazy(() => import('./pages/TemplatesPage'))

function NotFoundPage() {
  useEffect(() => {
    document.title = 'Página no encontrada | Brewly'
  }, [])

  return (
    <AvisoPage
      title={<>Esta página no está <em>en la carta</em></>}
      detail="Puede que el enlace tenga un error o que la página ya no exista."
    >
      <Link to="/" className="cta-primary">Ir al inicio</Link>
      <Link to="/plantillas" className="cta-outline">Ver plantillas</Link>
    </AvisoPage>
  )
}

export default function App() {
  const { pathname, hash } = useLocation()
  const isBack = useNavigationType() === 'POP'

  // Una página nueva empieza arriba; al volver atrás se respeta dónde estaba.
  useLayoutEffect(() => {
    if (!isBack && !hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash, isBack])

  return (
    <AuthProvider>
      {/* La clave cambia con la ruta: así cada página entra con su animación. */}
      <div key={pathname} className="entra min-h-screen bg-[#fbf8f4]">
      <Suspense fallback={<LogoLoader />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/c/:slug" element={<StorefrontRoute />} />
        <Route path="/plantillas" element={<TemplatesPage />} />
        <Route path="/plantillas/:id" element={<TemplatesPage />} />
        <Route path="/privacidad" element={<PrivacyPage />} />
        <Route path="/terminos" element={<TermsPage />} />
        <Route path="/revision" element={<ReviewPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/:slug" element={<AdminVenuePage />} />
        <Route path="/admin/:slug/preview" element={<AdminPreviewPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      </Suspense>
      </div>
    </AuthProvider>
  )
}
