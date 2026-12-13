'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

export function SiteMotion() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let activeStack = false
    const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-stack-card]'))
    const parallaxItems = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'))
    let rafId = 0

    const updateScrollEffects = () => {
      rafId = 0
      if (activeStack && cards.length) {
        cards.forEach((card, index) => {
          const rect = card.getBoundingClientRect()
          const viewportProgress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height)
          const progress = Math.max(0, Math.min(1, viewportProgress))
          card.style.setProperty('--stack-progress', progress.toFixed(3))
          card.style.setProperty('--stack-index', String(index))
        })
      }

      if (parallaxItems.length) {
        const viewportH = window.innerHeight || 800
        parallaxItems.forEach((item) => {
          const speed = parseFloat(item.dataset.parallax || '0.06')
          const rect = item.getBoundingClientRect()
          if (rect.bottom < -120 || rect.top > viewportH + 120) return
          const centerOffset = rect.top + rect.height / 2 - viewportH / 2
          const translateY = Math.max(-24, Math.min(24, centerOffset * speed))
          item.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0)`
        })
      }
    }

    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(updateScrollEffects)
    }

    let observer: IntersectionObserver | null = null
    if (cards.length) {
      observer = new IntersectionObserver(
        (entries) => {
          activeStack = entries.some((entry) => entry.isIntersecting)
          updateScrollEffects()
        },
        { threshold: [0, 0.1, 0.5, 1] },
      )
      const list = cards[0].closest('[data-stack-list]')
      if (list) observer.observe(list)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    updateScrollEffects()

    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    const magneticItems = Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic]'))
    const tiltItems = Array.from(document.querySelectorAll<HTMLElement>('[data-tilt]'))
    const cleanups: (() => void)[] = []

    if (isFinePointer) {
      magneticItems.forEach((item) => {
        const move = (event: PointerEvent) => {
          if (event.pointerType === 'touch') return
          const rect = item.getBoundingClientRect()
          const x = event.clientX - (rect.left + rect.width / 2)
          const y = event.clientY - (rect.top + rect.height / 2)
          item.style.transform = `translate3d(${(x * 0.12).toFixed(2)}px, ${(y * 0.16).toFixed(2)}px, 0) scale(1.018)`
        }
        const reset = () => {
          item.style.transform = 'translate3d(0, 0, 0) scale(1)'
        }

        item.addEventListener('pointermove', move)
        item.addEventListener('pointerleave', reset)
        cleanups.push(() => {
          item.removeEventListener('pointermove', move)
          item.removeEventListener('pointerleave', reset)
          item.style.transform = ''
        })
      })

      tiltItems.forEach((item) => {
        const move = (event: PointerEvent) => {
          const rect = item.getBoundingClientRect()
          const x = (event.clientX - rect.left) / rect.width - 0.5
          const y = (event.clientY - rect.top) / rect.height - 0.5
          item.style.transform = `perspective(1000px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateZ(8px)`
        }
        const reset = () => { item.style.transform = '' }
        item.addEventListener('pointermove', move)
        item.addEventListener('pointerleave', reset)
        cleanups.push(() => {
          item.removeEventListener('pointermove', move)
          item.removeEventListener('pointerleave', reset)
          item.style.transform = ''
        })
      })
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      observer?.disconnect()
      window.removeEventListener('scroll', onScroll)
      cleanups.forEach((cleanup) => cleanup())
    }
  }, [pathname])

  return null
}
