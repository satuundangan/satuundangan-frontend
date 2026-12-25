<template>
  <div
    class="mt-6 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-xs space-y-5"
    data-testid="calculator-result-cta"
  >
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
      <div class="space-y-1">
        <p class="text-xs font-bold uppercase tracking-wider text-blue-700">
          Langkah Selanjutnya
        </p>
        <h4 class="font-serif text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
          {{ headlineText }}
        </h4>
        <p class="text-sm text-slate-600 leading-relaxed">
          {{ subtitleText }}
        </p>
      </div>
      <router-link
        :to="createGenericLink"
        @click="trackClick('create_primary', '')"
        class="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors shrink-0 cursor-pointer"
      >
        Coba Edit Gratis
      </router-link>
    </div>

    <!-- 3 Contextual Template Recommendations -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <article
        v-for="tpl in recommendedTemplates"
        :key="tpl.slug"
        class="group rounded-2xl border border-stone-200 bg-stone-50/70 overflow-hidden flex flex-col justify-between"
      >
        <div>
          <div class="aspect-[4/3] w-full bg-stone-200 overflow-hidden">
            <img
              :src="tpl.thumbnail"
              :alt="`Pratinjau undangan digital ${tpl.name}`"
              width="400"
              height="300"
              loading="lazy"
              class="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
            />
          </div>
          <div class="p-4 space-y-1">
            <span class="inline-block text-[11px] font-semibold text-slate-600">
              {{ tpl.tag }}
            </span>
            <h5 class="font-serif text-base font-bold text-slate-900">
              {{ tpl.name }}
            </h5>
            <p class="text-xs text-slate-600 leading-relaxed">
              {{ tpl.reason }}
            </p>
          </div>
        </div>

        <div class="px-4 pb-4 pt-1 flex items-center gap-2">
          <router-link
            :to="demoLink(tpl.slug)"
            @click="trackClick('demo', tpl.slug)"
            class="flex-1 inline-flex items-center justify-center min-h-[44px] px-3 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
          >
            Lihat Demo
          </router-link>
          <router-link
            :to="createTemplateLink(tpl.slug)"
            @click="trackClick('create_template', tpl.slug)"
            class="flex-1 inline-flex items-center justify-center min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Pakai Tema
          </router-link>
        </div>
      </article>
    </div>

    <!-- Wedding Planner Secondary Strip -->
    <div
      class="rounded-xl bg-stone-50 border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div class="space-y-0.5">
        <p class="text-sm font-bold text-slate-900">
          Sudah mulai menyusun rencana hari H?
        </p>
        <p class="text-xs text-slate-600">
          Catat estimasi anggaran dan checklist persiapan nikah gratis di Wedding Planner SatuUndangan.
        </p>
      </div>
      <router-link
        :to="plannerLink"
        @click="trackClick('wedding_planner', '')"
        class="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-300 text-slate-900 text-xs font-bold transition-colors shrink-0 cursor-pointer"
      >
        Simpan Rencana di Wedding Planner
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { analytics } from '@/api/analytics'
import { resolveTemplateThumbnail } from '@/utils/templateRegistry'

const props = defineProps({
  calculatorType: {
    type: String,
    required: true,
    validator: (v) => ['name', 'weton', 'zodiac'].includes(v),
  },
  coupleLabel: {
    type: String,
    default: '',
  },
  resultContext: {
    type: String,
    default: '',
  },
})

