<template>
    <div class="relative h-screen w-full">
      <!-- Mapa -->
      <div id="map" class="h-full w-full"></div>
  
      <!-- Controles flotantes -->
      <div class="absolute top-4 left-4 right-4 z-[1000]">
        <!-- Botón para actualizar ubicación -->
        <button 
          @click="updateMyLocation"
          :disabled="loading"
          class="bg-white shadow-lg rounded-full p-3 hover:bg-gray-50 transition"
        >
          <svg v-if="!loading" class="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <svg v-else class="w-6 h-6 text-primary-600 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </button>
      </div>
  
      <!-- Filtro de categorías -->
      <div class="absolute top-20 left-4 right-4 z-[1000]">
        <div class="bg-white shadow-lg rounded-lg p-2 flex gap-2 overflow-x-auto">
          <button
            v-for="cat in categories"
            :key="cat.value"
            @click="filterByCategory(cat.value)"
            :class="[
              'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition',
              selectedCategory === cat.value
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            {{ cat.icon }} {{ cat.label }}
          </button>
        </div>
      </div>
  
      <!-- Contador de tiendas -->
      <div class="absolute bottom-24 left-4 z-[1000]">
        <div class="bg-white shadow-lg rounded-lg px-4 py-2">
          <p class="text-sm font-medium">
            <span class="text-primary-600 font-bold">{{ filteredStores.length }}</span>
            tiendas cerca
          </p>
        </div>
      </div>
  
      <!-- Botón para cambiar a vista de lista -->
      <div class="absolute bottom-4 right-4 z-[1000]">
        <button 
          @click="$emit('switchToList')"
          class="bg-primary-500 text-white shadow-lg rounded-full p-4 hover:bg-primary-600 transition"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted, watch, computed } from 'vue'
  import L from 'leaflet'
  import 'leaflet/dist/leaflet.css'
  import { getCurrentLocation } from '@/services/geolocation'
  import { storeAPI } from '@/services/api'
  
  const props = defineProps({
    stores: {
      type: Array,
      default: () => []
    }
  })
  
  const emit = defineEmits(['storeSelected', 'switchToList'])
  
  const map = ref(null)
  const userLocation = ref(null)
  const loading = ref(false)
  const selectedCategory = ref('todas')
  const markers = ref([])
  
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
  
  onMounted(async () => {
    initMap()
    await updateMyLocation()
  })
  
  const initMap = () => {
    // Inicializar mapa centrado en Villa de las Rosas, Córdoba
    map.value = L.map('map').setView([-31.8833, -65.0167], 13)
  
    // Tiles de OpenStreetMap (GRATIS)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map.value)
  }
  
  const updateMyLocation = async () => {
    loading.value = true
    
    try {
      const location = await getCurrentLocation()
      userLocation.value = location
      
      // Centrar mapa en la ubicación del usuario
      map.value.setView([location.lat, location.lng], 14)
      
      // Agregar marcador del usuario
      addUserMarker(location.lat, location.lng)
      
      // Buscar tiendas cercanas
      await loadNearbyStores(location.lat, location.lng)
      
    } catch (error) {
      console.error('Error obteniendo ubicación:', error)
      alert(error.message)
    } finally {
      loading.value = false
    }
  }
  
  const addUserMarker = (lat, lng) => {
    // Remover marcador anterior si existe
    const userIcon = L.divIcon({
      className: 'user-marker',
      html: `
        <div class="relative">
          <div class="w-5 h-5 bg-blue-500 rounded-full border-4 border-white shadow-lg animate-pulse"></div>
          <div class="absolute -inset-2 bg-blue-300 rounded-full opacity-30 animate-ping"></div>
        </div>
      `,
      iconSize: [20, 20]
    })
  
    L.marker([lat, lng], { icon: userIcon })
      .addTo(map.value)
      .bindPopup('📍 Tu ubicación')
  }
  
  const loadNearbyStores = async (lat, lng) => {
    try {
      const response = await storeAPI.getNearby(lat, lng, 10)
      // Los stores ya vienen en props, solo actualizamos marcadores
    } catch (error) {
      console.error('Error cargando tiendas:', error)
    }
  }
  
  watch(filteredStores, (newStores) => {
    clearMarkers()
    addStoreMarkers(newStores)
  }, { immediate: true })
  
  const clearMarkers = () => {
    markers.value.forEach(marker => marker.remove())
    markers.value = []
  }
  
  const addStoreMarkers = (stores) => {
    stores.forEach(store => {
      const icon = getCategoryIcon(store.category)
      
      const storeIcon = L.divIcon({
        className: 'store-marker',
        html: `
          <div class="relative cursor-pointer transform hover:scale-110 transition">
            <div class="bg-white rounded-full p-2 shadow-lg border-2 border-primary-500">
              <span class="text-2xl">${icon}</span>
            </div>
            <div class="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-primary-500 rotate-45"></div>
          </div>
        `,
        iconSize: [50, 50],
        iconAnchor: [25, 50]
      })
  
      const marker = L.marker([store.lat, store.lng], { icon: storeIcon })
        .addTo(map.value)
        .bindPopup(createPopupContent(store))
        .on('click', () => emit('storeSelected', store))
  
      markers.value.push(marker)
    })
  }
  
  const getCategoryIcon = (category) => {
    const icons = {
      comida: '🍕',
      artesanias: '🎨',
      ropa: '👕',
      servicios: '🔧',
      otros: '📦'
    }
    return icons[category] || '🏪'
  }
  
  const createPopupContent = (store) => {
    const distance = store.distance ? `${store.distance.toFixed(1)} km` : ''
    
    return `
      <div class="p-2 min-w-[200px]">
        <h3 class="font-bold text-lg mb-1">${store.name}</h3>
        <p class="text-sm text-gray-600 mb-2">${store.category}</p>
        ${distance ? `<p class="text-xs text-primary-600 mb-2">📍 ${distance}</p>` : ''}
        <button 
          onclick="window.dispatchEvent(new CustomEvent('view-store', { detail: ${store.id} }))"
          class="w-full bg-primary-500 text-white px-3 py-1 rounded text-sm hover:bg-primary-600 transition"
        >
          Ver ofertas
        </button>
      </div>
    `
  }
  
  const filterByCategory = (category) => {
    selectedCategory.value = category
  }
  
  // Escuchar evento personalizado del popup
  onMounted(() => {
    window.addEventListener('view-store', (e) => {
      const store = props.stores.find(s => s.id === e.detail)
      if (store) {
        emit('storeSelected', store)
      }
    })
  })
  </script>
  
  <style>
  .user-marker, .store-marker {
    background: none;
    border: none;
  }
  
  .leaflet-popup-content-wrapper {
    border-radius: 12px;
  }
  
  .leaflet-popup-tip {
    display: none;
  }
  </style>