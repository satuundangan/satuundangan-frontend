<template>
  <section ref="sectionRef" class="bg-white py-16 sm:py-24 px-5 sm:px-6 border-t border-[#EAECEF]">
    <div class="max-w-[1200px] mx-auto">
      <!-- Outcrowd Two-Tone Kinetic Display Headline -->
      <div class="max-w-[920px]">
        <h2
          ref="headlineRef"
          class="font-display font-medium text-[30px] sm:text-[46px] lg:text-[54px] leading-[1.1] tracking-[-0.03em] text-[#111315]"
        >
          <template v-for="(word, idx) in leadWords" :key="`lead-${idx}`">
            <span data-milestone-word class="inline-block text-[#B8BCC2]">{{ word }}</span>{{ ' ' }}
          </template>
          <template v-for="(word, idx) in accentWords" :key="`accent-${idx}`">
            <span data-milestone-word class="inline-block text-[#111315]">{{ word }}</span>{{ idx < accentWords.length - 1 ? ' ' : '' }}
          </template>
        </h2>
      </div>

      <!-- 2-Column Editorial Metrics Rule (flat, zero nested box clutter) -->
      <div
        ref="metricsStripRef"
        class="mt-12 sm:mt-14 pt-8 border-t border-[#EAECEF] grid grid-cols-1 md:grid-cols-2 gap-8 items-start"
      >
        <!-- Metric 1: Speed to Publish -->
        <div data-milestone-metric class="md:border-r md:border-[#EAECEF] md:pr-6">
          <p class="text-xs font-medium text-[#6B7280] mb-1">Waktu Siap Sebar</p>
          <p class="font-display font-semibold text-3xl sm:text-4xl text-[#111315] tracking-[-0.03em] tabular-nums">
            &lt;{{ speedMinutes }} Menit
          </p>
          <p class="text-xs text-[#6B7280] mt-2 leading-relaxed">
            Isi nama mempelai, pilih musik latar, langsung pratinjau undangan gratis tanpa kartu
            kredit.
          </p>
        </div>

        <!-- Metric 2: Active Duration & Security -->
        <div data-milestone-metric>
          <p class="text-xs font-medium text-[#6B7280] mb-1">Masa Aktif &amp; Garansi</p>
          <p class="font-display font-semibold text-3xl sm:text-4xl text-[#111315] tracking-[-0.03em] tabular-nums">
            {{ activeDays }}+1 Hari
          </p>
          <p class="text-xs text-[#6B7280] mt-2 leading-relaxed">
            Aktif 1 tahun penuh dengan aktivasi instan resmi via payment gateway berizin Bank
            Indonesia.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { createLandingMotion, revealOnScroll } from '@/utils/landingMotion'

const sectionRef = ref(null)
const headlineRef = ref(null)
const metricsStripRef = ref(null)

const leadWords = ['Merayakan', 'momen', 'bahagiamu']
const accentWords = ['tanpa', 'repot', 'cetak', 'dan', 'rekap', 'manual.']

const speedMinutes = ref(5)
const activeDays = ref(365)
let cleanupMotion = null

onMounted(() => {
  cleanupMotion = createLandingMotion(sectionRef.value, ({ gsap: g, root }) => {
    const q = g.utils.selector(root)

    revealOnScroll(q('[data-milestone-head]'), {
      trigger: root,
      start: 'top 92%',
      y: 18,
      duration: 0.6,
    })

    // Scroll-scrubbed editorial ink fill across the two-tone headline words
    const words = q('[data-milestone-word]')
    if (words.length && headlineRef.value) {
      g.fromTo(
        words,
        { color: '#B8BCC2' },
        {
          color: '#111315',
          stagger: 0.14,
          ease: 'none',
          scrollTrigger: {
            trigger: headlineRef.value,
            start: 'top 86%',
            end: 'top 42%',
            scrub: 0.55,
          },
        },
      )
    }

    revealOnScroll(q('[data-milestone-metric]'), {
      trigger: metricsStripRef.value || root,
      start: 'top 92%',
      y: 28,
      stagger: 0.14,
      duration: 0.72,
      onEnterExtra: () => {
        const counter = { min: 1, days: 60 }
        g.to(counter, {
          min: 5,
          days: 365,
          duration: 1.05,
          ease: 'power2.out',
          onUpdate: () => {
            speedMinutes.value = Math.round(counter.min)
            activeDays.value = Math.round(counter.days)
          },
          onComplete: () => {
            speedMinutes.value = 5
            activeDays.value = 365
          },
        })
      },
    })
  })
})

onBeforeUnmount(() => {
  cleanupMotion?.()
  cleanupMotion = null
})
</script>
