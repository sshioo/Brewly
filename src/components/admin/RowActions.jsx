const ARROWS = [
  { label: 'Subir', icon: '↑', direction: -1 },
  { label: 'Bajar', icon: '↓', direction: 1 },
]

export default function RowActions({ name, busy, canMove, onMove, onEdit, onDelete }) {
  return (
    <div className="ml-auto flex items-center">
      {ARROWS.map(({ label, icon, direction }) => (
        <button
          key={label}
          type="button"
          aria-label={`${label} ${name}`}
          disabled={busy || !canMove(direction)}
          onClick={() => onMove(direction)}
          className="h-11 w-9 rounded-full hover:bg-cafe-50 disabled:opacity-30"
        >
          {icon}
        </button>
      ))}
      <button
        type="button"
        aria-label={`Editar ${name}`}
        disabled={busy}
        onClick={onEdit}
        className="min-h-[44px] rounded-full px-3 text-sm font-semibold text-cafe-700 hover:bg-cafe-50"
      >
        Editar
      </button>
      <button
        type="button"
        aria-label={`Eliminar ${name}`}
        disabled={busy}
        onClick={onDelete}
        className="grid h-11 w-9 place-items-center rounded-full text-red-700 hover:bg-red-50"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
        </svg>
      </button>
    </div>
  )
}
