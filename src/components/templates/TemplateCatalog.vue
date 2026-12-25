<template>
  <div class="space-y-6">
    <!-- Search, Gaya & Paket filter + sort -->
    <div class="space-y-4">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full md:max-w-xs">
          <label for="template-search" class="sr-only">Cari desain undangan</label>
          <i
            class="pi pi-search absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-ink-muted pointer-events-none"
            aria-hidden="true"
          ></i>
          <input
            id="template-search"
            type="search"
            :value="searchQuery"
            @input="$emit('update:searchQuery', $event.target.value)"
            placeholder="Cari nama tema atau gaya..."
            class="w-full bg-white border border-border-subtle text-ink placeholder:text-ink-dim text-xs rounded-full pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-cobalt/20 focus:border-cobalt transition-all"
          />
        </div>

        <div class="flex items-center justify-between md:justify-end gap-3">
          <div
            class="flex items-center gap-2 overflow-x-auto md:overflow-visible md:flex-wrap pb-1 no-scrollbar select-none"
            role="tablist"
            aria-label="Kategori paket template"
          >
            <button
              v-for="cat in categories"
              :key="cat.id"
              type="button"
              role="tab"
              :aria-selected="category === cat.id"
              @click="$emit('update:category', cat.id)"
              :class="[
                'whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-all border cursor-pointer',
                category === cat.id
                  ? 'bg-ink text-white border-ink'
                  : 'bg-white text-ink-muted border-border-subtle hover:border-ink hover:text-ink',
              ]"
            >
              {{ cat.name }}
            </button>
          </div>

          <div class="relative shrink-0">
            <label for="template-sort" class="sr-only">Urutkan template</label>
            <select
              id="template-sort"
              :value="sort"
              @change="$emit('update:sort', $event.target.value)"
              class="bg-white border border-border-subtle text-ink text-xs font-semibold rounded-full pl-4 pr-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-cobalt/20 focus:border-cobalt cursor-pointer transition-all"
            >
              <option value="newest">Terbaru</option>
              <option value="name_asc">Nama (A-Z)</option>
              <option value="oldest">Terlama</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Gaya Filter Pills -->
      <div
        v-if="styles.length > 1"
        class="flex items-center gap-2 overflow-x-auto md:overflow-visible md:flex-wrap pb-1 no-scrollbar select-none"
        role="tablist"
        aria-label="Filter gaya desain"
      >
        <span class="text-[11px] font-semibold text-ink-muted uppercase tracking-wider shrink-0 mr-1">
          Gaya:
        </span>
        <button
          v-for="st in styles"
          :key="st.id"
          type="button"
          role="tab"
          :aria-selected="style === st.id"
          @click="$emit('update:style', st.id)"
          :class="[
            'whitespace-nowrap px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-all border cursor-pointer',
            style === st.id
              ? 'bg-cobalt text-white border-cobalt'
              : 'bg-surface text-ink-muted border-border-subtle hover:border-ink hover:text-ink',
          ]"
        >
          {{ st.label || st.name }}
        </button>
      </div>
    </div>

    <div v-if="loading" class="flex flex-col items-center justify-center py-24 text-ink-muted">
      <i class="pi pi-spin pi-spinner text-3xl mb-3 text-ink" aria-hidden="true"></i>
      <p class="text-xs font-semibold">Memuat katalog desain...</p>
    </div>

    <div
      v-else-if="items.length > 0"
      ref="gridRef"
      class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5"
    >
      <article
        v-for="item in items"
        :key="item.id"
        data-catalog-tile
        @click="$emit('select', item)"
        class="bg-white rounded-3xl overflow-hidden border border-border-subtle hover:border-ink hover:shadow-[0_18px_40px_-12px_rgba(17,19,21,0.12)] hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col"
      >
        <div class="relative aspect-[4/5] sm:aspect-square overflow-hidden bg-surface">
          <img
            :src="resolveImageUrl(item)"
            :alt="item.name"
            width="300"
            height="300"
            loading="lazy"
            decoding="async"
            class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            @error="onImageError"
          />
          <div
            class="absolute inset-0 bg-ink/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center"
          >
            <span
              class="bg-white text-ink px-4 py-2 rounded-full font-semibold text-xs transform translate-y-3 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-1.5"
            >
              <i class="pi pi-palette text-[11px] text-cobalt" aria-hidden="true"></i>
              Gunakan Desain
            </span>
          </div>

          <a
            :href="'/demo/' + item.slug"
            target="_blank"
            rel="noopener"
            @click.stop
            class="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-ink-muted border border-border-subtle hover:bg-white hover:text-cobalt transition-colors z-20"
            title="Preview Demo"
            aria-label="Preview demo"
          >
            <i class="pi pi-eye text-xs" aria-hidden="true"></i>
          </a>
        </div>

        <div class="p-4 flex flex-col flex-1">
          <h3
            class="font-display font-semibold text-ink text-sm truncate group-hover:text-cobalt transition-colors"
          >
            {{ item.name }}
          </h3>
          <p class="text-[10px] font-semibold text-ink-muted uppercase tracking-wider mt-0.5">
            {{ item.category || 'Modern' }}
          </p>

          <div class="flex items-center justify-between mt-auto pt-3 border-t border-border-subtle">
            <span class="font-semibold text-xs text-ink flex items-center gap-1.5">
              <i class="pi pi-pencil text-[9px] text-cobalt" aria-hidden="true"></i>
              Coba Desain
            </span>
            <div class="flex gap-1">
              <span
                v-for="color in (item.paletteColors || []).slice(0, 3)"
                :key="color"
                class="w-2.5 h-2.5 rounded-full border border-border-subtle"
                :style="{ backgroundColor: color }"
              ></span>
            </div>
          </div>
        </div>
      </article>
    </div>

    <div
      v-else
      class="py-20 text-center bg-surface rounded-3xl border border-dashed border-border-subtle space-y-2"
    >
      <div
        class="w-14 h-14 bg-white rounded-2xl flex items-center justify-center mx-auto text-ink-dim text-xl border border-border-subtle"
      >
        <i class="pi pi-palette" aria-hidden="true"></i>
      </div>
      <h3 class="text-sm font-semibold text-ink">Belum Ada Template Ditemukan</h3>
      <p class="text-xs text-ink-muted max-w-xs mx-auto">
        Coba pilih kategori lain di filter atas untuk melihat pilihan desain yang tersedia.
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import {
  batchRevealCards,
  animateFilteredItems,
  prefersReducedMotion,
} from '@/utils/landingMotion'

