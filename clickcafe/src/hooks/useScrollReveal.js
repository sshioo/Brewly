import { useEffect } from 'react'

export function useScrollReveal() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll('[data-reveal]'))
    if (!items.length) return undefined

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      items.forEach((element) => element.classList.add('is-visible'))
      return undefined
    }

    const pending = new Set(items)
    const reveal = (element) => {
      element.classList.add('is-visible')
      pending.delete(element)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target)
            observer.unobserve(entry.target)
          }
        })
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
    )

    items.forEach((element) => observer.observe(element))

    // Si el usuario salta directo al final, nada queda oculto al volver hacia arriba.
    let frame = 0
    const checkPassed = () => {
      frame = 0
      const limit = window.innerHeight * 0.95
      pending.forEach((element) => {
        if (element.getBoundingClientRect().top < limit) {
          reveal(element)
          observer.unobserve(element)
        }
      })
      if (!pending.size) window.removeEventListener('scroll', scheduleCheck)
    }
    const scheduleCheck = () => {
      if (!frame) frame = window.requestAnimationFrame(checkPassed)
    }

    window.addEventListener('scroll', scheduleCheck, { passive: true })
    checkPassed()

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', scheduleCheck)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])
}
