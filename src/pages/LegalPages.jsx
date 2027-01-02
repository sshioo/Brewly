import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { contactEmail, legalName } from '../lib/contact'

const UPDATED = '1 de enero de 2027'

const PRIVACY = [
  ['Quién es el responsable', [
    `${legalName || 'El titular de Brewly'} es responsable de los datos que nos das al registrar tu negocio, según la Ley N.º 29733, Ley de Protección de Datos Personales del Perú, y su reglamento.`,
  ]],
  ['Qué datos pedimos', [
    'De tu cuenta: correo y contraseña. La contraseña se guarda cifrada y nadie del equipo puede leerla.',
    'De tu negocio: nombre, rubro, ubicación, referencias, WhatsApp, RUC y nombre del responsable.',
    'Lo que tú agregas después: carta, precios, fotos, horarios y redes.',
    'Estos datos son necesarios para crear tu página, salvo los marcados como opcionales. Sin ellos no podemos registrar tu negocio.',
  ]],
  ['Si visitas una tienda o haces un pedido', [
    'No necesitas una cuenta. El nombre y la nota que escribes en tu pedido no se guardan en Brewly: solo sirven para armar el mensaje, que tú decides enviar por WhatsApp.',
    'Al enviarlo, el negocio recibe tu número y lo que escribiste, y es responsable de cómo usa esos datos. WhatsApp aplica su propia política de privacidad.',
  ]],
  ['Para qué los usamos', [
    'Para crear y mostrar tu página, darte acceso a tu panel, comprobar que el negocio es real y comunicarnos contigo sobre tu cuenta.',
    'No vendemos tus datos ni los usamos para enviarte publicidad de terceros.',
  ]],
  ['Qué se ve en público', [
    'Cuando publicas tu página, cualquiera puede ver el nombre del negocio, su descripción, ubicación, teléfono, horarios, redes, carta y fotos.',
    'Tu RUC, el nombre del responsable y tu correo de acceso no se muestran. Solo los ve el equipo que verifica los negocios.',
  ]],
  ['Con quién los compartimos', [
    'Usamos Supabase para guardar los datos, las fotos y las cuentas, y Google Fonts para las tipografías, que recibe la dirección IP de quien visita la página. Sus servidores pueden estar fuera del Perú.',
    'El proveedor que aloja la página y Supabase también reciben la dirección IP de quien la visita, porque sin ella no pueden mostrarla.',
    'Al registrarte o entrar, Cloudflare Turnstile comprueba que eres una persona. Para eso recibe tu dirección IP y datos técnicos de tu navegador.',
    'También los entregaremos si una autoridad competente lo exige conforme a la ley.',
  ]],
  ['Cuánto tiempo los guardamos', [
    'Mientras tengas tu cuenta. Si pides eliminarla, borraremos tus datos, salvo los que la ley nos obligue a conservar.',
  ]],
  ['Almacenamiento en tu navegador', [
    'Guardamos tu sesión en tu navegador para que no tengas que ingresar cada vez. También guardamos la última carta que viste en cada tienda, para mostrártela si falla la conexión, y tu pedido mientras lo armas. No usamos cookies de publicidad ni de seguimiento.',
  ]],
  ['Tus derechos', [
    'Puedes pedir acceso a tus datos, corregirlos, eliminarlos u oponerte a su uso escribiéndonos. Responderemos en los plazos que fija la ley.',
    'Si no quedas conforme, puedes reclamar ante la Autoridad Nacional de Protección de Datos Personales.',
  ]],
]

