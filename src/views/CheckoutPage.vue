<template>
  <div class="min-h-screen bg-surface font-sans text-ink tabular-nums py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-6xl mx-auto">
      <!-- Header & Stepper -->
      <div class="text-center mb-16">
        <h1 class="text-4xl md:text-5xl font-bold text-ink mb-8 font-display tracking-tight">Checkout</h1>

        <nav aria-label="Progress" class="flex justify-center">
          <ol class="flex items-center gap-2 md:gap-4">
            <li class="flex items-center gap-2 group">
              <span
                class="flex h-8 w-8 items-center justify-center rounded-full bg-cobalt/20 text-cobalt text-xs font-bold border border-cobalt/30"
              >
                <i class="fa-solid fa-check"></i>
              </span>
              <span class="text-xs md:text-sm font-medium text-cobalt">Detail</span>
            </li>
            <li class="h-[2px] w-4 md:w-8 bg-cobalt/30"></li>
            <li class="flex items-center gap-2">
              <span
                class="flex h-8 w-8 items-center justify-center rounded-full bg-cobalt/20 text-cobalt text-xs font-bold border border-cobalt/30"
              >
                <i class="fa-solid fa-check"></i>
              </span>
              <span class="text-xs md:text-sm font-medium text-cobalt">Desain</span>
            </li>
            <li class="h-[2px] w-4 md:w-8 bg-cobalt/30"></li>
            <li class="flex items-center gap-2">
              <span
                class="flex h-8 w-8 items-center justify-center rounded-full bg-cobalt text-white text-xs font-bold ring-4 ring-cobalt/10"
                >3</span
              >
              <span class="text-xs md:text-sm font-bold text-cobalt">Pembayaran</span>
            </li>
          </ol>
        </nav>
      </div>

      <div v-if="loading && !invitation" class="flex flex-col items-center justify-center py-20">
        <div
          class="w-16 h-16 border-4 border-cobalt/20 border-t-mocha rounded-full animate-spin mb-6"
        ></div>
        <p class="text-cobalt/60 font-medium animate-pulse">Menyiapkan rincian pembayaran...</p>
      </div>

      <div
        v-else-if="ownershipError"
        class="flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto"
      >
        <div class="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-6">
          <i class="fa-solid fa-lock text-red-400 text-2xl"></i>
        </div>
        <h2 class="text-xl font-bold text-cobalt mb-3">Akses Ditolak</h2>
        <p class="text-ink-muted text-sm mb-8 leading-relaxed">{{ ownershipError }}</p>
        <div class="flex gap-3">
          <button
            @click="handleRelogin"
            class="px-6 py-3 bg-cobalt text-white rounded-full font-bold text-sm hover:bg-cobalt/90 transition-all"
          >
            Login Ulang
          </button>
          <router-link
            to="/dashboard"
            class="px-6 py-3 border border-cobalt/20 text-cobalt rounded-full font-bold text-sm hover:bg-cobalt/5 transition-all"
          >
            Dashboard
          </router-link>
        </div>
      </div>

      <div
        v-else-if="missingSlugError"
        class="flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto"
      >
        <div class="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mb-6">
          <i class="fa-solid fa-envelope-open-text text-amber-500 text-2xl"></i>
        </div>
        <h2 class="text-xl font-bold text-cobalt mb-3">Undangan Belum Dipilih</h2>
        <p class="text-ink-muted text-sm mb-8 leading-relaxed">{{ missingSlugError }}</p>
        <div class="flex flex-wrap justify-center gap-3">
          <router-link
            to="/invitations"
            class="px-6 py-3 bg-cobalt text-white rounded-full font-bold text-sm hover:bg-cobalt/90 transition-all"
          >
            Lihat Undangan Saya
          </router-link>
          <router-link
            to="/create"
            class="px-6 py-3 border border-cobalt/20 text-cobalt rounded-full font-bold text-sm hover:bg-cobalt/5 transition-all"
          >
            Buat Undangan Baru
          </router-link>
        </div>
      </div>

      <div v-else>
        <!-- Soft Notice: Unverified Email Banner (SAT-43) -->
        <div
          v-if="!isEmailVerified && authStore.user?.email"
          class="mb-8 p-4 bg-amber-50/90 border border-amber-200/90 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-amber-900 shadow-sm animate-fade-in"
        >
          <div class="flex items-start sm:items-center gap-3">
            <div
              class="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 text-amber-600 mt-0.5 sm:mt-0"
            >
              <i class="fa-solid fa-envelope-open-text text-base"></i>
            </div>
            <div class="text-xs sm:text-sm">
              <p class="font-medium">
                Email kamu belum diverifikasi. Bukti pembayaran akan dikirim ke
                <strong class="font-semibold text-amber-950">{{ authStore.user.email }}</strong
                >.
              </p>
            </div>
          </div>
          <button
            type="button"
            @click="handleResendVerification"
            :disabled="resendingVerification"
            class="shrink-0 px-4 py-2 bg-amber-600 text-white rounded-full text-xs font-bold hover:bg-amber-700 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm flex items-center gap-2"
          >
            <i v-if="resendingVerification" class="fa-solid fa-spinner animate-spin"></i>
            <i v-else class="fa-solid fa-paper-plane"></i>
            <span>{{ resendingVerification ? 'Mengirim...' : 'Kirim Ulang Verifikasi' }}</span>
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <!-- Left Column: Invitation Preview -->
        <div class="lg:col-span-7 space-y-8">
          <div class="card overflow-hidden !p-0 border-none group">
            <div class="relative aspect-[16/10] overflow-hidden bg-surface">
              <img
                :src="checkoutPreviewImage"
                @error="onPreviewImageError"
                class="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                alt="Pratinjau Undangan Mempelai"
              />
              <div
                class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"
              ></div>

              <!-- Plan Badge -->
              <div class="absolute top-6 right-6">
                <div
                  class="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-2xl flex items-center gap-2 border"
                  :class="selectedPackage !== 'basic' ? 'border-cobalt/30' : 'border-cobalt/30'"
                >
                  <i
                    :class="
                      selectedPackage !== 'basic'
                        ? 'fa-solid fa-gem text-cobalt animate-pulse'
                        : 'fa-solid fa-star text-cobalt'
                    "
                  ></i>
                  <span class="text-xs font-bold text-cobalt uppercase tracking-widest">{{
                    planName
                  }}</span>
                </div>
              </div>

              <!-- Title Overlay -->
              <div class="absolute bottom-5 left-5 right-5 sm:bottom-8 sm:left-8 text-white">
                <p class="text-white/80 font-alex text-xl sm:text-2xl mb-1">The Wedding of</p>
                <h2 class="text-2xl sm:text-4xl font-bold font-alex leading-tight break-words">
                  {{ invitation?.content?.coupleName || invitation?.title || 'Mempelai' }}
                </h2>
              </div>
            </div>

            <div class="p-5 sm:p-8 bg-white">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div class="space-y-1 min-w-0">
                  <p class="text-[10px] uppercase tracking-[0.2em] text-ink-muted font-bold">
                    Tanggal Acara
                  </p>
                  <p class="text-cobalt font-semibold flex items-center gap-2 text-sm sm:text-base">
                    <i class="fa-regular fa-calendar-check text-cobalt shrink-0"></i>
                    <span class="break-words">{{
                      formatDate(
                        invitation?.content?.akadLocation?.dateTime ||
                          invitation?.content?.dateTime,
                      )
                    }}</span>
                  </p>
                </div>
                <div class="space-y-1 sm:text-right min-w-0">
                  <p class="text-[10px] uppercase tracking-[0.2em] text-ink-muted font-bold">
                    Link Undangan
                  </p>
                  <p class="text-cobalt font-semibold text-sm sm:text-base break-all">/{{ invitation?.slug }}</p>
                </div>
              </div>

              <div class="mt-8 pt-8 border-t border-border-subtle grid grid-cols-3 gap-4 text-center">
                <div class="space-y-2">
                  <i class="fa-solid fa-music text-cobalt/60"></i>
                  <p class="text-[10px] text-ink-muted font-medium">Musik Latar</p>
                </div>
                <div class="space-y-2">
                  <i class="fa-solid fa-images text-cobalt/60"></i>
                  <p class="text-[10px] text-ink-muted font-medium">Galeri Foto</p>
                </div>
                <div class="space-y-2">
                  <i class="fa-solid fa-comments text-cobalt/60"></i>
                  <p class="text-[10px] text-ink-muted font-medium">Ucapan & Doa</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Trust Signals -->
          <div class="grid grid-cols-3 gap-3 sm:gap-4">
            <div class="bg-white/50 border border-white p-3 sm:p-4 rounded-2xl text-center space-y-2">
              <div
                class="w-10 h-10 bg-cobalt/10 text-cobalt rounded-full flex items-center justify-center mx-auto"
              >
                <i class="fa-solid fa-shield-halved"></i>
              </div>
              <p class="text-[10px] font-bold text-ink-muted uppercase">Transaksi Aman</p>
            </div>
            <div class="bg-white/50 border border-white p-3 sm:p-4 rounded-2xl text-center space-y-2">
              <div
                class="w-10 h-10 bg-cobalt/10 text-cobalt rounded-full flex items-center justify-center mx-auto"
              >
                <i class="fa-solid fa-bolt"></i>
              </div>
              <p class="text-[10px] font-bold text-ink-muted uppercase">Langsung Aktif</p>
            </div>
            <div class="bg-white/50 border border-white p-3 sm:p-4 rounded-2xl text-center space-y-2">
              <div
                class="w-10 h-10 bg-cobalt/10 text-cobalt rounded-full flex items-center justify-center mx-auto"
              >
                <i class="fa-solid fa-headset"></i>
              </div>
              <p class="text-[10px] font-bold text-ink-muted uppercase">Bantuan CS</p>
            </div>
          </div>
        </div>

        <!-- Right Column: Order Summary -->
        <div class="lg:col-span-5 sticky top-8">
          <div class="card bg-white shadow-2xl border-none relative overflow-hidden">
            <!-- Decorative Element -->
            <div
              class="absolute -right-16 -top-16 w-48 h-48 bg-surface rounded-full opacity-50"
            ></div>

            <div class="relative">
              <h3 class="text-2xl font-bold text-cobalt mb-8 flex items-center gap-3">
                <i class="fa-solid fa-receipt text-cobalt"></i>
                Ringkasan Pesanan
              </h3>

              <!-- Package / Tier Selector -->
              <div class="mb-8 space-y-2">
                <p class="text-xs font-bold text-ink-muted uppercase tracking-wider mb-3">Pilih Paket</p>
                <div v-if="packagesError" class="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  {{ packagesError }}
                  <button type="button" class="ml-2 font-bold underline" @click="loadPricingPackages">Coba Lagi</button>
                </div>
                <button
                  v-for="pkg in packages"
                  :key="pkg.id"
                  type="button"
                  @click="selectedPackage = pkg.id"
                  class="w-full block px-4 py-3 rounded-xl border-2 transition-all text-left"
                  :class="
                    selectedPackage === pkg.id
                      ? 'border-cobalt bg-cobalt/5 shadow-sm'
                      : 'border-border-subtle hover:border-cobalt/30'
                  "
                >
                  <span class="flex items-center justify-between">
                    <span class="flex items-center gap-3">
                      <span
                        class="w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0"
                        :class="selectedPackage === pkg.id ? 'border-cobalt' : 'border-border-subtle'"
                      >
                        <span v-if="selectedPackage === pkg.id" class="w-2 h-2 rounded-full bg-cobalt"></span>
                      </span>
                      <span>
                        <span class="font-bold text-ink text-sm">{{ pkg.label }}</span>
                        <span
                          v-if="pkg.id === 'premium'"
                          class="ml-2 text-[9px] font-black uppercase tracking-wider bg-cobalt text-white px-1.5 py-0.5 rounded"
                          >Best Seller</span
                        >
                      </span>
                    </span>
                    <span class="font-bold text-cobalt text-sm tabular-nums">{{ formatCurrency(pkg.price) }}</span>
                  </span>
                  <!-- Key differences between tiers, from backend PACKAGE_FEATURES -->
                  <span class="mt-2 ml-7 grid grid-cols-1 gap-y-1">
                    <span
                      v-for="item in packageHighlights(pkg)"
                      :key="item.text"
                      class="flex items-center gap-2 text-xs"
                      :class="item.included ? 'text-ink-muted' : 'text-ink-dim line-through'"
                    >
                      <i
                        class="fa-solid text-[10px]"
                        :class="item.included ? 'fa-check text-cobalt' : 'fa-xmark'"
                      ></i>
                      {{ item.text }}
                    </span>
                  </span>
                </button>

                <!-- Draft content that this tier cannot fully serve -->
                <div
                  v-if="packageWarnings.length"
                  class="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 space-y-2"
                >
                  <p class="font-bold">
                    <i class="fa-solid fa-triangle-exclamation mr-1"></i>
                    Isi undanganmu melebihi paket {{ planName }}
                  </p>
                  <div class="space-y-1">
                    <p v-for="warning in packageWarnings" :key="warning">• {{ warning }}</p>
                  </div>
                  <button
                    v-if="recommendedUpgradePackage"
                    type="button"
                    @click="selectedPackage = recommendedUpgradePackage.id"
                    class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600 text-white font-bold text-xs hover:bg-amber-700 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
                  >
                    <i class="fa-solid fa-arrow-up text-[10px]"></i>
                    <span>Pindah ke Paket {{ recommendedUpgradePackage.label }} ({{ formatCurrency(recommendedUpgradePackage.price) }})</span>
                  </button>
                </div>
              </div>

              <div class="space-y-6 mb-8">
                <div class="flex justify-between items-start group">
                  <div>
                    <p class="font-bold text-ink">Paket {{ planName }}</p>
                    <p class="text-xs text-ink-muted mt-1 capitalize">
                      {{ templateDisplayName }}
                    </p>
                  </div>
                  <p class="font-bold text-cobalt tabular-nums">{{ currentPackage ? formatCurrency(planPrice) : 'Harga belum tersedia' }}</p>
                </div>

                <!-- Promo Code Input -->
                <div class="py-4 border-y border-dashed border-border-subtle space-y-3">
                  <div v-if="!appliedPromo" class="flex gap-2">
                    <div class="relative flex-1">
                      <i
                        class="fa-solid fa-ticket absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted text-xs"
                      ></i>
                      <input
                        v-model="promoCode"
                        type="text"
                        placeholder="Kode Promo"
                        :disabled="promoLoading"
                        @keyup.enter="applyPromo"
                        class="w-full pl-8 pr-3 py-2 text-sm border border-border-subtle rounded-lg focus:outline-none focus:border-cobalt uppercase tracking-wider disabled:opacity-50"
                      />
                    </div>
                    <button
                      @click="applyPromo"
                      :disabled="promoLoading || !promoCode.trim()"
                      class="px-4 py-2 bg-cobalt text-white text-xs font-bold rounded-full hover:bg-cobalt/90 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider whitespace-nowrap"
                    >
                      {{ promoLoading ? '...' : 'Pakai' }}
                    </button>
                  </div>

                  <!-- Applied Promo -->
                  <div
                    v-if="appliedPromo"
                    class="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg px-3 py-2"
                  >
                    <div class="flex items-center gap-2">
                      <i class="fa-solid fa-circle-check text-green-500 text-sm"></i>
                      <span class="text-sm font-bold text-green-700 uppercase tracking-wider">{{
                        appliedPromo.code
                      }}</span>
                    </div>
                    <button
                      @click="removePromo"
                      class="text-xs text-ink-muted hover:text-red-500 font-medium"
                    >
                      Hapus
                    </button>
                  </div>

                  <!-- Promo Error -->
                  <p v-if="promoError" class="text-xs text-red-500 flex items-center gap-1">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    {{ promoError }}
                  </p>
                </div>

                <div class="space-y-3">
                  <div class="flex justify-between text-sm text-ink-muted">
                    <span>Subtotal</span>
                    <span>{{ currentPackage ? formatCurrency(planPrice) : '—' }}</span>
                  </div>
                  <div v-if="appliedPromo" class="flex justify-between text-sm">
                    <span class="text-green-600">
                      Diskon
                      <span v-if="appliedPromo.discount_type === 'percentage'"
                        >({{ appliedPromo.discount_value }}%)</span
                      >
                    </span>
                    <span class="text-green-600 font-medium"
                      >- {{ formatCurrency(appliedPromo.discount_amount) }}</span
                    >
                  </div>
                  <div class="flex justify-between text-sm text-ink-muted">
                    <span>Biaya Admin</span>
                    <span class="text-cobalt font-medium">Gratis</span>
                  </div>
                </div>
              </div>

              <!-- Grand Total -->
              <div class="bg-surface/50 rounded-2xl p-6 mb-8 border border-cobalt/5">
                <div class="flex justify-between items-center mb-1">
                  <span class="text-sm font-bold text-cobalt uppercase tracking-widest"
                    >Total Bayar</span
                  >
                  <div class="text-right">
                    <p v-if="appliedPromo" class="text-xs text-ink-muted line-through">
                      {{ formatCurrency(planPrice) }}
                    </p>
                    <span v-if="currentPackage"
                      class="text-3xl font-extrabold"
                      :class="finalPrice === 0 ? 'text-green-600' : 'text-cobalt'"
                    >
                      {{ finalPrice === 0 ? 'GRATIS' : formatCurrency(finalPrice) }}
                    </span>
                    <span v-else class="text-sm font-bold text-amber-700">Harga belum tersedia</span>
                  </div>
                </div>
                <p class="text-[10px] text-ink-muted text-right">Termasuk PPN 11% (jika ada)</p>
              </div>

              <!-- Action -->
              <div class="space-y-4">
                <button
                  :disabled="loading || !currentPackage"
                  @click="handleCheckout"
                  class="btn-primary w-full !py-5 flex items-center justify-center gap-3 group text-lg shadow-xl shadow-cobalt/20"
                >
                  <i v-if="loading" class="fa-solid fa-circle-notch animate-spin"></i>
                  <span v-else>Bayar Sekarang</span>
                  <i
                    v-if="!loading"
                    class="fa-solid fa-arrow-right transition-transform group-hover:translate-x-2"
                  ></i>
                </button>

                <!-- Payment Simulation (Dev only) -->
                <button
                  v-if="isDevelopment"
                  :disabled="!currentPackage"
                  @click="simulatePaymentSuccess"
                  class="w-full py-3 border-2 border-dashed border-cobalt text-cobalt font-bold rounded-xl hover:bg-cobalt/5 transition-all text-sm"
                >
                  <i class="fa-solid fa-vial mr-2"></i> Simulasi Bayar Berhasil (Dev Only)
                </button>

                <p class="text-[10px] text-center text-ink-muted leading-relaxed px-4">
                  Dengan mengklik tombol di atas, Anda setuju dengan
                  <router-link to="/terms" target="_blank" rel="noopener noreferrer" class="underline hover:text-cobalt">Syarat & Ketentuan</router-link> serta
                  <router-link to="/privacy" target="_blank" rel="noopener noreferrer" class="underline hover:text-cobalt">Kebijakan Privasi</router-link> kami.
                </p>
              </div>
            </div>
          </div>

          <!-- Back Link -->
          <div class="mt-8 text-center animate-fade-in delay-300">
            <router-link
              :to="invitation?.id ? `/invitation/${invitation.id}/edit` : '/create'"
              class="text-sm font-bold text-cobalt/40 hover:text-cobalt transition-all flex items-center justify-center gap-2 group"
            >
              <i
                class="fa-solid fa-chevron-left text-[10px] transition-transform group-hover:-translate-x-1"
              ></i>
              <span>Kembali Edit Undangan</span>
            </router-link>
          </div>
        </div>
      </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMyInvitationBySlug, updateInvitation } from '@/api/invitation'
