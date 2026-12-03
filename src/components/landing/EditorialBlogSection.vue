<template>
  <section
    v-if="articles.length > 0"
    id="blog"
    class="bg-white py-16 sm:py-24 px-5 sm:px-6 border-t border-[#EAECEF]"
  >
    <div class="max-w-[1200px] mx-auto">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
        <div>
          <p class="text-xs font-medium text-[#2563EB] tracking-tight mb-3">
            Inspirasi &amp; Panduan
          </p>
          <h2
            class="font-display font-medium text-[30px] sm:text-[42px] leading-[1.12] tracking-[-0.03em] text-[#111315]"
          >
            Catatan &amp; wawasan pernikahan.
          </h2>
        </div>

        <router-link
          to="/blog"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#EAECEF] bg-white hover:border-[#111315] text-xs sm:text-[13px] font-medium text-[#111315] transition-colors shrink-0 self-start sm:self-auto"
        >
          <span>Lihat semua artikel</span>
          <i class="pi pi-arrow-right text-[11px]" aria-hidden="true"></i>
        </router-link>
      </div>

      <!-- Numbered Editorial Rows (Outcrowd 01 / 02 / 03 Layout) -->
      <div class="divide-y divide-[#EAECEF] border-y border-[#EAECEF]">
        <router-link
          v-for="(post, index) in articles"
          :key="post.id || index"
          :to="'/blog/' + post.slug"
          class="group py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 items-center hover:bg-[#F7F8FA]/70 transition-colors px-2 sm:px-4 -mx-2 sm:-mx-4 rounded-2xl"
        >
          <!-- Index + Thumbnail -->
          <div class="md:col-span-4 flex items-center gap-4 sm:gap-5">
            <span
              class="font-display font-medium text-sm text-[#8A909A] group-hover:text-[#2563EB] tabular-nums w-6 shrink-0 transition-colors"
            >
              0{{ index + 1 }}
            </span>
            <div
              class="w-32 sm:w-40 aspect-[16/10] rounded-2xl overflow-hidden bg-[#F7F8FA] border border-[#EAECEF] shrink-0"
            >
              <img
                :src="getArticleCover(post)"
                :alt="post.title"
                width="320"
                height="200"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>

          <!-- Title & Excerpt -->
          <div class="md:col-span-6 min-w-0">
            <div class="flex items-center gap-2.5 mb-2">
              <span
                class="px-2.5 py-0.5 rounded-full bg-[#F7F8FA] border border-[#EAECEF] text-[11px] font-medium text-[#6B7280]"
              >
                {{ post.category || 'Panduan' }}
              </span>
              <span class="text-[11px] text-[#8A909A]">3 min baca</span>
            </div>
            <h3
              class="font-display font-medium text-lg sm:text-[21px] text-[#111315] group-hover:text-[#2563EB] transition-colors leading-snug line-clamp-2 tracking-[-0.015em]"
            >
              {{ post.title }}
            </h3>
            <p class="text-xs sm:text-[13px] text-[#6B7280] line-clamp-2 mt-1.5 leading-relaxed">
              {{ post.excerpt }}
            </p>
          </div>

          <!-- Outlined Circle Arrow Action -->
          <div class="md:col-span-2 flex md:justify-end items-center">
            <span
              class="w-10 h-10 rounded-full border border-[#EAECEF] bg-white text-[#111315] group-hover:bg-[#111315] group-hover:border-[#111315] group-hover:text-white flex items-center justify-center transition-all duration-200"
              aria-hidden="true"
            >
              <i class="pi pi-arrow-up-right text-xs transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"></i>
            </span>
          </div>
        </router-link>
      </div>
    </div>
  </section>
</template>

<script setup>
import { getArticleCover } from '@/utils/blogUtils'

defineProps({
  articles: {
    type: Array,
    default: () => [],
  },
})
</script>
