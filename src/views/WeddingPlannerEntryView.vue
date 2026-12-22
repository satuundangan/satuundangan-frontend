<template>
  <WeddingPlannerView v-if="canUseAccountPlanner" />
  <GuestWeddingPlannerView v-else />
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import GuestWeddingPlannerView from '@/views/GuestWeddingPlannerView.vue'
import WeddingPlannerView from '@/views/dashboard/WeddingPlannerView.vue'

const auth = useAuthStore()
const canUseAccountPlanner = computed(() => Boolean(auth.user && auth.isApproved))
</script>
