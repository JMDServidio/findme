<template>
  <div class="min-h-screen bg-gray-50">
    <!-- HEADER -->
    <header class="sticky top-0 z-30 bg-white/90 backdrop-blur shadow-sm">
      <div class="mx-auto w-full max-w-6xl px-4 py-3 flex items-center gap-3">
        <img src="/icons/icon-192x192.png" alt="VendeLocal" class="w-8 h-8 rounded-lg" />
        <h1 class="text-lg font-semibold tracking-tight">Panel Vendedor</h1>

        <div class="ml-auto flex items-center gap-2">
          <router-link :to="{ name: 'Home' }" class="btn-secondary text-sm">Inicio</router-link>
          <router-link :to="{ name: 'MyProducts' }" class="btn-primary text-sm">Mis Productos</router-link>
        </div>
      </div>
    </header>

    <main class="mx-auto w-full max-w-6xl px-4">
      <!-- Si no tiene tienda -->
      <section v-if="!myStoreLoaded" class="mt-6">
        <div class="card p-6 text-center">
          <h2 class="text-xl font-semibold">Configurar mi tienda</h2>
          <p class="text-gray-600 mt-2">Aún no encontramos tu tienda. Completá el setup para empezar a vender.</p>
          <div class="mt-4">
            <router-link :to="{ name: 'StoreSetup' }" class="btn-primary">Configurar tienda</router-link>
          </div>
        </div>
      </section>

      <!-- Dashboard -->
      <section v-else class="mt-6 space-y-6">
        <!-- Mi tienda + Acciones -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="card p-5 lg:col-span-2">
            <div class="flex items-start gap-4">
              <img :src="myStore.profile_photo || '/icons/icon-192x192.png'" alt="Foto tienda" class="w-14 h-14 rounded-xl object-cover bg-gray-100" />
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <h2 class="text-lg font-semibold">{{ myStore.name || 'Mi tienda' }}</h2>
                  <span
                    class="px-2 py-0.5 rounded-full text-xs"
                    :class="myStore.is_online ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'"
                  >{{ myStore.is_online ? 'Online' : 'Offline' }}</span>
                </div>
                <p class="text-sm text-gray-600 mt-1">{{ myStore.description || 'Sin descripción' }}</p>

                <div class="flex flex-wrap items-center gap-2 mt-3">
                  <button class="btn-primary" @click="goProducts" title="Gestionar productos">Gestionar productos</button>
                  <router-link :to="{ name: 'StoreSetup' }" class="btn-secondary">Configurar tienda</router-link>
                  <button class="btn-secondary" @click="updateLocation" :disabled="btnUpdatingLocation" title="Actualizar ubicación">
                    <span v-if="btnUpdatingLocation">Actualizando…</span>
                    <span v-else>Actualizar ubicación</span>
                  </button>
                </div>

                <div class="text-xs text-gray-500 mt-3">
                  Última actualización: <span class="font-medium">{{ lastUpdateLabel }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Modo de operación -->
          <div class="card p-5">
            <h3 class="font-semibold">Modo de operación</h3>
            <div class="grid grid-cols-1 gap-2 mt-3">
              <button
                class="w-full text-left rounded-xl border border-gray-200 hover:border-gray-300 p-4 transition bg-white"
                :class="currentMode === 'off' ? 'ring-2 ring-gray-400' : ''"
                @click="setMode('off')"
              >
                <div class="flex items-center gap-3">
                  <span class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gray-200 text-gray-700">⏸️</span>
                  <div>
                    <div class="font-medium">Desconectado</div>
                    <div class="text-xs text-gray-500">No sos visible en el mapa</div>
                  </div>
                </div>
              </button>

              <button
                class="w-full text-left rounded-xl border border-gray-200 hover:border-gray-300 p-4 transition bg-white"
                :class="currentMode === 'vendedor' ? 'ring-2 ring-primary-500' : ''"
                @click="setMode('vendedor')"
              >
                <div class="flex items-center gap-3">
                  <span class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary-100 text-primary-700">🛒</span>
                  <div>
                    <div class="font-medium">Vendedor</div>
                    <div class="text-xs text-gray-500">Mostrate y vende ahora</div>
                  </div>
                </div>
              </button>

              <button
                class="w-full text-left rounded-xl border border-gray-200 hover:border-gray-300 p-4 transition bg-white"
                :class="currentMode === 'usuario' ? 'ring-2 ring-primary-500' : ''"
                @click="setMode('usuario')"
              >
                <div class="flex items-center gap-3">
                  <span class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-100 text-amber-700">🔎</span>
                  <div>
                    <div class="font-medium">Usuario</div>
                    <div class="text-xs text-gray-500">Buscar y comprar</div>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- Mapa + Stats -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="card overflow-hidden lg:col-span-2">
            <MapView :stores="mapStores" :user-location="currentLocation" class="h-[320px] md:h-[420px]" />
          </div>

          <div class="card p-5">
            <h3 class="font-semibold">Actividad</h3>
            <div class="grid grid-cols-3 gap-3 mt-3">
              <div class="rounded-xl bg-green-50 text-green-700 p-3 text-center">
                <div class="text-xs">No leídos</div>
                <div class="text-2xl font-semibold">{{ stats.unread_count }}</div>
              </div>
              <div class="rounded-xl bg-amber-50 text-amber-700 p-3 text-center">
                <div class="text-xs">Alertas hoy</div>
                <div class="text-2xl font-semibold">{{ stats.today_alerts }}</div>
              </div>
              <div class="rounded-xl bg-blue-50 text-blue-700 p-3 text-center">
                <div class="text-xs">Esta semana</div>
                <div class="text-2xl font-semibold">{{ stats.this_week_alerts }}</div>
              </div>
            </div>
            <button class="btn-primary w-full mt-4" @click="goMessages">Ver mensajes</button>
          </div>
        </div>

        <!-- Últimas alertas -->
        <div class="card p-5">
          <div class="flex items-center justify-between">
            <h3 class="font-semibold">Últimas alertas</h3>
            <button class="btn-secondary text-sm" @click="refreshMessages">Actualizar</button>
          </div>

          <div v-if="messagesLoading" class="text-sm text-gray-500 py-8 text-center">Cargando…</div>
          <div v-else-if="recentMessages.length === 0" class="text-sm text-gray-600 py-8 text-center">No hay alertas recientes.</div>

          <ul v-else class="mt-3 divide-y">
            <li v-for="m in recentMessages" :key="m.id" class="py-3 flex items-start gap-3">
              <img :src="m.store?.profile_photo || '/icons/icon-192x192.png'" class="w-10 h-10 rounded-lg object-cover bg-gray-100" />
              <div class="flex-1 min-w-0">
                <div class="text-sm font-medium">{{ m.title || m.store?.name || 'Alerta' }}</div>
                <div class="text-sm text-gray-600 line-clamp-2">{{ m.message || '—' }}</div>
                <div class="text-xs text-gray-400 mt-1">{{ formatWhen(m.created_at) }}</div>
              </div>
              <span class="text-[10px] px-2 py-0.5 rounded-full" :class="m.is_read ? 'bg-gray-100 text-gray-500' : 'bg-green-100 text-green-700'">
                {{ m.is_read ? 'Leído' : 'Nuevo' }}
              </span>
            </li>
          </ul>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
/**
 * Vendor/Dashboard.vue — contiene Modo de operación, mi tienda, ubicación, stats y alertas.
 */
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore, useStoresStore, useMessagesStore } from '@/stores'
import MapView from '@/components/MapView.vue'
import { getCurrentLocation, getDefaultLocation } from '@/services/geolocation'

