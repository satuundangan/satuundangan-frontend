<template>
  <div class="min-h-screen bg-[#F7F8FA] font-sans text-ink antialiased selection:bg-[#2563EB]/20 selection:text-[#2563EB]">
    <!-- Reading Progress Bar (Fixed Top) -->
    <div class="fixed top-0 left-0 right-0 z-50 h-[3px] bg-transparent pointer-events-none">
      <div
        class="h-full bg-gradient-to-r from-[#2563EB] via-[#2563EB] to-[#1D4ED8] transition-[width] duration-100 ease-out shadow-xs"
        :style="{ width: `${scrollProgress}%` }"
      ></div>
    </div>

    <Navbar />

    <!-- Loading State -->
    <div v-if="loading" class="flex flex-col justify-center items-center min-h-[70vh] pt-24">
      <div class="w-12 h-12 rounded-full border-3 border-border-subtle border-t-[#2563EB] animate-spin mb-4"></div>
      <p class="text-ink-muted text-sm font-medium tracking-wide">Menyiapkan artikel...</p>
    </div>

    <!-- Error / Not Found State -->
    <div
      v-else-if="error || !article"
      class="min-h-[70vh] pt-36 pb-20 flex flex-col items-center justify-center text-center px-6"
    >
      <div class="w-16 h-16 rounded-2xl bg-surface flex items-center justify-center text-ink-muted mb-4">
        <i class="pi pi-file-excel text-3xl"></i>
      </div>
      <h1 class="font-display text-3xl font-bold text-ink mb-2">Artikel Tidak Ditemukan</h1>
      <p class="text-ink-muted text-sm max-w-md mb-6">
        Maaf, artikel yang Anda cari tidak tersedia atau mungkin tautannya sudah berubah.
      </p>
      <router-link
        to="/blog"
        class="px-6 py-2.5 bg-[#2563EB] text-white rounded-full font-medium text-sm hover:bg-cobalt-dark transition-colors shadow-sm"
      >
        Kembali ke Indeks Blog
      </router-link>
    </div>

    <!-- Article Content View -->
    <article v-else class="pt-28 md:pt-32 pb-20">
      <!-- Breadcrumbs & Category Bar -->
      <div class="max-w-4xl mx-auto px-6 mb-6">
        <nav aria-label="Breadcrumb" class="flex items-center flex-wrap gap-2 text-xs text-ink-muted">
          <router-link to="/" class="hover:text-cobalt-dark transition-colors">Beranda</router-link>
          <span class="text-ink-dim">/</span>
          <router-link to="/blog" class="hover:text-cobalt-dark transition-colors">Blog</router-link>
          <span class="text-ink-dim">/</span>
          <span class="text-ink font-medium truncate max-w-[220px] sm:max-w-xs md:max-w-md">
            {{ article.title }}
          </span>
        </nav>
      </div>

      <!-- Article Header -->
      <header class="max-w-4xl mx-auto px-6 mb-10 text-center">
        <!-- Category & Date Badge -->
        <div class="inline-flex items-center gap-2 mb-5">
          <span class="px-3 py-1 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-xs font-semibold tracking-wide">
            {{ getCategory(article) }}
          </span>
          <span class="text-ink-dim">•</span>
          <span class="text-xs text-ink-muted flex items-center gap-1">
            <i class="pi pi-calendar text-[11px]"></i>
            {{ formatDate(article.publishedAt || article.createdAt) }}
          </span>
        </div>

        <!-- Big Serif Headline -->
        <h1 class="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-ink leading-[1.2] tracking-tight mb-6">
          {{ article.title }}
        </h1>

        <!-- Excerpt / Subheading if present -->
        <p v-if="article.excerpt" class="text-base sm:text-lg text-ink-muted leading-relaxed max-w-2xl mx-auto mb-8 font-light">
          {{ article.excerpt }}
        </p>

        <!-- Author Bar & Reading Time -->
        <div class="flex items-center justify-center gap-4 py-4 border-y border-border-subtle max-w-lg mx-auto">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-[#2563EB]/15 border border-[#2563EB]/30 flex items-center justify-center font-bold text-[#2563EB] text-sm">
              SU
            </div>
            <div class="text-left">
              <p class="text-xs sm:text-sm font-semibold text-ink">Tim Editorial SatuUndangan</p>
              <p class="text-[11px] text-ink-muted">Kurasi Jurnal Pernikahan</p>
            </div>
          </div>
          <div class="h-8 w-px bg-border-subtle"></div>
          <div class="flex items-center gap-1.5 text-xs sm:text-sm text-[#2563EB] font-medium">
            <i class="pi pi-clock text-xs"></i>
            <span>{{ getReadingTime(article) }}</span>
          </div>
        </div>
      </header>

      <!-- High-Res Cover Image -->
      <div class="max-w-5xl mx-auto px-6 mb-12">
        <div class="aspect-[16/9] w-full rounded-3xl overflow-hidden bg-surface shadow-xl border border-border-subtle">
          <img
            :src="getArticleCover(article)"
            :alt="article.title"
            class="w-full h-full object-cover"
            @error="(e) => (e.target.src = defaultCover)"
          />
        </div>
      </div>

      <!-- Main Layout: Content + Sticky Sidebar -->
      <div class="max-w-7xl mx-auto px-6">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <!-- Article Main Body (8 Cols on Desktop) -->
          <div class="lg:col-span-8 min-w-0">
            <!-- Mobile Collapsible Table of Contents -->
            <div
              v-if="tocItems.length > 0"
              class="lg:hidden mb-8 bg-white border border-border-subtle rounded-2xl p-5 shadow-xs"
            >
              <button
                @click="isMobileTocOpen = !isMobileTocOpen"
                class="w-full flex items-center justify-between text-left font-display font-bold text-ink text-base cursor-pointer"
                type="button"
              >
                <span class="flex items-center gap-2">
                  <i class="pi pi-list text-[#2563EB]"></i>
                  Daftar Isi Artikel
                  <span class="text-xs font-normal text-ink-muted">({{ tocItems.length }} bagian)</span>
                </span>
                <i
                  :class="[
                    'pi transition-transform duration-200 text-ink-muted text-xs',
                    isMobileTocOpen ? 'pi-chevron-up' : 'pi-chevron-down'
                  ]"
                ></i>
              </button>

              <div v-show="isMobileTocOpen" class="mt-4 pt-4 border-t border-border-subtle space-y-2">
                <a
                  v-for="item in tocItems"
                  :key="item.id"
                  :href="`#${item.id}`"
                  @click.prevent="scrollToHeading(item.id)"
                  :class="[
                    'block text-sm transition-colors py-1 cursor-pointer',
                    item.level === 3 ? 'pl-4 text-xs' : 'font-medium',
                    activeHeadingId === item.id ? 'text-[#2563EB] font-semibold' : 'text-ink-muted hover:text-ink'
                  ]"
                >
                  {{ item.text }}
                </a>
              </div>
            </div>

            <!-- Social Share Bar (Top of body) -->
            <div class="flex items-center flex-wrap gap-2.5 pb-6 mb-8 border-b border-border-subtle">
              <span class="text-xs font-semibold text-ink-muted uppercase tracking-wider mr-1">Bagikan:</span>
              
              <!-- WhatsApp (Primary CTA) -->
              <button
                @click="share('whatsapp')"
                class="px-4 py-2 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-xs cursor-pointer"
                title="Bagikan via WhatsApp"
              >
                <i class="pi pi-whatsapp text-sm"></i>
                <span>WhatsApp</span>
              </button>

              <!-- Copy Link -->
              <button
                @click="share('copy')"
                class="px-3.5 py-2 rounded-full bg-white hover:bg-surface text-ink-muted border border-border-subtle text-xs font-medium flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
                title="Salin Tautan Artikel"
              >
                <i class="pi pi-link text-xs"></i>
                <span>Salin Tautan</span>
              </button>

              <!-- Twitter / X -->
              <button
                @click="share('twitter')"
                class="w-9 h-9 rounded-full bg-white hover:bg-ink hover:text-white text-ink-muted border border-border-subtle flex items-center justify-center transition-all shadow-2xs cursor-pointer"
                title="Bagikan ke X / Twitter"
              >
                <i class="pi pi-twitter text-xs"></i>
              </button>

              <!-- Facebook -->
              <button
                @click="share('facebook')"
                class="w-9 h-9 rounded-full bg-white hover:bg-[#1877F2] hover:text-white text-ink-muted border border-border-subtle flex items-center justify-center transition-all shadow-2xs cursor-pointer"
                title="Bagikan ke Facebook"
              >
                <i class="pi pi-facebook text-xs"></i>
              </button>
            </div>

            <!-- Prominent Top Wedding Planner CTA for KUA / Lamaran / Budget / Rundown Articles (SAT-159) -->
            <div
              v-if="blogRec.plannerCallout.showProminentTopBanner"
              class="mb-8 rounded-2xl border border-stone-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              data-testid="blog-planner-top-cta"
            >
              <div class="space-y-1">
                <p class="text-sm font-bold text-slate-900">{{ blogRec.plannerCallout.heading }}</p>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">{{ blogRec.plannerCallout.description }}</p>
              </div>
              <router-link
                :to="sidebarPlannerLink"
                @click="trackSidebarCta('planner_top')"
                class="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-colors shrink-0 cursor-pointer"
              >
                {{ blogRec.plannerCallout.buttonLabel }}
              </router-link>
            </div>

            <!-- Article HTML Content -->
            <div
              ref="articleContentRef"
              class="article-content prose prose-stone lg:prose-lg max-w-none"
              v-html="processedContent"
            ></div>

            <!-- Contextual Blog -> Theme / Demo / Wedding Planner CTA (SAT-121, SAT-159) -->
            <BlogContextualCta :article="article" />

            <!-- Social Share Actions Footer -->
            <div class="py-6 border-t border-b border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-4">
              <span class="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Suka artikel ini? Bagikan ke teman & pasangan:
              </span>
              <div class="flex items-center gap-2">
                <button
                  @click="share('whatsapp')"
                  class="px-4 py-2 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-xs cursor-pointer"
                >
                  <i class="pi pi-whatsapp text-sm"></i>
                  <span>WhatsApp</span>
                </button>
                <button
                  @click="share('copy')"
                  class="px-3.5 py-2 rounded-full bg-white hover:bg-surface text-ink-muted border border-border-subtle text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <i class="pi pi-link text-xs"></i>
                  <span>Salin Tautan</span>
                </button>
              </div>
            </div>

            <!-- Author Bio Card -->
            <div class="mt-10 p-6 sm:p-8 rounded-2xl bg-white border border-border-subtle shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <div class="w-16 h-16 rounded-2xl bg-[#2563EB]/15 border border-[#2563EB]/30 text-[#2563EB] flex items-center justify-center font-bold text-xl shrink-0">
                SU
              </div>
              <div class="text-center sm:text-left space-y-2">
                <div class="flex items-center justify-center sm:justify-start gap-2">
                  <h4 class="font-display text-lg font-bold text-ink">Tim Editorial SatuUndangan</h4>
                  <span class="px-2 py-0.5 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-[10px] font-semibold">Editorial</span>
                </div>
                <p class="text-ink-muted text-xs sm:text-sm leading-relaxed">
                  Ditulis oleh Tim Editorial SatuUndangan, kurasi panduan, konsep, dan tren pernikahan digital terkini di Indonesia. Kami berdedikasi membantu calon pengantin menciptakan momen sakral yang berkesan dan praktis.
                </p>
                <div class="pt-2">
                  <router-link to="/blog" class="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1">
                    Jelajahi artikel lainnya
                    <i class="pi pi-arrow-right text-[10px]"></i>
                  </router-link>
                </div>
              </div>
            </div>
          </div>

          <!-- Sticky Sidebar (4 Cols on Desktop) -->
          <aside class="hidden lg:block lg:col-span-4 sticky top-28 space-y-6">
            <!-- Table of Contents Widget -->
            <div v-if="tocItems.length > 0" class="bg-white rounded-3xl p-6 border border-border-subtle shadow-xs">
              <div class="flex items-center gap-2 pb-4 mb-4 border-b border-border-subtle">
                <i class="pi pi-list text-[#2563EB] text-sm"></i>
                <h3 class="font-display text-base font-bold text-ink">Daftar Isi</h3>
              </div>

              <nav class="space-y-1 max-h-[50vh] overflow-y-auto pr-1 text-xs">
                <a
                  v-for="item in tocItems"
                  :key="item.id"
                  :href="`#${item.id}`"
                  @click.prevent="scrollToHeading(item.id)"
                  :class="[
                    'block py-1.5 transition-all border-l-2 cursor-pointer leading-snug',
                    item.level === 3 ? 'pl-5 text-[11px]' : 'pl-3 font-medium',
                    activeHeadingId === item.id
                      ? 'border-[#2563EB] text-[#2563EB] font-bold bg-[#2563EB]/5 rounded-r-md'
                      : 'border-transparent text-ink-muted hover:text-ink hover:border-border-subtle'
                  ]"
                >
                  {{ item.text }}
                </a>
              </nav>
            </div>

            <!-- Quick Share Widget -->
            <div class="bg-white rounded-3xl p-6 border border-border-subtle shadow-xs">
              <h4 class="font-display text-sm font-bold text-ink mb-3">Bagikan Artikel</h4>
              <div class="flex flex-col gap-2">
                <button
                  @click="share('whatsapp')"
                  class="w-full py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                >
                  <i class="pi pi-whatsapp"></i>
                  <span>Bagikan ke WhatsApp</span>
                </button>
                <div class="grid grid-cols-3 gap-2 pt-1">
                  <button
                    @click="share('copy')"
                    class="py-2 px-2 rounded-xl bg-surface hover:bg-surface text-ink-muted border border-border-subtle text-xs font-medium flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    title="Salin Tautan"
                  >
                    <i class="pi pi-link text-xs"></i>
                    <span>Salin</span>
                  </button>
                  <button
                    @click="share('twitter')"
                    class="py-2 px-2 rounded-xl bg-surface hover:bg-surface text-ink-muted border border-border-subtle text-xs font-medium flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    title="Twitter / X"
                  >
                    <i class="pi pi-twitter text-xs"></i>
                    <span>X</span>
                  </button>
                  <button
                    @click="share('facebook')"
                    class="py-2 px-2 rounded-xl bg-surface hover:bg-surface text-ink-muted border border-border-subtle text-xs font-medium flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    title="Facebook"
                  >
                    <i class="pi pi-facebook text-xs"></i>
                    <span>FB</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Sidebar Contextual Promo Card (SAT-121, SAT-159) -->
            <div class="bg-[#111315] rounded-2xl p-6 text-white border border-slate-800 space-y-4">
              <div class="space-y-1.5">
                <p class="text-xs font-bold uppercase tracking-wider text-blue-300">
                  {{ blogRec.theme.label }}
                </p>
                <h4 class="font-display text-lg font-bold leading-snug">
                  Coba Desain Sesuai Artikel Ini
                </h4>
                <p class="text-slate-300 text-xs leading-relaxed">
                  {{ blogRec.theme.description }}
                </p>
              </div>
              <div class="space-y-2">
                <router-link
                  :to="sidebarThemeLink"
                  @click="trackSidebarCta('sidebar_theme')"
                  class="flex items-center justify-center w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors cursor-pointer"
                >
                  Lihat Tema Terkait
                </router-link>
                <router-link
                  :to="sidebarPlannerLink"
                  @click="trackSidebarCta('sidebar_planner')"
                  class="flex items-center justify-center w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-colors cursor-pointer"
                >
                  Buka Wedding Planner Gratis
                </router-link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <!-- Related Articles Section -->
      <section v-if="relatedArticles.length > 0" class="max-w-7xl mx-auto px-6 mt-20 pt-16 border-t border-border-subtle">
        <div class="mb-10 text-center">
          <span class="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">Rekomendasi Bacaan</span>
          <h2 class="font-display text-3xl font-bold text-ink mt-1">Artikel Terkait Lainnya</h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <article
            v-for="rel in relatedArticles"
            :key="rel.id || rel.slug"
            class="group bg-white rounded-2xl overflow-hidden border border-border-subtle shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
          >
            <router-link :to="`/blog/${rel.slug}`" class="flex flex-col h-full">
              <div class="aspect-[16/10] bg-surface overflow-hidden relative">
                <img
                  :src="getArticleCover(rel)"
                  :alt="rel.title"
                  class="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  loading="lazy"
                  @error="(e) => (e.target.src = defaultCover)"
                />
                <div class="absolute top-3 left-3">
                  <span class="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-ink text-[11px] font-semibold shadow-xs">
                    {{ getCategory(rel) }}
                  </span>
                </div>
              </div>

              <div class="p-6 flex flex-col flex-1">
                <div class="flex items-center gap-2 text-xs text-ink-muted mb-2">
                  <span>{{ formatDate(rel.publishedAt || rel.createdAt) }}</span>
                  <span>•</span>
                  <span class="text-[#2563EB] font-medium">{{ getReadingTime(rel) }}</span>
                </div>
                <h3 class="font-display text-lg font-bold text-ink group-hover:text-cobalt-dark transition-colors line-clamp-2 mb-2 leading-snug">
                  {{ rel.title }}
                </h3>
                <p class="text-ink-muted text-xs sm:text-sm line-clamp-2 leading-relaxed mb-4 flex-1">
                  {{ rel.excerpt || stripHtml(rel.content).substring(0, 120) + '...' }}
                </p>
                <div class="pt-3 border-t border-border-subtle flex items-center justify-between text-xs font-semibold text-[#2563EB] mt-auto">
                  <span>Baca Selengkapnya</span>
                  <i class="pi pi-arrow-right text-[10px] group-hover:translate-x-1 transition-transform"></i>
                </div>
              </div>
            </router-link>
          </article>
        </div>
      </section>
    </article>

    <Footer />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from 'vue-toastification'
