<template>
  <div class="min-h-screen bg-surface relative flex items-center justify-center p-4 sm:p-6 overflow-hidden font-sans selection:bg-cobalt/15 selection:text-cobalt-dark">
    <!-- Ambient Background Blobs & Textures -->
    <div class="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#f1e5d7] blur-3xl opacity-70 pointer-events-none"></div>
    <div class="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-blue-100/60 blur-3xl opacity-70 pointer-events-none"></div>
    
    <!-- Subtle Pattern Texture -->
    <div class="absolute inset-0 opacity-[0.04] pointer-events-none bg-[radial-gradient(#2563EB_1px,transparent_1px)] [background-size:24px_24px]"></div>

    <!-- Main Card Container -->
    <div class="relative w-full max-w-lg bg-white/95 backdrop-blur-md rounded-[2.5rem] border border-border-subtle shadow-[0_20px_50px_rgba(17,19,21,0.08)] p-6 sm:p-10 text-center space-y-6 z-10">
      
      <!-- Top Crest & Monogram Icon -->
      <div class="relative inline-flex items-center justify-center">
        <!-- Outer Glow Ring -->
        <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-blue-50 via-white to-surface border-2 border-cobalt/20 shadow-inner flex items-center justify-center">
          <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-cobalt to-cobalt-dark text-white flex items-center justify-center shadow-lg shadow-cobalt/25">
            <i class="pi pi-lock text-xl sm:text-2xl" aria-hidden="true"></i>
          </div>
        </div>
        <!-- Sparkle Accent -->
        <i class="pi pi-sparkles absolute -top-1 -right-1 text-amber-500 text-sm" aria-hidden="true"></i>
      </div>

      <!-- Pill Badge -->
      <div>
        <span class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cobalt/10 border border-cobalt/20 text-cobalt text-[11px] font-extrabold uppercase tracking-widest">
          <i class="pi pi-lock text-[10px]" aria-hidden="true"></i> Undangan Bersifat Privat
        </span>
      </div>

      <!-- Title & Headline -->
      <div class="space-y-3">
        <h1 class="text-2xl sm:text-3xl font-display font-black text-slate-900 tracking-tight leading-snug">
          Akses Khusus Tamu Undangan
        </h1>
        <div class="w-12 h-0.5 bg-cobalt/30 mx-auto rounded-full"></div>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto font-medium">
          Kedua mempelai melangsungkan perayaan pernikahan secara <span class="font-bold text-slate-800">intimate</span>. Demi kenyamanan dan privasi, undangan ini hanya dapat dibuka melalui <span class="text-cobalt font-bold">tautan personal khusus</span> yang dikirimkan langsung oleh kedua mempelai.
        </p>
      </div>

      <!-- Helpful Advice Box -->
      <div class="bg-surface rounded-2xl p-4 sm:p-5 border border-border-subtle text-left space-y-2">
        <div class="flex items-center gap-2 text-slate-800 font-bold text-xs sm:text-sm">
          <i class="pi pi-whatsapp text-emerald-600 text-base" aria-hidden="true"></i>
          <span>Apakah Anda Tamu Terdaftar?</span>
        </div>
        <p class="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
          Silakan periksa kembali pesan WhatsApp atau SMS dari mempelai. Buka undangan langsung dari tautan berformat khusus yang menyertakan nama atau tiket akses Anda.
        </p>
      </div>

      <!-- Interactive Actions -->
      <div class="space-y-3 pt-2">
        <a
          href="/"
          class="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 hover:from-black hover:to-slate-900 text-white font-bold text-xs sm:text-sm shadow-xl shadow-slate-900/15 transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
        >
          <i class="pi pi-home text-xs" aria-hidden="true"></i>
          <span>Kembali ke Beranda SatuUndangan.id</span>
        </a>
      </div>

      <!-- Viral CRO Footer -->
      <div class="pt-4 border-t border-slate-100 flex flex-col items-center gap-1.5">
        <p class="text-[11px] text-slate-400 font-medium">
          Ingin membuat undangan pernikahan digital privat & elegan seperti ini?
        </p>
        <a
          href="/create"
          class="text-xs font-black text-cobalt hover:text-[#86532d] transition-colors flex items-center gap-1.5"
        >
          <span>Buat Undangan Digital Anda Sekarang</span>
          <i class="pi pi-arrow-right text-[10px]" aria-hidden="true"></i>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  slug: { type: String, default: '' },
})
</script>
