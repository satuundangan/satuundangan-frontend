<template>
  <Teleport to="body">
    <transition name="fade">
      <div
        v-if="show"
        role="dialog"
        aria-modal="true"
        :aria-label="mobileTitle"
        class="fixed inset-0 z-[8888] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 h-screen w-screen"
      >
        <div
          class="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row relative animate-scale-up max-h-[90vh] md:max-h-[800px]"
        >
          <!-- Close Button -->
          <button
            type="button"
            @click="$emit('close')"
            aria-label="Tutup jendela masuk"
            class="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#F7F8FA] hover:bg-[#EAECEF] border border-[#EAECEF] text-[#111315] flex items-center justify-center transition-colors cursor-pointer"
          >
            <i class="pi pi-times text-xs" aria-hidden="true"></i>
          </button>

          <!-- Left Side: Image/Brand (Hidden on Mobile) -->
          <div
            class="hidden md:flex md:w-5/12 bg-cobalt relative flex-col justify-between p-10 text-white overflow-hidden"
          >
            <!-- Background Pattern/Image -->
            <div class="absolute inset-0 opacity-20">
              <img
                src="https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=1000&auto=format&fit=crop"
                class="w-full h-full object-cover grayscale mix-blend-multiply"
              />
            </div>

            <div class="relative z-10">
              <div
                class="w-12 h-12 bg-white text-cobalt rounded-xl flex items-center justify-center font-display font-bold text-2xl mb-6 shadow-lg"
              >
                S
              </div>
              <h2 class="font-display text-3xl font-bold leading-tight mb-4">
                {{ heroTitle }}
              </h2>
              <p class="text-white/90 text-sm leading-relaxed">
                {{
                  contextNotice ||
                  'Buat undangan pernikahan digital impianmu dengan desain siap pakai, coba gratis dulu, dan bayar hanya saat siap dibagikan.'
                }}
              </p>
            </div>

            <div class="relative z-10 text-xs text-white/60">© 2026 SatuUndangan.id</div>
          </div>

          <!-- Right Side: Form -->
          <div class="flex-1 p-6 sm:p-8 md:p-12 flex flex-col justify-center overflow-y-auto">
            <div class="max-w-sm mx-auto w-full">
              <h2 class="text-2xl font-bold text-ink mb-1 md:hidden">
                {{ mobileTitle }}
              </h2>
              <p class="text-muted text-sm mb-5 md:hidden">{{ mobileSubtitle }}</p>

              <!-- Contextual Draft Reassurance Banner (SAT-118) -->
              <div
                v-if="contextNotice"
                data-testid="auth-context-notice"
                class="mb-5 rounded-xl border border-blue-200 bg-blue-50/80 px-3.5 py-2.5 text-xs text-slate-800 leading-relaxed flex items-start gap-2"
              >
                <i class="pi pi-shield text-cobalt mt-0.5 shrink-0" aria-hidden="true"></i>
                <span>{{ contextNotice }}</span>
              </div>

              <!-- Google Login -->
              <button
                v-if="authMode !== 'forgot'"
                type="button"
                @click="handleGoogleLogin"
                class="w-full min-h-[44px] bg-white border border-border-subtle rounded-xl py-2.5 flex items-center justify-center gap-3 hover:bg-surface transition-colors font-bold text-ink-muted text-sm mb-6 group cursor-pointer"
              >
                <img
                  src="https://www.svgrepo.com/show/475656/google-color.svg"
                  class="h-5 w-5 group-hover:scale-110 transition-transform"
                />
                <span>Lanjutkan dengan Google</span>
              </button>

              <div v-if="authMode !== 'forgot'" class="relative mb-6">
                <div class="absolute inset-0 flex items-center">
                  <div class="w-full border-t border-border-subtle"></div>
                </div>
                <div class="relative flex justify-center text-xs uppercase">
                  <span class="bg-white px-3 text-ink-muted font-medium tracking-wider"
                    >Atau dengan email</span
                  >
                </div>
              </div>

              <!-- Form -->
              <form @submit.prevent="handleSubmit" class="space-y-4">
                <div v-if="authMode === 'register'" class="space-y-1">
                  <label class="text-xs font-bold text-ink-muted uppercase tracking-wide"
                    >Nama Lengkap</label
                  >
                  <input
                    v-model="name"
                    type="text"
                    placeholder="cth: Raka Pratama"
                    class="w-full border border-border-subtle rounded-full px-4 py-3 focus:outline-none focus:border-cobalt focus:ring-1 focus:ring-cobalt transition-colors bg-surface focus:bg-white text-ink"
                  />
                </div>

                <div class="space-y-1">
                  <label class="text-xs font-bold text-ink-muted uppercase tracking-wide"
                    >Alamat Email</label
                  >
                  <input
                    v-model="email"
                    type="email"
                    placeholder="nama@email.com"
                    class="w-full border border-border-subtle rounded-full px-4 py-3 focus:outline-none focus:border-cobalt focus:ring-1 focus:ring-cobalt transition-colors bg-surface focus:bg-white text-ink"
                  />
                </div>

                <div v-if="authMode !== 'forgot'" class="space-y-1">
                  <label class="text-xs font-bold text-ink-muted uppercase tracking-wide"
                    >Password</label
                  >
                  <div class="relative">
                    <input
                      v-model="password"
                      :type="showPassword ? 'text' : 'password'"
                      placeholder="••••••••"
                      class="w-full border border-border-subtle rounded-full px-4 py-3 pr-10 focus:outline-none focus:border-cobalt focus:ring-1 focus:ring-cobalt transition-colors bg-surface focus:bg-white text-ink"
                    />
                    <button
                      type="button"
                      class="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-cobalt transition-colors"
                      @click="togglePassword"
                    >
                      <i :class="showPassword ? 'pi pi-eye-slash' : 'pi pi-eye'" aria-hidden="true"></i>
                    </button>
                  </div>
                </div>

                <div
                  v-if="devResetUrl"
                  class="rounded-xl border border-cobalt/10 bg-cobalt/5 p-3 text-xs leading-relaxed text-ink-muted"
                >
                  <p class="font-bold text-cobalt">Development reset link:</p>
                  <router-link
                    :to="devResetRoute"
                    class="break-all font-semibold text-cobalt hover:underline"
                    @click="emit('close')"
                  >
                    {{ devResetUrl }}
                  </router-link>
                </div>

                <div
                  v-if="devVerificationUrl"
                  class="rounded-xl border border-cobalt/10 bg-cobalt/5 p-3 text-xs leading-relaxed text-ink-muted"
                >
                  <p class="font-bold text-cobalt">Development verification link:</p>
                  <a
                    :href="devVerificationUrl"
                    class="break-all font-semibold text-cobalt hover:underline"
                  >
                    {{ devVerificationUrl }}
                  </a>
                </div>

                <div v-if="authMode === 'register'" class="flex items-start gap-2 pt-2">
                  <input
                    id="terms"
                    v-model="agreedToTerms"
                    type="checkbox"
                    class="mt-1 h-4 w-4 rounded border-border-subtle text-cobalt focus:ring-cobalt accent-cobalt cursor-pointer"
                  />
                  <label for="terms" class="text-xs text-ink-muted leading-normal cursor-pointer">
                    Saya setuju dengan
                    <router-link
                      to="/terms"
                      target="_blank"
                      class="font-bold text-cobalt hover:underline"
                      >Syarat &amp; Ketentuan</router-link
                    >
                    dan
                    <router-link
                      to="/privacy"
                      target="_blank"
                      class="font-bold text-cobalt hover:underline"
                      >Kebijakan Privasi</router-link
                    >
                    SatuUndangan.
                  </label>
                </div>

                <div v-if="turnstileEnabled" class="flex justify-center pt-2">
                  <TurnstileWidget ref="turnstileRef" v-model="turnstileToken" />
                </div>

                <button
                  type="submit"
                  class="w-full bg-cobalt text-white font-bold py-3.5 rounded-xl hover:bg-cobalt/90 hover:shadow-lg hover:shadow-cobalt/20 active:scale-[0.98] transition-all flex justify-center items-center gap-2 mt-4"
                  :disabled="loading"
                >
                  <svg
                    v-if="loading"
                    class="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      class="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      stroke-width="4"
                    />
                    <path
                      class="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                    />
                  </svg>
                  <span>{{ submitLabel }}</span>
                </button>
              </form>

              <div class="mt-8 space-y-3 text-center text-sm text-muted">
                <p v-if="authMode === 'login'">
                  <a
                    href="#"
                    class="font-bold text-cobalt hover:underline"
                    @click.prevent="setAuthMode('forgot')"
                  >
                    Lupa password?
                  </a>
                </p>
                <p>
                  {{
                    authMode === 'login'
                      ? 'Belum punya akun?'
                      : authMode === 'register'
                        ? 'Sudah punya akun?'
                        : 'Ingat password?'
                  }}
                  <a
                    href="#"
                    class="font-bold text-cobalt hover:underline"
                    @click.prevent="toggleAuthMode"
                  >
                    {{ authMode === 'login' ? 'Daftar disini' : 'Masuk disini' }}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { computed, ref, watch, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'
import { BASE_URL } from '@/api/client'
import { useRouter } from 'vue-router'
import { forgotPassword } from '@/api/auth'
import { analytics } from '@/api/analytics'
import TurnstileWidget from '@/components/TurnstileWidget.vue'

const props = defineProps({
  show: Boolean,
  authMode: {
    type: String,
    default: 'login',
  },
  contextNotice: {
    type: String,
    default: '',
  },
})
const emit = defineEmits(['close', 'update:authMode'])

const handleEscapeKey = (event) => {
  if (event.key === 'Escape' && props.show) {
    emit('close')
  }
}

watch(
  () => props.show,
  (isVisible) => {
    if (typeof window === 'undefined') return
    if (isVisible) {
      window.addEventListener('keydown', handleEscapeKey)
    } else {
      window.removeEventListener('keydown', handleEscapeKey)
    }
  },
  { immediate: true },
)

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleEscapeKey)
  }
})

