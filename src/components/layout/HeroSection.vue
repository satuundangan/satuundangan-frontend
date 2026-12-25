<template>
  <section
    ref="heroRef"
    class="relative bg-white min-h-[100dvh] flex flex-col justify-between pt-24 sm:pt-28 pb-8 sm:pb-10 overflow-x-clip border-b border-[#EAECEF]"
  >
    <!-- Subtle Architectural Depth Accents + Flanking Real Wedding Invitation Showcases (Desktop lg+) -->
    <div
      class="hidden lg:block absolute inset-0 max-w-[1380px] mx-auto pointer-events-none select-none"
      aria-hidden="true"
    >
      <!-- Left Flank: Tilted Interactive Modern Invitation Card + Personal Guest Greeting -->
      <div class="absolute left-3 xl:left-8 2xl:left-12 top-24 xl:top-24 w-[178px] xl:w-[234px]">
        <!-- Subtle Porcelain 3D Depth Ring Behind Card -->
        <div data-hero-parallax="torus" class="absolute -left-10 -top-10 w-28 h-28 opacity-75">
          <div data-hero-enter="sculpture" data-hero-tilt="sculpt-far" class="w-full h-full">
            <Sculpture3D variant="torus" tone="porcelain" :blurred="true" />
          </div>
        </div>

        <!-- Primary Left Tilted Live Interactive Invitation Card -->
        <div data-hero-parallax="left-card" class="relative [perspective:1000px]">
          <div data-hero-enter="left-card" data-hero-tilt="left-card" class="will-change-transform">
            <button
              type="button"
              @click="submitHero"
              class="pointer-events-auto group relative w-full text-left bg-white border border-[#EAECEF] rounded-[24px] p-2 shadow-[0_22px_50px_-16px_rgba(17,19,21,0.14)] -rotate-3 hover:rotate-0 hover:-translate-y-1 transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-4"
            >
              <div class="relative aspect-[3/4] rounded-[18px] overflow-hidden bg-[#F7F8FA] flex flex-col justify-between p-3 border border-[#EAECEF]">
                <!-- Soft Couple Editorial Portrait Top Half -->
                <div class="relative h-[54%] rounded-[14px] overflow-hidden bg-[#EAECEF]">
                  <img
                    src="https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=480&q=80"
                    alt="Ilustrasi Foto Prewedding Undangan Digital"
                    width="220"
                    height="180"
                    loading="eager"
                    fetchpriority="high"
                    decoding="async"
                    class="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <span
                    class="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/90 text-[#111315] text-[9px] font-semibold"
                  >
                    Pratinjau Live
                  </span>
                </div>

                <!-- Live Bound Couple Monogram, Name & CTA -->
                <div class="pt-2.5 pb-1 text-center flex flex-col items-center">
                  <span
                    ref="desktopMonogramRef"
                    class="-mt-6 relative z-10 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#111315] text-white font-display text-[10px] font-semibold tracking-tight ring-2 ring-white shadow-sm mb-1.5"
                  >
                    {{ previewInitials }}
                  </span>
                  <p class="text-[9px] uppercase tracking-[0.16em] text-[#6B7280] font-medium">
                    The Wedding Of
                  </p>
                  <p
                    ref="desktopTitleRef"
                    class="font-serif font-semibold text-sm xl:text-[16px] text-[#111315] truncate max-w-full px-1 mt-0.5"
                  >
                    {{ previewCoupleTitle }}
                  </p>
                  <p class="text-[10px] text-[#6B7280] mt-0.5">Minggu, 18 Okt 2026</p>
                  <span
                    class="mt-2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#111315] group-hover:bg-[#2563EB] text-white text-[10px] font-medium transition-colors"
                  >
                    <span>Buka Undangan</span>
                    <i class="pi pi-arrow-right text-[8px]" aria-hidden="true"></i>
                  </span>
                </div>
              </div>
            </button>
          </div>
        </div>

        <!-- Floating Personal WhatsApp Guest Greeting Chip -->
        <div data-hero-parallax="wa-chip" class="relative mt-4 ml-2 xl:ml-5 w-fit max-w-[228px]">
          <div
            data-hero-enter="chip"
            data-hero-tilt="chip-near"
            class="bg-white border border-[#EAECEF] rounded-2xl px-3.5 py-2.5 shadow-[0_14px_32px_-12px_rgba(17,19,21,0.12)] rotate-2"
          >
            <div class="flex items-center gap-2.5">
              <div
                class="w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"
              >
                <i class="pi pi-whatsapp text-xs" aria-hidden="true"></i>
              </div>
              <div class="min-w-0">
                <p class="text-[10px] text-[#6B7280] font-medium">Kepada Yth.</p>
                <p class="text-xs font-semibold text-[#111315] whitespace-nowrap">
                  Bpk. Hendra &amp; Kel.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Flank: Layered Heritage/Luxury Invitation Stack + Music/RSVP Chips -->
      <div class="absolute right-3 xl:right-8 2xl:right-12 top-22 xl:top-22 w-[180px] xl:w-[238px]">
        <!-- Subtle Coral/Cobalt Ceramic Accent Behind Stack -->
        <div data-hero-parallax="cross" class="hidden xl:block absolute -left-8 bottom-8 w-24 h-24">
          <div data-hero-enter="sculpture" data-hero-tilt="sculpt-near" class="w-full h-full">
            <Sculpture3D variant="cross" tone="coral" />
          </div>
        </div>
        <div data-hero-parallax="sphere" class="absolute -right-8 -top-8 w-24 h-24 opacity-80">
          <div data-hero-enter="sculpture" data-hero-tilt="sculpt-far" class="w-full h-full">
            <Sculpture3D variant="sphere" tone="cobalt" :blurred="true" />
          </div>
        </div>

        <!-- Floating Music Player Micro-Chip Above Stack -->
        <div data-hero-parallax="music-chip" class="relative mb-3.5 mr-4 ml-auto w-fit">
          <div
            data-hero-enter="chip"
            data-hero-tilt="chip-far"
            class="bg-white border border-[#EAECEF] rounded-full pl-2.5 pr-3.5 py-1.5 shadow-[0_12px_28px_-10px_rgba(17,19,21,0.1)] -rotate-2"
          >
            <div class="flex items-center gap-2">
              <span
                class="w-6 h-6 rounded-full bg-[#EA724E] text-white flex items-center justify-center shrink-0"
              >
                <i class="pi pi-volume-up text-[10px]" aria-hidden="true"></i>
              </span>
              <div class="text-left leading-tight">
                <p class="text-[9px] text-[#6B7280] font-medium">Musik Latar Aktif</p>
                <p class="text-[11px] font-semibold text-[#111315] whitespace-nowrap">
                  Preset &amp; MP3 Custom
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Stacked Dual Invitation Deck (Adat + Luxury Parallax) -->
        <div data-hero-parallax="right-deck" class="relative [perspective:1000px]">
          <div data-hero-enter="right-deck" data-hero-tilt="right-deck" class="will-change-transform">
            <button
              type="button"
              @click="submitHero"
              class="pointer-events-auto group relative w-full text-left cursor-pointer block focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-4 rounded-[24px]"
            >
              <!-- Back Heritage Card (Jawa Truntum) -->
              <div
                data-hero-parallax="back-card"
                data-hero-enter="back-card"
                class="absolute -left-5 top-3 w-full aspect-[3/4] rounded-[22px] overflow-hidden border border-[#EAECEF] bg-white p-1.5 shadow-md -rotate-6 transition-transform duration-300 group-hover:-rotate-8"
              >
                <img
                  src="/assets/templates/jawa-truntum.webp?v=20261207a"
                  alt="Template Adat Jawa"
                  width="220"
                  height="290"
                  loading="eager"
                  decoding="async"
                  class="w-full h-full object-cover object-top rounded-[16px]"
                />
              </div>

              <!-- Front Luxury Card (Elysian Parallax) -->
              <div
                class="relative bg-white border border-[#EAECEF] rounded-[24px] p-2 shadow-[0_22px_50px_-16px_rgba(17,19,21,0.16)] rotate-3 group-hover:rotate-1 group-hover:-translate-y-1 transition-all duration-300"
              >
                <div class="relative aspect-[3/4] rounded-[18px] overflow-hidden bg-[#1E2421]">
                  <img
                    src="/assets/templates/elysian-parallax.webp?v=20261207a"
                    alt="Pratinjau Desain Undangan Mewah"
                    width="240"
                    height="320"
                    loading="eager"
                    fetchpriority="high"
                    decoding="async"
                    class="w-full h-full object-cover object-top opacity-95"
                    @error="
                      (e) => {
                        e.target.onerror = null
                        e.target.src = '/assets/templates/royal-emerald.webp?v=20261207a'
                      }
                    "
                  />
                  <div
                    class="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1"
                  >
                    <span
                      class="px-2 py-0.5 rounded-full bg-white/90 text-[#111315] text-[9px] font-semibold backdrop-blur-xs"
                    >
                      Adat &amp; Luxury
                    </span>
                    <span
                      class="w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-black/30"
                      aria-hidden="true"
                    ></span>
                  </div>
                  <div
                    class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111315] via-[#111315]/80 to-transparent pt-6 pb-3 px-3 text-white"
                  >
                    <p class="text-[9px] uppercase tracking-[0.14em] text-white/75">
                      35+ Koleksi Tema
                    </p>
                    <p class="font-display font-medium text-xs mt-0.5 flex items-center justify-between">
                      <span>Coba Gratis Semua</span>
                      <i class="pi pi-arrow-up-right text-[10px] text-[#60A5FA]" aria-hidden="true"></i>
                    </p>
                  </div>
                </div>
              </div>
            </button>
          </div>
        </div>

        <!-- Floating RSVP & Amplop Micro-Chip Bottom-Right -->
        <div data-hero-parallax="rsvp-chip" class="relative mt-3.5 -ml-3 max-w-[225px]">
          <div
            data-hero-enter="chip"
            data-hero-tilt="chip-near"
            class="bg-white border border-[#EAECEF] rounded-2xl px-3.5 py-2.5 shadow-[0_14px_32px_-12px_rgba(17,19,21,0.12)] -rotate-2"
          >
            <div class="flex items-center gap-2.5">
              <div
                class="w-7 h-7 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0"
              >
                <i class="pi pi-check-circle text-xs" aria-hidden="true"></i>
              </div>
              <div class="min-w-0">
                <p class="text-[11px] font-semibold text-[#111315] truncate">
                  RSVP Hadir (2 Tamu)
                </p>
                <p class="text-[10px] text-[#6B7280] truncate">
                  Amplop QRIS &amp; Ucapan Doa
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Centered Editorial Composition -->
    <div
      data-hero-parallax="center"
      class="relative z-10 max-w-[660px] mx-auto px-5 sm:px-6 text-center my-auto py-4"
    >
      <!-- Architectural Pill Tag -->
      <div
        data-hero-enter="eyebrow"
        class="inline-flex items-center gap-2 bg-[#F7F8FA] border border-[#EAECEF] rounded-full px-4 py-1.5 mb-6 sm:mb-7"
      >
        <span class="w-1.5 h-1.5 rounded-full bg-[#2563EB]" aria-hidden="true"></span>
        <span class="text-xs font-medium text-[#6B7280] tracking-tight">
          Undangan Pernikahan Digital &amp; Wedding Hub
        </span>
      </div>

      <!-- Monumental Sentence-Case Display Heading -->
      <h1
        class="font-display font-medium text-[35px] sm:text-[52px] lg:text-[62px] leading-[1.07] tracking-[-0.03em] text-[#111315] mx-auto"
      >
        <span class="inline-block overflow-hidden align-bottom pb-1">
          <span data-hero-enter="line" class="inline-block">Rayakan hari bahagiamu</span>
        </span>
        {{ ' ' }}
        <span class="inline-block overflow-hidden align-bottom pb-1">
          <span data-hero-enter="line" class="inline-block">dengan undangan berkelas.</span>
        </span>
      </h1>

      <!-- Calm Editorial Subtitle -->
      <p
        data-hero-enter="sub"
        class="mt-5 text-[#6B7280] text-[15px] sm:text-[17px] leading-[1.6] max-w-[520px] mx-auto font-normal"
      >
        Ketik nama panggilanmu dan lihat pratinjau undangan seketika. Coba edit gratis sepuasnya,
        bayar hanya saat siap sebar ke tamu.
      </p>

      <!-- Signature Integrated Pill Action Form + Live Name Preview Binding -->
      <form
        data-hero-enter="form"
        @submit.prevent="submitHero"
        class="mt-7 sm:mt-9 max-w-[490px] mx-auto bg-[#F7F8FA] border border-[#EAECEF] focus-within:border-[#2563EB] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#2563EB]/10 rounded-full p-1.5 pl-5 flex items-center gap-2 shadow-[0_8px_24px_rgba(17,19,21,0.04)] transition-all duration-200"
      >
        <input
          v-model="coupleNameInput"
          type="text"
          maxlength="80"
          placeholder="Cth: Raka & Nadya"
          aria-label="Masukkan nama panggilan pasangan"
          class="w-full min-w-0 bg-transparent text-sm text-[#111315] placeholder:text-[#8A909A] outline-none font-normal"
        />
        <button
          type="submit"
          class="bg-[#111315] hover:bg-[#2563EB] text-white text-xs sm:text-sm font-medium px-5 sm:px-6 py-3 rounded-full shrink-0 transition-colors duration-200 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2"
        >
          <span>Buat Gratis</span>
          <i class="pi pi-arrow-right text-[11px]" aria-hidden="true"></i>
        </button>
      </form>

      <!-- Secondary Architectural Navigation & Trust Micro-Copy -->
      <div
        data-hero-enter="links"
        class="mt-4 sm:mt-5 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-5 text-xs"
      >
        <a
          href="#templates"
          class="inline-flex items-center gap-1.5 font-medium text-[#111315] hover:text-[#2563EB] transition-colors rounded-sm focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2"
        >
          <span>Lihat 35+ katalog desain</span>
          <i class="pi pi-arrow-down-right text-[11px]" aria-hidden="true"></i>
        </a>
        <span class="hidden sm:inline text-[#D1D5DB]" aria-hidden="true">•</span>
        <span class="text-[#8A909A] tabular-nums">
          Aktif 365+1 hari
        </span>
      </div>

      <!-- Mobile & Tablet Compact Live Wedding Invitation Preview Card (<1024px) -->
      <div data-hero-enter="mobile-card" class="lg:hidden mt-7">
        <button
          type="button"
          @click="submitHero"
          class="w-full max-w-[360px] mx-auto bg-[#F7F8FA] border border-[#EAECEF] hover:border-[#2563EB]/40 rounded-[22px] p-3 flex items-center gap-3.5 text-left shadow-[0_8px_24px_rgba(17,19,21,0.04)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2"
        >
          <!-- Overlapping Mini Invitation Cover Thumbnails -->
          <div class="relative w-20 h-20 shrink-0">
            <img
              data-hero-mobile-back
              src="/assets/templates/elysian-parallax.webp?v=20261108b"
              alt="Desain Mewah"
              width="56"
              height="74"
              loading="eager"
              decoding="async"
              class="absolute right-0 top-1 w-12 h-16 object-cover object-top rounded-xl border border-white shadow-sm rotate-6"
            />
            <img
              data-hero-mobile-front
              src="/assets/templates/love-line.webp?v=20261207a"
              alt="Desain Modern"
              width="56"
              height="74"
              loading="eager"
              fetchpriority="high"
              decoding="async"
              class="relative z-10 w-13 h-17 object-cover object-top rounded-xl border-2 border-white shadow-md -rotate-3"
            />
          </div>

          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 mb-0.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span class="text-[10px] font-medium text-[#2563EB] uppercase tracking-wider">
                Pratinjau Undanganmu
              </span>
            </div>
            <p
              ref="mobileTitleRef"
              class="font-serif font-semibold text-base text-[#111315] truncate"
            >
              {{ previewCoupleTitle }}
            </p>
            <p class="text-[11px] text-[#6B7280] mt-0.5 truncate">
              Musik Latar · RSVP · Amplop
            </p>
          </div>

          <span
            class="w-8 h-8 rounded-full bg-white border border-[#EAECEF] flex items-center justify-center text-[#111315] shrink-0"
            aria-hidden="true"
          >
            <i class="pi pi-arrow-right text-[11px]"></i>
          </span>
        </button>
      </div>
    </div>

    <!-- Bottom Monochrome Trust / Capability Strip -->
    <div
      class="relative z-10 max-w-5xl w-full mx-auto px-5 sm:px-6 mt-8 pt-6 border-t border-[#EAECEF]"
    >
      <div
        class="flex flex-wrap items-center justify-center lg:justify-between gap-x-6 sm:gap-x-8 gap-y-3 text-[#8A909A]"
      >
        <div
          v-for="item in trustCapabilities"
          :key="item.label"
          data-hero-enter="trust"
          class="inline-flex items-center gap-2 text-xs font-medium tracking-[0.02em] hover:text-[#111315] transition-colors"
        >
          <i :class="[item.icon, 'text-xs text-[#6B7280]']" aria-hidden="true"></i>
          <span>{{ item.label }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import Sculpture3D from '@/components/landing/Sculpture3D.vue'
import {
  gsap,
  createLandingMotion,
  attachPointerParallax,
  prefersReducedMotion,
} from '@/utils/landingMotion'

const emit = defineEmits(['create-invitation'])

const heroRef = ref(null)
const desktopMonogramRef = ref(null)
const desktopTitleRef = ref(null)
const mobileTitleRef = ref(null)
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
  { label: '35+ Tema Kurasi', icon: 'pi pi-palette' },
  { label: 'Layar Sapa Buku Tamu', icon: 'pi pi-desktop' },
  { label: 'Kirim via WhatsApp', icon: 'pi pi-comments' },
]

function submitHero() {
  emit('create-invitation', {
    coupleHint: coupleNameInput.value.trim(),
  })
}

watch(coupleNameInput, () => {
  if (prefersReducedMotion()) return
  const targets = [desktopMonogramRef.value, desktopTitleRef.value, mobileTitleRef.value].filter(
    Boolean,
  )
  if (!targets.length) return
  gsap.fromTo(
    targets,
    { scale: 1.07 },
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
  cleanupMotion = createLandingMotion(heroRef.value, ({ gsap: g, root, isDesktop, addCleanup }) => {
    const q = g.utils.selector(root)

    const tl = g.timeline({
      defaults: { ease: 'power3.out', clearProps: 'opacity,transform' },
    })

    tl.from(q('[data-hero-enter="eyebrow"]'), { y: 14, opacity: 0, duration: 0.5 }, 0.04)
      .from(
        q('[data-hero-enter="line"]'),
        { yPercent: 105, duration: 0.85, stagger: 0.1, ease: 'power4.out' },
        0.08,
      )
      .from(q('[data-hero-enter="sub"]'), { y: 18, opacity: 0, duration: 0.65 }, 0.28)
      .from(q('[data-hero-enter="form"]'), { y: 20, scale: 0.97, opacity: 0, duration: 0.68 }, 0.36)
      .from(q('[data-hero-enter="links"]'), { y: 12, opacity: 0, duration: 0.5 }, 0.48)
      .from(
        q('[data-hero-enter="trust"]'),
        { y: 12, opacity: 0, duration: 0.48, stagger: 0.05 },
        0.54,
      )

    if (isDesktop) {
      tl.from(
        q('[data-hero-enter="left-card"]'),
        { x: -46, y: 24, rotate: -7, opacity: 0, duration: 0.95, ease: 'expo.out' },
        0.18,
      )
        .from(
          q('[data-hero-enter="right-deck"]'),
          { x: 46, y: 24, rotate: 7, opacity: 0, duration: 0.95, ease: 'expo.out' },
          0.22,
        )
        .from(
          q('[data-hero-enter="back-card"]'),
          { x: 18, rotate: 3, duration: 0.9, ease: 'power3.out' },
          0.3,
        )
        .from(
          q('[data-hero-enter="sculpture"]'),
          {
            scale: 0.72,
            rotate: -20,
            opacity: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: 'back.out(1.4)',
          },
          0.26,
        )
        .from(
          q('[data-hero-enter="chip"]'),
          { y: 18, scale: 0.9, opacity: 0, duration: 0.65, stagger: 0.08, ease: 'back.out(1.5)' },
          0.42,
        )

      const scrubTrigger = {
        trigger: root,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.85,
      }

      g.to(q('[data-hero-parallax="left-card"]'), { y: -64, rotate: -4, ease: 'none', scrollTrigger: scrubTrigger })
      g.to(q('[data-hero-parallax="wa-chip"]'), { y: -102, rotate: 4, ease: 'none', scrollTrigger: scrubTrigger })
      g.to(q('[data-hero-parallax="torus"]'), { y: -115, rotate: 38, ease: 'none', scrollTrigger: scrubTrigger })
      g.to(q('[data-hero-parallax="right-deck"]'), { y: -74, rotate: 4, ease: 'none', scrollTrigger: scrubTrigger })
      g.to(q('[data-hero-parallax="back-card"]'), { x: -12, rotate: -10, ease: 'none', scrollTrigger: scrubTrigger })
      g.to(q('[data-hero-parallax="music-chip"]'), { y: -110, rotate: -5, ease: 'none', scrollTrigger: scrubTrigger })
      g.to(q('[data-hero-parallax="rsvp-chip"]'), { y: -46, rotate: 3, ease: 'none', scrollTrigger: scrubTrigger })
      g.to(q('[data-hero-parallax="sphere"]'), { y: -120, rotate: -32, ease: 'none', scrollTrigger: scrubTrigger })
      g.to(q('[data-hero-parallax="cross"]'), { y: 42, rotate: 34, ease: 'none', scrollTrigger: scrubTrigger })
      g.to(q('[data-hero-parallax="center"]'), { y: -24, ease: 'none', scrollTrigger: scrubTrigger })

      const detachPointer = attachPointerParallax(root, [
        { el: root.querySelector('[data-hero-tilt="left-card"]'), x: 10, y: 8, rotateX: 4, rotateY: 5 },
        { el: root.querySelector('[data-hero-tilt="right-deck"]'), x: -10, y: 8, rotateX: 4, rotateY: -5 },
        ...q('[data-hero-tilt="chip-near"]').map((el) => ({ el, x: 14, y: 10, duration: 0.75 })),
        ...q('[data-hero-tilt="chip-far"]').map((el) => ({ el, x: -12, y: 8, duration: 0.85 })),
        ...q('[data-hero-tilt="sculpt-far"]').map((el) => ({ el, x: -16, y: -12, duration: 1.0 })),
        ...q('[data-hero-tilt="sculpt-near"]').map((el) => ({ el, x: 18, y: 12, duration: 0.9 })),
      ])
      addCleanup(detachPointer)
    } else {
      tl.from(
        q('[data-hero-enter="mobile-card"]'),
        { y: 22, scale: 0.97, opacity: 0, duration: 0.68 },
        0.46,
      )
      g.to(q('[data-hero-mobile-back]'), {
        rotate: 11,
        x: 4,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      })
    }
  })
})

onBeforeUnmount(() => {
  cleanupMotion?.()
  cleanupMotion = null
})
</script>