import { createPayment, getPackages } from '@/api/payment'
import { validatePromoCode } from '@/api/promo'
import { resendVerification } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'
import { analytics } from '@/api/analytics'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const toast = useToast()

const invitation = ref(null)
const loading = ref(false)
const ownershipError = ref('')
const missingSlugError = ref('')
const previewImageFailed = ref(false)
const isInitializingPackages = ref(true)
const DEFAULT_CHECKOUT_IMAGE = '/assets/templates/royal-emerald.webp'
const isDevelopment = computed(() => import.meta.env.DEV)
const isEmailVerified = computed(
  () => authStore.user?.provider === 'google' || Boolean(authStore.user?.emailVerifiedAt),
)

const templateSlug = computed(
  () =>
    invitation.value?.template_slug ||
    invitation.value?.templateSlug ||
    invitation.value?.templateDesign?.slug ||
    '',
)

const templateDisplayName = computed(() => {
  const raw =
    invitation.value?.templateDesign?.name ||
    templateSlug.value ||
    'Dark Elegant'
  return String(raw).replace(/-/g, ' ')
})

const checkoutPreviewImage = computed(() => {
  if (previewImageFailed.value) return DEFAULT_CHECKOUT_IMAGE
  const c = invitation.value?.content || {}
  if (c.photoCoupleUrl) return c.photoCoupleUrl
  if (c.bridePhotoUrl) return c.bridePhotoUrl
  if (c.groomPhotoUrl) return c.groomPhotoUrl
  if (templateSlug.value) return `/assets/templates/${templateSlug.value}.webp`
  return DEFAULT_CHECKOUT_IMAGE
})