const auth = useAuthStore()
const storesStore = useStoresStore()
const messagesStore = useMessagesStore()
const router = useRouter()

const btnUpdatingLocation = ref(false)
const messagesLoading = ref(false)
const currentLocation = ref({ lat: null, lng: null })
const locationStatus = ref('pending')
const myStoreLoaded = ref(false)

const myStore = computed(() => storesStore.myStore)
const currentMode = computed(() => myStore.value?.mode ?? 'off')
const stats = computed(() => messagesStore.stats)

const lastUpdateLabel = computed(() => {
  const d = myStore.value?.updated_at
  if (!d) return '—'
  const date = new Date(d)
  return isNaN(date.getTime()) ? '—' : date.toLocaleString()
})

const mapStores = computed(() => {
  const s = myStore.value
  if (!s || typeof s.lat !== 'number' || typeof s.lng !== 'number') return []
  return [s]
})

const recentMessages = computed(() => messagesStore.allMessages.slice(0, 10))

function formatWhen(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  return isNaN(d.getTime()) ? '—' : d.toLocaleString()
}

async function loadMyStore() {
  try {
    await storesStore.fetchMyStore()
  } catch (e) {
    // 404 -> myStore = null
  } finally {
    myStoreLoaded.value = true
  }
}

async function setMode(mode) {
  try {
    await storesStore.updateStoreMode(mode)
  } catch (e) {
    console.error('Error cambiando modo:', e)
  }
}

async function updateLocation() {
  btnUpdatingLocation.value = true
  try {
    const pos = await getCurrentLocation().catch(() => {
      const def = getDefaultLocation()
      return { lat: def.lat, lng: def.lng }
    })
    currentLocation.value = { lat: pos.lat, lng: pos.lng }
    await storesStore.updateStoreLocation(pos.lat, pos.lng)
  } catch (e) {
    console.error('Error actualizando ubicación:', e)
  } finally {
    btnUpdatingLocation.value = false
  }
}

async function loadStats() {
  try {
    await messagesStore.fetchStats()
    await messagesStore.fetchMessageHistory(1)
  } catch (e) {
    console.error('Error cargando stats/mensajes:', e)
  }
}

async function refreshMessages() {
  messagesLoading.value = true
  try {
    await messagesStore.fetchMessageHistory(1)
  } finally {
    messagesLoading.value = false
  }
}

function goProducts() { router.push({ name: 'MyProducts' }) }
function goMessages() { router.push({ name: 'Messages' }) }

onMounted(async () => {
  try {
    const pos = await getCurrentLocation()
    currentLocation.value = { lat: pos.lat, lng: pos.lng }
    locationStatus.value = 'ok'
  } catch {
    const def = getDefaultLocation()
    currentLocation.value = { lat: def.lat, lng: def.lng }
    locationStatus.value = 'default'
  }

  await loadMyStore()
  await loadStats()
})
</script>

<style scoped>
/* Todo con Tailwind */
</style>
