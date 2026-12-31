<template>
  <div
    ref="rootEl"
    class="live-screen-editorial relative w-screen h-[100dvh] overflow-hidden select-none transition-colors duration-700"
    :class="themeClasses.container"
    data-testid="live-screen-container"
    @mousemove="handleUserActivity"
    @touchstart="handleUserActivity"
    @click="handleUserInteraction"
  >
    <!-- ============================================== -->
    <!-- FULL-BLEED PHOTOGRAPHY STAGE (UNOBSTRUCTED)    -->
    <!-- ============================================== -->
    <div class="absolute inset-0 overflow-hidden" data-testid="ambient-slideshow">
      <transition-group name="editorial-fade">
        <img
          v-for="(photo, index) in slidePhotos"
          v-show="currentSlideIndex === index"
          :key="photo"
          :src="photo"
          width="1920"
          height="1080"
          fetchpriority="high"
          alt="Foto momen pernikahan di layar proyektor"
          class="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
          :class="isSlideshowPaused ? '' : 'ken-burns-layer'"
          @error="markBrokenSlide(photo)"
        />
      </transition-group>

      <!-- Directional editorial scrim: keeps faces bright and top/lower typography >= 4.5:1 contrast -->
      <div
        class="absolute inset-0 pointer-events-none transition-colors duration-700"
        :class="themeClasses.scrim"
      />
      <div
        class="absolute top-0 inset-x-0 h-28 pointer-events-none transition-colors duration-700"
        :class="themeClasses.topScrim"
        aria-hidden="true"
      />

      <!-- Subtle architectural hairline frame -->
      <div
        class="hidden sm:block absolute inset-4 md:inset-6 pointer-events-none border transition-colors duration-700"
        :class="themeClasses.hairlineFrame"
        aria-hidden="true"
      />

      <!-- Subtle print-like film grain to soften harsh LED glare -->
      <div class="editorial-grain absolute inset-0 pointer-events-none" aria-hidden="true" />
    </div>

    <!-- ============================================== -->
    <!-- OPERATOR TOOLBAR (AUTO-HIDE, MONOCHROMATIC)    -->
    <!-- ============================================== -->
    <transition name="toolbar-slide">
      <header
        v-show="isToolbarVisible"
        class="absolute top-0 inset-x-0 z-40 px-4 py-3 md:px-8 flex flex-wrap items-center justify-between gap-2 border-b text-xs transition-colors duration-300"
        :class="themeClasses.toolbar"
        data-testid="operator-toolbar"
      >
        <!-- Left: Live Sync & Queue -->
        <div class="flex items-center gap-3">
          <div
            class="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md border"
            :class="themeClasses.toolbarControl"
            data-testid="sync-status"
          >
            <span class="w-2 h-2 rounded-full" :class="syncStatusClass" aria-hidden="true" />
            <span class="font-medium">{{ syncStatusText }}</span>
          </div>

          <div
            v-if="greetingQueue.length > 0"
            class="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border font-medium"
            :class="themeClasses.toolbarAccentControl"
            data-testid="greeting-queue-badge"
          >
            <span>Antrean Sapa: {{ greetingQueue.length }}</span>
          </div>
        </div>

        <!-- Right: Operator Controls (Restrained single-tone) -->
        <div class="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <!-- Theme Selector Dropdown -->
          <div class="relative" data-testid="theme-selector-container">
            <button
              type="button"
              @click.stop="toggleThemeMenu"
              :aria-expanded="isThemeMenuOpen"
              aria-haspopup="menu"
              class="min-h-[38px] px-3 py-1.5 rounded-md border font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              :class="themeClasses.toolbarButton"
              data-testid="btn-toggle-theme"
              title="Pilih tema tampilan proyektor"
            >
              <span>Tema: {{ activeThemeMeta.shortName }}</span>
              <i class="fa-solid fa-chevron-down text-[10px] opacity-70" aria-hidden="true"></i>
            </button>

            <transition name="dropdown-fade">
              <div
                v-if="isThemeMenuOpen"
                role="menu"
                class="absolute right-0 top-full mt-2 w-60 rounded-lg p-1.5 shadow-xl z-50 border"
                :class="themeClasses.dropdownMenu"
                data-testid="theme-dropdown-menu"
              >
                <div
                  class="px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] font-semibold border-b mb-1"
                  :class="themeClasses.dropdownHeaderBorder"
                >
                  Tema Proyektor
                </div>
                <button
                  v-for="item in LIVE_SCREEN_THEMES"
                  :key="item.id"
                  type="button"
                  role="menuitem"
                  @click.stop="setTheme(item.id)"
                  class="w-full text-left px-3 py-2 rounded-md text-xs font-medium flex items-center justify-between transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1"
                  :class="currentTheme === item.id ? themeClasses.dropdownActiveItem : themeClasses.dropdownItem"
                  :data-testid="`theme-option-${item.id}`"
                >
                  <span>{{ item.name }}</span>
                  <i v-if="currentTheme === item.id" class="fa-solid fa-check text-[11px]" aria-hidden="true"></i>
                </button>
              </div>
            </transition>
          </div>

          <!-- Pause / Resume Slideshow (R-39 motion control) -->
          <button
            v-if="slidePhotos.length > 1"
            type="button"
            @click="toggleSlideshow"
            :aria-pressed="isSlideshowPaused"
            class="min-h-[38px] px-3 py-1.5 rounded-md border font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            :class="themeClasses.toolbarButton"
            data-testid="btn-toggle-slideshow"
            :title="isSlideshowPaused ? 'Lanjutkan slideshow foto' : 'Jeda slideshow foto'"
          >
            <i :class="isSlideshowPaused ? 'fa-solid fa-play text-[10px]' : 'fa-solid fa-pause text-[10px]'" aria-hidden="true"></i>
            <span class="hidden md:inline">{{ isSlideshowPaused ? 'Putar Foto' : 'Jeda Foto' }}</span>
          </button>

          <!-- Test Greeting Simulation -->
          <button
            type="button"
            @click="triggerGreetingSimulation"
            class="min-h-[38px] px-3 py-1.5 rounded-md border font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            :class="themeClasses.toolbarAccentControl"
            data-testid="btn-test-greeting"
            title="Simulasi sambutan tamu check-in"
          >
            <span>Tes Sambutan</span>
          </button>

          <!-- Audio Chime Toggle -->
          <button
            type="button"
            @click="toggleAudio"
            :aria-pressed="isAudioEnabled"
            class="min-h-[38px] px-3 py-1.5 rounded-md border font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            :class="themeClasses.toolbarButton"
            data-testid="btn-toggle-audio"
            :title="isAudioEnabled ? 'Matikan suara chime' : 'Aktifkan suara chime'"
          >
            <i :class="isAudioEnabled ? 'fa-solid fa-volume-high text-[11px]' : 'fa-solid fa-volume-xmark text-[11px] opacity-60'" aria-hidden="true"></i>
            <span>{{ isAudioEnabled ? 'Suara: ON' : 'Suara: OFF' }}</span>
          </button>

          <!-- Fullscreen Toggle -->
          <button
            type="button"
            @click="toggleFullscreen"
            :aria-pressed="isFullscreen"
            class="min-h-[38px] px-3 py-1.5 rounded-md border font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
            :class="themeClasses.toolbarButton"
            data-testid="btn-toggle-fullscreen"
            :title="isFullscreen ? 'Keluar layar penuh' : 'Masuk layar penuh'"
          >
            <i :class="isFullscreen ? 'fa-solid fa-compress text-[11px]' : 'fa-solid fa-expand text-[11px]'" aria-hidden="true"></i>
            <span class="hidden sm:inline">{{ isFullscreen ? 'Keluar Penuh' : 'Layar Penuh' }}</span>
          </button>
        </div>
      </header>
    </transition>

    <!-- ============================================== -->
    <!-- EDITORIAL STAGE: TOP FOLIO + LOWER ASYMMETRIC  -->
    <!-- ============================================== -->
    <main class="relative z-10 w-full h-full flex flex-col justify-between px-6 pt-8 pb-20 sm:px-10 sm:pt-10 md:px-14 md:pt-12 md:pb-24">
      <!-- Top Editorial Folio (Quiet ceremony label + tabular clock) -->
      <div class="flex items-center justify-between gap-4 w-full">
        <div class="flex items-center gap-3 min-w-0">
          <span class="hidden sm:block w-8 h-px shrink-0" :class="themeClasses.accentRule" aria-hidden="true"></span>
          <p
            class="text-[11px] sm:text-xs uppercase tracking-[0.26em] font-medium truncate"
            :class="themeClasses.ceremonyLabel"
            data-testid="hero-badge"
          >
            {{ heroBadgeLabel }}
          </p>
        </div>

        <p
          class="text-[11px] sm:text-xs tracking-[0.18em] tabular-nums shrink-0 font-medium"
          :class="themeClasses.stageClock"
        >
          {{ currentTimeString }}
        </p>
      </div>

      <!-- Lower Editorial Zone: Couple Monument (Left) + Architectural QR (Right) -->
      <div class="mt-auto flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-10 w-full">
        <!-- Couple Lockup (Lower-left so photography breathes above) -->
        <div class="max-w-3xl text-left space-y-3 sm:space-y-4">
          <!-- Guest Photo Attribution (quiet editorial credit when active) -->
          <p
            v-if="currentSlideAttribution"
            data-testid="guest-photo-attribution"
            class="text-[11px] sm:text-xs tracking-wide font-normal"
            :class="themeClasses.photoCredit"
          >
            <span class="uppercase tracking-[0.18em] font-medium">Foto oleh {{ currentSlideAttribution.guestName }}</span>
            <span v-if="currentSlideAttribution.caption" class="italic opacity-90"> · "{{ currentSlideAttribution.caption }}"</span>
          </p>

          <!-- Couple Names (Playfair Display editorial monument) -->
          <h1
            class="editorial-display text-[clamp(2.15rem,min(7.8vh,5.4vw),5.15rem)] font-normal tracking-[-0.015em] leading-[1.06] break-words"
            :class="themeClasses.coupleNames"
            data-testid="couple-names"
          >
            <template v-if="coupleParts">
              <span>{{ coupleParts.first }}</span>
              <span class="italic font-normal opacity-80" :class="themeClasses.ampersand"> &amp; </span>
              <span>{{ coupleParts.second }}</span>
            </template>
            <template v-else>
              {{ coupleDisplay }}
            </template>
          </h1>

          <!-- Date & Venue inline metadata separated by crisp hairline -->
          <div
            v-if="formattedEventDate || venueDisplay"
            class="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-sm sm:text-base md:text-lg font-normal"
          >
            <p
              v-if="formattedEventDate"
              class="tracking-[0.04em]"
              :class="themeClasses.eventDate"
              data-testid="event-date"
            >
              {{ formattedEventDate }}
            </p>
            <span
              v-if="formattedEventDate && venueDisplay"
              class="hidden sm:inline-block w-px h-4"
              :class="themeClasses.metaDivider"
              aria-hidden="true"
            ></span>
            <p
              v-if="venueDisplay"
              class="tracking-[0.02em]"
              :class="themeClasses.venueText"
              data-testid="venue-info"
            >
              {{ venueDisplay }}
            </p>
          </div>
        </div>

        <!-- Architectural QR Folio (Anchored inline bottom-right, never colliding) -->
        <aside
          class="hidden sm:flex items-center gap-3.5 p-2.5 pr-4 rounded-lg border shrink-0 transition-colors duration-500"
          :class="themeClasses.cornerQr"
          data-testid="corner-qr"
        >
          <div class="w-16 h-16 md:w-20 md:h-20 bg-white p-1.5 rounded-sm flex items-center justify-center shrink-0">
            <img
              v-if="qrDataUrl"
              :src="qrDataUrl"
              width="80"
              height="80"
              alt="Kode QR untuk membuka undangan dan mengirim ucapan"
              class="w-full h-full object-contain"
            />
            <i v-else class="fa-solid fa-qrcode text-xl text-stone-400" aria-hidden="true"></i>
          </div>
          <div class="text-left space-y-0.5">
            <span class="block text-[11px] uppercase tracking-[0.18em] font-semibold" :class="themeClasses.cornerQrTitle">
              Scan Undangan
            </span>
            <span class="block text-[11px] leading-snug max-w-[120px]" :class="themeClasses.cornerQrSubtitle">
              Kirim ucapan &amp; bagikan foto momen
            </span>
          </div>
        </aside>
      </div>
    </main>

    <!-- ============================================== -->
    <!-- QUIET EDITORIAL BOTTOM TICKER (WISHES)         -->
    <!-- ============================================== -->
    <footer
      class="absolute bottom-0 inset-x-0 z-30 border-t px-6 py-3 sm:px-10 md:px-14 flex items-center justify-between gap-4 sm:gap-6 transition-colors duration-500"
      :class="themeClasses.ticker"
      data-testid="wishes-ticker"
    >
      <!-- Ticker Label -->
      <div class="flex items-center gap-2.5 shrink-0">
        <span class="w-1.5 h-1.5 rounded-full" :class="themeClasses.accentDot" aria-hidden="true"></span>
        <span class="text-[11px] uppercase tracking-[0.2em] font-semibold whitespace-nowrap" :class="themeClasses.tickerTitle">
          Doa &amp; Ucapan Tamu
        </span>
      </div>

      <!-- Rotating Wish -->
      <div class="flex-1 min-w-0 overflow-hidden h-7 flex items-center">
        <transition name="wish-crossfade" mode="out-in">
          <div
            v-if="currentWish"
            :key="currentWish.id || currentWishIndex"
            class="flex items-center gap-2.5 text-xs sm:text-sm truncate w-full"
            data-testid="wish-message"
          >
            <span class="font-semibold shrink-0" :class="themeClasses.tickerSender">
              {{ currentWish.senderName || currentWish.guestName || currentWish.name || 'Tamu Undangan' }}:
            </span>
            <span class="editorial-display italic text-sm sm:text-base truncate" :class="themeClasses.tickerMessage">
              "{{ currentWish.message }}"
            </span>
            <span
              v-if="currentWish.attendance === 'ATTENDING' || String(currentWish.rsvpStatus || '').toLowerCase() === 'hadir'"
              class="hidden sm:inline-block text-[10px] uppercase tracking-[0.14em] font-semibold shrink-0 pl-2 border-l"
              :class="themeClasses.attendingTag"
            >
              Hadir
            </span>
          </div>
          <p
            v-else
            class="text-xs sm:text-sm italic truncate"
            :class="themeClasses.tickerMessage"
          >
            Scan kode QR untuk mengirimkan doa restu dan ucapan kepada kedua mempelai.
          </p>
        </transition>
      </div>

      <!-- Tabular Slide Counter -->
      <div
        v-if="wishesList.length > 1"
        class="hidden lg:flex items-center gap-1 text-[11px] tabular-nums shrink-0"
        :class="themeClasses.tickerCounter"
      >
        <span>{{ String(currentWishIndex + 1).padStart(2, '0') }}</span>
        <span class="opacity-50">/</span>
        <span>{{ String(wishesList.length).padStart(2, '0') }}</span>
      </div>

      <!-- Powered by (respects show_branding=false on paid tiers) -->
      <div v-if="showBranding" class="hidden sm:flex items-center gap-3 shrink-0" data-testid="powered-by">
        <span class="w-px h-3.5" :class="themeClasses.metaDivider" aria-hidden="true"></span>
        <span class="text-[11px] tracking-[0.12em] whitespace-nowrap" :class="themeClasses.poweredBy">
          Powered by <span class="font-semibold" :class="themeClasses.poweredByHighlight">satuundangan.id</span>
        </span>
      </div>
    </footer>

    <!-- ============================================== -->
    <!-- REAL-TIME CHECK-IN WELCOME OVERLAY             -->
    <!-- ============================================== -->
    <transition name="greeting-modal">
      <div
        v-if="currentGreeting"
        role="dialog"
        aria-modal="true"
        aria-labelledby="greeting-guest-heading"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 md:p-12"
        :class="themeClasses.greetingBackdrop"
        data-testid="greeting-modal"
        @click.self="dismissGreeting"
      >
        <div
          class="relative w-full max-w-2xl rounded-xl p-8 sm:p-12 md:p-14 text-center overflow-hidden border"
          :class="themeClasses.greetingCard"
        >
          <!-- Architectural inner hairline -->
          <div
            class="absolute inset-3 pointer-events-none rounded-lg border"
            :class="themeClasses.greetingInnerFrame"
            aria-hidden="true"
          />

          <!-- Close button -->
          <button
            type="button"
            @click="dismissGreeting"
            aria-label="Tutup sambutan tamu"
            class="absolute top-5 right-5 z-10 w-10 h-10 rounded-md flex items-center justify-center transition-colors cursor-pointer text-sm focus-visible:outline-2 focus-visible:outline-offset-2"
            :class="themeClasses.greetingCloseBtn"
            title="Tutup Sambutan (Esc)"
          >
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>

          <!-- Top Label -->
          <p
            class="text-xs uppercase tracking-[0.3em] font-medium mb-4"
            :class="themeClasses.greetingWelcomeLabel"
            data-testid="greeting-welcome-text"
          >
            Selamat Datang
          </p>

          <!-- Guest Name -->
          <h2
            id="greeting-guest-heading"
            class="editorial-display text-3xl sm:text-5xl md:text-6xl font-normal mb-2 tracking-[-0.01em] leading-tight"
            :class="themeClasses.greetingGuestName"
            data-testid="greeting-guest-name"
          >
            {{ currentGreeting.name || 'Tamu Terhormat' }}
          </h2>

          <!-- Degree / Gelar -->
          <p
            v-if="currentGreeting.degree"
            class="editorial-display text-base sm:text-lg italic mb-5"
            :class="themeClasses.greetingGuestDegree"
            data-testid="greeting-guest-degree"
          >
            {{ currentGreeting.degree }}
          </p>

          <!-- Quiet inline metadata (Group, Pax, Time) -->
          <div class="flex items-center justify-center gap-x-4 gap-y-2 mb-7 flex-wrap text-xs uppercase tracking-[0.16em] font-medium">
            <span
              v-if="currentGreeting.group"
              class="px-3 py-1 rounded-sm border"
              :class="themeClasses.greetingGuestGroup"
              data-testid="greeting-guest-group"
            >
              {{ currentGreeting.group }}
            </span>

            <span v-if="currentGreeting.pax" :class="themeClasses.greetingMeta">
              {{ currentGreeting.pax }} Orang
            </span>

            <span v-if="currentGreeting.checkedInAt" class="tabular-nums" :class="themeClasses.greetingMeta">
              {{ formatCheckInTime(currentGreeting.checkedInAt) }}
            </span>
          </div>

          <!-- Warm Welcome Message -->
          <div class="max-w-lg mx-auto border-t pt-6" :class="themeClasses.greetingMessageBorder">
            <p class="editorial-display text-base sm:text-xl italic leading-relaxed" :class="themeClasses.greetingMessageText">
              "{{ currentGreeting.customGreeting || 'Merupakan suatu kehormatan dan kebahagiaan bagi kami atas kehadiran Bapak/Ibu/Saudara/i di hari bahagia kami.' }}"
            </p>
          </div>

          <!-- Subtle 7s hairline progress indicator -->
          <div class="absolute bottom-0 inset-x-0 h-[2px]" :class="themeClasses.progressTrack">
            <div class="h-full greeting-progress-bar" :class="themeClasses.progressFill"></div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import QRCode from 'qrcode'