import DOMPurify from 'dompurify'
import Navbar from '@/components/layout/NavbarSection.vue'
import Footer from '@/components/layout/FooterSection.vue'
import BlogContextualCta from '@/components/blog/BlogContextualCta.vue'
import { analytics } from '@/api/analytics'
import { fetchArticleBySlug, fetchArticles } from '@/api/article'
import { getArticleCover } from '@/utils/blogUtils'
import { buildArticleFaqSchema } from '@/utils/articleSeo'
import { buildBlogUtmQuery, resolveBlogRecommendations } from '@/utils/blogTopicRecommendations'

const route = useRoute()
const toast = useToast()

const article = ref(null)
const relatedArticles = ref([])
const loading = ref(true)
const error = ref(false)

const scrollProgress = ref(0)
const tocItems = ref([])
const activeHeadingId = ref('')
const isMobileTocOpen = ref(false)
const articleContentRef = ref(null)

const defaultCover = 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80'

const blogRec = computed(() => resolveBlogRecommendations(article.value || { slug: route.params.slug }))
const sidebarThemeLink = computed(() => ({
  path: `/tema/${blogRec.value.theme.slug}`,
  query: buildBlogUtmQuery(blogRec.value.articleSlug, `sidebar_theme_${blogRec.value.theme.slug}`, 'blog_sidebar'),
}))
const sidebarPlannerLink = computed(() => ({
  path: '/wedding-planner',
  query: buildBlogUtmQuery(blogRec.value.articleSlug, 'wedding_planner', 'blog_sidebar'),
}))
const trackSidebarCta = (ctaTarget) => {
  analytics.track('Blog CTA - Clicked', {
    source: 'blog_article',
    cta_target: ctaTarget,
    theme_slug: blogRec.value.theme.slug,
  })
}

