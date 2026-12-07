<template>
  <div class="flex h-screen bg-gray-50 overflow-hidden pb-20 md:pb-0">
    <Sidebar :isOpen="isSidebarOpen" @close="closeSidebar" />

    <div
      :class="[
        'flex-1 flex flex-col transition-all duration-300 min-w-0',
        isSidebarOpen ? 'md:ml-64' : 'md:ml-0',
      ]"
    >
      <Topbar title="Pengaturan" showButton @toggleSidebar="toggleSidebar" />

      <main class="p-4 md:p-8 space-y-6 overflow-y-auto">
        <div class="mb-2">
          <h2 class="text-xl md:text-3xl font-display font-bold text-dark">Pengaturan Akun</h2>
          <p class="text-xs md:text-sm text-muted">Kelola informasi profil dan keamanan akunmu.</p>
        </div>

        <div v-if="pendingCheckoutPath" class="rounded-2xl border border-cobalt/20 bg-white p-5 shadow-sm">
          <h3 class="text-sm font-bold text-dark">Lanjutkan pembayaran undangan</h3>
          <p class="mt-1 text-xs text-muted">
            {{ isEmailVerified
              ? 'Email sudah terverifikasi. Kamu bisa kembali ke checkout undanganmu.'
              : 'Verifikasi email melalui tautan yang dikirimkan, lalu periksa statusnya di sini.' }}
          </p>
          <button
            v-if="isEmailVerified"
            type="button"
            @click="resumeCheckout"
            class="mt-4 rounded-xl bg-cobalt px-5 py-2.5 text-xs font-bold text-white hover:bg-cobalt-dark"
          >
            Lanjutkan Pembayaran
          </button>
          <button
            v-else
            type="button"
            :disabled="checkingVerification"
            @click="refreshVerificationStatus"
            class="mt-4 rounded-xl border border-cobalt px-5 py-2.5 text-xs font-bold text-cobalt disabled:opacity-50"
          >
            {{ checkingVerification ? 'Memeriksa...' : 'Saya Sudah Verifikasi' }}
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 space-y-6">
            <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <div class="flex items-center gap-4 mb-6 pb-6 border-b border-gray-50 min-w-0">
                <div
                  class="h-16 w-16 rounded-2xl bg-cobalt/10 flex items-center justify-center text-cobalt text-2xl font-bold border-2 border-white shadow-sm shrink-0"
                >
                  {{ userName.charAt(0).toUpperCase() }}
                </div>
                <div class="min-w-0">
                  <h3 class="font-bold text-dark truncate">{{ userName }}</h3>
                  <p class="text-xs text-muted break-all">{{ userEmail }}</p>
                </div>
              </div>

              <form @submit.prevent="handleUpdateProfile" class="space-y-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label
                      class="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1"
                      >Nama Lengkap</label
                    >
                    <input
                      v-model="profileForm.name"
                      type="text"
                      class="w-full border border-gray-100 rounded-xl p-3 bg-gray-50 focus:ring-2 focus:ring-cobalt/20 outline-none text-sm"
                      placeholder="Nama lengkap kamu"
                    />
                  </div>
                  <div>
                    <label
                      class="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1"
                      >Alamat Email</label
                    >
                    <input
                      v-model="profileForm.email"
                      type="email"
                      disabled
                      class="w-full border border-gray-100 rounded-xl p-3 bg-gray-100 text-gray-400 cursor-not-allowed text-sm"
                      placeholder="email@contoh.com"
                    />
                  </div>
                </div>
                <div class="flex justify-end pt-2">
                  <button
                    type="submit"
                    :disabled="loadingProfile"
                    class="w-full md:w-auto px-8 py-3 bg-cobalt text-white rounded-xl text-sm font-bold shadow-lg shadow-cobalt/20 hover:bg-cobalt-dark transition-all disabled:opacity-50"
                  >
                    {{ loadingProfile ? 'Menyimpan...' : 'Simpan Perubahan' }}
                  </button>
                </div>
              </form>
            </div>

            <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 class="font-bold text-dark mb-4 flex items-center gap-2">
                <i class="fa-solid fa-shield-halved text-cobalt"></i> Keamanan Akun
              </h3>
              <form @submit.prevent="handleUpdatePassword" class="space-y-4">
                <div v-if="requiresCurrentPassword">
                  <label
                    class="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1"
                    >Password Lama</label
                  >
                  <input
                    v-model="passwordForm.currentPassword"
                    type="password"
                    autocomplete="current-password"
                    class="w-full border border-gray-100 rounded-xl p-3 bg-gray-50 focus:ring-2 focus:ring-cobalt/20 outline-none text-sm"
                    placeholder="Masukkan password saat ini"
                  />
                </div>
                <div>
                  <label
                    class="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1"
                    >Password Baru</label
                  >
                  <input
                    v-model="passwordForm.newPassword"
                    type="password"
                    autocomplete="new-password"
                    class="w-full border border-gray-100 rounded-xl p-3 bg-gray-50 focus:ring-2 focus:ring-cobalt/20 outline-none text-sm"
                    placeholder="Minimal 6 karakter"
                  />
                </div>
                <div>
                  <label
                    class="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1"
                    >Konfirmasi Password Baru</label
                  >
                  <input
                    v-model="passwordForm.confirmPassword"
                    type="password"
                    autocomplete="new-password"
                    class="w-full border border-gray-100 rounded-xl p-3 bg-gray-50 focus:ring-2 focus:ring-cobalt/20 outline-none text-sm"
                    placeholder="Ulangi password baru"
                  />
                </div>
                <div class="flex justify-end pt-2">
                  <button
                    type="submit"
                    :disabled="loadingPassword"
                    class="w-full md:w-auto px-8 py-3 bg-white border border-cobalt text-cobalt rounded-xl text-sm font-bold hover:bg-cobalt/5 transition-all disabled:opacity-50"
                  >
                    {{ loadingPassword ? 'Memproses...' : 'Ganti Password' }}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div class="space-y-6">
            <div class="bg-cobalt rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
              <div class="relative z-10">
                <h3 class="font-bold text-lg mb-2">Butuh Bantuan?</h3>
                <p class="text-xs text-white/80 mb-4 leading-relaxed">
                  Punya kendala dengan akunmu? Tim support kami siap membantumu kapan saja.
                </p>
                <a
                  href="https://wa.me/6281284488383"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center gap-2 bg-white text-cobalt px-4 py-2 rounded-xl text-xs font-bold shadow-md"
                >
                  <i class="fa-brands fa-whatsapp text-sm"></i> Chat Support
                </a>
              </div>
              <i
                class="fa-solid fa-headset absolute -right-6 -bottom-6 text-white/10 text-8xl rotate-12"
              ></i>
            </div>
            <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 class="font-bold text-dark text-xs uppercase tracking-widest mb-4">
                Informasi Akun
              </h3>
              <div class="space-y-3">
                <div class="flex justify-between items-center py-2 border-b border-gray-50">
                  <span class="text-xs text-muted">Status</span>
                  <span
                    class="text-[10px] font-bold px-2 py-0.5 bg-green-50 text-green-600 rounded-md border border-green-100 uppercase"
                    >Aktif</span
                  >
                </div>
                <div class="flex justify-between items-start gap-3 py-2 border-b border-gray-50">
                  <span class="text-xs text-muted">Email</span>
                  <div class="text-right">
                    <span
                      class="text-[10px] font-bold px-2 py-0.5 rounded-md border uppercase"
                      :class="
                        isEmailVerified
                          ? 'bg-green-50 text-green-600 border-green-100'
                          : 'bg-amber-50 text-amber-700 border-amber-100'
                      "
                    >
                      {{ isEmailVerified ? 'Terverifikasi' : 'Belum Verifikasi' }}
                    </span>
                    <button
                      v-if="!isEmailVerified"
                      type="button"
                      class="block ml-auto mt-2 text-[11px] font-bold text-cobalt hover:underline disabled:opacity-50"
                      :disabled="resendingVerification"
                      @click="handleResendVerification"
                    >
                      {{ resendingVerification ? 'Mengirim...' : 'Kirim Ulang Link' }}
                    </button>
                    <a
                      v-if="devVerificationUrl"
                      :href="devVerificationUrl"
                      class="block mt-2 max-w-[180px] break-all text-[10px] font-semibold text-cobalt hover:underline"
                    >
                      Development link
                    </a>
                  </div>
                </div>
                <div class="flex justify-between items-center py-2">
                  <span class="text-xs text-muted">Versi App</span>
                  <span class="text-xs text-gray-400">v1.2.0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
    <BottomNav />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import Sidebar from '@/components/dashboard/SidebarDashboard.vue'
