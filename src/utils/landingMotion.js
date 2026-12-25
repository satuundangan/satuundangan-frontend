import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let pluginRegistered = false

export function ensureScrollTrigger() {
  if (
    !pluginRegistered &&
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
  ) {
    gsap.registerPlugin(ScrollTrigger)
    ScrollTrigger.config({ ignoreMobileResize: true })
    pluginRegistered = true
  }
  return pluginRegistered ? ScrollTrigger : null
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Creates a GSAP matchMedia scope anchored to a component root element.
 * Automatically disables motion when `prefers-reduced-motion: reduce` is active
 * and cleans up all tweens, ScrollTriggers, and listeners on revert.
 */
export function createLandingMotion(rootEl, setup) {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function' ||
    !rootEl ||
    typeof setup !== 'function'
  ) {
    return () => {}
  }

  ensureScrollTrigger()
  const mm = gsap.matchMedia()
  const cleanups = []

  mm.add(
    {
      reduce: '(prefers-reduced-motion: reduce)',
      desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      compact: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
      motionOk: '(prefers-reduced-motion: no-preference)',
    },
    (context) => {
      const { reduce, desktop, compact, motionOk } = context.conditions
      if (reduce || !motionOk) {
        return
      }

      const teardown = setup({
        gsap,
        ScrollTrigger,
        root: rootEl,
        isDesktop: desktop,
        isCompact: compact,
        addCleanup: (fn) => {
          if (typeof fn === 'function') cleanups.push(fn)
        },
      })

      if (typeof teardown === 'function') {
        cleanups.push(teardown)
      }

      return () => {
        while (cleanups.length) {
          const fn = cleanups.pop()
          try {
            fn()
          } catch {
            // ignore teardown errors on unmounted nodes
          }
        }
      }
    },
    rootEl,
  )

  return () => {
    mm.revert()
    while (cleanups.length) {
      const fn = cleanups.pop()
      try {
        fn()
      } catch {
        // ignore
      }
    }
  }
}

/**
 * Reveals one or more targets smoothly on scroll entry without writing `opacity: 0`
 * into prerendered static HTML before the user reaches the section.
 */
export function revealOnScroll(targets, options = {}) {
  if (prefersReducedMotion()) return null
  const nodes = gsap.utils.toArray(targets).filter(Boolean)
  if (!nodes.length) return null

  const {
    trigger = nodes[0],
    start = 'top 95%',
    y = 32,
    x = 0,
    scale = 1,
    rotate = 0,
    duration = 0.78,
    stagger = 0.08,
    delay = 0,
    ease = 'power3.out',
    onEnterExtra,
  } = options

  const st = ensureScrollTrigger()
  if (!st) return null

  return st.create({
    trigger,
    start,
    once: true,
    onEnter: () => {
      gsap.fromTo(
        nodes,
        { opacity: 0, x, y, scale, rotate },
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          rotate: 0,
          duration,
          stagger,
          delay,
          ease,
          overwrite: 'auto',
          clearProps: 'opacity,transform',
        },
      )
      if (typeof onEnterExtra === 'function') {
        onEnterExtra()
      }
    },
  })
}

/**
 * Batch scroll-reveal for card grids (catalog, template cards) using ScrollTrigger.batch.
 * Keeps initial SSR/prerender HTML visible and clears inline props after animation completes.
 */
export function batchRevealCards(targets, options = {}) {
  if (prefersReducedMotion()) return []
  const nodes = gsap.utils.toArray(targets).filter(Boolean)
  if (!nodes.length) return []

  const {
    start = 'top 96%',
    y = 34,
    scale = 0.965,
    duration = 0.68,
    stagger = 0.065,
    ease = 'power3.out',
  } = options

  const st = ensureScrollTrigger()
  if (!st) return []

  return st.batch(nodes, {
    start,
    once: true,
    onEnter: (batch) => {
      gsap.fromTo(
        batch,
        { opacity: 0, y, scale },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration,
          stagger,
          ease,
          overwrite: 'auto',
          clearProps: 'opacity,transform',
        },
      )
    },
  })
}

/**
 * Quick crisp re-stagger when filter/search state updates an already-visible card grid.
 */
export function animateFilteredItems(targets, options = {}) {
  if (prefersReducedMotion()) return null
  const nodes = gsap.utils.toArray(targets).filter(Boolean)
  if (!nodes.length) return null

  const { y = 16, scale = 0.98, duration = 0.38, stagger = 0.04, ease = 'power2.out' } = options

  return gsap.fromTo(
    nodes,
    { opacity: 0, y, scale },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration,
      stagger,
      ease,
      overwrite: 'auto',
      clearProps: 'opacity,transform',
    },
  )
}

/**
 * Smooth desktop pointer-follow parallax/tilt using gsap.quickTo for 60fps reactivity.
 */
