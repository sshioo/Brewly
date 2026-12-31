// El dibujo y los estilos están en index.html porque la animación se ve antes de que cargue React;
// se copia aquí, antes de que React reemplace ese contenido.
const logo = { __html: document.querySelector('#root .carga-logo')?.outerHTML ?? '' }

export default function LogoLoader({ label = 'Cargando...', inline = false }) {
  // Sigue el mismo reloj en cada pantalla: al pasar de una espera a otra, el logo no vuelve a empezar.
  const delay = `-${Math.round(performance.now() % 3000)}ms`
  return (
    <div role="status" className="carga" style={{ '--carga-delay': delay, ...(inline && { minHeight: '55vh' }) }}>
      <div dangerouslySetInnerHTML={logo} />
      <p>{label}</p>
      <p className="carga-lenta">Está tardando más de lo normal. Revisa tu conexión.</p>
    </div>
  )
}
