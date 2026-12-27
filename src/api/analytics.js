let mixpanelModule = null
let mixpanelPromise = null

async function getMixpanel() {
  if (mixpanelModule) return mixpanelModule
  if (!mixpanelPromise) {
    mixpanelPromise = import('mixpanel-browser')
      .then((m) => {
        mixpanelModule = m.default || m
        return mixpanelModule
      })
      .catch((err) => {
        console.warn('Failed to load mixpanel-browser:', err)
        return null
      })
  }
  return mixpanelPromise
}

const MIXPANEL_TOKEN = import.meta.env.VITE_MIXPANEL_TOKEN || '6930e65c99814590474a355354a87d03'
const SCHEMA_VERSION = '2'
const GA_MEASUREMENT_ID = 'G-Q5RSPLGGJ5'
const PUBLIC_PATHS =
  /^\/(?:$|blog(?:\/|$)|templates$|tema(?:\/|$)|tools\/(?:love-calculator|kalkulator-cinta|kalkulator-weton)$|kalkulator-(?:cinta|weton)$|wedding-planner$|tentang-kami$|terms$|privacy$|syarat-ketentuan$|kebijakan-privasi$)/
const SAFE_KEYS = new Set([
  'template_id',
  'templateId',
  'content_group',
  'invitation_id',
  'invitationId',
  'package',
  'step',
  'step_index',
  'section_count',
  'selected_count',
  'total_sections',
  'currency',
  'value',
  'amount',
  'payment_purpose',
  'transaction_id',
  'duration_seconds',
  'role',
  'method',
  'source',
  'success',
  'error_code',
  'is_edit',
  'tab',
  'reason',
  'field',
  'promo_applied',
  'is_free',
  'payment_status',
  'payment_type',
  'guest_count',
  'count',
  'category',
  // SAT-116 & SAT-150: Organic funnel, calculator & attribution keys (non-PII)
  'calculator_type',
  'cta_target',
  'recommended_template',
  'theme_slug',
  'share_channel',
  'score_bucket',
  'weton_category',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'initial_utm_source',
  'initial_utm_medium',
  'initial_utm_campaign',
  'initial_referring_domain',
  'initial_landing_path',
  'acquisition_channel',
])
let initialized = false
let adminIdentity = false
let current = null
const timers = new Map()

function environmentEnabled() {
  if (import.meta.env.VITE_ANALYTICS_ENABLED === 'false') return false
  if (import.meta.env.VITE_ANALYTICS_ENABLED === 'true') return true
  const host = window.location.hostname
  return import.meta.env.PROD && !/^(localhost|127\.|\[?::1\]?|development\.|preview\.)/.test(host)
}