const props = defineProps({
  items: { type: Array, default: () => [] },
  categories: { type: Array, default: () => [] },
  category: { type: String, default: 'all' },
  styles: { type: Array, default: () => [] },
  style: { type: String, default: 'all' },
  searchQuery: { type: String, default: '' },
  sort: { type: String, default: 'newest' },
  loading: { type: Boolean, default: false },
  resolveImageUrl: { type: Function, required: true },
})
defineEmits(['update:category', 'update:style', 'update:searchQuery', 'update:sort', 'select'])

const gridRef = ref(null)
let batchTriggers = []
let hasInitialBatch = false

function clearBatch() {
  batchTriggers.forEach((st) => st?.kill?.())
  batchTriggers = []
}

function bindInitialBatch() {
  clearBatch()
  if (prefersReducedMotion()) return
  const tiles = gridRef.value?.querySelectorAll('[data-catalog-tile]')
  if (tiles?.length) {
    batchTriggers = batchRevealCards(tiles, { start: 'top 96%', y: 28, stagger: 0.05 })
    hasInitialBatch = true
  }
}

onMounted(async () => {
  if (!props.loading && props.items.length) {
    await nextTick()
    bindInitialBatch()
  }
})

watch(
  () => props.loading,
  async (isLoading) => {
    if (!isLoading && props.items.length) {
      await nextTick()
      bindInitialBatch()
    }
  },
)

watch(
  () => [props.category, props.style, props.sort, props.searchQuery],
  async () => {
    if (!hasInitialBatch || props.loading) return
    await nextTick()
    const tiles = gridRef.value?.querySelectorAll('[data-catalog-tile]')
    if (tiles?.length) {
      animateFilteredItems([...tiles].slice(0, 8), { y: 12, duration: 0.28, stagger: 0.025 })
    }
  },
)

onBeforeUnmount(clearBatch)

const FALLBACK_PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

function onImageError(e) {
  e.target.onerror = null
  e.target.src = FALLBACK_PIXEL
}
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
