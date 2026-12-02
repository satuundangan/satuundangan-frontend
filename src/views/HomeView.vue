<template>
  <div class="bg-ivory min-h-screen font-sans text-dark scroll-smooth">
    <Navbar @create-invitation="showModal = true" />

    <main id="main-content" role="main">
      <!-- Hero Section -->
      <HeroSection @create-invitation="showModal = true" />

    <!-- Pricing Section -->
    <section id="pricing" class="section bg-[#FAF8F5] scroll-mt-20 py-20 border-t border-stone-200/70">
      <div class="max-w-6xl mx-auto px-6">
        <div class="text-center mb-14">
          <h2 class="text-3xl md:text-5xl font-serif font-bold text-stone-900 mb-3">
            Pilih Paket Sesuai Kebutuhanmu
          </h2>
          <p class="text-stone-600 max-w-xl mx-auto text-base sm:text-lg">
            Semua desain bebas dipakai. Pilih fitur yang paling sesuai dengan acara Anda.
          </p>
        </div>

        <div class="grid md:grid-cols-3 gap-6 items-stretch">
          <div
            v-for="plan in pricingPlans"
            :key="plan.name"
            @click="choosePlan(plan.id)"
            :class="[
              'rounded-2xl p-7 bg-white flex flex-col transition-colors duration-200 cursor-pointer border',
              plan.highlighted
                ? 'border-stone-900 relative z-10'
                : 'border-stone-200/80 hover:border-stone-400',
              selectedPlan === plan.id ? 'ring-2 ring-stone-900 ring-offset-2' : '',
            ]"
          >
            <div class="mb-5">
              <div class="flex items-center justify-between gap-2 mb-1">
                <h3 class="text-xl font-serif font-bold text-stone-900">{{ plan.name }}</h3>
                <span
                  v-if="plan.highlighted"
                  class="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-900"
                >
                  Paling Populer
                </span>
              </div>
              <p class="text-sm text-stone-500 leading-relaxed min-h-[40px]">{{ plan.tagline }}</p>
            </div>

            <div class="mb-7 pb-6 border-b border-stone-100">
              <div v-if="plan.originalPrice" class="flex items-center gap-2 mb-1">
                <span class="text-sm text-stone-400 line-through tabular-nums">{{ plan.originalPrice }}</span>
                <span class="text-xs font-medium text-stone-600">
                  Hemat {{ plan.discount }}
                </span>
              </div>
              <div class="flex items-baseline gap-1">
                <span class="text-3xl sm:text-4xl font-bold text-stone-900 tabular-nums">{{ plan.price }}</span>
                <span class="text-stone-500 text-sm">/undangan</span>
              </div>
            </div>

            <ul class="space-y-4 mb-8 flex-1">
              <li
                v-for="feat in plan.features"
                :key="feat.label"
                class="flex items-start gap-3 text-sm"
              >
                <!-- Check Icon -->
                <svg
                  v-if="feat.included"
                  class="w-5 h-5 shrink-0 text-emerald-500 mt-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="2.5"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <!-- X Icon -->
                <svg
                  v-else
                  class="w-5 h-5 shrink-0 text-stone-400 mt-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="2.5"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                <div class="flex-1">
                  <span
                    :class="
                      feat.included
                        ? 'text-dark/80 font-medium'
                        : 'text-stone-400 line-through decoration-stone-300'
                    "
                  >
                    <span class="sr-only">{{ feat.included ? 'Termasuk: ' : 'Tidak termasuk: ' }}</span>
                    {{ feat.label }}
                  </span>
                  <span
                    v-if="!feat.included && feat.unavailableNote"
                    class="ml-2 text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200/60 px-1.5 py-0.5 rounded not-italic no-underline inline-block align-middle"
                  >
                    {{ feat.unavailableNote }}
                  </span>
                </div>
              </li>
            </ul>

            <button
              @click.stop="choosePlan(plan.id)"
              :class="[
                'w-full py-3.5 rounded-xl font-bold text-sm transition-all duration-300',
                plan.highlighted
                  ? 'bg-mocha text-white shadow-lg shadow-mocha/20 hover:bg-mocha/90 hover:-translate-y-0.5'
                  : 'bg-ivory text-mocha border-2 border-mocha/20 hover:border-mocha hover:bg-mocha hover:text-white',
              ]"
            >
              Mulai Buat Undangan
            </button>
            <p class="text-[11px] text-center text-stone-500 mt-2.5 flex items-center justify-center gap-1.5">
              <i class="pi pi-check-circle text-emerald-500 text-[11px]" aria-hidden="true"></i>
              <span>Coba edit &amp; desain gratis • Bayar saat mau sebar</span>
            </p>
          </div>
        </div>

        <!-- Payment Partners & Trustmarks -->
        <div class="mt-16 text-center border-t border-gray-200/80 pt-10">
          <p class="text-xs uppercase tracking-widest font-extrabold text-stone-600 mb-6">
            Metode Pembayaran Aman & Instan via Midtrans (Bank Indonesia Licensed)
          </p>

          <!-- Badges Grid -->
          <div class="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 max-w-4xl mx-auto">
            <span class="px-3.5 py-1.5 bg-white rounded-xl border border-gray-200 shadow-sm text-xs font-black tracking-tight text-red-600 flex items-center gap-1.5">
              <i class="pi pi-qrcode text-red-500" aria-hidden="true"></i> QRIS
            </span>
            <span class="px-3.5 py-1.5 bg-white rounded-xl border border-gray-200 shadow-sm text-xs font-extrabold tracking-wide text-blue-800">
              BCA
            </span>
            <span class="px-3.5 py-1.5 bg-white rounded-xl border border-gray-200 shadow-sm text-xs font-bold tracking-tight text-yellow-600">
              Mandiri
            </span>
            <span class="px-3.5 py-1.5 bg-white rounded-xl border border-gray-200 shadow-sm text-xs font-black tracking-tight text-teal-600">
              BNI
            </span>
            <span class="px-3.5 py-1.5 bg-white rounded-xl border border-gray-200 shadow-sm text-xs font-bold tracking-tight text-blue-700">
              BRI
            </span>
            <span class="px-3.5 py-1.5 bg-white rounded-xl border border-gray-200 shadow-sm text-xs font-bold tracking-tight text-cyan-600">
              GoPay
            </span>
            <span class="px-3.5 py-1.5 bg-white rounded-xl border border-gray-200 shadow-sm text-xs font-extrabold tracking-wide text-purple-700">
              OVO
            </span>
            <span class="px-3.5 py-1.5 bg-white rounded-xl border border-gray-200 shadow-sm text-xs font-bold tracking-tight text-orange-500">
              ShopeePay
            </span>
          </div>

          <!-- Guarantee Highlights -->
          <div class="flex flex-wrap items-center justify-center gap-6 mt-8 text-xs text-gray-500 font-medium">
            <div class="flex items-center gap-2">
              <i class="pi pi-lock text-emerald-600" aria-hidden="true"></i>
              <span>Enkripsi SSL 256-bit Aman</span>
            </div>
            <div class="flex items-center gap-2">
              <i class="pi pi-bolt text-amber-500" aria-hidden="true"></i>
              <span>Aktivasi Otomatis Real-time</span>
            </div>
            <div class="flex items-center gap-2">
              <i class="pi pi-headphones text-mocha" aria-hidden="true"></i>
              <span>Bantuan CS WhatsApp Siap Bantu</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Template Section (Immediate discovery after pricing) -->
    <section id="templates" class="section bg-white scroll-mt-20">
      <div class="max-w-6xl mx-auto px-6">
        <div class="text-center mb-12">
          <h2 class="heading mb-4">Pilih Template Favoritmu</h2>
          <p class="text-muted">Desain premium untuk hari spesialmu.</p>
        </div>

        <!-- Search Bar -->
        <div class="max-w-md mx-auto mb-6">
          <div class="relative flex items-center">
            <i class="pi pi-search absolute left-4 text-stone-400 text-sm pointer-events-none" aria-hidden="true"></i>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari tema, adat, anime, kucing, warna (cth: minang, wibu, meow)..."
              class="w-full pl-11 pr-10 py-3 rounded-full bg-stone-50 border border-stone-200 focus:bg-white focus:border-mocha focus:ring-2 focus:ring-mocha/20 text-xs sm:text-sm text-dark placeholder:text-stone-400 outline-none transition-all shadow-xs"
            />
            <button
              v-if="searchQuery"
              @click="searchQuery = ''"
              class="absolute right-3.5 w-6 h-6 rounded-full bg-stone-200 hover:bg-stone-300 text-stone-600 flex items-center justify-center text-xs transition"
              title="Hapus pencarian"
            >
              <i class="pi pi-times" aria-hidden="true"></i>
            </button>
          </div>
        </div>

        <!-- Filter Groups -->
        <div class="space-y-3 mb-10">
          <!-- Filter: Gaya (curated filterGroup) -->
          <div
            class="flex items-center gap-2 overflow-x-auto snap-x snap-mandatory no-scrollbar px-1 md:justify-center md:overflow-visible"
          >
            <span class="text-xs font-bold uppercase tracking-wider text-stone-600 shrink-0 mr-1 hidden sm:inline-flex items-center gap-1.5">
              <i class="pi pi-palette text-mocha" aria-hidden="true"></i> Gaya:
            </span>
            <button
              v-for="cat in styleCategories"
              :key="cat.id"
              @click="selectedCategory = cat.id"
              :class="[
                'shrink-0 snap-start whitespace-nowrap px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 border cursor-pointer',
                selectedCategory === cat.id
                  ? 'bg-mocha text-white border-mocha shadow-lg shadow-mocha/20 scale-105'
                  : cat.count === 0
                    ? 'bg-stone-50/80 text-stone-400 border-dashed border-stone-200 hover:border-stone-300 shadow-none'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-mocha hover:text-mocha shadow-sm',
              ]"
            >
              {{ cat.label }}
            </button>
          </div>

          <!-- Filter: Paket (tier) -->
          <div
            class="flex items-center gap-2 overflow-x-auto snap-x snap-mandatory no-scrollbar px-1 md:justify-center md:overflow-visible"
          >
            <span class="text-xs font-bold uppercase tracking-wider text-stone-600 shrink-0 mr-1 hidden sm:inline-flex items-center gap-1.5">
              <i class="pi pi-tags text-gray-700" aria-hidden="true"></i> Paket:
            </span>
            <button
              v-for="pkg in packageCategories"
              :key="pkg.id"
              @click="selectedTier = pkg.id"
              :class="[
                'shrink-0 snap-start whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 border cursor-pointer',
                selectedTier === pkg.id
                  ? 'bg-gray-900 text-white border-gray-900 shadow-md'
                  : pkg.count === 0
                    ? 'bg-stone-50/80 text-stone-400 border-dashed border-stone-200 hover:border-stone-300 shadow-none'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-900 hover:text-gray-900 shadow-sm',
              ]"
            >
              {{ pkg.label }}
            </button>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="flex flex-col items-center justify-center py-16 gap-3">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-mocha"></div>
          <p class="text-xs text-stone-500 font-medium">Memuat katalog template terbaik...</p>
        </div>

        <!-- Error State with Retry Button (ADM-089) -->
        <div
          v-else-if="fetchError"
          class="text-center py-16 px-6 bg-rose-50/60 rounded-3xl border border-rose-200/80 max-w-xl mx-auto shadow-xs"
        >
          <div class="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4 text-xl">
            <i class="pi pi-exclamation-triangle" aria-hidden="true"></i>
          </div>
          <h3 class="text-lg font-bold text-dark mb-1">Gagal Memuat Katalog Desain</h3>
          <p class="text-sm text-stone-600 mb-6">
            Terjadi gangguan koneksi saat mengambil katalog tema. Silakan periksa jaringan internet Anda atau coba muat ulang.
          </p>
          <button
            @click="loadTemplates"
            class="px-6 py-2.5 rounded-full bg-mocha hover:bg-mocha/90 text-white font-bold text-xs shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <i class="pi pi-refresh" aria-hidden="true"></i>
            <span>Coba Muat Ulang</span>
          </button>
        </div>

        <!-- Empty State (SAT-45) -->
        <div
          v-else-if="filteredTemplates.length === 0"
          class="text-center py-16 px-6 bg-gradient-to-b from-stone-50/80 to-stone-100/40 rounded-3xl border-2 border-dashed border-stone-200 max-w-2xl mx-auto my-6"
        >
          <div class="w-14 h-14 mx-auto mb-4 rounded-2xl bg-mocha/10 text-mocha flex items-center justify-center text-2xl shadow-inner">
            <i class="pi pi-sparkles" aria-hidden="true"></i>
          </div>
          <h3 class="text-lg sm:text-xl font-bold text-stone-800 mb-2">
            {{ emptyStateTitle }}
          </h3>
          <p class="text-stone-500 text-xs sm:text-sm max-w-lg mx-auto mb-6 leading-relaxed">
            {{ emptyStateMessage }}
          </p>
          <div class="flex flex-wrap items-center justify-center gap-2.5">
            <button
              v-if="selectedTier !== 'all' && selectedCategory !== 'all'"
              @click="selectedTier = 'all'"
              class="px-4 py-2 rounded-full bg-white hover:bg-stone-50 text-stone-700 text-xs font-bold border border-stone-200 shadow-sm hover:shadow transition-all inline-flex items-center gap-1.5 cursor-pointer"
            >
              <i class="pi pi-th-large text-mocha text-[11px]" aria-hidden="true"></i>
              <span>Lihat Semua Paket untuk {{ activeCategoryName }}</span>
            </button>
            <button
              v-if="searchQuery"
              @click="searchQuery = ''"
              class="px-4 py-2 rounded-full bg-white hover:bg-stone-50 text-stone-700 text-xs font-bold border border-stone-200 shadow-sm hover:shadow transition-all inline-flex items-center gap-1.5 cursor-pointer"
            >
              <i class="pi pi-times text-rose-500 text-[11px]" aria-hidden="true"></i>
              <span>Hapus Kata Kunci</span>
            </button>
            <button
              v-if="selectedCategory !== 'all' || selectedTier !== 'all' || searchQuery"
              @click="resetAllFilters"
              class="px-5 py-2 rounded-full bg-mocha hover:bg-mocha/90 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all inline-flex items-center gap-1.5 cursor-pointer"
            >
              <i class="pi pi-refresh text-[11px]" aria-hidden="true"></i>
              <span>Reset Semua Filter</span>
            </button>
          </div>
        </div>

        <div v-else class="grid md:grid-cols-3 gap-10">
          <div
            v-for="item in filteredTemplates.slice(0, 12)"
            :key="item.id"
            class="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group border border-gray-100 flex flex-col"
          >
            <!-- Card Image Container -->
            <div
              class="relative overflow-hidden aspect-[16/11] bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#E9DFD3] cursor-pointer p-3 sm:p-4 flex flex-col justify-center border-b border-stone-200/60"
              @click="openTemplate(item.id)"
            >
              <!-- Ambient Backlight Blur on Hover -->
              <div
                class="absolute inset-0 bg-cover bg-center opacity-0 group-hover:opacity-45 transition-opacity duration-700 blur-2xl pointer-events-none scale-125"
                :style="{ backgroundImage: `url(${resolveImageUrl(item.thumbnailUrl || item.previewUrl, item)})` }"
              ></div>

              <!-- Browser / Screen Frame Mockup -->
              <div class="relative w-full h-full rounded-xl overflow-hidden bg-white shadow-md group-hover:shadow-2xl group-hover:-translate-y-1 transition-all duration-500 border border-stone-200/80 flex flex-col z-10">
                <!-- Browser Header Bar -->
                <div class="h-6 w-full bg-stone-50/95 border-b border-stone-100 px-3 flex items-center justify-between shrink-0">
                  <div class="flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full bg-rose-400/80"></span>
                    <span class="w-2 h-2 rounded-full bg-amber-400/80"></span>
                    <span class="w-2 h-2 rounded-full bg-emerald-400/80"></span>
                  </div>
                  <div class="flex items-center gap-1 text-[9px] text-stone-400 font-mono">
                    <span class="truncate max-w-[120px]">satuundangan.id/demo/{{ item.slug }}</span>
                  </div>
                  <div class="flex items-center gap-1">
                    <span class="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span class="text-[9px] text-stone-500 font-medium">Live</span>
                  </div>
                </div>

                <!-- Screenshot Preview -->
                <div class="relative w-full flex-1 overflow-hidden bg-stone-50 flex items-center justify-center">
                  <img
                    :src="resolveImageUrl(item.thumbnailUrl || item.previewUrl, item)"
                    :alt="item.name"
                    class="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                    width="340"
                    height="240"
                    loading="lazy"
                    decoding="async"
                    @error="
                      (e) => {
                        e.target.onerror = null
                        e.target.src =
                          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='
                      }
                    "
                  />

                  <!-- Mobile Ready Tag -->
                  <div class="absolute bottom-2 right-2 bg-black/60 backdrop-blur-md text-white text-[9px] font-bold px-2 py-0.5 rounded-md border border-white/20 flex items-center gap-1 shadow-sm">
                    <i class="pi pi-mobile text-[9px] text-accent-gold" aria-hidden="true"></i> Mobile Ready
                  </div>

                  <!-- Hover Overlay -->
                  <div
                    class="absolute inset-0 bg-stone-950/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2.5 z-20"
                  >
                    <button
                      @click.stop="openTemplate(item.id)"
                      class="bg-mocha hover:bg-[#8e5e39] text-white px-4 py-2 rounded-full font-bold text-xs shadow-lg transform translate-y-3 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-1.5 hover:scale-105"
                    >
                      <i class="pi pi-sparkles text-accent-gold text-xs" aria-hidden="true"></i> Pilih Tema
                    </button>
                    <a
                      :href="'/demo/' + item.slug"
                      target="_blank"
                      @click.stop
                      class="bg-white/95 hover:bg-white text-dark px-4 py-2 rounded-full font-bold text-xs shadow-lg transform translate-y-3 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-1.5 hover:scale-105 delay-75"
                    >
                      <i class="pi pi-eye text-mocha text-xs" aria-hidden="true"></i> Demo
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- Card Content -->
            <div class="p-6 flex flex-col flex-1">
              <div class="flex justify-between items-start mb-2">
                <h3
                  class="font-bold text-dark text-lg group-hover:text-mocha transition-colors truncate"
                >
                  {{ item.name }}
                </h3>
                <div class="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                  <i class="pi pi-sparkles text-[10px]" aria-hidden="true"></i> Coba Desain Gratis
                </div>
              </div>

              <p class="text-sm text-muted line-clamp-2 mb-6 flex-1">{{ item.description }}</p>

              <!-- Features Summary -->
              <div class="flex items-center gap-4 mb-6">
                <div class="flex items-center gap-1.5 text-xs text-gray-500">
                  <i class="pi pi-clone text-mocha/40" aria-hidden="true"></i>
                  <span>{{ item.sections?.length || 0 }} Fitur</span>
                </div>
                <div class="flex items-center gap-1.5 text-xs text-gray-500">
                  <i class="pi pi-palette text-mocha/40" aria-hidden="true"></i>
                  <div class="flex gap-1">
                    <span
                      v-for="color in (item.paletteColors || []).slice(0, 3)"
                      :key="color"
                      class="w-2.5 h-2.5 rounded-full border border-gray-100"
                      :style="{ backgroundColor: color }"
                    ></span>
                  </div>
                </div>
              </div>

              <!-- Actions -->
              <div class="flex gap-3 mt-auto">
                <button
                  @click="openTemplate(item.id)"
                  class="flex-[2] bg-mocha text-white py-3 rounded-xl text-sm font-bold hover:bg-mocha/90 transition-all shadow-lg shadow-mocha/10 flex items-center justify-center gap-2"
                >
                  Gunakan Template
                </button>
                <a
                  :href="'/demo/' + item.slug"
                  target="_blank"
                  class="flex-1 bg-gray-50 border border-gray-200 text-gray-600 py-3 rounded-xl text-sm font-bold hover:bg-gray-100 transition-all text-center flex items-center justify-center"
                >
                  Demo
                </a>
              </div>
            </div>
          </div>
        </div>

        <div class="text-center mt-12">
          <button
            @click="showModal = true"
            class="group relative inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-mocha border-2 border-mocha hover:bg-mocha hover:text-white transition-all duration-300 cursor-pointer"
          >
            <span>Lihat Semua Template</span>
            <i class="pi pi-arrow-right transition-transform group-hover:translate-x-1" aria-hidden="true"></i>
          </button>
        </div>

        <!-- Trust Reassurance Banner (ADM-087) -->
        <div class="mt-10 py-3.5 px-6 rounded-2xl bg-amber-50/70 border border-amber-200/60 max-w-2xl mx-auto flex flex-wrap items-center justify-center gap-y-2 gap-x-5 text-xs text-amber-950 font-medium text-center">
          <span class="flex items-center gap-1.5"><i class="pi pi-sparkles text-amber-600" aria-hidden="true"></i> Bebas coba &amp; edit desain gratis</span>
          <span class="text-amber-300 hidden sm:inline">•</span>
          <span class="flex items-center gap-1.5"><i class="pi pi-eye text-amber-600" aria-hidden="true"></i> Preview langsung di HP &amp; laptop</span>
          <span class="text-amber-300 hidden sm:inline">•</span>
          <span class="flex items-center gap-1.5"><i class="pi pi-shield text-amber-600" aria-hidden="true"></i> Bayar hanya saat mau sebar</span>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section id="features" class="scroll-mt-20">
      <FeaturesSection />
    </section>

    <!-- Steps Section -->
    <StepsSection @create-invitation="showModal = true" />

    <!-- Comparison Section (Why SatuUndangan > Print) -->
    <ComparisonSection />

    <!-- Tutorial Section (TikTok / Video Guide) -->
    <TutorialSection />

    <!-- Testimonials Section -->
    <section id="testimonials" class="section bg-ivory relative overflow-hidden">
      <!-- Decor -->
      <div
        class="absolute top-0 left-0 w-96 h-96 bg-sage/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"
      ></div>
      <div
        class="absolute bottom-0 right-0 w-96 h-96 bg-mocha/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"
      ></div>

      <div class="max-w-6xl mx-auto px-6 relative z-10">
        <div class="text-center mb-12">
          <span class="text-mocha font-bold tracking-widest uppercase text-sm mb-2 block">Ulasan Pengantin</span>
          <h2 class="heading mb-3">Cerita Bahagia Mereka</h2>
          <p class="text-muted text-sm sm:text-base max-w-lg mx-auto">Pengalaman nyata para pasangan yang mempercayakan undangan pernikahan mereka di SatuUndangan.</p>
        </div>
        <div class="grid md:grid-cols-3 gap-8">
          <div
            v-for="(item, i) in testimonials"
            :key="i"
            class="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative flex flex-col"
          >
            <!-- 5 Star rating -->
            <div class="flex items-center gap-1 text-amber-400 text-xs mb-3">
              <i v-for="star in 5" :key="star" class="pi pi-star-fill text-[11px]" aria-hidden="true"></i>
            </div>
            <p class="text-dark/80 italic mb-6 relative z-10 text-sm leading-relaxed flex-1">
              "{{ item.text }}"
            </p>
            <div class="flex items-center gap-4 border-t border-gray-100 pt-4 mt-auto">
              <img
                :src="item.avatar"
                :alt="item.name"
                class="w-12 h-12 rounded-full object-cover ring-2 ring-mocha/20 p-0.5 shadow-sm"
                width="48"
                height="48"
                loading="lazy"
                decoding="async"
              />
              <div>
                <h3 class="text-sm font-bold text-dark">{{ item.name }}</h3>
                <p class="text-xs text-muted">{{ item.role }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Blog & Wedding Inspiration Section -->
    <section v-if="articles.length > 0" id="blog" class="py-24 bg-white relative overflow-hidden">
      <div class="max-w-6xl mx-auto px-6 relative z-10">
        <div class="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span class="text-mocha font-bold tracking-widest uppercase text-xs sm:text-sm mb-2 block">
              Inspirasi & Edukasi
            </span>
            <h2 class="text-3xl md:text-4xl font-serif font-bold text-dark">
              Tips & Panduan Pernikahan
            </h2>
            <p class="text-muted text-sm sm:text-base mt-2 max-w-xl">
              Kumpulan ide konsep, susunan prosesi adat, hingga kata mutiara undangan untuk menyempurnakan hari bahagiamu.
            </p>
          </div>
          <router-link
            to="/blog"
            class="group inline-flex items-center gap-2 text-mocha font-bold text-sm hover:text-dark transition-colors shrink-0"
          >
            <span>Lihat Semua Artikel</span>
            <i class="pi pi-arrow-right text-xs transition-transform group-hover:translate-x-1" aria-hidden="true"></i>
          </router-link>
        </div>

        <div class="grid md:grid-cols-3 gap-8">
          <router-link
            v-for="post in articles"
            :key="post.id"
            :to="'/blog/' + post.slug"
            class="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col group"
          >
            <div class="relative aspect-[16/10] overflow-hidden bg-stone-100">
              <img
                :src="post.coverImage || 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80'"
                :alt="post.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                width="360"
                height="225"
                loading="lazy"
                decoding="async"
              />
              <div class="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-mocha shadow-sm">
                Panduan
              </div>
            </div>
            <div class="p-6 flex flex-col flex-1">
              <h3 class="font-serif font-bold text-lg text-dark group-hover:text-mocha transition-colors line-clamp-2 mb-2 leading-snug">
                {{ post.title }}
              </h3>
              <p class="text-xs text-muted line-clamp-3 mb-4 flex-1 leading-relaxed">
                {{ post.excerpt }}
              </p>
              <div class="flex items-center justify-between text-xs text-mocha font-bold pt-4 border-t border-gray-100 mt-auto">
                <span class="inline-flex items-center gap-1.5 text-gray-500 font-normal">
                  <i class="pi pi-clock text-[11px]" aria-hidden="true"></i> 3 min baca
                </span>
                <span class="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                  Baca Artikel <i class="pi pi-chevron-right text-[10px]" aria-hidden="true"></i>
                </span>
              </div>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- FAQ Section -->
    <FaqSection />

    <!-- Custom Theme CTA Section -->
    <section class="py-16 px-6 bg-gradient-to-br from-stone-50 to-amber-50/40">
      <div class="max-w-3xl mx-auto text-center">
        <div
          class="inline-flex items-center gap-2 bg-amber-100/80 text-amber-700 text-xs font-bold px-4 py-1.5 rounded-full mb-6 border border-amber-200/60"
        >
          <i class="pi pi-palette" aria-hidden="true"></i> Custom Design
        </div>
        <h2 class="text-2xl sm:text-3xl font-bold text-dark mb-3 font-serif leading-snug">
          Ga ketemu tema undangan<br class="hidden sm:block" />
          yang kamu mau?
        </h2>
        <p class="text-muted text-base mb-2">
          Chat kami untuk request desain custom sesuai keinginanmu.
        </p>
        <p class="text-xs text-stone-600 mb-8">*Harga custom berbeda dari tema yang tersedia</p>
        <a
          href="https://wa.me/6285121266550?text=Halo%20SatuUndangan%2C%20saya%20ingin%20request%20desain%20undangan%20custom%20%F0%9F%92%8C"
          target="_blank"
          class="inline-flex items-center gap-3 bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-full font-bold text-sm shadow-lg shadow-green-500/25 hover:shadow-green-500/40 transition-all duration-300 hover:-translate-y-0.5"
        >
          <i class="pi pi-whatsapp text-xl" aria-hidden="true"></i>
          Chat Kami Sekarang
        </a>
      </div>
    </section>
    </main>

    <!-- Footer -->
    <Footer />

    <!-- Nova AI Floating Button (hidden — experimental, re-enable post-launch cleanup) -->
    <!-- If re-enabled, open the login modal through the navbar (?login=true), not a second AuthModal. -->

    <!-- Modal Pilih Template -->
    <div
      v-if="showModal"
      class="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] flex items-center justify-center sm:px-4 md:py-8"
      @click.self="showModal = false"
    >
      <div
        class="bg-white w-full h-full sm:h-[90vh] max-w-6xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row animate-scale-up"
      >
        <!-- Sidebar Filter (Desktop) -->
        <aside class="hidden md:flex md:w-64 bg-gray-50 border-r border-gray-200 flex-col">
          <div class="p-6 border-b border-gray-200">
            <h4 class="font-bold text-mocha text-lg flex items-center gap-2">
              <i class="pi pi-search text-mocha" aria-hidden="true"></i> Filter
            </h4>
          </div>

          <div class="p-4 overflow-y-auto flex-1 custom-scrollbar">
            <div class="mb-6">
              <p class="text-xs font-bold text-stone-600 uppercase tracking-wider mb-3">
                Kategori
              </p>
              <ul class="space-y-1">
                <li
                  v-for="cat in modalStyleCategories"
                  :key="cat.id"
                  @click="selectedCategory = cat.id"
                  :class="[
                    'cursor-pointer px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex justify-between items-center group',
                    selectedCategory === cat.id
                      ? 'bg-white text-mocha shadow-sm border border-gray-200 font-semibold'
                      : cat.count === 0
                        ? 'text-gray-400 hover:bg-gray-100/50'
                        : 'text-gray-600 hover:bg-gray-200/50',
                  ]"
                >
                  <span :class="cat.count === 0 && selectedCategory !== cat.id ? 'opacity-60' : ''">{{ cat.label }}</span>
                  <span
                    v-if="selectedCategory === cat.id"
                    class="w-1.5 h-1.5 rounded-full bg-mocha"
                  ></span>
                </li>
              </ul>
            </div>

            <div class="mb-6">
              <p class="text-xs font-bold text-stone-600 uppercase tracking-wider mb-3">Paket</p>
              <ul class="space-y-1">
                <li
                  v-for="pkg in modalPackageCategories"
                  :key="pkg.id"
                  @click="selectedTier = pkg.id"
                  :class="[
                    'cursor-pointer px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex justify-between items-center group',
                    selectedTier === pkg.id
                      ? 'bg-white text-mocha shadow-sm border border-gray-200 font-semibold'
                      : pkg.count === 0
                        ? 'text-gray-400 hover:bg-gray-100/50'
                        : 'text-gray-600 hover:bg-gray-200/50',
                  ]"
                >
                  <span :class="pkg.count === 0 && selectedTier !== pkg.id ? 'opacity-60' : ''">{{ pkg.label }}</span>
                  <span
                    v-if="selectedTier === pkg.id"
                    class="w-1.5 h-1.5 rounded-full bg-mocha"
                  ></span>
                </li>
              </ul>
            </div>
          </div>
        </aside>

        <!-- Main Content -->
        <div class="flex-1 flex flex-col min-w-0 min-h-0 bg-white relative">
          <!-- Header Modal with Integrated Search -->
          <div
            class="shrink-0 p-4 sm:p-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white z-20 shadow-sm"
          >
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-lg sm:text-xl font-bold text-dark font-serif">Pilih Template</h3>
                <p class="text-xs text-muted hidden sm:block">Pilih desain terbaik untuk acaramu ({{ modalFilteredTemplates.length }} pilihan).</p>
              </div>
              <button
                @click="showModal = false"
                class="sm:hidden w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-red-50 hover:text-red-500 transition"
              >
                <i class="pi pi-times" aria-hidden="true"></i>
              </button>
            </div>

            <!-- Modal Search Input -->
            <div class="flex items-center gap-2 flex-1 sm:max-w-xs sm:ml-auto">
              <div class="relative w-full">
                <i class="pi pi-search absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs pointer-events-none" aria-hidden="true"></i>
                <input
                  v-model="modalSearchQuery"
                  type="text"
                  placeholder="Cari tema, adat, anime, meow..."
                  class="w-full pl-9 pr-8 py-2 rounded-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-mocha focus:ring-2 focus:ring-mocha/20 text-xs text-dark placeholder:text-gray-400 outline-none transition-all shadow-2xs"
                />
                <button
                  v-if="modalSearchQuery"
                  @click="modalSearchQuery = ''"
                  class="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-600 flex items-center justify-center text-[10px] transition"
                  title="Hapus pencarian"
                >
                  <i class="pi pi-times" aria-hidden="true"></i>
                </button>
              </div>

              <button
                @click="showModal = false"
                class="hidden sm:flex w-8 h-8 rounded-full bg-gray-100 items-center justify-center text-gray-500 hover:bg-red-50 hover:text-red-500 transition shrink-0"
              >
                <i class="pi pi-times" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <!-- Mobile Filter Tabs: Gaya -->
          <div
            class="shrink-0 md:hidden flex w-full max-w-full overflow-x-auto p-3 gap-2 border-b border-gray-100 no-scrollbar"
          >
            <button
              v-for="cat in modalStyleCategories"
              :key="cat.id"
              @click="selectedCategory = cat.id"
              :class="[
                'whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium border transition-colors',
                selectedCategory === cat.id
                  ? 'bg-mocha text-white border-mocha'
                  : cat.count === 0
                    ? 'bg-stone-50 text-stone-400 border-dashed border-stone-200'
                    : 'bg-white text-gray-600 border-gray-200',
              ]"
            >
              {{ cat.label }}
            </button>
          </div>

          <!-- Mobile Filter Tabs: Paket -->
          <div
            class="shrink-0 md:hidden flex w-full max-w-full overflow-x-auto p-3 gap-2 border-b border-gray-100 no-scrollbar"
          >
            <button
              v-for="pkg in modalPackageCategories"
              :key="pkg.id"
              @click="selectedTier = pkg.id"
              :class="[
                'whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium border transition-colors',
                selectedTier === pkg.id
                  ? 'bg-gray-900 text-white border-gray-900'
                  : pkg.count === 0
                    ? 'bg-stone-50 text-stone-400 border-dashed border-stone-200'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-900 hover:text-gray-900',
              ]"
            >
              {{ pkg.label }}
            </button>
          </div>

          <!-- Template Grid -->
          <div class="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 bg-gray-50/50 custom-scrollbar">
            <div v-if="loading" class="flex items-center justify-center h-full">
              <div class="flex items-center justify-center">
                <i class="pi pi-spin pi-spinner text-mocha text-3xl" aria-hidden="true"></i>
              </div>
            </div>
            <div
              v-else-if="modalFilteredTemplates.length > 0"
              class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 pb-4"
            >
              <div
                v-for="item in modalFilteredTemplates"
                :key="item.id"
                :ref="(el) => (templateRefs[item.id] = el)"
                @click="selectTemplate(item.id)"
                :class="[
                  selectedTemplate === item.id
                    ? 'ring-2 ring-mocha ring-offset-2 scale-[1.02]'
                    : 'hover:shadow-lg hover:-translate-y-1',
                  'bg-white rounded-xl overflow-hidden cursor-pointer transition-all duration-300 border border-gray-100 flex flex-col group shadow-sm',
                ]"
              >
                <div
                  class="relative aspect-[16/11] overflow-hidden bg-gradient-to-b from-[#FAF8F5] via-[#F4EFEA] to-[#E9DFD3] p-2.5 flex flex-col justify-center border-b border-stone-200/60"
                >
                  <!-- Browser / Screen Frame Mockup -->
                  <div class="relative w-full h-full rounded-lg overflow-hidden bg-white shadow-sm border border-stone-200/80 flex flex-col z-10">
                    <!-- Browser Header Bar -->
                    <div class="h-5 w-full bg-stone-50/95 border-b border-stone-100 px-2 flex items-center justify-between shrink-0">
                      <div class="flex items-center gap-1">
                        <span class="w-1.5 h-1.5 rounded-full bg-rose-400/80"></span>
                        <span class="w-1.5 h-1.5 rounded-full bg-amber-400/80"></span>
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-400/80"></span>
                      </div>
                      <span class="text-[8px] text-stone-400 font-mono truncate max-w-[100px]">satuundangan.id/{{ item.slug }}</span>
                      <span class="text-[8px] text-emerald-600 font-bold">●</span>
                    </div>

                    <!-- Screenshot Preview -->
                    <div class="relative w-full flex-1 overflow-hidden bg-stone-50 flex items-center justify-center">
                      <img
                        :src="resolveImageUrl(item.thumbnailUrl || item.previewUrl, item)"
                        :alt="item.name"
                        class="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        width="280"
                        height="200"
                        loading="lazy"
                        decoding="async"
                        @error="
                          (e) => {
                            e.target.onerror = null
                            e.target.src =
                              'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='
                          }
                        "
                      />

                      <!-- Price Tag: Solid high-contrast badge (visible on all light/dark thumbnails) -->
                      <div class="absolute bottom-1.5 left-1.5 z-40">
                        <div
                          class="bg-slate-900 text-amber-300 font-extrabold px-2 py-0.5 rounded-md text-[10px] shadow-md border border-slate-700/80 flex items-center gap-1"
                        >
                          Coba Desain Gratis
                        </div>
                      </div>

                      <!-- Preview Button (z-50 always above selection overlay so demo is clickable) -->
                      <div class="absolute top-1.5 right-1.5 flex gap-1.5 z-50">
                        <a
                          :href="'/demo/' + item.slug"
                          target="_blank"
                          @click.stop
                          class="bg-white hover:bg-mocha hover:text-white text-slate-900 px-2.5 py-1 rounded-md text-[10px] font-bold shadow-md flex items-center gap-1 transition-all hover:scale-105 border border-slate-200 pointer-events-auto"
                          title="Buka Demo Undangan"
                        >
                          <i class="pi pi-eye text-mocha group-hover:text-white" aria-hidden="true"></i>
                          <span>Demo</span>
                        </a>
                      </div>

                      <!-- Selected Overlay (Behind buttons, clean non-obscuring checkmark) -->
                      <div
                        v-if="selectedTemplate === item.id"
                        class="absolute inset-0 bg-mocha/25 flex items-center justify-center animate-fade-in z-30 pointer-events-none"
                      >
                        <div class="bg-white/95 text-mocha rounded-full p-2.5 shadow-xl scale-110 border border-mocha/20">
                          <svg class="w-6 h-6 text-mocha" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fill-rule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clip-rule="evenodd"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="p-4 flex flex-col flex-1">
                  <div class="flex justify-between items-start mb-2">
                    <h4
                      class="font-bold text-dark text-sm line-clamp-1"
                      :class="selectedTemplate === item.id ? 'text-mocha' : ''"
                    >
                      {{ item.name }}
                    </h4>
                  </div>

                  <p class="text-[11px] text-muted mb-3 line-clamp-2 flex-1 leading-relaxed">
                    {{ item.description }}
                  </p>

                  <!-- Additional Info: Sections & Tags -->
                  <div class="flex items-center gap-3 mb-4">
                    <div class="flex items-center gap-1 text-[10px] text-gray-500">
                      <i class="pi pi-clone text-mocha/50" aria-hidden="true"></i>
                      <span>{{ item.sections?.length || 0 }} Fitur</span>
                    </div>
                    <div class="flex items-center gap-1 text-[10px] text-gray-500">
                      <i class="pi pi-tag text-mocha/50" aria-hidden="true"></i>
                      <span class="capitalize">{{ item.category || 'Basic' }}</span>
                    </div>
                  </div>

                  <div
                    class="pt-3 border-t border-gray-50 mt-auto flex justify-between items-center"
                  >
                    <div class="flex gap-1">
                      <span
                        v-for="color in item.paletteColors || item.paletteColor"
                        :key="color"
                        class="w-3 h-3 rounded-full border border-gray-100"
                        :style="{ backgroundColor: color }"
                      ></span>
                    </div>
                    <span
                      v-if="selectedTemplate === item.id"
                      class="text-xs font-bold text-mocha flex items-center gap-1"
                    >
                      <i class="pi pi-check-circle" aria-hidden="true"></i> Terpilih
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div
              v-else
              class="h-full min-h-[300px] flex flex-col items-center justify-center text-center text-gray-400 space-y-4 py-12 px-4"
            >
              <div
                class="w-16 h-16 bg-mocha/10 rounded-2xl flex items-center justify-center text-2xl text-mocha shadow-inner"
              >
                <i class="pi pi-sparkles" aria-hidden="true"></i>
              </div>
              <div class="space-y-1">
                <p class="font-bold text-dark text-base">{{ modalEmptyStateTitle }}</p>
                <p class="text-xs text-muted max-w-sm mx-auto leading-relaxed">
                  {{ modalEmptyStateMessage }}
                </p>
              </div>
              <div class="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  v-if="selectedTier !== 'all' && selectedCategory !== 'all'"
                  @click="selectedTier = 'all'"
                  class="px-4 py-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition cursor-pointer"
                >
                  Lihat Semua Paket
                </button>
                <button
                  v-if="modalSearchQuery"
                  @click="modalSearchQuery = ''"
                  class="px-4 py-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs transition cursor-pointer"
                >
                  Hapus Kata Kunci
                </button>
                <button
                  @click="resetAllFilters"
                  class="px-4 py-2 rounded-full bg-mocha hover:bg-[#8e5e39] text-white font-bold text-xs transition shadow cursor-pointer"
                >
                  Reset Semua Filter
                </button>
              </div>
            </div>
          </div>

          <!-- Footer Modal -->
          <div
            class="shrink-0 p-4 border-t border-gray-200 bg-white flex justify-between items-center z-10 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] mt-auto"
          >
            <div class="hidden sm:block">
              <p v-if="selectedTemplate" class="text-sm text-mocha font-medium">
                Template terpilih:
                <span class="font-bold">{{
                  filteredTemplates.find((t) => t.id === selectedTemplate)?.name
                }}</span>
              </p>
              <p v-else class="text-sm text-gray-400">Silakan pilih template.</p>
            </div>
            <div class="flex gap-3 w-full sm:w-auto">
              <button
                @click="showModal = false"
                class="flex-1 sm:flex-none px-6 py-2.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 text-sm font-semibold transition"
              >
                Batal
              </button>
              <button
                class="flex-1 sm:flex-none px-8 py-2.5 rounded-lg bg-mocha text-white text-sm font-semibold hover:bg-mocha/90 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-lg shadow-mocha/20 hover:shadow-mocha/30 hover:-translate-y-0.5 flex items-center justify-center gap-2"
                :disabled="selectedTemplate === null"
                @click="goToCreate"
              >
                Lanjut <span class="text-lg leading-none">→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile Sticky Conversion Bar -->
    <aside
      class="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] transition-transform duration-300"
      :class="showMobileSticky ? 'translate-y-0' : 'translate-y-full'"
      aria-label="Aksi Cepat Undangan"
    >
      <div class="flex items-center justify-between gap-3 max-w-md mx-auto">
        <div class="flex flex-col">
          <span class="text-[10px] text-stone-600 font-bold uppercase tracking-wider">Mulai Sekarang</span>
          <div class="flex items-baseline gap-1.5">
            <span class="font-bold text-dark text-sm">Coba Gratis</span>
            <span class="text-[9px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">Bebas Revisi</span>
          </div>
        </div>
        <button
          @click="showModal = true"
          class="bg-mocha hover:bg-[#8e5e39] text-white px-5 py-2.5 rounded-full font-bold text-xs shadow-md shadow-mocha/25 active:scale-95 transition-all flex items-center gap-1.5"
        >
          <i class="pi pi-sparkles text-[10px] text-accent-gold" aria-hidden="true"></i>
          <span>Pilih Desain</span>
        </button>
      </div>
    </aside>
  </div>
  <ExitIntentPromo />