export function classifyAnalyticsRoute(route = {}) {
  const path = String(route.path || route.fullPath || '/').split(/[?#]/)[0]
  const name = String(route.name || '')
  if (path.startsWith('/admin') || name.startsWith('admin-')) return 'admin'
  if (route.meta?.analytics === false || /^\/(?:pantau-anak-krakatau|smoke-studio)(?:\/|$)/.test(path))
    return 'test'
  if (name === 'demo' || name === 'preview' || path.startsWith('/demo/')) return 'demo'
  if (name.startsWith('invitation') && name !== 'invitation.edit') return 'guest'
  if (/^\/inv\//.test(path)) return 'guest'
  if (PUBLIC_PATHS.test(path) || name === 'home') return 'marketing'
  if (
    /^\/(?:create|invitation|checkout|payment|auth|reset-password|dashboard|settings|guests|guestbook|invitations|planner|affiliate|legal-consent)(?:\/|$)/.test(
      path,
    )
  )
    return 'app'
  return 'guest'
}

export function analyticsRouteContext(route = {}) {
  const area = classifyAnalyticsRoute(route)
  const rawPath = String(route.path || route.fullPath || '/').split(/[?#]/)[0]
  const matchedPath = route.matched?.at(-1)?.path
  let path = matchedPath || rawPath
  if (area === 'guest') path = '/invitation'
  else if (area === 'admin') path = '/admin'
  else if (/^\/invitation\//.test(path)) path = '/invitation/:id/edit'
  else if (!PUBLIC_PATHS.test(path) && area === 'app') {
    path = rawPath.replace(/\/(?:\d+)(?=\/|$)/g, '/:id')
  }
  if (/[?@#]/.test(path)) path = '/' + area
  return {
    site_area: area,
    page_type: String(route.name || area).replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 80),
    path,
    page_location: window.location.origin + path,
  }
}

const BOT_USER_AGENT_RE =
  /(?:googlebot|adsbot|mediapartners-google|apis-google|google-inspectiontool|googleother|bingbot|bingpreview|slurp|duckduckbot|baiduspider|yandexbot|sogou|exabot|facebot|facebookexternalhit|meta-externalagent|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|slackbot|pinterestbot|bytespider|tiktokspider|petalbot|applebot|ahrefsbot|semrushbot|mj12bot|dotbot|rogerbot|screaming\s*frog|dataforseo|gptbot|oai-searchbot|chatgpt-user|claudebot|anthropic-ai|perplexitybot|ccbot|headlesschrome|phantomjs|slimerjs|playwright|puppeteer|selenium|cypress|chrome-lighthouse|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|statuscake|datadog|newrelic|\bbot\b|\bcrawler\b|\bspider\b|^curl\/|^wget\/|python-requests|go-http-client|node-fetch|undici|axios\/)/i

/** Detect search crawlers, social link previewers, and headless automation (SAT-117). */
export function isAutomatedBotClient(nav = typeof navigator !== 'undefined' ? navigator : null) {
  if (!nav) return false
  if (import.meta.env.VITE_ANALYTICS_ALLOW_WEBDRIVER !== 'true' && Boolean(nav.webdriver)) {
    return true
  }
  const ua = String(nav.userAgent || '')
  return Boolean(ua && BOT_USER_AGENT_RE.test(ua))
}

function canTrack(context = current) {
  if (adminIdentity || !environmentEnabled() || isAutomatedBotClient()) return false
  const area = context?.site_area || classifyAnalyticsRoute({ path: window.location.pathname })
  return area !== 'admin' && area !== 'test'
}

let initializingPromise = null

async function initialize() {
  if (initialized) return mixpanelModule
  if (!initializingPromise) {
    initializingPromise = (async () => {
      const mp = await getMixpanel()
      if (!mp) return null
      if (!initialized) {
        // SAT-116: Allow UTM & first-touch attribution while keeping PII & raw URLs strictly blocked.
        // `save_referrer: false` prevents Mixpanel from storing raw referrer URLs with sensitive query strings;
        // we explicitly attach sanitized domain-only referrer & UTM properties via register/register_once and emit.
        mp.init(MIXPANEL_TOKEN, {
          debug: false,
          track_pageview: false,
          autocapture: false,
          save_referrer: false,
          stop_utm_persistence: false,
          persistence: 'localStorage',
          property_blacklist: ['$current_url', '$email', '$name', 'mp_keyword'],
        })
        initialized = true
      }
      return mp
    })().finally(() => {
      initializingPromise = null
    })
  }
  return initializingPromise
}

function safeProperties(properties = {}) {
  const result = {}
  for (const [key, value] of Object.entries(properties)) {
    if (!SAFE_KEYS.has(key)) continue
    if (key === 'template_id' || key === 'templateId') {
      if (Number.isSafeInteger(value) && value > 0) result[key] = value
      continue
    }
    if (key === 'content_group') {
      if (typeof value === 'string' && /^template\/[1-9]\d{0,9}$/.test(value)) result[key] = value
      continue
    }
    if (typeof value === 'number' && Number.isFinite(value)) result[key] = value
    else if (typeof value === 'boolean') result[key] = value
    else if (typeof value === 'string' && value.length <= 100 && !/[@?#]/.test(value))
      result[key] = value
  }
  const templateId = result.template_id ?? result.templateId
  if (!result.content_group && Number.isSafeInteger(templateId) && templateId > 0) {
    result.content_group = `template/${templateId}`
  }
  return result
}

function cleanUtmValue(value) {
  if (!value || typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (
    trimmed.length > 0 &&
    trimmed.length <= 100 &&
    /^[a-zA-Z0-9 _.\-:/+()%]+$/.test(trimmed) &&
    !/[@?#]/.test(trimmed) &&
    !/\d{7,}/.test(trimmed)
  ) {
    return trimmed
  }
  return undefined
}

function extractUtmParams(fullPath) {
  const search = new URL(String(fullPath || '/'), window.location.origin).searchParams
  const result = {}
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const val = cleanUtmValue(search.get(key))
    if (val) result[key] = val
  }
  return result
}

function campaignProperties(fullPath) {
  const utms = extractUtmParams(fullPath)
  const result = {}
  const map = {
    utm_source: 'campaign_source',
    utm_medium: 'campaign_medium',
    utm_campaign: 'campaign_name',
    utm_content: 'campaign_content',
    utm_term: 'campaign_term',
  }
  for (const [utm, campaignKey] of Object.entries(map)) {
    if (utms[utm]) {
      result[campaignKey] = utms[utm]
      result[utm] = utms[utm]
    }
  }
  return result
}

const FIRST_TOUCH_KEY = 'su_first_touch'
const SESSION_UTM_KEY = 'su_session_utm'
const NEVER_A_SOURCE = /(^|\.)(satuundangan\.id|midtrans\.com|accounts\.google\.com)$/i
const SEARCH_ENGINE_HOSTS = [
  { re: /(^|\.)google\.[a-z.]+$/i, name: 'google' },
  { re: /(^|\.)bing\.com$/i, name: 'bing' },
  { re: /(^|\.)yahoo\.com$/i, name: 'yahoo' },
  { re: /(^|\.)duckduckgo\.com$/i, name: 'duckduckgo' },
  { re: /(^|\.)yandex\.[a-z.]+$/i, name: 'yandex' },
  { re: /(^|\.)ecosia\.org$/i, name: 'ecosia' },
]
const SOCIAL_HOST_RE =
  /(^|\.)(threads\.net|threads\.com|instagram\.com|l\.instagram\.com|tiktok\.com|facebook\.com|l\.facebook\.com|m\.facebook\.com|fb\.com|x\.com|twitter\.com|t\.co|wa\.me|whatsapp\.com|youtube\.com|youtu\.be|pinterest\.com|linkedin\.com)$/i

export function classifyAcquisitionChannel({ source = '', medium = '', referring_domain = '' } = {}) {
  const src = String(source || '').toLowerCase()
  const med = String(medium || '').toLowerCase()
  const host = String(referring_domain || '').toLowerCase()

  if (src === 'invitation_watermark') return 'watermark'
  if (med === 'organic' || SEARCH_ENGINE_HOSTS.some((e) => e.re.test(host) || e.name === src)) {
    return 'organic_search'
  }
  if (/^(cpc|ppc|paid|paid_social|display|ads)$/.test(med)) return 'paid'
  if (
    med.includes('social') ||
    SOCIAL_HOST_RE.test(host) ||
    /^(threads|instagram|tiktok|facebook|whatsapp|youtube|twitter|x)$/.test(src)
  ) {
    return 'social_organic'
  }
  if (src || host) return 'referral'
  return 'direct'
}

/** First-touch source for a visit: UTM when present, else an external referrer; otherwise unknown (null). */
export function deriveFirstTouch({ search = '', referrer = '', landingPath = '' } = {}) {
  const params = new URLSearchParams(search)
  const touch = {
    source: cleanUtmValue(params.get('utm_source')),
    medium: cleanUtmValue(params.get('utm_medium')),
    campaign: cleanUtmValue(params.get('utm_campaign')),
    content: cleanUtmValue(params.get('utm_content')),
    term: cleanUtmValue(params.get('utm_term')),
  }

  let referringDomain
  if (referrer) {
    try {
      const host = new URL(referrer).hostname.toLowerCase()
      if (host && !NEVER_A_SOURCE.test(host)) {
        referringDomain = host
      }
    } catch {
      // a malformed referrer is treated as no referrer
    }
  }

  if (referringDomain) {
    touch.referring_domain = referringDomain
  }

  if (!touch.source && referringDomain) {
    const searchEngine = SEARCH_ENGINE_HOSTS.find((engine) => engine.re.test(referringDomain))
    if (searchEngine) {
      touch.source = searchEngine.name
      touch.medium = touch.medium || 'organic'
    } else if (SOCIAL_HOST_RE.test(referringDomain)) {
      touch.source = referringDomain
      touch.medium = touch.medium || 'social_organic'
    } else {
      touch.source = referringDomain
      touch.medium = touch.medium || 'referral'
    }
  }

  const entries = Object.entries(touch).filter(([, value]) => value)
  if (!entries.length) return null

  const normalized = Object.fromEntries(entries)
  normalized.channel = classifyAcquisitionChannel(normalized)
  if (landingPath && typeof landingPath === 'string' && !/[@?#]/.test(landingPath)) {
    normalized.landing_path = landingPath.slice(0, 100)
  }
  return normalized
}

function rememberSessionUtm(fullPath) {
  const utms = extractUtmParams(fullPath)
  if (!Object.keys(utms).length) return readSessionUtm()
  try {
    const prev = readSessionUtm() || {}
    const merged = { ...prev, ...utms }
    sessionStorage.setItem(SESSION_UTM_KEY, JSON.stringify(merged))
    return merged
  } catch {
    return utms
  }
}

function readSessionUtm() {
  try {
    const value = JSON.parse(sessionStorage.getItem(SESSION_UTM_KEY) || 'null')
    return value && typeof value === 'object' ? value : null
  } catch {
    return null
  }
}

function rememberFirstTouch(fullPath, referrer, landingPath = '') {
  try {
    if (localStorage.getItem(FIRST_TOUCH_KEY)) return readFirstTouch()
    const touch = deriveFirstTouch({
      search: new URL(String(fullPath || '/'), window.location.origin).search,
      referrer,
      landingPath,
    })
    if (touch) localStorage.setItem(FIRST_TOUCH_KEY, JSON.stringify(touch))
    return touch
  } catch {
    // storage unavailable: attribution stays unknown rather than guessed
    return null
  }
}

function readFirstTouch() {
  try {
    const value = JSON.parse(localStorage.getItem(FIRST_TOUCH_KEY) || 'null')
    return value && typeof value === 'object' ? value : null
  } catch {
    return null
  }
}

export function getAttributionProperties() {
  const session = readSessionUtm() || {}
  const first = readFirstTouch() || {}
  const props = {}

  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    if (session[key]) props[key] = session[key]
  }
  if (first.source) props.initial_utm_source = first.source
  if (first.medium) props.initial_utm_medium = first.medium
  if (first.campaign) props.initial_utm_campaign = first.campaign
  if (first.referring_domain) props.initial_referring_domain = first.referring_domain
  if (first.landing_path) props.initial_landing_path = first.landing_path

  const channel =
    first.channel ||
    (session.utm_source
      ? classifyAcquisitionChannel({
          source: session.utm_source,
          medium: session.utm_medium,
        })
      : null)
  if (channel) props.acquisition_channel = channel

  return props
}

function syncMixpanelSuperProperties(mp) {
  if (!mp) return
  const session = readSessionUtm()
  const first = readFirstTouch()
  if (session && Object.keys(session).length) {
    mp.register?.(session)
  }
  if (first) {
    const once = {}
    if (first.source) once.initial_utm_source = first.source
    if (first.medium) once.initial_utm_medium = first.medium
    if (first.campaign) once.initial_utm_campaign = first.campaign
    if (first.referring_domain) once.initial_referring_domain = first.referring_domain
    if (first.landing_path) once.initial_landing_path = first.landing_path
    if (first.channel) once.acquisition_channel = first.channel
    if (Object.keys(once).length) mp.register_once?.(once)
  }
}

function emit(mixpanelName, ga4Name, properties = {}, context = current) {
  if (!canTrack(context)) return
  const attribution = getAttributionProperties()
  const payload = {
    ...attribution,
    ...safeProperties(properties),
    ...(context || analyticsRouteContext({ path: window.location.pathname })),
    event_schema_version: SCHEMA_VERSION,
    environment: import.meta.env.PROD ? 'production' : 'development',
  }
  window.gtag?.('event', ga4Name, payload)
  initialize().then((mp) => {
    if (!mp) return
    syncMixpanelSuperProperties(mp)
    mp.track?.(mixpanelName, payload)
  })
}

function gaEventName(name) {
  return (
    {
      'Login Success': 'login',
      'Registration Success': 'sign_up',
      'Studio Editor - Submitted': 'draft_saved',
      'Template - Previewed': 'template_previewed',
      'Checkout - Started': 'checkout_started',
      'Calculator - Calculated': 'calculator_calculated',
      'Calculator CTA - Clicked': 'calculator_cta_clicked',
      'Calculator - Shared': 'calculator_shared',
      'Watermark - Clicked': 'watermark_clicked',
      'Demo CTA - Clicked': 'demo_cta_clicked',
      'Blog CTA - Clicked': 'blog_cta_clicked',
      'Studio - Cross Device Handoff': 'studio_cross_device_handoff',
      Logout: 'logout',
    }[name] ||
    String(name)
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .replace(/_+/g, '_')
      .slice(0, 40)
  )
}

export const analytics = {
  identify(userId, properties = {}) {
    adminIdentity = properties.role === 'admin'
    if (!userId || !canTrack()) return
    const safe = safeProperties({ role: properties.role })
    const first = readFirstTouch()
    const onceProps = {}
    if (first?.source) onceProps.initial_utm_source = first.source
    if (first?.medium) onceProps.initial_utm_medium = first.medium
    if (first?.campaign) onceProps.initial_utm_campaign = first.campaign
    if (first?.referring_domain) onceProps.initial_referring_domain = first.referring_domain
    if (first?.channel) onceProps.acquisition_channel = first.channel

    initialize().then((mp) => {
      if (!mp) return
      mp.identify?.(String(userId))
      syncMixpanelSuperProperties(mp)
      if (Object.keys(safe).length) mp.people?.set?.(safe)
      if (Object.keys(onceProps).length) mp.people?.set_once?.(onceProps)
    })
  },
  setOnce(properties = {}) {
    if (!canTrack()) return
    const date = properties['Signup Date']
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(date)) return
    initialize().then((mp) => {
      mp?.people?.set_once?.({ 'Signup Date': date })
    })
  },
  trackPage(pageName, properties = {}) {
    const context = properties.path
      ? analyticsRouteContext({ path: properties.path, name: properties.name })
      : current
    emit('Page View', 'page_view', properties, context)
  },
  pageView(path, properties = {}) {
    this.trackPage(path, properties)
  },
  track(eventName, properties = {}) {
    emit(eventName, gaEventName(eventName), properties)
  },
  trackNavigation(to, from, identity = {}) {
    adminIdentity = Boolean(identity.isAdmin)
    const next = analyticsRouteContext(to)
    const now = Date.now()
    if (current && canTrack(current)) {
      const started = timers.get('Time on Page')
      if (started != null) {
        emit(
          'Time on Page',
          'page_duration',
          { duration_seconds: Math.max(0, (now - started) / 1000) },
          current,
        )
      }
    }
    timers.delete('Time on Page')
    current = next
    if (!canTrack(next)) return next

    const previous = analyticsRouteContext(from)
    const referrer = from?.name ? previous.page_location : externalReferrer()
    const targetFullPath = to.fullPath || to.path
    rememberSessionUtm(targetFullPath)
    if (!from?.name) rememberFirstTouch(targetFullPath, document.referrer, next.path)
    else rememberFirstTouch(targetFullPath, '', next.path)

    const campaign = campaignProperties(targetFullPath)
    const attribution = getAttributionProperties()
    window.gtag?.('set', {
      page_location: next.page_location,
      page_referrer: referrer,
      page_title: next.page_type,
      ...campaign,
    })
    const payload = {
      ...attribution,
      ...next,
      page_referrer: referrer,
      page_title: next.page_type,
      ...campaign,
      event_schema_version: SCHEMA_VERSION,
      environment: import.meta.env.PROD ? 'production' : 'development',
    }
    window.gtag?.('event', 'page_view', payload)
    timers.set('Time on Page', now)

    initialize().then((mp) => {
      if (!mp) return
      if (identity.userId) mp.identify?.(String(identity.userId))
      syncMixpanelSuperProperties(mp)
      mp.track?.('Page View', payload)
    })

    return next
  },
  trackAction(actionName, properties = {}) {
    emit(actionName, gaEventName(actionName), properties)
  },
  /** Context sent with checkout so the server can attribute a verified purchase; empty when tracking is off. */
  async checkoutContext() {
    if (!canTrack()) return {}
    const [gaClientId] = await Promise.all([readGaClientId()])
    const acquisition = readFirstTouch()
    return {
      ...(gaClientId ? { ga_client_id: gaClientId } : {}),
      ...(acquisition ? { acquisition } : {}),
    }
  },
  startTimer(eventName) {
    if (canTrack()) timers.set(eventName, Date.now())
  },
  stopTimer(eventName, properties = {}) {
    const started = timers.get(eventName)
    timers.delete(eventName)
    if (started != null) {
      emit(eventName, gaEventName(eventName), {
        ...properties,
        duration_seconds: Math.max(0, (Date.now() - started) / 1000),
      })
    }
  },
  alias(userId) {
    if (userId && canTrack()) {
      initialize().then((mp) => {
        mp?.alias?.(String(userId))
      })
    }
  },
  reset() {
    if (initialized) {
      getMixpanel().then((mp) => mp?.reset?.())
    }
    adminIdentity = false
    timers.clear()
  },
}

function readGaClientId() {
  return new Promise((resolve) => {
    if (typeof window.gtag !== 'function') return resolve(null)
    const timer = setTimeout(() => resolve(null), 800)
    try {
      window.gtag('get', GA_MEASUREMENT_ID, 'client_id', (id) => {
        clearTimeout(timer)
        resolve(typeof id === 'string' && /^\d{5,12}\.\d{5,12}$/.test(id) ? id : null)
      })
    } catch {
      clearTimeout(timer)
      resolve(null)
    }
  })
}

function externalReferrer() {
  try {
    return document.referrer ? new URL(document.referrer).origin : ''
  } catch {
    return ''
  }
}
