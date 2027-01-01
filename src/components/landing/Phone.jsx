// Captura real de Brewly en un marco de celular. Las imágenes miden 663 x 1360.
export default function Phone({ src, alt, className = '', ...img }) {
  return (
    <div className={`overflow-hidden rounded-[2.4rem] border-[9px] border-cafe-900 bg-cafe-900 shadow-[0_40px_80px_-36px_rgba(43,26,18,0.6)] ${className}`}>
      <img src={src} alt={alt} width="663" height="1360" className="block h-auto w-full rounded-[1.7rem]" {...img} />
    </div>
  )
}
