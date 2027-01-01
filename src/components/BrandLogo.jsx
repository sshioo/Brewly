export default function BrandLogo({ className = '' }) {
  return (
    <img
      src="/logo-brewly-horizontal.png"
      alt="Brewly"
      width="556"
      height="142"
      className={`h-9 w-auto sm:h-11 ${className}`}
    />
  )
}