export function attachPointerParallax(containerEl, layers = []) {
  if (typeof window === 'undefined' || !containerEl || !layers.length) {
    return () => {}
  }

  const controllers = layers
    .map((layer) => {
      const el = layer?.el
      if (!el) return null
      const duration = layer.duration ?? 0.65
      const ease = layer.ease ?? 'power3.out'
      return {
        strengthX: layer.x ?? 0,
        strengthY: layer.y ?? 0,
        rotateX: layer.rotateX ?? 0,
        rotateY: layer.rotateY ?? 0,
        setX: gsap.quickTo(el, 'x', { duration, ease }),
        setY: gsap.quickTo(el, 'y', { duration, ease }),
        setRX: layer.rotateX ? gsap.quickTo(el, 'rotationX', { duration, ease }) : null,
        setRY: layer.rotateY ? gsap.quickTo(el, 'rotationY', { duration, ease }) : null,
      }
    })
    .filter(Boolean)

  if (!controllers.length) return () => {}

  const onMove = (event) => {
    const rect = containerEl.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2

    for (const ctrl of controllers) {
      if (ctrl.strengthX) ctrl.setX(nx * ctrl.strengthX)
      if (ctrl.strengthY) ctrl.setY(ny * ctrl.strengthY)
      if (ctrl.setRY) ctrl.setRY(nx * ctrl.rotateY)
      if (ctrl.setRX) ctrl.setRX(-ny * ctrl.rotateX)
    }
  }

  const onLeave = () => {
    for (const ctrl of controllers) {
      if (ctrl.strengthX) ctrl.setX(0)
      if (ctrl.strengthY) ctrl.setY(0)
      if (ctrl.setRY) ctrl.setRY(0)
      if (ctrl.setRX) ctrl.setRX(0)
    }
  }

  containerEl.addEventListener('pointermove', onMove, { passive: true })
  containerEl.addEventListener('pointerleave', onLeave, { passive: true })

  return () => {
    containerEl.removeEventListener('pointermove', onMove)
    containerEl.removeEventListener('pointerleave', onLeave)
  }
}

/**
 * Smooth GSAP accordion enter/leave hooks for Vue <Transition :css="false">.
 */
export function accordionEnter(el, done) {
  if (prefersReducedMotion()) {
    done()
    return
  }
  const targetHeight = el.scrollHeight
  gsap.fromTo(
    el,
    { height: 0, opacity: 0, overflow: 'hidden' },
    {
      height: targetHeight,
      opacity: 1,
      duration: 0.36,
      ease: 'power3.out',
      clearProps: 'height,overflow,opacity',
      onComplete: done,
    },
  )
}

export function accordionLeave(el, done) {
  if (prefersReducedMotion()) {
    done()
    return
  }
  gsap.fromTo(
    el,
    { height: el.scrollHeight, opacity: 1, overflow: 'hidden' },
    {
      height: 0,
      opacity: 0,
      duration: 0.26,
      ease: 'power2.inOut',
      clearProps: 'height,overflow,opacity',
      onComplete: done,
    },
  )
}

/**
 * Modal backdrop & dialog enter/leave transitions for Vue <Transition :css="false">.
 */
export function modalEnter(el, done) {
  if (prefersReducedMotion()) {
    done()
    return
  }
  const panel = el.querySelector('[data-motion-modal-panel]')
  const tl = gsap.timeline({ onComplete: done })
  tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: 'power2.out', clearProps: 'opacity' })
  if (panel) {
    tl.fromTo(
      panel,
      { opacity: 0, y: 24, scale: 0.96 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.34,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      },
      0.04,
    )
  }
}

export function modalLeave(el, done) {
  if (prefersReducedMotion()) {
    done()
    return
  }
  const panel = el.querySelector('[data-motion-modal-panel]')
  const tl = gsap.timeline({ onComplete: done })
  if (panel) {
    tl.to(panel, { opacity: 0, y: 14, scale: 0.97, duration: 0.2, ease: 'power2.in' }, 0)
  }
  tl.to(el, { opacity: 0, duration: 0.22, ease: 'power2.in' }, 0.04)
}

/**
 * Dramatic editorial curtain reveal (clip-path + subtle scale/lift) for showcase imagery.
 * Leaves initial prerendered DOM fully visible and clears inline styles on completion.
 */
export function curtainReveal(targets, options = {}) {
  if (prefersReducedMotion()) return null
  const nodes = gsap.utils.toArray(targets).filter(Boolean)
  if (!nodes.length) return null

  const {
    trigger = nodes[0],
    start = 'top 95%',
    duration = 0.85,
    stagger = 0.09,
    ease = 'power4.out',
  } = options

  const st = ensureScrollTrigger()
  if (!st) return null

  return st.create({
    trigger,
    start,
    once: true,
    onEnter: () => {
      gsap.fromTo(
        nodes,
        { clipPath: 'inset(14% 0% 0% 0% round 16px)', y: 26, scale: 0.97, opacity: 0.25 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 16px)',
          y: 0,
          scale: 1,
          opacity: 1,
          duration,
          stagger,
          ease,
          overwrite: 'auto',
          clearProps: 'clipPath,transform,opacity',
        },
      )
    },
  })
}

export { gsap, ScrollTrigger }