import Topbar from '@/components/dashboard/TopbarDashboard.vue'
import BottomNav from '@/components/dashboard/BottomNav.vue'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'
import { useRoute, useRouter } from 'vue-router'
import { resendVerification, updateProfile } from '@/api/auth'
import { useDashboardSidebar } from '@/composables/useDashboardSidebar'

const toast = useToast()
const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const { isSidebarOpen, toggleSidebar, closeSidebar } = useDashboardSidebar()

const userName = computed(() => auth.user?.name || 'User')
const userEmail = computed(() => auth.user?.email || 'email@example.com')
const isEmailVerified = computed(
  () => auth.user?.provider === 'google' || Boolean(auth.user?.emailVerifiedAt),
)
const requiresCurrentPassword = computed(() => {
  if (typeof auth.user?.hasPassword === 'boolean') return auth.user.hasPassword
  return auth.user?.provider !== 'google'
})

const loadingProfile = ref(false)
const loadingPassword = ref(false)
const resendingVerification = ref(false)
const devVerificationUrl = ref('')
const pendingCheckoutPath = ref('')
const checkingVerification = ref(false)

const profileForm = ref({
  name: auth.user?.name || '',
  email: auth.user?.email || '',
})

watch(
  () => auth.user,
  (user) => {
    if (!user) return
    if (!profileForm.value.name && user.name) profileForm.value.name = user.name
    if (user.email) profileForm.value.email = user.email
  },
  { immediate: true },
)

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

