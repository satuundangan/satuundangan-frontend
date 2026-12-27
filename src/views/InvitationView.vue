<script setup>
import {
  getInvitationBySlug,
  getInvitationWithGuest,
  getMyInvitationBySlug,
  getInvitationBySubdomain,
  getCustomSubdomain,
} from '@/api/invitation'
import { getTemplateDesignBySlug } from '@/api/templateDesign'
import { ORIGINAL_SLUG_ALIASES, ORIGINAL_TEMPLATE_OVERRIDES } from '@/utils/originalTemplateOverrides'
import GuestTriviaAndSongDock from '@/components/invitation/GuestTriviaAndSongDock.vue'
import { analytics } from '@/api/analytics'
import { featuresFor } from '@/config/packageFeatures'
import { normalizeTemplateData } from '@/utils/templateSections'
import {
  onMounted,
  onUnmounted,
  ref,
  computed,
  defineAsyncComponent,
  shallowRef,
  markRaw,
  h,
  watch,
  provide,
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'
import QRCode from 'qrcode'
import {
  templateLoaders,
  resolveTemplateKey,
  normalizeTemplateKey,
  FALLBACK_TEMPLATE_KEY,
  DYNAMIC_THEME_KEY,
} from '@/utils/templateRegistry'
import PrivateLockScreen from '@/components/invitation/PrivateLockScreen.vue'
import GiftRegistryCard from '@/components/invitation/GiftRegistryCard.vue'

const props = defineProps({
  // Host-based mode: invitation resolved from custom subdomain, not route slug.
  subdomainMode: { type: Boolean, default: false },
})

const TIARA_INVITATION_SLUG = 'refda-tiara'
const TIARA_TEMPLATE_KEY = 'refda-tiara-noir'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
// In subdomain mode the route has no :slug — resolve label from the host.
const subdomainLabel = props.subdomainMode ? getCustomSubdomain() : null
const slug = route.params.slug
const invitationData = ref(null)
const TemplateComponent = shallowRef(null)
const loading = ref(true)
const error = ref(null)
const isPrivateAccessLocked = ref(false)
const isDraftLocked = ref(false)
const isPreviewMode = ref(false)
const isOwnerPreview = ref(false)
const isInsideFrame = ref(false)
const isDemoMode = ref(false)
const demoBarDismissed = ref(false)
const guestData = ref(null)
const showTicketModal = ref(false)
const ticketQrDataUrl = ref('')
const isGeneratingQr = ref(false)

const showDraftSubmitNotice = ref(false)
let draftNoticeTimeout = null

let toast = null
try {
  toast = useToast()
} catch {
  toast = null
}

provide(
  'showBranding',
  computed(() => !invitationData.value?.is_published || Boolean(invitationData.value?.show_branding))
)

const activeTemplateSlug = computed(() => {
  return String(
    invitationData.value?.template_slug ||
      invitationData.value?.templateDesign?.slug ||
      route.params?.templateSlug ||
      '',
  )
    .trim()
    .toLowerCase()
})

provide('templateSlug', activeTemplateSlug)
provide(
  'invitationPackage',
  computed(() => invitationData.value?.package || 'basic'),
)

const demoDisplayName = computed(() => {
  const slug = activeTemplateSlug.value
  const canonicalSlug = slug ? ORIGINAL_SLUG_ALIASES[slug] || slug : ''
  if (canonicalSlug && ORIGINAL_TEMPLATE_OVERRIDES[canonicalSlug]?.name) {
    return ORIGINAL_TEMPLATE_OVERRIDES[canonicalSlug].name
  }
  const fromData = invitationData.value?.templateDesign?.name || invitationData.value?.templateName
  if (fromData) return fromData
  if (!slug) return 'Desain Undangan'
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
})

const demoCreateRoute = computed(() => ({
  path: '/create',
  query: {
    ...(activeTemplateSlug.value ? { template: activeTemplateSlug.value } : {}),
    utm_source: 'demo_bar',
    utm_medium: 'internal_cta',
    utm_campaign: 'demo_to_studio',
  },
}))

function trackDemoCta(ctaTarget) {
  analytics.trackAction('Demo CTA - Clicked', {
    source: 'demo_floating_bar',
    cta_target: ctaTarget,
    ...(activeTemplateSlug.value ? { recommended_template: activeTemplateSlug.value } : {}),
  })
}

const isAnyPreview = computed(() => {
  return Boolean(
    isPreviewMode.value ||
    isDemoMode.value ||
    isInsideFrame.value ||
    route.query?.preview === 'true' ||
    route.query?.mode === 'live' ||
    route.query?.frame === 'true' ||
    route.name === 'demo' ||
    (isOwnerPreview.value && !invitationData.value?.is_published)
  )
})
provide('isInvitationPreview', isAnyPreview)

const isLiveSyncActive = ref(false)

const ALL_SECTION_KEYS = [
  'quote', 'love-story', 'couple', 'event', 'gallery', 'rsvp', 
  'gift', 'extended-family', 'dress-code', 
  'live-streaming', 'video', 'denah', 'menu', 'countdown',
  'wishes', 'map', 'music', 'photoCouple', 'hero'
]

let templateResolveSeq = 0

function focusDemoSectionFromHash() {
  if (!isDemoMode.value || !window.location.hash) return

  let targetId
  try {
    targetId = decodeURIComponent(window.location.hash.slice(1))
  } catch {
    return
  }

  let attempts = 0
  const focusWhenReady = () => {
    const target = document.getElementById(targetId)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    if (attempts++ < 300) window.requestAnimationFrame(focusWhenReady)
  }

  window.requestAnimationFrame(focusWhenReady)
}

onMounted(async () => {
  isPreviewMode.value = route.query.preview === 'true' || route.query.mode === 'live'
  // Check if inside iframe or forced via query param
  isInsideFrame.value = window.self !== window.top || route.query.frame === 'true'
  isDemoMode.value = route.name === 'demo'
  
  // Listen for LIVE PREVIEW updates from CreateForm
  window.addEventListener('message', (event) => {
    if (event.data?.type === 'LIVE_PREVIEW_UPDATE' && isPreviewMode.value) {
      isLiveSyncActive.value = true // Mark that we are using live data
      const payload = event.data.data
      
      // Update template data reactively
      const newData = {
        ...(invitationData.value || {}),
        ...payload,
        id: invitationData.value?.id || 'live-preview',
        title: payload.title || 'Live Preview',
        slug: payload.slug || 'live-preview',
        musicChoice: payload.music === 'custom' ? payload.musicPreview : payload.music,
        audioStart: Number(payload.audioStart) || 0,
        audioEnd: Number(payload.audioEnd) || 0,
        template_slug: payload.template_slug || payload.templateDesignId || 'dark-elegant',
        guestName: payload.guestName || invitationData.value?.guestName || 'Tamu Undangan',
      }
      
      if (payload.selectedSections) {
        const existingSections = newData.sections && Array.isArray(newData.sections) ? newData.sections : []
        const existingKeys = existingSections.map(s => s.key || s.section?.key).filter(Boolean)
        const allKeys = Array.from(new Set([...existingKeys, ...ALL_SECTION_KEYS]))
        
        const mappedSections = allKeys.map(key => {
          const existing = existingSections.find(s => (s.key === key || s.section?.key === key))
          return {
            ...(existing || {}),
            key,
            is_enabled: payload.selectedSections.includes(key)
          }
        })
        
        newData.sections = mappedSections
        if (newData.content) {
          newData.content.selectedSections = mappedSections
        }
        newData.selectedSections = payload.selectedSections
      }
      
      invitationData.value = normalizeTemplateData(newData)
      loading.value = false // Ensure we stop loading when data is received
    }
  })

  // Watch for invitationData changes to update TemplateComponent
  watch(() => invitationData.value?.template_slug, async (newSlug) => {
    if (!newSlug) return
    const seq = ++templateResolveSeq
    let tmpl = null
    let key = resolveTemplateKey(newSlug)

    // Unknown slug: the design may be an admin-created row bound to an existing renderer.
    if (key === FALLBACK_TEMPLATE_KEY && normalizeTemplateKey(newSlug) !== FALLBACK_TEMPLATE_KEY) {
      try {
        tmpl = await getTemplateDesignBySlug(newSlug)
        key = resolveTemplateKey(newSlug, tmpl?.componentKey)
      } catch {
        // keep the fallback — a network error or 404 must not blank the page
      }
    }
    if (seq !== templateResolveSeq) return // a newer slug won the race

    // The dynamic-theme renderer needs designConfig even when the slug itself
    // resolved directly (i.e. the componentKey lookup above was skipped).
    if (key === DYNAMIC_THEME_KEY && !tmpl) {
      try {
        tmpl = await getTemplateDesignBySlug(newSlug)
      } catch {
        // defaults are fine — dynamic-theme renders a complete invitation with zero designConfig
      }
      if (seq !== templateResolveSeq) return
    }

    if (tmpl?.designConfig && invitationData.value && !isLiveSyncActive.value) {
      // Reassigning the object does not re-fire this watch (its source is
      // template_slug, unchanged) but does propagate through the template's
      // deep props.data watch.
      invitationData.value = { ...invitationData.value, designConfig: tmpl.designConfig }
    }

    TemplateComponent.value = markRaw(defineAsyncComponent({
      loader: templateLoaders[key],
      errorComponent: { render: () => h('div', { class: 'text-center p-10' }, 'Template tidak ditemukan atau gagal dimuat.') }
    }))
    focusDemoSectionFromHash()
  }, { immediate: true })

  // Tell the parent window (CreateForm) that we are ready to receive data
  if (isInsideFrame.value && window.parent) {
    window.parent.postMessage({ type: 'PREVIEW_READY' }, '*')
  }
  
  // Skip fetching if virtual live-preview slug
  if (slug === 'live-preview' && isPreviewMode.value) {
    if (!invitationData.value) {
       invitationData.value = {
          template_slug: route.query.templateId || 'dark-elegant',
          guestName: 'Tamu Undangan'
       }
    }
    loading.value = false
    return
  }

  try {
    let data;

    if (slug === 'jennifer-hayato') {
      const { orangutanData } = await import('@/api/orangutanData')
      data = {
        ...orangutanData,
        template_slug: route.query.templateId || 'royal-emerald',
        guestName: route.query.to || orangutanData.guestName,
      }
    } else if (isDemoMode.value) {
      const [{ demoData }, { getDemoPreset }] = await Promise.all([
        import('@/api/demoData'),
        import('@/api/templateDemoPresets'),
      ])
      // Handle Demo Mode — render immediately with local demo data to eliminate waiting latency
      const rawTemplateSlug = String(route.params.templateSlug || '').trim().toLowerCase()
      const templateSlug = ORIGINAL_SLUG_ALIASES[rawTemplateSlug] || rawTemplateSlug
      const demoPreset = getDemoPreset(templateSlug)

      const defaultDemoMusic = {
        // Anime & Pop Culture
        'demon-slayer': 'wedding-instrumental-garden.mp3',
        'one-piece': 'wedding-acoustic-morning.mp3',
        'naruto': 'wedding-instrumental-garden.mp3',
        'kimi-no-na-wa': 'wedding-romantic-aisle.mp3',
        'pixel-quest': 'gaming-8bit-chiptune.mp3',

        // Nusantara & Adat Heritage
        'bali-payas-agung': 'traditional-gamelan-bali.ogg',
        'minang-suntiang-emas': 'wedding-sacred-ceremony.mp3',
        'sunda-sabilulungan': 'traditional-degung-sunda.mp3',
        'jawa-truntum': 'traditional-gamelan-jawa.ogg',
        'batak-ragi-hotang': 'wedding-warm-reception.mp3',
        'betawi-palang-pintu': 'wedding-warm-reception.mp3',
        'dayak-ngaju-benang-bintik': 'wedding-instrumental-garden.mp3',
        'palembang-aesan-gede': 'wedding-sacred-ceremony.mp3',
        'royal-gold': 'classical-canon-in-d.mp3',

        // Elegan & Luxury
        'moroccan-marrakech-gold': 'wedding-sacred-ceremony.mp3',
        'royal-emerald': 'classical-canon-in-d.mp3',
        'old-money-monogram': 'classical-canon-in-d.mp3',
        'elysian-parallax': 'classical-canon-in-d.mp3',
        'dark-elegant': 'classical-clair-de-lune.ogg',
        'modern-noir': 'classical-clair-de-lune.ogg',
        'editorial-magazine': 'classical-canon-in-d.mp3',
        'light-modern': 'wedding-acoustic-morning.mp3',

        // Romantis, Floral & Cafe Aesthetics
        'strawberry-matcha': 'wedding-acoustic-morning.mp3',
        'sakura-blossom': 'wedding-romantic-aisle.mp3',
        'botanical-watercolor': 'wedding-romantic-aisle.mp3',
        'celestial-sparkle': 'romantic_music1.mp3',
        'meowly-married': 'wedding-acoustic-morning.mp3',
        'purrfect-match': 'wedding-acoustic-morning.mp3',
        'retro-nostalgia': 'wedding-warm-reception.mp3',
        'azure-shores': 'wedding-romantic-aisle.mp3',
        'love-line': 'wedding-acoustic-morning.mp3',
        'minimalist-terra': 'romantic_music1.mp3',
        'cyberpunk-neon': 'wedding-acoustic-morning.mp3',
        'islami-emas': 'wedding-sacred-ceremony.mp3',
        'doodle-sage-love': 'wedding-acoustic-morning.mp3',
      }

      const tiaraDemoData =
        templateSlug === TIARA_TEMPLATE_KEY
          ? {
              id: 0,
              title: 'The wedding of us',
              groomName: 'Muhammad Refda',
              groomPhotoUrl: '/assets/images/refda-tiara/refda.png',
              brideName: 'Uk Tiara Ayu',
              bridePhotoUrl: '/assets/images/refda-tiara/tiara.png',
              photoCoupleUrl: '',
              videoPrewedding: '/assets/videos/refda-tiara/prewedding-v3.mp4',
              parents: { groomParents: '', brideParents: '' },
              guestName: route.query.to || 'Tamu Undangan',
              quoteText:
                'Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.',
              quoteSource: 'QS. Ar-Rum: 21',
              dateTime: '2026-11-22T08:00:00.000Z',
              eventStartTime: '08:00',
              eventEndTime: '12:30',
              isSingleEvent: true,
              mergeEvents: true,
              akadLocation: {
                dateTime: '2026-11-22T08:00:00.000Z',
                mapUrl: '',
                description: 'Lumé Coffee, Jl. KH Abdullah Syafei No.7, Manggarai Sel, Tebet, Jakarta Selatan 12860',
              },
              resepsiLocation: {
                dateTime: '2026-11-22T08:00:00.000Z',
                mapUrl: '',
                description: 'Lumé Coffee, Jl. KH Abdullah Syafei No.7, Manggarai Sel, Tebet, Jakarta Selatan 12860',
              },
              galleryImages: [],
              loveStory: [],
              bankAccounts: [],
              giftDeliveryAddress: [],
              selectedSections: ['hero', 'quote', 'couple', 'event', 'video', 'rsvp'],
              designSettings: {
                fontFamily: 'Cormorant Garamond',
                titleScale: 1,
                backgroundType: 'image',
                backgroundUrl: '',
              },
            }
          : {}

      const rawMusic = demoPreset.musicChoice || defaultDemoMusic[templateSlug] || demoData.musicChoice
      const normalizedMusic = rawMusic.startsWith('/') || rawMusic.startsWith('http') || rawMusic.startsWith('yt:')
        ? rawMusic
        : `/audio/${rawMusic}`

      data = {
        ...demoData,
        ...demoPreset,
        ...tiaraDemoData,
        template_slug: templateSlug,
        guestName: route.query.to || demoPreset.guestName || demoData.guestName,
        musicChoice: normalizedMusic,
        audioStart: demoPreset.audioStart ?? demoData.audioStart ?? 0,
        audioEnd: demoPreset.audioEnd ?? demoData.audioEnd ?? 0,
        is_published: true,
        show_branding: false,
        designConfig: null,
      }

      // Fetch extra template design details (music, seo, custom sample content) asynchronously in background
      getTemplateDesignBySlug(templateSlug).then((tmpl) => {
        if (!tmpl || isLiveSyncActive.value) return
        analytics.trackAction('Template - Previewed', { template_id: tmpl.id })
        const sampleContent = typeof tmpl.sampleContent === 'object' && tmpl.sampleContent ? tmpl.sampleContent : {}
        applyDemoSeo(tmpl)

        const rawBackendMusic = tmpl.defaultMusic && !tmpl.defaultMusic.includes('cheerful') && !tmpl.defaultMusic.includes('retro-adventure')
          ? tmpl.defaultMusic
          : null
        const backendMusic = rawBackendMusic
          ? (rawBackendMusic.startsWith('/') || rawBackendMusic.startsWith('http') ? rawBackendMusic : `/audio/${rawBackendMusic}`)
          : null

        invitationData.value = {
          ...invitationData.value,
          ...sampleContent,
          ...demoPreset,
          ...tiaraDemoData,
          musicChoice: backendMusic || invitationData.value?.musicChoice,
          audioStart: tmpl.defaultMusic ? (tmpl.defaultAudioStart ?? 0) : invitationData.value?.audioStart,
          audioEnd: tmpl.defaultMusic ? (tmpl.defaultAudioEnd ?? 0) : invitationData.value?.audioEnd,
          designConfig: tmpl.designConfig ?? invitationData.value?.designConfig,
        }
      }).catch(() => {
        // no-op — demo runs instantly on local defaults
      })
    } else {
      try {
        // Normal Mode: Fetch from API
        const response = await fetchInvitationData(slug)
        const rawData = response?.invitation || response
        if (response?.guest) {
          guestData.value = response.guest
        }
        
        // If live sync already started, don't overwrite with old API data
        if (isLiveSyncActive.value) {
           return
        }

        // Check if invitation is active or if we are in preview mode
        const isPublished = rawData.is_published !== undefined ? rawData.is_published : rawData.isPublished
        
        if (!isPublished && !isPreviewMode.value && !isOwnerPreview.value) {
          isDraftLocked.value = true
          loading.value = false
          return
        }
        
        // Flatten the data: merge root properties with content properties
        data = {
          ...rawData,
          ...(rawData.content || {}),
          id: rawData.id,
          title: rawData.title,
          slug: rawData.slug,
          audioStart: Number((rawData.content || rawData).audioStart) || 0,
          audioEnd: Number((rawData.content || rawData).audioEnd) || 0,
          template_slug:
            rawData.slug === TIARA_INVITATION_SLUG
              ? TIARA_TEMPLATE_KEY
              : rawData.template_slug || rawData.templateName,
          show_branding: rawData.show_branding ?? false,
          is_published: rawData.is_published !== undefined ? rawData.is_published : rawData.isPublished,
          guestName: response?.guest?.name,
        }
      } catch (err) {
        // If live sync already started, ignore error
        if (isLiveSyncActive.value) return

        if (isPreviewMode.value) {
          data = {
            content: {},
            template_slug: route.query.templateId || 'dark-elegant',
            guestName: 'Tamu Undangan'
          }
        } else {
          throw err
        }
      }
      
      // Determine Guest Name
      let guestName = data.guestName || 'Tamu Undangan'
      if (route.query.to) {
        guestName = route.query.to
      } else if (route.query.e) {
        try {
          // Correctly decode UTF-8 from base64
          const binaryString = atob(route.query.e)
          const bytes = new Uint8Array(binaryString.length)
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i)
          }
          guestName = new TextDecoder().decode(bytes)
        } catch (e) {
          console.error('Failed to decode guest name', e)
        }
      }
      data.guestName = guestName
    }
    
    // Final check before setting data
    if (!isLiveSyncActive.value) {
       invitationData.value = normalizeTemplateData(data)
       applyInvitationTitle()
    }
  } catch (err) {
    if (!isLiveSyncActive.value) {
      applyInvitationTitle(true)
      const status = err?.response?.status || err?.status
      const serverMsg = err?.response?.data?.message || err?.message || ''
      const lowerMsg = String(serverMsg).toLowerCase()

      if (status === 403 && (lowerMsg.includes('privat') || lowerMsg.includes('khusus'))) {
        isPrivateAccessLocked.value = true
      } else if (
        status === 403 ||
        lowerMsg.includes('belum dipublikasikan') ||
        lowerMsg.includes('draft')
      ) {
        isDraftLocked.value = true
      } else {
        const isNotFound =
          status === 404 ||
          lowerMsg.includes('not found') ||
          lowerMsg.includes('tidak ditemukan')
        const isNetworkError =
          lowerMsg.includes('failed to fetch') ||
          lowerMsg.includes('networkerror') ||
          lowerMsg.includes('load failed') ||
          lowerMsg.includes('network request failed')
        error.value = isNotFound
          ? 'Undangan tidak ditemukan atau link belum aktif. Pastikan alamat tautan sudah benar, atau hubungi pengirim undangan.'
          : isNetworkError
            ? 'Tidak dapat terhubung ke server undangan. Periksa koneksi internet Anda lalu muat ulang halaman.'
            : serverMsg || 'Terjadi kendala saat memuat undangan. Coba muat ulang beberapa saat lagi.'
      }
    }
  } finally {
    if (!isLiveSyncActive.value) {
       loading.value = false
    }
  }
})

