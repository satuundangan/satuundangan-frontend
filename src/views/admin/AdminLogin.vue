<template>
  <div class="min-h-screen bg-surface flex items-center justify-center px-4 font-sans text-ink">
    <div class="w-full max-w-md rounded-3xl bg-white border border-border-subtle px-8 py-10 shadow-xl shadow-slate-900/5">
      <div class="mb-8 text-center space-y-3">
        <div class="flex justify-center">
          <BrandLogo variant="light" size="md" />
        </div>
        <div>
          <h1 class="font-display text-2xl font-bold text-ink">Admin Login</h1>
          <p class="mt-1.5 text-sm text-ink-muted">
            {{ step === 'credentials' ? 'Masuk menggunakan akun administrator.' : 'Masukkan kode dari aplikasi authenticator.' }}
          </p>
        </div>
      </div>

      <!-- Step 1: Email + Password -->
      <form v-if="step === 'credentials'" @submit.prevent="handleCredentials" class="space-y-6">
        <div>
          <label for="email" class="text-sm font-medium text-ink">Email</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            required
            autocomplete="email"
            class="mt-2 w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm outline-none focus:border-cobalt focus:bg-white focus:ring-2 focus:ring-cobalt/15"
          />
        </div>

        <div>
          <label for="password" class="text-sm font-medium text-ink">Password</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            required
            autocomplete="current-password"
            class="mt-2 w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm outline-none focus:border-cobalt focus:bg-white focus:ring-2 focus:ring-cobalt/15"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full rounded-full bg-cobalt py-2.5 text-sm font-semibold text-white shadow-sm shadow-cobalt/20 transition hover:bg-cobalt-dark disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {{ loading ? 'Memproses…' : 'Lanjut' }}
        </button>
      </form>

      <!-- Step 2: TOTP Code -->
      <form v-else-if="step === 'totp'" @submit.prevent="handleTotp" class="space-y-6">
        <div>
          <label for="totp" class="text-sm font-medium text-ink">Kode OTP (6 digit)</label>
          <input
            id="totp"
            v-model="form.totpCode"
            type="text"
            inputmode="numeric"
            pattern="[0-9]{6}"
            maxlength="6"
            required
            autocomplete="one-time-code"
            placeholder="000000"
            class="mt-2 w-full rounded-xl border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-center tracking-widest outline-none focus:border-cobalt focus:bg-white focus:ring-2 focus:ring-cobalt/15"
          />
          <p class="mt-2 text-xs text-ink-muted">Buka Google Authenticator / Authy dan masukkan kode 6 digit.</p>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full rounded-full bg-cobalt py-2.5 text-sm font-semibold text-white shadow-sm shadow-cobalt/20 transition hover:bg-cobalt-dark disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {{ loading ? 'Memverifikasi…' : 'Masuk' }}
        </button>

        <button
          type="button"
          @click="step = 'credentials'"
          class="w-full text-center text-sm text-ink-muted hover:text-ink cursor-pointer"
        >
          Kembali
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToast } from 'vue-toastification'
import { apiFetch } from '@/api/client'
import BrandLogo from '@/components/landing/BrandLogo.vue'

const form = reactive({ email: '', password: '', totpCode: '' })
const step = ref('credentials')
const loading = ref(false)
const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const toast = useToast()

async function handleCredentials() {
  if (loading.value) return
  loading.value = true
  try {
    const res = await apiFetch('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email: form.email, password: form.password }),
    })

    await finishLogin(res)
  } catch (error) {
    toast.error(error.message || 'Login gagal, periksa kembali data Anda')
  } finally {
    loading.value = false
  }
}

async function handleTotp() {
  if (loading.value) return
  loading.value = true
  try {
    const res = await apiFetch('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email: form.email, password: form.password, totpCode: form.totpCode }),
    })
    await finishLogin(res)
  } catch (error) {
    toast.error(error.message || 'Kode OTP tidak valid')
    form.totpCode = ''
  } finally {
    loading.value = false
  }
}

async function finishLogin(res) {
  auth.token = res.access_token
  localStorage.setItem('token', res.access_token)
  await auth.fetchProfile()

  if (!auth.user?.isAdmin) {
    toast.error('Akun ini tidak memiliki akses admin')
    auth.logout()
    return
  }

  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/admin'
  await router.push(redirect)
  toast.success('Selamat datang kembali')
}
</script>
