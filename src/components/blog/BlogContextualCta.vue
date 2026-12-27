<template>
  <section
    class="my-12 rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 space-y-6"
    data-testid="blog-contextual-cta"
    aria-labelledby="blog-cta-heading"
  >
    <!-- Header & Theme Hub Link -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div class="space-y-1.5">
        <p class="text-xs font-bold uppercase tracking-wider text-blue-700">
          Rekomendasi Desain Sesuai Topik
        </p>
        <h3 id="blog-cta-heading" class="font-display text-2xl font-bold text-slate-900 leading-snug">
          {{ rec.theme.label }}
        </h3>
        <p class="text-sm text-slate-600 max-w-xl leading-relaxed">
          {{ rec.theme.description }}
        </p>
      </div>
      <router-link
        :to="themeLink"
        @click="trackCta('theme_hub', '')"
        class="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl border border-blue-700 text-blue-700 hover:bg-blue-50 text-sm font-bold transition-colors shrink-0 cursor-pointer"
      >
        Lihat Semua Tema
      </router-link>
    </div>

    <!-- 3 Curated Template Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <article
        v-for="tpl in templateCards"
        :key="tpl.slug"
        class="rounded-xl border border-stone-200 bg-stone-50 overflow-hidden flex flex-col justify-between"
      >
        <div>
          <div class="aspect-[4/3] w-full bg-stone-200 overflow-hidden">
            <img
              :src="tpl.thumbnail"
              :alt="`Pratinjau template undangan digital ${tpl.name}`"
              width="400"
              height="300"
              loading="lazy"
              class="w-full h-full object-cover object-top"
            />
          </div>
          <div class="p-4 space-y-1">
            <p class="text-xs font-semibold text-slate-600">{{ tpl.tag }}</p>
            <h4 class="font-display text-base font-bold text-slate-900">{{ tpl.name }}</h4>
          </div>
        </div>
        <div class="px-4 pb-4 flex items-center gap-2">
          <router-link
            :to="demoLink(tpl.slug)"
            @click="trackDemo(tpl.slug)"
            class="flex-1 inline-flex items-center justify-center min-h-[44px] px-3 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
          >
            Lihat Demo
          </router-link>
          <router-link
            :to="createLink(tpl.slug)"
            @click="trackCta('create_template', tpl.slug)"
            class="flex-1 inline-flex items-center justify-center min-h-[44px] px-3 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Coba Gratis
          </router-link>
        </div>
      </article>
    </div>

    <!-- Wedding Planner & Optional Weton Strip -->
    <div class="pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="space-y-1">
        <p class="text-sm font-bold text-slate-900">
          {{ rec.plannerCallout.heading }}
        </p>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
          {{ rec.plannerCallout.description }}
        </p>
      </div>
      <div class="flex flex-col sm:flex-row gap-2 shrink-0">
        <router-link
          v-if="rec.showWetonCallout"
          :to="wetonLink"
          @click="trackCta('weton_calculator', '')"
          class="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-slate-900 text-xs font-bold transition-colors cursor-pointer"
        >
          Kalkulator Weton
        </router-link>
        <router-link
          :to="plannerLink"
          @click="trackCta('wedding_planner', '')"
          class="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
        >
          {{ rec.plannerCallout.buttonLabel }}
        </router-link>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { analytics } from '@/api/analytics'
import { resolveTemplateThumbnail } from '@/utils/templateRegistry'
import { buildBlogUtmQuery, resolveBlogRecommendations } from '@/utils/blogTopicRecommendations'

const props = defineProps({
  article: {
    type: Object,
    required: true,
  },
})

const rec = computed(() => resolveBlogRecommendations(props.article))

const templateCards = computed(() =>
  rec.value.templates.map((tpl) => ({
    ...tpl,
    thumbnail: resolveTemplateThumbnail({ slug: tpl.slug }),
  })),
)

const themeLink = computed(() => ({
  path: `/tema/${rec.value.theme.slug}`,
  query: buildBlogUtmQuery(rec.value.articleSlug, `theme_${rec.value.theme.slug}`),
}))

const plannerLink = computed(() => ({
  path: '/wedding-planner',
  query: buildBlogUtmQuery(rec.value.articleSlug, 'wedding_planner', 'article_planner_cta'),
}))

const wetonLink = computed(() => ({
  path: '/tools/kalkulator-weton',
  query: buildBlogUtmQuery(rec.value.articleSlug, 'kalkulator_weton', 'article_tool_cta'),
}))

function demoLink(slug) {
  return {
    path: `/demo/${slug}`,
    query: buildBlogUtmQuery(rec.value.articleSlug, `demo_${slug}`),
  }
}

function createLink(slug) {
  return {
    path: '/create',
    query: {
      template: slug,
      ...buildBlogUtmQuery(rec.value.articleSlug, `create_${slug}`),
    },
  }
}

function trackCta(ctaTarget, recommendedTemplate) {
  analytics.track('Blog CTA - Clicked', {
    source: 'blog_article',
    cta_target: ctaTarget,
    theme_slug: rec.value.theme.slug,
    ...(recommendedTemplate ? { recommended_template: recommendedTemplate } : {}),
  })
}

function trackDemo(recommendedTemplate) {
  trackCta('demo', recommendedTemplate)
  analytics.track('Template - Previewed', {
    source: 'blog_article',
    recommended_template: recommendedTemplate,
  })
}
</script>
