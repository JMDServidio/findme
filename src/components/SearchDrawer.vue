<!-- src/components/SearchDrawer.vue -->
<template>
    <transition name="fade">
      <aside v-if="store.open" class="fixed top-0 right-0 h-full w-full sm:w-[480px] bg-white shadow-2xl z-50 flex flex-col">
        <!-- Header -->
        <div class="p-4 border-b flex items-center gap-2">
          <input
            v-model="qLocal"
            @input="onInput"
            type="search"
            placeholder="Buscar productos o categorías…"
            class="w-full border rounded px-3 py-2"
          />
          <button class="px-3 py-2 border rounded" @click="close">Cerrar</button>
        </div>
  
        <!-- Filtros -->
        <div class="p-3 border-b grid grid-cols-2 gap-3">
          <select v-model="store.category_id" class="border rounded px-2 py-2 col-span-2">
            <option :value="null">Todas las categorías</option>
            <option v-for="c in store.categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
  
          <input v-model.number="store.price_min" type="number" min="0" placeholder="Precio min" class="border rounded px-2 py-2" />
          <input v-model.number="store.price_max" type="number" min="0" placeholder="Precio max" class="border rounded px-2 py-2" />
  
          <select v-model.number="store.rating_min" class="border rounded px-2 py-2">
            <option :value="null">Rating</option>
            <option :value="1">1+</option>
            <option :value="2">2+</option>
            <option :value="3">3+</option>
            <option :value="4">4+</option>
            <option :value="5">5</option>
          </select>
  
          <select v-model="store.sort" class="border rounded px-2 py-2">
            <option value="relevance">Relevancia</option>
            <option value="price_asc">Precio ↑</option>
            <option value="price_desc">Precio ↓</option>
            <option value="rating_desc">Mejor rating</option>
            <option value="newest">Más nuevos</option>
          </select>
  
          <button class="col-span-2 px-3 py-2 border rounded"
                  :disabled="store.loading"
                  @click="applyFilters">
            Aplicar filtros
          </button>
        </div>
  
        <!-- Resultados -->
        <div class="flex-1 overflow-auto">
          <div v-if="store.loading && !store.results.length" class="p-4 text-sm">Buscando…</div>
  
          <ul v-else>
            <li v-for="p in store.results" :key="p.id"
                class="p-3 border-b hover:bg-gray-50 cursor-pointer"
                @click="openProduct(p)">
              <div class="flex items-center gap-3">
                <img :src="p.thumbnail_url" alt="" class="w-14 h-14 object-cover rounded" />
                <div class="flex-1">
                  <div class="font-medium">{{ p.name }}</div>
                  <div class="text-sm text-gray-600">
                    {{ currency(p.price) }} · ⭐ {{ (p.avg_rating ?? 0).toFixed(1) }} ({{ p.ratings_count ?? 0 }})
                  </div>
                  <div class="text-xs text-gray-500">{{ p.category?.name }}</div>
                </div>
              </div>
            </li>
          </ul>
  
          <div v-if="store.results.length < store.total" class="p-3">
            <button class="w-full px-3 py-2 border rounded"
                    :disabled="store.loading"
                    @click="store.loadMore()">
              Ver más
            </button>
          </div>
        </div>
      </aside>
    </transition>
  </template>
  
  <script setup>
  import { ref } from 'vue';
  import { useRouter, useRoute } from 'vue-router';
  import { useSearchStore } from '@/stores/search';
  import { useAuthStore } from '@/stores';
  
  const auth = useAuthStore();
  const store = useSearchStore();

  const router = useRouter();
  const route = useRoute();
  
  const qLocal = ref(store.q);
  
  // debounce liviano
  let t = null;
  function onInput() {
    clearTimeout(t);
    t = setTimeout(async () => {
      store.q = qLocal.value;
      store.resetPage();
      await store.fetch();
    }, 300);
  }
  
  function applyFilters() {
    store.searchFromStart();
  }
  
  function openProduct(p) {
    // coherente con tu regla: si no hay sesión, pedir login
    if (!auth.token) {
      router.push({ name: 'Login', query: { redirect: route.fullPath } });
      return;
    }
    // si tienes ruta de detalle de producto, úsala. Si no, ir a la tienda:
    if (router.hasRoute('ProductDetail')) {
      router.push({ name: 'ProductDetail', params: { id: p.id } });
    } else {
      router.push({ name: 'StoreDetail', params: { id: p.store_id } });
    }
  }
  
  function close(){ store.setOpen(false); }
  
  function currency(v){
    if (v == null) return '—';
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(v);
  }
  </script>
  
  <style scoped>
  .fade-enter-active, .fade-leave-active { transition: opacity .15s }
  .fade-enter-from, .fade-leave-to { opacity: 0 }
  </style>
  