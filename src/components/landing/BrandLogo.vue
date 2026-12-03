<template>
  <span class="inline-flex items-center gap-2.5 select-none">
    <!-- Minimalist Architectural Interlocking Rings Emblem -->
    <svg
      :class="sizeClass"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="10"
        :fill="variant === 'dark' ? '#1E2126' : '#F7F8FA'"
        :stroke="variant === 'dark' ? '#2E333B' : '#EAECEF'"
        stroke-width="1"
      />
      <!-- Primary Architectural Ring -->
      <circle
        cx="14.5"
        cy="18.5"
        r="6.25"
        :stroke="variant === 'dark' ? '#FFFFFF' : '#111315'"
        stroke-width="2"
      />
      <!-- Secondary Interlocking Ring in Royal Cobalt -->
      <circle
        cx="21.5"
        cy="17.5"
        r="6.25"
        stroke="#2563EB"
        stroke-width="2"
      />
      <!-- Micro Coral Spark Accent -->
      <circle cx="24.5" cy="11.5" r="1.75" fill="#EA724E" />
    </svg>

    <span v-if="showWordmark" class="inline-flex items-baseline tracking-[-0.025em]">
      <span
        :class="[
          'font-display font-semibold text-base sm:text-[17px]',
          variant === 'dark' ? 'text-white' : 'text-[#111315]',
        ]"
      >
        SatuUndangan
      </span>
      <span class="text-xs font-medium text-[#2563EB] ml-0.5">.id</span>
    </span>
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'light', // 'light' | 'dark'
  },
  size: {
    type: String,
    default: 'md', // 'sm' | 'md' | 'lg'
  },
  showWordmark: {
    type: Boolean,
    default: true,
  },
})

const sizeClass = computed(() => {
  if (props.size === 'sm') return 'w-7 h-7 shrink-0'
  if (props.size === 'lg') return 'w-10 h-10 shrink-0'
  return 'w-8 h-8 shrink-0'
})
</script>