import { getLiveScreenFeed } from '@/api/invitation'
import { getLiveGuestPhotos } from '@/api/guestPhotos'
import {
  flattenInvitationData,
  formatCoupleDisplayName,
  getLiveScreenBadgeLabel,
} from '@/utils/religionLabels'

// Live Screen Themes (all pairings WCAG AA verified)
const LIVE_SCREEN_THEMES = [
  {
    id: 'dark',
    name: 'Obsidian Champagne (Gelap)',
    shortName: 'Gelap',
    badge: 'Gelap',
  },
  {
    id: 'light',
    name: 'Cerah Anggun (Warm Ivory)',
    shortName: 'Cerah',
    badge: 'Cerah',
  },
  {
    id: 'emerald',
    name: 'Forest Velvet (Emerald)',
    shortName: 'Emerald',
    badge: 'Emerald',
  },
  {
    id: 'rose',
    name: 'Bordeaux Silk (Rose)',
    shortName: 'Rose',
    badge: 'Rose',
  },
]

const props = defineProps({
  slug: {
    type: String,
    default: null,
  },
})

const route = useRoute()
const currentSlug = computed(() => props.slug || route?.params?.slug || '')

// Elements & Fullscreen State
const rootEl = ref(null)
const isFullscreen = ref(false)

// Operator Toolbar Auto-Hide
const isToolbarVisible = ref(true)
let toolbarTimeout = null

