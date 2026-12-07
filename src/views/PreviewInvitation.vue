<template>
  <div class="min-h-screen bg-surface flex flex-col h-screen overflow-hidden font-sans text-ink">
    
    <!-- Desktop Header -->
    <header class="hidden md:flex items-center justify-between px-8 py-4 bg-white/80 backdrop-blur-md border-b border-border-subtle z-50">
      <router-link to="/" class="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity">
         <div class="w-8 h-8 bg-cobalt text-white rounded-lg flex items-center justify-center font-display font-bold">S</div>
         <span class="font-display font-bold text-lg text-cobalt tracking-tight">SatuUndangan</span>
      </router-link>

      <div class="flex items-center gap-2">
         <div class="flex bg-surface p-1 rounded-lg">
            <button @click="viewMode = 'Mobile'" 
               :class="['px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2', viewMode === 'Mobile' ? 'bg-white text-cobalt shadow-sm' : 'text-ink-muted hover:text-ink-muted']">
               <i class="fa-solid fa-mobile-screen"></i> Mobile
            </button>
            <button @click="viewMode = 'Desktop'" 
               :class="['px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2', viewMode === 'Desktop' ? 'bg-white text-cobalt shadow-sm' : 'text-ink-muted hover:text-ink-muted']">
               <i class="fa-solid fa-desktop"></i> Desktop
            </button>
         </div>

         <button @click="toggleFullscreen" 
            class="ml-2 w-10 h-10 flex items-center justify-center rounded-lg bg-surface text-ink-muted hover:bg-border-subtle hover:text-cobalt transition-colors cursor-pointer"
            :title="isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'"
            :aria-label="isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'">
            <i :class="isFullscreen ? 'fa-solid fa-compress' : 'fa-solid fa-expand'"></i>
         </button>
      </div>

      <div class="w-24"></div> <!-- Spacer for balance -->
    </header>

    <!-- Main Preview Area -->
    <main ref="previewContainer" class="flex-1 relative w-full h-full overflow-hidden flex justify-center items-center bg-surface">
       <!-- Background Pattern (Optional) -->
       <div class="absolute inset-0 opacity-5 pointer-events-none" 
            style="background-image: radial-gradient(#2563EB 1px, transparent 1px); background-size: 20px 20px;">
       </div>

       <!-- Empty State when no preview draft / slug is available -->
       <div v-if="isLoaded && !iframeUrl" class="relative z-10 max-w-md w-full mx-4 bg-white rounded-3xl p-8 border border-border-subtle shadow-xl text-center space-y-4">
          <div class="w-14 h-14 rounded-2xl bg-cobalt/10 text-cobalt flex items-center justify-center mx-auto text-2xl">
             <i class="pi pi-eye-slash" aria-hidden="true"></i>
          </div>
          <h1 class="font-display text-xl font-bold text-ink">Belum Ada Pratinjau Undangan</h1>
          <p class="text-xs sm:text-sm text-ink-muted leading-relaxed">
             Pilih desain dan isi data undangan terlebih dahulu untuk melihat pratinjau penuh undanganmu.
          </p>
          <div class="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
             <router-link to="/create" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-cobalt text-white text-xs font-bold hover:bg-cobalt-dark transition-colors">
                <i class="pi pi-plus text-xs" aria-hidden="true"></i>
                <span>Buat Undangan Sekarang</span>
             </router-link>
             <router-link to="/templates" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-border-subtle text-ink text-xs font-bold hover:bg-surface transition-colors">
                <span>Lihat Katalog Desain</span>
             </router-link>
          </div>
       </div>

       <!-- The Frame -->
       <div v-else-if="iframeUrl" :class="[
          'transition-all duration-500 ease-in-out shadow-2xl relative bg-white overflow-hidden', 
          viewMode === 'Mobile' 
            ? 'w-full md:w-[375px] h-full md:h-[80vh] md:rounded-[2.5rem] md:border-[8px] md:border-ink' 
            : 'w-full h-full'
       ]">
           <!-- Notch (Mobile Mode Only) -->
           <div v-if="viewMode === 'Mobile'" class="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-ink rounded-b-xl z-20 pointer-events-none"></div>
           
           <!-- Content -->
           <div class="w-full h-full overflow-hidden">
              <iframe :src="iframeUrl" class="w-full h-full border-none bg-white" allow="autoplay" sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-popups-to-escape-sandbox"></iframe>
           </div>
       </div>
    </main>

    <!-- Bottom Action Bar -->
    <div v-if="iframeUrl || invitationId" class="fixed bottom-0 left-0 right-0 p-4 md:bottom-8 md:p-0 z-[60] flex justify-center pointer-events-none">
        
        <!-- Toggle Button (Show) -->
        <button v-if="!isActionBarVisible" @click="isActionBarVisible = true"
           class="pointer-events-auto w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center text-cobalt hover:scale-110 transition-transform absolute bottom-4 right-4 md:static">
           <i class="fa-solid fa-eye"></i>
        </button>

        <!-- Main Bar -->
        <div v-else class="relative flex items-center gap-2 sm:gap-4 bg-white/90 backdrop-blur-xl p-2 pl-4 sm:pl-6 pr-2 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-white/50 ring-1 ring-black/5 animate-slide-up pointer-events-auto">
            
            <!-- Hide Button -->
            <button @click="isActionBarVisible = false" class="absolute -top-3 -right-3 bg-white w-6 h-6 rounded-full shadow-md flex items-center justify-center text-ink-muted hover:text-red-500 text-xs border border-border-subtle transition-colors z-10" title="Sembunyikan">
               <i class="fa-solid fa-times"></i>
            </button>

            <div class="text-xs sm:text-sm font-semibold text-ink-muted mr-2 hidden sm:block">
               Sudah sesuai?
            </div>
            
            <button @click="goBack" class="px-4 py-2.5 sm:px-5 rounded-full text-xs sm:text-sm font-bold text-ink-muted hover:bg-surface transition-colors flex items-center gap-2">
               <i class="fa-solid fa-pen"></i> <span class="hidden sm:inline">Edit Data</span><span class="sm:hidden">Edit</span>
            </button>
            
            <button @click="handlePublish" :disabled="isPublishing" 
               class="px-5 py-2.5 sm:px-6 rounded-full text-xs sm:text-sm font-bold text-white bg-cobalt hover:bg-cobalt/90 shadow-lg shadow-cobalt/20 transition-all hover:-translate-y-0.5 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed">
               <span v-if="isPublishing" class="animate-spin"><i class="fa-solid fa-circle-notch"></i></span>
               <span v-else>{{ isPublished ? 'Selesai' : 'Lanjut Pembayaran' }}</span>
               <i v-if="!isPublishing" :class="isPublished ? 'fa-solid fa-check' : 'fa-solid fa-arrow-right'"></i>
            </button>
        </div>
    </div>

    <AuthModal v-if="showLogin" :show="showLogin" :authMode="authMode" @close="showLogin = false"
      @update:authMode="authMode = $event" />

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter, useRoute } from 'vue-router'
import { useToast } from 'vue-toastification'
import AuthModal from '@/components/modal/AuthModal.vue'

