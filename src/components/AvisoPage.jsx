import BrandLogo from './BrandLogo'

export default function AvisoPage({ title, detail, children }) {
  return (
    <main className="flex min-h-screen flex-col items-center overflow-hidden bg-[#fbeadf] px-5 pt-8 text-center text-cafe-900">
      <BrandLogo />
      <div className="my-auto max-w-xl py-6">
        <h1 className="text-balance font-display text-5xl leading-none tracking-tight sm:text-7xl">{title}</h1>
        <p className="mx-auto mt-5 max-w-md text-balance text-lg leading-relaxed text-cafe-900/75">{detail}</p>
        {children && <div className="mt-7 flex flex-wrap justify-center gap-3">{children}</div>}
      </div>
      <div className="relative mt-12 h-60 w-60 shrink-0 rounded-t-full bg-white">
        <img src="/inicio/3d-otro.webp" alt="" width="560" height="560" className="flota absolute -left-[20%] top-0 h-auto w-[140%] max-w-none" />
      </div>
    </main>
  )
}