function onPreviewImageError(e) {
  if (!previewImageFailed.value) {
    previewImageFailed.value = true
    return
  }
  if (e?.target) e.target.onerror = null
}

const resendingVerification = ref(false)

async function handleResendVerification() {
  if (resendingVerification.value) return
  resendingVerification.value = true
  try {
    const res = await resendVerification()
    toast.success(res?.message || 'Link verifikasi email berhasil dikirim!')
  } catch (err) {
    toast.error(err?.response?.data?.message || err?.message || 'Gagal mengirim link verifikasi.')
  } finally {
    resendingVerification.value = false
  }
}

const loadSnapScript = () => {
  return new Promise((resolve, reject) => {
    if (window.snap) return resolve(true)

    const clientKey = import.meta.env.VITE_MIDTRANS_CLIENT_KEY
    if (!clientKey) {
      return reject('Konfigurasi pembayaran tidak lengkap. Hubungi admin.')
    }

    const isProductionEnv = import.meta.env.VITE_MIDTRANS_IS_PRODUCTION
    const isProduction =
      isProductionEnv === undefined ? !clientKey.startsWith('SB-') : isProductionEnv === 'true'
    const script = document.createElement('script')
    script.src = isProduction
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js'
    script.setAttribute('data-client-key', clientKey)
    script.onload = () => resolve(true)
    script.onerror = () => reject('Snap.js gagal dimuat')
    document.body.appendChild(script)
  })
}