// Smart Category derivation
const getCategory = (art) => {
  if (!art) return 'Panduan & Tips'
  if (art.category) return art.category
  const text = `${art.title || ''} ${art.excerpt || ''} ${art.focusKeyword || ''}`.toLowerCase()
  if (/adat|jawa|sunda|bali|batak|minang|tradisi|konsep|tema|modern|rustic|vintage/.test(text)) return 'Konsep & Adat'
  if (/susunan|rundown|akad|resepsi|acara|jadwal|tata urutan|mc/.test(text)) return 'Susunan Acara'
  if (/doa|ayat|mutiara|kutipan|quote|kata|ucapan|ar-rum|berkah|islami/.test(text)) return 'Kata Mutiara & Doa'
  if (/budget|biaya|katering|catering|hemat|anggaran|vendor|souvenir|harga/.test(text)) return 'Budget & Katering'
  return 'Panduan & Tips'
}

// Reading time calculation
const getReadingTime = (art) => {
  if (!art) return '3 min baca'
  const content = art.content || art.excerpt || art.title || ''
  const cleanText = content.replace(/<[^>]*>/g, ' ').trim()
  const wordCount = cleanText ? cleanText.split(/\s+/).filter(Boolean).length : 0
  const minutes = Math.max(1, Math.ceil(wordCount / 180))
  return `${minutes} min baca`
}

