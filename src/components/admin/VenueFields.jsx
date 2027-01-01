import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PLANTILLAS, PLANTILLA_OTRO } from '../../data/plantillas'
import { isValidRuc } from '../../lib/ruc'
import BusinessArt from '../landing/BusinessArt'

const INPUT_CLASS =
  'mt-1 w-full rounded-xl border border-cafe-900/20 px-3.5 py-2.5 text-base text-cafe-900 focus:border-cafe-700 focus:outline-none focus:ring-2 focus:ring-cafe-700/20'

function checkRuc(event) {
  const { value } = event.target
  event.target.setCustomValidity(!value || isValidRuc(value) ? '' : 'Ese RUC no es válido. Revisa los 11 números.')
}

export default function VenueFields() {
  // Quien viene de una plantilla o de la portada llega con su rubro marcado.
  const [params] = useSearchParams()
  const [type, setType] = useState(params.get('rubro') ?? '')

  return (
    <div className="space-y-5 text-cafe-900">
      <fieldset>
        <legend className="text-sm font-medium">¿Qué tipo de negocio es?</legend>
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[...PLANTILLAS, PLANTILLA_OTRO].map((item) => (
            <label
              key={item.id}
              className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-transparent p-4 text-center text-sm font-medium has-[:checked]:border-cafe-900 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
              style={{ backgroundColor: item.theme.background }}
            >
              <input type="radio" name="plantilla" value={item.id} required checked={type === item.id} onChange={() => setType(item.id)} className="sr-only" />
              <BusinessArt type={item.id} primary={item.theme.primary} accent={item.theme.accent} className="h-16 w-16" />
              {item.name}
            </label>
          ))}
        </div>
      </fieldset>
      {type === 'otro' && (
        <label className="block text-sm font-medium">
          ¿Cuál es tu tipo de negocio?
          <input name="rubro" required maxLength={60} pattern=".*\S.*" title="Escribe el tipo de negocio" placeholder="Pastelería, sanguchería, food truck..." className={INPUT_CLASS} />
        </label>
      )}
      <label className="block text-sm font-medium">
        Nombre del negocio
        <input name="name" required maxLength={80} autoComplete="organization" className={INPUT_CLASS} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          Nombre y apellido del responsable
          <input name="owner" required maxLength={100} autoComplete="name" className={INPUT_CLASS} />
        </label>
        <label className="block text-sm font-medium">
          RUC del negocio
          <input name="ruc" required inputMode="numeric" maxLength={11} autoComplete="off" onInput={checkRuc} className={INPUT_CLASS} />
        </label>
      </div>
      <label className="block text-sm font-medium">
        Ubicación
        <input name="address" required maxLength={180} autoComplete="street-address" placeholder="Av. Grau 123, Piura" className={INPUT_CLASS} />
      </label>
      <label className="block text-sm font-medium">
        Referencias <span className="font-normal text-cafe-900/65">(opcional)</span>
        <input name="reference" maxLength={100} placeholder="Frente al parque, portón verde" className={INPUT_CLASS} />
      </label>
      <label className="block text-sm font-medium">
        WhatsApp con código de país
        <input name="phone" type="tel" required maxLength={30} pattern="\+[0-9 ]{8,}" title="Empieza con + y el código de país, por ejemplo +51" autoComplete="tel" placeholder="+51 900 000 000" className={INPUT_CLASS} />
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-cafe-700" />
        Declaro que represento a este negocio y que los datos son verdaderos.
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" required className="mt-0.5 h-5 w-5 shrink-0 accent-cafe-700" />
        <span>
          Leí y acepto los{' '}
          <Link to="/terminos" target="_blank" className="font-medium text-cafe-700 underline underline-offset-4">Términos</Link>
          {' '}y la{' '}
          <Link to="/privacidad" target="_blank" className="font-medium text-cafe-700 underline underline-offset-4">Política de Privacidad</Link>.
        </span>
      </label>
      <p className="rounded-xl bg-cafe-50 p-3.5 text-sm text-cafe-900/75">
        Revisamos cada negocio antes de publicarlo. Tu RUC y el nombre del responsable no se muestran en tu página.
      </p>
    </div>
  )
}