const handleRelogin = () => {
  authStore.logout()
  router.push('/')
}

// Pricing tiers (loaded from backend — single source of truth)
const packages = ref([])
const packagesError = ref('')
const selectedPackage = ref('premium') // default to Best Seller

const currentPackage = computed(
  () => packages.value.find((p) => p.id === selectedPackage.value) || null,
)
const planName = computed(() => currentPackage.value?.label || 'Paket')
const planPrice = computed(() => currentPackage.value?.price ?? 0)

// Tier differences shown under each radio. Source: features from GET /payment/packages.
function packageHighlights(pkg) {
  const f = pkg?.features
  if (!f) return []
  return [
    { text: `Galeri hingga ${f.galleryLimit} foto`, included: f.gallery && f.galleryLimit > 0 },
    { text: 'Upload musik MP3 sendiri', included: !!f.customMusic },
    { text: 'Tanpa watermark SatuUndangan', included: !f.watermark },
    { text: 'Subdomain custom (nama.satuundangan.id)', included: !!f.subdomain },
  ]
}

// Warn when the draft holds more than the selected tier can serve (e.g. user
// built the invitation on a bigger tier, then downgrades at checkout).
const packageWarnings = computed(() => {
  const f = currentPackage.value?.features
  const inv = invitation.value
  if (!f || !inv) return []
  const content = inv.content || {}
  const warnings = []
  const photos = Array.isArray(content.galleryImages) ? content.galleryImages.length : 0
  if (photos > f.galleryLimit) {
    warnings.push(
      `Galeri berisi ${photos} foto, paket ${planName.value} hanya menampilkan ${f.galleryLimit} foto pertama.`,
    )
  }
  if (content.isCustomMusic && !f.customMusic) {
    warnings.push('Musik MP3 buatanmu tidak akan diputar, diganti tanpa musik kustom.')
  }
  if (inv.subdomain && !f.subdomain) {
    warnings.push(`Subdomain ${inv.subdomain}.satuundangan.id tidak aktif di paket ini.`)
  }
  return warnings
})