// Parses H2 and H3 headings and injects IDs so anchor links work
const processedContent = computed(() => {
  if (!article.value || !article.value.content) return ''
  const rawHtml = article.value.content
  const parser = new DOMParser()
  const doc = parser.parseFromString(rawHtml, 'text/html')
  const headings = doc.querySelectorAll('h2, h3')
  const items = []

  headings.forEach((heading, idx) => {
    const text = heading.textContent.trim()
    if (!text) return
    const cleanSlug = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
      .trim()
    const id = heading.id || `section-${idx + 1}-${cleanSlug.substring(0, 30)}`
    heading.id = id

    items.push({
      id,
      text,
      level: heading.tagName.toLowerCase() === 'h3' ? 3 : 2
    })
  })

  // Synchronize TOC items
  tocItems.value = items
  return DOMPurify.sanitize(doc.body.innerHTML, {
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['target', 'rel'],
  })
})

const scrollToHeading = (id) => {
  const el = document.getElementById(id)
  if (el) {
    const yOffset = -96 // header offset
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
    window.scrollTo({ top: y, behavior: 'smooth' })
    activeHeadingId.value = id
    isMobileTocOpen.value = false
  }
}

// Window scroll listener for reading progress bar and active TOC heading
const handleScroll = () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  if (docHeight > 0) {
    scrollProgress.value = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
  } else {
    scrollProgress.value = 0
  }

  if (tocItems.value.length === 0) return
  const scrollPosition = scrollTop + 130
  const headingElements = tocItems.value
    .map((item) => document.getElementById(item.id))
    .filter(Boolean)

  for (let i = headingElements.length - 1; i >= 0; i--) {
    if (headingElements[i].offsetTop <= scrollPosition) {
      activeHeadingId.value = headingElements[i].id
      return
    }
  }
  if (headingElements.length > 0 && !activeHeadingId.value) {
    activeHeadingId.value = headingElements[0].id
  }
}