// Live Screen Theme State
const currentTheme = ref('dark')
const isThemeMenuOpen = ref(false)

const activeThemeMeta = computed(() => {
  return LIVE_SCREEN_THEMES.find((t) => t.id === currentTheme.value) || LIVE_SCREEN_THEMES[0]
})

function toggleThemeMenu() {
  handleUserActivity()
  isThemeMenuOpen.value = !isThemeMenuOpen.value
}

function setTheme(themeId) {
  currentTheme.value = themeId
  isThemeMenuOpen.value = false
  handleUserActivity()
  try {
    if (typeof localStorage !== 'undefined') {
      if (currentSlug.value) {
        localStorage.setItem(`live_screen_theme_${currentSlug.value}`, themeId)
      }
      localStorage.setItem('live_screen_theme_default', themeId)
    }
  } catch (err) {
    console.warn('Failed to persist theme:', err)
  }
}

function loadSavedTheme(slug) {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = slug ? localStorage.getItem(`live_screen_theme_${slug}`) : null
      const globalSaved = localStorage.getItem('live_screen_theme_default')
      if (saved && LIVE_SCREEN_THEMES.some((t) => t.id === saved)) {
        currentTheme.value = saved
        return
      }
      if (globalSaved && LIVE_SCREEN_THEMES.some((t) => t.id === globalSaved)) {
        currentTheme.value = globalSaved
        return
      }
    }
  } catch {
    // ignore storage access errors
  }
  currentTheme.value = 'dark'
}