const goToCheckout = () => {
  const currentSlug = invitationData.value?.slug || slug || route.params.slug
  router.push(`/checkout?slug=${currentSlug}`)
}

const isDraftPreview = computed(() => {
  return Boolean((isOwnerPreview.value || isPreviewMode.value) && !invitationData.value?.is_published)
})

const rootAppOrigin = computed(() => {
  if (!props.subdomainMode || typeof window === 'undefined') return ''
  const host = window.location.hostname.toLowerCase()
  const port = window.location.port ? `:${window.location.port}` : ''
  if (host.endsWith('.satuundangan.id')) return 'https://satuundangan.id'
  if (host.endsWith('.localhost')) return `${window.location.protocol}//localhost${port}`
  return ''
})

const loginRedirectUrl = computed(() => {
  const currentPath = route.fullPath || `/${slug || ''}`
  return `${rootAppOrigin.value}/login?redirect=${encodeURIComponent(currentPath)}`
})

function triggerDraftInteractionNotice() {
  showDraftSubmitNotice.value = true
  if (draftNoticeTimeout) clearTimeout(draftNoticeTimeout)
  draftNoticeTimeout = setTimeout(() => {
    showDraftSubmitNotice.value = false
  }, 5000)

  try {
    if (toast) {
      toast.info('Form dinonaktifkan dalam mode pratinjau draft.')
    }
  } catch {
    // safely ignore
  }
}

