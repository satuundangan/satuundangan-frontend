<template>
  <section class="bg-white py-16 sm:py-24 px-5 sm:px-6 border-t border-[#EAECEF]">
    <div ref="elementRef" class="max-w-[1200px] mx-auto">
      <!-- Outcrowd Two-Tone Kinetic Display Headline -->
      <div class="max-w-[920px]">
        <p class="text-xs font-medium text-[#2563EB] tracking-tight mb-4">
          Hasil &amp; Keandalan Platform
        </p>
        <h2
          class="font-display font-medium text-[30px] sm:text-[46px] lg:text-[54px] leading-[1.1] tracking-[-0.03em] text-[#B8BCC2]"
        >
          Merayakan ribuan momen bahagiamu
          <span class="text-[#111315]">secara cepat, rapi, dan bermakna.</span>
        </h2>
      </div>

      <!-- 3-Column Architectural Metrics Strip -->
      <div
        class="mt-12 sm:mt-14 bg-[#F7F8FA] border border-[#EAECEF] rounded-[28px] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-center"
      >
        <!-- Metric 1: Animated Circular Radial Progress SVG + Trophy Pill -->
        <div class="flex items-center gap-5 md:border-r md:border-[#EAECEF] md:pr-6">
          <div ref="gaugeTrigger" class="relative w-20 h-20 shrink-0 flex items-center justify-center">
            <svg class="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="#EAECEF"
                stroke-width="6"
              />
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="#2563EB"
                stroke-width="6"
                stroke-linecap="round"
                :stroke-dasharray="circumference"
                :stroke-dashoffset="dashOffset"
                class="transition-all duration-300"
              />
            </svg>
            <span
              class="absolute font-display font-semibold text-base text-[#111315] tabular-nums"
            >
              {{ satisfactionValue }}%
            </span>
          </div>

          <div class="min-w-0">
            <div
              class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[#EAECEF] text-[11px] font-medium text-[#111315] mb-1.5"
            >
              <i class="pi pi-star-fill text-[#EA724E] text-[10px]" aria-hidden="true"></i>
              <span>4.9 / 5.0 Ulasan</span>
            </div>
            <p class="font-display font-medium text-base text-[#111315]">
              Kepuasan Pasangan
            </p>
            <p class="text-xs text-[#6B7280] mt-0.5">
              Undangan cepat terbuka bahkan di jaringan seluler ramai.
            </p>
          </div>
        </div>

        <!-- Metric 2: Speed to Publish -->
        <div class="md:border-r md:border-[#EAECEF] md:pr-6">
          <p class="text-xs font-medium text-[#6B7280] mb-1">Waktu Siap Sebar</p>
          <p class="font-display font-semibold text-3xl sm:text-4xl text-[#111315] tracking-[-0.03em] tabular-nums">
            &lt;5 Menit
          </p>
          <p class="text-xs text-[#6B7280] mt-2 leading-relaxed">
            Isi nama mempelai, pilih musik latar, langsung pratinjau undangan gratis tanpa kartu
            kredit.
          </p>
        </div>

        <!-- Metric 3: Active Duration & Security -->
        <div>
          <p class="text-xs font-medium text-[#6B7280] mb-1">Masa Aktif &amp; Garansi</p>
          <p class="font-display font-semibold text-3xl sm:text-4xl text-[#111315] tracking-[-0.03em] tabular-nums">
            365+1 Hari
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
import { computed } from 'vue'
import { useScrollReveal, useCountUp } from '@/composables/useScrollMotion'

const { elementRef } = useScrollReveal({ threshold: 0.15 })
const { displayValue: satisfactionValue, triggerRef: gaugeTrigger } = useCountUp(98, {
  start: 45,
  duration: 1200,
})

const radius = 34
const circumference = 2 * Math.PI * radius
const dashOffset = computed(() => circumference * (1 - satisfactionValue.value / 100))
</script>
