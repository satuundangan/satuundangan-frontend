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
          Merayakan momen bahagiamu
          <span class="text-[#111315]">secara cepat, rapi, dan bermakna.</span>
        </h2>
      </div>

      <!-- 2-Column Architectural Metrics Strip -->
      <div
        class="mt-12 sm:mt-14 bg-[#F7F8FA] border border-[#EAECEF] rounded-[28px] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-center"
      >
        <!-- Metric 1: Speed to Publish -->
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

        <!-- Metric 2: Active Duration & Security -->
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
import { useScrollReveal } from '@/composables/useScrollMotion'

const { elementRef } = useScrollReveal({ threshold: 0.15 })
</script>