const themeClasses = computed(() => {
  const t = currentTheme.value
  if (t === 'light') {
    return {
      container: 'bg-[#faf7f2] text-[#1A1714]',
      scrim: 'bg-gradient-to-t from-[#faf7f2] via-[#faf7f2]/72 to-[#faf7f2]/25',
      topScrim: 'bg-gradient-to-b from-[#faf7f2]/85 via-[#faf7f2]/40 to-transparent',
      hairlineFrame: 'border-[#1A1714]/15',
      toolbar: 'bg-[#faf7f2]/95 border-[#1A1714]/15 text-[#1A1714]',
      toolbarControl: 'bg-white border-[#1A1714]/20 text-[#1A1714]',
      toolbarButton: 'bg-white border-[#1A1714]/25 text-[#1A1714] hover:bg-[#f0e9dd] focus-visible:outline-[#73541F]',
      toolbarAccentControl: 'bg-[#1A1714] border-[#1A1714] text-[#faf7f2] hover:bg-[#312B25] focus-visible:outline-[#73541F]',
      dropdownMenu: 'bg-[#faf7f2] border-[#1A1714]/20 text-[#1A1714]',
      dropdownHeaderBorder: 'border-[#1A1714]/15 text-[#4A443C]',
      dropdownActiveItem: 'bg-[#1A1714] text-[#faf7f2] font-semibold',
      dropdownItem: 'text-[#1A1714] hover:bg-[#efe8dc]',
      accentRule: 'bg-[#73541F]',
      ceremonyLabel: 'text-[#73541F]',
      stageClock: 'text-[#4A443C]',
      photoCredit: 'text-[#4A443C]',
      coupleNames: 'text-[#1A1714]',
      ampersand: 'text-[#73541F]',
      eventDate: 'text-[#1A1714]',
      venueText: 'text-[#4A443C]',
      metaDivider: 'bg-[#1A1714]/25',
      cornerQr: 'bg-[#faf7f2]/95 border-[#1A1714]/20 text-[#1A1714]',
      cornerQrTitle: 'text-[#1A1714]',
      cornerQrSubtitle: 'text-[#4A443C]',
      ticker: 'bg-[#faf7f2]/98 border-[#1A1714]/15 text-[#1A1714]',
      accentDot: 'bg-[#73541F]',
      tickerTitle: 'text-[#73541F]',
      tickerSender: 'text-[#1A1714]',
      tickerMessage: 'text-[#4A443C]',
      attendingTag: 'border-[#1A1714]/25 text-[#73541F]',
      tickerCounter: 'text-[#4A443C]',
      poweredBy: 'text-[#4A443C]',
      poweredByHighlight: 'text-[#1A1714]',
      greetingBackdrop: 'bg-[#1A1714]/70 backdrop-blur-sm',
      greetingCard: 'bg-[#faf7f2] border-[#1A1714]/25 text-[#1A1714] shadow-2xl',
      greetingInnerFrame: 'border-[#73541F]/30',
      greetingCloseBtn: 'text-[#4A443C] hover:bg-[#efe8dc] hover:text-[#1A1714] focus-visible:outline-[#73541F]',
      greetingWelcomeLabel: 'text-[#73541F]',
      greetingGuestName: 'text-[#1A1714]',
      greetingGuestDegree: 'text-[#4A443C]',
      greetingGuestGroup: 'border-[#73541F]/40 text-[#73541F] bg-[#73541F]/5',
      greetingMeta: 'text-[#4A443C]',
      greetingMessageBorder: 'border-[#1A1714]/15',
      greetingMessageText: 'text-[#1A1714]',
      progressTrack: 'bg-[#1A1714]/10',
      progressFill: 'bg-[#73541F]',
    }
  }

  if (t === 'emerald') {
    return {
      container: 'bg-[#071612] text-[#F2EFE9]',
      scrim: 'bg-gradient-to-t from-[#071612] via-[#071612]/65 to-[#071612]/15',
      topScrim: 'bg-gradient-to-b from-[#071612]/75 via-[#071612]/35 to-transparent',
      hairlineFrame: 'border-[#F2EFE9]/15',
      toolbar: 'bg-[#071612]/95 border-[#F2EFE9]/15 text-[#F2EFE9]',
      toolbarControl: 'bg-[#0D241E] border-[#F2EFE9]/20 text-[#F2EFE9]',
      toolbarButton: 'bg-[#0D241E] border-[#F2EFE9]/20 text-[#F2EFE9] hover:bg-[#14332B] focus-visible:outline-[#B5C9B2]',
      toolbarAccentControl: 'bg-[#F2EFE9] border-[#F2EFE9] text-[#071612] hover:bg-[#E2DDD2] focus-visible:outline-[#B5C9B2]',
      dropdownMenu: 'bg-[#0B201A] border-[#F2EFE9]/20 text-[#F2EFE9]',
      dropdownHeaderBorder: 'border-[#F2EFE9]/15 text-[#B5C9B2]',
      dropdownActiveItem: 'bg-[#F2EFE9] text-[#071612] font-semibold',
      dropdownItem: 'text-[#F2EFE9] hover:bg-[#14332B]',
      accentRule: 'bg-[#B5C9B2]',
      ceremonyLabel: 'text-[#B5C9B2]',
      stageClock: 'text-[#B5C9B2]',
      photoCredit: 'text-[#B5C9B2]',
      coupleNames: 'text-[#F2EFE9]',
      ampersand: 'text-[#B5C9B2]',
      eventDate: 'text-[#F2EFE9]',
      venueText: 'text-[#B5C9B2]',
      metaDivider: 'bg-[#F2EFE9]/25',
      cornerQr: 'bg-[#071612]/90 border-[#F2EFE9]/20 text-[#F2EFE9]',
      cornerQrTitle: 'text-[#F2EFE9]',
      cornerQrSubtitle: 'text-[#B5C9B2]',
      ticker: 'bg-[#071612]/95 border-[#F2EFE9]/15 text-[#F2EFE9]',
      accentDot: 'bg-[#B5C9B2]',
      tickerTitle: 'text-[#B5C9B2]',
      tickerSender: 'text-[#F2EFE9]',
      tickerMessage: 'text-[#B5C9B2]',
      attendingTag: 'border-[#F2EFE9]/25 text-[#B5C9B2]',
      tickerCounter: 'text-[#B5C9B2]',
      poweredBy: 'text-[#B5C9B2]',
      poweredByHighlight: 'text-[#F2EFE9]',
      greetingBackdrop: 'bg-[#040D0A]/85 backdrop-blur-sm',
      greetingCard: 'bg-[#0B201A] border-[#F2EFE9]/25 text-[#F2EFE9] shadow-2xl',
      greetingInnerFrame: 'border-[#B5C9B2]/30',
      greetingCloseBtn: 'text-[#B5C9B2] hover:bg-[#14332B] hover:text-[#F2EFE9] focus-visible:outline-[#B5C9B2]',
      greetingWelcomeLabel: 'text-[#B5C9B2]',
      greetingGuestName: 'text-[#F2EFE9]',
      greetingGuestDegree: 'text-[#B5C9B2]',
      greetingGuestGroup: 'border-[#B5C9B2]/45 text-[#F2EFE9] bg-[#B5C9B2]/10',
      greetingMeta: 'text-[#B5C9B2]',
      greetingMessageBorder: 'border-[#F2EFE9]/15',
      greetingMessageText: 'text-[#F2EFE9]',
      progressTrack: 'bg-[#F2EFE9]/10',
      progressFill: 'bg-[#B5C9B2]',
    }
  }

  if (t === 'rose') {
    return {
      container: 'bg-[#170A0E] text-[#F6EFEF]',
      scrim: 'bg-gradient-to-t from-[#170A0E] via-[#170A0E]/65 to-[#170A0E]/15',
      topScrim: 'bg-gradient-to-b from-[#170A0E]/75 via-[#170A0E]/35 to-transparent',
      hairlineFrame: 'border-[#F6EFEF]/15',
      toolbar: 'bg-[#170A0E]/95 border-[#F6EFEF]/15 text-[#F6EFEF]',
      toolbarControl: 'bg-[#261218] border-[#F6EFEF]/20 text-[#F6EFEF]',
      toolbarButton: 'bg-[#261218] border-[#F6EFEF]/20 text-[#F6EFEF] hover:bg-[#351A22] focus-visible:outline-[#E0B0B8]',
      toolbarAccentControl: 'bg-[#F6EFEF] border-[#F6EFEF] text-[#170A0E] hover:bg-[#E7DADC] focus-visible:outline-[#E0B0B8]',
      dropdownMenu: 'bg-[#231016] border-[#F6EFEF]/20 text-[#F6EFEF]',
      dropdownHeaderBorder: 'border-[#F6EFEF]/15 text-[#E0B0B8]',
      dropdownActiveItem: 'bg-[#F6EFEF] text-[#170A0E] font-semibold',
      dropdownItem: 'text-[#F6EFEF] hover:bg-[#351A22]',
      accentRule: 'bg-[#E0B0B8]',
      ceremonyLabel: 'text-[#E0B0B8]',
      stageClock: 'text-[#E0B0B8]',
      photoCredit: 'text-[#E0B0B8]',
      coupleNames: 'text-[#F6EFEF]',
      ampersand: 'text-[#E0B0B8]',
      eventDate: 'text-[#F6EFEF]',
      venueText: 'text-[#E0B0B8]',
      metaDivider: 'bg-[#F6EFEF]/25',
      cornerQr: 'bg-[#170A0E]/90 border-[#F6EFEF]/20 text-[#F6EFEF]',
      cornerQrTitle: 'text-[#F6EFEF]',
      cornerQrSubtitle: 'text-[#E0B0B8]',
      ticker: 'bg-[#170A0E]/95 border-[#F6EFEF]/15 text-[#F6EFEF]',
      accentDot: 'bg-[#E0B0B8]',
      tickerTitle: 'text-[#E0B0B8]',
      tickerSender: 'text-[#F6EFEF]',
      tickerMessage: 'text-[#E0B0B8]',
      attendingTag: 'border-[#F6EFEF]/25 text-[#E0B0B8]',
      tickerCounter: 'text-[#E0B0B8]',
      poweredBy: 'text-[#E0B0B8]',
      poweredByHighlight: 'text-[#F6EFEF]',
      greetingBackdrop: 'bg-[#0E0508]/85 backdrop-blur-sm',
      greetingCard: 'bg-[#231016] border-[#F6EFEF]/25 text-[#F6EFEF] shadow-2xl',
      greetingInnerFrame: 'border-[#E0B0B8]/30',
      greetingCloseBtn: 'text-[#E0B0B8] hover:bg-[#351A22] hover:text-[#F6EFEF] focus-visible:outline-[#E0B0B8]',
      greetingWelcomeLabel: 'text-[#E0B0B8]',
      greetingGuestName: 'text-[#F6EFEF]',
      greetingGuestDegree: 'text-[#E0B0B8]',
      greetingGuestGroup: 'border-[#E0B0B8]/45 text-[#F6EFEF] bg-[#E0B0B8]/10',
      greetingMeta: 'text-[#E0B0B8]',
      greetingMessageBorder: 'border-[#F6EFEF]/15',
      greetingMessageText: 'text-[#F6EFEF]',
      progressTrack: 'bg-[#F6EFEF]/10',
      progressFill: 'bg-[#E0B0B8]',
    }
  }

  // Default: Obsidian Champagne (deep ballroom charcoal + bone + muted champagne)
  return {
    container: 'bg-[#0C0B0A] text-[#F5F0E6]',
    scrim: 'bg-gradient-to-t from-[#0C0B0A] via-[#0C0B0A]/62 to-[#0C0B0A]/15',
    topScrim: 'bg-gradient-to-b from-[#0C0B0A]/75 via-[#0C0B0A]/35 to-transparent',
    hairlineFrame: 'border-[#F5F0E6]/15',
    toolbar: 'bg-[#0C0B0A]/95 border-[#F5F0E6]/15 text-[#F5F0E6]',
    toolbarControl: 'bg-[#191714] border-[#F5F0E6]/20 text-[#F5F0E6]',
    toolbarButton: 'bg-[#191714] border-[#F5F0E6]/20 text-[#F5F0E6] hover:bg-[#26231E] focus-visible:outline-[#D4BC8B]',
    toolbarAccentControl: 'bg-[#F5F0E6] border-[#F5F0E6] text-[#0C0B0A] hover:bg-[#E5DEC9] focus-visible:outline-[#D4BC8B]',
    dropdownMenu: 'bg-[#161412] border-[#F5F0E6]/20 text-[#F5F0E6]',
    dropdownHeaderBorder: 'border-[#F5F0E6]/15 text-[#C7C0B5]',
    dropdownActiveItem: 'bg-[#F5F0E6] text-[#0C0B0A] font-semibold',
    dropdownItem: 'text-[#F5F0E6] hover:bg-[#26231E]',
    accentRule: 'bg-[#D4BC8B]',
    ceremonyLabel: 'text-[#D4BC8B]',
    stageClock: 'text-[#C7C0B5]',
    photoCredit: 'text-[#C7C0B5]',
    coupleNames: 'text-[#F5F0E6]',
    ampersand: 'text-[#D4BC8B]',
    eventDate: 'text-[#F5F0E6]',
    venueText: 'text-[#C7C0B5]',
    metaDivider: 'bg-[#F5F0E6]/25',
    cornerQr: 'bg-[#0C0B0A]/88 border-[#F5F0E6]/20 text-[#F5F0E6]',
    cornerQrTitle: 'text-[#F5F0E6]',
    cornerQrSubtitle: 'text-[#C7C0B5]',
    ticker: 'bg-[#0C0B0A]/95 border-[#F5F0E6]/15 text-[#F5F0E6]',
    accentDot: 'bg-[#D4BC8B]',
    tickerTitle: 'text-[#D4BC8B]',
    tickerSender: 'text-[#F5F0E6]',
    tickerMessage: 'text-[#C7C0B5]',
    attendingTag: 'border-[#F5F0E6]/25 text-[#D4BC8B]',
    tickerCounter: 'text-[#C7C0B5]',
    poweredBy: 'text-[#C7C0B5]',
    poweredByHighlight: 'text-[#F5F0E6]',
    greetingBackdrop: 'bg-[#070606]/85 backdrop-blur-sm',
    greetingCard: 'bg-[#141210] border-[#D4BC8B]/40 text-[#F5F0E6] shadow-2xl',
    greetingInnerFrame: 'border-[#D4BC8B]/25',
    greetingCloseBtn: 'text-[#C7C0B5] hover:bg-[#26231E] hover:text-[#F5F0E6] focus-visible:outline-[#D4BC8B]',
    greetingWelcomeLabel: 'text-[#D4BC8B]',
    greetingGuestName: 'text-[#F5F0E6]',
    greetingGuestDegree: 'text-[#D4BC8B]',
    greetingGuestGroup: 'border-[#D4BC8B]/45 text-[#F5F0E6] bg-[#D4BC8B]/10',
    greetingMeta: 'text-[#C7C0B5]',
    greetingMessageBorder: 'border-[#F5F0E6]/15',
    greetingMessageText: 'text-[#F5F0E6]',
    progressTrack: 'bg-[#F5F0E6]/10',
    progressFill: 'bg-[#D4BC8B]',
  }
})

