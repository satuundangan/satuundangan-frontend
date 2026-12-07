<template>
  <div class="flex flex-col items-center justify-center min-h-screen bg-[#F7F8FA] px-5 text-center">
    <div class="w-10 h-10 rounded-full border-2 border-[#EAECEF] border-t-[#2563EB] animate-spin mb-4"></div>
    <p class="font-display text-base sm:text-lg font-medium text-[#111315]">
      Sedang memproses masuk dengan Google...
    </p>
    <p class="text-xs text-[#6B7280] mt-1">Mohon tunggu sebentar, kamu akan diarahkan otomatis.</p>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()

onMounted(async () => {
  const token = route.query.token
  if (token) {
    try {
      // Backend appends new=1 when this Google account was just created.
      await authStore.handleLoginWithToken(token, { isNewUser: route.query.new === '1' })

      const redirectPath = localStorage.getItem('redirect_after_login')
      if (redirectPath && redirectPath.startsWith('/') && !redirectPath.startsWith('//')) {
        localStorage.removeItem('redirect_after_login')
        router.push(redirectPath)
      } else {
        router.push('/dashboard')
      }
    } catch (e) {
      toast.error('Login dengan Google gagal diproses. Silakan coba masuk kembali.')
      router.push({ name: 'home', query: { login: 'true' } })
    }
  } else {
    toast.error('Login Google dibatalkan atau gagal. Silakan coba lagi.')
    router.push({ name: 'home', query: { login: 'true' } })
  }
})
</script>
