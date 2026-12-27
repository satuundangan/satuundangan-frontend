import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const provider = vi.hoisted(() => ({
  init: vi.fn(),
  track: vi.fn(),
  identify: vi.fn(),
  alias: vi.fn(),
  reset: vi.fn(),
  register: vi.fn(),
  register_once: vi.fn(),
  people: { set: vi.fn(), set_once: vi.fn() },
}))
vi.mock('mixpanel-browser', () => ({ default: provider }))

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  localStorage.clear()
  sessionStorage.clear()
  vi.stubEnv('PROD', true)
  vi.stubEnv('DEV', false)
  vi.stubEnv('VITE_ANALYTICS_ENABLED', 'true')
  window.gtag = vi.fn()
  window.history.replaceState({}, '', '/')
  Object.defineProperty(document, 'referrer', { value: '', configurable: true })
})
afterEach(() => vi.unstubAllEnvs())

const route = (path, name, pattern = path) => ({ path, fullPath: path, name, matched: [{ path: pattern }], meta: {} })
const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('canonical analytics measurement', () => {
  it('disables automatic Mixpanel pageviews, enables UTM persistence, and protects PII', async () => {
    const { analytics } = await import('./analytics.js')
    analytics.trackNavigation(route('/blog', 'blog-list'), route('/', 'home'))
    await flushPromises()
    expect(provider.init).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        track_pageview: false,
        autocapture: false,
        save_referrer: false,
        stop_utm_persistence: false,
        property_blacklist: ['$current_url', '$email', '$name', 'mp_keyword'],
      }),
    )
    expect(provider.track.mock.calls.filter(([name]) => name === 'Page View')).toHaveLength(1)
    expect(window.gtag.mock.calls.filter(([type, name]) => type === 'event' && name === 'page_view')).toHaveLength(1)
  })

  it('ends the previous page duration before recording and timing the next page', async () => {
    vi.spyOn(Date, 'now').mockReturnValueOnce(1000).mockReturnValueOnce(6500)
    const { analytics } = await import('./analytics.js')
    analytics.trackNavigation(route('/', 'home'), route('', undefined))
    analytics.trackNavigation(route('/templates', 'Templates'), route('/', 'home'))
    await flushPromises()
    expect(provider.track.mock.calls.map(([name]) => name)).toEqual(['Page View', 'Time on Page', 'Page View'])
    expect(provider.track.mock.calls[1][1]).toMatchObject({ path: '/', duration_seconds: 5.5 })
    vi.restoreAllMocks()
  })

  it('suppresses admin and test activity and does not identify admins', async () => {
    const { analytics } = await import('./analytics.js')
    analytics.trackNavigation(route('/admin/payments', 'admin-payments'), route('/', 'home'), { isAdmin: true })
    analytics.identify(5, { role: 'admin', email: 'admin@example.com' })
    analytics.trackAction('Admin exported payments', { email: 'admin@example.com' })
    await flushPromises()
    expect(provider.track).not.toHaveBeenCalled()
    expect(provider.identify).not.toHaveBeenCalled()
    expect(window.gtag).not.toHaveBeenCalled()
  })

  it('redacts invitation names, personal query fields and auth tokens from every outgoing provider payload', async () => {
    const { analytics } = await import('./analytics.js')
    analytics.trackNavigation(
      route('/inv/andi-siti/budi?token=secret&to=Budi', 'invitation.guest', '/inv/:slug/:guestSlug'),
      route('/auth/callback?token=jwt-secret', 'auth-callback'),
    )
    analytics.identify(4, { email: 'budi@example.com', name: 'Budi', role: 'user' })
    analytics.trackAction('Studio Editor - Submitted', {
      invitationId: 99,
      title: 'Budi Wedding',
      email: 'budi@example.com',
      token: 'secret',
      path: '/inv/andi-siti/budi?token=secret',
      template_id: 3,
    })
    await flushPromises()
    const sent = JSON.stringify([provider.track.mock.calls, provider.people.set.mock.calls, window.gtag.mock.calls])
    expect(sent).not.toMatch(/andi-siti|Budi|budi@example|jwt-secret|\?token|"secret"/)
    expect(provider.track.mock.calls[0][1]).toMatchObject({ site_area: 'guest', path: '/invitation' })
    expect(provider.people.set).toHaveBeenCalledWith({ role: 'user' })
  })

  it('retains safe campaign & UTM super properties across navigation and funnel actions (SAT-116, SAT-150)', async () => {
    const { analytics, classifyAnalyticsRoute } = await import('./analytics.js')
    expect(classifyAnalyticsRoute(route('/checkout', 'checkout'))).toBe('app')
    expect(classifyAnalyticsRoute(route('/demo/royal-gold', 'demo'))).toBe('demo')
    expect(classifyAnalyticsRoute(route('/', 'invitation'))).toBe('guest')
    expect(classifyAnalyticsRoute(route('/', 'home'))).toBe('marketing')

    analytics.trackNavigation(
      route('/?utm_source=threads&utm_medium=social_organic&utm_campaign=test_utm&email=person@example.com', 'home'),
      route('', undefined),
    )
    analytics.trackNavigation(route('/create', 'Create'), route('/', 'home'))
    analytics.trackAction('Registration Success', { method: 'password' })
    analytics.trackAction('Studio Editor - Submitted', { invitation_id: 77, template_id: 3 })
    analytics.trackAction('Checkout - Started', { invitation_id: 77, package: 'premium', amount: 79000 })
    await flushPromises()

    expect(provider.register).toHaveBeenCalledWith({
      utm_source: 'threads',
      utm_medium: 'social_organic',
      utm_campaign: 'test_utm',
    })
    expect(provider.register_once).toHaveBeenCalledWith(
      expect.objectContaining({
        initial_utm_source: 'threads',
        initial_utm_medium: 'social_organic',
        initial_utm_campaign: 'test_utm',
        acquisition_channel: 'social_organic',
      }),
    )

    const pageView = provider.track.mock.calls[0][1]
    expect(pageView).toMatchObject({
      campaign_source: 'threads',
      campaign_name: 'test_utm',
      utm_source: 'threads',
      utm_medium: 'social_organic',
      utm_campaign: 'test_utm',
      acquisition_channel: 'social_organic',
    })

    const regPayload = provider.track.mock.calls.find(([n]) => n === 'Registration Success')?.[1]
    const checkoutPayload = provider.track.mock.calls.find(([n]) => n === 'Checkout - Started')?.[1]
    expect(regPayload).toMatchObject({
      utm_source: 'threads',
      initial_utm_source: 'threads',
      acquisition_channel: 'social_organic',
    })
    expect(checkoutPayload).toMatchObject({
      utm_source: 'threads',
      initial_utm_campaign: 'test_utm',
      acquisition_channel: 'social_organic',
    })
    expect(JSON.stringify(provider.track.mock.calls)).not.toContain('person@example.com')
  })

  it('classifies organic Google search and invitation watermark attribution cleanly (SAT-116, SAT-150)', async () => {
    Object.defineProperty(document, 'referrer', {
      value: 'https://www.google.com/search?q=kalkulator+weton+jodoh',
      configurable: true,
    })
    const { analytics, classifyAcquisitionChannel } = await import('./analytics.js')
    expect(classifyAcquisitionChannel({ source: 'invitation_watermark' })).toBe('watermark')

    analytics.trackNavigation(route('/tools/kalkulator-weton', 'WetonCalculator'), route('', undefined))
    analytics.trackAction('Calculator - Calculated', {
      source: 'kalkulator_weton',
      calculator_type: 'weton',
      weton_category: 'Jodoh',
    })
    analytics.trackAction('Calculator CTA - Clicked', {
      source: 'love_calculator_result',
      calculator_type: 'weton',
      cta_target: 'demo',
      recommended_template: 'jawa-truntum',
    })
    await flushPromises()

    const ctaPayload = provider.track.mock.calls.find(([n]) => n === 'Calculator CTA - Clicked')?.[1]
    expect(ctaPayload).toMatchObject({
      initial_utm_source: 'google',
      initial_utm_medium: 'organic',
      initial_referring_domain: 'www.google.com',
      initial_landing_path: '/tools/kalkulator-weton',
      acquisition_channel: 'organic_search',
      calculator_type: 'weton',
      cta_target: 'demo',
      recommended_template: 'jawa-truntum',
    })
    expect(JSON.stringify(provider.track.mock.calls)).not.toContain('kalkulator+weton+jodoh')
  })

  it('suppresses crawlers, social previewers, headless browsers, and webdriver (SAT-117)', async () => {
    const { analytics, isAutomatedBotClient } = await import('./analytics.js')

    expect(
      isAutomatedBotClient({
        userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
        webdriver: false,
      }),
    ).toBe(true)
    expect(isAutomatedBotClient({ userAgent: 'facebookexternalhit/1.1', webdriver: false })).toBe(true)
    expect(isAutomatedBotClient({ userAgent: 'WhatsApp/2.23.20.0 A', webdriver: false })).toBe(true)
    expect(isAutomatedBotClient({ userAgent: 'Mozilla/5.0 AhrefsBot/7.0', webdriver: false })).toBe(true)
    expect(isAutomatedBotClient({ userAgent: 'Mozilla/5.0 HeadlessChrome/120.0', webdriver: false })).toBe(true)
    expect(
      isAutomatedBotClient({
        userAgent:
          'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36',
        webdriver: true,
      }),
    ).toBe(true)
    expect(
      isAutomatedBotClient({
        userAgent:
          'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36',
        webdriver: false,
      }),
    ).toBe(false)

    const origUa = navigator.userAgent
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (compatible; Googlebot/2.1)',
      configurable: true,
    })
    analytics.trackNavigation(route('/templates', 'Templates'), route('/', 'home'))
    analytics.trackAction('Template - Previewed', { recommended_template: 'jawa-truntum' })
    await flushPromises()
    expect(provider.track).not.toHaveBeenCalled()
    expect(window.gtag).not.toHaveBeenCalled()

    Object.defineProperty(navigator, 'userAgent', { value: origUa, configurable: true })
  })
})
