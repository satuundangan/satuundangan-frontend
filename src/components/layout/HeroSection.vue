<template>
  <section
    ref="heroRef"
    class="relative bg-white pt-28 sm:pt-36 lg:pt-40 pb-12 sm:pb-16 overflow-x-clip border-b border-[#EAECEF]"
  >
    <!-- Centered Editorial Composition (Zero eyebrow pill / zero decorative status dots) -->
    <div class="relative z-20 max-w-[740px] mx-auto px-5 sm:px-6 text-center">
      <h1
        class="font-display font-medium text-[36px] sm:text-[54px] lg:text-[64px] leading-[1.05] tracking-[-0.035em] text-[#111315] mx-auto"
      >
        <span class="inline-block overflow-hidden align-bottom pb-1">
          <span data-hero-enter="line" class="inline-block">Rayakan hari bahagiamu</span>
        </span>
        {{ ' ' }}
        <span class="inline-block overflow-hidden align-bottom pb-1">
          <span data-hero-enter="line" class="inline-block">dengan undangan berkelas.</span>
        </span>
      </h1>

      <p
        data-hero-enter="sub"
        class="mt-5 text-[#6B7280] text-[15px] sm:text-[17px] leading-[1.6] max-w-[540px] mx-auto font-normal"
      >
        Ketik nama panggilanmu dan lihat pratinjau undangan seketika. Coba edit gratis sepuasnya,
        bayar hanya saat siap sebar ke tamu.
      </p>

      <!-- Architectural Action Form (varied radius: rounded-2xl shell + rounded-xl CTA) -->
      <form
        data-hero-enter="form"
        @submit.prevent="submitHero"
        class="mt-7 sm:mt-8 max-w-[500px] mx-auto bg-[#F7F8FA] border border-[#EAECEF] focus-within:border-[#2563EB] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#2563EB]/10 rounded-2xl p-1.5 pl-4 sm:pl-5 flex items-center gap-2 transition-all duration-200"
      >
        <input
          v-model="coupleNameInput"
          type="text"
          maxlength="80"
          placeholder="Cth: Raka & Nadya"
          aria-label="Masukkan nama panggilan pasangan"
          class="w-full min-w-0 bg-transparent text-sm text-[#111315] placeholder:text-[#6B7280] outline-none font-normal"
        />
        <button
          type="submit"
          class="bg-[#111315] hover:bg-[#2563EB] text-white text-xs sm:text-sm font-medium px-5 sm:px-6 py-3 rounded-xl shrink-0 transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2"
        >
          Buat Gratis
        </button>
      </form>

      <!-- Secondary Navigation Link -->
      <div
        data-hero-enter="links"
        class="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-[#6B7280]"
      >
        <a
          href="#templates"
          class="font-medium text-[#111315] hover:text-[#2563EB] underline underline-offset-4 decoration-[#D1D5DB] hover:decoration-[#2563EB] transition-colors focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2 rounded-sm"
        >
          Lihat 36 katalog desain
        </a>
        <span class="text-[#D1D5DB]" aria-hidden="true">/</span>
        <span class="tabular-nums">Aktif 365+1 hari</span>
      </div>
    </div>

    <!-- 5-Card Real Invitation Fan-Out Stage (Signature GSAP Centerpiece) -->
    <div
      ref="stageRef"
      class="relative z-10 max-w-[1160px] mx-auto px-4 sm:px-6 mt-8 sm:mt-10 lg:mt-12 [perspective:1200px]"
    >
      <div class="relative flex items-center justify-center h-[300px] sm:h-[360px] lg:h-[400px]">
        <!-- Card 1 (Outer Left - Desktop/Tablet): Adat Jawa -->
        <div
          data-fan-parallax="outer-left"
          class="hidden md:block absolute left-1/2 -translate-x-1/2 w-[180px] lg:w-[215px] z-10"
        >
          <button
            type="button"
            data-fan-card="outer-left"
            @click="submitHero"
            aria-label="Coba tema Adat Jawa Truntum"
            class="group block w-full text-left bg-white border border-[#EAECEF] rounded-2xl p-1.5 shadow-[0_14px_34px_-16px_rgba(17,19,21,0.14)] cursor-pointer transition-colors hover:border-[#111315] focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-4 will-change-transform"
          >
            <div class="relative aspect-[3/4.2] rounded-xl overflow-hidden bg-[#1D1B18]">
              <img
                src="/assets/templates/jawa-truntum.webp?v=20261207a"
                alt="Pratinjau tema undangan Adat Jawa Truntum"
                width="215"
                height="300"
                loading="eager"
                decoding="async"
                class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
              <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111315]/90 via-[#111315]/45 to-transparent px-3 pt-6 pb-2.5">
                <p class="text-[11px] font-medium text-white">Jawa Truntum</p>
                <p class="text-[10px] text-white/75">Adat Nusantara</p>
              </div>
            </div>
          </button>
        </div>

        <!-- Card 2 (Inner Left): Botanical Watercolor -->
        <div
          data-fan-parallax="inner-left"
          class="absolute left-1/2 -translate-x-1/2 w-[155px] sm:w-[190px] lg:w-[225px] z-20"
        >
          <button
            type="button"
            data-fan-card="inner-left"
            @click="submitHero"
            aria-label="Coba tema Botanical Watercolor"
            class="group block w-full text-left bg-white border border-[#EAECEF] rounded-2xl p-1.5 shadow-[0_18px_40px_-16px_rgba(17,19,21,0.16)] cursor-pointer transition-colors hover:border-[#111315] focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-4 will-change-transform"
          >
            <div class="relative aspect-[3/4.2] rounded-xl overflow-hidden bg-[#F7F8FA]">
              <img
                src="/assets/templates/botanical-watercolor.webp?v=20261207a"
                alt="Pratinjau tema undangan Botanical Watercolor"
                width="225"
                height="315"
                loading="eager"
                decoding="async"
                class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
              <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111315]/85 via-[#111315]/40 to-transparent px-3 pt-6 pb-2.5">
                <p class="text-[11px] font-medium text-white">Botanical</p>
                <p class="text-[10px] text-white/75">Floral Editorial</p>
              </div>
            </div>
          </button>
        </div>

        <!-- Card 3 (CENTER FOCAL LIVE CARD): Bound directly to Hero couple input -->
        <div
          data-fan-parallax="center"
          class="relative w-[195px] sm:w-[230px] lg:w-[258px] z-30"
        >
          <button
            type="button"
            data-fan-card="center"
            @click="submitHero"
            class="group block w-full text-left bg-white border border-[#D3D8E0] rounded-[22px] p-2 shadow-[0_28px_60px_-20px_rgba(17,19,21,0.22)] cursor-pointer transition-colors hover:border-[#2563EB] focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-4 will-change-transform"
          >
            <div class="relative aspect-[3/4.2] rounded-2xl overflow-hidden bg-[#F7F8FA] flex flex-col justify-between p-3 border border-[#EAECEF]">
              <div class="relative h-[54%] rounded-xl overflow-hidden bg-[#EAECEF]">
                <img
                  src="https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=480&q=80"
                  alt="Foto contoh sampul undangan pernikahan"
                  width="240"
                  height="190"
                  loading="eager"
                  fetchpriority="high"
                  decoding="async"
                  class="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <span class="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-white/95 text-[#111315] text-[9px] font-semibold">
                  Pratinjau contoh
                </span>
              </div>

              <div class="pt-2.5 pb-1 text-center flex flex-col items-center">
                <span
                  ref="monogramRef"
                  class="-mt-6 relative z-10 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#111315] text-white font-display text-[10px] font-semibold tracking-tight ring-2 ring-white mb-1.5"
                >
                  {{ previewInitials }}
                </span>
                <p class="text-[9px] uppercase tracking-[0.14em] text-[#6B7280] font-medium">
                  The Wedding Of
                </p>
                <p
                  ref="coupleTitleRef"
                  class="font-serif font-semibold text-sm sm:text-base text-[#111315] truncate max-w-full px-1 mt-0.5"
                >
                  {{ previewCoupleTitle }}
                </p>
                <p class="text-[10px] text-[#6B7280] mt-0.5">Contoh tampilan sampul</p>
                <span
                  class="mt-2.5 inline-flex items-center justify-center px-3.5 py-1.5 rounded-lg bg-[#111315] group-hover:bg-[#2563EB] text-white text-[10px] font-medium transition-colors"
                >
                  Buka &amp; Edit Tema
                </span>
              </div>
            </div>
          </button>
        </div>

        <!-- Card 4 (Inner Right): Elysian Parallax -->
        <div
          data-fan-parallax="inner-right"
          class="absolute left-1/2 -translate-x-1/2 w-[155px] sm:w-[190px] lg:w-[225px] z-20"
        >
          <button
            type="button"
            data-fan-card="inner-right"
            @click="submitHero"
            aria-label="Coba tema Elysian Parallax"
            class="group block w-full text-left bg-white border border-[#EAECEF] rounded-2xl p-1.5 shadow-[0_18px_40px_-16px_rgba(17,19,21,0.16)] cursor-pointer transition-colors hover:border-[#111315] focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-4 will-change-transform"
          >
            <div class="relative aspect-[3/4.2] rounded-xl overflow-hidden bg-[#1E2421]">
              <img
                src="/assets/templates/elysian-parallax.webp?v=20261207a"
                alt="Pratinjau tema undangan Elysian Parallax"
                width="225"
                height="315"
                loading="eager"
                fetchpriority="high"
                decoding="async"
                class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                @error="
                  (e) => {
                    e.target.onerror = null
                    e.target.src = '/assets/templates/royal-emerald.webp?v=20261207a'
                  }
                "
              />
              <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111315]/90 via-[#111315]/45 to-transparent px-3 pt-6 pb-2.5">
                <p class="text-[11px] font-medium text-white">Elysian Parallax</p>
                <p class="text-[10px] text-white/75">Quiet Luxury</p>
              </div>
            </div>
          </button>
        </div>

        <!-- Card 5 (Outer Right - Desktop/Tablet): Minang Suntiang Emas -->
        <div
          data-fan-parallax="outer-right"
          class="hidden md:block absolute left-1/2 -translate-x-1/2 w-[180px] lg:w-[215px] z-10"
        >
          <button
            type="button"
            data-fan-card="outer-right"
            @click="submitHero"
            aria-label="Coba tema Adat Minang Suntiang Emas"
            class="group block w-full text-left bg-white border border-[#EAECEF] rounded-2xl p-1.5 shadow-[0_14px_34px_-16px_rgba(17,19,21,0.14)] cursor-pointer transition-colors hover:border-[#111315] focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-4 will-change-transform"
          >
            <div class="relative aspect-[3/4.2] rounded-xl overflow-hidden bg-[#261815]">
              <img
                src="/assets/templates/minang-suntiang-emas.webp?v=20261207a"
                alt="Pratinjau tema undangan Adat Minang Suntiang Emas"
                width="215"
                height="300"
                loading="eager"
                decoding="async"
                class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              />
              <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111315]/90 via-[#111315]/45 to-transparent px-3 pt-6 pb-2.5">
                <p class="text-[11px] font-medium text-white">Minang Emas</p>
                <p class="text-[10px] text-white/75">Adat Nusantara</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- Bottom Factual Capability Strip -->
    <div
      class="relative z-10 max-w-5xl w-full mx-auto px-5 sm:px-6 mt-10 sm:mt-14 pt-6 border-t border-[#EAECEF]"
    >
      <div
        class="flex flex-wrap items-center justify-center lg:justify-between gap-x-6 sm:gap-x-8 gap-y-3 text-[#6B7280]"
      >
        <div
          v-for="item in trustCapabilities"
          :key="item.label"
          data-hero-enter="trust"
          class="inline-flex items-center gap-2 text-xs font-medium"
        >
          <i :class="[item.icon, 'text-xs text-[#111315]']" aria-hidden="true"></i>
          <span>{{ item.label }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import {
  gsap,
  createLandingMotion,
  attachPointerParallax,
  prefersReducedMotion,
} from '@/utils/landingMotion'

const emit = defineEmits(['create-invitation', 'couple-change'])

const heroRef = ref(null)
const stageRef = ref(null)
const monogramRef = ref(null)
const coupleTitleRef = ref(null)
const coupleNameInput = ref('')
let cleanupMotion = null

const previewCoupleTitle = computed(() => {
  const cleaned = coupleNameInput.value.trim()
  return cleaned || 'Raka & Nadya'
})

const previewInitials = computed(() => {
  const parts = previewCoupleTitle.value
    .split(/\s*(?:&|dan)\s*/i)
    .map((part) => part.trim())
    .filter(Boolean)

  if (parts.length >= 2) {
    return `${parts[0].charAt(0).toUpperCase()}&${parts[1].charAt(0).toUpperCase()}`
  }

  return previewCoupleTitle.value.slice(0, 2).toUpperCase()
})

const trustCapabilities = [
  { label: 'Midtrans Berizin BI', icon: 'pi pi-shield' },
  { label: 'QRIS & Virtual Account', icon: 'pi pi-qrcode' },
  { label: '36 Tema Siap Pakai', icon: 'pi pi-palette' },
  { label: 'Layar Sapa Buku Tamu', icon: 'pi pi-desktop' },
  { label: 'Kirim via WhatsApp', icon: 'pi pi-comments' },
]

function submitHero() {
  emit('create-invitation', {
    coupleHint: coupleNameInput.value.trim(),
  })
}

watch(coupleNameInput, (val) => {
  emit('couple-change', val.trim())
  if (prefersReducedMotion()) return
  const targets = [monogramRef.value, coupleTitleRef.value].filter(Boolean)
  if (!targets.length) return
  gsap.fromTo(
    targets,
    { scale: 1.09 },
    {
      scale: 1,
      duration: 0.36,
      ease: 'back.out(2.2)',
      overwrite: 'auto',
      clearProps: 'transform',
    },
  )
})

onMounted(() => {
  // Position the 5-card fan cleanly even under reduced motion
  const setStaticFanPositions = () => {
    if (!stageRef.value) return
    const isMd = window.innerWidth >= 768
    const isLg = window.innerWidth >= 1024
    const innerX = isLg ? 215 : isMd ? 165 : 96
    const outerX = isLg ? 405 : 305

    gsap.set(stageRef.value.querySelector('[data-fan-card="inner-left"]'), {
      x: -innerX,
      y: 18,
      rotate: -7,
      scale: 0.94,
    })
    gsap.set(stageRef.value.querySelector('[data-fan-card="inner-right"]'), {
      x: innerX,
      y: 18,
      rotate: 7,
      scale: 0.94,
    })
    if (isMd) {
      gsap.set(stageRef.value.querySelector('[data-fan-card="outer-left"]'), {
        x: -outerX,
        y: 44,
        rotate: -14,
        scale: 0.88,
      })
      gsap.set(stageRef.value.querySelector('[data-fan-card="outer-right"]'), {
        x: outerX,
        y: 44,
        rotate: 14,
        scale: 0.88,
      })
    }
  }

  setStaticFanPositions()

  cleanupMotion = createLandingMotion(heroRef.value, ({ gsap: g, root, isDesktop, addCleanup }) => {
    const q = g.utils.selector(root)
    const isMd = window.innerWidth >= 768
    const innerX = isDesktop ? 215 : isMd ? 165 : 96
    const outerX = isDesktop ? 405 : 305

    // 1. Editorial masked headline + form + dramatic 5-card physical fan-out
    const tl = g.timeline({ defaults: { ease: 'power3.out' } })

    tl.from(
      q('[data-hero-enter="line"]'),
      { yPercent: 110, duration: 0.85, stagger: 0.1, ease: 'power4.out', clearProps: 'transform' },
      0.04,
    )
      .from(
        q('[data-hero-enter="sub"]'),
        { y: 18, opacity: 0, duration: 0.65, clearProps: 'opacity,transform' },
        0.22,
      )
      .from(
        q('[data-hero-enter="form"]'),
        { y: 20, scale: 0.97, opacity: 0, duration: 0.65, clearProps: 'opacity,transform' },
        0.3,
      )
      .from(
        q('[data-hero-enter="links"]'),
        { y: 12, opacity: 0, duration: 0.5, clearProps: 'opacity,transform' },
        0.4,
      )
      .from(
        q('[data-fan-card="center"]'),
        { y: 40, scale: 0.9, opacity: 0, duration: 0.85, ease: 'expo.out', clearProps: 'opacity,transform' },
        0.2,
      )
      .fromTo(
        q('[data-fan-card="inner-left"]'),
        { x: 0, y: 40, rotate: 0, scale: 0.86, opacity: 0 },
        { x: -innerX, y: 18, rotate: -7, scale: 0.94, opacity: 1, duration: 1.05, ease: 'expo.out' },
        0.28,
      )
      .fromTo(
        q('[data-fan-card="inner-right"]'),
        { x: 0, y: 40, rotate: 0, scale: 0.86, opacity: 0 },
        { x: innerX, y: 18, rotate: 7, scale: 0.94, opacity: 1, duration: 1.05, ease: 'expo.out' },
        0.28,
      )

    if (isMd) {
      tl.fromTo(
        q('[data-fan-card="outer-left"]'),
        { x: 0, y: 50, rotate: 0, scale: 0.82, opacity: 0 },
        { x: -outerX, y: 44, rotate: -14, scale: 0.88, opacity: 1, duration: 1.15, ease: 'expo.out' },
        0.34,
      ).fromTo(
        q('[data-fan-card="outer-right"]'),
        { x: 0, y: 50, rotate: 0, scale: 0.82, opacity: 0 },
        { x: outerX, y: 44, rotate: 14, scale: 0.88, opacity: 1, duration: 1.15, ease: 'expo.out' },
        0.34,
      )
    }

    tl.from(
      q('[data-hero-enter="trust"]'),
      { y: 12, opacity: 0, duration: 0.48, stagger: 0.05, clearProps: 'opacity,transform' },
      0.55,
    )

    // 2. Scroll-scrubbed dramatic fan spread on outer wrapper elements (zero transform conflict!)
    const scrub = {
      trigger: root,
      start: 'top top',
      end: 'bottom top',
      scrub: 0.8,
    }

    g.to(q('[data-fan-parallax="center"]'), { y: -70, scale: 1.03, ease: 'none', scrollTrigger: scrub })
    g.to(q('[data-fan-parallax="inner-left"]'), {
      x: isDesktop ? -55 : -24,
      y: -52,
      rotate: -6,
      ease: 'none',
      scrollTrigger: scrub,
    })
    g.to(q('[data-fan-parallax="inner-right"]'), {
      x: isDesktop ? 55 : 24,
      y: -52,
      rotate: 6,
      ease: 'none',
      scrollTrigger: scrub,
    })

    if (isMd) {
      g.to(q('[data-fan-parallax="outer-left"]'), {
        x: isDesktop ? -105 : -55,
        y: -26,
        rotate: -10,
        ease: 'none',
        scrollTrigger: scrub,
      })
      g.to(q('[data-fan-parallax="outer-right"]'), {
        x: isDesktop ? 105 : 55,
        y: -26,
        rotate: 10,
        ease: 'none',
        scrollTrigger: scrub,
      })
    }

    // 3. Desktop pointer 3D depth tilt on the fan stage
    if (isDesktop && stageRef.value) {
      const detach = attachPointerParallax(root, [
        { el: stageRef.value.querySelector('[data-fan-parallax="center"]'), x: 8, y: 6, rotateX: 3, rotateY: 4 },
        { el: stageRef.value.querySelector('[data-fan-parallax="inner-left"]'), x: 14, y: 8, duration: 0.8 },
        { el: stageRef.value.querySelector('[data-fan-parallax="inner-right"]'), x: 14, y: 8, duration: 0.8 },
        { el: stageRef.value.querySelector('[data-fan-parallax="outer-left"]'), x: 22, y: 10, duration: 0.95 },
        { el: stageRef.value.querySelector('[data-fan-parallax="outer-right"]'), x: 22, y: 10, duration: 0.95 },
      ])
      addCleanup(detach)
    }
  })
})

onBeforeUnmount(() => {
  cleanupMotion?.()
  cleanupMotion = null
})
</script>
