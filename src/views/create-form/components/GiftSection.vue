<template>
  <section class="space-y-8">
    <div class="space-y-2">
      <label class="block text-cobalt font-semibold">Daftar Menu Makanan</label>
      <div v-for="(item, index) in foodList" :key="`food-${index}`" class="flex items-center gap-2">
        <input
          v-model="foodList[index]"
          type="text"
          class="flex-1 rounded-lg border border-gray-300 p-2"
          placeholder="Contoh: Nasi Kebuli"
        />
        <button type="button" class="text-sm text-red-500 hover:underline" @click="emit('remove-food', index)">
          Hapus
        </button>
      </div>
      <button type="button" class="rounded-full bg-cobalt px-4 py-2 text-sm text-white hover:bg-cobalt-dark" @click="emit('add-food')">
        + Tambah Menu
      </button>
    </div>

    <div v-if="sections.gift" class="space-y-6">
      <div class="space-y-2">
        <label class="block text-cobalt font-semibold">Alamat Kirim Kado</label>
        <div v-for="(gift, index) in giftAddresses" :key="`gift-${index}`" class="flex items-center gap-2">
          <input
            v-model="giftAddresses[index]"
            type="text"
            class="flex-1 rounded-lg border border-gray-300 p-2"
            placeholder="Contoh: Jl. Melati No. 99"
          />
          <button type="button" class="text-sm text-red-500 hover:underline" @click="emit('remove-gift', index)">
            Hapus
          </button>
        </div>
        <button type="button" class="rounded-full bg-cobalt px-4 py-2 text-sm text-white hover:bg-cobalt-dark" @click="emit('add-gift')">
          + Tambah Alamat Kado
        </button>
      </div>
    </div>

    <div class="space-y-6">
      <!-- Barcode QRIS Utama (Amplop Digital) - SAT-66 -->
      <div class="space-y-3 rounded-2xl border border-amber-200/80 bg-amber-50/40 p-5">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="flex items-start gap-2.5 min-w-0 flex-1">
            <span class="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 font-bold shrink-0">
              <i class="fa-solid fa-qrcode text-lg"></i>
            </span>
            <div class="min-w-0">
              <h4 class="text-sm font-bold text-gray-800">Barcode QRIS Amplop Digital</h4>
              <p class="text-xs text-gray-500 leading-relaxed">Tamu dapat langsung scan QRIS dari m-banking atau e-wallet tanpa repot salin nomor.</p>
            </div>
          </div>
          <span class="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 uppercase tracking-wider shrink-0">
            Rekomendasi
          </span>
        </div>

        <div v-if="formData.qrisImageUrl || formData.qrisImage" class="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div class="relative group rounded-xl overflow-hidden border border-gray-200 bg-white p-2 shadow-sm">
            <img :src="formData.qrisImageUrl || formData.qrisImage" alt="Barcode QRIS" class="h-44 w-44 object-contain rounded-lg" />
            <div class="absolute inset-0 bg-black/40 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
              <button type="button" @click="emit('qris-crop')" class="px-3 py-1.5 bg-white text-gray-800 rounded-lg text-xs font-bold shadow hover:bg-amber-500 hover:text-white transition-all flex items-center gap-1">
                <i class="fa-solid fa-crop-simple"></i> Potong
              </button>
              <button type="button" @click="emit('remove-qris')" class="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-bold shadow hover:bg-red-600 transition-all flex items-center gap-1">
                <i class="fa-solid fa-trash"></i> Hapus
              </button>
            </div>
          </div>
          <div class="space-y-1.5 text-xs text-gray-600">
            <p class="font-medium text-green-700 flex items-center gap-1.5">
              <i class="fa-solid fa-circle-check text-green-600"></i> Barcode QRIS aktif
            </p>
            <p class="leading-relaxed">Tombol <strong>"Scan QRIS"</strong> akan tampil otomatis pada bagian Amplop Digital di undangan pernikahan Anda.</p>
            <div class="pt-2 flex items-center gap-2">
              <button type="button" @click="emit('qris-crop')" class="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium hover:bg-white bg-white/80 transition-colors">
                Ubah / Potong
              </button>
              <button type="button" @click="emit('remove-qris')" class="px-3 py-1.5 text-red-600 text-xs font-medium hover:underline">
                Hapus QRIS
              </button>
            </div>
          </div>
        </div>

        <div v-else class="pt-1">
          <label class="flex flex-col items-center justify-center border-2 border-dashed border-amber-300/80 hover:border-amber-400 bg-white/70 hover:bg-white rounded-xl p-5 cursor-pointer transition-all text-center">
            <i class="fa-solid fa-cloud-arrow-up text-2xl text-amber-500 mb-2"></i>
            <span class="text-xs font-bold text-gray-700">Pilih gambar barcode QRIS Anda</span>
            <span class="text-[11px] text-gray-400 mt-0.5">PNG, JPG, atau WebP (Maks. 5MB)</span>
            <input type="file" accept="image/*" class="hidden" @change="emit('qris-upload', $event)" />
          </label>
        </div>
      </div>

      <!-- Wishlist Kado Fisik & Gift Registry (Anti-Kado Kembar - SAT-68) -->
      <GiftRegistryManager :invitationId="invitationId || formData.id" :formData="formData" />

      <div class="space-y-4">
        <label class="block text-cobalt font-semibold">QRIS / E-Wallet</label>
        <div v-for="(wallet, index) in formData.eWalletLink" :key="`wallet-${index}`" class="relative space-y-3 rounded-xl border border-gray-300 bg-white p-4">
          <button type="button" class="absolute right-3 top-2 text-xs text-red-500 hover:underline" @click="emit('remove-wallet', index)">
            Hapus
          </button>
          <div>
            <label class="block text-sm font-medium text-cobalt">Nama E-Wallet</label>
            <input v-model="wallet.wallet_provider" type="text" class="w-full rounded-md border border-gray-300 p-2" placeholder="Contoh: DANA, OVO" />
          </div>
          <div>
            <label class="block text-sm font-medium text-cobalt">Nomor</label>
            <input v-model="wallet.wallet_number" type="text" class="w-full rounded-md border border-gray-300 p-2" placeholder="Contoh: 08123456789" />
          </div>
          <div>
            <label class="block text-sm font-medium text-cobalt">Unggah Gambar QRIS</label>
            <input type="file" accept="image/*" class="w-full rounded-md border border-gray-300 p-2" @change="emit('wallet-upload', $event, index)" />
            <div v-if="wallet.wallet_image" class="pt-2 relative group inline-block rounded-lg overflow-hidden">
              <img :src="wallet.wallet_image" alt="QRIS" class="h-48 w-full rounded-lg object-contain shadow bg-surface" />
              <div class="absolute inset-0 bg-black/40 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button type="button" @click="emit('wallet-crop', index)" class="px-3 py-1.5 bg-white text-ink rounded-lg text-xs font-bold shadow hover:bg-cobalt-dark hover:text-white transition-all flex items-center gap-1">
                  <i class="fa-solid fa-crop-simple"></i> Edit Crop
                </button>
                <button type="button" @click="wallet.wallet_image = ''; wallet.wallet_image_file = null" class="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-bold shadow hover:bg-red-600 transition-all flex items-center gap-1">
                  <i class="fa-solid fa-trash"></i> Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
        <button type="button" class="rounded-full bg-cobalt px-4 py-2 text-sm text-white hover:bg-cobalt-dark" @click="emit('add-wallet')">
          + Tambah QRIS / E-Wallet
        </button>
      </div>

      <div class="space-y-4">
        <label class="block text-cobalt font-semibold">Rekening Bank</label>
        <div v-for="(account, index) in formData.bankAccounts" :key="`bank-${index}`" class="relative space-y-3 rounded-xl border border-gray-300 bg-white p-4">
          <button type="button" class="absolute right-3 top-2 text-xs text-red-500 hover:underline" @click="emit('remove-bank', index)">
            Hapus
          </button>
          <div>
            <label class="block text-sm font-medium text-cobalt">Nama Bank</label>
            <input v-model="account.bankName" type="text" class="w-full rounded-md border border-gray-300 p-2" placeholder="Contoh: BCA, Mandiri" />
          </div>
          <div>
            <label class="block text-sm font-medium text-cobalt">Nomor Rekening</label>
            <input v-model="account.accountNumber" type="text" class="w-full rounded-md border border-gray-300 p-2" placeholder="Contoh: 1234567890" />
          </div>
          <div>
            <label class="block text-sm font-medium text-cobalt">Atas Nama</label>
            <input v-model="account.accountName" type="text" class="w-full rounded-md border border-gray-300 p-2" placeholder="Nama pemilik rekening" />
          </div>
          <div>
            <label class="block text-sm font-medium text-cobalt">Logo Bank (Opsional)</label>
            <input type="file" accept="image/*" class="w-full rounded-md border border-gray-300 p-2" @change="emit('bank-upload', $event, index)" />
            <div v-if="account.bankLogo" class="pt-2 relative group inline-block rounded-lg overflow-hidden">
              <img :src="account.bankLogo" alt="Bank Logo" class="h-24 w-24 rounded-lg object-contain shadow bg-surface" />
              <div class="absolute inset-0 bg-black/40 flex items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button type="button" @click="emit('bank-crop', index)" class="px-2 py-1 bg-white text-ink rounded text-[10px] font-bold shadow hover:bg-cobalt-dark hover:text-white transition-all flex items-center gap-1">
                  <i class="fa-solid fa-crop-simple"></i> Crop
                </button>
                <button type="button" @click="account.bankLogo = ''; account.bankLogoFile = null" class="px-2 py-1 bg-red-500 text-white rounded text-[10px] font-bold shadow hover:bg-red-600 transition-all flex items-center gap-1">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
        <button type="button" class="rounded-full bg-cobalt px-4 py-2 text-sm text-white hover:bg-cobalt-dark" @click="emit('add-bank')">
          + Tambah Rekening Bank
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { toRefs } from 'vue'
import GiftRegistryManager from './GiftRegistryManager.vue'

const props = defineProps({
  sections: { type: Object, required: true },
  foodList: { type: Array, required: true },
  giftAddresses: { type: Array, required: true },
  formData: { type: Object, required: true },
  invitationId: { type: [Number, String], default: null },
})

const emit = defineEmits([
  'add-food',
  'remove-food',
  'add-gift',
  'remove-gift',
  'add-wallet',
  'remove-wallet',
  'wallet-upload',
  'add-bank',
  'remove-bank',
  'bank-upload',
  'wallet-crop',
  'bank-crop',
  'qris-upload',
  'qris-crop',
  'remove-qris',
])

const { sections, foodList, giftAddresses, formData } = toRefs(props)
</script>
