import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { readFileSync } from 'node:fs'
import AuthModal from '@/components/modal/AuthModal.vue'
import { extractDraftMedia, DRAFT_MEDIA_KEYS } from '@/utils/draftMediaStore'

vi.mock('vue-router', () => ({
  useRouter: () => ({
    currentRoute: { value: { fullPath: '/create?template=jawa-truntum', query: {} } },
    push: vi.fn(),
  }),
  useRoute: () => ({
    path: '/create',
    fullPath: '/create?template=jawa-truntum',
    query: {},
    params: {},
  }),
}))

vi.mock('vue-toastification', () => ({
  useToast: () => ({
    success: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  }),
}))

describe('SAT-118 & SAT-120: AuthModal UX, Draft Media Store & Watermark Gating', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  it('AuthModal shows register subtitle, contextNotice banner, dialog role, and closes on Escape (SAT-118)', async () => {
    const wrapper = mount(AuthModal, {
      props: {
        show: true,
        authMode: 'register',
        contextNotice: 'Draf undangan dan foto kamu aman tersimpan.',
      },
      global: {
        stubs: {
          Teleport: true,
          'router-link': { template: '<a><slot /></a>' },
          TurnstileWidget: true,
        },
      },
    })
    await flushPromises()

    expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="auth-context-notice"]').text()).toContain(
      'Draf undangan dan foto kamu aman tersimpan.',
    )
    expect(wrapper.text()).toContain('Buat akun gratis untuk menyimpan draf undanganmu.')
    expect(wrapper.text()).not.toContain('Silakan masuk untuk melanjutkan.')

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()
    expect(wrapper.emitted('close')).toBeTruthy()
    wrapper.unmount()
  })

  it('extractDraftMedia preserves only populated media keys (SAT-118)', () => {
    const media = extractDraftMedia({
      title: 'Arya & Sekar',
      bridePhoto: 'data:image/jpeg;base64,' + 'A'.repeat(2500),
      groomPhoto: null,
      photoCouple: 'https://cdn.satuundangan.id/couple.webp',
    })
    expect(DRAFT_MEDIA_KEYS).toContain('bridePhoto')
    expect(Object.keys(media)).toEqual(['bridePhoto', 'photoCouple'])
  })

  it('doodle-sage-love uses WatermarkBadge instead of hardcoded footer link (SAT-120)', () => {
    const src = readFileSync('src/templates/doodle-sage-love.vue', 'utf8')
    expect(src).toContain("import WatermarkBadge from '@/components/invitation/WatermarkBadge.vue'")
    expect(src).toContain('<WatermarkBadge variant="light" />')
    expect(src).not.toContain('Created with love by')
  })

  it('ThemeCategoryView no longer writes invalid "free" package tier (SAT-118)', () => {
    const src = readFileSync('src/views/seo/ThemeCategoryView.vue', 'utf8')
    expect(src).not.toContain("item.isPremium ? 'premium' : 'free'")
    expect(src).toContain("localStorage.setItem('selectedPackage', 'premium')")
  })

  it('InvitationView provides templateSlug & renders Demo Conversion Bar only in demo mode (SAT-118, SAT-120)', () => {
    const src = readFileSync('src/views/InvitationView.vue', 'utf8')
    expect(src).toContain("provide('templateSlug', activeTemplateSlug)")
    expect(src).toContain('v-if="isDemoMode && !isInsideFrame && !demoBarDismissed"')
    expect(src).toContain('Pakai Tema Ini Gratis')
    expect(src).toContain('is_published: true')
  })
})
