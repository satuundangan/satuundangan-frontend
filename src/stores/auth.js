// src/store/auth.js
import { defineStore } from 'pinia'
import { login, register, getProfile, recordConsent } from '@/api/auth'
import { fetchAdminSecurity } from '@/api/adminSecurity'
import axios from 'axios'
import { analytics } from '@/api/analytics'

function trackSignIn(user, method) {
  if (!user) return
  analytics.identify(user.id, {
    $email: user.email,
    $name: user.name,
    role: user.isAdmin ? 'admin' : 'user',
  })
  analytics.trackAction('Login Success', { method })
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: null,
    redirectPath: null,
    // Server-driven admin permissions; null until loaded
    adminAccess: null,
  }),
  getters: {
    isApproved: (state) => state.user?.isApproved || false,
    adminRole: (state) => state.adminAccess?.adminRole || null,
  },
  actions: {
    setRedirectPath(path) {
      this.redirectPath = path
    },
    clearRedirectPath() {
      this.redirectPath = null
    },
    async login(payload) {
      const res = await login(payload)
      this.token = res.access_token
      localStorage.setItem('token', res.access_token)
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.access_token}`
      await this.fetchProfile()
      trackSignIn(this.user, 'password')
    },
    async register(payload) {
      const res = await register(payload)
      this.token = res.access_token
      localStorage.setItem('token', res.access_token)
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.access_token}`
      await this.fetchProfile()

      if (this.user) {
        analytics.alias(this.user.id)
        analytics.identify(this.user.id, {
          $email: this.user.email,
          $name: this.user.name,
          role: 'user',
        })
        analytics.setOnce({
          'Signup Date': new Date().toISOString(),
        })
        analytics.trackAction('Registration Success', { method: 'password' })
      }

      return res
    },
    async loadAdminAccess(force = false) {
      if (!this.user?.isAdmin) return null
      if (this.adminAccess && !force) return this.adminAccess
      try {
        const access = await fetchAdminSecurity()
        // An unexpected response shape is treated like an unreachable endpoint, never as "no permissions".
        if (!access?.adminRole) return null
        this.adminAccess = access
      } catch {
        // Not cached: retried on the next navigation. Menus stay unfiltered meanwhile; the server enforces roles.
        return null
      }
      return this.adminAccess
    },
    async fetchProfile() {
      if (!this.token) return
      try {
        const res = await getProfile(this.token)
        // console.log('Fetched profile:', res)
        // Handle response wrapping (e.g. { data: { ... } })
        this.user = res
      } catch (error) {
        console.error('Gagal mengambil profil:', error)
        this.logout()
        throw error
      }
    },
    // Only a logout the user chose is tracked; automatic ones (expired token, failed profile
    // load, non-admin on the admin login) would otherwise inflate the Logout event.
    logout({ userInitiated = false } = {}) {
      if (userInitiated) analytics.trackAction('Logout')
      analytics.reset()
      this.token = null
      this.user = null
      this.adminAccess = null
      localStorage.removeItem('token')
      delete axios.defaults.headers.common['Authorization']
    },
    async init() {
      const token = localStorage.getItem('token')
      if (token) {
        this.token = token
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        try {
          await this.fetchProfile()
        } catch (error) {
          console.error('Token tidak valid, logout otomatis', error)
          this.logout()
        }
      }
    },
    async handleLoginWithToken(token) {
      if (!token) return
      this.token = token
      localStorage.setItem('token', token)
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      await this.fetchProfile()
      // Google OAuth lands here via /auth/callback. A new Google account can't be told apart
      // from a returning one (the profile has no createdAt), so both count as a login.
      trackSignIn(this.user, 'google')
    },
    async recordConsent(payload) {
      const res = await recordConsent(payload)
      // Refresh profile to update consent status if needed
      await this.fetchProfile()
      return res
    },
  },
})