const email = ref('')
const password = ref('')
const name = ref('')
const agreedToTerms = ref(false)
const loading = ref(false)
const devResetUrl = ref('')
const devVerificationUrl = ref('')

const turnstileToken = ref('')
const turnstileRef = ref(null)
const turnstileEnabled = !!import.meta.env.VITE_TURNSTILE_SITE_KEY

function resetTurnstile() {
  turnstileToken.value = ''
  turnstileRef.value?.reset()
}

const auth = useAuthStore()
const toast = useToast()
const router = useRouter()

const showPassword = ref(false)

const heroTitle = computed(() => {
  if (props.authMode === 'forgot') return 'Pulihkan Akses Akun.'
  return props.authMode === 'login' ? 'Selamat Datang Kembali.' : 'Mulai Perjalanan Barumu.'
})

const mobileTitle = computed(() => {
  if (props.authMode === 'forgot') return 'Lupa Password'
  return props.authMode === 'login' ? 'Masuk Akun' : 'Daftar Baru'
})

const mobileSubtitle = computed(() => {
  if (props.authMode === 'forgot')
    return 'Masukkan email akun untuk menerima instruksi reset password.'
  if (props.authMode === 'register')
    return 'Buat akun gratis untuk menyimpan draf undanganmu.'
  return 'Silakan masuk untuk melanjutkan.'
})

