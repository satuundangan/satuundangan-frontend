<template>
  <nav
    ref="navRef"
    :class="[
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b',
      isScrolled
        ? 'bg-white/95 backdrop-blur-md shadow-[0_4px_20px_rgba(17,19,21,0.04)] border-[#EAECEF] py-3'
        : 'bg-white/85 backdrop-blur-sm border-transparent py-4',
    ]"
  >
    <div class="max-w-7xl mx-auto px-5 sm:px-6 flex justify-between items-center gap-4">
      <!-- Architectural Brand Logo -->
      <router-link to="/" class="focus:outline-none shrink-0">
        <BrandLogo variant="light" size="md" />
      </router-link>

      <!-- Desktop Centered Hairline Pill Menu -->
      <ul
        class="hidden lg:flex items-center gap-1 bg-[#F7F8FA] border border-[#EAECEF] rounded-full p-1"
      >
        <li>
          <a
            :href="getHref({ href: '#pricing' })"
            @click.prevent="handleNavClick({ href: '#pricing' })"
            class="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs lg:text-[13px] font-medium text-[#6B7280] hover:text-[#111315] hover:bg-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Harga
          </a>
        </li>
        <li>
          <a
            :href="getHref({ href: '#templates' })"
            @click.prevent="handleNavClick({ href: '#templates' })"
            class="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs lg:text-[13px] font-medium text-[#6B7280] hover:text-[#111315] hover:bg-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Katalog Desain
          </a>
        </li>
        <li>
          <a
            :href="getHref({ href: '#features' })"
            @click.prevent="handleNavClick({ href: '#features' })"
            class="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs lg:text-[13px] font-medium text-[#6B7280] hover:text-[#111315] hover:bg-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Fitur
          </a>
        </li>

        <!-- Tools Dropdown -->
        <li class="relative" ref="toolsDropdownRef">
          <button
            @click="toolsDropdownOpen = !toolsDropdownOpen"
            type="button"
            :aria-expanded="toolsDropdownOpen"
            aria-haspopup="menu"
            :class="[
              'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs lg:text-[13px] font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2',
              toolsDropdownOpen
                ? 'bg-white text-[#111315] shadow-xs'
                : 'text-[#6B7280] hover:text-[#111315] hover:bg-white',
            ]"
          >
            <span>Tools Gratis</span>
            <i
              class="pi pi-chevron-down text-[10px] transition-transform duration-200"
              :class="{ 'rotate-180': toolsDropdownOpen }"
              aria-hidden="true"
            ></i>
          </button>

          <!-- Dropdown Menu -->
          <transition name="dropdown-fade">
            <div
              v-if="toolsDropdownOpen"
              class="absolute left-0 mt-3 w-64 bg-white border border-[#EAECEF] rounded-2xl shadow-[0_18px_40px_-12px_rgba(17,19,21,0.12)] py-2 z-50"
            >
              <router-link
                to="/wedding-planner"
                @click="toolsDropdownOpen = false"
                class="flex items-start gap-3 px-4 py-2.5 hover:bg-[#F7F8FA] transition-colors group"
              >
                <div
                  class="w-8 h-8 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0 mt-0.5"
                >
                  <i class="pi pi-calculator text-xs" aria-hidden="true"></i>
                </div>
                <div>
                  <p class="text-xs font-semibold text-[#111315] group-hover:text-[#2563EB] transition-colors">
                    Wedding Planner
                  </p>
                  <p class="text-[11px] text-[#6B7280] leading-tight mt-0.5">
                    Budget calculator &amp; susunan acara
                  </p>
                </div>
              </router-link>

              <router-link
                to="/tools/love-calculator"
                @click="toolsDropdownOpen = false"
                class="flex items-start gap-3 px-4 py-2.5 hover:bg-[#F7F8FA] transition-colors group"
              >
                <div
                  class="w-8 h-8 rounded-xl bg-orange-50 text-[#EA724E] flex items-center justify-center shrink-0 mt-0.5"
                >
                  <i class="pi pi-heart text-xs" aria-hidden="true"></i>
                </div>
                <div>
                  <p class="text-xs font-semibold text-[#111315] group-hover:text-[#EA724E] transition-colors">
                    Kalkulator Jodoh
                  </p>
                  <p class="text-[11px] text-[#6B7280] leading-tight mt-0.5">
                    Cek chemistry nama &amp; weton Jawa
                  </p>
                </div>
              </router-link>
            </div>
          </transition>
        </li>

        <li>
          <a
            :href="getHref({ href: '/blog' })"
            @click.prevent="handleNavClick({ href: '/blog' })"
            class="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs lg:text-[13px] font-medium text-[#6B7280] hover:text-[#111315] hover:bg-white transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            Blog &amp; Tips
          </a>
        </li>
      </ul>

      <!-- CTA & User (Desktop) -->
      <div class="hidden lg:flex items-center gap-2.5 shrink-0">
        <template v-if="userName">
          <div class="relative">
            <button
              @click="toggleDropdown"
              class="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full border border-[#EAECEF] bg-white hover:border-[#111315] transition-colors cursor-pointer"
            >
              <div
                class="w-7 h-7 bg-[#EFF6FF] text-[#2563EB] font-semibold rounded-full flex items-center justify-center text-xs"
              >
                {{ userName.charAt(0).toUpperCase() }}
              </div>
              <span class="text-[13px] font-medium text-[#111315] max-w-[110px] truncate">{{
                userName
              }}</span>
              <i class="pi pi-chevron-down text-[10px] text-[#6B7280]" aria-hidden="true"></i>
            </button>

            <!-- Dropdown -->
            <div
              v-if="dropdownOpen"
              ref="dropdownRef"
              class="absolute right-0 mt-3 w-48 bg-white border border-[#EAECEF] rounded-2xl shadow-[0_18px_40px_-12px_rgba(17,19,21,0.12)] z-50 py-2"
            >
              <div class="px-4 py-2 border-b border-[#EAECEF] mb-1">
                <p class="text-[11px] text-[#6B7280]">Masuk sebagai</p>
                <p class="text-xs font-semibold text-[#111315] truncate">{{ userName }}</p>
              </div>
              <router-link
                to="/dashboard"
                class="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#111315] hover:bg-[#F7F8FA] hover:text-[#2563EB] transition-colors"
              >
                <i class="pi pi-chart-line w-4 text-[#6B7280]" aria-hidden="true"></i>
                Dashboard
              </router-link>
              <router-link
                to="/settings"
                class="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#111315] hover:bg-[#F7F8FA] hover:text-[#2563EB] transition-colors"
              >
                <i class="pi pi-cog w-4 text-[#6B7280]" aria-hidden="true"></i>
                Pengaturan
              </router-link>
              <div class="border-t border-[#EAECEF] my-1"></div>
              <button
                @click="handleLogout"
                class="w-full text-left px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <i class="pi pi-sign-out w-4 text-red-500" aria-hidden="true"></i>
                Logout
              </button>
            </div>
          </div>
        </template>

        <template v-else>
          <button
            type="button"
            @click="show = true"
            class="px-4 py-2 rounded-xl border border-[#EAECEF] bg-white hover:border-[#111315] text-[13px] font-medium text-[#111315] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]"
          >
            Masuk
          </button>
          <button
            type="button"
            @click="$emit('create-invitation')"
            class="bg-[#111315] hover:bg-[#2563EB] text-white text-[13px] px-5 py-2 rounded-xl transition-colors duration-200 font-medium whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2"
          >
            Buat Undangan
          </button>
        </template>
      </div>

      <!-- Mobile & Tablet Menu Button -->
      <button
        type="button"
        @click="sidebarOpen = true"
        :aria-expanded="sidebarOpen"
        class="lg:hidden w-11 h-11 rounded-full border border-[#EAECEF] bg-[#F7F8FA] text-[#111315] hover:border-[#111315] transition-colors flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2"
        aria-label="Menu Navigasi"
      >
        <i class="pi pi-bars text-sm" aria-hidden="true"></i>
      </button>
    </div>

    <!-- Hairline GSAP Scroll Progress Bar -->
    <div
      class="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] overflow-hidden"
      aria-hidden="true"
    >
      <div
        ref="progressBarRef"
        class="h-full w-full bg-gradient-to-r from-[#2563EB] via-[#60A5FA] to-[#EA724E] origin-left scale-x-0"
      ></div>
    </div>
  </nav>

  <!-- Mobile Sidebar -->
  <transition name="slide-fade">
    <div v-if="sidebarOpen" class="fixed inset-0 z-[100]" @click="sidebarOpen = false">
      <div class="absolute inset-0 bg-[#111315]/35 backdrop-blur-xs transition-opacity"></div>

      <aside
        class="absolute top-0 right-0 w-[85%] max-w-sm h-full bg-white shadow-2xl p-6 flex flex-col z-10 border-l border-[#EAECEF]"
        @click.stop
      >
        <div class="flex justify-between items-center mb-6 pb-4 border-b border-[#EAECEF]">
          <BrandLogo variant="light" size="sm" />
          <button
            @click="sidebarOpen = false"
            class="w-9 h-9 rounded-full border border-[#EAECEF] flex items-center justify-center text-[#6B7280] hover:text-[#111315] hover:border-[#111315] transition cursor-pointer"
            aria-label="Tutup Menu"
          >
            <i class="pi pi-times text-sm" aria-hidden="true"></i>
          </button>
        </div>

        <ul class="space-y-1.5 flex-1 overflow-y-auto pr-1">
          <li v-for="item in menuItems" :key="item.text">
            <a
              :href="getHref(item)"
              @click.prevent="handleNavClick(item)"
              class="text-[15px] font-medium text-[#111315] hover:text-[#2563EB] hover:bg-[#F7F8FA] flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              <span>{{ item.text }}</span>
              <span
                v-if="item.badge"
                class="text-[10px] uppercase tracking-wider font-semibold bg-[#EFF6FF] text-[#2563EB] px-2.5 py-0.5 rounded-full border border-[#BFDBFE]"
              >
                {{ item.badge }}
              </span>
            </a>
          </li>
        </ul>

        <div class="space-y-3 pt-5 border-t border-[#EAECEF]">
          <template v-if="userName">
            <div class="flex items-center gap-3 mb-2">
              <div
                class="w-9 h-9 bg-[#EFF6FF] text-[#2563EB] rounded-full flex items-center justify-center font-semibold text-sm"
              >
                {{ userName.charAt(0).toUpperCase() }}
              </div>
              <div class="min-w-0">
                <p class="text-xs text-[#6B7280]">Halo,</p>
                <p class="text-sm font-semibold text-[#111315] truncate">{{ userName }}</p>
              </div>
            </div>
            <router-link
              to="/dashboard"
              class="w-full text-center py-2.5 rounded-full border border-[#EAECEF] text-sm font-medium text-[#111315] hover:border-[#111315] block"
            >
              Dashboard
            </router-link>
            <router-link
              to="/templates"
              class="w-full text-center py-2.5 rounded-full bg-[#111315] hover:bg-[#2563EB] text-white text-sm font-medium block transition-colors"
            >
              Buat Undangan
            </router-link>
            <button
              @click="handleLogout"
              class="w-full text-red-600 py-2 text-xs font-medium hover:underline cursor-pointer"
            >
              Logout
            </button>
          </template>
          <template v-else>
            <button
              @click="show = true; sidebarOpen = false"
              class="w-full py-2.5 rounded-full border border-[#EAECEF] text-sm font-medium text-[#111315] hover:border-[#111315] cursor-pointer"
            >
              Masuk
            </button>
            <button
              @click="$emit('create-invitation'); sidebarOpen = false"
              class="w-full py-2.5 rounded-full bg-[#111315] hover:bg-[#2563EB] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Buat Undangan Gratis
            </button>
          </template>
        </div>
      </aside>
    </div>
  </transition>

  <AuthModal :show="show" :authMode="authMode" @update:authMode="authMode = $event" @close="show = false" />
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import AuthModal from '@/components/modal/AuthModal.vue'
import BrandLogo from '@/components/landing/BrandLogo.vue'
import { useAuthStore } from '@/stores/auth'
import Swal from 'sweetalert2'
import { useToast } from 'vue-toastification'
import { onClickOutside } from '@vueuse/core'
import { useRoute, useRouter } from 'vue-router'
import { createLandingMotion } from '@/utils/landingMotion'