</template>

<script setup>
import { ref, computed, watch, nextTick, reactive, onMounted, onUnmounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Navbar from '@/components/layout/NavbarSection.vue'
import Footer from '@/components/layout/FooterSection.vue'
import HeroSection from '@/components/layout/HeroSection.vue'
import ComparisonSection from '@/components/landing/ComparisonSection.vue'
import FeaturesSection from '@/components/landing/FeaturesSection.vue'
import StepsSection from '@/components/landing/StepsSection.vue'
import TutorialSection from '@/components/landing/TutorialSection.vue'
import FaqSection from '@/components/landing/FaqSection.vue'
import { featuresFor } from '@/config/packageFeatures'
import { getTemplateDesigns } from '@/api/templateDesign'
import { getPackages } from '@/api/payment'
import { fetchArticles } from '@/api/article'
import { analytics } from '@/api/analytics'
import {
  buildStyleFilters,
  buildPackageFilters,
  filterTemplates,
  resolveFilterId,
  ALL_ID,
  MIN_GROUP_SIZE,
} from '@/utils/templateFilters'
import { resolveTemplateThumbnail } from '@/utils/templateRegistry'

const router = useRouter()
const route = useRoute()
const showModal = ref(false)
// Premium is the default creation path because it is the checkout default
// and includes the gallery feature. Users can still explicitly choose Basic.
const selectedPlan = ref('premium')

// Pricing tier chosen on homepage. Persisted in goToCreate so it carries into the studio + checkout.
function choosePlan(planId) {
  selectedPlan.value = planId
  showModal.value = true
}
watch(showModal, (val) => {
  if (val) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

const selectedTemplate = ref(null)
const selectedCategory = ref('all') // Default to 'all' ID (= curated filterGroup id)
const selectedTier = ref('all') // Package tier filter id (NOT selectedPackage — that name is
// already used by the pricing section / localStorage key)
const templateRefs = reactive({})
const templates = ref([])
const articles = ref([])
const loading = ref(true)
const fetchError = ref(false)

function parseRupiah(val) {
  if (typeof val === 'number') return val
  if (!val) return 0
  const digits = String(val).replace(/[^0-9]/g, '')
  return Number(digits) || 0
}

function calculateDiscount(original, current) {
  const orig = parseRupiah(original)
  const curr = parseRupiah(current)
  if (!orig || !curr || curr >= orig) return null
  return Math.round(((orig - curr) / orig) * 100) + '%'
}

// Presentation metadata. Price filled from GET /payment/packages (single source of truth).
// id matches InvitationPackage enum on backend.
// Pricing matrix derived from the single source of truth (featuresFor).
// Only the labels & price/copy live here — inclusion flags come from the tier
// config, so the matrix can never drift from what the backend enforces.
const PRICING_TIERS = [
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'Cocok untuk undangan simpel & hemat.',
    highlighted: false,
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'Fitur lengkap untuk momen spesialmu.',
    highlighted: true,
  },
  {
    id: 'eksklusif',
    name: 'Eksklusif',
    tagline: 'Lebih profesional & otomatis.',
    highlighted: false,
  },
]

// Prices default to static copy, then get synced from GET /payment/packages.
const tierPrices = ref({
  basic: 'Rp 49.000',
  premium: 'Rp 79.000',
  eksklusif: 'Rp 99.000',
})

const tierOriginalPrices = {
  basic: 129000,
  premium: 199000,
  eksklusif: 299000,
}

const tierDiscounts = {
  basic: '62%',
  premium: '60%',
  eksklusif: '67%',
}

const pricingPlans = computed(() =>
  PRICING_TIERS.map((tier) => {
    const f = featuresFor(tier.id)
    const currentPriceStr = tierPrices.value[tier.id]
    const origPriceNum = tierOriginalPrices[tier.id]
    const origPriceFormatted = formatRupiah(origPriceNum)
    const dynamicDiscount = calculateDiscount(origPriceNum, currentPriceStr) || tierDiscounts[tier.id]

    return {
      ...tier,
      price: currentPriceStr,
      originalPrice: origPriceFormatted,
      discount: dynamicDiscount,
      features: [
        { label: 'Masa aktif undangan 365+1 hari (1 tahun)', included: true },
        { label: 'Bebas pilih semua desain', included: true },
        { label: 'Akses Wedding Planner & Budgeting', included: true },
        { label: 'Peta lokasi, hitung mundur, RSVP & amplop', included: true },
        { label: 'Musik latar preset', included: true },
        {
          label: f.gallery ? `Galeri foto (maks ${f.galleryLimit})` : 'Galeri foto',
          included: f.gallery,
        },
        {
          label: 'Upload musik sendiri (MP3)',
          included: f.customMusic,
          unavailableNote: 'Tersedia di Premium & Eksklusif',
        },
        { label: 'Kirim undangan via WhatsApp', included: f.whatsapp },
        { label: 'Tanpa watermark', included: !f.watermark },
        {
          label: 'Subdomain custom',
          included: f.subdomain,
          unavailableNote: 'Tersedia di Premium & Eksklusif',
        },
      ],
    }
  }),
)

function formatRupiah(value) {
  return 'Rp ' + Number(value || 0).toLocaleString('id-ID')
}

const testimonials = [
  {
    id: 1,
    name: 'Rani & Aldi Pratama',
    role: 'Pengantin (Bandung)',
    text: 'Sangat puas dengan hasilnya! Template adat Sundanya bener-bener mewah dan anggun. Tamu-tamu undangan banyak yang memuji lagunya enak dan desainnya berkelas.',
    avatar: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=96&h=96&q=70',
    rating: 5,
  },
  {
    id: 2,
    name: 'Dimas & Annisa Putri',
    role: 'Pengantin (Jakarta)',
    text: 'Fitur pesan WhatsApp siap kirim dan QR Code buku tamunya ngebantu banget! Pas hari H resepsi meja depan lancar tanpa antrean panjang. Recommended!',
    avatar: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=96&h=96&q=70',
    rating: 5,
  },
  {
    id: 3,
    name: 'Vina & Robby Setiawan',
    role: 'Pengantin (Surabaya)',
    text: 'Worth every penny! Fitur lengkap, foto galeri prewed tampil jernih, dan servernya super cepat saat dibuka ratusan tamu sekaligus. Support CS-nya juga ramah banget.',
    avatar: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=96&h=96&q=70',
    rating: 5,
  },
]

async function loadTemplates() {
  loading.value = true
  fetchError.value = false
  try {
    const tplData = await getTemplateDesigns()

    if (tplData) {
      const rawTplData = Array.isArray(tplData) ? tplData : tplData.data || []
      const list = Array.isArray(rawTplData) ? rawTplData : []
      templates.value = [...list].sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0))
    }

    selectedCategory.value = resolveFilterId(route.query.gaya, buildStyleFilters(templates.value))
    selectedTier.value = resolveFilterId(route.query.paket, buildPackageFilters(templates.value))
  } catch (e) {
    console.error('Gagal ambil data template:', e)
    fetchError.value = true
  } finally {
    loading.value = false
  }
}

