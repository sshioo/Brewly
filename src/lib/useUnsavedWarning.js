import { useEffect } from 'react'

// shortcut: no cubre el botón Atrás dentro de Brewly; para eso hace falta el router de datos (useBlocker).
export function useUnsavedWarning(dirty) {
  useEffect(() => {
    if (!dirty) return undefined

    function handleUnload(event) {
      event.preventDefault()
    }
    function handleClick(event) {
      const target = event.target.closest?.('a[href], [data-leaves]')
      if (!target || target.target === '_blank' || target.hasAttribute('download') || event.ctrlKey || event.metaKey) return
      if (window.confirm('Tienes cambios sin guardar. ¿Salir y perderlos?')) return
      event.preventDefault()
      event.stopPropagation()
    }

    window.addEventListener('beforeunload', handleUnload)
    document.addEventListener('click', handleClick, true)
    return () => {
      window.removeEventListener('beforeunload', handleUnload)
      document.removeEventListener('click', handleClick, true)
    }
  }, [dirty])
}
