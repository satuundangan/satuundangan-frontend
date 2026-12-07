import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { reactive } from 'vue'
import SettingsView from '@/views/dashboard/SettingsView.vue'

const mocks = vi.hoisted(() => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() },
  push: vi.fn(),
  replace: vi.fn(),
  updateProfile: vi.fn(),
  resendVerification: vi.fn(),
  fetchProfile: vi.fn(),
}))

const routeState = reactive({ query: {} })
const authState = reactive({
  user: {
    id: 1,
    name: 'Raka Pratama',
    email: 'raka@example.com',
    provider: 'local',
    hasPassword: true,
    emailVerifiedAt: null,
  },
  fetchProfile: mocks.fetchProfile,
})

vi.mock('vue-toastification', () => ({ useToast: () => mocks.toast }))
vi.mock('vue-router', () => ({
  useRoute: () => routeState,
  useRouter: () => ({ push: mocks.push, replace: mocks.replace }),
}))
vi.mock('@/stores/auth', () => ({ useAuthStore: () => authState }))
vi.mock('@/api/auth', () => ({
  updateProfile: mocks.updateProfile,
  resendVerification: mocks.resendVerification,
}))
vi.mock('@/composables/useDashboardSidebar', () => ({
  useDashboardSidebar: () => ({
    isSidebarOpen: { value: false },
    toggleSidebar: vi.fn(),
    closeSidebar: vi.fn(),
  }),
}))

const mountSettings = () =>
  mount(SettingsView, {
    global: {
      stubs: {
        RouterLink: RouterLinkStub,
        Sidebar: { template: '<div />' },
        Topbar: { template: '<div />' },
        BottomNav: { template: '<div />' },
      },
    },
  })

describe('SettingsView.vue (SAT-105)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    routeState.query = {}
    authState.user = {
      id: 1,
      name: 'Raka Pratama',
      email: 'raka@example.com',
      provider: 'local',
      hasPassword: true,
      emailVerifiedAt: null,
    }
    mocks.fetchProfile.mockResolvedValue(authState.user)
  })

  it('uses real WhatsApp CS number and updates profile name cleanly', async () => {
    mocks.updateProfile.mockResolvedValueOnce({ name: 'Raka Baru' })
    const wrapper = mountSettings()
    await flushPromises()

    const waLink = wrapper.find('a[href*="wa.me/"]')
    expect(waLink.attributes('href')).toBe('https://wa.me/6281284488383')

    const nameInput = wrapper.find('input[placeholder="Nama lengkap kamu"]')
    await nameInput.setValue('Raka Baru')
    await wrapper.findAll('form')[0].trigger('submit.prevent')
    await flushPromises()

    expect(mocks.updateProfile).toHaveBeenCalledWith({ name: 'Raka Baru' })
    expect(mocks.toast.success).toHaveBeenCalledWith('Profil berhasil diperbarui')
  })

  it('validates currentPassword, confirmPassword, and surfaces wrong old password error cleanly', async () => {
    const wrapper = mountSettings()
    await flushPromises()

    const oldInput = wrapper.find('input[placeholder="Masukkan password saat ini"]')
    const newInput = wrapper.find('input[placeholder="Minimal 6 karakter"]')
    const confirmInput = wrapper.find('input[placeholder="Ulangi password baru"]')
    const pwForm = wrapper.findAll('form')[1]

    // Missing old password
    await newInput.setValue('passwordBaru1')
    await confirmInput.setValue('passwordBaru1')
    await pwForm.trigger('submit.prevent')
    expect(mocks.toast.warning).toHaveBeenCalledWith('Masukkan password lama terlebih dahulu')

    // Mismatched confirm password
    await oldInput.setValue('lama123')
    await confirmInput.setValue('beda123')
    await pwForm.trigger('submit.prevent')
    expect(mocks.toast.error).toHaveBeenCalledWith('Konfirmasi password tidak cocok')

    // Wrong old password from backend
    mocks.updateProfile.mockRejectedValueOnce(new Error('Kata sandi lama tidak sesuai.'))
    await confirmInput.setValue('passwordBaru1')
    await pwForm.trigger('submit.prevent')
    await flushPromises()
    expect(mocks.toast.error).toHaveBeenCalledWith('Kata sandi lama tidak sesuai.')

    // Success
    mocks.updateProfile.mockResolvedValueOnce({ ok: true })
    await oldInput.setValue('benar123')
    await pwForm.trigger('submit.prevent')
    await flushPromises()
    expect(mocks.updateProfile).toHaveBeenLastCalledWith({
      currentPassword: 'benar123',
      password: 'passwordBaru1',
    })
    expect(mocks.toast.success).toHaveBeenCalledWith('Password berhasil diganti')
  })

  it('resends verification email cleanly', async () => {
    mocks.resendVerification.mockResolvedValueOnce({ message: 'Link verifikasi dikirim' })
    const wrapper = mountSettings()
    await flushPromises()

    const resendBtn = wrapper.findAll('button').find((b) => b.text().includes('Kirim Ulang Link'))
    await resendBtn.trigger('click')
    await flushPromises()

    expect(mocks.resendVerification).toHaveBeenCalled()
    expect(mocks.toast.success).toHaveBeenCalledWith('Link verifikasi dikirim')
  })
})