const auth = useAuthStore()
const userName = computed(() => auth.user?.name || null)
const router = useRouter()
const route = useRoute()
const toast = useToast()

const viewMode = ref('Mobile')
const isPublishing = ref(false)
const showLogin = ref(false)
const authMode = ref('login')
const isFullscreen = ref(false)
const previewContainer = ref(null)
const iframeUrl = ref('')
const isLoaded = ref(false)
const invitationId = ref(null)
const isPublished = ref(false)
const isActionBarVisible = ref(true)

function goBack() {
   const id = invitationId.value || route.query.id
   analytics.trackAction('Preview - Edit Clicked', { invitation_id: Number(id) || undefined })
   router.push(id ? `/invitation/${id}/edit` : '/create')
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    if (previewContainer.value.requestFullscreen) {
      previewContainer.value.requestFullscreen();
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
}

import { getMyInvitationBySlug } from '@/api/invitation'
import { analytics } from '@/api/analytics'

const handlePublish = async () => {
  if (!userName.value) {
    analytics.trackAction('Preview - Login Prompted')
    showLogin.value = true
    return
  }

  if (isPublishing.value) return

  try {
    isPublishing.value = true
    // In preview mode, the invitation is already saved as draft in backend
    // So 'publish' just means proceeding to checkout for that specific invitation
    const slug = route.query.slug
    
    if (!slug) {
       toast.error('Data undangan tidak ditemukan.')
       return
    }

    analytics.trackAction('Preview - Proceed to Checkout', {
      invitation_id: Number(invitationId.value || route.query.id) || undefined,
    })
    router.push(isPublished.value ? '/invitations' : `/checkout?slug=${slug}`)
  } catch (error) {
    toast.error('Gagal memproses undangan: ' + (error.response?.data?.message || error.message || 'Coba beberapa saat lagi.'))
  } finally {
    isPublishing.value = false
  }
}

onMounted(async () => {
  invitationId.value = route.query.id ? String(route.query.id) : null
  const slugParam = route.query.slug
  
  if (slugParam) {
     try {
        // Just verify it exists or get details if needed
        const res = await getMyInvitationBySlug(slugParam)
        const data = res.data || res
        invitationId.value = data.id || null
        isPublished.value = Boolean(data.isPublished ?? data.is_published)
        iframeUrl.value = `/${data.slug}?preview=true&frame=true`
     } catch {
        // Fallback to localStorage if backend fetch fails
        const stored = localStorage.getItem('finalPayload')
        if (stored) {
           const data = JSON.parse(stored)
           const slug = data.slug || 'preview'
           iframeUrl.value = `/${slug}?preview=true&frame=true`
        }
     }
  } else {
     // Fallback for direct navigation without slug
     const stored = localStorage.getItem('finalPayload')
     if (stored) {
        const data = JSON.parse(stored)
        const slug = data.slug || 'preview'
        iframeUrl.value = `/${slug}?preview=true&frame=true`
     }
  }
  isLoaded.value = true
  
  document.addEventListener('fullscreenchange', () => {
    isFullscreen.value = !!document.fullscreenElement;
  });
})
</script>

<style scoped>

.no-scrollbar::-webkit-scrollbar {
  display: none;
}

.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.animate-slide-up {
  animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