const recommendedUpgradePackage = computed(() => {
  if (!packageWarnings.value.length || !invitation.value) return null
  const content = invitation.value.content || {}
  const photos = Array.isArray(content.galleryImages) ? content.galleryImages.length : 0
  const needsCustomMusic = Boolean(content.isCustomMusic)
  const needsSubdomain = Boolean(invitation.value.subdomain)

  return (
    packages.value.find((pkg) => {
      const f = pkg?.features
      if (!f) return false
      if (photos > (f.galleryLimit ?? 0)) return false
      if (needsCustomMusic && !f.customMusic) return false
      if (needsSubdomain && !f.subdomain) return false
      return true
    }) || null
  )
})

// Promo Code
const promoCode = ref('')
const promoLoading = ref(false)
const promoError = ref('')
const appliedPromo = ref(null)

const finalPrice = computed(() =>
  appliedPromo.value ? appliedPromo.value.final_price : planPrice.value,
)

async function applyPromo() {
  const code = promoCode.value.trim().toUpperCase()
  if (!code) {
    promoError.value = 'Masukkan kode promo terlebih dahulu.'
    return
  }
  if (!invitation.value?.id) return

  promoLoading.value = true
  promoError.value = ''
  try {
    const res = await validatePromoCode(code, invitation.value.id, planPrice.value)
    if (res.success) {
      appliedPromo.value = res.data
      promoCode.value = ''
      analytics.trackAction('Checkout - Promo Applied', {
        invitation_id: invitation.value.id,
        package: selectedPackage.value,
      })
    } else {
      promoError.value = res.message || 'Kode promo tidak valid'
      analytics.trackAction('Checkout - Promo Failed', {
        invitation_id: invitation.value.id,
        package: selectedPackage.value,
        reason: 'invalid_promo',
      })
    }
  } catch (err) {
    promoError.value = err.message || 'Kode promo tidak valid atau sudah tidak berlaku'
    analytics.trackAction('Checkout - Promo Failed', {
      invitation_id: invitation.value?.id,
      package: selectedPackage.value,
      reason: 'promo_error',
    })
  } finally {
    promoLoading.value = false
  }
}

