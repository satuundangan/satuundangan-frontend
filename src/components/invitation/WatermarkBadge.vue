<template>
  <div v-if="isVisible" class="watermark-footer-wrapper mt-8 mb-16 sm:mb-8 text-center select-none px-4">
    <a
      :href="targetUrl"
      target="_blank"
      rel="noopener noreferrer"
      @click="handleWatermarkClick"
      class="watermark-link inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2.5 min-h-[44px] px-4 py-2 rounded-2xl border text-[11px] md:text-xs transition-all duration-300 group cursor-pointer font-medium tracking-wide"
      :class="variantClasses"
      title="Buat Undangan Pernikahan Digital di SatuUndangan.id"
    >
      <span class="inline-flex items-center gap-1.5">
        <span class="opacity-75">Dibuat dengan</span>
        <span class="font-bold underline decoration-1 underline-offset-4 group-hover:opacity-100 transition-opacity">
          SatuUndangan.id
        </span>
      </span>
      <span
        class="hidden sm:inline opacity-35"
        aria-hidden="true"
      >·</span>
      <span class="inline-flex items-center gap-1 font-semibold opacity-90 group-hover:opacity-100">
        <span>Buat undangan seperti ini, gratis</span>
        <i
          class="fa-solid fa-arrow-up-right-from-square text-[9px] opacity-60 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        ></i>
      </span>
    </a>
  </div>
</template>

<script setup>
import { computed, inject, unref } from 'vue'
import { analytics } from '@/api/analytics'

const props = defineProps({
  variant: {
    type: String,
    default: 'dark', // 'dark' | 'light' | 'gold' | 'neon'
    validator: (v) => ['dark', 'light', 'gold', 'neon'].includes(v),
  },
  referralCode: {
    type: String,
    default: '',
  },
  forceShow: {
    type: Boolean,
    default: false,
  },
  templateSlug: {
    type: String,
    default: '',
  },
})

const injectedShowBranding = inject('showBranding', null)
const injectedTemplateSlug = inject('templateSlug', null)
const injectedPackage = inject('invitationPackage', null)

const isVisible = computed(() => {
  if (props.forceShow) return true
  const branding = unref(injectedShowBranding)
  if (branding !== null && branding !== undefined) {
    return Boolean(branding)
  }
  return true
})

const resolvedTemplateSlug = computed(() => {
  const raw = props.templateSlug || unref(injectedTemplateSlug) || ''
  return String(raw).trim().toLowerCase()
})

const targetUrl = computed(() => {
  const slug = resolvedTemplateSlug.value
  const base = slug
    ? `https://www.satuundangan.id/demo/${encodeURIComponent(slug)}`
    : 'https://www.satuundangan.id/'
  const params = new URLSearchParams({
    utm_source: 'invitation_watermark',
    utm_medium: 'viral_footer',
    utm_campaign: 'guest_referral',
  })
  if (slug) {
    params.set('utm_content', slug)
  }
  if (props.referralCode) {
    params.set('ref', props.referralCode)
  }
  return `${base}?${params.toString()}`
})

function handleWatermarkClick() {
  const slug = resolvedTemplateSlug.value
  const pkg = String(unref(injectedPackage) || 'basic')
  analytics.trackAction('Watermark - Clicked', {
    source: 'invitation_watermark',
    cta_target: slug ? 'demo_template' : 'home',
    ...(slug ? { recommended_template: slug } : {}),
    package: pkg,
    utm_source: 'invitation_watermark',
    utm_medium: 'viral_footer',
    utm_campaign: 'guest_referral',
  })
}

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'light':
      return 'text-slate-500 hover:text-slate-900 decoration-slate-400 border-slate-300/70 bg-white/75 hover:bg-white'
    case 'gold':
      return 'text-[#d6b18a]/75 hover:text-[#f3ddb3] decoration-[#d6b18a]/50 border-[#d6b18a]/30 bg-black/20 hover:bg-black/35'
    case 'neon':
      return 'text-cyan-400/80 hover:text-cyan-300 decoration-cyan-500/50 border-cyan-400/35 bg-slate-950/50 hover:bg-slate-950/75'
    case 'dark':
    default:
      return 'text-gray-400 hover:text-white decoration-gray-500 border-white/15 bg-white/5 hover:bg-white/10'
  }
})
</script>

<style scoped>
.watermark-link {
  text-decoration: none;
}
</style>
