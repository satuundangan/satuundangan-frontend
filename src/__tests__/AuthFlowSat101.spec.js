import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import LegalConsent from '@/views/LegalConsent.vue'
import AuthCallback from '@/views/AuthCallback.vue'

const mockPush = vi.fn()
const mockRoute = { query: {}, path: '/legal-consent', fullPath: '/legal-consent' }

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mockPush }),
  useRoute: () => mockRoute,
}))

const mockToastError = vi.fn()
const mockToastSuccess = vi.fn()
vi.mock('vue-toastification', () => ({
  useToast: () => ({
    error: mockToastError,
    success: mockToastSuccess,
    warning: vi.fn(),
  }),
}))

const mockRecordConsent = vi.fn().mockResolvedValue({})
const mockHandleToken = vi.fn().mockResolvedValue({})

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({
    isAuthenticated: true,
    isApproved: false,
    recordConsent: mockRecordConsent,
    handleLoginWithToken: mockHandleToken,
  }),
}))

vi.mock('@/api/analytics', () => ({
  analytics: { trackAction: vi.fn() },
}))

describe('SAT-101: Auth, OAuth Callback & Legal Consent Redirect Flows', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.clearAllMocks()
    mockRoute.query = {}
  })

  it('LegalConsent hides technical metadata jargon and redirects back to safe redirect target', async () => {
    mockRoute.query = { redirect: '/checkout' }
    const wrapper = mount(LegalConsent, {
      global: {
        stubs: {
          'router-link': { props: ['to'], template: '<a :href="to"><slot /></a>' },
        },
      },
    })

    expect(wrapper.text()).not.toContain('Metadata Sesi: IP Address')
    expect(wrapper.text()).toContain('Setuju & Lanjutkan')

    await wrapper.find('#tos').setValue(true)
    await wrapper.find('#privacy').setValue(true)
    await wrapper.find('button').trigger('click')
    await flushPromises()

    expect(mockRecordConsent).toHaveBeenCalled()
    expect(mockPush).toHaveBeenCalledWith('/checkout')
  })

  it('LegalConsent rejects unsafe external redirect and falls back to dashboard', async () => {
    mockRoute.query = { redirect: '//evil.example.com' }
    const wrapper = mount(LegalConsent, {
      global: {
        stubs: {
          'router-link': { props: ['to'], template: '<a :href="to"><slot /></a>' },
        },
      },
    })

    await wrapper.find('#tos').setValue(true)
    await wrapper.find('#privacy').setValue(true)
    await wrapper.find('button').trigger('click')
    await flushPromises()

    expect(mockPush).toHaveBeenCalledWith({ name: 'dashboard' })
  })

  it('AuthCallback shows friendly error toast and opens login when token is missing', async () => {
    mockRoute.query = {}
    mount(AuthCallback)
    await flushPromises()

    expect(mockToastError).toHaveBeenCalledWith(
      'Login Google dibatalkan atau gagal. Silakan coba lagi.',
    )
    expect(mockPush).toHaveBeenCalledWith({ name: 'home', query: { login: 'true' } })
  })
})