const navRef = ref(null)
const progressBarRef = ref(null)
const show = ref(false)
const authMode = ref('login')
const sidebarOpen = ref(false)
const isScrolled = ref(false)
const router = useRouter()
let cleanupNavMotion = null

watch(sidebarOpen, (val) => {
  if (val) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

const auth = useAuthStore()
const route = useRoute()
const userName = computed(() => auth.user?.name || null)

// The navbar owns the login/register modal for ?login=true and ?register=true on every page.
watch(
  () => route.query,
  (query) => {
    if (query?.login === 'true') {
      authMode.value = 'login'
      show.value = true
    } else if (query?.register === 'true') {
      authMode.value = 'register'
      show.value = true
    }
  },
  { immediate: true },
)

const toast = useToast()
const dropdownOpen = ref(false)
const dropdownRef = ref(null)

const toolsDropdownOpen = ref(false)
const toolsDropdownRef = ref(null)

const menuItems = [
  { text: 'Harga', href: '#pricing' },
  { text: 'Katalog Desain', href: '#templates' },
  { text: 'Fitur', href: '#features' },
  { text: 'Wedding Planner', href: '/wedding-planner', badge: 'Tools' },
  { text: 'Kalkulator Jodoh', href: '/tools/love-calculator', badge: 'Tools' },
  { text: 'Blog & Tips', href: '/blog' },
]

const getHref = (item) => {
  if (item.href === '#' || item.href === '') {
    return '/'
  }
  if (item.href.startsWith('#') && route.path !== '/') {
    return '/' + item.href
  }
  return item.href
}

const handleNavClick = (item) => {
  sidebarOpen.value = false

  // Direct page routes like /blog
  if (item.href.startsWith('/') && !item.href.startsWith('/#')) {
    router.push(item.href)
    return
  }

  // Home / Top of page
  if (item.href === '#' || item.href === '' || item.href === '/') {
    if (route.path !== '/') {
      router.push('/')
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    return
  }

  // Hash links like #features, #templates, #pricing
  if (route.path !== '/') {
    router.push('/' + item.href)
  } else {
    const el = document.querySelector(item.href)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }
}

onClickOutside(dropdownRef, () => {
  dropdownOpen.value = false
})

onClickOutside(toolsDropdownRef, () => {
  toolsDropdownOpen.value = false
})

const toggleDropdown = () => {
  dropdownOpen.value = !dropdownOpen.value
}
defineEmits(['create-invitation'])

const handleLogout = async () => {
  const result = await Swal.fire({
    title: 'Logout?',
    text: 'Sesi anda akan berakhir.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#a47148', // mocha
    cancelButtonColor: '#e5e7eb',
    confirmButtonText: 'Ya, Logout',
    cancelButtonText: 'Batal',
    customClass: {
       cancelButton: 'text-gray-600'
    }
  })

  if (result.isConfirmed) {
    auth.logout({ userInitiated: true })
    toast.success('Berhasil logout')
    router.push('/')
  }
}

const handleScroll = () => {
  isScrolled.value = window.scrollY > 50
}

const handleKeydown = (event) => {
  if (event.key === 'Escape') {
    sidebarOpen.value = false
    toolsDropdownOpen.value = false
    dropdownOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('keydown', handleKeydown)

  cleanupNavMotion = createLandingMotion(navRef.value, ({ gsap: g }) => {
    if (!progressBarRef.value) return
    g.fromTo(
      progressBarRef.value,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.25,
        },
      },
    )
  })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('keydown', handleKeydown)
  cleanupNavMotion?.()
  cleanupNavMotion = null
})
</script>

<style scoped>
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease;
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.96);
}
</style>