function removePromo() {
  appliedPromo.value = null
  promoError.value = ''
  promoCode.value = ''
}

// Switching tier changes the base price → discard any applied promo (stale base)
watch(selectedPackage, (nextPkg) => {
  if (appliedPromo.value) removePromo()
  if (!isInitializingPackages.value && invitation.value?.id) {
    analytics.trackAction('Checkout - Package Changed', {
      invitation_id: invitation.value.id,
      package: nextPkg,
    })
  }
})

async function loadPricingPackages() {
  packagesError.value = ''
  try {
    const result = await getPackages()
    if (!Array.isArray(result) || result.length === 0) throw new Error('Paket tidak tersedia')
    packages.value = result
    // Honor a pre-selected tier from query (?package=eksklusif)
    const q = route.query.package
    if (q && packages.value.some((p) => p.id === q)) selectedPackage.value = q
    else if (invitation.value && packages.value.some((p) => p.id === invitation.value.package)) {
      selectedPackage.value = invitation.value.package
    }
  } catch (e) {
    console.error('Gagal memuat paket:', e)
    packages.value = []
    packagesError.value = 'Paket dan harga belum dapat dimuat.'
  }
}

onMounted(async () => {
  try {
    await loadPricingPackages()

    const slug = route.query.slug
    if (!slug) {
      missingSlugError.value =
        'Pilih undangan yang ingin diaktifkan terlebih dahulu dari daftar undangan Anda.'
      return
    }

    loading.value = true
    const response = await getMyInvitationBySlug(slug)
    const invData = response.data || response

    // Safety Guard: If already published, redirect away
    if (invData.is_published || invData.isPublished) {
      toast.info('Undangan Anda sudah aktif/published.')
      router.push('/invitations')
      return
    }

    invitation.value = invData
    previewImageFailed.value = false
    // A package chosen before editing is stored on the draft. Only an explicit
    // checkout URL choice should override it.
    if (
      !packages.value.some((pkg) => pkg.id === route.query.package) &&
      packages.value.some((pkg) => pkg.id === invData.package)
    ) {
      selectedPackage.value = invData.package
    }
    analytics.trackAction('Checkout - Viewed', {
      invitation_id: invData.id,
      template_id: invData.templateDesignId,
      package: selectedPackage.value,
      payment_purpose: 'invitation',
    })
  } catch (err) {
    if (
      err.message?.includes('not the owner') ||
      err.message?.includes('403') ||
      err.message?.includes('Forbidden')
    ) {
      ownershipError.value =
        'Undangan ini bukan milik akun Anda yang sedang aktif. Silakan login dengan akun yang benar.'
    } else if (
      err.message?.includes('401') ||
      err.message?.includes('Unauthorized') ||
      err.message?.includes('token')
    ) {
      ownershipError.value =
        'Sesi Anda sudah berakhir. Silakan login ulang untuk melanjutkan pembayaran.'
    } else if (err.status === 404 || err.message?.includes('not found')) {
      missingSlugError.value =
        'Undangan tidak ditemukan atau sudah dihapus. Silakan pilih undangan dari daftar Anda.'
    } else {
      ownershipError.value = 'Gagal memuat undangan. Silakan coba lagi.'
    }
    console.error('Gagal memuat undangan:', err)
  } finally {
    loading.value = false
    isInitializingPackages.value = false
  }
})