// Load Data
onMounted(async () => {
  await loadTemplates()

  // Sync prices from backend so cards never drift from real package prices.
  try {
    const pkgData = await getPackages()
    const list = Array.isArray(pkgData) ? pkgData : pkgData?.data || []
    const next = { ...tierPrices.value }
    list.forEach((p) => {
      if (p.price != null) next[p.id] = formatRupiah(p.price)
    })
    tierPrices.value = next
  } catch (e) {
    console.error('Gagal ambil paket harga, pakai harga statis:', e)
  }

  // Fetch latest 3 blog articles for landing page showcase
  try {
    const artRes = await fetchArticles({ limit: 3 })
    const artList = artRes?.data || artRes?.articles || (Array.isArray(artRes) ? artRes : [])
    articles.value = Array.isArray(artList) ? artList : []
  } catch (e) {
    console.error('Gagal ambil artikel blog:', e)
  }

  window.addEventListener('scroll', checkScrollPosition, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', checkScrollPosition)
})

const showMobileSticky = ref(false)

function checkScrollPosition() {
  const scrollY = window.scrollY
  const documentHeight = document.documentElement.scrollHeight
  const windowHeight = window.innerHeight
  const nearBottom = documentHeight - (scrollY + windowHeight) < 400

  showMobileSticky.value = scrollY > 400 && !nearBottom && !showModal.value
}

// Filter & Search Logic
const searchQuery = ref('')
const modalSearchQuery = ref('')

const filteredTemplates = computed(() =>
  filterTemplates(templates.value, selectedCategory.value, selectedTier.value, searchQuery.value),
)

// In modal, users can also search across all templates or current category
const modalFilteredTemplates = computed(() =>
  filterTemplates(templates.value, selectedCategory.value, selectedTier.value, modalSearchQuery.value),
)

const styleCategories = computed(() =>
  buildStyleFilters(templates.value, MIN_GROUP_SIZE, {
    activePackage: selectedTier.value,
    searchQuery: searchQuery.value,
  }),
)
const packageCategories = computed(() =>
  buildPackageFilters(templates.value, {
    activeStyle: selectedCategory.value,
    searchQuery: searchQuery.value,
  }),
)

const modalStyleCategories = computed(() =>
  buildStyleFilters(templates.value, MIN_GROUP_SIZE, {
    activePackage: selectedTier.value,
    searchQuery: modalSearchQuery.value,
  }),
)
const modalPackageCategories = computed(() =>
  buildPackageFilters(templates.value, {
    activeStyle: selectedCategory.value,
    searchQuery: modalSearchQuery.value,
  }),
)

const activeCategoryName = computed(() => {
  if (selectedCategory.value === ALL_ID) return 'Semua Gaya'
  const match = styleCategories.value.find((c) => c.id === selectedCategory.value)
  return match?.name || selectedCategory.value
})

const activeTierName = computed(() => {
  if (selectedTier.value === ALL_ID) return 'Semua Paket'
  const match = packageCategories.value.find((p) => p.id === selectedTier.value)
  return match?.name || selectedTier.value
})

const emptyStateTitle = computed(() => {
  if (searchQuery.value) return 'Desain Tidak Ditemukan'
  if (selectedCategory.value !== ALL_ID && selectedTier.value !== ALL_ID) {
    return `Template ${activeCategoryName.value} (${activeTierName.value}) Segera Hadir`
  }
  if (selectedCategory.value !== ALL_ID) {
    return `Template untuk Kategori "${activeCategoryName.value}" Segera Hadir`
  }
  if (selectedTier.value !== ALL_ID) {
    return `Template untuk Paket "${activeTierName.value}" Segera Hadir`
  }
  return 'Belum Ada Template yang Cocok'
})

const emptyStateMessage = computed(() => {
  if (searchQuery.value) {
    return `Tidak ditemukan template untuk kata kunci "${searchQuery.value}". Coba gunakan kata kunci lain seperti "adat", "minimalis", "anime", atau "mewah".`
  }
  if (selectedCategory.value !== ALL_ID && selectedTier.value !== ALL_ID) {
    return `Saat ini belum ada template bergaya "${activeCategoryName.value}" pada paket "${activeTierName.value}". Anda dapat melihat desain kategori ini di paket lain atau mereset filter.`
  }
  if (selectedCategory.value !== ALL_ID) {
    return `Koleksi desain baru untuk gaya "${activeCategoryName.value}" sedang dirancang oleh tim desainer SatuUndangan. Silakan lihat pilihan gaya lainnya.`
  }
  if (selectedTier.value !== ALL_ID) {
    return `Pilihan template untuk paket "${activeTierName.value}" sedang diperbarui. Silakan cek pilihan paket lainnya.`
  }
  return 'Coba sesuaikan filter gaya atau paket di atas untuk menemukan desain undangan pernikahan impian Anda.'
})

const modalEmptyStateTitle = computed(() => {
  if (modalSearchQuery.value) return 'Desain Tidak Ditemukan'
  if (selectedCategory.value !== ALL_ID && selectedTier.value !== ALL_ID) {
    return `Template ${activeCategoryName.value} (${activeTierName.value}) Segera Hadir`
  }
  if (selectedCategory.value !== ALL_ID) {
    return `Template "${activeCategoryName.value}" Segera Hadir`
  }
  return 'Belum Ada Template yang Cocok'
})

const modalEmptyStateMessage = computed(() => {
  if (modalSearchQuery.value) {
    return `Kata kunci "${modalSearchQuery.value}" tidak ditemukan pada filter aktif. Coba kata kunci lain atau reset filter.`
  }
  if (selectedCategory.value !== ALL_ID && selectedTier.value !== ALL_ID) {
    return `Belum ada template bergaya "${activeCategoryName.value}" untuk paket "${activeTierName.value}". Anda dapat beralih ke paket lain atau melihat semua desain.`
  }
  return 'Pilih kategori atau paket lain untuk melihat koleksi template yang tersedia.'
})

function resetAllFilters() {
  selectedCategory.value = ALL_ID
  selectedTier.value = ALL_ID
  searchQuery.value = ''
  modalSearchQuery.value = ''
}

// Sync selection to ?gaya=/?paket= via replace (no history entry per click),
// preserving any other existing query params.
watch([selectedCategory, selectedTier], ([gaya, paket]) => {
  const query = { ...route.query }
  if (gaya && gaya !== ALL_ID) query.gaya = gaya
  else delete query.gaya
  if (paket && paket !== ALL_ID) query.paket = paket
  else delete query.paket
  if (JSON.stringify(query) === JSON.stringify(route.query)) return
  router.replace({ query })
})

watch(
  () => showModal.value,
  (newVal) => {
    if (newVal) {
      document.body.classList.add('overflow-hidden')
    } else {
      document.body.classList.remove('overflow-hidden')
    }
  },
)

watch(
  () => showModal.value,
  async (val) => {
    if (val && selectedTemplate.value) {
      await nextTick()
      const el = templateRefs[selectedTemplate.value]
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
  },
)

function selectTemplate(id) {
  selectedTemplate.value = id
}

function openTemplate(id) {
  selectTemplate(id)
  showModal.value = true
}

function resolveImageUrl(url, item = null) {
  if (item) {
    const resolved = resolveTemplateThumbnail(item)
    if (resolved) url = resolved
  }
  if (!url) return 'https://via.placeholder.com/400x300?text=No+Preview'
  if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('/assets/')) return url
  // Handle absolute path from backend
  const baseUrl = import.meta.env.VITE_API_URL.replace('/api', '')
  return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`
}

// Islami Emas is represented by a portrait phone capture. Crop that one
// outlier inside the shared preview frame so its card keeps the same visual
// rhythm as the other catalog cards. Other screenshots keep their full
// content visible.
function previewImageClass(item) {
  const fit =
    item?.slug === 'islami-emas'
      ? 'w-full h-full object-cover'
      : 'max-w-full max-h-full object-contain'
  return `${fit} rounded-md shadow-xl group-hover:scale-105 transition-transform duration-500`
}

function goToCreate() {
  const tpl = templates.value.find((t) => t.id === selectedTemplate.value)

  if (tpl) {
    analytics.trackAction('Template - Selected', {
      template_id: tpl.id,
      package: selectedPlan.value || 'premium',
      source: 'home_modal',
    })
    localStorage.removeItem('editInvitationId')
    localStorage.removeItem('selectedSections')
    localStorage.removeItem('finalPayload')
    localStorage.setItem('selectedTemplate', JSON.stringify(tpl))
    localStorage.setItem('selectedPackage', selectedPlan.value || 'premium')
    showModal.value = false
    router.push('/create')
  }
}

onBeforeUnmount(() => {
  document.body.classList.remove('overflow-hidden')
})
</script>

<style scoped>
.font-serif {
  font-family: 'Playfair Display', serif;
}

.font-sans {
  font-family: 'Inter', sans-serif;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #d6d3d1;
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #a8a29e;
}

.animate-scale-up {
  animation: scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes scaleUp {
  from {
    opacity: 0;
    transform: scale(0.95);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}

.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
