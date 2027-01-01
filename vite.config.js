import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// WhatsApp y las redes piden la dirección completa de la imagen; Vercel da el dominio al compilar.
const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL
const compartir = {
  name: 'compartir',
  enforce: 'post',
  transformIndexHtml: (html) => html.replaceAll('%SITIO%', dominio ? `https://${dominio}` : ''),
  // Las tiendas (/c/...) usan esta copia, sin la imagen ni los textos de Brewly al compartirse.
  generateBundle(_, bundle) {
    const source = bundle['index.html'].source.replace(/ *<meta (property="og:|name="twitter:).*\n/g, '')
    this.emitFile({ type: 'asset', fileName: 'tienda.html', source })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), compartir],
})