const simulatePaymentSuccess = async () => {
  if (!invitation.value || !currentPackage.value) return

  loading.value = true
  try {
    // Sending both to be 100% sure about backend compatibility
    await updateInvitation(invitation.value.id, {
      isPublished: true,
      is_published: true,
      package: selectedPackage.value,
    })

    loading.value = false
    toast.success('Simulasi pembayaran berhasil! Undangan Anda kini aktif.')
    router.push('/invitations')
  } catch (err) {
    console.error('Gagal aktivasi simulasi:', err)
    toast.error(err.message || 'Simulasi pembayaran gagal di sisi server')
    loading.value = false
  }
}

function friendlyCheckoutError(err) {
  const raw = err?.response?.data?.message || err?.message || ''
  if (/network|failed to fetch/i.test(raw)) {
    return 'Koneksi internet terputus. Periksa jaringan Anda lalu coba lagi.'
  }
  if (/midtrans/i.test(raw)) {
    return 'Layanan pembayaran sedang sibuk. Silakan coba beberapa saat lagi.'
  }
  return raw || 'Pembayaran belum dapat diproses saat ini. Silakan coba lagi.'
}

const handleCheckout = async () => {
  if (!invitation.value) return
  if (!currentPackage.value) {
    toast.error('Muat paket dan harga terlebih dahulu sebelum melanjutkan.')
    return
  }

  if (!authStore.user?.email) {
    toast.warning('Silakan masuk ke akun Anda terlebih dahulu untuk melanjutkan pembayaran.')
    router.push({ path: '/', query: { login: 'true' } })
    return
  }

  loading.value = true
  try {
    const payload = { invitation_id: invitation.value.id, package: selectedPackage.value }
    if (appliedPromo.value) payload.promo_code = appliedPromo.value.code
    Object.assign(payload, await analytics.checkoutContext())
    const data = await createPayment(payload)

    if (data.is_free) {
      analytics.trackAction('Payment - Completed', {
        invitation_id: invitation.value.id,
        template_id: invitation.value.templateDesignId,
        package: selectedPackage.value,
        is_free: true,
        payment_type: 'promo_100',
        amount: 0,
        currency: 'IDR',
      })
      toast.success('Undangan sudah aktif. Tambahkan tamu untuk mulai membagikannya.')
      router.push({ path: '/guests', query: { slug: invitation.value.slug } })
      return
    }

    if (data.token) {
      analytics.trackAction('Checkout - Started', {
        invitation_id: invitation.value.id,
        template_id: invitation.value.templateDesignId,
        package: selectedPackage.value,
        payment_purpose: 'invitation',
      })
      try {
        await loadSnapScript()
        window.snap.pay(data.token, {
          onSuccess: (result) => {
            router.push(buildPaymentResultPath('/payment/finish', result, data.order_id))
          },
          onPending: (result) => {
            analytics.trackAction('Payment - Pending', {
              invitation_id: invitation.value?.id,
              package: selectedPackage.value,
              transaction_id: data.order_id,
            })
            router.push(buildPaymentResultPath('/payment/pending', result, data.order_id))
          },
          onError: (result) => {
            console.error('Payment error:', result)
            analytics.trackAction('Payment - Error', {
              invitation_id: invitation.value?.id,
              package: selectedPackage.value,
              transaction_id: data.order_id,
              error_code: String(result?.status_code || 'snap_error'),
            })
            router.push(buildPaymentResultPath('/payment/error', result, data.order_id))
          },
          onClose: () => {
            analytics.trackAction('Payment - Snap Closed', {
              invitation_id: invitation.value?.id,
              package: selectedPackage.value,
              transaction_id: data.order_id,
            })
          },
        })
        return
      } catch (err) {
        console.error('Snap error:', err)
        if (data.redirect_url) {
          window.location.href = data.redirect_url
          return
        }
      }
    }

    // Redirect fallback when Snap popup cannot be used
    if (data.redirect_url) {
      window.location.href = data.redirect_url
      return
    }
  } catch (err) {
    console.error('Checkout gagal:', err)
    analytics.trackAction('Checkout - Payment Create Failed', {
      invitation_id: invitation.value?.id,
      package: selectedPackage.value,
      error_code: String(err?.code || err?.status || 'create_payment_failed'),
    })
    if (err.code === 'MAINTENANCE') {
      toast.warning(err.message || 'Pembelian dinonaktifkan sementara karena perawatan.')
      return
    }
    toast.error(friendlyCheckoutError(err))
  } finally {
    loading.value = false
  }
}

const formatDate = (date) => {
  if (!date || date === '') return '-'
  const d = new Date(date)
  if (isNaN(d.getTime())) return '-'
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const formatCurrency = (value) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(value)
}

function buildPaymentResultPath(path, result = {}, fallbackOrderId = '') {
  const params = new URLSearchParams()
  const orderId = result?.order_id || fallbackOrderId

  if (orderId) params.set('order_id', orderId)
  if (result?.status_code) params.set('status_code', result.status_code)
  if (result?.transaction_status) params.set('transaction_status', result.transaction_status)

  const query = params.toString()
  return query ? `${path}?${query}` : path
}

defineExpose({
  invitation,
  packages,
  currentPackage,
  selectedPackage,
  isEmailVerified,
  handleCheckout,
  simulatePaymentSuccess,
  handleResendVerification,
  resendingVerification,
})
</script>

<style scoped>

.card {
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 300ms;
}

::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background-color: rgba(164, 113, 72, 0.2); /* bg-cobalt/20 */
  border-radius: 9999px;
}
::-webkit-scrollbar-thumb:hover {
  background-color: rgba(164, 113, 72, 0.4); /* bg-cobalt/40 */
}
</style>
