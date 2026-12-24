import { gsap } from 'gsap'
import './invitationMotion.css'

// Each profile follows the visual character of the invitation.
const styles = {
  heritage: { y: 18, x: 0, scale: 0.98, duration: 0.95, ease: 'power2.out', stagger: 0.12 },
  luxury: { y: 12, x: 0, scale: 0.985, duration: 1.05, ease: 'power2.out', stagger: 0.14 },
  floral: { y: 20, x: 0, scale: 0.96, duration: 0.9, ease: 'sine.out', stagger: 0.12 },
  minimal: { y: 12, x: 0, scale: 1, duration: 0.65, ease: 'power1.out', stagger: 0.08 },
  editorial: { y: 10, x: -14, scale: 1, duration: 0.72, ease: 'power2.out', stagger: 0.09 },
  playful: { y: 18, x: 0, scale: 0.95, duration: 0.65, ease: 'back.out(1.15)', stagger: 0.09 },
  cinematic: { y: 16, x: 0, scale: 0.975, duration: 1, ease: 'power2.out', stagger: 0.13 },
  digital: { y: 8, x: 10, scale: 0.99, duration: 0.55, ease: 'power2.out', stagger: 0.07 },
}

export const templateMotionStyles = {
  'azure-shores': 'cinematic',
  'bali-payas-agung': 'heritage',
  'batak-ragi-hotang': 'heritage',
  'betawi-palang-pintu': 'heritage',
  'botanical-watercolor': 'floral',
  'bugis-saoraja': 'heritage',
  'celestial-sparkle': 'cinematic',
  'cyberpunk-neon': 'digital',
  'dark-elegant': 'luxury',
  'dayak-ngaju-benang-bintik': 'heritage',
  'demon-slayer': 'cinematic',
  'doodle-sage-love': 'playful',
  'dynamic-theme': 'minimal',
  'editorial-magazine': 'editorial',
  'elysian-parallax': 'cinematic',
  'jawa-truntum': 'heritage',
  'kimi-no-na-wa': 'cinematic',
  'light-modern': 'minimal',
  'love-line': 'editorial',
  'meowly-married': 'playful',
  'minang-suntiang-emas': 'heritage',
  'minimalist-terra': 'minimal',
  'modern-noir': 'luxury',
  'moroccan-marrakech-gold': 'heritage',
  naruto: 'digital',
  'old-money-monogram': 'luxury',
  'one-piece': 'playful',
  'palembang-aesan-gede': 'heritage',
  'pixel-quest': 'digital',
  'purrfect-match': 'playful',
  'refda-tiara-noir': 'luxury',
  'retro-nostalgia': 'editorial',
  'robby-tsabita-reference': 'cinematic',
  'royal-emerald': 'luxury',
  'royal-gold': 'luxury',
  'sakura-blossom': 'floral',
  'strawberry-matcha': 'playful',
  'sunda-sabilulungan': 'heritage',
}

export function getInvitationMotionStyle(key) {
  return styles[templateMotionStyles[key]] || styles.minimal
}

function isCoverHeading(heading, root) {
  for (let el = heading.parentElement; el && el !== root; el = el.parentElement) {
    if (getComputedStyle(el).position !== 'fixed') continue
    const rect = el.getBoundingClientRect()
    if (rect.width >= window.innerWidth * 0.75 && rect.height >= window.innerHeight * 0.75) return true
  }
  return false
}