// Audio Settings & Web Audio API
const isAudioEnabled = ref(true)
const audioCtx = ref(null)

// Feed & Stage Data
const invitationData = ref(null)
const recentCheckIns = ref([])
const wishesList = ref([])
const guestPhotos = ref([])
const qrDataUrl = ref('')
const syncStatus = ref('connected') // 'connected' | 'syncing' | 'error'
const lastSyncTime = ref(null)

// Greeting Queue & Active Modal
const greetingQueue = ref([])
const currentGreeting = ref(null)
const seenCheckInIds = new Set()
let greetingTimer = null

// Ambient Slideshow State (never fall back to unrelated template cover thumbnails)
const currentSlideIndex = ref(0)
const isSlideshowPaused = ref(false)
const brokenSlideUrls = ref(new Set())

function markBrokenSlide(url) {
  if (!url) return
  const next = new Set(brokenSlideUrls.value)
  next.add(url)
  brokenSlideUrls.value = next
}

function toggleSlideshow() {
  handleUserActivity()
  isSlideshowPaused.value = !isSlideshowPaused.value
}

// Wishes Ticker State
const currentWishIndex = ref(0)

// Clock State
const currentTimeString = ref('')

// Polling and Timer references
let pollInterval = null
let slideInterval = null
let wishInterval = null
let clockInterval = null
let currentEtag = null
let idleCount = 0
let currentPollingDelay = 5000

