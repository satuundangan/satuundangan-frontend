<template>
  <section
    id="features"
    ref="sectionRef"
    class="bg-[#F7F8FA] border-b border-[#EAECEF] scroll-mt-20"
  >
    <div
      ref="pinWrapRef"
      class="max-w-[1200px] mx-auto px-5 sm:px-6 py-16 sm:py-24 lg:min-h-[100dvh] lg:py-16 lg:flex lg:items-center"
    >
      <div class="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <!-- Left Column: Editorial Narrative + 3 Scroll-Synchronized Chapters -->
        <div class="lg:col-span-6 space-y-8">
          <div>
            <h2
              class="font-display font-medium text-[30px] sm:text-[42px] leading-[1.1] tracking-[-0.03em] text-[#111315]"
            >
              Satu tautan, rapi dari sampul sampai hari H.
            </h2>
            <p class="mt-4 text-sm sm:text-base text-[#6B7280] max-w-lg leading-relaxed">
              Gulir untuk melihat langsung apa yang dialami tamu saat membuka undangan digital
              SatuUndangan di ponsel mereka.
            </p>
          </div>

          <!-- Mobile / Tablet Chapter Tabs (<1024px) -->
          <div
            class="flex lg:hidden items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
            role="tablist"
            aria-label="Tahapan pengalaman tamu undangan"
          >
            <button
              v-for="(step, idx) in chapters"
              :key="step.id"
              type="button"
              role="tab"
              :aria-selected="activeStep === idx"
              @click="selectStep(idx)"
              :class="[
                'whitespace-nowrap px-4 py-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]',
                activeStep === idx
                  ? 'bg-[#111315] text-white border-[#111315]'
                  : 'bg-white text-[#6B7280] border-[#EAECEF] hover:border-[#111315] hover:text-[#111315]',
              ]"
            >
              {{ step.num }} · {{ step.shortLabel }}
            </button>
          </div>

          <!-- Desktop Vertical Chapter List with Scrubbed Progress Rail -->
          <div class="hidden lg:block relative pl-6 border-l border-[#D8DCE3] space-y-7">
            <div
              ref="railFillRef"
              class="pointer-events-none absolute -left-[1.5px] top-0 w-[3px] h-full bg-[#2563EB] origin-top scale-y-0"
              aria-hidden="true"
            ></div>

            <button
              v-for="(step, idx) in chapters"
              :key="step.id"
              type="button"
              @click="selectStep(idx)"
              :class="[
                'block w-full text-left transition-all duration-300 cursor-pointer rounded-xl p-3 -ml-3 focus-visible:outline-2 focus-visible:outline-[#2563EB]',
                activeStep === idx ? 'opacity-100 bg-white border border-[#EAECEF]' : 'opacity-50 hover:opacity-80 border border-transparent',
              ]"
            >
              <div class="flex items-baseline gap-3">
                <span
                  class="font-display text-xs font-semibold tabular-nums"
                  :class="activeStep === idx ? 'text-[#2563EB]' : 'text-[#6B7280]'"
                >
                  {{ step.num }}
                </span>
                <div>
                  <h3 class="font-display font-medium text-lg text-[#111315] tracking-[-0.015em]">
                    {{ step.title }}
                  </h3>
                  <p class="mt-1.5 text-sm text-[#6B7280] leading-relaxed">
                    {{ step.description }}
                  </p>
                </div>
              </div>
            </button>
          </div>

          <!-- Active Chapter Description for Mobile/Tablet -->
          <div class="lg:hidden bg-white border border-[#EAECEF] rounded-2xl p-5">
            <p class="text-xs font-semibold text-[#2563EB] tabular-nums mb-1">
              {{ chapters[activeStep].num }}
            </p>
            <h3 class="font-display font-medium text-lg text-[#111315]">
              {{ chapters[activeStep].title }}
            </h3>
            <p class="mt-1.5 text-sm text-[#6B7280] leading-relaxed">
              {{ chapters[activeStep].description }}
            </p>
          </div>
        </div>

        <!-- Right Column: Live Interactive Smartphone Frame Scrubbed 1:1 by Scroll -->
        <div class="lg:col-span-6 flex justify-center">
          <div class="relative w-full max-w-[310px] sm:max-w-[330px]">
            <!-- Architectural Phone Shell -->
            <div
              class="relative bg-[#111315] rounded-[40px] p-2.5 shadow-[0_30px_70px_-24px_rgba(17,19,21,0.35)] border border-[#23272E]"
            >
              <!-- Speaker Notch -->
              <div
                class="w-24 h-5 bg-[#111315] rounded-b-2xl mx-auto absolute top-2.5 left-1/2 -translate-x-1/2 z-40"
                aria-hidden="true"
              ></div>

              <!-- Inner Viewport Screen -->
              <div class="relative aspect-[9/17.5] rounded-[31px] overflow-hidden bg-white">
                <!-- SCREEN 3 (Bottom Layer, z-10): Check-in QR & Layar Sapa -->
                <div
                  ref="screenQrRef"
                  class="absolute inset-0 z-10 bg-[#111315] text-white p-6 pt-12 flex flex-col justify-between"
                >
                  <div>
                    <p class="text-[10px] uppercase tracking-[0.16em] text-[#93C5FD] font-medium">
                      Meja Penerima Tamu · Contoh
                    </p>
                    <h4 class="font-display text-xl font-medium mt-1.5 leading-snug">
                      Check-in QR &amp; Layar Sapa
                    </h4>
                  </div>

                  <div class="bg-white/5 border border-white/15 rounded-2xl p-5 text-center relative overflow-hidden">
                    <div
                      ref="scanBeamRef"
                      class="pointer-events-none absolute inset-x-4 top-5 h-0.5 bg-[#60A5FA] opacity-0"
                      aria-hidden="true"
                    ></div>
                    <div class="w-24 h-24 mx-auto rounded-xl bg-white p-2.5 flex items-center justify-center text-[#111315]">
                      <i class="pi pi-qrcode text-5xl" aria-hidden="true"></i>
                    </div>
                    <p class="mt-3 text-xs font-medium text-white">
                      {{ sampleCheckinLabel }}
                    </p>
                    <p class="text-[11px] text-white/65 mt-0.5">
                      {{ sampleCheckinNote }}
                    </p>
                  </div>

                  <button
                    type="button"
                    @click="simulateScan"
                    class="w-full py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  >
                    Simulasi Pindai QR
                  </button>
                </div>

                <!-- SCREEN 2 (Middle Layer, z-20): RSVP & Amplop QRIS -->
                <div
                  ref="screenRsvpRef"
                  class="absolute inset-0 z-20 bg-[#F7F8FA] text-[#111315] p-5 pt-12 flex flex-col justify-between will-change-transform"
                >
                  <div>
                    <p class="text-[10px] uppercase tracking-[0.14em] text-[#2563EB] font-semibold">
                      Contoh Tampilan Dalam
                    </p>
                    <h4 class="font-serif text-xl font-semibold text-[#111315] mt-1">
                      {{ displayCouple }}
                    </h4>
                    <p class="text-[11px] text-[#6B7280] mt-0.5">
                      Akad Nikah &amp; Resepsi · Peta Google Maps
                    </p>
                  </div>

                  <!-- Interactive RSVP Demo -->
                  <div class="space-y-3">
                    <div class="bg-white border border-[#EAECEF] rounded-2xl p-4">
                      <p class="text-xs font-semibold text-[#111315] mb-2.5">
                        Konfirmasi Kehadiran
                      </p>
                      <div class="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          @click="rsvpChoice = 'hadir'"
                          :class="[
                            'py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer',
                            rsvpChoice === 'hadir'
                              ? 'bg-[#111315] text-white border-[#111315]'
                              : 'bg-[#F7F8FA] text-[#6B7280] border-[#EAECEF]',
                          ]"
                        >
                          Akan Hadir
                        </button>
                        <button
                          type="button"
                          @click="rsvpChoice = 'tidak'"
                          :class="[
                            'py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer',
                            rsvpChoice === 'tidak'
                              ? 'bg-[#111315] text-white border-[#111315]'
                              : 'bg-[#F7F8FA] text-[#6B7280] border-[#EAECEF]',
                          ]"
                        >
                          Berhalangan
                        </button>
                      </div>
                      <p class="text-[11px] text-[#6B7280] mt-2">
                        {{ rsvpChoice === 'hadir' ? 'Status contoh: Hadir tercatat di dashboard.' : 'Status contoh: Ucapan doa tetap terkirim.' }}
                      </p>
                    </div>

                    <div class="bg-white border border-[#EAECEF] rounded-2xl p-4 flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <p class="text-xs font-semibold text-[#111315]">Amplop Digital &amp; QRIS</p>
                        <p class="text-[11px] text-[#6B7280] truncate">BCA / Mandiri / QRIS</p>
                      </div>
                      <button
                        type="button"
                        @click="copySampleBank"
                        class="px-3 py-1.5 rounded-lg bg-[#EFF6FF] text-[#2563EB] text-[11px] font-semibold shrink-0 cursor-pointer hover:bg-[#DBEAFE] transition-colors"
                      >
                        {{ copiedBank ? 'Tersalin' : 'Salin Contoh' }}
                      </button>
                    </div>
                  </div>

                  <p class="text-[10px] text-center text-[#6B7280]">
                    Seluruh isi dapat diubah kapan saja dari Studio.
                  </p>
                </div>

                <!-- SCREEN 1 (Top Curtain Layer, z-30): Sampul Undangan -->
                <div
                  ref="screenCoverRef"
                  class="absolute inset-0 z-30 bg-[#1B221E] text-white flex flex-col justify-between p-6 pt-12 overflow-hidden will-change-transform"
                >
                  <img
                    src="/assets/templates/elysian-parallax.webp?v=20261207a"
                    alt="Latar contoh sampul undangan digital"
                    width="320"
                    height="560"
                    loading="lazy"
                    decoding="async"
                    class="absolute inset-0 w-full h-full object-cover object-top opacity-40 pointer-events-none"
                  />
                  <div
                    class="absolute inset-0 bg-gradient-to-b from-[#111315]/75 via-[#111315]/55 to-[#111315]/95 pointer-events-none"
                    aria-hidden="true"
                  ></div>

                  <div class="relative z-10 text-center">
                    <p class="text-[10px] uppercase tracking-[0.2em] text-white/75">
                      The Wedding Of
                    </p>
                    <h4 class="font-serif text-2xl font-semibold text-white mt-2 leading-tight">
                      {{ displayCouple }}
                    </h4>
                  </div>

                  <div class="relative z-10 text-center space-y-3">
                    <div class="bg-white/10 backdrop-blur-xs border border-white/20 rounded-2xl px-4 py-3">
                      <p class="text-[10px] text-white/75">Kepada Yth.</p>
                      <p class="text-sm font-medium text-white mt-0.5">[Nama Tamu Anda]</p>
                    </div>
                    <button
                      type="button"
                      @click="selectStep(1)"
                      class="w-full py-2.5 rounded-xl bg-white text-[#111315] hover:bg-[#F7F8FA] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Buka Undangan
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { gsap, createLandingMotion, prefersReducedMotion } from '@/utils/landingMotion'

const props = defineProps({
  coupleName: {
    type: String,
    default: '',
  },
})

const displayCouple = computed(() => props.coupleName.trim() || 'Raka & Nadya')

const chapters = [
  {
    id: 'cover',
    num: '01',
    shortLabel: 'Sampul Tamu',
    title: 'Sampul langsung menyapa nama tiap tamu',
    description:
      'Setiap tamu menerima tautan personal dengan nama mereka tercantum di sampul depan, lengkap dengan musik latar dan foto pasangan.',
  },
  {
    id: 'rsvp',
    num: '02',
    shortLabel: 'RSVP & QRIS',
    title: 'Konfirmasi hadir, peta lokasi, dan amplop QRIS',
    description:
      'Tamu mengisi kehadiran dan ucapan doa langsung dari undangan. Rekap jumlah tamu dan amplop digital otomatis rapi di dashboard.',
  },
  {
    id: 'checkin',
    num: '03',
    shortLabel: 'Check-in QR',
    title: 'Buku tamu QR dan layar sapa saat resepsi',
    description:
      'Meja penerima tamu cukup memindai kode QR tiap tamu tanpa menulis ulang buku manual, langsung terhubung ke layar sapa acara.',
  },
]

const sectionRef = ref(null)
const pinWrapRef = ref(null)
const railFillRef = ref(null)
const screenCoverRef = ref(null)
const screenRsvpRef = ref(null)
const screenQrRef = ref(null)
const scanBeamRef = ref(null)

const activeStep = ref(0)
const rsvpChoice = ref('hadir')
const copiedBank = ref(false)
const scanCount = ref(0)

const sampleCheckinLabel = computed(() =>
  scanCount.value % 2 === 0 ? 'Tamu Contoh 01' : 'Tamu Contoh 02',
)
const sampleCheckinNote = computed(() =>
  scanCount.value % 2 === 0 ? 'Status: Siap dipindai di meja tamu' : 'Status: Check-in contoh berhasil',
)

let cleanupMotion = null
let activePinTrigger = null

function copySampleBank() {
  copiedBank.value = true
  setTimeout(() => {
    copiedBank.value = false
  }, 1500)
}

function simulateScan() {
  scanCount.value += 1
  if (prefersReducedMotion() || !scanBeamRef.value) return
  gsap.fromTo(
    scanBeamRef.value,
    { y: 0, opacity: 1 },
    { y: 92, opacity: 0, duration: 0.65, ease: 'power2.inOut', overwrite: 'auto' },
  )
}

function applyStepVisuals(idx) {
  if (!screenCoverRef.value || !screenRsvpRef.value) return
  const dur = prefersReducedMotion() ? 0 : 0.55
  gsap.to(screenCoverRef.value, {
    yPercent: idx >= 1 ? -104 : 0,
    duration: dur,
    ease: 'power3.inOut',
    overwrite: 'auto',
  })
  gsap.to(screenRsvpRef.value, {
    yPercent: idx >= 2 ? -104 : 0,
    duration: dur,
    ease: 'power3.inOut',
    overwrite: 'auto',
  })
}

function selectStep(idx) {
  activeStep.value = idx
  if (activePinTrigger && window.innerWidth >= 1024 && !prefersReducedMotion()) {
    const targetProgress = idx === 0 ? 0.05 : idx === 1 ? 0.5 : 0.92
    const targetScroll =
      activePinTrigger.start + (activePinTrigger.end - activePinTrigger.start) * targetProgress
    window.scrollTo({ top: targetScroll, behavior: 'smooth' })
  } else {
    applyStepVisuals(idx)
  }
}

onMounted(() => {
  cleanupMotion = createLandingMotion(sectionRef.value, ({ gsap: g, isDesktop }) => {
    if (!isDesktop || !pinWrapRef.value || !screenCoverRef.value || !screenRsvpRef.value) {
      applyStepVisuals(activeStep.value)
      return
    }

    const tl = g.timeline({
      scrollTrigger: {
        trigger: pinWrapRef.value,
        start: 'top top',
        end: '+=190%',
        pin: true,
        scrub: 0.65,
        anticipatePin: 1,
        onUpdate: (self) => {
          const p = self.progress
          activeStep.value = p < 0.34 ? 0 : p < 0.72 ? 1 : 2
        },
      },
    })

    activePinTrigger = tl.scrollTrigger

    // 0 -> 1 progress rail fill
    if (railFillRef.value) {
      tl.fromTo(railFillRef.value, { scaleY: 0.15 }, { scaleY: 1, ease: 'none', duration: 1 }, 0)
    }

    // Chapter 1 -> Chapter 2: Cover lifts up like opening an envelope/curtain
    tl.to(
      screenCoverRef.value,
      { yPercent: -104, borderRadius: '0 0 28px 28px', ease: 'power2.inOut', duration: 0.36 },
      0.16,
    )

    // Chapter 2 -> Chapter 3: RSVP screen glides up revealing QR Check-in screen
    tl.to(
      screenRsvpRef.value,
      { yPercent: -104, borderRadius: '0 0 28px 28px', ease: 'power2.inOut', duration: 0.36 },
      0.56,
    )
  })
})

onBeforeUnmount(() => {
  activePinTrigger = null
  cleanupMotion?.()
  cleanupMotion = null
})
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
