<template>
  <div ref="homeRootRef" class="bg-white text-[#111315] min-h-screen">
    <Navbar @create-invitation="handleHeroCreate()" />

    <main>
      <!-- Hero Showcase Section -->
      <HeroSection @create-invitation="handleHeroCreate" />

      <!-- Mission Showcase Section (Expressive Typography + Inline Counters + Perimeter UI) -->
      <MissionShowcaseSection />

      <!-- Asymmetric 3-Column Bento Grid Feature Showcase (#features anchor) -->
      <ApproachBentoSection />

      <!-- Metrics & Satisfaction Milestone Transition -->
      <MetricsMilestoneSection />

      <!-- Template Catalog Section (#templates) -->
      <section
        id="templates"
        ref="catalogSectionRef"
        class="bg-[#F7F8FA] py-16 sm:py-24 px-5 sm:px-6 border-t border-[#EAECEF] scroll-mt-20"
      >
        <div class="max-w-[1200px] mx-auto">
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div data-catalog-head>
              <p class="text-xs font-medium text-[#2563EB] tracking-tight mb-3">
                Katalog Template Pilihan
              </p>
              <h2
                class="font-display font-medium text-[30px] sm:text-[42px] leading-[1.12] tracking-[-0.03em] text-[#111315]"
              >
                Pilih desain yang paling sesuai acaramu.
              </h2>
            </div>

            <!-- Search Input -->
            <div data-catalog-head class="w-full lg:w-80">
            <div class="relative flex items-center">
              <i
                class="pi pi-search absolute left-4 text-[#8A909A] text-xs pointer-events-none"
                aria-hidden="true"
              ></i>
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Cari tema, adat, warna, minimalis..."
                aria-label="Cari desain undangan"
                class="w-full pl-10 pr-9 py-3 rounded-full bg-white border border-[#EAECEF] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 text-xs sm:text-sm text-[#111315] placeholder:text-[#8A909A] outline-none transition-all"
              />
              <button
                v-if="searchQuery"
                type="button"
                @click="searchQuery = ''"
                class="absolute right-3 w-6 h-6 rounded-full bg-[#F7F8FA] hover:bg-[#EAECEF] text-[#6B7280] flex items-center justify-center text-[11px] transition cursor-pointer"
                title="Hapus pencarian"
                aria-label="Hapus pencarian"
              >
                <i class="pi pi-times" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Filter Pills -->
        <div class="space-y-3 mb-10">
          <!-- Gaya -->
          <div class="flex items-center gap-2 overflow-x-auto md:overflow-visible md:flex-wrap snap-x snap-mandatory no-scrollbar pb-1">
            <span class="text-xs font-medium text-[#6B7280] shrink-0 mr-1 hidden sm:inline">
              Gaya:
            </span>
            <button
              v-for="cat in styleCategories"
              :key="cat.id"
              type="button"
              @click="selectedCategory = cat.id"
              :class="[
                'shrink-0 snap-start whitespace-nowrap px-4 py-2 rounded-full text-xs font-medium transition-all duration-200 border cursor-pointer',
                selectedCategory === cat.id
                  ? 'bg-[#111315] text-white border-[#111315]'
                  : cat.count === 0
                    ? 'bg-white/60 text-[#9CA3AF] border-dashed border-[#E5E7EB]'
                    : 'bg-white text-[#6B7280] border-[#EAECEF] hover:border-[#111315] hover:text-[#111315]',
              ]"
            >
              {{ cat.label }}
            </button>
          </div>

          <!-- Paket -->
          <div class="flex items-center gap-2 overflow-x-auto md:overflow-visible md:flex-wrap snap-x snap-mandatory no-scrollbar pb-1">
            <span class="text-xs font-medium text-[#6B7280] shrink-0 mr-1 hidden sm:inline">
              Paket:
            </span>
            <button
              v-for="pkg in packageCategories"
              :key="pkg.id"
              type="button"
              @click="selectedTier = pkg.id"
              :class="[
                'shrink-0 snap-start whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border cursor-pointer',
                selectedTier === pkg.id
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : pkg.count === 0
                    ? 'bg-white/60 text-[#9CA3AF] border-dashed border-[#E5E7EB]'
                    : 'bg-white text-[#6B7280] border-[#EAECEF] hover:border-[#111315] hover:text-[#111315]',
              ]"
            >
              {{ pkg.label }}
            </button>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="flex flex-col items-center justify-center py-16 gap-3">
          <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2563EB]"></div>
          <p class="text-xs text-[#6B7280] font-medium">Memuat katalog template...</p>
        </div>

        <!-- Error State -->
        <div
          v-else-if="fetchError"
          class="text-center py-14 px-6 bg-white rounded-[28px] border border-[#EAECEF] max-w-xl mx-auto"
        >
          <div
            class="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 text-base"
          >
            <i class="pi pi-exclamation-triangle" aria-hidden="true"></i>
          </div>
          <h3 class="font-display text-lg font-medium text-[#111315] mb-1">
            Gagal Memuat Katalog Desain
          </h3>
          <p class="text-sm text-[#6B7280] mb-6">
            Terjadi gangguan koneksi saat mengambil katalog tema. Silakan periksa jaringan Anda atau
            coba muat ulang.
          </p>
          <button
            type="button"
            @click="loadTemplates"
            class="px-6 py-2.5 rounded-full bg-[#111315] hover:bg-[#2563EB] text-white font-medium text-xs transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <i class="pi pi-refresh" aria-hidden="true"></i>
            <span>Coba Muat Ulang</span>
          </button>
        </div>

        <!-- Empty State -->
        <div
          v-else-if="filteredTemplates.length === 0"
          class="text-center py-14 px-6 bg-white rounded-[28px] border border-dashed border-[#D1D5DB] max-w-2xl mx-auto"
        >
          <h3 class="font-display text-lg sm:text-xl font-medium text-[#111315] mb-2">
            {{ emptyStateTitle }}
          </h3>
          <p class="text-[#6B7280] text-xs sm:text-sm max-w-lg mx-auto mb-6 leading-relaxed">
            {{ emptyStateMessage }}
          </p>
          <div class="flex flex-wrap items-center justify-center gap-2.5">
            <button
              v-if="selectedTier !== 'all' && selectedCategory !== 'all'"
              type="button"
              @click="selectedTier = 'all'"
              class="px-4 py-2 rounded-full bg-[#F7F8FA] hover:bg-[#EAECEF] text-[#111315] text-xs font-medium border border-[#EAECEF] transition-colors cursor-pointer"
            >
              Lihat Semua Paket untuk {{ activeCategoryName }}
            </button>
            <button
              v-if="searchQuery"
              type="button"
              @click="searchQuery = ''"
              class="px-4 py-2 rounded-full bg-[#F7F8FA] hover:bg-[#EAECEF] text-[#111315] text-xs font-medium border border-[#EAECEF] transition-colors cursor-pointer"
            >
              Hapus Kata Kunci
            </button>
            <button
              v-if="selectedCategory !== 'all' || selectedTier !== 'all' || searchQuery"
              type="button"
              @click="resetAllFilters"
              class="px-5 py-2 rounded-full bg-[#111315] hover:bg-[#2563EB] text-white text-xs font-medium transition-colors cursor-pointer"
            >
              Reset Semua Filter
            </button>
          </div>
        </div>

        <!-- Templates Grid (6 curated cards for calm homepage pacing) -->
        <div
          v-else
          ref="catalogGridRef"
          class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7"
        >
          <div
            v-for="item in filteredTemplates.slice(0, 6)"
            :key="item.id"
            data-catalog-card
            class="bg-white rounded-[24px] overflow-hidden border border-[#EAECEF] hover:border-[#D3D8E0] hover:-translate-y-1 transition-all duration-300 group flex flex-col shadow-[0_6px_20px_rgba(17,19,21,0.03)] hover:shadow-[0_18px_40px_-14px_rgba(17,19,21,0.1)]"
          >
            <!-- Clean Architectural Screen Frame -->
            <div
              class="relative overflow-hidden aspect-[16/11] bg-[#F5F7FA] p-3.5 sm:p-4 flex flex-col justify-center border-b border-[#EAECEF] cursor-pointer"
              @click="openTemplate(item.id)"
            >
              <div
                class="relative w-full h-full rounded-xl overflow-hidden bg-white border border-[#EAECEF] flex flex-col shadow-xs"
              >
                <div
                  class="h-6 w-full bg-[#F7F8FA] border-b border-[#EAECEF] px-3 flex items-center justify-between shrink-0"
                >
                  <div class="flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full bg-[#D1D5DB]"></span>
                    <span class="w-2 h-2 rounded-full bg-[#D1D5DB]"></span>
                    <span class="w-2 h-2 rounded-full bg-[#D1D5DB]"></span>
                  </div>
                  <span class="text-[10px] text-[#8A909A] font-mono truncate max-w-[130px]">
                    satuundangan.id/demo/{{ item.slug }}
                  </span>
                  <span class="text-[10px] text-emerald-600 font-medium flex items-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Live
                  </span>
                </div>

                <div class="relative w-full flex-1 overflow-hidden bg-white">
                  <img
                    :src="resolveImageUrl(item.thumbnailUrl || item.previewUrl, item)"
                    :alt="item.name"
                    class="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                    width="360"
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

                  <!-- Hover Overlay -->
                  <div
                    class="absolute inset-0 bg-[#111315]/45 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 z-20"
                  >
                    <button
                      type="button"
                      @click.stop="openTemplate(item.id)"
                      class="bg-[#111315] hover:bg-[#2563EB] text-white px-4 py-2 rounded-full font-medium text-xs transition-colors cursor-pointer"
                    >
                      Pilih Tema
                    </button>
                    <a
                      :href="'/demo/' + item.slug"
                      target="_blank"
                      @click.stop
                      class="bg-white hover:bg-[#F7F8FA] text-[#111315] px-4 py-2 rounded-full font-medium text-xs transition-colors"
                    >
                      Demo
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <!-- Card Metadata -->
            <div class="p-6 flex flex-col flex-1">
              <div class="flex justify-between items-start gap-2 mb-2">
                <h3
                  class="font-display font-medium text-lg text-[#111315] group-hover:text-[#2563EB] transition-colors truncate"
                >
                  {{ item.name }}
                </h3>
                <span
                  class="text-[11px] font-medium text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE]/60 px-2.5 py-0.5 rounded-full shrink-0"
                >
                  Coba Gratis
                </span>
              </div>

              <p class="text-xs sm:text-[13px] text-[#6B7280] line-clamp-2 mb-5 flex-1 leading-relaxed">
                {{ item.description }}
              </p>

              <div class="flex items-center justify-between text-xs text-[#6B7280] mb-5 pt-3 border-t border-[#F0F2F5]">
                <span>{{ item.sections?.length || 0 }} Bagian Lengkap</span>
                <div class="flex gap-1.5">
                  <span
                    v-for="color in (item.paletteColors || []).slice(0, 3)"
                    :key="color"
                    class="w-3 h-3 rounded-full border border-[#EAECEF]"
                    :style="{ backgroundColor: color }"
                  ></span>
                </div>
              </div>

              <div class="flex gap-2.5 mt-auto">
                <button
                  type="button"
                  @click="openTemplate(item.id)"
                  class="flex-[2] bg-[#111315] hover:bg-[#2563EB] text-white py-2.5 px-4 rounded-full text-xs sm:text-[13px] font-medium transition-colors cursor-pointer"
                >
                  Gunakan Template
                </button>
                <a
                  :href="'/demo/' + item.slug"
                  target="_blank"
                  class="flex-1 bg-white border border-[#EAECEF] hover:border-[#111315] text-[#111315] py-2.5 px-3 rounded-full text-xs sm:text-[13px] font-medium transition-colors text-center"
                >
                  Demo
                </a>
              </div>
            </div>
          </div>
        </div>

        <div class="text-center mt-10 sm:mt-12">
          <button
            type="button"
            @click="showModal = true"
            class="inline-flex items-center gap-2 px-7 py-3 rounded-full font-medium text-sm bg-white border border-[#EAECEF] hover:border-[#111315] text-[#111315] transition-colors cursor-pointer"
          >
            <span>Lihat Semua {{ templates.length || 35 }} Template</span>
            <i class="pi pi-arrow-right text-xs" aria-hidden="true"></i>
          </button>
        </div>

        <!-- Calm Reassurance Strip -->
        <div
          class="mt-8 py-3.5 px-6 rounded-2xl bg-white border border-[#EAECEF] max-w-2xl mx-auto flex flex-wrap items-center justify-center gap-y-2 gap-x-5 text-xs text-[#6B7280]"
        >
          <span class="flex items-center gap-1.5">
            <i class="pi pi-check-circle text-[#2563EB]" aria-hidden="true"></i> Bebas coba &amp; edit gratis
          </span>
          <span class="text-[#D1D5DB] hidden sm:inline">•</span>
          <span class="flex items-center gap-1.5">
            <i class="pi pi-mobile text-[#2563EB]" aria-hidden="true"></i> Preview instan di HP &amp; laptop
          </span>
          <span class="text-[#D1D5DB] hidden sm:inline">•</span>
          <span class="flex items-center gap-1.5">
            <i class="pi pi-shield text-[#2563EB]" aria-hidden="true"></i> Bayar hanya saat siap sebar
          </span>
        </div>
      </div>
    </section>

    <!-- Transparent Pricing Section (#pricing) -->
    <section
      id="pricing"
      ref="pricingSectionRef"
      class="bg-white py-16 sm:py-24 px-5 sm:px-6 border-t border-[#EAECEF] scroll-mt-20"
    >
      <div class="max-w-[1200px] mx-auto">
        <div data-pricing-head class="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <p class="text-xs font-medium text-[#2563EB] tracking-tight mb-3">
            Paket &amp; Harga Transparan
          </p>
          <h2
            class="font-display font-medium text-[30px] sm:text-[42px] leading-[1.12] tracking-[-0.03em] text-[#111315] mb-3"
          >
            Sekali bayar, aktif setahun penuh.
          </h2>
          <p class="text-[#6B7280] text-sm sm:text-base leading-relaxed">
            Tidak ada biaya langganan bulanan. Desain undanganmu sepuasnya terlebih dahulu, bayar
            hanya saat ingin mempublikasikan tautan tamu.
          </p>
        </div>

        <!-- 3 Pricing Tier Cards -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch max-w-xl mx-auto lg:max-w-none">
          <div
            v-for="plan in pricingPlans"
            :key="plan.id"
            data-pricing-card
            :data-pricing-highlighted="plan.highlighted ? 'true' : undefined"
            :class="[
              'rounded-[28px] p-7 sm:p-8 flex flex-col transition-all duration-200 relative',
              plan.highlighted
                ? 'bg-white border-2 border-[#2563EB] shadow-[0_24px_50px_-20px_rgba(37,99,235,0.2)]'
                : 'bg-[#F7F8FA] border border-[#EAECEF] hover:border-[#D3D8E0]',
              selectedPlan === plan.id && !plan.highlighted ? 'ring-2 ring-[#111315]' : '',
            ]"
          >
            <div
              v-if="plan.highlighted"
              class="absolute -top-3.5 left-7 bg-[#2563EB] text-white text-[11px] font-semibold px-3.5 py-1 rounded-full"
            >
              Paling Populer
            </div>

            <div class="mb-6">
              <div class="flex items-center justify-between gap-2 mb-1.5">
                <h3 class="font-display font-medium text-xl text-[#111315]">{{ plan.name }}</h3>
                <span
                  class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-orange-50 text-[#EA724E] tabular-nums"
                >
                  Hemat {{ plan.discount }}
                </span>
              </div>
              <p class="text-xs sm:text-[13px] text-[#6B7280]">{{ plan.tagline }}</p>
            </div>

            <div class="mb-6 pb-6 border-b border-[#EAECEF]">
              <p class="text-xs text-[#8A909A] line-through tabular-nums">
                {{ plan.originalPrice }}
              </p>
              <div class="flex items-baseline gap-1.5 mt-1">
                <span
                  class="font-display font-semibold text-3xl sm:text-4xl text-[#111315] tracking-[-0.03em] tabular-nums"
                >
                  {{ plan.price }}
                </span>
                <span class="text-xs text-[#6B7280]">/ 365+1 hari</span>
              </div>
            </div>

            <ul class="space-y-3 mb-8 flex-1">
              <li
                v-for="(feat, idx) in plan.features"
                :key="idx"
                class="flex items-start gap-2.5 text-xs sm:text-[13px]"
              >
                <i
                  :class="[
                    'pi mt-0.5 shrink-0 text-xs',
                    feat.included ? 'pi-check text-[#2563EB]' : 'pi-minus text-[#C0C5CE]',
                  ]"
                  aria-hidden="true"
                ></i>
                <div :class="feat.included ? 'text-[#111315]' : 'text-[#8A909A] line-through'">
                  <span>{{ feat.label }}</span>
                  <span
                    v-if="!feat.included && feat.unavailableNote"
                    class="ml-1.5 text-[10px] font-medium text-[#6B7280] bg-white border border-[#EAECEF] px-1.5 py-0.5 rounded not-italic no-underline inline-block align-middle"
                  >
                    {{ feat.unavailableNote }}
                  </span>
                </div>
              </li>
            </ul>

            <button
              type="button"
              @click.stop="choosePlan(plan.id)"
              :class="[
                'w-full py-3 rounded-full font-medium text-sm transition-colors cursor-pointer',
                plan.highlighted
                  ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                  : 'bg-[#111315] hover:bg-[#2563EB] text-white',
              ]"
            >
              Mulai Buat Undangan
            </button>
            <p class="text-[11px] text-center text-[#6B7280] mt-3">
              Coba edit gratis • Bayar saat siap sebar
            </p>
          </div>
        </div>

        <!-- Monochrome Payment Partners Grid -->
        <div class="mt-14 pt-10 border-t border-[#EAECEF] text-center">
          <p class="text-xs font-medium text-[#6B7280] mb-5">
            Pembayaran Aman &amp; Aktivasi Instan via Midtrans (Berizin Resmi Bank Indonesia)
          </p>
          <div class="flex flex-wrap items-center justify-center gap-2.5 max-w-3xl mx-auto">
            <span
              v-for="method in ['QRIS', 'BCA', 'Mandiri', 'BNI', 'BRI', 'GoPay', 'OVO', 'ShopeePay']"
              :key="method"
              data-payment-chip
              class="px-3.5 py-1.5 bg-[#F7F8FA] rounded-full border border-[#EAECEF] text-xs font-semibold text-[#111315]"
            >
              {{ method }}
            </span>
          </div>
          <div class="flex flex-wrap items-center justify-center gap-6 mt-6 text-xs text-[#6B7280]">
            <span class="flex items-center gap-1.5">
              <i class="pi pi-lock text-[#2563EB]" aria-hidden="true"></i> Enkripsi SSL 256-bit
            </span>
            <span class="flex items-center gap-1.5">
              <i class="pi pi-bolt text-[#2563EB]" aria-hidden="true"></i> Aktivasi Otomatis Real-time
            </span>
            <span class="flex items-center gap-1.5">
              <i class="pi pi-headphones text-[#2563EB]" aria-hidden="true"></i> CS WhatsApp Siap Bantu
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials Section -->
    <section id="testimonials" class="bg-[#F7F8FA] py-16 sm:py-24 px-5 sm:px-6 border-t border-[#EAECEF]">
      <div class="max-w-[1200px] mx-auto">
        <div class="text-center max-w-xl mx-auto mb-12">
          <p class="text-xs font-medium text-[#2563EB] tracking-tight mb-3">
            Ulasan Pasangan
          </p>
          <h2
            class="font-display font-medium text-[30px] sm:text-[40px] leading-[1.12] tracking-[-0.03em] text-[#111315]"
          >
            Cerita bahagia mereka.
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="item in testimonials"
            :key="item.id"
            class="bg-white rounded-[24px] p-7 border border-[#EAECEF] flex flex-col justify-between"
          >
            <div>
              <div class="flex items-center gap-1 text-[#EA724E] text-xs mb-4">
                <i v-for="star in 5" :key="star" class="pi pi-star-fill text-[11px]" aria-hidden="true"></i>
              </div>
              <p class="text-[#111315] text-sm leading-relaxed">
                "{{ item.text }}"
              </p>
            </div>
            <div class="flex items-center gap-3.5 border-t border-[#F0F2F5] pt-5 mt-6">
              <img
                :src="item.avatar"
                :alt="item.name"
                class="w-11 h-11 rounded-full object-cover border border-[#EAECEF]"
                width="44"
                height="44"
                loading="lazy"
                decoding="async"
              />
              <div>
                <h3 class="text-sm font-semibold text-[#111315]">{{ item.name }}</h3>
                <p class="text-xs text-[#6B7280]">{{ item.role }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Editorial Blog & Wedding Guides (Outcrowd Numbered 01 / 02 / 03 Rows) -->
    <EditorialBlogSection :articles="articles" />

    <!-- FAQ Section -->
    <FaqSection />

    <!-- Minimalist Custom Theme CTA Card -->
    <section
      ref="customCtaSectionRef"
      class="bg-white py-14 sm:py-20 px-5 sm:px-6 border-t border-[#EAECEF]"
    >
      <div
        data-custom-cta-card
        class="max-w-[1200px] mx-auto bg-[#111315] text-white rounded-[28px] sm:rounded-[36px] p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8"
      >
        <div class="max-w-xl">
          <p class="text-xs font-medium text-[#60A5FA] tracking-tight mb-3">
            Layanan Desain Kustom
          </p>
          <h2
            class="font-display font-medium text-2xl sm:text-4xl leading-[1.15] tracking-[-0.03em] text-white mb-3"
          >
            Punya konsep acara khusus di luar katalog?
          </h2>
          <p class="text-sm sm:text-base text-white/75 leading-relaxed">
            Konsultasikan tema custom bersama tim desainer SatuUndangan agar selaras dengan
            dekorasi pernikahanmu.
          </p>
        </div>

        <a
          href="https://wa.me/6285121266550?text=Halo%20SatuUndangan%2C%20saya%20ingin%20request%20desain%20undangan%20custom"
          target="_blank"
          class="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-7 py-3.5 rounded-full text-sm font-medium transition-colors inline-flex items-center gap-2 shrink-0 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
        >
          <i class="pi pi-whatsapp text-sm" aria-hidden="true"></i>
          <span>Diskusi via WhatsApp</span>
        </a>
      </div>
    </section>
    </main>

    <Footer />

    <!-- Modal Pilih Template -->
    <Transition :css="false" @enter="modalEnter" @leave="modalLeave">
      <div
        v-if="showModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="template-modal-title"
        class="fixed inset-0 z-50 bg-[#111315]/55 backdrop-blur-sm flex items-center justify-center md:p-6 overflow-hidden"
        @click="showModal = false"
      >
        <div
          data-motion-modal-panel
          class="bg-white md:rounded-[28px] w-full max-w-6xl h-[100dvh] md:h-[85vh] md:max-h-[85vh] overflow-hidden shadow-2xl border border-[#EAECEF] flex flex-col md:flex-row relative"
          @click.stop
        >
        <!-- Sidebar Filter (Desktop) -->
        <aside class="w-64 bg-[#F7F8FA] border-r border-[#EAECEF] p-6 hidden md:flex flex-col">
          <h3 class="font-display font-medium text-base text-[#111315] mb-6">Filter Desain</h3>
          <div class="flex-1 overflow-y-auto pr-1 custom-scrollbar">
            <div class="mb-6">
              <p class="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-3">
                Kategori Gaya
              </p>
              <ul class="space-y-1">
                <li
                  v-for="cat in modalStyleCategories"
                  :key="cat.id"
                  @click="selectedCategory = cat.id"
                  :class="[
                    'cursor-pointer px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-medium transition-all flex justify-between items-center',
                    selectedCategory === cat.id
                      ? 'bg-white text-[#111315] border border-[#EAECEF] font-semibold shadow-2xs'
                      : cat.count === 0
                        ? 'text-[#9CA3AF]'
                        : 'text-[#6B7280] hover:bg-white/60 hover:text-[#111315]',
                  ]"
                >
                  <span>{{ cat.label }}</span>
                  <span
                    v-if="selectedCategory === cat.id"
                    class="w-1.5 h-1.5 rounded-full bg-[#2563EB]"
                  ></span>
                </li>
              </ul>
            </div>

            <div>
              <p class="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-3">
                Paket
              </p>
              <ul class="space-y-1">
                <li
                  v-for="pkg in modalPackageCategories"
                  :key="pkg.id"
                  @click="selectedTier = pkg.id"
                  :class="[
                    'cursor-pointer px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-medium transition-all flex justify-between items-center',
                    selectedTier === pkg.id
                      ? 'bg-white text-[#111315] border border-[#EAECEF] font-semibold shadow-2xs'
                      : pkg.count === 0
                        ? 'text-[#9CA3AF]'
                        : 'text-[#6B7280] hover:bg-white/60 hover:text-[#111315]',
                  ]"
                >
                  <span>{{ pkg.label }}</span>
                  <span
                    v-if="selectedTier === pkg.id"
                    class="w-1.5 h-1.5 rounded-full bg-[#2563EB]"
                  ></span>
                </li>
              </ul>
            </div>
          </div>
        </aside>

        <!-- Main Modal Body -->
        <div class="flex-1 flex flex-col min-w-0 min-h-0 bg-white relative">
          <!-- Modal Header -->
          <div
            class="shrink-0 p-4 sm:p-5 border-b border-[#EAECEF] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white z-20"
          >
            <div class="flex items-center justify-between">
              <div>
                <h3
                  id="template-modal-title"
                  class="font-display text-lg sm:text-xl font-medium text-[#111315]"
                >
                  Pilih Template
                </h3>
                <p class="text-xs text-[#6B7280] hidden sm:block">
                  Pilih desain terbaik untuk acaramu ({{ modalFilteredTemplates.length }} pilihan).
                </p>
              </div>
              <button
                type="button"
                @click="showModal = false"
                class="sm:hidden w-8 h-8 rounded-full bg-[#F7F8FA] border border-[#EAECEF] flex items-center justify-center text-[#6B7280] hover:text-[#111315]"
                aria-label="Tutup modal"
              >
                <i class="pi pi-times text-xs" aria-hidden="true"></i>
              </button>
            </div>

            <div class="flex items-center gap-2 flex-1 sm:max-w-xs sm:ml-auto">
              <div class="relative w-full">
                <i
                  class="pi pi-search absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A909A] text-xs pointer-events-none"
                  aria-hidden="true"
                ></i>
                <input
                  v-model="modalSearchQuery"
                  type="text"
                  placeholder="Cari tema, adat, modern..."
                  aria-label="Cari desain dalam modal"
                  class="w-full pl-9 pr-8 py-2 rounded-full bg-[#F7F8FA] border border-[#EAECEF] focus:bg-white focus:border-[#2563EB] text-xs text-[#111315] placeholder:text-[#8A909A] outline-none transition-all"
                />
                <button
                  v-if="modalSearchQuery"
                  type="button"
                  @click="modalSearchQuery = ''"
                  class="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#EAECEF] text-[#6B7280] flex items-center justify-center text-[10px] cursor-pointer"
                  aria-label="Hapus pencarian modal"
                >
                  <i class="pi pi-times" aria-hidden="true"></i>
                </button>
              </div>

              <button
                type="button"
                @click="showModal = false"
                class="hidden sm:flex w-8 h-8 rounded-full bg-[#F7F8FA] border border-[#EAECEF] items-center justify-center text-[#6B7280] hover:text-[#111315] transition shrink-0 cursor-pointer"
                aria-label="Tutup modal"
              >
                <i class="pi pi-times text-xs" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <!-- Mobile Filter Tabs: Gaya & Paket -->
          <div class="shrink-0 md:hidden flex w-full overflow-x-auto p-3 gap-2 border-b border-[#EAECEF] no-scrollbar">
            <button
              v-for="cat in modalStyleCategories"
              :key="cat.id"
              type="button"
              @click="selectedCategory = cat.id"
              :class="[
                'whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors',
                selectedCategory === cat.id
                  ? 'bg-[#111315] text-white border-[#111315]'
                  : 'bg-white text-[#6B7280] border-[#EAECEF]',
              ]"
            >
              {{ cat.label }}
            </button>
          </div>
          <div class="shrink-0 md:hidden flex w-full overflow-x-auto p-3 gap-2 border-b border-[#EAECEF] no-scrollbar">
            <button
              v-for="pkg in modalPackageCategories"
              :key="pkg.id"
              type="button"
              @click="selectedTier = pkg.id"
              :class="[
                'whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors',
                selectedTier === pkg.id
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-white text-[#6B7280] border-[#EAECEF]',
              ]"
            >
              {{ pkg.label }}
            </button>
          </div>

          <!-- Modal Grid -->
          <div class="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 bg-[#F7F8FA] custom-scrollbar">
            <div v-if="loading" class="flex items-center justify-center h-full">
              <i class="pi pi-spin pi-spinner text-[#2563EB] text-3xl" aria-hidden="true"></i>
            </div>
            <div
              v-else-if="modalFilteredTemplates.length > 0"
              class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 pb-4"
            >
              <div
                v-for="item in modalFilteredTemplates"
                :key="item.id"
                :ref="(el) => (templateRefs[item.id] = el)"
                @click="selectTemplate(item.id)"
                :class="[
                  selectedTemplate === item.id
                    ? 'ring-2 ring-[#2563EB] border-[#2563EB]'
                    : 'border-[#EAECEF] hover:border-[#D3D8E0]',
                  'bg-white rounded-2xl overflow-hidden cursor-pointer transition-all duration-200 border flex flex-col group',
                ]"
              >
                <div class="relative aspect-[16/11] bg-[#F5F7FA] border-b border-[#EAECEF]">
                  <div class="absolute inset-2.5 rounded-lg overflow-hidden bg-white border border-[#EAECEF] flex flex-col">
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

                    <div class="absolute bottom-1.5 left-1.5 z-40">
                      <span class="bg-[#111315] text-white font-medium px-2 py-0.5 rounded-full text-[10px]">
                        Coba Gratis
                      </span>
                    </div>

                    <div class="absolute top-1.5 right-1.5 z-50">
                      <a
                        :href="'/demo/' + item.slug"
                        target="_blank"
                        @click.stop
                        class="bg-white hover:bg-[#111315] hover:text-white text-[#111315] px-2.5 py-1 rounded-full text-[10px] font-medium border border-[#EAECEF] inline-flex items-center gap-1 transition-colors"
                      >
                        <i class="pi pi-eye text-[10px]" aria-hidden="true"></i>
                        <span>Demo</span>
                      </a>
                    </div>

                    <div
                      v-if="selectedTemplate === item.id"
                      class="absolute inset-0 bg-[#2563EB]/20 flex items-center justify-center z-30 pointer-events-none"
                    >
                      <div class="bg-[#2563EB] text-white rounded-full w-9 h-9 flex items-center justify-center shadow-lg">
                        <i class="pi pi-check text-sm" aria-hidden="true"></i>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="p-4 flex flex-col flex-1">
                  <h4
                    class="font-display font-medium text-sm line-clamp-1 mb-1"
                    :class="selectedTemplate === item.id ? 'text-[#2563EB]' : 'text-[#111315]'"
                  >
                    {{ item.name }}
                  </h4>
                  <p class="text-[11px] text-[#6B7280] mb-3 line-clamp-2 flex-1 leading-relaxed">
                    {{ item.description }}
                  </p>
                  <div class="flex items-center justify-between pt-3 border-t border-[#F0F2F5] mt-auto text-[11px] text-[#6B7280]">
                    <span class="capitalize">{{ item.category || 'Modern' }}</span>
                    <span v-if="selectedTemplate === item.id" class="font-semibold text-[#2563EB]">
                      Terpilih
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="min-h-[260px] flex flex-col items-center justify-center text-center py-12 px-4">
              <p class="font-display font-medium text-[#111315] text-base">{{ modalEmptyStateTitle }}</p>
              <p class="text-xs text-[#6B7280] max-w-sm mx-auto mt-1 mb-5">
                {{ modalEmptyStateMessage }}
              </p>
              <button
                type="button"
                @click="resetAllFilters"
                class="px-5 py-2 rounded-full bg-[#111315] hover:bg-[#2563EB] text-white font-medium text-xs transition-colors cursor-pointer"
              >
                Reset Semua Filter
              </button>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="shrink-0 p-4 border-t border-[#EAECEF] bg-white flex justify-between items-center z-10">
            <div class="hidden sm:block text-xs">
              <p v-if="selectedTemplate" class="text-[#111315] font-medium">
                Terpilih:
                <span class="font-semibold text-[#2563EB]">
                  {{ templates.find((t) => t.id === selectedTemplate)?.name }}
                </span>
              </p>
              <p v-else class="text-[#8A909A]">Silakan pilih satu template.</p>
            </div>
            <div class="flex gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                @click="showModal = false"
                class="flex-1 sm:flex-none px-5 py-2.5 rounded-full border border-[#EAECEF] text-[#111315] hover:border-[#111315] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                class="flex-1 sm:flex-none px-7 py-2.5 rounded-full bg-[#111315] hover:bg-[#2563EB] text-white text-xs sm:text-sm font-medium disabled:opacity-45 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                :disabled="selectedTemplate === null"
                @click="goToCreate"
              >
                <span>Lanjut Buat</span>
                <i class="pi pi-arrow-right text-xs" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
      </div>
    </Transition>

    <!-- Mobile Sticky Conversion Bar -->
    <aside
      class="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 backdrop-blur-md border-t border-[#EAECEF] px-4 py-3 shadow-[0_-6px_20px_rgba(17,19,21,0.06)] transition-transform duration-300"
      :class="showMobileSticky ? 'translate-y-0' : 'translate-y-full'"
      aria-label="Aksi Cepat Undangan"
    >
      <div class="flex items-center justify-between gap-3 max-w-md mx-auto">
        <div class="flex flex-col">
          <span class="text-[10px] text-[#6B7280] font-medium uppercase tracking-wider">Mulai Sekarang</span>
          <span class="font-display font-semibold text-[#111315] text-sm">Coba Edit Gratis</span>
        </div>
        <button
          type="button"
          @click="handleHeroCreate()"
          class="bg-[#111315] hover:bg-[#2563EB] text-white px-5 py-2.5 rounded-full font-medium text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
        >
          <span>Pilih Desain</span>
          <i class="pi pi-arrow-right text-[10px]" aria-hidden="true"></i>
        </button>
      </div>
    </aside>

    <ExitIntentPromo />
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, reactive, onMounted, onUnmounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Navbar from '@/components/layout/NavbarSection.vue'
import Footer from '@/components/layout/FooterSection.vue'
import HeroSection from '@/components/layout/HeroSection.vue'
import MissionShowcaseSection from '@/components/landing/MissionShowcaseSection.vue'
import ApproachBentoSection from '@/components/landing/ApproachBentoSection.vue'
import MetricsMilestoneSection from '@/components/landing/MetricsMilestoneSection.vue'
import EditorialBlogSection from '@/components/landing/EditorialBlogSection.vue'
import FaqSection from '@/components/landing/FaqSection.vue'
import ExitIntentPromo from '@/components/landing/ExitIntentPromo.vue'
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
import {
  ensureScrollTrigger,
  createLandingMotion,
  revealOnScroll,
  batchRevealCards,
  animateFilteredItems,
  modalEnter,
  modalLeave,
} from '@/utils/landingMotion'

const router = useRouter()
const route = useRoute()
const homeRootRef = ref(null)
const catalogSectionRef = ref(null)
const catalogGridRef = ref(null)
const pricingSectionRef = ref(null)
const customCtaSectionRef = ref(null)
const showModal = ref(false)
const selectedPlan = ref('premium')
let cleanupHomeMotion = null
let hasInitializedCatalog = false

function handleHeroCreate(payload = null) {
  const hint = payload?.coupleHint?.trim()
  if (hint) {
    localStorage.setItem('hero_couple_prefill', hint)
  }
  showModal.value = true
}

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
const selectedCategory = ref('all')
const selectedTier = ref('all')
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
    tagline: 'Lebih profesional & personal tanpa watermark.',
    highlighted: false,
  },
]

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

