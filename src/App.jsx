import { Link, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import AdminDashboardPage from './pages/AdminDashboardPage'
import AdminPreviewPage from './pages/AdminPreviewPage'
import AdminVenuePage from './pages/AdminVenuePage'
import LandingPage from './pages/LandingPage'
import { PrivacyPage, TermsPage } from './pages/LegalPages'
import ReviewPage from './pages/ReviewPage'
import StorefrontRoute from './pages/StorefrontRoute'
import TemplatesPage from './pages/TemplatesPage'

function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#fbf8f4] px-6 text-center">
      <div className="max-w-md">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cafe-700">Brewly</p>
        <h1 className="mt-4 text-3xl font-semibold text-cafe-900">Página no encontrada</h1>
        <p className="mt-3 text-cafe-900/70">
          Revisa la dirección o vuelve al inicio.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-full bg-cafe-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cafe-900"
        >
          Ir a inicio
        </Link>
      </div>
    </main>
  )
}

export default function App() {
  return (
    <AuthProvider>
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
    </AuthProvider>
  )
}
