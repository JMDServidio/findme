<template>
    <div class="min-h-screen bg-gray-50">
      <!-- Header con filtros -->
      <div class="bg-white shadow-sm sticky top-0 z-50">
        <div class="max-w-2xl mx-auto p-4">
          <!-- Título y botón mapa -->
          <div class="flex items-center justify-between mb-4">
            <div>
              <h1 class="text-xl font-bold text-gray-900">
                Tiendas cerca
              </h1>
              <p class="text-sm text-gray-600">
                {{ filteredStores.length }} {{ filteredStores.length === 1 ? 'tienda' : 'tiendas' }}
              </p>
            </div>
            
            <button 
              @click="$emit('switchToMap')"
              class="bg-primary-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-600 transition flex items-center gap-2"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              Mapa
            </button>
          </div>
  
          <!-- Filtro por categoría -->
          <div class="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
            <button
              v-for="cat in categories"
              :key="cat.value"
              @click="selectedCategory = cat.value"
              :class="[
                'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition flex-shrink-0',
                selectedCategory === cat.value
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              ]"
            >
              {{ cat.icon }} {{ cat.label }}
            </button>
          </div>
        </div>
      </div>
  
      <!-- Lista de tiendas -->
      <div class="max-w-2xl mx-auto p-4">
        <!-- Loading -->
        <div v-if="loading" class="text-center py-12">
          <svg class="w-12 h-12 mx-auto text-primary-500 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p class="text-gray-600 mt-4">Buscando tiendas cerca...</p>
        </div>
  
        <!-- Sin resultados -->
        <div v-else-if="filteredStores.length === 0" class="text-center py-12">
          <div class="text-6xl mb-4">🔍</div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">
            No hay tiendas cerca
          </h3>
          <p class="text-gray-600 mb-4">
            {{ selectedCategory === 'todas' 
              ? 'No encontramos tiendas en esta zona' 
              : `No hay tiendas de "${selectedCategory}" cerca` }}
          </p>
          <button 
            @click="selectedCategory = 'todas'"
            class="text-primary-600 font-medium hover:underline"
          >
            Ver todas las categorías
          </button>
        </div>
  
        <!-- Lista -->
        <div v-else class="space-y-4">
          <StoreCard
            v-for="store in sortedStores"
            :key="store.id"
            :store="store"
            @click="handleStoreClick"
            @alerted="handleAlerted"
          />
        </div>
  
        <!-- Botón actualizar ubicación -->
        <div class="mt-8 text-center">
          <button 
            @click="updateLocation"
            :disabled="updating"
            class="bg-white border-2 border-primary-500 text-primary-600 px-6 py-3 rounded-lg font-medium hover:bg-primary-50 transition disabled:opacity-50 inline-flex items-center gap-2"
          >
            <svg v-if="!updating" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <svg v-else class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ updating ? 'Actualizando...' : 'Actualizar ubicación' }}
          </button>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, computed } from 'vue'
  import StoreCard from '@/components/StoreCard.vue'
  import { getCurrentLocation } from '@/services/geolocation'
  
  const props = defineProps({
    stores: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    }
  })
  
  const emit = defineEmits(['storeSelected', 'switchToMap', 'locationUpdated'])
  
  const selectedCategory = ref('todas')
  const updating = ref(false)
  
  const categories = [
    { value: 'todas', label: 'Todas', icon: '🏪' },
    { value: 'comida', label: 'Comida', icon: '🍕' },
    { value: 'artesanias', label: 'Artesanías', icon: '🎨' },
    { value: 'ropa', label: 'Ropa', icon: '👕' },
    { value: 'servicios', label: 'Servicios', icon: '🔧' },
    { value: 'otros', label: 'Otros', icon: '📦' }
  ]
  
  const filteredStores = computed(() => {
    if (selectedCategory.value === 'todas') {
      return props.stores
    }
    return props.stores.filter(s => s.category === selectedCategory.value)
  })
  
  const sortedStores = computed(() => {
    return [...filteredStores.value].sort((a, b) => {
      // Ordenar por distancia (más cerca primero)
      return (a.distance || 999) - (b.distance || 999)
    })
  })
  
  const handleStoreClick = (store) => {
    emit('storeSelected', store)
  }
  
  const handleAlerted = (store) => {
    console.log('Alerta enviada a:', store.name)
  }
  
  const updateLocation = async () => {
    updating.value = true
    
    try {
      const location = await getCurrentLocation()
      emit('locationUpdated', location)
    } catch (error) {
      alert(error.message)
    } finally {
      updating.value = false
    }
  }
  </script>
  
  <style scoped>
  .hide-scrollbar {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  
  .hide-scrollbar::-webkit-scrollbar {
    display: none;
  }
  </style>