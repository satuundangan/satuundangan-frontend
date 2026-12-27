<template>
  <div class="min-h-screen bg-[#FAF7F2] text-[#111315] font-sans">
    <Navbar />

    <main class="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-20 space-y-12">
      <!-- Editorial Header -->
      <header class="space-y-4 text-center max-w-2xl mx-auto">
        <nav aria-label="Breadcrumb" class="flex items-center justify-center gap-2 text-xs text-slate-600">
          <router-link to="/" class="hover:text-slate-900 underline-offset-4 hover:underline">
            Beranda
          </router-link>
          <span aria-hidden="true">/</span>
          <router-link
            to="/tools/love-calculator"
            class="hover:text-slate-900 underline-offset-4 hover:underline"
          >
            Kalkulator Cinta
          </router-link>
          <span aria-hidden="true">/</span>
          <span class="font-semibold text-slate-900">Kalkulator Weton Jodoh</span>
        </nav>

        <h1 class="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#111315] tracking-tight leading-tight">
          Kalkulator Weton Jodoh Primbon Jawa
        </h1>
        <p class="text-sm sm:text-base text-slate-600 leading-relaxed">
          Hitung kecocokan weton berdasarkan tanggal lahir Masehi dan jumlah neptu Hari (Saptawara) serta Pasaran (Pancawara) menurut pembagian 8 Primbon Jawa, gratis langsung di browser.
        </p>
      </header>

      <!-- Main Weton Calculator Card -->
      <section
        aria-labelledby="weton-form-heading"
        class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm space-y-6"
      >
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-4">
          <div>
            <h2 id="weton-form-heading" class="font-serif text-xl sm:text-2xl font-bold text-slate-900">
              Masukkan Tanggal Lahir Pasangan
            </h2>
            <p class="text-xs sm:text-sm text-slate-600">
              Nama bersifat opsional. Sistem otomatis menentukan hari lahir, pasaran Jawa, dan nilai neptu kalian.
            </p>
          </div>
          <router-link
            to="/tools/love-calculator"
            class="text-xs font-bold text-blue-700 hover:text-blue-800 underline underline-offset-4 shrink-0"
          >
            Cek kecocokan nama &amp; zodiak
          </router-link>
        </div>

        <form @submit.prevent="calculateWeton" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Groom Input Group -->
            <div class="rounded-2xl bg-[#FAF7F2] border border-stone-200 p-4 sm:p-5 space-y-4">
              <h3 class="text-sm font-bold text-slate-900">Calon Mempelai Pria</h3>
              <div class="space-y-1.5">
                <label for="weton-groom-name" class="block text-xs font-semibold text-slate-700">
                  Nama Panggilan (Opsional)
                </label>
                <input
                  id="weton-groom-name"
                  v-model="form.groomName"
                  type="text"
                  maxlength="40"
                  placeholder="Contoh: Arya"
                  class="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/30"
                />
              </div>
              <div class="space-y-1.5">
                <label for="weton-groom-dob" class="block text-xs font-semibold text-slate-700">
                  Tanggal Lahir Pria <span class="text-rose-700">*</span>
                </label>
                <input
                  id="weton-groom-dob"
                  v-model="form.groomDob"
                  type="date"
                  required
                  class="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-slate-900 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/30"
                />
              </div>
            </div>

            <!-- Bride Input Group -->
            <div class="rounded-2xl bg-[#FAF7F2] border border-stone-200 p-4 sm:p-5 space-y-4">
              <h3 class="text-sm font-bold text-slate-900">Calon Mempelai Wanita</h3>
              <div class="space-y-1.5">
                <label for="weton-bride-name" class="block text-xs font-semibold text-slate-700">
                  Nama Panggilan (Opsional)
                </label>
                <input
                  id="weton-bride-name"
                  v-model="form.brideName"
                  type="text"
                  maxlength="40"
                  placeholder="Contoh: Sekar"
                  class="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/30"
                />
              </div>
              <div class="space-y-1.5">
                <label for="weton-bride-dob" class="block text-xs font-semibold text-slate-700">
                  Tanggal Lahir Wanita <span class="text-rose-700">*</span>
                </label>
                <input
                  id="weton-bride-dob"
                  v-model="form.brideDob"
                  type="date"
                  required
                  class="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-sm text-slate-900 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/30"
                />
              </div>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            <div class="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span>Coba contoh cepat:</span>
              <button
                type="button"
                @click="fillSample('Arya', '1997-08-14', 'Sekar', '1999-05-02')"
                class="min-h-[36px] px-3 py-1.5 rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 text-slate-800 font-semibold cursor-pointer"
              >
                Arya &amp; Sekar
              </button>
              <button
                type="button"
                @click="fillSample('Raka', '1996-11-22', 'Nadia', '1998-03-18')"
                class="min-h-[36px] px-3 py-1.5 rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 text-slate-800 font-semibold cursor-pointer"
              >
                Raka &amp; Nadia
              </button>
            </div>

            <button
              type="submit"
              :disabled="!form.groomDob || !form.brideDob || isCalculating"
              class="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-xl bg-[#111315] hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm transition-colors cursor-pointer"
            >
              {{ isCalculating ? 'Menghitung Neptu...' : 'Hitung Kecocokan Weton' }}
            </button>
          </div>
        </form>

        <!-- Result Block -->
        <div
          v-if="result"
          id="weton-dedicated-result"
          class="pt-6 border-t border-stone-200 space-y-6"
          aria-live="polite"
        >
          <div class="text-center space-y-1">
            <p class="text-xs font-bold uppercase tracking-wider text-amber-800">
              Hasil Perhitungan Primbon Jawa
            </p>
            <h3 class="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
              {{ result.groomName }} &amp; {{ result.brideName }}
            </h3>
          </div>

          <!-- Two Person Neptu Breakdown -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="rounded-2xl border border-stone-200 bg-[#FAF7F2] p-4 space-y-2">
              <div class="flex items-center justify-between text-xs text-slate-600">
                <span class="font-bold text-slate-900">{{ result.groomName }}</span>
                <span>{{ result.groom.dateFormatted }}</span>
              </div>
              <div class="flex items-baseline justify-between gap-2">
                <span class="font-serif text-xl font-bold text-slate-900">
                  {{ result.groom.wetonName }}
                </span>
                <span class="text-sm font-extrabold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-lg">
                  Neptu {{ result.groom.neptu }}
                </span>
              </div>
              <p class="text-xs text-slate-600">
                Hari {{ result.groom.dino.name }} ({{ result.groom.dino.neptu }}) + Pasaran {{ result.groom.pasaran.name }} ({{ result.groom.pasaran.neptu }}). {{ result.groom.pasaran.meaning }}
              </p>
            </div>

            <div class="rounded-2xl border border-stone-200 bg-[#FAF7F2] p-4 space-y-2">
              <div class="flex items-center justify-between text-xs text-slate-600">
                <span class="font-bold text-slate-900">{{ result.brideName }}</span>
                <span>{{ result.bride.dateFormatted }}</span>
              </div>
              <div class="flex items-baseline justify-between gap-2">
                <span class="font-serif text-xl font-bold text-slate-900">
                  {{ result.bride.wetonName }}
                </span>
                <span class="text-sm font-extrabold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-lg">
                  Neptu {{ result.bride.neptu }}
                </span>
              </div>
              <p class="text-xs text-slate-600">
                Hari {{ result.bride.dino.name }} ({{ result.bride.dino.neptu }}) + Pasaran {{ result.bride.pasaran.name }} ({{ result.bride.pasaran.neptu }}). {{ result.bride.pasaran.meaning }}
              </p>
            </div>
          </div>

          <!-- Modulo 8 Summary Banner -->
          <div class="rounded-2xl bg-[#111315] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="space-y-1">
              <p class="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Rumus Pembagian 8 Primbon
              </p>
              <p class="text-sm sm:text-base text-stone-200">
                Neptu {{ result.groom.neptu }} + {{ result.bride.neptu }} = <strong class="text-white">{{ result.totalNeptu }}</strong>. Dibagi 8 menyisakan angka <strong class="text-amber-300">{{ result.category.remainder }} ({{ result.category.name }})</strong>.
              </p>
            </div>
            <div class="flex items-center gap-4 shrink-0">
              <div class="text-center">
                <div class="text-xs text-stone-400">Total Neptu</div>
                <div class="text-2xl font-black text-amber-300">{{ result.totalNeptu }}</div>
              </div>
              <div class="h-8 w-px bg-stone-700" aria-hidden="true"></div>
              <div class="text-center">
                <div class="text-xs text-stone-400">Sisa Bagi 8</div>
                <div class="text-2xl font-black text-white">{{ result.category.remainder }}</div>
              </div>
            </div>
          </div>

          <!-- Category Meaning & Modern Wisdom -->
          <div :class="['rounded-2xl border p-5 sm:p-6 space-y-4', result.category.bgClass]">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="space-y-1">
                <span
                  :class="['inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider', result.category.pillClass]"
                >
                  Kategori {{ result.category.name }} (Sisa {{ result.category.remainder }})
                </span>
                <h4 class="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                  {{ result.category.title }}
                </h4>
              </div>
              <div class="text-right">
                <div class="text-xs font-semibold text-slate-600">Harmoni</div>
                <div class="text-2xl font-black text-slate-900">{{ result.category.score }}%</div>
              </div>
            </div>

            <div class="space-y-3 text-sm text-slate-700 leading-relaxed">
              <p>
                <strong class="text-slate-900">Makna Primbon Tradisional:</strong>
                {{ result.category.traditionalMeaning }}
              </p>
              <div class="rounded-xl bg-white border border-stone-200 p-4 space-y-2">
                <p class="font-medium text-slate-800">"{{ result.category.modernWisdom }}"</p>
                <p class="text-xs font-bold text-amber-900">
                  Kunci Hubungan: {{ result.category.keyTakeaway }}
                </p>
              </div>
            </div>
          </div>

          <!-- Share Actions (PNG Card + WA + Copy) -->
          <div class="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              :disabled="isGeneratingCard"
              @click="downloadOrShareCard"
              class="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <i class="fa-solid fa-image" aria-hidden="true"></i>
              <span>
                {{
                  isGeneratingCard
                    ? 'Menyiapkan Kartu...'
                    : cardStatus || 'Bagikan / Unduh Kartu Gambar (IG Story & WA)'
                }}
              </span>
            </button>

            <button
              type="button"
              @click="shareWhatsApp"
              class="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <i class="fa-brands fa-whatsapp text-base" aria-hidden="true"></i>
              <span>Bagikan Teks ke WhatsApp</span>
            </button>

            <button
              type="button"
              @click="copyResult"
              class="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-white hover:bg-stone-100 border border-stone-300 text-slate-800 font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <i
                :class="copied ? 'fa-solid fa-check text-emerald-700' : 'fa-regular fa-copy text-slate-600'"
                aria-hidden="true"
              ></i>
              <span>{{ copied ? 'Tersalin' : 'Salin Hasil' }}</span>
            </button>
          </div>

          <!-- Contextual CTA right below result (SAT-154) -->
          <CalculatorResultCta
            calculator-type="weton"
            :couple-label="`${result.groomName} & ${result.brideName}`"
            :result-context="result.category.name"
          />
        </div>
      </section>

      <!-- Worked Example of Neptu Calculation (SAT-156) -->
      <section
        aria-labelledby="contoh-hitungan-heading"
        class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 space-y-5"
      >
        <div class="space-y-1.5">
          <h2 id="contoh-hitungan-heading" class="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
            Contoh Hitungan Neptu Weton Jodoh Langkah demi Langkah
          </h2>
          <p class="text-sm text-slate-600 leading-relaxed">
            Misalnya calon pria lahir pada <strong>Kamis Legi</strong> dan calon wanita lahir pada <strong>Minggu Pahing</strong>. Begini urutan perhitungan yang dipakai Primbon Jawa:
          </p>
        </div>

        <ol class="space-y-3 text-sm text-slate-700 leading-relaxed list-decimal list-inside">
          <li>
            <strong>Hitung neptu calon pria (Kamis Legi):</strong> Hari Kamis bernilai <strong>8</strong>, pasaran Legi bernilai <strong>5</strong>. Total neptu pria = <code>8 + 5 = 13</code>.
          </li>
          <li>
            <strong>Hitung neptu calon wanita (Minggu Pahing):</strong> Hari Minggu bernilai <strong>5</strong>, pasaran Pahing bernilai <strong>9</strong>. Total neptu wanita = <code>5 + 9 = 14</code>.
          </li>
          <li>
            <strong>Jumlahkan neptu kedua calon pengantin:</strong> <code>13 + 14 = 27</code>.
          </li>
          <li>
            <strong>Bagi total neptu dengan angka 8:</strong> <code>27 dibagi 8 = 3 sisa 3</code>. Sisa <strong>3</strong> masuk ke kategori <strong>Jodoh</strong> (saling melengkapi dan rukun). Jika habis dibagi 8 (sisa 0), maka dibaca sebagai sisa <strong>8 (Pesthi)</strong>.
          </li>
        </ol>
      </section>

      <!-- Neptu Reference Tables -->
      <section
        aria-labelledby="tabel-neptu-heading"
        class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 space-y-6"
      >
        <div class="space-y-1.5">
          <h2 id="tabel-neptu-heading" class="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
            Tabel Nilai Neptu Hari (Saptawara) &amp; Pasaran (Pancawara)
          </h2>
          <p class="text-sm text-slate-600">
            Gunakan tabel ini sebagai acuan cepat saat menghitung neptu kelahiran secara manual.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="overflow-hidden rounded-2xl border border-stone-200">
            <table class="w-full text-left text-sm">
              <thead class="bg-[#111315] text-white text-xs uppercase tracking-wider">
                <tr>
                  <th scope="col" class="px-4 py-3 font-bold">Hari (Dino)</th>
                  <th scope="col" class="px-4 py-3 font-bold text-right">Nilai Neptu</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100">
                <tr v-for="dino in DINO_DATA" :key="dino.name" class="bg-white">
                  <td class="px-4 py-2.5 text-slate-800">{{ dino.name }}</td>
                  <td class="px-4 py-2.5 text-right font-bold text-slate-900">{{ dino.neptu }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="overflow-hidden rounded-2xl border border-stone-200">
            <table class="w-full text-left text-sm">
              <thead class="bg-[#111315] text-white text-xs uppercase tracking-wider">
                <tr>
                  <th scope="col" class="px-4 py-3 font-bold">Pasaran</th>
                  <th scope="col" class="px-4 py-3 font-bold text-right">Nilai Neptu</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100">
                <tr v-for="pasaran in PASARAN_DATA" :key="pasaran.name" class="bg-white">
                  <td class="px-4 py-2.5 text-slate-800">{{ pasaran.name }}</td>
                  <td class="px-4 py-2.5 text-right font-bold text-slate-900">{{ pasaran.neptu }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 8 Primbon Categories Overview -->
        <div class="space-y-3 pt-2">
          <h3 class="font-serif text-xl font-bold text-slate-900">
            Arti 8 Kategori Hasil Weton Jodoh (Sisa 1 sampai 8)
          </h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div
              v-for="cat in categoryList"
              :key="cat.remainder"
              class="rounded-2xl border border-stone-200 bg-[#FAF7F2] p-4 space-y-1.5"
            >
              <div class="text-xs font-extrabold text-amber-900">
                Sisa {{ cat.remainder }} · {{ cat.name }}
              </div>
              <p class="text-xs text-slate-700 leading-relaxed">
                {{ cat.keyTakeaway }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- FAQ Khusus Weton -->
      <section
        aria-labelledby="faq-weton-heading"
        class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 space-y-5"
      >
        <div class="space-y-1">
          <h2 id="faq-weton-heading" class="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
            Pertanyaan yang Sering Ditanyakan soal Weton Jodoh
          </h2>
        </div>

        <div class="space-y-3">
          <div
            v-for="(faq, idx) in wetonFaqs"
            :key="faq.q"
            class="border border-stone-200 rounded-2xl overflow-hidden"
          >
            <button
              type="button"
              :aria-expanded="openFaqIndex === idx ? 'true' : 'false'"
              @click="openFaqIndex = openFaqIndex === idx ? null : idx"
              class="w-full min-h-[48px] px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-slate-900 hover:bg-stone-50 transition-colors cursor-pointer"
            >
              <span>{{ faq.q }}</span>
              <i
                :class="openFaqIndex === idx ? 'fa-solid fa-chevron-up text-slate-700' : 'fa-solid fa-chevron-down text-slate-500'"
                aria-hidden="true"
              ></i>
            </button>
            <div
              v-show="openFaqIndex === idx"
              class="px-5 pb-5 pt-2 text-sm text-slate-700 leading-relaxed border-t border-stone-100 bg-[#FAF7F2]/70"
            >
              {{ faq.a }}
            </div>
          </div>
        </div>

        <div class="pt-4 border-t border-stone-200 space-y-3">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-700">
            Koleksi Tema Undangan Adat &amp; Populer
          </p>
          <div class="flex flex-wrap gap-2">
            <router-link
              v-for="item in themeHubLinks"
              :key="item.to"
              :to="item.to"
              class="inline-flex items-center min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-slate-900 text-xs font-bold transition-colors cursor-pointer"
            >
              {{ item.label }}
            </router-link>
          </div>
        </div>

        <div class="pt-2 flex flex-wrap items-center gap-4 text-xs font-bold text-blue-700">
          <router-link to="/tema/undangan-digital-adat-jawa" class="hover:underline">
            Lihat tema undangan adat Jawa
          </router-link>
          <router-link to="/wedding-planner" class="hover:underline">
            Buka Wedding Planner &amp; Kalkulator Budget
          </router-link>
          <router-link to="/tools/love-calculator" class="hover:underline">
            Kalkulator Nama &amp; Zodiak Pasangan
          </router-link>
        </div>
      </section>
    </main>

    <Footer />
  </div>
</template>

<script setup>
import { ref, reactive, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import Navbar from '@/components/layout/NavbarSection.vue'
import Footer from '@/components/layout/FooterSection.vue'
import CalculatorResultCta from '@/components/tools/CalculatorResultCta.vue'
import { analytics } from '@/api/analytics'
import {
  DINO_DATA,
  PASARAN_DATA,
  PRIMBON_CATEGORIES,
  calculateWetonFromDate,
} from '@/utils/loveCalculator'
import {
  buildCalculatorShareUrl,
  generateCalculatorShareCard,
  shareOrDownloadCalculatorCard,
} from '@/utils/calculatorCardGenerator'

const form = reactive({
  groomName: '',
  groomDob: '',
  brideName: '',
  brideDob: '',
})

const isCalculating = ref(false)
const isGeneratingCard = ref(false)
const cardStatus = ref('')
const copied = ref(false)
const result = ref(null)
const openFaqIndex = ref(0)

const categoryList = computed(() =>
  [1, 2, 3, 4, 5, 6, 7, 8].map((key) => PRIMBON_CATEGORIES[key]),
)

const themeHubLinks = [
  { label: 'Adat Jawa', to: '/tema/undangan-digital-adat-jawa' },
  { label: 'Adat Sunda', to: '/tema/undangan-digital-adat-sunda' },
  { label: 'Adat Minang', to: '/tema/undangan-digital-adat-minang' },
  { label: 'Islami & Syari', to: '/tema/undangan-digital-islami' },
  { label: 'Adat Bali', to: '/tema/undangan-digital-adat-bali' },
  { label: 'Game Pixel Retro', to: '/tema/undangan-digital-game-pixel-retro' },
]

const wetonFaqs = [
  {
    q: 'Bagaimana rumus perhitungan weton jodoh dibagi 8?',
    a: 'Nilai neptu hari lahir (Saptawara) dan pasaran (Pancawara) masing-masing calon pengantin dijumlahkan terlebih dahulu. Total gabungan kedua neptu lalu dibagi 8 untuk mengambil sisa pembagiannya (1 sampai 8, di mana sisa 0 dibaca sebagai 8 atau Pesthi).',
  },
  {
    q: 'Apakah weton yang masuk kategori Pegat, Padu, atau Sujanan berarti tidak boleh menikah?',
    a: 'Tidak. Dalam tradisi Jawa modern, hitungan primbon dipahami sebagai sarana mawas diri agar pasangan lebih sadar pada area yang perlu dijaga, seperti komunikasi, keterbukaan finansial, dan kesabaran bersama.',
  },
  {
    q: 'Bagaimana jika tidak tahu jam lahir, apakah tanggal lahir Masehi saja cukup?',
    a: 'Untuk perhitungan umum, tanggal lahir Masehi sudah cukup menentukan hari dan pasaran Jawa. Catatan penting: dalam kalender Jawa, pergantian hari dimulai saat matahari terbenam (Maghrib), sehingga kelahiran malam hari dapat dicek juga ke hari berikutnya bila ingin membandingkan.',
  },
  {
    q: 'Apakah hasil kalkulator weton ini bisa langsung dibagikan ke pasangan?',
    a: 'Bisa. Setelah menghitung, klik tombol Bagikan / Unduh Kartu Gambar untuk menyimpan kartu hasil siap unggah ke WhatsApp Status atau Instagram Story, atau bagikan ringkasan teks langsung lewat WhatsApp.',
  },
]

function fillSample(gName, gDob, bName, bDob) {
  form.groomName = gName
  form.groomDob = gDob
  form.brideName = bName
  form.brideDob = bDob
  calculateWeton()
}

function calculateWeton() {
  if (!form.groomDob || !form.brideDob) return

  isCalculating.value = true
  cardStatus.value = ''

  const groomWeton = calculateWetonFromDate(form.groomDob)
  const brideWeton = calculateWetonFromDate(form.brideDob)
  if (!groomWeton || !brideWeton) {
    isCalculating.value = false
    return
  }

  const totalNeptu = groomWeton.neptu + brideWeton.neptu
  const remainder = totalNeptu % 8 === 0 ? 8 : totalNeptu % 8
  const category = PRIMBON_CATEGORIES[remainder]

  result.value = {
    groomName: (form.groomName || '').trim() || 'Calon Pria',
    brideName: (form.brideName || '').trim() || 'Calon Wanita',
    groom: groomWeton,
    bride: brideWeton,
    totalNeptu,
    category,
  }
  isCalculating.value = false

  analytics.trackAction('Calculator - Calculated', {
    source: 'kalkulator_weton',
    calculator_type: 'weton',
    weton_category: category.name,
    score_bucket: `${Math.floor(category.score / 10) * 10}s`,
  })

  nextTick(() => {
    const el = document.getElementById('weton-dedicated-result')
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  })
}

async function downloadOrShareCard() {
  if (!result.value || isGeneratingCard.value) return
  isGeneratingCard.value = true
  cardStatus.value = ''
  try {
    const r = result.value
    const shareUrl = buildCalculatorShareUrl({
      type: 'weton',
      channel: 'image_card',
      routePath: '/tools/kalkulator-weton',
    })
    const card = await generateCalculatorShareCard({
      type: 'weton',
      coupleLabel: `${r.groomName} & ${r.brideName}`,
      scoreText: `${r.category.name.toUpperCase()} · ${r.category.score}%`,
      headline: r.category.title,
      subLabel: `Total Neptu ${r.totalNeptu} (Dibagi 8 sisa ${r.category.remainder})`,
      quote: r.category.modernWisdom,
      details: [
        { label: r.groomName, value: `${r.groom.wetonName} (${r.groom.neptu})` },
        { label: r.brideName, value: `${r.bride.wetonName} (${r.bride.neptu})` },
      ],
    })
    const outcome = await shareOrDownloadCalculatorCard({
      ...card,
      title: `Hasil Weton Jodoh ${r.groomName} & ${r.brideName}`,
      text: `Hasil Weton Jodoh kami: ${r.category.name} (Total Neptu ${r.totalNeptu}). Cek weton pasanganmu di SatuUndangan:`,
      url: shareUrl,
    })
    cardStatus.value = outcome === 'shared' ? 'Kartu Dibagikan' : 'Kartu PNG Diunduh'
    analytics.trackAction('Calculator - Shared', {
      source: 'kalkulator_weton',
      calculator_type: 'weton',
      share_channel: 'image_card',
      weton_category: r.category.name,
    })
    setTimeout(() => {
      cardStatus.value = ''
    }, 3000)
  } finally {
    isGeneratingCard.value = false
  }
}

function shareWhatsApp() {
  if (!result.value) return
  const r = result.value
  const shareUrl = buildCalculatorShareUrl({
    type: 'weton',
    channel: 'whatsapp',
    routePath: '/tools/kalkulator-weton',
  })
  const text = `Hasil Hitungan Weton Jodoh Primbon Jawa di SatuUndangan:
- ${r.groomName}: ${r.groom.wetonName} (Neptu ${r.groom.neptu})
- ${r.brideName}: ${r.bride.wetonName} (Neptu ${r.bride.neptu})
Total Neptu: ${r.totalNeptu} (Sisa ${r.category.remainder}: ${r.category.name})

Nasihat: "${r.category.modernWisdom}"

Cek weton jodoh pasanganmu di: ${shareUrl}`
  analytics.trackAction('Calculator - Shared', {
    source: 'kalkulator_weton',
    calculator_type: 'weton',
    share_channel: 'whatsapp',
    weton_category: r.category.name,
  })
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
}

function copyResult() {
  if (!result.value) return
  const r = result.value
  const shareUrl = buildCalculatorShareUrl({
    type: 'weton',
    channel: 'copy',
    routePath: '/tools/kalkulator-weton',
  })
  const text = `Hitungan Weton Jodoh Jawa: ${r.groomName} (${r.groom.wetonName}, Neptu ${r.groom.neptu}) & ${r.brideName} (${r.bride.wetonName}, Neptu ${r.bride.neptu}). Total Neptu ${r.totalNeptu}, sisa ${r.category.remainder}: ${r.category.name}. Cek di ${shareUrl}`
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      copied.value = true
      setTimeout(() => {
        copied.value = false
      }, 2500)
    })
  }
  analytics.trackAction('Calculator - Shared', {
    source: 'kalkulator_weton',
    calculator_type: 'weton',
    share_channel: 'copy',
    weton_category: r.category.name,
  })
}

let jsonLdScriptEl = null
let canonicalLinkEl = null

onMounted(() => {
  document.title = 'Kalkulator Weton Jodoh Primbon Jawa Online Gratis - Satu Undangan'
  const canonicalHref = 'https://www.satuundangan.id/tools/kalkulator-weton'
  canonicalLinkEl = document.querySelector('link[rel="canonical"]')
  if (!canonicalLinkEl) {
    canonicalLinkEl = document.createElement('link')
    canonicalLinkEl.setAttribute('rel', 'canonical')
    document.head.appendChild(canonicalLinkEl)
  }
  canonicalLinkEl.setAttribute('href', canonicalHref)

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: wetonFaqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  }
  jsonLdScriptEl = document.createElement('script')
  jsonLdScriptEl.type = 'application/ld+json'
  jsonLdScriptEl.setAttribute('data-weton-faq-schema', 'true')
  jsonLdScriptEl.textContent = JSON.stringify(faqSchema)
  document.head.appendChild(jsonLdScriptEl)
})

onBeforeUnmount(() => {
  if (jsonLdScriptEl && jsonLdScriptEl.parentNode) {
    jsonLdScriptEl.parentNode.removeChild(jsonLdScriptEl)
  }
})
</script>