const TERMS = [
  ['Qué es Brewly', [
    'Brewly te permite crear una página con la carta, los horarios y el contacto de tu negocio de comida o bebida. No vendemos tus productos ni intervenimos en los pedidos o pagos entre tú y tus clientes.',
  ]],
  ['Tu cuenta', [
    'Debes ser mayor de edad y representar al negocio que registras. Los datos que nos das deben ser verdaderos y estar al día.',
    'Cuida tu contraseña: lo que se haga desde tu cuenta es tu responsabilidad.',
  ]],
  ['Verificación', [
    'Revisamos cada negocio antes de que pueda publicarse. Podemos pedirte más información o rechazar el registro, y te diremos el motivo.',
    'Que un negocio esté en Brewly no significa que garanticemos la calidad de sus productos o su atención.',
  ]],
  ['Tu contenido', [
    'Los textos, fotos y marcas que subes siguen siendo tuyos. Nos permites guardarlos y mostrarlos solo para que tu página funcione.',
    'Debes tener derecho a usarlos. Eres responsable de que precios, ingredientes, alérgenos y promociones sean correctos.',
  ]],
  ['Pedidos, pagos y devoluciones', [
    'Cada negocio vende sus productos directamente y es responsable de confirmar el pedido, cobrar, entregar y dar comprobante.',
    'Brewly no recibe el dinero de los pedidos. Los cambios, devoluciones y reclamos por un producto se piden al negocio que lo vendió, que debe atenderlos según la ley.',
  ]],
  ['Qué no se permite', [
    'Hacerte pasar por otro negocio, publicar información engañosa, vender productos ilegales, copiar contenido ajeno o intentar dañar el servicio.',
    'Si ocurre, podemos ocultar la página o cerrar la cuenta.',
    'Si ves en una tienda una foto, marca o texto tuyo usado sin permiso, o información falsa, escríbenos y lo revisaremos.',
  ]],
  ['Disponibilidad', [
    'Trabajamos para que el servicio funcione siempre, pero puede haber interrupciones por mantenimiento o fallas de proveedores.',
  ]],
  ['Cierre y cambios', [
    'Puedes ocultar tu página cuando quieras y pedirnos que eliminemos tu cuenta.',
    'Si cambiamos estos términos de forma importante, te avisaremos antes de que se apliquen.',
  ]],
  ['Ley aplicable', [
    'Estos términos se rigen por las leyes del Perú. Nada de lo escrito aquí limita los derechos que la ley te reconoce.',
  ]],
]

function LegalPage({ title, sections, other }) {
  useEffect(() => {
    document.title = `${title} | Brewly`
  }, [title])

  return (
    <div className="landing min-h-screen bg-[#fbf8f4] text-cafe-900">
      <header className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link to="/" className="inline-flex min-h-[44px] items-center">
          <BrandLogo />
        </Link>
        <Link to={other.to} className="inline-flex min-h-[44px] items-center text-sm font-medium underline underline-offset-4">{other.label}</Link>
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-20 pt-8 sm:px-8">
        <h1 className="font-display text-5xl tracking-tight">{title}</h1>
        <p className="mt-3 text-sm text-cafe-900/70">Última actualización: {UPDATED}</p>
        {!(legalName && contactEmail) && (
          <p className="mt-6 rounded-2xl bg-amber-100 p-4 text-sm text-amber-950">
            <strong>Brewly está en etapa de prueba.</strong> Antes del lanzamiento completaremos aquí los datos del responsable.
          </p>
        )}
        {sections.map(([heading, paragraphs]) => (
          <section key={heading} className="mt-10">
            <h2 className="text-xl font-semibold">{heading}</h2>
            {paragraphs.map((text) => <p key={text} className="mt-3 leading-relaxed text-cafe-900/80">{text}</p>)}
          </section>
        ))}
        {contactEmail && (
          <section className="mt-10">
            <h2 className="text-xl font-semibold">Contacto</h2>
            <p className="mt-3 text-cafe-900/80">
              Escríbenos a <a href={`mailto:${contactEmail}`} className="font-medium underline underline-offset-4">{contactEmail}</a>.
            </p>
          </section>
        )}
      </main>
    </div>
  )
}

export function PrivacyPage() {
  return <LegalPage title="Política de Privacidad" sections={PRIVACY} other={{ to: '/terminos', label: 'Términos' }} />
}

export function TermsPage() {
  return <LegalPage title="Términos y Condiciones" sections={TERMS} other={{ to: '/privacidad', label: 'Privacidad' }} />
}
