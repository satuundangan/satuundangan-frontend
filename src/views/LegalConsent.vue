<template>
  <div class="min-h-screen bg-surface flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 text-black">
    <div class="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl space-y-8 border border-border-subtle">
      <div class="text-center">
        <div class="mx-auto h-14 w-14 bg-surface border border-border-subtle rounded-xl flex items-center justify-center text-[#2563EB] text-2xl mb-4">
          <i class="fa-solid fa-scale-balanced"></i>
        </div>
        <h2 class="text-3xl font-extrabold text-cobalt">
          Persetujuan Hukum
        </h2>
        <p class="mt-2 text-sm text-ink-muted">
          Satu langkah lagi untuk memulai. Silakan setujui dokumen hukum kami untuk melindungi data Anda.
        </p>
      </div>

      <div class="space-y-6">
        <div class="bg-surface p-4 rounded-lg border border-border-subtle">
          <div class="flex items-start">
            <div class="flex items-center h-5">
              <input id="tos" v-model="agreedToTos" type="checkbox" class="focus:ring-cobalt h-4 w-4 text-cobalt border-border-subtle rounded accent-cobalt">
            </div>
            <div class="ml-3 text-sm">
              <label for="tos" class="font-medium text-ink-muted">Syarat & Ketentuan (v2026.1)</label>
              <p class="text-ink-muted">Saya telah membaca dan menyetujui 
                <router-link to="/terms" target="_blank" class="text-cobalt hover:underline">Syarat dan Ketentuan</router-link>
              </p>
            </div>
          </div>
        </div>

        <div class="bg-surface p-4 rounded-lg border border-border-subtle">
          <div class="flex items-start">
            <div class="flex items-center h-5">
              <input id="privacy" v-model="agreedToPrivacy" type="checkbox" class="focus:ring-cobalt h-4 w-4 text-cobalt border-border-subtle rounded accent-cobalt">
            </div>
            <div class="ml-3 text-sm">
              <label for="privacy" class="font-medium text-ink-muted">Kebijakan Privasi (v2026.1)</label>
              <p class="text-ink-muted">Saya menyetujui bagaimana data saya dikelola sesuai 
                <router-link to="/privacy" target="_blank" class="text-cobalt hover:underline">Kebijakan Privasi</router-link>
              </p>
            </div>
          </div>
        </div>

        <p class="text-[11px] text-ink-muted leading-relaxed">
          Persetujuan ini dicatat aman untuk melindungi privasi dan keamanan akunmu sesuai peraturan
          yang berlaku.
        </p>

        <button 
          @click="submitConsent"
          :disabled="!agreedToTos || !agreedToPrivacy || loading"
          class="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-full text-white bg-cobalt hover:bg-cobalt/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cobalt disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
        >
          <span v-if="loading" class="flex items-center gap-2">
            <svg class="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
            </svg>
            Memproses...
          </span>
          <span v-else>{{ continueLabel }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { analytics } from '@/api/analytics'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const toast = useToast()

const agreedToTos = ref(false)
const agreedToPrivacy = ref(false)
const loading = ref(false)

const safeRedirectTarget = computed(() => {
  const fromQuery = typeof route.query.redirect === 'string' ? route.query.redirect : ''
  const fromStorage = typeof localStorage !== 'undefined' ? localStorage.getItem('redirect_after_login') || '' : ''
  const candidate = fromQuery || fromStorage
  if (candidate && candidate.startsWith('/') && !candidate.startsWith('//') && candidate !== '/legal-consent') {
    return candidate
  }
  return ''
})

const continueLabel = computed(() =>
  safeRedirectTarget.value ? 'Setuju & Lanjutkan' : 'Setuju & Lanjut ke Dashboard',
)

const submitConsent = async () => {
  loading.value = true
  try {
    await auth.recordConsent({
      tos_version: 'v2026.1',
      privacy_version: 'v2026.1'
    })

    analytics.trackAction('Legal Consent - Accepted')
    toast.success('Persetujuan berhasil dicatat!')
    const target = safeRedirectTarget.value
    if (target) {
      localStorage.removeItem('redirect_after_login')
      router.push(target)
    } else {
      router.push({ name: 'dashboard' })
    }

  } catch (error) {
    analytics.trackAction('Legal Consent - Failed', { error_code: 'consent_error' })
    toast.error('Gagal mencatat persetujuan. Silakan coba lagi.')
    console.error(error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  analytics.trackAction('Legal Consent - Viewed')
})
</script>