const submitLabel = computed(() => {
  if (loading.value) return 'Memproses...'
  if (props.authMode === 'forgot') return 'Kirim Link Reset'
  return props.authMode === 'login' ? 'Masuk Sekarang' : 'Daftar Gratis'
})

const devResetRoute = computed(() => {
  if (!devResetUrl.value) return '/'
  try {
    const url = new URL(devResetUrl.value)
    return `${url.pathname}${url.search}`
  } catch {
    return devResetUrl.value
  }
})

watch(
  () => props.show,
  (val) => {
    if (val) {
      document.body.classList.add('overflow-hidden')
    } else {
      document.body.classList.remove('overflow-hidden')
    }
  },
)

onUnmounted(() => {
  document.body.classList.remove('overflow-hidden')
})

function togglePassword() {
  showPassword.value = !showPassword.value
}

function handleSubmit() {
  if (props.authMode === 'login') return handleLogin()
  if (props.authMode === 'forgot') return handleForgotPassword()
  return handleRegister()
}

const handleLogin = async () => {
  if (!email.value || !password.value) {
    analytics.trackAction('Login Failed', { method: 'password', reason: 'empty_fields' })
    toast.warning('Email dan Password wajib diisi')
    return
  }

  // Email regex validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.value)) {
    analytics.trackAction('Login Failed', { method: 'password', reason: 'invalid_email' })
    toast.warning('Format email tidak valid (contoh: nama@email.com)')
    return
  }

  // Password length validation
  if (password.value.length < 6) {
    analytics.trackAction('Login Failed', { method: 'password', reason: 'short_password' })
    toast.warning('Password minimal 6 karakter')
    return
  }

  if (turnstileEnabled && !turnstileToken.value) {
    analytics.trackAction('Login Failed', { method: 'password', reason: 'turnstile_incomplete' })
    toast.warning('Selesaikan verifikasi keamanan terlebih dahulu')
    return
  }

  loading.value = true
  try {
    await auth.login({
      email: email.value,
      password: password.value,
      turnstileToken: turnstileToken.value,
    })
    toast.success('Selamat datang kembali!')
    emit('close')

    // Logic for redirection:
    // 1. Check if there's a redirect query in the URL
    // 2. Check if we have a stored redirect path
    // 3. If on home or guest pages, go to dashboard
    // 4. Otherwise, stay where we are

    const queryRedirect = router.currentRoute.value.query.redirect
    const storedRedirect = localStorage.getItem('redirect_after_login')

    if (queryRedirect) {
      router.push(queryRedirect)
    } else if (storedRedirect) {
      localStorage.removeItem('redirect_after_login')
      router.push(storedRedirect)
    } else if (
      router.currentRoute.value.path === '/' ||
      router.currentRoute.value.path === '/login'
    ) {
      router.push('/dashboard')
    }
    // Else: Stay on current page
  } catch (e) {
    analytics.trackAction('Login Failed', {
      method: 'password',
      error_code: String(e?.response?.status || e?.status || 'auth_failed'),
    })
    toast.error('Login gagal! Periksa email dan password.')
    console.error(e)
  } finally {
    loading.value = false
    resetTurnstile()
  }
}