// Computed: Hero Badge Label (religion-aware)
const heroBadgeLabel = computed(() => {
  return getLiveScreenBadgeLabel(invitationData.value?.religion)
})

// Computed: Show Branding (respects show_branding === false on paid tiers)
const showBranding = computed(() => {
  const inv = invitationData.value
  if (!inv) return true
  if (inv.show_branding === false || inv.showBranding === false) return false
  return true
})

// Computed: Couple Name
const coupleDisplay = computed(() => {
  return formatCoupleDisplayName(invitationData.value, 'Mempelai')
})

const coupleParts = computed(() => {
  const text = coupleDisplay.value
  if (!text || !text.includes(' & ')) return null
  const idx = text.indexOf(' & ')
  const first = text.slice(0, idx).trim()
  const second = text.slice(idx + 3).trim()
  if (!first || !second) return null
  return { first, second }
})

// Computed: Formatted Event Date
const formattedEventDate = computed(() => {
  const inv = invitationData.value
  const rawDate =
    inv?.eventDate ||
    inv?.dateTime ||
    inv?.resepsiLocation?.dateTime ||
    inv?.resepsiLocation?.date ||
    inv?.akadLocation?.dateTime ||
    inv?.akadLocation?.date
  if (!rawDate) return ''
  try {
    const d = new Date(rawDate)
    if (isNaN(d.getTime())) return String(rawDate)
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Jakarta',
    })
  } catch {
    return String(rawDate)
  }
})

// Computed: Venue Display
const venueDisplay = computed(() => {
  const inv = invitationData.value
  if (!inv) return ''
  if (inv.venueName) return inv.venueName
  if (inv.resepsiLocation) {
    if (typeof inv.resepsiLocation === 'string') return inv.resepsiLocation
    const loc =
      inv.resepsiLocation.locationName ||
      inv.resepsiLocation.name ||
      inv.resepsiLocation.description ||
      inv.resepsiLocation.address ||
      ''
    if (loc) return loc
  }
  if (inv.akadLocation) {
    if (typeof inv.akadLocation === 'string') return inv.akadLocation
    return (
      inv.akadLocation.locationName ||
      inv.akadLocation.name ||
      inv.akadLocation.description ||
      inv.akadLocation.address ||
      ''
    )
  }
  return ''
})

// Computed: Slide Photos (Gallery + Approved Guest Memory Wall + Couple Photos)
const slidePhotos = computed(() => {
  const inv = invitationData.value
  const list = []
  const seen = new Set()
  const addUrl = (url) => {
    const clean = typeof url === 'string' ? url.trim() : ''
    if (clean && !brokenSlideUrls.value.has(clean) && !seen.has(clean)) {
      seen.add(clean)
      list.push(clean)
    }
  }

  for (const photo of guestPhotos.value) {
    if (photo?.imageUrl) addUrl(photo.imageUrl)
  }
  if (Array.isArray(inv?.galleryImages) && inv.galleryImages.length > 0) {
    for (const img of inv.galleryImages) {
      if (typeof img === 'string') addUrl(img)
      else if (img?.url) addUrl(img.url)
    }
  }
  if (Array.isArray(inv?.gallery) && inv.gallery.length > 0) {
    for (const img of inv.gallery) {
      if (typeof img === 'string') addUrl(img)
      else if (img?.url) addUrl(img.url)
    }
  }
  if (inv?.photoCoupleUrl) addUrl(inv.photoCoupleUrl)
  if (inv?.bridePhotoUrl) addUrl(inv.bridePhotoUrl)
  if (inv?.groomPhotoUrl) addUrl(inv.groomPhotoUrl)

  return list
})

// Computed: Current Slide Photo
const currentSlidePhoto = computed(() => {
  const photos = slidePhotos.value
  return photos[currentSlideIndex.value] || photos[0] || ''
})

