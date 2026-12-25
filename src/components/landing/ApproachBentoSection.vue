<template>
  <section
    id="features"
    ref="sectionRef"
    class="bg-white py-16 sm:py-24 px-5 sm:px-6 border-t border-[#EAECEF] scroll-mt-20"
  >
    <div class="max-w-[1200px] mx-auto">
      <!-- Architectural Header -->
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
        <div data-bento-head class="max-w-2xl">
          <p class="text-xs font-medium text-[#2563EB] tracking-tight mb-3">
            Pendekatan &amp; Fitur Inti
          </p>
          <h2
            class="font-display font-medium text-[30px] sm:text-[42px] leading-[1.12] tracking-[-0.03em] text-[#111315]"
          >
            Semua alat untuk hari bahagia dalam kendali penuhmu.
          </h2>
        </div>
        <p data-bento-head class="text-sm sm:text-[15px] text-[#6B7280] max-w-sm leading-relaxed">
          Dibangun dengan antarmuka bersih agar tamu nyaman membuka undangan dan calon pengantin
          bebas cemas menyiapkan acara.
        </p>
      </div>

      <!-- Asymmetric 3-Column Bento Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        <!-- Card 1 (Span 5): Live RSVP Spline Chart Widget -->
        <div
          data-bento-card
          class="lg:col-span-5 bg-[#F7F8FA] border border-[#EAECEF] hover:border-[#D3D8E0] rounded-[28px] p-6 sm:p-7 flex flex-col justify-between transition-colors duration-200"
        >
          <div>
            <div class="flex items-center justify-between gap-2 mb-5">
              <div class="min-w-0">
                <p class="text-xs font-medium text-[#6B7280]">Konfirmasi RSVP</p>
                <div class="flex items-baseline gap-2 mt-0.5 flex-wrap">
                  <span
                    ref="chartCountRef"
                    class="font-display text-xl sm:text-2xl font-semibold text-[#111315] tabular-nums whitespace-nowrap inline-block"
                  >
                    {{ chartPeriod === 'week' ? '342 Tamu' : '486 Tamu' }}
                  </span>
                  <span class="text-[11px] sm:text-xs font-medium text-emerald-600 tabular-nums whitespace-nowrap">
                    {{ chartPeriod === 'week' ? '+28% minggu ini' : '92% hadir' }}
                  </span>
                </div>
              </div>
              <div class="inline-flex bg-white border border-[#EAECEF] rounded-full p-0.5 text-[11px] shrink-0">
                <button
                  type="button"
                  @click="setChartPeriod('week')"
                  :class="[
                    'px-2.5 py-1 rounded-full font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]',
                    chartPeriod === 'week' ? 'bg-[#111315] text-white' : 'text-[#6B7280] hover:text-[#111315]',
                  ]"
                >
                  7 Hari
                </button>
                <button
                  type="button"
                  @click="setChartPeriod('day')"
                  :class="[
                    'px-2.5 py-1 rounded-full font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]',
                    chartPeriod === 'day' ? 'bg-[#111315] text-white' : 'text-[#6B7280] hover:text-[#111315]',
                  ]"
                >
                  Total
                </button>
              </div>
            </div>

            <!-- Interactive SVG Curve Visual Widget -->
            <div class="bg-white border border-[#EAECEF] rounded-2xl p-4 relative overflow-hidden">
              <svg viewBox="0 0 320 96" class="w-full h-24 overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="bentoChartFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#2563EB" stop-opacity="0.16" />
                    <stop offset="100%" stop-color="#2563EB" stop-opacity="0" />
                  </linearGradient>
                </defs>
                <path :d="chartAreaPath" fill="url(#bentoChartFill)" class="transition-all duration-500" />
                <path
                  ref="chartPathRef"
                  :d="chartLinePath"
                  fill="none"
                  stroke="#2563EB"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  class="transition-all duration-500"
                />
                <circle
                  ref="chartDotRef"
                  :cx="chartPeriod === 'week' ? 245 : 275"
                  :cy="chartPeriod === 'week' ? 24 : 16"
                  r="4.5"
                  fill="#2563EB"
                  stroke="#FFFFFF"
                  stroke-width="2"
                  class="transition-all duration-500"
                />
              </svg>
              <div class="flex items-center justify-between text-[11px] text-[#6B7280] pt-1 border-t border-[#F0F2F5]">
                <span>Akad Nikah</span>
                <span>Resepsi Sesi 1</span>
                <span>Resepsi Sesi 2</span>
              </div>
            </div>
          </div>

          <div class="mt-6">
            <h3 class="font-display font-medium text-lg text-[#111315] tracking-[-0.015em]">
              Pantau Kehadiran Tamu Real-time
            </h3>
            <p class="text-xs sm:text-[13px] text-[#6B7280] mt-1 leading-relaxed">
              Estimasi porsi katering dan jumlah pendamping tercatat otomatis tanpa perlu merekap
              balasan chat manual.
            </p>
          </div>
        </div>

        <!-- Card 2 (Span 4): Stacked Dual Card Swap (Adat <-> Modern) -->
        <div
          data-bento-card
          class="lg:col-span-4 bg-[#F7F8FA] border border-[#EAECEF] hover:border-[#D3D8E0] rounded-[28px] p-6 sm:p-7 flex flex-col justify-between transition-colors duration-200 group"
        >
          <div>
            <div class="flex items-center justify-between mb-4">
              <span class="text-xs font-medium text-[#6B7280]">Gaya Desain</span>
              <button
                type="button"
                @click="toggleDeck"
                class="text-[11px] font-medium text-[#2563EB] hover:underline cursor-pointer inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-[#2563EB] rounded-sm"
              >
                <span>Tukar Gaya</span>
                <i class="pi pi-refresh text-[10px]" aria-hidden="true"></i>
              </button>
            </div>

            <!-- Interactive Overlapping Card Deck -->
            <div
              role="button"
              tabindex="0"
              aria-label="Tukar pratinjau gaya desain Adat dan Modern"
              class="relative h-36 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#2563EB] rounded-2xl"
              @click="toggleDeck"
              @keydown.enter.prevent="toggleDeck"
              @keydown.space.prevent="toggleDeck"
            >
              <!-- Adat Card -->
              <div
                ref="adatCardRef"
                :class="[
                  'absolute inset-x-3 top-2 rounded-2xl p-4 border transition-all duration-500',
                  activeDeck === 'adat'
                    ? 'z-20 translate-y-0 scale-100 bg-[#111315] text-white border-[#111315] shadow-[0_16px_30px_-12px_rgba(17,19,21,0.28)]'
                    : 'z-10 translate-y-4 scale-95 bg-white text-[#111315] border-[#EAECEF] opacity-85',
                ]"
              >
                <div class="flex items-center justify-between">
                  <span class="text-xs font-semibold">Adat Nusantara</span>
                  <span
                    class="text-[10px] px-2 py-0.5 rounded-full"
                    :class="activeDeck === 'adat' ? 'bg-white/15 text-white' : 'bg-[#F7F8FA] text-[#6B7280]'"
                  >
                    Jawa · Sunda · Minang
                  </span>
                </div>
                <p
                  class="text-[11px] mt-2"
                  :class="activeDeck === 'adat' ? 'text-white/75' : 'text-[#6B7280]'"
                >
                  Ornamen sakral berkelas dengan aksen tipografi klasik.
                </p>
              </div>

              <!-- Modern Card -->
              <div
                ref="modernCardRef"
                :class="[
                  'absolute inset-x-3 top-2 rounded-2xl p-4 border transition-all duration-500',
                  activeDeck === 'modern'
                    ? 'z-20 translate-y-0 scale-100 bg-white text-[#111315] border-[#EAECEF] shadow-[0_16px_30px_-12px_rgba(17,19,21,0.12)]'
                    : 'z-10 translate-y-5 scale-95 bg-white text-[#111315] border-[#EAECEF] opacity-80',
                ]"
              >
                <div class="flex items-center justify-between">
                  <span class="text-xs font-semibold">Modern Editorial</span>
                  <span class="text-[10px] px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#2563EB] font-medium">
                    Paling Populer
                  </span>
                </div>
                <p class="text-[11px] text-[#6B7280] mt-2">
                  Layout minimalis penuh ruang napas dan galeri prewedding HD.
                </p>
              </div>
            </div>
          </div>

          <div class="mt-6">
            <h3 class="font-display font-medium text-lg text-[#111315] tracking-[-0.015em]">
              Adat hingga Modern Editorial
            </h3>
            <p class="text-xs sm:text-[13px] text-[#6B7280] mt-1 leading-relaxed">
              Bebas berpindah antar 35+ template pilihan sambil mempertahankan seluruh data acara
              yang sudah diisi.
            </p>
          </div>
        </div>

        <!-- Card 3 (Span 3): QR Check-in PIN & Verified Toast -->
        <div
          data-bento-card
          class="lg:col-span-3 bg-[#F7F8FA] border border-[#EAECEF] hover:border-[#D3D8E0] rounded-[28px] p-6 sm:p-7 flex flex-col justify-between transition-colors duration-200"
        >
          <div>
            <div class="flex items-center justify-between mb-4">
              <span class="text-xs font-medium text-[#6B7280]">Layar Sapa QR</span>
              <button
                type="button"
                @click="cycleGuestCheckin"
                class="text-[11px] font-medium text-[#2563EB] hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] rounded-sm"
              >
                Simulasi
              </button>
            </div>

            <div class="bg-white border border-[#EAECEF] rounded-2xl p-4 space-y-3">
              <div ref="pinGridRef" class="grid grid-cols-4 gap-1.5">
                <span
                  v-for="(digit, idx) in activeGuest.code"
                  :key="idx"
                  data-pin-digit
                  class="h-10 rounded-xl bg-[#F7F8FA] border border-[#EAECEF] flex items-center justify-center font-display font-semibold text-base text-[#111315] tabular-nums"
                >
                  {{ digit }}
                </span>
              </div>
              <div
                ref="checkinToastRef"
                class="bg-emerald-50 border border-emerald-200/80 rounded-xl px-3 py-2 flex items-center gap-2 transition-all"
              >
                <i class="pi pi-check-circle text-emerald-600 text-xs shrink-0" aria-hidden="true"></i>
                <div class="min-w-0">
                  <p class="text-[11px] font-semibold text-[#111315] truncate">{{ activeGuest.name }}</p>
                  <p class="text-[10px] text-emerald-700 truncate">{{ activeGuest.table }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6">
            <h3 class="font-display font-medium text-lg text-[#111315] tracking-[-0.015em]">
              Buku Tamu Tanpa Antre
            </h3>
            <p class="text-xs sm:text-[13px] text-[#6B7280] mt-1 leading-relaxed">
              Scan QR tamu langsung di meja resepsionis lengkap dengan tampilan layar sapa.
            </p>
          </div>
        </div>

        <!-- Card 4 (Span 4): Digital Envelope QRIS & Personalized Links -->
        <div
          data-bento-card
          class="lg:col-span-4 bg-[#F7F8FA] border border-[#EAECEF] hover:border-[#D3D8E0] rounded-[28px] p-6 sm:p-7 flex flex-col justify-between transition-colors duration-200"
        >
          <div class="space-y-2.5">
            <div class="bg-white border border-[#EAECEF] rounded-2xl px-4 py-3 flex items-center justify-between shadow-[0_6px_16px_rgba(17,19,21,0.03)]">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                  <i class="pi pi-qrcode text-xs" aria-hidden="true"></i>
                </div>
                <div class="min-w-0">
                  <p class="text-xs font-semibold text-[#111315] truncate">Amplop Digital QRIS &amp; Rek</p>
                  <p class="text-[11px] text-[#6B7280] truncate">BCA, Mandiri, BRI, GoPay, OVO</p>
                </div>
              </div>
              <span class="text-[11px] font-semibold text-emerald-600 shrink-0">Aktif</span>
            </div>

            <div class="bg-white border border-[#EAECEF] rounded-2xl px-4 py-3 flex items-center justify-between shadow-[0_6px_16px_rgba(17,19,21,0.03)]">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-8 h-8 rounded-xl bg-orange-50 text-[#EA724E] flex items-center justify-center shrink-0">
                  <i class="pi pi-whatsapp text-xs" aria-hidden="true"></i>
                </div>
                <div class="min-w-0">
                  <p class="text-xs font-semibold text-[#111315] truncate">Link Nama Tamu Pribadi</p>
                  <p class="text-[11px] text-[#6B7280] truncate">?to=Bapak+Hendra+Sekeluarga</p>
                </div>
              </div>
              <span class="text-[11px] font-medium text-[#6B7280] shrink-0">Siap Kirim</span>
            </div>
          </div>

          <div class="mt-6">
            <h3 class="font-display font-medium text-lg text-[#111315] tracking-[-0.015em]">
              Amplop &amp; Pesan Personal
            </h3>
            <p class="text-xs sm:text-[13px] text-[#6B7280] mt-1 leading-relaxed">
              Setiap tamu menerima sapaan nama khusus beserta opsi hadiah digital dan konfirmasi
              kado fisik.
            </p>
          </div>
        </div>

        <!-- Card 5 (Span 5): Interactive Instant Module Control Panel -->
        <div
          data-bento-card
          class="lg:col-span-5 bg-[#F7F8FA] border border-[#EAECEF] hover:border-[#D3D8E0] rounded-[28px] p-6 sm:p-7 flex flex-col justify-between transition-colors duration-200"
        >
          <div class="bg-white border border-[#EAECEF] rounded-2xl p-4 space-y-2.5">
            <div class="flex items-center justify-between pb-2 border-b border-[#F0F2F5]">
              <span class="text-xs font-semibold text-[#111315]">Kontrol Seksi Undangan</span>
              <span class="text-[11px] text-[#2563EB] font-medium">Klik untuk coba</span>
            </div>
            <div
              v-for="mod in studioToggles"
              :key="mod.key"
              class="flex items-center justify-between py-1"
            >
              <span class="text-xs font-medium text-[#111315]">{{ mod.label }}</span>
              <button
                type="button"
                role="switch"
                :aria-label="mod.label"
                :aria-checked="mod.enabled"
                @click="toggleModule(mod, $event)"
                :class="[
                  'w-9 h-5 rounded-full transition-colors p-0.5 flex items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2',
                  mod.enabled ? 'bg-[#2563EB] justify-end' : 'bg-[#D1D5DB] justify-start',
                ]"
              >
                <span class="w-4 h-4 rounded-full bg-white shadow-xs pointer-events-none"></span>
              </button>
            </div>
          </div>

          <div class="mt-6">
            <h3 class="font-display font-medium text-lg text-[#111315] tracking-[-0.015em]">
              Edit Instan Kapan Saja
            </h3>
            <p class="text-xs sm:text-[13px] text-[#6B7280] mt-1 leading-relaxed">
              Ubah jadwal akad, musik latar MP3, foto prewedding, atau tambah sesi acara kapan pun
              secara real-time.
            </p>
          </div>
        </div>

        <!-- Card 6 (Span 3): Royal Cobalt Sculptural Anchor Card -->
        <div
          data-bento-card
          class="lg:col-span-3 bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white rounded-[28px] p-6 sm:p-7 flex flex-col justify-between relative overflow-hidden min-h-[250px]"
        >
          <div class="relative z-10 flex items-center justify-between">
            <span class="text-xs font-medium text-white/80">Garansi Aktif</span>
            <span class="text-[11px] font-semibold bg-white/15 px-2.5 py-0.5 rounded-full">
              365+1 Hari
            </span>
          </div>

          <div class="my-4 flex justify-center relative z-10">
            <div ref="sculptKnotRef" class="w-28 h-28 will-change-transform">
              <Sculpture3D variant="bento-knot" tone="cobalt" />
            </div>
          </div>

          <div class="relative z-10">
            <h3 class="font-display font-medium text-lg text-white leading-snug">
              Revisi tanpa batas sepuasnya
            </h3>
            <p class="text-xs text-white/80 mt-1">
              Desain gratis dulu, bayar nanti hanya saat link siap disebar.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import Sculpture3D from '@/components/landing/Sculpture3D.vue'
import {
  gsap,
  createLandingMotion,
  revealOnScroll,
  prefersReducedMotion,
} from '@/utils/landingMotion'

const sectionRef = ref(null)
const chartPathRef = ref(null)
const chartDotRef = ref(null)
const chartCountRef = ref(null)
const adatCardRef = ref(null)
const modernCardRef = ref(null)
const pinGridRef = ref(null)
const checkinToastRef = ref(null)
const sculptKnotRef = ref(null)
let cleanupMotion = null

const chartPeriod = ref('week')

const chartLinePath = computed(() =>
  chartPeriod.value === 'week'
    ? 'M0 78 C 45 72, 70 52, 115 56 C 165 60, 195 34, 245 24 C 275 18, 298 22, 320 14'
    : 'M0 84 C 50 76, 95 62, 140 44 C 185 26, 230 22, 275 16 C 296 14, 310 12, 320 10',
)

const chartAreaPath = computed(() => `${chartLinePath.value} L 320 96 L 0 96 Z`)

function animateChartDraw(duration = 0.95) {
  if (prefersReducedMotion()) return
  const path = chartPathRef.value
  if (path && typeof path.getTotalLength === 'function') {
    const length = path.getTotalLength()
    if (length > 0) {
      gsap.fromTo(
        path,
        { strokeDasharray: length, strokeDashoffset: length },
        {
          strokeDashoffset: 0,
          duration,
          ease: 'power2.out',
          overwrite: 'auto',
          clearProps: 'strokeDasharray,strokeDashoffset',
        },
      )
    }
  }
  if (chartDotRef.value) {
    gsap.fromTo(
      chartDotRef.value,
      { scale: 0.4, transformOrigin: 'center center' },
      { scale: 1, duration: 0.45, delay: duration * 0.45, ease: 'back.out(2.2)', clearProps: 'transform' },
    )
  }
}

async function setChartPeriod(period) {
  chartPeriod.value = period
  if (prefersReducedMotion()) return
  await nextTick()
  animateChartDraw(0.58)
  if (chartCountRef.value) {
    gsap.fromTo(
      chartCountRef.value,
      { y: 6, opacity: 0.6 },
      { y: 0, opacity: 1, duration: 0.34, ease: 'power2.out', clearProps: 'transform,opacity' },
    )
  }
}

const activeDeck = ref('modern')

async function toggleDeck() {
  activeDeck.value = activeDeck.value === 'modern' ? 'adat' : 'modern'
  if (prefersReducedMotion()) return
  await nextTick()
  const activeEl = activeDeck.value === 'adat' ? adatCardRef.value : modernCardRef.value
  if (activeEl) {
    gsap.fromTo(
      activeEl,
      { y: 12, scale: 0.96, rotate: activeDeck.value === 'adat' ? -2 : 2 },
      { y: 0, scale: 1, rotate: 0, duration: 0.46, ease: 'back.out(1.6)', clearProps: 'transform' },
    )
  }
}

const sampleGuests = [
  { code: ['0', '7', '2', '4'], name: 'Budi Santoso & Istri', table: 'Meja VIP 04 · Hadir (2 Org)' },
  { code: ['1', '4', '0', '9'], name: 'Sarah & Rizky', table: 'Keluarga Inti · Hadir (2 Org)' },
  { code: ['2', '8', '5', '1'], name: 'Keluarga Hendra', table: 'Meja Rekan 12 · Hadir (4 Org)' },
]
const guestIndex = ref(0)
const activeGuest = computed(() => sampleGuests[guestIndex.value])

async function cycleGuestCheckin() {
  guestIndex.value = (guestIndex.value + 1) % sampleGuests.length
  if (prefersReducedMotion()) return
  await nextTick()
  const digits = pinGridRef.value?.querySelectorAll('[data-pin-digit]')
  if (digits?.length) {
    gsap.fromTo(
      digits,
      { y: -8, scale: 0.88, opacity: 0.5 },
      {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 0.34,
        stagger: 0.045,
        ease: 'back.out(2)',
        clearProps: 'transform,opacity',
      },
    )
  }
  if (checkinToastRef.value) {
    gsap.fromTo(
      checkinToastRef.value,
      { x: 10, opacity: 0.45 },
      { x: 0, opacity: 1, duration: 0.34, ease: 'power2.out', clearProps: 'transform,opacity' },
    )
  }
}

const studioToggles = reactive([
  { key: 'loveStory', label: 'Kisah Cinta & Timeline', enabled: true },
  { key: 'music', label: 'Upload Musik MP3 Sendiri', enabled: true },
  { key: 'gift', label: 'Amplop Digital & Kado', enabled: true },
])

function toggleModule(mod, event) {
  mod.enabled = !mod.enabled
  if (prefersReducedMotion()) return
  const btn = event?.currentTarget
  if (btn) {
    gsap.fromTo(
      btn,
      { scale: 0.92 },
      { scale: 1, duration: 0.28, ease: 'back.out(2.2)', clearProps: 'transform' },
    )
  }
}

onMounted(() => {
  cleanupMotion = createLandingMotion(sectionRef.value, ({ gsap: g, root }) => {
    const q = g.utils.selector(root)

    revealOnScroll(q('[data-bento-head]'), {
      trigger: root,
      start: 'top 92%',
      y: 26,
      stagger: 0.1,
      duration: 0.72,
    })

    revealOnScroll(q('[data-bento-card]'), {
      trigger: q('[data-bento-card]')[0] || root,
      start: 'top 94%',
      y: 40,
      scale: 0.965,
      stagger: 0.08,
      duration: 0.78,
      onEnterExtra: () => animateChartDraw(1.05),
    })

    // Replace endless spin loop with scroll-scrubbed sculptural knot rotation
    if (sculptKnotRef.value) {
      g.fromTo(
        sculptKnotRef.value,
        { rotate: -26, y: 12 },
        {
          rotate: 26,
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: sculptKnotRef.value,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.85,
          },
        },
      )
    }
  })
})

onBeforeUnmount(() => {
  cleanupMotion?.()
  cleanupMotion = null
})
</script>