function formatFriendlyAuthError(err, fallback) {
  const raw = err?.response?.data?.message || err?.message
  const text = Array.isArray(raw) ? String(raw[0] || '') : String(raw || '')
  if (!text || /^request failed with status code/i.test(text) || /network error/i.test(text)) {
    return fallback
  }
  if (/already exists|sudah terdaftar/i.test(text)) {
    return 'Email ini sudah terdaftar. Silakan masuk dengan akun tersebut atau gunakan Lupa Password.'
  }
  if (/invalid credentials|unauthorized/i.test(text)) {
    return 'Email atau kata sandi belum sesuai. Silakan periksa kembali.'
  }
  return text
}

const handleRegister = async () => {
  if (!name.value || !email.value || !password.value) {
    analytics.trackAction('Registration Failed', { method: 'password', reason: 'empty_fields' })
    toast.warning('Semua data wajib diisi')
    return
  }

  // Name validation
  if (name.value.trim().length < 3) {
    analytics.trackAction('Registration Failed', { method: 'password', reason: 'short_name' })
    toast.warning('Nama lengkap minimal 3 karakter')
    return
  }

  // Email regex validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.value)) {
    analytics.trackAction('Registration Failed', { method: 'password', reason: 'invalid_email' })
    toast.warning('Format email tidak valid (contoh: nama@email.com)')
    return
  }

  // Password length validation
  if (password.value.length < 6) {
    analytics.trackAction('Registration Failed', { method: 'password', reason: 'short_password' })
    toast.warning('Password minimal 6 karakter')
    return
  }

  // Terms agreement validation
  if (!agreedToTerms.value) {
    analytics.trackAction('Registration Failed', { method: 'password', reason: 'terms_unchecked' })
    toast.warning('Anda harus menyetujui Syarat dan Ketentuan')
    return
  }

  if (turnstileEnabled && !turnstileToken.value) {
    analytics.trackAction('Registration Failed', { method: 'password', reason: 'turnstile_incomplete' })
    toast.warning('Selesaikan verifikasi keamanan terlebih dahulu')
    return
  }

  loading.value = true
  devVerificationUrl.value = ''
  try {
    const res = await auth.register({
      name: name.value,
      email: email.value,
      password: password.value,
      agreedToTerms: agreedToTerms.value,
      turnstileToken: turnstileToken.value,
    })
    devVerificationUrl.value = res.verificationUrl || ''
    toast.success('Akun berhasil dibuat! Kamu bisa langsung lanjut.')
    if (!devVerificationUrl.value) {
      emit('close')
      const queryRedirect = router.currentRoute.value.query.redirect
      const storedRedirect = localStorage.getItem('redirect_after_login')
      if (typeof queryRedirect === 'string' && queryRedirect.startsWith('/') && !queryRedirect.startsWith('//')) {
        router.push(queryRedirect)
      } else if (storedRedirect && storedRedirect.startsWith('/') && !storedRedirect.startsWith('//')) {
        localStorage.removeItem('redirect_after_login')
        router.push(storedRedirect)
      }
    }
  } catch (e) {
    analytics.trackAction('Registration Failed', {
      method: 'password',
      error_code: String(e?.response?.status || e?.status || 'register_failed'),
    })
    toast.error(formatFriendlyAuthError(e, 'Pendaftaran gagal. Email mungkin sudah terdaftar atau periksa kembali datamu.'))
    console.error(e)
  } finally {
    loading.value = false
    resetTurnstile()
  }
}