const currentSlideAttribution = computed(() => {
  const url = currentSlidePhoto.value
  if (!url) return null
  const match = guestPhotos.value.find((p) => p?.imageUrl === url)
  if (!match) return null
  return {
    guestName: match.guestName || 'Tamu Undangan',
    caption: match.caption || '',
  }
})

// Computed: Current Wish in Ticker
const currentWish = computed(() => {
  if (!wishesList.value || wishesList.value.length === 0) return null
  return wishesList.value[currentWishIndex.value] || wishesList.value[0]
})

// Computed: Sync Status Indicator (static dot, no endless pulse)
const syncStatusText = computed(() => {
  if (syncStatus.value === 'syncing') return 'Menghubungkan...'
  if (syncStatus.value === 'error') return 'Koneksi Terputus'
  return 'Live Sync Terhubung'
})

const syncStatusClass = computed(() => {
  if (syncStatus.value === 'syncing') return 'bg-amber-400'
  if (syncStatus.value === 'error') return 'bg-red-500'
  return 'bg-emerald-500'
})

// User Activity: Auto-hide toolbar after 3 seconds idle
function handleUserActivity() {
  isToolbarVisible.value = true
  if (toolbarTimeout) clearTimeout(toolbarTimeout)
  toolbarTimeout = setTimeout(() => {
    isToolbarVisible.value = false
  }, 3000)
}

// User Interaction: Resume AudioContext if suspended
function handleUserInteraction() {
  handleUserActivity()
  if (isThemeMenuOpen.value) {
    isThemeMenuOpen.value = false
  }
  if (audioCtx.value && audioCtx.value.state === 'suspended') {
    audioCtx.value.resume().catch(() => {})
  }
}

// Keyboard accessibility: Escape closes greeting modal or theme dropdown
function handleKeydown(event) {
  if (event.key === 'Escape') {
    if (currentGreeting.value) {
      dismissGreeting()
    } else if (isThemeMenuOpen.value) {
      isThemeMenuOpen.value = false
    }
  }
}

// Fullscreen API Handling
async function toggleFullscreen() {
  handleUserActivity()
  try {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen()
      } else if (document.documentElement.webkitRequestFullscreen) {
        await document.documentElement.webkitRequestFullscreen()
      }
      isFullscreen.value = true
    } else {
      if (document.exitFullscreen) {
        await document.exitFullscreen()
      } else if (document.webkitExitFullscreen) {
        await document.webkitExitFullscreen()
      }
      isFullscreen.value = false
    }
  } catch (err) {
    console.warn('Fullscreen toggle failed:', err)
  }
}

function handleFullscreenChange() {
  isFullscreen.value = Boolean(document.fullscreenElement)
}

// Audio Chime Toggle
function toggleAudio() {
  handleUserActivity()
  isAudioEnabled.value = !isAudioEnabled.value
  if (isAudioEnabled.value) {
    playChimeSound()
  }
}

// Web Audio API Pure Synthesis: Harmonic Luxury Bell Chime
function playChimeSound() {
  if (!isAudioEnabled.value) return
  if (typeof window === 'undefined') return
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return

  try {
    if (!audioCtx.value) {
      audioCtx.value = new AudioCtx()
    }
    if (audioCtx.value.state === 'suspended') {
      audioCtx.value.resume().catch(() => {})
    }
    const ctx = audioCtx.value
    const now = ctx.currentTime

    const chords = [
      { freq: 698.46, delay: 0.0, dur: 2.0 },
      { freq: 880.0, delay: 0.12, dur: 2.2 },
      { freq: 1046.5, delay: 0.25, dur: 2.5 },
      { freq: 1396.91, delay: 0.38, dur: 2.8 },
    ]

    chords.forEach(({ freq, delay, dur }) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + delay)

      const overtone = ctx.createOscillator()
      const overtoneGain = ctx.createGain()
      overtone.type = 'triangle'
      overtone.frequency.setValueAtTime(freq * 2.76, now + delay)

      gain.gain.setValueAtTime(0.0001, now + delay)
      gain.gain.exponentialRampToValueAtTime(0.25, now + delay + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur)

      overtoneGain.gain.setValueAtTime(0.0001, now + delay)
      overtoneGain.gain.exponentialRampToValueAtTime(0.05, now + delay + 0.02)
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur * 0.4)

      osc.connect(gain)
      gain.connect(ctx.destination)
      overtone.connect(overtoneGain)
      overtoneGain.connect(ctx.destination)

      osc.start(now + delay)
      osc.stop(now + delay + dur)
      overtone.start(now + delay)
      overtone.stop(now + delay + dur * 0.4)
    })
  } catch (err) {
    console.warn('Web Audio synthesis omitted:', err)
  }
}

// Format check-in time e.g., "Pukul 19:45 WIB"
function formatCheckInTime(dateStr) {
  if (!dateStr) return ''
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return ''
    const h = String(d.getHours()).padStart(2, '0')
    const m = String(d.getMinutes()).padStart(2, '0')
    return `Pukul ${h}:${m} WIB`
  } catch {
    return ''
  }
}

// Check-In Processing & Greeting Queue Management
function processNewCheckIns(checkIns) {
  if (!Array.isArray(checkIns)) return
  for (const guest of checkIns) {
    if (!guest) continue
    const key = guest.id || `${guest.name}-${guest.checkedInAt}`
    if (!seenCheckInIds.has(key)) {
      seenCheckInIds.add(key)
      enqueueGreeting(guest)
    }
  }
}

function enqueueGreeting(guest) {
  greetingQueue.value.push(guest)
  if (!currentGreeting.value) {
    showNextGreeting()
  }
}

function showNextGreeting() {
  if (greetingQueue.value.length === 0) {
    currentGreeting.value = null
    return
  }

  currentGreeting.value = greetingQueue.value.shift()
  playChimeSound()

  if (greetingTimer) clearTimeout(greetingTimer)
  greetingTimer = setTimeout(() => {
    dismissGreeting()
  }, 7000)
}

function dismissGreeting() {
  if (greetingTimer) {
    clearTimeout(greetingTimer)
    greetingTimer = null
  }
  currentGreeting.value = null

  if (greetingQueue.value.length > 0) {
    setTimeout(() => {
      showNextGreeting()
    }, 400)
  }
}

// Test Simulation Button
function triggerGreetingSimulation() {
  handleUserActivity()
  const sampleGuests = [
    {
      id: `sim-${Date.now()}`,
      name: 'Bapak Hendra Kusuma & Keluarga',
      degree: 'S.Kom., M.T.',
      group: 'Tamu VIP',
      pax: 2,
      checkedInAt: new Date().toISOString(),
      customGreeting: 'Selamat Datang di Resepsi Pernikahan Kami.',
    },
    {
      id: `sim-${Date.now() + 1}`,
      name: 'Ibu Ratna Dewi & Rekan',
      degree: 'S.E., Ak.',
      group: 'Keluarga Besar',
      pax: 3,
      checkedInAt: new Date().toISOString(),
      customGreeting: 'Terima kasih atas kehadiran Bapak/Ibu.',
    },
  ]
  const chosen = sampleGuests[Math.floor(Math.random() * sampleGuests.length)]
  enqueueGreeting(chosen)
}

