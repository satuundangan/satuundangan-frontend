<template>
  <footer
    ref="footerRef"
    class="bg-white border-t border-[#EAECEF] text-[#111315] pt-14 sm:pt-18 pb-10 font-sans"
  >
    <div class="max-w-[1200px] mx-auto px-5 sm:px-6">
      <!-- Non-template 3-column editorial footer: Brand anchor + Tema Pilihan + Layanan & Legal -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-10 border-b border-[#EAECEF] pb-12">
        <!-- Brand Anchor (5 cols) -->
        <div data-footer-col class="md:col-span-5 space-y-5">
          <router-link to="/" class="inline-block focus-visible:outline-2 focus-visible:outline-[#2563EB] rounded-md">
            <BrandLogo variant="light" size="md" />
          </router-link>

          <p class="text-[#6B7280] text-sm leading-relaxed max-w-sm">
            Buat undangan pernikahan digital, kelola daftar tamu, RSVP, amplop QRIS, dan buku tamu
            hari H dari satu tempat.
          </p>

          <div class="flex gap-2.5">
            <a
              href="https://www.instagram.com/satuundangan_official"
              target="_blank"
              class="w-11 h-11 rounded-xl border border-[#EAECEF] bg-[#F7F8FA] flex items-center justify-center text-[#6B7280] hover:bg-[#111315] hover:border-[#111315] hover:text-white transition-colors"
              aria-label="Instagram"
            >
              <i class="pi pi-instagram text-sm" aria-hidden="true"></i>
            </a>
            <a
              href="https://www.tiktok.com/@satuundangan.id"
              target="_blank"
              class="w-11 h-11 rounded-xl border border-[#EAECEF] bg-[#F7F8FA] flex items-center justify-center text-[#6B7280] hover:bg-[#111315] hover:border-[#111315] hover:text-white transition-colors"
              aria-label="TikTok"
            >
              <i class="pi pi-tiktok text-sm" aria-hidden="true"></i>
            </a>
            <a
              href="https://wa.me/6285121266550?text=Halo%20SatuUndangan%2C%20saya%20ingin%20tanya%20tentang%20undangan%20digital"
              target="_blank"
              class="w-11 h-11 rounded-xl border border-[#EAECEF] bg-[#F7F8FA] flex items-center justify-center text-[#6B7280] hover:bg-[#2563EB] hover:border-[#2563EB] hover:text-white transition-colors"
              aria-label="WhatsApp"
            >
              <i class="pi pi-whatsapp text-sm" aria-hidden="true"></i>
            </a>
          </div>
        </div>

        <!-- Tema Budaya & Gaya (4 cols) -->
        <div data-footer-col class="md:col-span-4">
          <h3 class="font-display font-semibold text-sm text-[#111315] mb-4 tracking-tight">
            Tema Pilihan
          </h3>
          <ul class="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-[#6B7280]">
            <li><router-link to="/tema/undangan-digital-adat-jawa" class="hover:text-[#2563EB] transition-colors">Adat Jawa</router-link></li>
            <li><router-link to="/tema/undangan-digital-adat-sunda" class="hover:text-[#2563EB] transition-colors">Adat Sunda</router-link></li>
            <li><router-link to="/tema/undangan-digital-adat-minang" class="hover:text-[#2563EB] transition-colors">Adat Minang</router-link></li>
            <li><router-link to="/tema/undangan-digital-adat-betawi" class="hover:text-[#2563EB] transition-colors">Adat Betawi</router-link></li>
            <li><router-link to="/tema/undangan-digital-adat-bali" class="hover:text-[#2563EB] transition-colors">Adat Bali</router-link></li>
            <li><router-link to="/tema/undangan-digital-adat-batak" class="hover:text-[#2563EB] transition-colors">Adat Batak</router-link></li>
            <li><router-link to="/tema/undangan-digital-islami" class="hover:text-[#2563EB] transition-colors">Islami &amp; Syar'i</router-link></li>
            <li><router-link to="/tema/undangan-digital-modern-minimalis" class="hover:text-[#2563EB] transition-colors">Modern Minimalis</router-link></li>
            <li><router-link to="/tema/undangan-digital-quiet-luxury" class="hover:text-[#2563EB] transition-colors">Quiet Luxury</router-link></li>
          </ul>
        </div>

        <!-- Layanan & Legal (3 cols) -->
        <div data-footer-col class="md:col-span-3">
          <h3 class="font-display font-semibold text-sm text-[#111315] mb-4 tracking-tight">
            Layanan &amp; Info
          </h3>
          <ul class="space-y-2.5 text-sm text-[#6B7280]">
            <li><router-link to="/create" class="hover:text-[#2563EB] transition-colors">Buat Undangan</router-link></li>
            <li><router-link to="/templates" class="hover:text-[#2563EB] transition-colors">Katalog Desain</router-link></li>
            <li><router-link to="/wedding-planner" class="hover:text-[#2563EB] transition-colors">Wedding Planner Gratis</router-link></li>
            <li><router-link to="/tools/love-calculator" class="hover:text-[#2563EB] transition-colors">Kalkulator Cinta &amp; Weton</router-link></li>
            <li><router-link to="/blog" class="hover:text-[#2563EB] transition-colors">Blog &amp; Tips</router-link></li>
            <li><router-link to="/tentang-kami" class="hover:text-[#2563EB] transition-colors">Tentang Kami</router-link></li>
            <li><router-link to="/terms" class="hover:text-[#2563EB] transition-colors">Syarat &amp; Ketentuan</router-link></li>
            <li><router-link to="/privacy" class="hover:text-[#2563EB] transition-colors">Kebijakan Privasi</router-link></li>
          </ul>
        </div>
      </div>

      <div class="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-[#6B7280]">
        <p>© 2026 SatuUndangan.id. All rights reserved.</p>
        <p>Dirancang di Indonesia untuk merayakan hari bahagiamu.</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import BrandLogo from '@/components/landing/BrandLogo.vue'
import { createLandingMotion, revealOnScroll } from '@/utils/landingMotion'

const footerRef = ref(null)
let cleanupMotion = null

onMounted(() => {
  cleanupMotion = createLandingMotion(footerRef.value, ({ gsap: g, root }) => {
    const q = g.utils.selector(root)
    revealOnScroll(q('[data-footer-col]'), {
      trigger: root,
      start: 'top 95%',
      y: 22,
      stagger: 0.08,
      duration: 0.65,
    })
  })
})

onBeforeUnmount(() => {
  cleanupMotion?.()
  cleanupMotion = null
})
</script>