watch(
  () => props.show,
  (isOpen) => {
    if (isOpen) {
      analytics.trackAction('Auth Modal - Opened', { method: props.authMode })
    }
  },
  { immediate: true },
)

const handleForgotPassword = async () => {
  if (!email.value) {
    toast.warning('Email wajib diisi')
    return
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email.value)) {
    toast.warning('Format email tidak valid (contoh: nama@email.com)')
    return
  }

  if (turnstileEnabled && !turnstileToken.value) {
    toast.warning('Selesaikan verifikasi keamanan terlebih dahulu')
    return
  }

  loading.value = true
  devResetUrl.value = ''
  try {
    const res = await forgotPassword({
      email: email.value,
      turnstileToken: turnstileToken.value,
    })
    devResetUrl.value = res.resetUrl || ''
    toast.success(res.message || 'Jika email terdaftar, instruksi reset password akan dikirim.')
  } catch (e) {
    toast.error(formatFriendlyAuthError(e, 'Gagal mengirim tautan reset password. Pastikan email terdaftar atau coba beberapa saat lagi.'))
    console.error(e)
  } finally {
    loading.value = false
    resetTurnstile()
  }
}

const handleGoogleLogin = () => {
  // Prioritaskan tujuan redirect asli agar user tidak nyasar balik ke /?login=true
  const current = router.currentRoute.value
  const queryRedirect = typeof current.query.redirect === 'string' ? current.query.redirect : ''
  let target = '/dashboard'
  if (queryRedirect && queryRedirect.startsWith('/') && !queryRedirect.startsWith('//')) {
    target = queryRedirect
  } else if (current.path && current.path !== '/' && current.path !== '/login') {
    target = current.fullPath
  }
  localStorage.setItem('redirect_after_login', target)
  window.location.href = import.meta.env.VITE_GOOGLE_AUTH_URL || `${BASE_URL}/auth/google`
}

const toggleAuthMode = () => {
  setAuthMode(props.authMode === 'login' ? 'register' : 'login')
}

const setAuthMode = (mode) => {
  emit('update:authMode', mode)
  email.value = ''
  password.value = ''
  name.value = ''
  devResetUrl.value = ''
  devVerificationUrl.value = ''
  resetTurnstile()
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.animate-scale-up {
  animation: scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes scaleUp {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(10px);
  }

  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
</style>