const loadArticle = async () => {
  loading.value = true
  error.value = false
  try {
    const res = await fetchArticleBySlug(route.params.slug)
    article.value = res
    updateMeta()
    loadRelatedArticles()
  } catch (err) {
    console.error('Failed to load article:', err)
    error.value = true
  } finally {
    loading.value = false
  }
}

const loadRelatedArticles = async () => {
  try {
    const res = await fetchArticles({ limit: 6 })
    const all = res.items || res.data || []
    relatedArticles.value = all
      .filter((a) => a.slug !== route.params.slug)
      .slice(0, 3)
  } catch (err) {
    console.error('Failed to load related articles:', err)
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date)
}

const stripHtml = (html) => {
  if (!html) return ''
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return doc.body.textContent || ''
}

const share = async (platform) => {
  const url = window.location.href
  const title = article.value?.title || 'Artikel Satu Undangan'
  const shareText = `${title}\n\nBaca artikel selengkapnya di Satu Undangan:`

  if (platform === 'whatsapp') {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`, '_blank')
  } else if (platform === 'twitter') {
    window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank')
  } else if (platform === 'facebook') {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank')
  } else if (platform === 'copy') {
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Tautan artikel berhasil disalin ke clipboard!')
    } catch {
      toast.error('Gagal menyalin tautan.')
    }
  }
}

const updateMeta = () => {
  if (!article.value) return

  const siteUrl = import.meta.env.VITE_FRONTEND_URL || 'https://www.satuundangan.id'
  const currentUrl = `${siteUrl}/blog/${article.value.slug}`

  document.title = article.value.metaTitle || `${article.value.title} - Satu Undangan`

  const setMeta = (name, content, isProperty = false) => {
    if (!content) return
    const attr = isProperty ? 'property' : 'name'
    let el = document.querySelector(`meta[${attr}="${name}"]`)
    if (!el) {
      el = document.createElement('meta')
      el.setAttribute(attr, name)
      document.head.appendChild(el)
    }
    el.setAttribute('content', content)
  }

  const coverUrl = getArticleCover(article.value)

  setMeta('description', article.value.metaDescription || article.value.excerpt)
  setMeta('og:title', article.value.metaTitle || article.value.title, true)
  setMeta('og:description', article.value.metaDescription || article.value.excerpt, true)
  setMeta('og:image', coverUrl, true)
  setMeta('og:url', currentUrl, true)
  setMeta('og:type', 'article', true)
  setMeta('twitter:card', 'summary_large_image')
  setMeta('twitter:image', coverUrl)

  let canonical = document.querySelector('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.setAttribute('rel', 'canonical')
    document.head.appendChild(canonical)
  }
  canonical.setAttribute('href', article.value.canonicalUrl || currentUrl)

  // Inject or update Schema.org BlogPosting JSON-LD
  let schemaScript = document.getElementById('blog-post-schema')
  if (!schemaScript) {
    schemaScript = document.createElement('script')
    schemaScript.id = 'blog-post-schema'
    schemaScript.type = 'application/ld+json'
    document.head.appendChild(schemaScript)
  }
  schemaScript.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.value.title,
    image: [coverUrl],
    datePublished: article.value.publishedAt || article.value.createdAt,
    dateModified: article.value.updatedAt || article.value.publishedAt || article.value.createdAt,
    author: {
      '@type': 'Organization',
      name: 'Tim Editorial SatuUndangan',
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Satu Undangan',
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/logo.png`,
      },
    },
    description: article.value.metaDescription || article.value.excerpt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': currentUrl,
    },
  })

  // Inject or update Schema.org FAQPage JSON-LD if article has FAQs
  let faqScript = document.getElementById('article-faq-schema')
  const faqSchema = buildArticleFaqSchema(article.value.faqs)
  if (faqSchema) {
    if (!faqScript) {
      faqScript = document.createElement('script')
      faqScript.id = 'article-faq-schema'
      faqScript.type = 'application/ld+json'
      document.head.appendChild(faqScript)
    }
    faqScript.textContent = JSON.stringify(faqSchema)
  } else if (faqScript) {
    faqScript.remove()
  }
}

