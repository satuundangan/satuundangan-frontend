<template>
  <svg
    :class="[
      'select-none pointer-events-none block overflow-visible',
      blurred ? 'opacity-75' : 'opacity-100',
    ]"
    :style="blurred ? 'filter: blur(2.5px);' : ''"
    viewBox="0 0 240 240"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <!-- Matte Porcelain White Sculptural Shading -->
      <radialGradient :id="`clay-${uid}-porcelain`" cx="32%" cy="24%" r="76%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="52%" stop-color="#EEF1F6" />
        <stop offset="86%" stop-color="#D7DCE5" />
        <stop offset="100%" stop-color="#C3C9D4" />
      </radialGradient>
      <radialGradient :id="`clay-${uid}-porcelain-inner`" cx="68%" cy="74%" r="72%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="60%" stop-color="#E5E9F0" />
        <stop offset="100%" stop-color="#BCC3D0" />
      </radialGradient>

      <!-- Warm Terracotta Coral Clay -->
      <radialGradient :id="`clay-${uid}-coral`" cx="30%" cy="22%" r="78%">
        <stop offset="0%" stop-color="#FFB196" />
        <stop offset="48%" stop-color="#F28460" />
        <stop offset="85%" stop-color="#DE643E" />
        <stop offset="100%" stop-color="#BA4D2B" />
      </radialGradient>
      <radialGradient :id="`clay-${uid}-coral-inner`" cx="66%" cy="74%" r="74%">
        <stop offset="0%" stop-color="#FFA587" />
        <stop offset="62%" stop-color="#E36943" />
        <stop offset="100%" stop-color="#A84122" />
      </radialGradient>

      <!-- Royal Cobalt Clay -->
      <radialGradient :id="`clay-${uid}-cobalt`" cx="30%" cy="22%" r="78%">
        <stop offset="0%" stop-color="#7EA8FF" />
        <stop offset="45%" stop-color="#3B76F6" />
        <stop offset="84%" stop-color="#1D4ED8" />
        <stop offset="100%" stop-color="#1539A8" />
      </radialGradient>
      <radialGradient :id="`clay-${uid}-cobalt-inner`" cx="65%" cy="72%" r="74%">
        <stop offset="0%" stop-color="#6092FF" />
        <stop offset="60%" stop-color="#2563EB" />
        <stop offset="100%" stop-color="#15379D" />
      </radialGradient>

      <!-- Soft architectural drop shadow on white canvas -->
      <filter :id="`shadow-${uid}`" x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#111315" flood-opacity="0.11" />
      </filter>
    </defs>

    <!-- Variant 1: Donut / Architectural Torus -->
    <g v-if="variant === 'torus'" :filter="`url(#shadow-${uid})`">
      <circle cx="120" cy="120" r="78" :fill="primaryFill" />
      <circle cx="120" cy="120" r="32" :fill="innerShadowFill" />
      <circle cx="120" cy="120" r="28" fill="#FFFFFF" />
      <path
        d="M58 84C72 58 100 44 130 46C150 47 166 56 177 69"
        stroke="#FFFFFF"
        stroke-opacity="0.55"
        stroke-width="6"
        stroke-linecap="round"
      />
    </g>

    <!-- Variant 2: Rounded Cross / Flower Architectural Form -->
    <g v-else-if="variant === 'cross'" :filter="`url(#shadow-${uid})`">
      <g transform="rotate(24 120 120)">
        <rect x="82" y="28" width="76" height="184" rx="38" :fill="primaryFill" />
        <rect x="28" y="82" width="184" height="76" rx="38" :fill="primaryFill" />
        <circle cx="120" cy="120" r="24" :fill="innerShadowFill" opacity="0.55" />
        <path
          d="M96 48C104 40 124 38 138 45"
          stroke="#FFFFFF"
          stroke-opacity="0.6"
          stroke-width="5"
          stroke-linecap="round"
        />
      </g>
    </g>

    <!-- Variant 3: Layered Pill Capsule Cluster (Hero Right Focal) -->
    <g v-else-if="variant === 'capsule'" :filter="`url(#shadow-${uid})`">
      <g transform="rotate(-18 120 120)">
        <rect x="64" y="34" width="112" height="172" rx="56" :fill="primaryFill" />
        <rect x="86" y="56" width="68" height="128" rx="34" :fill="innerShadowFill" opacity="0.45" />
        <ellipse cx="102" cy="70" rx="22" ry="10" transform="rotate(-24 102 70)" fill="#FFFFFF" fill-opacity="0.42" />
      </g>
    </g>

    <!-- Variant 4: Interlocking Couple Arch / Dual Pill -->
    <g v-else-if="variant === 'arch'" :filter="`url(#shadow-${uid})`">
      <circle cx="96" cy="124" r="56" :fill="`url(#clay-${uid}-porcelain)`" />
      <circle cx="96" cy="124" r="20" fill="#FFFFFF" />
      <circle cx="148" cy="112" r="52" :fill="primaryFill" fill-opacity="0.96" />
      <circle cx="148" cy="112" r="18" fill="#FFFFFF" />
      <path
        d="M124 72C138 62 158 64 172 76"
        stroke="#FFFFFF"
        stroke-opacity="0.6"
        stroke-width="5"
        stroke-linecap="round"
      />
    </g>

    <!-- Variant 5: Bento Sculpture Anchor Knot (Dark Cobalt Card Bottom-Right) -->
    <g v-else-if="variant === 'bento-knot'" :filter="`url(#shadow-${uid})`">
      <g transform="rotate(-14 120 120)">
        <rect x="42" y="72" width="156" height="96" rx="48" :fill="primaryFill" />
        <circle cx="88" cy="120" r="36" :fill="innerShadowFill" />
        <circle cx="152" cy="120" r="36" :fill="`url(#clay-${uid}-coral)`" />
        <circle cx="120" cy="86" r="22" :fill="`url(#clay-${uid}-porcelain)`" />
        <ellipse cx="144" cy="100" rx="14" ry="7" transform="rotate(-28 144 100)" fill="#FFFFFF" fill-opacity="0.48" />
      </g>
    </g>

    <!-- Variant 6: Rounded Sphere Pod -->
    <g v-else :filter="`url(#shadow-${uid})`">
      <circle cx="120" cy="120" r="64" :fill="primaryFill" />
      <ellipse cx="98" cy="88" rx="22" ry="11" transform="rotate(-28 98 88)" fill="#FFFFFF" fill-opacity="0.52" />
    </g>
  </svg>
</template>

<script setup>
import { computed, useId } from 'vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'torus', // 'torus' | 'cross' | 'capsule' | 'arch' | 'bento-knot' | 'sphere'
  },
  tone: {
    type: String,
    default: 'porcelain', // 'porcelain' | 'coral' | 'cobalt'
  },
  blurred: {
    type: Boolean,
    default: false,
  },
})

const rawId = useId()
const uid = computed(() => rawId.replace(/[^a-zA-Z0-9_-]/g, ''))

const primaryFill = computed(() => `url(#clay-${uid.value}-${props.tone})`)
const innerShadowFill = computed(() => `url(#clay-${uid.value}-${props.tone}-inner)`)
</script>
