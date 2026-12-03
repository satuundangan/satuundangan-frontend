<template>
  <section
    class="relative bg-white pt-28 pb-12 sm:pt-36 sm:pb-16 overflow-x-clip border-b border-[#EAECEF]"
  >
    <!-- Layered 3D Architectural Claymorphic Flanking Objects (Desktop & Tablet) -->
    <div
      class="pointer-events-none select-none hidden md:block absolute inset-0 max-w-[1400px] mx-auto overflow-visible"
      aria-hidden="true"
    >
      <!-- Left Flank Depth Layers -->
      <div
        class="absolute -left-10 lg:-left-6 top-20 w-28 lg:w-36 h-28 lg:h-36 animate-arch-float-slow"
      >
        <Sculpture3D variant="torus" tone="porcelain" :blurred="true" />
      </div>
      <div
        class="absolute left-4 lg:left-16 top-52 w-28 lg:w-40 h-28 lg:h-40 animate-arch-float"
      >
        <Sculpture3D variant="cross" tone="coral" />
      </div>
      <div
        class="hidden lg:block absolute left-20 xl:left-32 bottom-28 w-24 xl:w-28 h-24 xl:h-28 animate-arch-float-delayed"
      >
        <Sculpture3D variant="sphere" tone="porcelain" />
      </div>

      <!-- Right Flank Focal Architectural Cluster -->
      <div
        class="hidden lg:block absolute right-24 xl:right-36 top-16 w-20 xl:w-24 h-20 xl:h-24 animate-arch-float-delayed"
      >
        <Sculpture3D variant="sphere" tone="porcelain" :blurred="true" />
      </div>
      <div
        class="absolute right-2 lg:right-12 top-32 w-36 lg:w-48 h-36 lg:h-48 animate-arch-float"
      >
        <Sculpture3D variant="arch" tone="cobalt" />
      </div>
      <div
        class="absolute -right-6 lg:right-6 bottom-24 w-28 lg:w-36 h-28 lg:h-36 animate-arch-float-slow"
      >
        <Sculpture3D variant="capsule" tone="porcelain" />
      </div>
    </div>

    <!-- Centered Editorial Composition -->
    <div class="relative z-10 max-w-4xl mx-auto px-5 sm:px-6 text-center">
      <!-- Architectural Pill Tag -->
      <div
        class="inline-flex items-center gap-2 bg-[#F7F8FA] border border-[#EAECEF] rounded-full px-4 py-1.5 mb-7 sm:mb-8"
      >
        <span class="w-1.5 h-1.5 rounded-full bg-[#2563EB]" aria-hidden="true"></span>
        <span class="text-xs font-medium text-[#6B7280] tracking-tight">
          Platform Undangan Digital &amp; Wedding Hub
        </span>
      </div>

      <!-- Monumental Sentence-Case Display Heading -->
      <h1
        class="font-display font-medium text-[36px] sm:text-[54px] lg:text-[66px] leading-[1.07] tracking-[-0.03em] text-[#111315] max-w-[780px] mx-auto"
      >
        Rayakan hari bahagiamu dengan undangan berkelas.
      </h1>

      <!-- Calm Editorial Subtitle -->
      <p
        class="mt-5 sm:mt-6 text-[#6B7280] text-base sm:text-[17px] leading-[1.6] max-w-[540px] mx-auto font-normal"
      >
        Rancang dan bagikan undangan pernikahan digital yang rapi dalam 5 menit. Coba edit gratis
        sepuasnya, bayar hanya saat siap sebar.
      </p>

      <!-- Signature Integrated Pill Action Form -->
      <form
        @submit.prevent="submitHero"
        class="mt-8 sm:mt-10 max-w-[500px] mx-auto bg-[#F7F8FA] border border-[#EAECEF] focus-within:border-[#2563EB] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#2563EB]/10 rounded-full p-1.5 pl-5 flex items-center gap-2 shadow-[0_8px_24px_rgba(17,19,21,0.04)] transition-all duration-200"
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
          class="bg-[#111315] hover:bg-[#2563EB] text-white text-xs sm:text-sm font-medium px-5 sm:px-6 py-3 rounded-full shrink-0 transition-colors duration-200 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <span>Buat Gratis</span>
          <i class="pi pi-arrow-right text-[11px]" aria-hidden="true"></i>
        </button>
      </form>

      <!-- Secondary Architectural Navigation & Trust Micro-Copy -->
      <div class="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 text-xs">
        <a
          href="#templates"
          class="inline-flex items-center gap-1.5 font-medium text-[#111315] hover:text-[#2563EB] transition-colors"
        >
          <span>Lihat 35+ katalog desain</span>
          <i class="pi pi-arrow-down-right text-[11px]" aria-hidden="true"></i>
        </a>
        <span class="hidden sm:inline text-[#D1D5DB]" aria-hidden="true">•</span>
        <span class="text-[#8A909A] tabular-nums">
          Dipercaya 5.000+ pasangan · Aktif 365+1 hari
        </span>
      </div>
    </div>

    <!-- Bottom Monochrome Trust / Capability Strip -->
    <div class="relative z-10 max-w-5xl mx-auto px-5 sm:px-6 mt-14 sm:mt-20 pt-8 border-t border-[#EAECEF]">
      <div
        class="flex flex-wrap items-center justify-center sm:justify-between gap-x-8 gap-y-4 text-[#8A909A]"
      >
        <div
          v-for="item in trustCapabilities"
          :key="item.label"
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
import { ref } from 'vue'
import Sculpture3D from '@/components/landing/Sculpture3D.vue'

const emit = defineEmits(['create-invitation'])

const coupleNameInput = ref('')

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
</script>

<style scoped>
@keyframes archFloat {
  0%,
  100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, -10px, 0);
  }
}

.animate-arch-float {
  animation: archFloat 6s ease-in-out infinite;
}

.animate-arch-float-slow {
  animation: archFloat 8s ease-in-out infinite 0.8s;
}

.animate-arch-float-delayed {
  animation: archFloat 7s ease-in-out infinite 1.6s;
}

@media (prefers-reduced-motion: reduce) {
  .animate-arch-float,
  .animate-arch-float-slow,
  .animate-arch-float-delayed {
    animation: none !important;
  }
}
</style>