function handleDraftFormSubmit(e) {
  if (isDraftPreview.value) {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
      e.stopImmediatePropagation?.()
    }
    triggerDraftInteractionNotice()
  }
}

function handleDraftClick(e) {
  if (!isDraftPreview.value) return
  const target = e.target
  if (target && target.closest && target.closest('button[type="submit"], input[type="submit"]')) {
    e.preventDefault()
    e.stopPropagation()
    e.stopImmediatePropagation?.()
    triggerDraftInteractionNotice()
  }
}

onUnmounted(() => {
  if (draftNoticeTimeout) clearTimeout(draftNoticeTimeout)
})

const isPersonalGuest = computed(() => {
  return Boolean(
    route.params.guestSlug ||
    route.params.token ||
    route.query.token ||
    guestData.value?.accessToken ||
    guestData.value?.slug ||
    guestData.value?.id
  )
})

// Fitur Tiket & QR Kehadiran (termasuk badge kategori tamu) dimatikan untuk undangan tertentu
const TICKET_QR_DISABLED_SLUGS = ['refda-tiara']
const isTicketQrEnabled = computed(() => {
  const currentSlug = invitationData.value?.slug || route.params.slug
  return !TICKET_QR_DISABLED_SLUGS.includes(currentSlug)
})

const weddingCoupleNames = computed(() => {
  const d = invitationData.value
  if (!d) return 'The Wedding'
  if (d.groomName && d.brideName) return `${d.groomName} & ${d.brideName}`
  if (d.groom_name && d.bride_name) return `${d.groom_name} & ${d.bride_name}`
  if (d.coupleName) return d.coupleName
  if (d.couple_name) return d.couple_name
  if (d.title) return d.title
  return 'The Wedding'
})

