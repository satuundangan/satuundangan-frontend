import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const provider = vi.hoisted(() => ({
  init: vi.fn(),
  track: vi.fn(),
  identify: vi.fn(),
  alias: vi.fn(),
  reset: vi.fn(),
  people: { set: vi.fn(), set_once: vi.fn() },
}))

vi.mock('mixpanel-browser', () => ({ default: provider }))

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('SAT-86: End-to-End Mixpanel Funnel Coverage & Safe Properties', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    vi.stubEnv('PROD', true)
    vi.stubEnv('DEV', false)
    vi.stubEnv('VITE_ANALYTICS_ENABLED', 'true')
    window.gtag = vi.fn()
    window.history.replaceState({}, '', '/')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('preserves all 6-stage funnel properties while stripping PII', async () => {
    const { analytics } = await import('@/api/analytics')

    // Stage 1: Acquisition & Template Selection
    analytics.trackAction('Template - Selected', {
      template_id: 7,
      package: 'premium',
      source: 'home_modal',
    })

    // Stage 2: Auth & Legal Consent
    analytics.trackAction('Auth Modal - Opened', { method: 'register' })
    analytics.trackAction('Registration Failed', { method: 'password', reason: 'short_password' })
    analytics.trackAction('Legal Consent - Viewed')
    analytics.trackAction('Legal Consent - Accepted')

    // Stage 3: Studio 5-Tab Editor & Validation/Drop-off
    analytics.trackAction('Studio - Tab Viewed', { tab: 'mempelai', step_index: 1, template_id: 7 })
    analytics.trackAction('Studio - Validation Failed', { tab: 'acara', field: 'dateTime', count: 2, template_id: 7 })
    analytics.trackAction('Studio - Login Prompted', { tab: 'ekstra', template_id: 7 })
    analytics.trackAction('Studio - Login Dismissed', { template_id: 7 })
    analytics.trackAction('Studio Editor - Submitted', {
      invitation_id: 42,
      invitation_title: 'PII Should Be Dropped',
      template_id: 7,
      is_edit: false,
      email: 'secret@example.com',
    })

    // Stage 4: Preview -> Checkout
    analytics.trackAction('Preview - Edit Clicked', { invitation_id: 42 })
    analytics.trackAction('Preview - Proceed to Checkout', { invitation_id: 42 })

    // Stage 5: Checkout & Midtrans Snap & Purchase
    analytics.trackAction('Checkout - Viewed', { invitation_id: 42, template_id: 7, package: 'premium', payment_purpose: 'invitation' })
    analytics.trackAction('Checkout - Package Changed', { invitation_id: 42, package: 'eksklusif' })
    analytics.trackAction('Checkout - Promo Applied', { invitation_id: 42, package: 'eksklusif' })
    analytics.trackAction('Payment - Snap Closed', { invitation_id: 42, package: 'eksklusif', transaction_id: 'INV-42-1' })
    analytics.trackAction('Payment - Completed', {
      transaction_id: 'INV-42-1',
      package: 'eksklusif',
      amount: 99000,
      currency: 'IDR',
      payment_type: 'qris',
      payment_status: 'settlement',
      is_free: false,
    })

    // Stage 6: Post-Publish Activation
    analytics.trackAction('Invitation - Shared WhatsApp', { invitation_id: 42, method: 'whatsapp' })

    await flushPromises()

    const trackedEvents = provider.track.mock.calls.map(([name]) => name)
    expect(trackedEvents).toEqual([
      'Template - Selected',
      'Auth Modal - Opened',
      'Registration Failed',
      'Legal Consent - Viewed',
      'Legal Consent - Accepted',
      'Studio - Tab Viewed',
      'Studio - Validation Failed',
      'Studio - Login Prompted',
      'Studio - Login Dismissed',
      'Studio Editor - Submitted',
      'Preview - Edit Clicked',
      'Preview - Proceed to Checkout',
      'Checkout - Viewed',
      'Checkout - Package Changed',
      'Checkout - Promo Applied',
      'Payment - Snap Closed',
      'Payment - Completed',
      'Invitation - Shared WhatsApp',
    ])

    // Verify new SAFE_KEYS pass through cleanly
    const studioSubmittedPayload = provider.track.mock.calls.find(([n]) => n === 'Studio Editor - Submitted')?.[1]
    expect(studioSubmittedPayload).toMatchObject({
      invitation_id: 42,
      template_id: 7,
      is_edit: false,
      content_group: 'template/7',
    })
    expect(studioSubmittedPayload.invitation_title).toBeUndefined()
    expect(studioSubmittedPayload.email).toBeUndefined()

    const purchasePayload = provider.track.mock.calls.find(([n]) => n === 'Payment - Completed')?.[1]
    expect(purchasePayload).toMatchObject({
      transaction_id: 'INV-42-1',
      package: 'eksklusif',
      amount: 99000,
      currency: 'IDR',
      payment_type: 'qris',
      payment_status: 'settlement',
      is_free: false,
    })
  })
})