onMounted(() => {
  loadArticle()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  const schemaScript = document.getElementById('blog-post-schema')
  if (schemaScript) schemaScript.remove()
  const faqScript = document.getElementById('article-faq-schema')
  if (faqScript) faqScript.remove()
})

watch(
  () => route.params.slug,
  () => {
    if (route.name === 'blog-detail') {
      loadArticle()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
)
</script>

<style>
/* Luxury Editorial Typography for article content */
.article-content {
  color: #111315;
  font-size: 1.125rem;
  line-height: 1.85;
}

.article-content h2 {
  font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 2rem;
  font-weight: 700;
  color: #111315;
  margin-top: 3rem;
  margin-bottom: 1.25rem;
  line-height: 1.3;
  scroll-margin-top: 100px;
}

.article-content h3 {
  font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 1.5rem;
  font-weight: 600;
  color: #111315;
  margin-top: 2.25rem;
  margin-bottom: 1rem;
  line-height: 1.35;
  scroll-margin-top: 100px;
}

.article-content h4 {
  font-family: 'Inter', sans-serif;
  font-size: 1.2rem;
  font-weight: 600;
  color: #111315;
  margin-top: 1.75rem;
  margin-bottom: 0.75rem;
}

.article-content p {
  margin-bottom: 1.5rem;
  color: #111315;
}

.article-content a {
  color: #2563EB;
  text-decoration: underline;
  text-underline-offset: 3px;
  font-weight: 500;
  transition: color 0.2s;
}

.article-content a:hover {
  color: #1D4ED8;
}

.article-content ul {
  list-style-type: disc;
  padding-left: 1.75rem;
  margin-bottom: 1.5rem;
  color: #111315;
}

.article-content ol {
  list-style-type: decimal;
  padding-left: 1.75rem;
  margin-bottom: 1.5rem;
  color: #111315;
}

.article-content li {
  margin-bottom: 0.625rem;
  padding-left: 0.25rem;
}

.article-content blockquote {
  border-left: 4px solid #2563EB;
  padding: 1.25rem 1.5rem;
  font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-style: normal;
  font-weight: 500;
  font-size: 1.15rem;
  line-height: 1.7;
  color: #111315;
  background-color: #F7F8FA;
  border-radius: 0 1rem 1rem 0;
  margin: 2.25rem 0;
  }

.article-content pre {
  background-color: #111315;
  color: #F7F8FA;
  padding: 1.25rem;
  border-radius: 0.75rem;
  overflow-x: auto;
  font-family: monospace;
  font-size: 0.875rem;
  margin: 1.75rem 0;
}

.article-content code {
  background-color: #F7F8FA;
  color: #b91c1c;
  padding: 0.2rem 0.4rem;
  border-radius: 0.35rem;
  font-size: 0.875em;
  font-family: monospace;
}

.article-content pre code {
  background-color: transparent;
  color: inherit;
  padding: 0;
}

.article-content img {
  max-width: 100%;
  height: auto;
  border-radius: 1rem;
  margin: 2.5rem auto;
  display: block;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
}

.article-content table {
  display: block;
  max-width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
  margin: 1.75rem 0;
  font-size: 0.95rem;
  font-variant-numeric: tabular-nums;
}

.article-content th,
.article-content td {
  border: 1px solid #EAECEF;
  padding: 0.6rem 0.85rem;
  text-align: left;
}

.article-content th {
  background-color: #F7F8FA;
  font-weight: 600;
}

.article-content hr {
  border: 0;
  border-top: 1px solid #EAECEF;
  margin: 3rem 0;
}
</style>