onMounted(async () => {
  try {
    const savedPath = localStorage.getItem('pendingCheckoutPath')
    if (savedPath) {
      const url = new URL(savedPath, window.location.origin)
      if (url.origin === window.location.origin && url.pathname === '/checkout' && url.searchParams.get('slug')) {
        pendingCheckoutPath.value = `${url.pathname}${url.search}`
      }
    }
  } catch {
    localStorage.removeItem('pendingCheckoutPath')
  }

  if (route.query.email_verified === 'success') {
    await auth.fetchProfile()
    toast.success('Email berhasil diverifikasi')
    router.replace({ query: { ...route.query, email_verified: undefined } })
  } else if (route.query.email_verified === 'failed') {
    toast.error('Link verifikasi email tidak valid atau sudah kedaluwarsa')
    router.replace({ query: { ...route.query, email_verified: undefined } })
  }
})

async function refreshVerificationStatus() {
  checkingVerification.value = true
  try {
    await auth.fetchProfile()
    if (!isEmailVerified.value) toast.info('Email belum terverifikasi. Periksa kotak masuk dan coba lagi.')
  } catch {
    toast.error('Gagal memeriksa status verifikasi. Coba lagi.')
  } finally {
    checkingVerification.value = false
  }
}

async function resumeCheckout() {
  if (!isEmailVerified.value || !pendingCheckoutPath.value) return
  await router.push(pendingCheckoutPath.value)
  localStorage.removeItem('pendingCheckoutPath')
}

function friendlySettingsError(err, fallback) {
  const raw = Array.isArray(err?.message) ? err.message.join(', ') : String(err?.message || '')
  if (!raw) return fallback
  if (/password must be longer/i.test(raw)) return 'Password baru minimal terdiri dari 6 karakter.'
  if (/network|failed to fetch/i.test(raw)) return 'Koneksi terputus. Periksa jaringan Anda lalu coba lagi.'
  if (/unauthorized|token/i.test(raw)) return 'Sesi Anda telah berakhir. Silakan login kembali.'
  if (/^\s*[{[]/.test(raw)) return fallback
  return raw
}

async function handleUpdateProfile() {
  if (!profileForm.value.name.trim()) {
    toast.warning('Nama lengkap tidak boleh kosong')
    return
  }
  loadingProfile.value = true
  try {
    await updateProfile({ name: profileForm.value.name.trim() })
    toast.success('Profil berhasil diperbarui')
    await auth.fetchProfile()
  } catch (err) {
    toast.error(friendlySettingsError(err, 'Gagal memperbarui profil'))
  } finally {
    loadingProfile.value = false
  }
}

async function handleUpdatePassword() {
  if (requiresCurrentPassword.value && !passwordForm.value.currentPassword) {
    toast.warning('Masukkan password lama terlebih dahulu')
    return
  }
  if (passwordForm.value.newPassword.length < 6) {
    toast.warning('Password minimal 6 karakter')
    return
  }
  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    toast.error('Konfirmasi password tidak cocok')
    return
  }
  loadingPassword.value = true
  try {
    const payload = { password: passwordForm.value.newPassword }
    if (requiresCurrentPassword.value) {
      payload.currentPassword = passwordForm.value.currentPassword
    }
    await updateProfile(payload)
    toast.success('Password berhasil diganti')
    passwordForm.value = { currentPassword: '', newPassword: '', confirmPassword: '' }
    await auth.fetchProfile()
  } catch (err) {
    toast.error(friendlySettingsError(err, 'Gagal mengganti password'))
  } finally {
    loadingPassword.value = false
  }
}

async function handleResendVerification() {
  resendingVerification.value = true
  devVerificationUrl.value = ''
  try {
    const res = await resendVerification()
    devVerificationUrl.value = res.verificationUrl || ''
    toast.success(res.message || 'Link verifikasi email dikirim')
    await auth.fetchProfile()
  } catch (err) {
    toast.error(friendlySettingsError(err, 'Gagal mengirim link verifikasi'))
  } finally {
    resendingVerification.value = false
  }
}
</script>