function formatRupiah(value) {
  return 'Rp ' + Number(value || 0).toLocaleString('id-ID')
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

onMounted(async () => {
  bindHomeMotion()
  await loadTemplates()
  hasInitializedCatalog = true
  await nextTick()
  bindCatalogCards()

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

  try {
    const artRes = await fetchArticles({ limit: 3 })
    const artList =
      artRes?.items ||
      artRes?.data?.items ||
      artRes?.data ||
      artRes?.articles ||
      (Array.isArray(artRes) ? artRes : [])
    articles.value = Array.isArray(artList) ? artList : []
  } catch (e) {
    console.error('Gagal ambil artikel blog:', e)
  }

  await nextTick()
  ensureScrollTrigger()?.refresh?.()

  window.addEventListener('scroll', checkScrollPosition, { passive: true })
  window.addEventListener('keydown', handleEscapeModal)
})

function handleEscapeModal(event) {
  if (event.key === 'Escape' && showModal.value) {
    showModal.value = false
  }
}

function bindHomeMotion() {
  cleanupHomeMotion?.()
  cleanupHomeMotion = createLandingMotion(homeRootRef.value, ({ gsap: g }) => {
    if (catalogSectionRef.value) {
      const cq = g.utils.selector(catalogSectionRef.value)
      revealOnScroll(cq('[data-catalog-head]'), {
        trigger: catalogSectionRef.value,
        start: 'top 92%',
        y: 26,
        stagger: 0.1,
        duration: 0.72,
      })
    }

    if (pricingSectionRef.value) {
      const pq = g.utils.selector(pricingSectionRef.value)
      revealOnScroll(pq('[data-pricing-head]'), {
        trigger: pricingSectionRef.value,
        start: 'top 92%',
        y: 26,
        duration: 0.72,
      })
      revealOnScroll(pq('[data-pricing-card]'), {
        trigger: pq('[data-pricing-card]')[0] || pricingSectionRef.value,
        start: 'top 94%',
        y: 42,
        scale: 0.965,
        stagger: 0.11,
        duration: 0.8,
      })
      revealOnScroll(pq('[data-payment-chip]'), {
        trigger: pq('[data-payment-chip]')[0] || pricingSectionRef.value,
        start: 'top 95%',
        y: 14,
        scale: 0.94,
        stagger: 0.035,
        duration: 0.5,
      })
    }

    if (customCtaSectionRef.value) {
      const ctaCard = customCtaSectionRef.value.querySelector('[data-custom-cta-card]')
      if (ctaCard) {
        revealOnScroll(ctaCard, {
          trigger: customCtaSectionRef.value,
          start: 'top 92%',
          y: 36,
          scale: 0.965,
          duration: 0.82,
        })
      }
    }
  })
}

let catalogBatchTriggers = []
function bindCatalogCards() {
  catalogBatchTriggers.forEach((st) => st?.kill?.())
  catalogBatchTriggers = []
  const cards = catalogGridRef.value?.querySelectorAll('[data-catalog-card]')
  if (cards?.length) {
    catalogBatchTriggers = batchRevealCards(cards, { start: 'top 96%', y: 34, stagger: 0.065 })
  }
}

onUnmounted(() => {
  window.removeEventListener('scroll', checkScrollPosition)
  window.removeEventListener('keydown', handleEscapeModal)
  catalogBatchTriggers.forEach((st) => st?.kill?.())
  catalogBatchTriggers = []
  cleanupHomeMotion?.()
  cleanupHomeMotion = null
})

const showMobileSticky = ref(false)

function checkScrollPosition() {
  const scrollY = window.scrollY
  const documentHeight = document.documentElement.scrollHeight
  const windowHeight = window.innerHeight
  const nearBottom = documentHeight - (scrollY + windowHeight) < 400

  showMobileSticky.value = scrollY > 400 && !nearBottom && !showModal.value
}

const searchQuery = ref('')
const modalSearchQuery = ref('')

const filteredTemplates = computed(() =>
  filterTemplates(templates.value, selectedCategory.value, selectedTier.value, searchQuery.value),
)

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

watch([selectedCategory, selectedTier, searchQuery], async () => {
  if (!hasInitializedCatalog) return
  await nextTick()
  const cards = catalogGridRef.value?.querySelectorAll('[data-catalog-card]')
  if (cards?.length) {
    animateFilteredItems(cards, { y: 16, duration: 0.36, stagger: 0.045 })
  }
})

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
  const baseUrl = import.meta.env.VITE_API_URL.replace('/api', '')
  return `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`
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
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(17, 19, 21, 0.15);
  border-radius: 3px;
}
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
