<template>
  <div class="min-h-screen bg-gray-50">
    <header class="sticky top-0 z-20 bg-white shadow-sm">
      <div class="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <img src="/icons/icon-192x192.png" alt="VendeLocal" class="w-8 h-8 rounded-lg" />
        <h1 class="text-lg font-semibold">VendeLocal</h1>
        <div class="ml-auto flex items-center gap-2">
          <ModeToggle />
          <router-link
            class="btn-primary text-sm"
            :to="{ name:'VendorDashboard' }"
            v-if="auth.isAuthenticated"
          >
            Panel Vendedor
          </router-link>
          <router-link class="btn-secondary text-sm" :to="{ name:'Login' }" v-else>
            Iniciar sesión
          </router-link>
        </div>
      </div>
    </header>

    <section class="max-w-6xl mx-auto px-4 py-3">
      <SearchDrawer />
    </section>

    <section class="max-w-6xl mx-auto px-4">
      <div class="card overflow-hidden">
        <MapView
          :stores="storesForMap"
          :user-location="currentLocation"
          class="h-[320px] md:h-[420px]"
        />
      </div>
    </section>

    <section class="max-w-6xl mx-auto px-4 mt-4">
      <div class="flex items-center gap-3 text-sm text-gray-600">
        <span class="inline-flex items-center gap-2">
          <span class="w-2 h-2 rounded-full" :class="locationDotClass"></span>
          <span v-if="locationStatus === 'ok'">Ubicación: {{ locationLabel }}</span>
          <span v-else-if="locationStatus === 'default'">Ubicación por defecto: {{ locationLabel }}</span>
          <span v-else>Ubicación no disponible.</span>
        </span>
        <button class="btn-secondary px-3 py-1 text-xs" @click="getLocation(true)">Reintentar</button>
      </div>
    </section>

    <section class="max-w-6xl mx-auto px-4 my-6">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-base md:text-lg font-semibold">
          Tiendas cerca de ti
          <span class="text-gray-500 font-normal">({{ storesSorted.length }})</span>
        </h2>
        <div class="text-xs text-gray-500">Radio usado: {{ searchRadius }} km</div>
      </div>

      <div v-if="loadingStores" class="text-gray-500 text-sm py-10 text-center">
        Cargando tiendas cercanas…
      </div>

      <div v-else-if="storesSorted.length === 0" class="text-gray-600 text-sm py-10 text-center">
        No encontramos tiendas cerca. Aumenta el radio o reintenta ubicación.
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StoreCard v-for="s in storesSorted" :key="s.id" :store="s">
          <template #footer>
            <div class="text-sm text-gray-600">
              {{ formatDistanceSafe(s.distance) }}
            </div>
          </template>
        </StoreCard>
      </div>
    </section>

    <NotificationToast />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

// ⬇️ IMPORTS CORRECTOS DEL STORE UNIFICADO
import { useAuthStore, useStoresStore } from '@/stores'
import { useSearchStore } from '@/stores/search'

// Componentes
import MapView from '@/components/MapView.vue'
import StoreCard from '@/components/StoreCard.vue'
import ModeToggle from '@/components/ModeToggle.vue'
import SearchDrawer from '@/components/SearchDrawer.vue'
import NotificationToast from '@/components/NotificationToast.vue'

// Geolocalización y utilidades
import {
  getCurrentLocation,
  getDefaultLocation,
  calculateDistance
} from '@/services/geolocation'

// ⬇️ INICIALIZA STORES ARRIBA (evita "Cannot access ... before initialization")
const auth = useAuthStore()
const storesStore = useStoresStore()
const searchStore = useSearchStore()
const router = useRouter()

// Estado local
const loadingStores = ref(false)
const locationStatus = ref('pending') // 'pending' | 'ok' | 'default' | 'error'
const currentLocation = ref({ lat: null, lng: null })
const locationLabel = ref('')
const searchRadius = ref(10) // km

// Normaliza distancia a número
function toNumberDistance(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  if (value === null || value === undefined) return 0
  const n = parseFloat(value)
  return Number.isFinite(n) ? n : 0
}

// Formato seguro
function formatDistanceSafe(km) {
  const n = toNumberDistance(km)
  if (n < 1) return `${Math.round(n * 1000)} m`
  return `${n.toFixed(1)} km`
}

// Lista ordenada y con distance numérico
const storesSorted = computed(() => {
  const list = Array.isArray(storesStore.nearbyStores) ? storesStore.nearbyStores : []
  const { lat, lng } = currentLocation.value || {}

  if (typeof lat !== 'number' || typeof lng !== 'number') {
    return list.map(s => ({ ...s, distance: toNumberDistance(s.distance) }))
  }

  const withDistance = list.map(s => {
    let d = s.distance
    const hasCoords = typeof s.lat === 'number' && typeof s.lng === 'number'
    if (d === undefined || d === null || d === '' || isNaN(parseFloat(d))) {
      d = hasCoords ? calculateDistance(lat, lng, s.lat, s.lng) : 0
    }
    return { ...s, distance: toNumberDistance(d) }
  })

  return withDistance.sort((a, b) => a.distance - b.distance)
})

const storesForMap = computed(() => storesSorted.value)

const locationDotClass = computed(() => {
  if (locationStatus.value === 'ok') return 'bg-green-500'
  if (locationStatus.value === 'default') return 'bg-amber-500'
  if (locationStatus.value === 'pending') return 'bg-gray-300'
  return 'bg-red-500'
})

async function getLocation(force = false) {
  locationStatus.value = 'pending'
  try {
    const pos = await getCurrentLocation()
    currentLocation.value = { lat: pos.lat, lng: pos.lng }
    locationLabel.value = `${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}`
    locationStatus.value = 'ok'
  } catch {
    const def = getDefaultLocation()
    currentLocation.value = { lat: def.lat, lng: def.lng }
    locationLabel.value = def.name
    locationStatus.value = 'default'
  }
}

async function loadNearbyStores() {
  const { lat, lng } = currentLocation.value || {}
  if (typeof lat !== 'number' || typeof lng !== 'number') return
  loadingStores.value = true
  try {
    await storesStore.fetchNearbyStores(lat, lng, searchRadius.value)
  } finally {
    loadingStores.value = false
  }
}

onMounted(async () => {
  await getLocation()
  await loadNearbyStores()
})
</script>

<style scoped>
/* estilos locales opcionales */
</style>
