<template>
  <div class="min-h-screen bg-surface font-sans text-ink">
    <Navbar />

    <main class="mx-auto max-w-6xl px-5 pb-16 pt-28 sm:px-8">
      <header class="mx-auto mb-10 max-w-3xl text-center">
        <span
          class="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800"
        >
          <i class="fa-solid fa-unlock" aria-hidden="true"></i>
          Bisa dicoba gratis tanpa follow atau share
        </span>
        <h1 class="mt-5 text-3xl font-black tracking-tight sm:text-5xl">
          Mulai rencanakan pernikahanmu
        </h1>
        <p class="mx-auto mt-4 max-w-2xl text-sm leading-6 text-ink-muted sm:text-base">
          Atur target anggaran, catat estimasi biaya, dan tandai checklist persiapan. Draft tersimpan
          di browser ini; masuk atau buat akun saat ingin menyimpannya ke akunmu.
        </p>
      </header>

      <div class="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section class="rounded-3xl border border-border-subtle bg-white p-5 shadow-sm sm:p-7">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-cobalt-dark">Kalkulator</p>
              <h2 class="mt-1 text-2xl font-black">Anggaran pernikahan</h2>
            </div>
            <div class="rounded-2xl bg-blue-50 px-4 py-3 text-right">
              <p class="text-[11px] font-semibold text-ink-muted">Estimasi terisi</p>
              <p class="mt-0.5 text-lg font-black text-cobalt-dark">{{ formatCurrency(totalCost) }}</p>
            </div>
          </div>

          <label class="mt-6 block text-sm font-bold" for="guest-budget-target">Target budget</label>
          <div class="relative mt-2">
            <span class="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-ink-muted">Rp</span>
            <input
              id="guest-budget-target"
              v-model.number="draft.budgetTotal"
              type="number"
              min="0"
              inputmode="numeric"
              class="w-full rounded-xl border border-border-subtle bg-white py-3 pl-12 pr-4 text-sm font-bold outline-none transition focus:border-cobalt focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div class="mt-5 space-y-3">
            <label
              v-for="item in draft.budgetItems"
              :key="item.id"
              class="grid gap-2 rounded-2xl border border-border-subtle bg-surface p-4 sm:grid-cols-[1fr_auto] sm:items-center"
            >
              <span>
                <span class="block text-sm font-bold">{{ item.name }}</span>
                <span class="mt-0.5 block text-xs text-ink-muted">{{ item.category }}</span>
              </span>
              <span class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-ink-muted">Rp</span>
                <input
                  v-model.number="item.estimatedCost"
                  type="number"
                  min="0"
                  inputmode="numeric"
                  :aria-label="`Estimasi biaya ${item.name}`"
                  class="w-full rounded-lg border border-border-subtle bg-white py-2.5 pl-9 pr-3 text-right text-sm font-bold outline-none focus:border-cobalt sm:w-48"
                />
              </span>
            </label>
          </div>

          <div class="mt-5 rounded-2xl bg-ink p-4 text-white sm:p-5">
            <div class="flex items-center justify-between gap-3 text-sm">
              <span class="text-white/70">Sisa dari target budget</span>
              <strong :class="remainingBudget < 0 ? 'text-rose-300' : 'text-emerald-300'">
                {{ formatCurrency(remainingBudget) }}
              </strong>
            </div>
            <div class="mt-3 h-2 overflow-hidden rounded-full bg-white/15">
              <div
                class="h-full rounded-full bg-emerald-400 transition-all"
                :class="remainingBudget < 0 ? 'bg-rose-400' : 'bg-emerald-400'"
                :style="{ width: `${budgetProgress}%` }"
              ></div>
            </div>
          </div>
        </section>

        <section class="rounded-3xl border border-border-subtle bg-white p-5 shadow-sm sm:p-7">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-cobalt-dark">Checklist</p>
              <h2 class="mt-1 text-2xl font-black">Langkah persiapan</h2>
            </div>
            <div class="rounded-2xl bg-emerald-50 px-4 py-3 text-right">
              <p class="text-[11px] font-semibold text-ink-muted">Selesai</p>
              <p class="mt-0.5 text-lg font-black text-emerald-800">
                {{ completedCount }} / {{ draft.checklists.length }}
              </p>
            </div>
          </div>

          <div class="mt-6 space-y-5">
            <div v-for="phase in phases" :key="phase" class="space-y-2">
              <h3 class="text-xs font-black uppercase tracking-wider text-ink-muted">{{ phase }}</h3>
              <label
                v-for="task in tasksForPhase(phase)"
                :key="task.id"
                class="flex cursor-pointer items-start gap-3 rounded-xl border border-border-subtle p-3.5 transition hover:border-blue-200"
              >
                <input
                  v-model="task.isCompleted"
                  type="checkbox"
                  class="mt-0.5 h-4 w-4 accent-cobalt"
                />
                <span :class="task.isCompleted ? 'text-ink-muted line-through' : 'font-semibold text-ink'" class="text-sm leading-5">
                  {{ task.task }}
                </span>
              </label>
            </div>
          </div>
        </section>
      </div>

      <section class="mt-6 rounded-3xl bg-gradient-to-br from-cobalt to-cobalt-dark p-6 text-center text-white sm:p-9">
        <p class="text-xs font-bold uppercase tracking-widest text-white/70">Lanjut kapan saja</p>
        <h2 class="mx-auto mt-2 max-w-2xl text-2xl font-black sm:text-3xl">
          Draft ini sudah tersimpan di browsermu
        </h2>
        <p class="mx-auto mt-3 max-w-xl text-sm leading-6 text-white/80">
          Buat akun untuk menyinkronkan draft dan membuka fitur vendor serta rundown di Wedding Planner.
        </p>
        <button
          type="button"
          @click="continueWithAccount"
          class="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-black text-cobalt-dark transition hover:bg-blue-50"
        >
          <i class="fa-solid fa-cloud-arrow-up" aria-hidden="true"></i>
          Simpan draft ke akun
        </button>
        <p class="mt-3 text-[11px] text-white/65">Tidak perlu follow Instagram atau membagikan link.</p>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import Navbar from '@/components/layout/NavbarSection.vue'
