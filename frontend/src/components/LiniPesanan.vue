<script setup>
import { computed } from 'vue';

const props = defineProps({
  langkah: { type: Array, required: true }, // [{ nilai, label }]
  status: { type: String, required: true },
});

const indeks = computed(() => props.langkah.findIndex((l) => l.nilai === props.status));
</script>

<template>
  <ol class="lini" aria-label="Perkembangan pesanan">
    <li
      v-for="(l, i) in langkah"
      :key="l.nilai"
      :class="{
        lewat: i < indeks || (i === indeks && i === langkah.length - 1),
        kini: i === indeks && i < langkah.length - 1,
        terakhir: i === langkah.length - 1,
      }"
      :aria-current="i === indeks ? 'step' : undefined"
    >
      {{ l.label }}
    </li>
  </ol>
</template>
