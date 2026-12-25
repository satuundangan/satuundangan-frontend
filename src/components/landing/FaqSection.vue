<template>
  <section ref="sectionRef" class="bg-[#F7F8FA] py-16 sm:py-24 px-5 sm:px-6 border-t border-[#EAECEF]">
    <div class="max-w-4xl mx-auto">
      <div data-faq-head class="text-center mb-12 sm:mb-14">
        <p class="text-xs font-medium text-[#2563EB] tracking-tight mb-3">
          Bantuan &amp; Informasi
        </p>
        <h2
          class="font-display font-medium text-[30px] sm:text-[42px] leading-[1.12] tracking-[-0.03em] text-[#111315] mb-3"
        >
          Pertanyaan yang sering diajukan.
        </h2>
        <p class="text-[#6B7280] text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
          Jawaban transparan seputar pembuatan undangan digital, masa aktif, hingga metode
          pembayaran.
        </p>
      </div>

      <div ref="faqListRef" class="space-y-3">
        <div
          v-for="(faq, index) in visibleFaqs"
          :key="faq.question"
          data-faq-item
          class="bg-white rounded-2xl overflow-hidden border transition-all duration-200"
          :class="
            isOpen(index)
              ? 'border-[#2563EB]/40 shadow-[0_12px_30px_-14px_rgba(37,99,235,0.16)]'
              : 'border-[#EAECEF] hover:border-[#D3D8E0]'
          "
        >
          <button
            type="button"
            :aria-expanded="isOpen(index)"
            :aria-controls="`faq-panel-${index}`"
            @click="toggle(index)"
            class="w-full px-6 sm:px-7 py-5 text-left flex justify-between items-center gap-4 bg-white hover:bg-[#F7F8FA]/50 transition-colors cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-[-2px]"
          >
            <span
              class="font-display font-medium text-base sm:text-[17px] leading-snug transition-colors"
              :class="isOpen(index) ? 'text-[#2563EB]' : 'text-[#111315] group-hover:text-[#2563EB]'"
            >
              {{ faq.question }}
            </span>
            <span
              class="shrink-0 w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300"
              :class="
                isOpen(index)
                  ? 'rotate-180 bg-[#111315] border-[#111315] text-white'
                  : 'bg-[#F7F8FA] border-[#EAECEF] text-[#111315]'
              "
            >
              <i class="pi pi-chevron-down text-xs" aria-hidden="true"></i>
            </span>
          </button>

          <Transition :css="false" @enter="accordionEnter" @leave="accordionLeave">
            <div
              v-show="isOpen(index)"
              :id="`faq-panel-${index}`"
              class="px-6 sm:px-7 pb-6 pt-0 text-[#6B7280] leading-relaxed bg-white"
            >
              <div class="w-full h-px bg-[#EAECEF] mb-4"></div>
              <div v-html="faq.answer" class="text-sm sm:text-[15px] leading-relaxed"></div>
            </div>
          </Transition>
        </div>
      </div>

      <div v-if="faqs.length > 6" class="text-center mt-8">
        <button
          type="button"
          @click="toggleShowAll"
          class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#EAECEF] hover:border-[#111315] text-xs sm:text-sm font-medium text-[#111315] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2"
        >
          <span>{{ showAllFaqs ? 'Tampilkan Lebih Sedikit' : `Lihat ${faqs.length - 6} Pertanyaan Lainnya` }}</span>
          <i :class="['pi text-[11px]', showAllFaqs ? 'pi-chevron-up' : 'pi-chevron-down']" aria-hidden="true"></i>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import {
  createLandingMotion,
  revealOnScroll,
  animateFilteredItems,
  accordionEnter,
  accordionLeave,
} from '@/utils/landingMotion'

const sectionRef = ref(null)
const faqListRef = ref(null)
const openIndex = ref(null)
const showAllFaqs = ref(false)
const visibleFaqs = computed(() => (showAllFaqs.value ? faqs : faqs.slice(0, 6)))
let cleanupMotion = null

const toggle = (index) => {
  openIndex.value = openIndex.value === index ? null : index
}

const isOpen = (index) => openIndex.value === index

async function toggleShowAll() {
  const expanding = !showAllFaqs.value
  showAllFaqs.value = expanding
  if (!expanding) return
  await nextTick()
  const items = faqListRef.value?.querySelectorAll('[data-faq-item]')
  if (items && items.length > 6) {
    animateFilteredItems([...items].slice(6), { y: 18, duration: 0.42, stagger: 0.05 })
  }
}

onMounted(() => {
  cleanupMotion = createLandingMotion(sectionRef.value, ({ gsap: g, root }) => {
    const q = g.utils.selector(root)

    revealOnScroll(q('[data-faq-head]'), {
      trigger: root,
      start: 'top 92%',
      y: 24,
      duration: 0.72,
    })

    revealOnScroll(q('[data-faq-item]'), {
      trigger: faqListRef.value || root,
      start: 'top 94%',
      y: 22,
      stagger: 0.06,
      duration: 0.62,
    })
  })
})

