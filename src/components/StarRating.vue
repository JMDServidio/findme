<template>
    <div class="flex items-center gap-1">
      <button
        v-for="n in 5" :key="n"
        type="button"
        class="text-xl"
        :aria-label="`Calificar ${n}`"
        @click="$emit('update:modelValue', n)"
        @mouseenter="hover=n"
        @mouseleave="hover=0"
      >
        <span v-if="(hover||modelValue) >= n">★</span>
        <span v-else>☆</span>
      </button>
      <span class="ml-2 text-sm" v-if="showValue">{{ modelValue || 0 }}/5</span>
    </div>
  </template>
  
  <script setup>
  import { ref } from 'vue';
  defineProps({ modelValue: { type: Number, default: 0 }, showValue: { type: Boolean, default: true } });
  defineEmits(['update:modelValue']);
  const hover = ref(0);
  </script>
  