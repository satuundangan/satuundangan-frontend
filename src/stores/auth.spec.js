import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

const analytics = vi.hoisted(() => ({
  identify: vi.fn(),
  trackAction: vi.fn(),
  alias: vi.fn(),
  setOnce: vi.fn(),
  reset: vi.fn(),
}))
const api = vi.hoisted(() => ({
  login: vi.fn(),
  register: vi.fn(),
  getProfile: vi.fn(),
  recordConsent: vi.fn(),
}))

vi.mock('@/api/analytics', () => ({ analytics }))
vi.mock('@/api/auth', () => api)
vi.mock('@/api/adminSecurity', () => ({ fetchAdminSecurity: vi.fn() }))

const { useAuthStore } = await import('./auth.js')

const user = { id: 7, email: 'budi@example.com', name: 'Budi', isAdmin: false }

beforeEach(() => {
  setActivePinia(createPinia())
  vi.clearAllMocks()
  localStorage.clear()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('auth store analytics', () => {
  it('identifies and tracks a Google OAuth login', async () => {
    api.getProfile.mockResolvedValue(user)
    await useAuthStore().handleLoginWithToken('jwt')
    expect(analytics.identify).toHaveBeenCalledWith(7, expect.objectContaining({ role: 'user' }))
    expect(analytics.trackAction).toHaveBeenCalledWith('Login Success', { method: 'google' })
    expect(analytics.trackAction).not.toHaveBeenCalledWith('Registration Success', expect.anything())
  })

  it('records a first-time Google account as a registration', async () => {
    api.getProfile.mockResolvedValue(user)
    await useAuthStore().handleLoginWithToken('jwt', { isNewUser: true })
    expect(analytics.alias).toHaveBeenCalledWith(7)
    expect(analytics.setOnce).toHaveBeenCalled()
    expect(analytics.trackAction).toHaveBeenCalledWith('Registration Success', { method: 'google' })
    expect(analytics.trackAction).not.toHaveBeenCalledWith('Login Success', expect.anything())
  })

  it('tags email/password registration with its method', async () => {
    api.register.mockResolvedValue({ access_token: 'jwt' })
    api.getProfile.mockResolvedValue(user)
    await useAuthStore().register({ email: user.email, password: 'x' })
    expect(analytics.trackAction).toHaveBeenCalledWith('Registration Success', { method: 'password' })
  })

  it('tags email/password login with its method', async () => {
    api.login.mockResolvedValue({ access_token: 'jwt' })
    api.getProfile.mockResolvedValue(user)
    await useAuthStore().login({ email: user.email, password: 'x' })
    expect(analytics.trackAction).toHaveBeenCalledWith('Login Success', { method: 'password' })
  })

  it('does not track Logout when an expired token logs the user out', async () => {
    localStorage.setItem('token', 'expired')
    api.getProfile.mockRejectedValue(new Error('401'))
    await useAuthStore().init()
    expect(analytics.trackAction).not.toHaveBeenCalledWith('Logout')
    expect(analytics.reset).toHaveBeenCalled()
    expect(localStorage.getItem('token')).toBeNull()
  })

  it('tracks Logout only when the user chose to log out', () => {
    const store = useAuthStore()
    store.logout()
    expect(analytics.trackAction).not.toHaveBeenCalled()
    store.logout({ userInitiated: true })
    expect(analytics.trackAction).toHaveBeenCalledWith('Logout')
  })
})
