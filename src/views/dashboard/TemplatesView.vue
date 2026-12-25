<template>
  <!-- Logged-in: dashboard shell -->
  <div
    v-if="isLoggedIn"
    class="flex h-screen bg-surface overflow-hidden pb-20 md:pb-0 font-sans text-ink"
  >
    <Sidebar :isOpen="isSidebarOpen" @close="closeSidebar" />

    <div
      :class="[
        'flex-1 flex flex-col transition-all duration-300 min-w-0',
        isSidebarOpen ? 'md:ml-64' : 'md:ml-0',
      ]"
    >
      <Topbar title="Katalog Template" showButton @toggleSidebar="toggleSidebar" />

      <main class="p-4 md:p-8 space-y-6 overflow-y-auto custom-scrollbar">
        <div>
          <h2 class="font-display text-xl md:text-2xl font-semibold text-ink tracking-tight">
            Pilih Desain Impian
          </h2>
          <p class="text-xs text-ink-muted mt-1">
            Temukan tema undangan yang paling pas untuk momen spesialmu.
          </p>
        </div>
        <TemplateCatalog
          v-model:category="selectedCategory"
          v-model:style="selectedStyle"
          v-model:searchQuery="searchQuery"
          v-model:sort="selectedSort"
          :items="filteredTemplates"
          :categories="categories"
          :styles="styleFilters"
          :loading="loading"
          :resolve-image-url="resolveImageUrl"
          @select="goToCreate"
        />
      </main>
    </div>

    <BottomNav />
  </div>

  <!-- Guest: public light architectural layout (no workspace sidebar) -->
  <div v-else class="min-h-screen bg-white font-sans text-ink antialiased">
    <Navbar />

    <header
      ref="guestHeaderRef"
      class="pt-32 pb-10 md:pt-36 md:pb-12 border-b border-border-subtle bg-surface"
    >
      <div class="max-w-7xl mx-auto px-5 sm:px-6">
        <p data-tpl-head class="text-xs font-semibold uppercase tracking-widest text-cobalt mb-3">
          Katalog Desain
        </p>
        <h1
          data-tpl-head
          class="font-display text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-ink leading-[1.1]"
        >
          Pilih desain undangan impianmu
        </h1>
        <p data-tpl-head class="mt-4 max-w-2xl text-sm sm:text-base text-ink-muted leading-relaxed">
          Jelajahi tema undangan digital pernikahan, dari adat Nusantara hingga modern minimalis.
          Pilih satu, lalu isi detailnya dalam hitungan menit.
        </p>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-5 sm:px-6 py-10 md:py-14">
      <TemplateCatalog
        v-model:category="selectedCategory"
        v-model:style="selectedStyle"
        v-model:searchQuery="searchQuery"
        v-model:sort="selectedSort"
        :items="filteredTemplates"
        :categories="categories"
        :styles="styleFilters"
        :loading="loading"
        :resolve-image-url="resolveImageUrl"
        @select="goToCreate"
      />
    </main>

    <Footer />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue"
import { useRouter } from "vue-router"
import Sidebar from "@/components/dashboard/SidebarDashboard.vue"
import Topbar from "@/components/dashboard/TopbarDashboard.vue"
import BottomNav from "@/components/dashboard/BottomNav.vue"
import { getTemplateDesigns } from '@/api/templateDesign'
import { getCategories } from '@/api/category'
import { resolveTemplateThumbnail } from '@/utils/templateRegistry'
import { buildStyleFilters, filterTemplates } from '@/utils/templateFilters'
import { analytics } from '@/api/analytics'
import { useDashboardSidebar } from "@/composables/useDashboardSidebar"
import { useAuthStore } from '@/stores/auth'
import Navbar from '@/components/layout/NavbarSection.vue'
import Footer from '@/components/layout/FooterSection.vue'
import TemplateCatalog from '@/components/templates/TemplateCatalog.vue'
import { createLandingMotion } from '@/utils/landingMotion'

const router = useRouter()
const authStore = useAuthStore()
const isLoggedIn = computed(() => !!(authStore.token || authStore.user))
const { isSidebarOpen, toggleSidebar, closeSidebar } = useDashboardSidebar()
const guestHeaderRef = ref(null)
let cleanupHeaderMotion = null
const templates = ref([])
const categories = ref([{ id: 'all', name: 'Semua' }])
const selectedCategory = ref('all')
const selectedStyle = ref('all')
const searchQuery = ref('')
const selectedSort = ref('newest')
const loading = ref(true)

const styleFilters = computed(() =>
  buildStyleFilters(templates.value, undefined, {
    activePackage: selectedCategory.value,
    searchQuery: searchQuery.value,
  })
)

onMounted(async () => {
  if (guestHeaderRef.value) {
    cleanupHeaderMotion = createLandingMotion(guestHeaderRef.value, ({ gsap: g, root }) => {
      const q = g.utils.selector(root)
      g.from(q('[data-tpl-head]'), {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      })
    })
  }

  try {
    const [tplData, catData] = await Promise.all([
      getTemplateDesigns(),
      getCategories()
    ])
    if (tplData) templates.value = Array.isArray(tplData) ? tplData : (tplData.data || [])
    if (catData) {
      const rawCatData = Array.isArray(catData) ? catData : (Array.isArray(catData.data) ? catData.data : [])
      const formattedCats = rawCatData.map(c => ({ id: c.label || c.name, name: c.label || c.name }))
      categories.value = [{ id: 'all', name: 'Semua' }, ...formattedCats]
    }
  } catch (e) {
    console.error('Error fetching templates:', e)
  } finally {
    loading.value = false
  }
})

const filteredTemplates = computed(() =>
  filterTemplates(
    templates.value,
    selectedStyle.value,
    selectedCategory.value,
    searchQuery.value,
    selectedSort.value,
  )
)

function resolveImageUrl(item) {
  let url = item?.thumbnailUrl || item?.previewUrl
  if (item) {
    const resolved = resolveTemplateThumbnail(item)
    if (resolved) url = resolved
  }
  if (!url) return 'https://via.placeholder.com/400x500?text=No+Preview'
  if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('/assets/')) return url
  const rawApi = import.meta.env.VITE_API_URL || ''
  const baseUrl = rawApi.replace(/\/api\/?$/, '')
  return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`
}

function goToCreate(item) {
  analytics.trackAction('Template - Selected', {
    template_id: item.id,
    package: 'premium',
    source: 'templates_catalog',
  })
  localStorage.setItem('selectedTemplate', JSON.stringify(item))
  // Keep direct template selection consistent with the normal checkout path.
  localStorage.setItem('selectedPackage', 'premium')
  localStorage.removeItem('selectedSections')
  localStorage.removeItem('finalPayload')
  router.push('/create')
}

onBeforeUnmount(() => {
  cleanupHeaderMotion?.()
  cleanupHeaderMotion = null
})
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #f1f5f9;
  border-radius: 10px;
}
.no-scrollbar::-webkit-scrollbar { display: none; }
.no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
</style>
