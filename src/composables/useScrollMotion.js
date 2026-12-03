import { ref, onMounted, onUnmounted } from 'vue'

/**
 * Checks whether the current environment prefers reduced motion or is SSR/prerender.
 * Guarantees visible content during headless prerender and respects accessibility preferences.
 */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Observes a target DOM element and exposes `isVisible` once it enters the viewport.
 * Keeps SSR/prerender DOM visible (defaults visible until client mount settles) so content
 * is never stuck at zero opacity in crawlers.
 *
 * @param {Object} options
 * @param {number} [options.threshold=0.14]
 * @param {string} [options.rootMargin='0px 0px -48px 0px']
 * @param {boolean} [options.once=true]
 */
export function useScrollReveal(options = {}) {
  const { threshold = 0.14, rootMargin = '0px 0px -48px 0px', once = true } = options
  const elementRef = ref(null)
  const isVisible = ref(true)
  const hasMountedClient = ref(false)
  let observer = null

  onMounted(() => {
    hasMountedClient.value = true
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      isVisible.value = true
      return
    }

    const el = elementRef.value
    if (!el) return

    // Only stage entrance transition if element starts below initial fold
    const rect = el.getBoundingClientRect()
    if (rect.top > window.innerHeight * 0.92) {
      isVisible.value = false
    }

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            isVisible.value = true
            if (once && observer) {
              observer.unobserve(entry.target)
            }
          } else if (!once) {
            isVisible.value = false
          }
        })
      },
      { threshold, rootMargin },
    )

    observer.observe(el)
  })

  onUnmounted(() => {
    if (observer) {
      observer.disconnect()
      observer = null
    }
  })

  return {
    elementRef,
    isVisible,
    hasMountedClient,
  }
}

/**
 * Smooth requestAnimationFrame numeric counter that triggers when observed element becomes visible.
 * Displays target immediately during SSR or reduced-motion mode.
 *
 * @param {number} target
 * @param {Object} [options]
 * @param {number} [options.start=0]
 * @param {number} [options.duration=1100]
 */
export function useCountUp(target, options = {}) {
  const { start = 0, duration = 1100 } = options
  const displayValue = ref(target)
  const triggerRef = ref(null)
  const hasAnimated = ref(false)
  let observer = null
  let rafId = null

  const runAnimation = () => {
    if (hasAnimated.value || prefersReducedMotion()) {
      displayValue.value = target
      return
    }
    hasAnimated.value = true
    const startTime = performance.now()
    const delta = target - start

    const step = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out cubic for decelerating settle
      const eased = 1 - Math.pow(1 - progress, 3)
      displayValue.value = Math.round(start + delta * eased)
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step)
      } else {
        displayValue.value = target
      }
    }

    rafId = window.requestAnimationFrame(step)
  }

  onMounted(() => {
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      displayValue.value = target
      return
    }

    const el = triggerRef.value
    if (!el) {
      runAnimation()
      return
    }

    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.95) {
      runAnimation()
      return
    }

    displayValue.value = start
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runAnimation()
          observer?.disconnect()
          observer = null
        }
      },
      { threshold: 0.25 },
    )
    observer.observe(el)
  })

  onUnmounted(() => {
    if (observer) observer.disconnect()
    if (rafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafId)
    }
  })

  return {
    displayValue,
    triggerRef,
    replay: () => {
      hasAnimated.value = false
      runAnimation()
    },
  }
}

/**
 * Passive scroll offset tracker normalized around viewport progress.
 * Returns raw scrollY so sections can apply subtle GPU transforms without layout shift.
 */
export function useScrollProgress() {
  const scrollY = ref(0)

  const onScroll = () => {
    scrollY.value = window.scrollY || 0
  }

  onMounted(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) return
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
  })

  onUnmounted(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', onScroll)
    }
  })

  return { scrollY }
}