const guestDisplayName = computed(() => {
  return guestData.value?.name || invitationData.value?.guestName || route.query.to || 'Tamu Undangan'
})

const guestCategory = computed(() => {
  return guestData.value?.group || guestData.value?.category || 'VIP'
})

async function generateTicketQr() {
  if (ticketQrDataUrl.value) return
  isGeneratingQr.value = true
  try {
    const token =
      route.params.guestSlug ||
      route.params.token ||
      guestData.value?.accessToken ||
      guestData.value?.slug ||
      guestData.value?.id ||
      route.query.token

    const qrPayload =
      typeof window !== 'undefined' && window.location?.href
        ? window.location.href
        : String(token || 'guest')

    ticketQrDataUrl.value = await QRCode.toDataURL(qrPayload, {
      width: 280,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
  } catch (e) {
    console.error('Failed to generate ticket QR code', e)
  } finally {
    isGeneratingQr.value = false
  }
}

function openTicketModal() {
  generateTicketQr()
  showTicketModal.value = true
}

// Replace the router's "Loading Invitation..." placeholder once the real
// invitation (or a failure) is known. Demo pages set their own SEO title.
function applyInvitationTitle(failed = false) {
  if (typeof document === 'undefined' || route.path?.startsWith('/demo/')) return
  document.title = failed
    ? 'Undangan Digital | Satu Undangan'
    : `The Wedding of ${weddingCoupleNames.value} | Satu Undangan`
}

// Set document title + meta/OG tags for a template's demo page from its SEO
// fields, falling back to the template name/description/thumbnail.
function applyDemoSeo(tmpl) {
  if (!tmpl || typeof document === 'undefined') return
  const title = tmpl.seoTitle || `${tmpl.name} — Demo Undangan Digital | Satu Undangan`
  const description =
    tmpl.seoDescription ||
    tmpl.description ||
    `Lihat demo template undangan pernikahan digital ${tmpl.name} di Satu Undangan.`
  const image = tmpl.thumbnailUrl || tmpl.previewUrl || ''

  document.title = title

  const canonicalUrl = window.location.href.split('#')[0]
  let canonical = document.head.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.setAttribute('rel', 'canonical')
    document.head.appendChild(canonical)
  }
  canonical.setAttribute('href', canonicalUrl)

  const upsertMeta = (key, attr, value) => {
    if (!value) return
    let el = document.head.querySelector(`meta[${attr}="${key}"]`)
    if (!el) {
      el = document.createElement('meta')
      el.setAttribute(attr, key)
      document.head.appendChild(el)
    }
    el.setAttribute('content', value)
  }

  upsertMeta('description', 'name', description)
  upsertMeta('og:title', 'property', title)
  upsertMeta('og:description', 'property', description)
  upsertMeta('og:image', 'property', image)
  upsertMeta('og:type', 'property', 'website')
  upsertMeta('twitter:card', 'name', image ? 'summary_large_image' : 'summary')
  upsertMeta('twitter:title', 'name', title)
  upsertMeta('twitter:description', 'name', description)
  upsertMeta('twitter:image', 'name', image)
}

async function fetchInvitationData(slug) {
  isOwnerPreview.value = false
  try {
    let response
    if (props.subdomainMode && subdomainLabel) {
      response = await getInvitationBySubdomain(subdomainLabel, route.params.guestSlug)
    } else if (isPreviewMode.value) {
      response = await getMyInvitationBySlug(slug)
      isOwnerPreview.value = true
    } else if (auth.token && slug && !route.params.guestSlug) {
      // Owner Preview Detection: when user has auth.token, try getMyInvitationBySlug
      // for both /inv/:slug and /:slug
      try {
        response = await getMyInvitationBySlug(slug)
        isOwnerPreview.value = true
      } catch {
        isOwnerPreview.value = false
        response = await getInvitationBySlug(slug)
      }
    } else if (route.params.guestSlug) {
      response = await getInvitationWithGuest(slug, route.params.guestSlug)
    } else {
      response = await getInvitationBySlug(slug)
    }
    return response.data || response
  } catch (err) {
    if (isPreviewMode.value) {
      const fallback = getLocalPreviewPayload(slug)
      if (fallback) return fallback
    }

    throw err
  }
}

function getLocalPreviewPayload(slug) {
  const stored = localStorage.getItem('finalPayload')
  if (!stored) return null

  try {
    const payload = JSON.parse(stored)
    if (payload.slug && payload.slug !== slug) return null

    return {
      id: payload.id || null,
      title: payload.title,
      slug: payload.slug || slug,
      musicChoice: payload.musicChoice,
      audioStart: payload.audioStart,
      audioEnd: payload.audioEnd,
      template_slug: payload.template_slug || payload.templateName,
      content: payload,
      show_branding: featuresFor(payload.package).watermark,
      is_published: false,
    }
  } catch (error) {
    console.error('Failed to load local preview payload', error)
    return null
  }
}
</script>

<template>
  <div class="relative">

    <div v-if="loading" class="min-h-screen bg-white">
      <div class="animate-pulse">
        <!-- Hero Skeleton -->
        <div class="h-[60vh] bg-gray-50 flex items-center justify-center flex-col px-6">
           <div class="w-32 h-32 rounded-full bg-gray-200 mb-8"></div>
           <div class="h-8 w-48 bg-gray-200 rounded-full mb-4"></div>
           <div class="h-4 w-32 bg-gray-100 rounded-full"></div>
        </div>
        <!-- Couple Section Skeleton -->
        <div class="py-20 px-6 space-y-12">
           <div class="flex flex-col md:flex-row items-center justify-center gap-12">
              <div class="w-48 h-48 rounded-full bg-gray-100"></div>
              <div class="space-y-3 items-center flex flex-col">
                 <div class="h-6 w-40 bg-gray-200 rounded-full"></div>
                 <div class="h-4 w-24 bg-gray-100 rounded-full"></div>
              </div>
           </div>
           <div class="flex flex-col md:flex-row-reverse items-center justify-center gap-12">
              <div class="w-48 h-48 rounded-full bg-gray-100"></div>
              <div class="space-y-3 items-center flex flex-col">
                 <div class="h-6 w-40 bg-gray-200 rounded-full"></div>
                 <div class="h-4 w-24 bg-gray-100 rounded-full"></div>
              </div>
           </div>
        </div>
        <!-- Event Skeleton -->
        <div class="bg-gray-50 py-20 px-6">
           <div class="max-w-md mx-auto h-64 bg-white rounded-[2rem] shadow-sm p-8 space-y-6">
              <div class="h-6 w-32 bg-gray-100 rounded-full mx-auto"></div>
              <div class="h-4 w-full bg-gray-50 rounded-full"></div>
              <div class="h-4 w-2/3 bg-gray-50 rounded-full mx-auto"></div>
              <div class="h-12 w-full bg-gray-100 rounded-2xl"></div>
           </div>
        </div>
      </div>
    </div>

    <!-- Dedicated Luxury Private Lock Screen for unauthorized/anonymous access -->
    <PrivateLockScreen v-else-if="isPrivateAccessLocked" :slug="slug" />

    <!-- Dedicated Luxury Draft Notice Screen for unpublished / draft invitations accessed by public / guests -->
    <div
      v-else-if="isDraftLocked"
      data-test="draft-notice-screen"
      class="draft-locked-screen min-h-screen bg-[#FAF8F5] relative flex items-center justify-center p-4 sm:p-6 overflow-hidden font-sans selection:bg-[#a47148]/20 selection:text-[#7a4e2b]"
    >
      <!-- Ambient Background Blobs & Textures -->
      <div class="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#f1e5d7] blur-3xl opacity-70 pointer-events-none"></div>
      <div class="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#ebd5bf] blur-3xl opacity-60 pointer-events-none"></div>
      <div class="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#a47148_1px,transparent_1px)] [background-size:24px_24px]"></div>

      <!-- Main Card Container -->
      <div class="relative w-full max-w-lg bg-white/95 backdrop-blur-md rounded-[2.5rem] border border-[#a47148]/15 shadow-[0_20px_50px_rgba(164,113,72,0.12)] p-6 sm:p-10 text-center space-y-6 z-10">
        <!-- Top Crest & Wedding Feather Icon -->
        <div class="relative inline-flex items-center justify-center">
          <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-[#f5ede4] via-white to-[#faebd7] border-2 border-[#a47148]/25 shadow-inner flex items-center justify-center">
            <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-[#a47148] to-[#86532d] text-white flex items-center justify-center shadow-lg shadow-[#a47148]/30">
              <i class="pi pi-pencil text-xl sm:text-2xl" aria-hidden="true"></i>
            </div>
          </div>
          <i class="pi pi-sparkles absolute -top-1 -right-1 text-amber-500 text-sm" aria-hidden="true"></i>
        </div>

        <!-- Pill Badge Header / Emblem -->
        <div>
          <span class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#a47148]/10 border border-[#a47148]/20 text-[#a47148] text-[11px] font-extrabold uppercase tracking-widest">
            <span>Status: Tahap Penyusunan (Draft)</span>
          </span>
        </div>

        <!-- Title & Headline -->
        <div class="space-y-3">
          <h1 class="text-2xl sm:text-3xl font-serif font-black text-slate-900 tracking-tight leading-snug">
            Undangan Sedang Disiapkan oleh Calon Pengantin
          </h1>
          <div class="w-12 h-0.5 bg-[#a47148]/30 mx-auto rounded-full"></div>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto font-medium">
            Calon mempelai sedang melengkapi rincian acara dan momen bahagia mereka. Undangan ini belum dipublikasikan secara resmi.
          </p>
        </div>

        <!-- Action Buttons -->
        <div class="space-y-3 pt-2">
          <a
            :href="`${rootAppOrigin}/`"
            data-test="draft-back-home-btn"
            class="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 hover:from-black hover:to-slate-900 text-white font-bold text-xs sm:text-sm shadow-xl shadow-slate-900/15 transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
          >
            <i class="pi pi-home text-xs" aria-hidden="true"></i>
            <span>Kembali ke Beranda</span>
          </a>

          <a
            :href="`${rootAppOrigin}/templates`"
            data-test="draft-create-own-btn"
            class="w-full py-3 px-6 rounded-2xl bg-[#a47148]/10 hover:bg-[#a47148]/20 text-[#a47148] border border-[#a47148]/30 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <i class="pi pi-sparkles text-xs" aria-hidden="true"></i>
            <span>Buat Undangan Sendiri di SatuUndangan</span>
          </a>

          <!-- Owner Login Link (if not logged in) -->
          <div v-if="!auth.token" class="pt-3 border-t border-slate-100">
            <p class="text-[11px] text-slate-400 font-medium mb-2">
              Apakah Anda adalah pemilik undangan ini?
            </p>
            <a
              :href="loginRedirectUrl"
              data-test="draft-login-owner-btn"
              class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#a47148] underline decoration-slate-300 hover:decoration-[#a47148] transition-colors cursor-pointer"
            >
              <i class="pi pi-sign-in text-xs" aria-hidden="true"></i>
              <span>Masuk ke Dashboard / Login</span>
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- Graceful Error Screen for other errors (e.g. 404 / inactive) -->
    <div v-else-if="error" class="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4">
      <div class="max-w-md w-full bg-white rounded-3xl p-8 border border-gray-100 shadow-xl text-center space-y-4">
        <div class="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto text-2xl">
          <i class="pi pi-exclamation-triangle" aria-hidden="true"></i>
        </div>
        <h2 class="text-xl font-serif font-black text-slate-900">Undangan Tidak Tersedia</h2>
        <p class="text-xs text-slate-500 leading-relaxed">{{ error }}</p>
        <div class="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
          <a :href="`${rootAppOrigin}/`" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-mocha text-white text-xs font-bold rounded-xl hover:bg-mocha/90 transition-colors">
            <i class="pi pi-home text-xs" aria-hidden="true"></i>
            <span>Kembali ke Beranda</span>
          </a>
          <a :href="`${rootAppOrigin}/create`" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 transition-colors">
            <i class="pi pi-plus text-xs" aria-hidden="true"></i>
            <span>Buat Undangan Sendiri</span>
          </a>
        </div>
      </div>
    </div>
    
    <template v-else>
      <div
        class="invitation-render-container"
        @submit.capture="handleDraftFormSubmit"
        @click.capture="handleDraftClick"
      >
        <component :is="TemplateComponent" :data="invitationData" />
      </div>

      <!-- Interactive Guest Engagement Dock: Mini Trivia & Song Request (SAT-70) -->
      <GuestTriviaAndSongDock
        :invitation="invitationData"
        :is-demo="isDemoMode"
      />

      <!-- Floating Notice / Paywall Banner for Owner Draft Preview -->
      <div
        v-if="isDraftPreview && !isInsideFrame"
        data-test="owner-draft-banner"
        class="owner-draft-paywall-banner fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] w-full max-w-xl px-4 pointer-events-auto"
      >
        <div class="bg-stone-950 text-white p-4 sm:p-5 rounded-2xl shadow-xl border border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-3.5 text-left w-full sm:w-auto">
            <div class="w-10 h-10 rounded-xl bg-stone-800 border border-stone-700 text-amber-300 flex items-center justify-center text-base shrink-0">
              <i class="pi pi-shield" aria-hidden="true"></i>
            </div>
            <div class="space-y-0.5">
              <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-300">
                Mode Preview Pemilik (Draft)
              </p>
              <p class="text-xs text-stone-300 font-medium leading-snug">
                Undangan ini masih berstatus DRAFT dan BELUM BISA diakses oleh tamu undangan.
              </p>
            </div>
          </div>
          <button
            type="button"
            data-test="activate-invitation-btn"
            @click="goToCheckout"
            class="w-full sm:w-auto shrink-0 bg-amber-500 hover:bg-amber-400 text-stone-950 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <i class="pi pi-bolt text-xs" aria-hidden="true"></i>
            <span>Aktifkan Undangan Sekarang (Bayar)</span>
          </button>
        </div>
      </div>

      <!-- Draft Interaction Blocked Notice Toast / Floating Pill -->
      <Teleport to="body">
        <transition
          enter-active-class="transition duration-300 ease-out"
          enter-from-class="opacity-0 -translate-y-4"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition duration-200 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-4"
        >
          <div
            v-if="showDraftSubmitNotice"
            data-test="draft-interaction-info"
            class="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] max-w-md w-[90%] bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-amber-500/40 flex items-center gap-3"
          >
            <div class="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <i class="pi pi-info-circle" aria-hidden="true"></i>
            </div>
            <div class="text-xs">
              <p class="font-bold text-amber-400">Mode Pratinjau Draft</p>
              <p class="text-slate-300">Form dinonaktifkan dalam mode pratinjau draft. Silakan aktifkan undangan untuk membuka fitur RSVP & ucapan.</p>
            </div>
            <button
              type="button"
              @click="showDraftSubmitNotice = false"
              class="text-slate-400 hover:text-white ml-auto text-xs"
            >
              <i class="pi pi-times" aria-hidden="true"></i>
            </button>
          </div>
        </transition>
      </Teleport>

      <!-- Floating Wishlist Kado Impian (SAT-68) -->
      <div
        v-if="!isInsideFrame && invitationData && (invitationData.slug || invitationData.id)"
        class="fixed bottom-24 lg:bottom-6 left-4 lg:left-6 z-40 transition-all duration-300"
      >
        <GiftRegistryCard
          :data="invitationData"
          :invitationId="invitationData.id"
          :slug="invitationData.slug"
          :groomName="invitationData.groomName"
          :brideName="invitationData.brideName"
          buttonText="Wishlist Kado"
          variant="floating"
        />
      </div>

      <!-- Floating Ticket & QR Action Button for Personal Guest -->
      <div
        v-if="isPersonalGuest && isTicketQrEnabled && !isInsideFrame"
        class="fixed bottom-24 lg:bottom-6 right-4 lg:right-6 z-40 transition-all duration-300"
      >
        <button
          type="button"
          @click="openTicketModal"
          class="flex items-center gap-2.5 px-4 sm:px-5 py-3 rounded-full bg-slate-900/95 hover:bg-black text-white shadow-2xl shadow-black/30 backdrop-blur-md border border-white/20 transition-all transform hover:scale-105 active:scale-95 text-xs sm:text-sm font-extrabold tracking-wide cursor-pointer group"
        >
          <i class="pi pi-ticket text-base group-hover:rotate-12 transition-transform duration-300" aria-hidden="true"></i>
          <span>Tiket & QR Kehadiran</span>
          <span class="relative flex h-2 w-2">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
        </button>
      </div>

      <!-- Ticket & QR Kehadiran Modal -->
      <Teleport to="body">
        <div
          v-if="showTicketModal && isTicketQrEnabled"
          id="ticket-modal"
          class="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity"
          @click.self="showTicketModal = false"
        >
          <div class="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden animate-scale-up border border-slate-100">
            <!-- Decorative Header -->
            <div class="bg-gradient-to-br from-slate-950 via-slate-900 to-[#a47148] p-6 text-white text-center relative overflow-hidden">
              <div class="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/10 blur-xl"></div>
              <div class="absolute -left-6 -bottom-6 w-24 h-24 rounded-full bg-[#a47148]/20 blur-xl"></div>

              <button
                type="button"
                @click="showTicketModal = false"
                class="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-xs transition-colors cursor-pointer"
              >
                <i class="pi pi-times" aria-hidden="true"></i>
              </button>

              <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[10px] font-black uppercase tracking-widest mb-3 backdrop-blur-xs border border-white/10">
                <i class="pi pi-ticket" aria-hidden="true"></i>
                <span>E-Ticket & QR Kehadiran</span>
              </div>

              <h3 class="text-lg sm:text-xl font-black tracking-tight leading-tight">
                {{ weddingCoupleNames }}
              </h3>
              <p class="text-[11px] text-slate-300 mt-1 font-medium">Buku Tamu Digital & Akses Masuk Resepsi</p>
            </div>

            <!-- Perforated Ticket Divider -->
            <div class="relative flex items-center justify-between px-3 -my-3 z-10">
              <div class="w-6 h-6 rounded-full bg-black/60 -ml-6"></div>
              <div class="flex-1 border-t-2 border-dashed border-slate-200 mx-2"></div>
              <div class="w-6 h-6 rounded-full bg-black/60 -mr-6"></div>
            </div>

            <!-- Guest Info & QR Code -->
            <div class="p-6 text-center space-y-4">
              <div>
                <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200 mb-1.5">
                  {{ guestCategory }}
                </span>
                <h4 class="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                  {{ guestDisplayName }}
                </h4>
                <div v-if="guestData?.tableNumber" class="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black mx-1">
                  <i class="fa-solid fa-chair text-emerald-600"></i>
                  <span>Meja: {{ guestData.tableNumber }}</span>
                </div>
                <div v-if="guestData?.sessionName" class="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-black mx-1">
                  <span>Sesi: {{ guestData.sessionName }}</span>
                </div>
              </div>

              <!-- QR Code Container -->
              <div class="p-3 bg-slate-50 rounded-2xl border border-slate-100 inline-block shadow-inner">
                <div v-if="ticketQrDataUrl" class="w-48 h-48 sm:w-52 sm:h-52 mx-auto rounded-xl overflow-hidden bg-white p-2 shadow-xs flex items-center justify-center">
                  <img :src="ticketQrDataUrl" alt="QR Code Kehadiran" class="w-full h-full object-contain" />
                </div>
                <div v-else class="w-48 h-48 sm:w-52 sm:h-52 mx-auto rounded-xl bg-slate-100 flex flex-col items-center justify-center text-slate-400">
                  <i class="pi pi-spin pi-spinner text-2xl mb-2 text-[#a47148]" aria-hidden="true"></i>
                  <span class="text-xs font-bold">Membuat QR Code...</span>
                </div>
              </div>

              <!-- Instructions -->
              <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                <p class="text-xs text-slate-600 font-medium leading-relaxed">
                  <i class="pi pi-camera text-slate-400 mr-1" aria-hidden="true"></i>
                  Tunjukkan QR Code ini kepada penerima tamu di meja resepsi untuk akses masuk.
                </p>
              </div>

              <button
                type="button"
                @click="showTicketModal = false"
                class="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- Floating Conversion Bar exclusively on /demo/:templateSlug (SAT-118) -->
      <Teleport to="body">
        <div
          v-if="isDemoMode && !isInsideFrame && !demoBarDismissed"
          data-testid="demo-conversion-bar"
          role="region"
          aria-label="Aksi pratinjau desain"
          class="fixed bottom-4 left-1/2 -translate-x-1/2 z-[75] w-[calc(100%-1.5rem)] max-w-xl rounded-2xl bg-[#111315]/95 text-white border border-white/15 shadow-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2.5 backdrop-blur-md"
        >
          <div class="min-w-0 flex-1">
            <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-300 leading-none">
              Mode Demo
            </p>
            <p class="text-xs sm:text-sm font-bold text-white truncate mt-0.5">
              {{ demoDisplayName }}
            </p>
          </div>

          <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <router-link
              to="/templates"
              @click="trackDemoCta('browse_templates')"
              class="hidden sm:inline-flex items-center justify-center min-h-[44px] px-3 py-2 rounded-xl border border-white/20 hover:bg-white/10 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Semua Tema
            </router-link>
            <router-link
              :to="demoCreateRoute"
              @click="trackDemoCta('create_template')"
              class="inline-flex items-center justify-center min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              Pakai Tema Ini Gratis
            </router-link>
            <button
              type="button"
              @click="demoBarDismissed = true"
              aria-label="Tutup bar demo"
              class="w-9 h-9 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <i class="fa-solid fa-xmark text-xs" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </Teleport>
    </template>
  </div>
</template>

<style scoped>
</style>
