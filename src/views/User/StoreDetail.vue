<!-- src/views/User/StoreDetail.vue -->
<template>
  <div class="max-w-5xl mx-auto px-4 py-6">
    <!-- Loading / Error -->
    <div v-if="loading" class="text-sm text-gray-600">Cargando tienda…</div>
    <div v-if="error" class="text-sm text-red-600">{{ error }}</div>

    <template v-if="!loading && store">
      <!-- Header -->
      <header class="flex items-start gap-4">
        <img
          v-if="store.logo_url"
          :src="store.logo_url"
          alt="Logo"
          class="w-20 h-20 object-cover rounded-lg border"
        />
        <div class="flex-1">
          <h1 class="text-2xl font-semibold leading-tight">
            {{ store.name || 'Tienda' }}
          </h1>
          <p v-if="store.address" class="text-sm text-gray-600 mt-1">
            {{ store.address }}
          </p>
          <div class="mt-2 text-sm text-gray-700">
            ⭐ {{ displayAvgRating }} ({{ store.ratings_count ?? 0 }} votos)
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <button
            v-if="store.website"
            class="px-3 py-2 border rounded text-sm"
            :href="store.website"
            target="_blank"
            as="a"
          >
            Web
          </button>
          <button
            v-if="store.phone"
            class="px-3 py-2 border rounded text-sm"
            :href="`tel:${store.phone}`"
            as="a"
          >
            Llamar
          </button>
        </div>
      </header>

      <!-- Descripción -->
      <section v-if="store.description" class="mt-4 prose max-w-none">
        <p class="text-gray-800 whitespace-pre-line">{{ store.description }}</p>
      </section>

      <!-- Bloque de Rating (usuario) -->
      <section class="mt-6 p-4 rounded-lg border">
        <div class="flex items-center justify-between">
          <div class="text-sm">
            <strong>Valoración de la tienda</strong><br />
            <span class="text-gray-600">
              Promedio: {{ displayAvgRating }} ({{ store.ratings_count ?? 0 }} votos)
            </span>
          </div>
          <div v-if="saving" class="text-xs text-gray-500">Guardando…</div>
        </div>

        <div class="mt-3">
          <p class="text-sm mb-1">Tu calificación</p>
          <StarRating v-model="myRating" />
          <textarea
            v-model="comment"
            placeholder="Comentario (opcional)"
            rows="2"
            class="mt-2 w-full border rounded p-2"
            maxlength="500"
          />
          <div class="flex gap-2 mt-2">
            <button
              class="px-3 py-2 border rounded"
              @click="saveRating"
              :disabled="!myRating || saving"
            >
              Guardar
            </button>
            <button
              class="px-3 py-2 border rounded"
              @click="removeRating"
              :disabled="!myRating || saving"
            >
              Quitar mi rating
            </button>
          </div>
        </div>
      </section>

      <!-- Productos de la tienda (opcional) -->
      <section v-if="products && products.length" class="mt-8">
        <h2 class="text-lg font-semibold mb-3">Productos</h2>
        <ul class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <li
            v-for="p in products"
            :key="p.id"
            class="border rounded-lg p-3 hover:shadow-sm transition cursor-pointer"
            @click="openProduct(p)"
            :title="p.name"
          >
            <img
              v-if="p.thumbnail_url"
              :src="p.thumbnail_url"
              alt=""
              class="w-full h-36 object-cover rounded mb-2"
            />
            <div class="font-medium line-clamp-1">{{ p.name }}</div>
            <div class="text-sm text-gray-600">
              {{ currency(p.price) }} · ⭐ {{ (p.avg_rating ?? 0).toFixed(1) }} ({{ p.ratings_count ?? 0 }})
            </div>
            <div class="text-xs text-gray-500 line-clamp-2 mt-1">
              {{ p.short_description || p.description }}
            </div>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>

<script setup>
/**
 * StoreDetail.vue coherente con:
 * - Router: name: 'StoreDetail', path: '/store/:id', meta: { requiresAuth: true }
 * - Auth: useAuthStore() expone token (o getter isAuthenticated)
 * - API: '@/services/api' (instancia axios con token), y helpers:
 *   getMyStoreRating, upsertStoreRating, deleteStoreRating
 */
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores';
import StarRating from '@/components/StarRating.vue';
import api, {
  getMyStoreRating,
  upsertStoreRating,
  deleteStoreRating
} from '@/services/api';

const auth = useAuthStore();

const route = useRoute();
const router = useRouter();

const storeId = route.params.id;

const loading = ref(true);
const saving  = ref(false);
const error   = ref('');

const store    = ref(null);
const products = ref([]);

// rating del usuario
const myRating = ref(0);
const comment  = ref('');

// promedio/contador (si tu API de detalle ya los trae, se llenan desde ahí)
const displayAvgRating = computed(() => {
  if (!store.value) return '—';
  const v = Number(store.value.avg_rating ?? 0);
  return isNaN(v) ? '—' : v.toFixed(1);
});

onMounted(async () => {
  // Doble seguro: si alguien llega sin token (aunque la ruta requiereAuth)
  if (!auth.token) {
    router.push({ name: 'Login', query: { redirect: route.fullPath } });
    return;
  }

  try {
    await fetchStore();
    await fetchMyRating();
  } catch (e) {
    error.value = 'No se pudo cargar la tienda.';
  } finally {
    loading.value = false;
  }
});

async function fetchStore() {
  // Ajusta si tu endpoint es otro. Ideal: GET /stores/{id}
  const { data } = await api.get(`/stores/${storeId}`);
  // Asumo que devuelves { id, name, description, address, phone, website, logo_url, avg_rating, ratings_count, products: [] }
  store.value    = data;
  products.value = Array.isArray(data.products) ? data.products : [];
}

async function fetchMyRating() {
  try {
    const { data } = await getMyStoreRating(storeId);
    if (data) {
      myRating.value = data.rating || 0;
      comment.value  = data.comment || '';
    }
  } catch {
    // si no hay rating previo, está ok
  }
}

async function saveRating() {
  if (!myRating.value) return;
  saving.value = true;
  try {
    const { data } = await upsertStoreRating(storeId, {
      rating: myRating.value,
      comment: comment.value
    });
    // actualizar cache en UI
    if (store.value) {
      store.value.avg_rating    = data.store?.avg_rating ?? store.value.avg_rating;
      store.value.ratings_count = data.store?.ratings_count ?? store.value.ratings_count;
    }
  } finally {
    saving.value = false;
  }
}

async function removeRating() {
  if (!myRating.value) return;
  saving.value = true;
  try {
    await deleteStoreRating(storeId);
    myRating.value = 0;
    comment.value  = '';
    // actualizar cache (bajará el conteo/promedio según backend)
    await fetchStore();
  } finally {
    saving.value = false;
  }
}

function openProduct(p) {
  // Si tienes ruta ProductDetail, úsala; si no, te quedas en la tienda
  if (router.hasRoute('ProductDetail')) {
    router.push({ name: 'ProductDetail', params: { id: p.id } });
  }
}

function currency(v) {
  if (v == null) return '—';
  try {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0
    }).format(v);
  } catch {
    return `${v}`;
  }
}
</script>

<style scoped>
.prose :where(p):not(:where([class~="not-prose"] *)) {
  margin: 0;
}
.line-clamp-1 {
  display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden;
}
.line-clamp-2 {
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
</style>
