<template>
  <section class="bg-white py-10 sm:py-16 px-4 sm:px-6">
    <div
      ref="elementRef"
      class="max-w-[1200px] mx-auto bg-[#F5F7FA] border border-[#EAECEF] rounded-[28px] sm:rounded-[40px] relative overflow-hidden py-16 sm:py-24 lg:py-28 px-5 sm:px-10"
    >
      <!-- Perimeter Floating Product UI Fragments (Desktop) -->
      <div
        class="pointer-events-none select-none hidden lg:block"
        aria-hidden="true"
      >
        <!-- Top-Left: RSVP Realtime Counter Pill -->
        <div
          :class="[
            'arch-reveal absolute left-8 xl:left-12 top-10 bg-white border border-[#EAECEF] rounded-2xl px-4 py-3 shadow-[0_14px_34px_-12px_rgba(17,19,21,0.1)] -rotate-3',
            isVisible ? 'translate-y-0 opacity-100' : '-translate-y-6 opacity-0',
          ]"
        >
          <div class="flex items-center gap-2.5">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <div>
              <p class="text-[10px] font-medium text-[#6B7280] uppercase tracking-wider">
                RSVP Terkonfirmasi
              </p>
              <p class="text-sm font-semibold text-[#111315] tabular-nums">284 / 310 Tamu</p>
            </div>
          </div>
        </div>

        <!-- Bottom-Left: Check-in Ticket -->
        <div
          :class="[
            'arch-reveal absolute left-10 xl:left-14 bottom-10 bg-white border border-[#EAECEF] rounded-2xl px-4 py-3 shadow-[0_14px_34px_-12px_rgba(17,19,21,0.1)] rotate-3',
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
          ]"
        >
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <i class="pi pi-qrcode text-xs"></i>
            </div>
            <div>
              <p class="text-xs font-semibold text-[#111315]">Check-in Meja VIP</p>
              <p class="text-[11px] text-emerald-600 font-medium">Layar Sapa Aktif</p>
            </div>
          </div>
        </div>

        <!-- Top-Right: Share Link Card -->
        <div
          :class="[
            'arch-reveal absolute right-8 xl:right-12 top-12 bg-white border border-[#EAECEF] rounded-2xl px-4 py-3 shadow-[0_14px_34px_-12px_rgba(17,19,21,0.1)] rotate-3',
            isVisible ? 'translate-y-0 opacity-100' : '-translate-y-6 opacity-0',
          ]"
        >
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-full bg-[#111315] text-white flex items-center justify-center text-xs font-medium">
              WA
            </div>
            <div>
              <p class="text-xs font-semibold text-[#111315]">Sebar Link Tamu</p>
              <p class="text-[11px] text-[#6B7280] font-mono">satuundangan.id/raka</p>
            </div>
          </div>
        </div>

        <!-- Bottom-Right: Wedding Planner Budget Chip -->
        <div
          :class="[
            'arch-reveal absolute right-10 xl:right-16 bottom-12 bg-white border border-[#EAECEF] rounded-2xl px-4 py-3 shadow-[0_14px_34px_-12px_rgba(17,19,21,0.1)] -rotate-3',
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
          ]"
        >
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-xl bg-orange-50 text-[#EA724E] flex items-center justify-center">
              <i class="pi pi-wallet text-xs"></i>
            </div>
            <div>
              <p class="text-[10px] font-medium text-[#6B7280]">Wedding Budget</p>
              <p class="text-sm font-semibold text-[#111315] tabular-nums">Rp 42.500.000</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Centerpiece Expressive Sentence with Inline Animated Tokens -->
      <div class="relative z-10 max-w-[760px] mx-auto text-center">
        <p class="text-xs font-medium text-[#2563EB] tracking-tight mb-5">
          Kenapa SatuUndangan Hadir
        </p>

        <h2
          class="font-display font-medium text-[26px] sm:text-[40px] lg:text-[46px] leading-[1.24] tracking-[-0.03em] text-[#111315]"
        >
          Misi kami membantu
          <span
            ref="counterRef"
            class="inline-flex items-center px-3 sm:px-4 py-1 rounded-full bg-white border border-[#EAECEF] text-[#2563EB] font-semibold text-[21px] sm:text-[31px] lg:text-[36px] leading-none align-middle tabular-nums shadow-[0_6px_18px_rgba(17,19,21,0.06)] mx-1"
          >
            {{ coupleCount }}rb+
          </span>
          pasangan merayakan
          <span
            class="inline-flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-[#EA724E] text-white align-middle shadow-[0_8px_18px_rgba(234,114,78,0.28)] mx-1 -rotate-6"
            aria-hidden="true"
          >
            <i class="pi pi-heart-fill text-sm sm:text-base"></i>
          </span>
          momen indah lebih rapi lewat undangan
          <span
            class="inline-block w-14 h-9 sm:w-20 sm:h-11 rounded-full overflow-hidden border-2 border-white shadow-[0_8px_18px_rgba(17,19,21,0.12)] align-middle mx-1"
          >
            <img
              src="https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=240&q=80"
              alt="Foto pasangan pengantin bahagia"
              width="80"
              height="44"
              loading="lazy"
              decoding="async"
              class="w-full h-full object-cover"
            />
          </span>
          digital modern.
        </h2>

        <p class="mt-6 text-sm sm:text-[15px] text-[#6B7280] max-w-lg mx-auto leading-relaxed">
          Tidak perlu cetak mahal atau repot mendata balasan chat. Kelola daftar tamu, amplop
          QRIS, hingga susunan acara pernikahan dalam satu platform ringan.
        </p>

        <!-- Compact Mobile UI Chips Row -->
        <div class="mt-8 grid grid-cols-2 gap-2.5 lg:hidden text-left">
          <div class="bg-white border border-[#EAECEF] rounded-2xl p-3 flex items-center gap-2.5">
            <span class="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
            <div class="min-w-0">
              <p class="text-[10px] text-[#6B7280]">RSVP Real-time</p>
              <p class="text-xs font-semibold text-[#111315] tabular-nums truncate">284 / 310 Tamu</p>
            </div>
          </div>
          <div class="bg-white border border-[#EAECEF] rounded-2xl p-3 flex items-center gap-2.5">
            <i class="pi pi-qrcode text-[#2563EB] text-xs shrink-0" aria-hidden="true"></i>
            <div class="min-w-0">
              <p class="text-[10px] text-[#6B7280]">Layar Sapa</p>
              <p class="text-xs font-semibold text-[#111315] truncate">Check-in QR</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useScrollReveal, useCountUp } from '@/composables/useScrollMotion'

const { elementRef, isVisible } = useScrollReveal({ threshold: 0.15 })
const { displayValue: coupleCount, triggerRef: counterRef } = useCountUp(5, {
  start: 1,
  duration: 950,
})
</script>
