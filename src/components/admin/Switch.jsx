export default function Switch({ checked, onChange, label, children, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className="flex min-h-[44px] w-32 items-center gap-2.5 text-sm font-medium"
    >
      <span aria-hidden="true" className={`flex h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors ${checked ? 'bg-emerald-700' : 'bg-cafe-900/45'}`}>
        <span className={`h-5 w-5 rounded-full bg-white transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </span>
      {children}
    </button>
  )
}