const CONTEXT_CONFIG = {
  weton: {
    headline: 'Cocok! Coba desain undangan adat untuk kalian, gratis',
    subtitle:
      'Sesuai dengan nuansa perhitungan weton Jawa, desain adat Nusantara di bawah ini siap dicoba di Studio Editor tanpa biaya di awal.',
    templates: [
      {
        slug: 'jawa-truntum',
        name: 'Jawa Truntum',
        tag: 'Adat Jawa Keraton',
        reason: 'Motif batik Truntum klasik yang pas untuk resepsi adat Jawa.',
      },
      {
        slug: 'sunda-sabilulungan',
        name: 'Sunda Sabilulungan',
        tag: 'Adat Sunda Parahyangan',
        reason: 'Nuansa hijau sage hangat dengan ornamen Sunda modern.',
      },
      {
        slug: 'islami-emas',
        name: 'Islami Emas',
        tag: 'Walimatul Ursy',
        reason: 'Kaligrafi dan aksen emas yang rapi untuk akad dan resepsi keluarga.',
      },
    ],
  },
  zodiac: {
    headline: 'Serasi! Coba desain undangan kalian, gratis',
    subtitle:
      'Desain bernuansa langit malam dan editorial modern yang cocok dengan karakter elemen zodiak kalian berdua.',
    templates: [
      {
        slug: 'celestial-sparkle',
        name: 'Celestial Sparkle',
        tag: 'Langit Malam',
        reason: 'Nuansa bintang malam romantis untuk pasangan pecinta astrologi.',
      },
      {
        slug: 'elysian-parallax',
        name: 'Elysian Parallax',
        tag: 'Sinematik Modern',
        reason: 'Animasi halus dengan tata letak foto prewedding yang lega.',
      },
      {
        slug: 'editorial-magazine',
        name: 'Editorial Magazine',
        tag: 'Minimalis Modern',
        reason: 'Tipografi bersih ala majalah untuk tampilan undangan yang kontemporer.',
      },
    ],
  },
  name: {
    headline: 'Cocok! Coba desain undangan kalian, gratis',
    subtitle:
      'Langsung lihat tampilan nama kalian berdua di desain undangan pilihan. Bayar hanya saat undangan siap dibagikan ke tamu.',
    templates: [
      {
        slug: 'botanical-watercolor',
        name: 'Botanical Watercolor',
        tag: 'Floral Lembut',
        reason: 'Ilustrasi bunga cat air yang segar dan mudah dibaca di ponsel.',
      },
      {
        slug: 'minimalist-terra',
        name: 'Minimalist Terra',
        tag: 'Rustic Terracotta',
        reason: 'Warna bumi hangat untuk acara intimate dan garden wedding.',
      },
      {
        slug: 'old-money-monogram',
        name: 'Old Money Monogram',
        tag: 'Quiet Luxury',
        reason: 'Monogram inisial pasangan bergaya klasik dan rapi.',
      },
    ],
  },
}

const activeConfig = computed(() => CONTEXT_CONFIG[props.calculatorType] || CONTEXT_CONFIG.name)

const headlineText = computed(() => {
  if (props.coupleLabel && props.coupleLabel.trim().length > 0 && props.coupleLabel.length <= 36) {
    return props.calculatorType === 'weton'
      ? `Cocok untuk ${props.coupleLabel}! Coba desain undangan adat gratis`
      : `Cocok untuk ${props.coupleLabel}! Coba desain undangan kalian, gratis`
  }
  return activeConfig.value.headline
})

const subtitleText = computed(() => activeConfig.value.subtitle)

const recommendedTemplates = computed(() =>
  activeConfig.value.templates.map((tpl) => ({
    ...tpl,
    thumbnail: resolveTemplateThumbnail({ slug: tpl.slug }),
  })),
)

function utmQuery(content) {
  return {
    utm_source: 'love_calculator_result',
    utm_medium: 'internal_cta',
    utm_campaign: `calc_${props.calculatorType}`,
    utm_content: content,
  }
}

const createGenericLink = computed(() => ({
  path: '/create',
  query: utmQuery('create_primary'),
}))

const plannerLink = computed(() => ({
  path: '/wedding-planner',
  query: utmQuery('wedding_planner'),
}))

function demoLink(slug) {
  return {
    path: `/demo/${slug}`,
    query: utmQuery(`demo_${slug}`),
  }
}

function createTemplateLink(slug) {
  return {
    path: '/create',
    query: {
      template: slug,
      ...utmQuery(`create_${slug}`),
    },
  }
}

function trackClick(ctaTarget, recommendedTemplate) {
  analytics.trackAction('Calculator CTA - Clicked', {
    source: 'love_calculator_result',
    calculator_type: props.calculatorType,
    cta_target: ctaTarget,
    ...(recommendedTemplate ? { recommended_template: recommendedTemplate } : {}),
    ...(props.resultContext ? { weton_category: props.resultContext } : {}),
  })
}
</script>
