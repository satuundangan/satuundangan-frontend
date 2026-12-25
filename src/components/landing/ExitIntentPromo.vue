<template>
  <Transition name="fade-promo">
    <div
      v-if="isVisible && promoData"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-promo-title"
      class="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 p-0 bg-[#111315]/55 backdrop-blur-xs"
      @click.self="close"
    >
      <div
        class="bg-white w-full sm:w-[460px] sm:rounded-2xl rounded-t-3xl shadow-2xl overflow-hidden flex flex-col sm:max-h-[90vh] max-h-[85vh] border border-[#EAECEF]"
      >
        <!-- Top bar with close button -->
        <div class="flex items-center justify-between px-6 pt-5 pb-2">
          <span class="text-xs font-medium text-[#2563EB]">Kode Promo Aktif</span>
          <button
            type="button"
            @click="close"
            class="w-9 h-9 rounded-xl border border-[#EAECEF] text-[#6B7280] hover:text-[#111315] hover:border-[#111315] transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]"
            aria-label="Tutup promo"
          >
            <i class="pi pi-times text-xs" aria-hidden="true"></i>
          </button>
        </div>

        <!-- Content -->
        <div class="p-6 pt-2 text-left overflow-y-auto custom-scrollbar">
          <h3
            id="exit-promo-title"
            class="font-display text-2xl text-[#111315] font-medium tracking-[-0.025em] mb-2"
          >
            Simpan kode potongan sebelum keluar
          </h3>
          <p class="text-[#6B7280] mb-6 text-sm leading-relaxed">
            {{ promoData.text || 'Gunakan kode berikut saat checkout undangan digital SatuUndangan.' }}
          </p>

          <!-- Promo Code Box -->
          <div class="bg-[#F7F8FA] border border-dashed border-[#D3D8E0] rounded-2xl p-5 mb-6 text-center">
            <p class="text-xs text-[#6B7280] font-medium mb-1">Kode Promo</p>
            <p class="text-2xl font-display font-semibold text-[#111315] tracking-wider font-mono">
              {{ promoData.code }}
            </p>
            <p class="mt-2 text-xs font-semibold text-[#2563EB]">
              Potongan {{ formatDiscount(promoData) }}
            </p>
          </div>

          <!-- Actions -->
          <div class="flex flex-col gap-2.5">
            <button
              type="button"
              @click="claimPromo"
              class="w-full bg-[#111315] hover:bg-[#2563EB] text-white py-3.5 rounded-xl font-medium transition-colors text-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2"
            >
              Simpan Kode &amp; Lanjut Daftar
            </button>
            <button
              type="button"
              @click="close"
              class="w-full text-[#6B7280] hover:text-[#111315] py-2 text-xs font-medium transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const isVisible = ref(false)
const promoData = ref(null)
const hasTriggered = ref(false)
const router = useRouter()

const formatDiscount = (promo) => {
  if (!promo) return ''
  if (promo.discount_type === 'percentage') {
    return `${promo.discount_value}%`
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(promo.discount_value)
}

const claimPromo = () => {
  if (promoData.value) {
    localStorage.setItem('savedPromoCode', promoData.value.code)
  }
  close()
  router.push('/register')
}

const close = () => {
  isVisible.value = false
}

const handleKeydown = (e) => {
  if (e.key === 'Escape' && isVisible.value) {
    close()
  }
}

const triggerExitIntent = () => {
  if (hasTriggered.value || !promoData.value) return
  hasTriggered.value = true
  isVisible.value = true
}

const handleMouseLeave = (e) => {
  if (e.clientY < 20) {
    triggerExitIntent()
  }
}

let lastScrollY = 0
let lastScrollTime = 0
let inactivityTimer = null

const handleScroll = () => {
  if (hasTriggered.value) return

  const currentScrollY = window.scrollY
  const currentTime = Date.now()

  if (window.innerWidth <= 768) {
    const timeDiff = currentTime - lastScrollTime
    const scrollDiff = lastScrollY - currentScrollY

    if (scrollDiff > 50 && timeDiff < 100 && currentScrollY < 300) {
      triggerExitIntent()
    }
  }

  lastScrollY = currentScrollY
  lastScrollTime = currentTime

  resetInactivityTimer()
}

const resetInactivityTimer = () => {
  if (inactivityTimer) clearTimeout(inactivityTimer)
  if (window.innerWidth <= 768 && window.scrollY > 200) {
    inactivityTimer = setTimeout(() => {
      triggerExitIntent()
    }, 15000)
  }
}

const fetchActivePromo = async () => {
  try {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'
    const response = await axios.get(`${apiUrl}/promo/active-intent`)
    if (response.data?.success && response.data.data) {
      promoData.value = response.data.data

      document.addEventListener('mouseleave', handleMouseLeave)
      document.addEventListener('scroll', handleScroll, { passive: true })
      resetInactivityTimer()
    }
  } catch (error) {
    console.error('Failed to fetch exit intent promo:', error)
  }
}

let initTimer = null

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
  initTimer = setTimeout(fetchActivePromo, 2000)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('mouseleave', handleMouseLeave)
  document.removeEventListener('scroll', handleScroll)
  if (initTimer) clearTimeout(initTimer)
  if (inactivityTimer) clearTimeout(inactivityTimer)
})
</script>

<style scoped>
.fade-promo-enter-active {
  transition: opacity 0.28s ease;
}
.fade-promo-leave-active {
  transition: opacity 0.22s ease;
}
.fade-promo-enter-from,
.fade-promo-leave-to {
  opacity: 0;
}
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #d3d8e0;
  border-radius: 10px;
}
</style>