import { analytics } from '@/api/analytics'

const DRAFT_KEY = 'guest-wedding-planner-draft-v1'
const phases = ['H-180 s/d H-120', 'H-90 s/d H-60', 'H-30 s/d H-7', 'Minggu Terakhir & Hari H']
const defaultDraft = () => ({
  budgetTotal: 70000000,
  budgetItems: [
    { id: 'guest-venue', category: 'Tempat', name: 'Venue & Gedung', estimatedCost: 25000000, actualCost: 0, paidAmount: 0, notes: '' },
    { id: 'guest-catering', category: 'Konsumsi', name: 'Katering', estimatedCost: 20000000, actualCost: 0, paidAmount: 0, notes: '' },
    { id: 'guest-attire', category: 'Busana', name: 'Busana & MUA', estimatedCost: 12000000, actualCost: 0, paidAmount: 0, notes: '' },
    { id: 'guest-documentation', category: 'Dokumentasi', name: 'Foto & Video', estimatedCost: 8000000, actualCost: 0, paidAmount: 0, notes: '' },
  ],
  checklists: [
    { id: 'guest-task-1', phase: phases[0], task: 'Tentukan konsep dan tanggal pernikahan', category: 'Perencanaan', isCompleted: false, assignee: 'both', notes: '', dueDate: '', isUrgent: false },
    { id: 'guest-task-2', phase: phases[0], task: 'Susun target anggaran bersama pasangan', category: 'Anggaran', isCompleted: false, assignee: 'both', notes: '', dueDate: '', isUrgent: false },
    { id: 'guest-task-3', phase: phases[1], task: 'Bandingkan venue dan vendor katering', category: 'Vendor', isCompleted: false, assignee: 'both', notes: '', dueDate: '', isUrgent: false },
    { id: 'guest-task-4', phase: phases[1], task: 'Siapkan dokumen administrasi pernikahan', category: 'Administrasi', isCompleted: false, assignee: 'both', notes: '', dueDate: '', isUrgent: false },
    { id: 'guest-task-5', phase: phases[2], task: 'Finalisasi daftar tamu dan undangan', category: 'Tamu', isCompleted: false, assignee: 'both', notes: '', dueDate: '', isUrgent: false },
    { id: 'guest-task-6', phase: phases[3], task: 'Konfirmasi rundown dengan keluarga dan vendor', category: 'Hari H', isCompleted: false, assignee: 'both', notes: '', dueDate: '', isUrgent: false },
  ],
})

function readDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')
    if (!saved || !Array.isArray(saved.budgetItems) || !Array.isArray(saved.checklists)) {
      return defaultDraft()
    }
    return { ...defaultDraft(), ...saved }
  } catch {
    return defaultDraft()
  }
}

const router = useRouter()
const draft = reactive(readDraft())
const totalCost = computed(() => draft.budgetItems.reduce((sum, item) => sum + (Number(item.estimatedCost) || 0), 0))
const remainingBudget = computed(() => (Number(draft.budgetTotal) || 0) - totalCost.value)
const budgetProgress = computed(() => {
  if (!draft.budgetTotal) return 0
  return Math.min(100, Math.max(0, (totalCost.value / Number(draft.budgetTotal)) * 100))
})
const completedCount = computed(() => draft.checklists.filter((task) => task.isCompleted).length)

watch(
  draft,
  (value) => localStorage.setItem(DRAFT_KEY, JSON.stringify(value)),
  { deep: true },
)

analytics.trackAction('Wedding Planner Guest Started')

function tasksForPhase(phase) {
  return draft.checklists.filter((task) => task.phase === phase)
}

function formatCurrency(value) {
  const amount = Number(value) || 0
  return `${amount < 0 ? '−' : ''}Rp ${Math.abs(amount).toLocaleString('id-ID')}`
}

function continueWithAccount() {
  analytics.trackAction('Wedding Planner Guest Save Requested', {
    selected_count: completedCount.value,
    count: draft.budgetItems.length,
  })
  router.push({ path: '/', query: { register: 'true', redirect: '/planner' } })
}
</script>