// Slideshow Next Slide
function nextSlide() {
  if (isSlideshowPaused.value || slidePhotos.value.length <= 1) return
  currentSlideIndex.value = (currentSlideIndex.value + 1) % slidePhotos.value.length
}

// Wishes Ticker Next
function nextWish() {
  if (wishesList.value.length <= 1) return
  currentWishIndex.value = (currentWishIndex.value + 1) % wishesList.value.length
}

// Clock updates
function updateClock() {
  const d = new Date()
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')
  currentTimeString.value = `${hours}:${minutes}:${seconds} WIB`
}

// Generate QR Code for Ballroom Mobile Scanners
async function generateQrCode(slug) {
  if (!slug) return
  try {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://www.satuundangan.id'
    const targetUrl = `${origin}/${slug}`
    qrDataUrl.value = await QRCode.toDataURL(targetUrl, {
      width: 400,
      margin: 1,
      color: {
        dark: '#0C0B0A',
        light: '#ffffff',
      },
    })
  } catch (err) {
    console.warn('Failed to generate corner QR:', err)
  }
}

// Adaptive Polling Adjustment (5s active, 8s idle after >= 10 unmodified responses)
function adjustPollingInterval() {
  const targetDelay = idleCount >= 10 ? 8000 : 5000
  if (targetDelay !== currentPollingDelay) {
    currentPollingDelay = targetDelay
    if (pollInterval) {
      clearInterval(pollInterval)
      pollInterval = setInterval(fetchFeed, currentPollingDelay)
    }
  }
}

async function fetchGuestPhotoStream() {
  if (!currentSlug.value) return
  try {
    const res = await getLiveGuestPhotos(currentSlug.value)
    if (Array.isArray(res?.photos)) {
      guestPhotos.value = res.photos
    }
  } catch {
    // Silent fallback so main live screen feed stays unaffected
  }
}

// Fetch Feed from Backend
async function fetchFeed() {
  if (!currentSlug.value) return
  fetchGuestPhotoStream()
  try {
    const res = await getLiveScreenFeed(currentSlug.value, { etag: currentEtag })
    if (res?.notModified || res?.status === 304) {
      idleCount++
      syncStatus.value = 'connected'
      lastSyncTime.value = new Date()
      adjustPollingInterval()
      return
    }

    idleCount = 0
    if (res?.etag) {
      currentEtag = res.etag
    } else if (res?.headers?.get && res.headers.get('etag')) {
      currentEtag = res.headers.get('etag')
    }
    adjustPollingInterval()

    const feed = res?.data || res || {}

    if (feed.invitation) {
      invitationData.value = flattenInvitationData(feed.invitation)
    } else if (feed.groomName || feed.coupleName || feed.title || feed.content) {
      invitationData.value = flattenInvitationData(feed)
    }

    const checkIns = feed.recentCheckIns || feed.checkIns || []
    recentCheckIns.value = checkIns
    processNewCheckIns(checkIns)

    const rawWishes = feed.recentWishes || feed.wishes || feed.guestMessages || feed.messages
    if (Array.isArray(rawWishes)) {
      const nonEmptyWishes = rawWishes.filter((w) => Boolean(String(w?.message || '').trim()))
      wishesList.value = nonEmptyWishes
      if (currentWishIndex.value >= nonEmptyWishes.length) {
        currentWishIndex.value = 0
      }
    }

    syncStatus.value = 'connected'
    lastSyncTime.value = new Date()
  } catch (err) {
    console.error('Error fetching live screen feed:', err)
    syncStatus.value = 'error'
  }
}

watch(currentSlug, (newSlug) => {
  if (newSlug) {
    loadSavedTheme(newSlug)
    currentEtag = null
    idleCount = 0
    adjustPollingInterval()
    generateQrCode(newSlug)
    fetchFeed()
  }
})

onMounted(async () => {
  if (currentSlug.value) {
    loadSavedTheme(currentSlug.value)
  }
  updateClock()
  clockInterval = setInterval(updateClock, 1000)

  if (currentSlug.value) {
    generateQrCode(currentSlug.value)
    await fetchFeed()
  }

  currentPollingDelay = 5000
  if (pollInterval) clearInterval(pollInterval)
  pollInterval = setInterval(fetchFeed, currentPollingDelay)

  slideInterval = setInterval(nextSlide, 9000)
  wishInterval = setInterval(nextWish, 6000)

  if (typeof document !== 'undefined') {
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
    document.addEventListener('keydown', handleKeydown)
  }

  handleUserActivity()
})

onUnmounted(() => {
  if (pollInterval) {
    clearInterval(pollInterval)
    pollInterval = null
  }
  if (slideInterval) clearInterval(slideInterval)
  if (wishInterval) clearInterval(wishInterval)
  if (clockInterval) clearInterval(clockInterval)
  if (greetingTimer) clearTimeout(greetingTimer)
  if (toolbarTimeout) clearTimeout(toolbarTimeout)

  if (typeof document !== 'undefined') {
    document.removeEventListener('fullscreenchange', handleFullscreenChange)
    document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
    document.removeEventListener('keydown', handleKeydown)
  }

  if (audioCtx.value) {
    try {
      audioCtx.value.close().catch(() => {})
    } catch {
      // ignore AudioContext cleanup errors
    }
    audioCtx.value = null
  }
})
</script>

<style scoped>
.live-screen-editorial {
  font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
}

.editorial-display {
  font-family: 'Playfair Display', Georgia, 'Times New Roman', serif;
}

/* Subtle 3% print grain overlay to soften digital LED gloss */
.editorial-grain {
  opacity: 0.035;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* Slow, calm Ken Burns pan & zoom (honors prefers-reduced-motion) */
@media (prefers-reduced-motion: no-preference) {
  .ken-burns-layer {
    animation: kenburnsEffect 24s ease-in-out infinite alternate;
  }

  .greeting-progress-bar {
    animation: progressTimer 7s linear forwards;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ken-burns-layer {
    animation: none;
  }

  .greeting-progress-bar {
    animation: none;
    width: 100%;
  }
}

@keyframes kenburnsEffect {
  0% {
    transform: scale(1) translate(0, 0);
  }
  100% {
    transform: scale(1.06) translate(-1%, -0.8%);
  }
}

@keyframes progressTimer {
  from {
    width: 0%;
  }
  to {
    width: 100%;
  }
}

/* Transitions */
.editorial-fade-enter-active,
.editorial-fade-leave-active {
  transition: opacity 1.4s ease-in-out;
}
.editorial-fade-enter-from,
.editorial-fade-leave-to {
  opacity: 0;
}

.toolbar-slide-enter-active,
.toolbar-slide-leave-active {
  transition: transform 0.25s ease, opacity 0.25s ease;
}
.toolbar-slide-enter-from,
.toolbar-slide-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}

.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.greeting-modal-enter-active,
.greeting-modal-leave-active {
  transition: opacity 0.35s ease, transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}
.greeting-modal-enter-from,
.greeting-modal-leave-to {
  opacity: 0;
  transform: scale(0.96);
}

.wish-crossfade-enter-active,
.wish-crossfade-leave-active {
  transition: opacity 0.45s ease, transform 0.45s ease;
}
.wish-crossfade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.wish-crossfade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