function mountMotion(root, key) {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return () => {}
  const media = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const style = getInvitationMotionStyle(key)
  const tracked = new Map()
  let frame = 0
  let observer

  function release(el) {
    const entry = tracked.get(el)
    if (!entry) return
    observer?.unobserve(el)
    entry.tween?.revert()
    tracked.delete(el)
  }

  function animate(el) {
    const entry = tracked.get(el)
    if (!entry || entry.tween || media?.matches) return
    observer?.unobserve(el)
    entry.tween = gsap.fromTo(el, {
      opacity: 0, x: style.x, y: style.y, scale: style.scale, transition: 'none',
    }, {
      opacity: 1, x: 0, y: 0, scale: 1, duration: style.duration,
      ease: style.ease, delay: entry.delay, clearProps: 'opacity,transform,transition',
    })
  }

  function scan() {
    frame = 0
    for (const el of tracked.keys()) {
      if (!root.contains(el)) release(el)
    }
    if (media?.matches) return
    const headings = root.querySelectorAll('h1, h2, section#home img, section#hero img')
    for (const el of headings) {
      if (tracked.has(el)) continue
      if (el.closest('[data-section-motion], .dt-observe')) continue
      // Leave existing CSS animations and the pilot's GSAP cover untouched.
      if (el.closest('.cinematic-journey')) continue
      const computed = getComputedStyle(el)
      if (computed.animationName !== 'none' || computed.transform !== 'none' || el.style.opacity) continue
      if (el.tagName === 'IMG') {
        const rect = el.getBoundingClientRect()
        if (rect.width < 80 || rect.height < 80) continue
      }
      const cover = isCoverHeading(el, root)
      if (!cover && !el.closest('section, header, footer')) continue
      if (key === 'sunda-sabilulungan' && cover) continue
      const group = cover ? el.parentElement : el.closest('section, header, footer')
      const peers = group ? [...group.querySelectorAll('h1, h2')] : []
      const index = Math.max(0, peers.indexOf(el))
      tracked.set(el, { delay: Math.min(index, 2) * style.stagger })
      if (cover) animate(el)
      else observer.observe(el)
    }
  }

  function start() {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) animate(entry.target)
    }, { threshold: 0.12 })
    scan()
  }

  function schedule() {
    if (!frame) frame = window.requestAnimationFrame(scan)
  }

  function reset() {
    observer?.disconnect()
    for (const el of [...tracked.keys()]) release(el)
    if (!media?.matches) start()
  }

  start()
  const mutations = new MutationObserver((records) => {
    if (records.some((record) => [...record.addedNodes, ...record.removedNodes].some((node) => node.nodeType === 1))) schedule()
  })
  mutations.observe(root, { childList: true, subtree: true })
  root.addEventListener('load', schedule, true)
  media?.addEventListener?.('change', reset)

  return () => {
    mutations.disconnect()
    root.removeEventListener('load', schedule, true)
    observer?.disconnect()
    if (frame) window.cancelAnimationFrame(frame)
    media?.removeEventListener?.('change', reset)
    for (const el of [...tracked.keys()]) release(el)
  }
}

// Vue directive on each template's root keeps animations scoped to its instance.
export const vInvitationMotion = {
  mounted(el, binding) {
    el.dataset.invitationMotion = binding.value
    el._stopInvitationMotion = mountMotion(el, binding.value)
  },
  beforeUnmount(el) {
    el._stopInvitationMotion?.()
    delete el._stopInvitationMotion
    delete el.dataset.invitationMotion
  },
}

// Replaces the individual templates' scroll-reveal directives.
export const vSectionMotion = {
  mounted(el) {
    el.dataset.sectionMotion = ''
    let disposed = false
    let observer
    let context
    let media

    function clear() {
      observer?.disconnect()
      context?.revert()
      observer = null
      context = null
    }

    function setup() {
      clear()
      if (disposed || media?.matches || typeof IntersectionObserver === 'undefined') return
      const key = el.closest('[data-invitation-motion]')?.dataset.invitationMotion
      const style = getInvitationMotionStyle(key)
      const hasTransform = getComputedStyle(el).transform !== 'none'
      context = gsap.context(() => {
        gsap.set(el, {
          opacity: 0,
          ...(hasTransform ? {} : { x: style.x, y: style.y, scale: style.scale }),
          transition: 'none',
        })
      }, el)
      observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer?.disconnect()
        context?.add(() => {
          gsap.to(el, {
            opacity: 1,
            ...(hasTransform ? {} : { x: 0, y: 0, scale: 1 }),
            duration: style.duration,
            ease: style.ease,
            onComplete: () => context?.revert(),
          })
        })
      }, { threshold: 0.05 })
      observer.observe(el)
    }

    // The template root's directive mounts after its children.
    queueMicrotask(() => {
      if (disposed) return
      media = window.matchMedia?.('(prefers-reduced-motion: reduce)')
      media?.addEventListener?.('change', setup)
      setup()
    })
    el._stopSectionMotion = () => {
      disposed = true
      media?.removeEventListener?.('change', setup)
      clear()
    }
  },
  beforeUnmount(el) {
    el._stopSectionMotion?.()
    delete el._stopSectionMotion
    delete el.dataset.sectionMotion
  },
}