onBeforeUnmount(() => {
  cleanupMotion?.()
  cleanupMotion = null
})

const faqs = [
  {
    question: 'Bagaimana cara membuat undangan?',
    answer:
      'Cukup pilih template yang kamu suka, isi data pernikahan, upload foto, dan undangan siap dibagikan. Prosesnya cepat, mudah, dan bisa langsung kamu lihat preview-nya.',
  },
  {
    question: 'Kapan saya harus membayar? Apakah bisa coba edit gratis?',
    answer:
      'Kamu bisa <strong>mencoba, mendesain, dan mengedit undangan secara gratis sepuasnya</strong> tanpa perlu memasukkan kartu kredit atau membayar di awal. Kamu hanya perlu membayar saat undangan sudah selesai dibuat dan siap disebarkan ke tamu tercinta.',
  },
  {
    question: 'Apa perbedaan paket Basic, Premium, dan Eksklusif?',
    answer:
      'Semua paket mendapatkan masa aktif 365 + 1 hari (1 tahun), akses seluruh desain template, fitur RSVP, amplop digital, Wedding Planner gratis seumur hidup, dan fitur berbagi undangan lewat WhatsApp per tamu. WhatsApp akan membuka chat dengan pesan yang disiapkan; kamu tetap meninjau dan menekan Kirim sendiri. Bedanya:<br/>• <strong>Basic</strong>: Pilihan hemat untuk acara simpel (galeri hingga 8 foto).<br/>• <strong>Premium (Paling Populer)</strong>: Galeri hingga 20 foto, upload musik MP3 sendiri, tanpa watermark, dan custom subdomain.<br/>• <strong>Eksklusif</strong>: Galeri maksimal 35 foto, tanpa watermark SatuUndangan, dan prioritas customer support.',
  },
  {
    question: 'Apakah bisa diedit setelah disebarkan?',
    answer:
      'Tentu saja. Kamu bisa mengedit informasi undangan kapan saja melalui dashboard, bahkan setelah link disebarkan ke tamu undangan. Perubahan akan langsung terlihat secara real-time.',
  },
  {
    question: 'Berapa lama undangan akan aktif?',
    answer:
      'Undanganmu <strong>aktif selama 365 + 1 hari (1 tahun penuh)</strong> sejak dibuat! Link undangan dan seluruh momen kenangan bahagiamu tetap dapat diakses dengan lancar sebelum hingga sesudah acara.',
  },
  {
    question: 'Bagaimana jika ada kendala saat pembayaran atau aktivasi?',
    answer:
      'Seluruh pembayaran diproses otomatis dan instan melalui payment gateway berizin resmi Bank Indonesia (Midtrans). Jika terjadi kendala jaringan atau butuh bantuan, Customer Support kami siap membantu setiap hari <strong>pukul 08.00 – 21.00 WIB</strong> via WhatsApp resmi atau email dengan jaminan respon cepat (SLA < 15 menit).',
  },
  {
    question: 'Bagaimana cara menyebarkan undangannya?',
    answer:
      'Kamu akan mendapatkan link unik (contoh: <strong>satuundangan.id/romeo-juliet</strong>). Link ini bisa kamu copy dan kirimkan via WhatsApp, Instagram, atau media sosial lainnya. Kamu juga bisa membuat link khusus untuk masing-masing nama tamu.',
  },
  {
    question: 'Apakah ada batasan jumlah tamu yang bisa diundang?',
    answer:
      'Tidak ada batasan jumlah tamu! Kamu bebas menyebarkan link undangan digitalmu ke sebanyak mungkin orang yang kamu mau, ke seluruh dunia tanpa biaya tambahan.',
  },
  {
    question: 'Apakah fitur Wedding Planner & Kalkulator Budget benar-benar gratis?',
    answer:
      'Ya, <strong>100% gratis seumur hidup!</strong> Kamu bisa mengatur target anggaran, mencatat realisasi pos pengeluaran, memantau checklist persiapan pernikahan H-180 s/d Hari H, menyimpan kontak vendor, serta mencetak rundown acara tanpa biaya sepeser pun.',
  },
  {
    question: 'Apakah bisa menambahkan Video Prewedding? Apakah bisa dibuat privat?',
    answer:
      'Bisa banget! Kamu cukup masukkan link video YouTube ke bagian Video Prewedding. Agar video tidak bisa ditonton publik di pencarian YouTube (hanya bisa ditonton lewat undanganmu), kamu cukup atur visibilitas video di YouTube menjadi <strong>"Tidak Publik" (Unlisted)</strong>.',
  },
]
</script>
