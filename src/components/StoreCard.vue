<template>
    <div 
      class="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition cursor-pointer"
      @click="$emit('click', store)"
    >
      <!-- Header con foto de perfil -->
      <div class="relative h-40 bg-gradient-to-br from-primary-400 to-primary-600">
        <img 
          v-if="store.profile_photo"
          :src="getPhotoUrl(store.profile_photo)" 
          class="w-full h-full object-cover"
          alt="Tienda"
        />
        <div class="absolute inset-0 bg-black bg-opacity-20"></div>
        
        <!-- Badge de categoría -->
        <div class="absolute top-3 right-3">
          <span class="bg-white bg-opacity-90 px-3 py-1 rounded-full text-xs font-semibold text-gray-700">
            {{ getCategoryIcon(store.category) }} {{ store.category }}
          </span>
        </div>
  
        <!-- Badge de distancia -->
        <div class="absolute bottom-3 left-3">
          <span class="bg-white bg-opacity-90 px-3 py-1 rounded-full text-xs font-semibold text-primary-600">
            📍 {{ formatDistance(store.distance) }}
          </span>
        </div>
      </div>
  
      <!-- Contenido -->
      <div class="p-4">
        <!-- Nombre y descripción -->
        <h3 class="font-bold text-lg mb-1 text-gray-900">
          {{ store.name }}
        </h3>
        <p class="text-sm text-gray-600 line-clamp-2 mb-3">
          {{ store.description || 'Sin descripción' }}
        </p>
  
        <!-- Ofertas destacadas -->
        <div v-if="store.featured_offers && store.featured_offers.length > 0" class="mb-3">
          <p class="text-xs font-semibold text-gray-500 mb-2">OFERTAS DESTACADAS:</p>
          <div class="space-y-2">
            <div 
              v-for="offer in store.featured_offers.slice(0, 3)"
              :key="offer.id"
              class="flex items-center gap-2 bg-gray-50 rounded-lg p-2"
            >
              <img 
                v-if="offer.photo"
                :src="getPhotoUrl(offer.photo)"
                class="w-12 h-12 rounded object-cover"
                alt="Producto"
              />
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">
                  {{ offer.name }}
                </p>
                <p class="text-sm font-bold text-primary-600">
                  ${{ formatPrice(offer.price) }}
                </p>
              </div>
            </div>
          </div>
        </div>
  
        <!-- Botón de acción -->
        <button 
          @click.stop="handleAlert"
          class="w-full bg-primary-500 text-white py-2 rounded-lg font-medium hover:bg-primary-600 transition flex items-center justify-center gap-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          Alertar vendedor
        </button>
      </div>
    </div>
  </template>
  
  <script setup>
  import { messageAPI } from '@/services/api'
  
  const props = defineProps({
    store: {
      type: Object,
      required: true
    }
  })
  
  const emit = defineEmits(['click', 'alerted'])
  
  const getPhotoUrl = (path) => {
    if (path.startsWith('http')) return path
    return `${import.meta.env.VITE_API_URL}/../storage/${path}`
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
  
  const formatDistance = (distance) => {
    if (!distance) return 'Cerca'
    if (distance < 1) {
      return `${Math.round(distance * 1000)} m`
    }
    return `${distance.toFixed(1)} km`
  }
  
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-AR').format(price)
  }
  
  const handleAlert = async () => {
    try {
      await messageAPI.alertVendor(props.store.id)
      emit('alerted', props.store)
      alert('✅ ¡Alerta enviada al vendedor!')
    } catch (error) {
      if (error.response?.status === 429) {
        alert('⏱️ Ya enviaste una alerta recientemente. Esperá unos minutos.')
      } else {
        alert('❌ Error enviando alerta. Intentá de nuevo.')
      }
    }
  }
  </script>
  
  <style scoped>
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  </style>