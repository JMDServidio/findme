<template>
    <div class="bg-white rounded-xl shadow-lg p-6">
      <h3 class="text-lg font-bold text-gray-900 mb-4">
        Modo de operación
      </h3>
  
      <!-- Estado actual -->
      <div class="mb-6 p-4 rounded-lg" :class="getModeBgColor()">
        <div class="flex items-center gap-3">
          <div class="text-3xl">{{ getModeIcon() }}</div>
          <div>
            <p class="font-semibold text-gray-900">
              {{ getModeLabel() }}
            </p>
            <p class="text-sm text-gray-600">
              {{ getModeDescription() }}
            </p>
          </div>
        </div>
      </div>
  
      <!-- Opciones de modo -->
      <div class="space-y-3">
        <!-- Modo Vendedor -->
        <button
          @click="setMode('vendedor')"
          :disabled="loading"
          :class="[
            'w-full p-4 rounded-lg border-2 transition text-left',
            currentMode === 'vendedor'
              ? 'border-green-500 bg-green-50'
              : 'border-gray-200 hover:border-green-300 hover:bg-gray-50'
          ]"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="text-2xl">🛒</div>
              <div>
                <p class="font-semibold text-gray-900">Modo Vendedor</p>
                <p class="text-sm text-gray-600">
                  Estás vendiendo ahora
                </p>
              </div>
            </div>
            <div v-if="currentMode === 'vendedor'" class="text-green-500">
              <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
              </svg>
            </div>
          </div>
        </button>
  
        <!-- Modo Usuario -->
        <button
          @click="setMode('usuario')"
          :disabled="loading"
          :class="[
            'w-full p-4 rounded-lg border-2 transition text-left',
            currentMode === 'usuario'
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
          ]"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="text-2xl">👤</div>
              <div>
                <p class="font-semibold text-gray-900">Modo Usuario</p>
                <p class="text-sm text-gray-600">
                  Buscar y comprar productos
                </p>
              </div>
            </div>
            <div v-if="currentMode === 'usuario'" class="text-blue-500">
              <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
              </svg>
            </div>
          </div>
        </button>
  
        <!-- Offline -->
        <button
          @click="setMode('offline')"
          :disabled="loading"
          :class="[
            'w-full p-4 rounded-lg border-2 transition text-left',
            currentMode === 'offline'
              ? 'border-gray-500 bg-gray-50'
              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
          ]"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="text-2xl">⏸️</div>
              <div>
                <p class="font-semibold text-gray-900">Desconectado</p>
                <p class="text-sm text-gray-600">
                  No aparecer en el mapa
                </p>
              </div>
            </div>
            <div v-if="currentMode === 'offline'" class="text-gray-500">
              <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
              </svg>
            </div>
          </div>
        </button>
      </div>
  
      <!-- Actualizar ubicación (solo en modo vendedor) -->
      <div v-if="currentMode === 'vendedor'" class="mt-6 pt-6 border-t border-gray-200">
        <button
          @click="updateLocation"
          :disabled="updatingLocation"
          class="w-full bg-primary-500 text-white py-3 rounded-lg font-medium hover:bg-primary-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <svg v-if="!updatingLocation" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <svg v-else class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {{ updatingLocation ? 'Actualizando...' : 'Actualizar mi ubicación' }}
        </button>
        <p class="text-xs text-gray-500 text-center mt-2">
          {{ lastUpdated ? `Última actualización: ${formatLastUpdated()}` : 'No actualizado aún' }}
        </p>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, computed } from 'vue'
  import { storeAPI } from '@/services/api'
  import { getCurrentLocation } from '@/services/geolocation'
  
  const props = defineProps({
    mode: {
      type: String,
      default: 'offline'
    }
  })
  
  const emit = defineEmits(['modeChanged', 'locationUpdated'])
  
  const currentMode = ref(props.mode)
  const loading = ref(false)
  const updatingLocation = ref(false)
  const lastUpdated = ref(null)
  
  const setMode = async (mode) => {
    loading.value = true
    
    try {
      await storeAPI.toggleMode(mode)
      currentMode.value = mode
      emit('modeChanged', mode)
      
      // Si cambia a vendedor, actualizar ubicación automáticamente
      if (mode === 'vendedor') {
        await updateLocation()
      }
    } catch (error) {
      alert('Error cambiando modo: ' + error.message)
    } finally {
      loading.value = false
    }
  }
  
  const updateLocation = async () => {
    updatingLocation.value = true
    
    try {
      const location = await getCurrentLocation()
      await storeAPI.updateLocation(location.lat, location.lng)
      lastUpdated.value = new Date()
      emit('locationUpdated', location)
    } catch (error) {
      alert('Error actualizando ubicación: ' + error.message)
    } finally {
      updatingLocation.value = false
    }
  }
  
  const getModeIcon = () => {
    const icons = {
      vendedor: '🛒',
      usuario: '👤',
      offline: '⏸️'
    }
    return icons[currentMode.value] || '❓'
  }
  
  const getModeLabel = () => {
    const labels = {
      vendedor: 'Modo Vendedor - Activo',
      usuario: 'Modo Usuario - Navegando',
      offline: 'Desconectado'
    }
    return labels[currentMode.value] || 'Sin modo'
  }
  
  const getModeDescription = () => {
    const descriptions = {
      vendedor: 'Tu tienda es visible para otros usuarios cercanos',
      usuario: 'Buscando productos y tiendas cerca',
      offline: 'No sos visible en el mapa'
    }
    return descriptions[currentMode.value] || ''
  }
  
  const getModeBgColor = () => {
    const colors = {
      vendedor: 'bg-green-100 border-green-300 border-2',
      usuario: 'bg-blue-100 border-blue-300 border-2',
      offline: 'bg-gray-100 border-gray-300 border-2'
    }
    return colors[currentMode.value] || 'bg-gray-100'
  }
  
  const formatLastUpdated = () => {
    if (!lastUpdated.value) return ''
    
    const now = new Date()
    const diff = now - lastUpdated.value
    const minutes = Math.floor(diff / 60000)
    
    if (minutes < 1) return 'Hace instantes'
    if (minutes === 1) return 'Hace 1 minuto'
    if (minutes < 60) return `Hace ${minutes} minutos`
    
    const hours = Math.floor(minutes / 60)
    if (hours === 1) return 'Hace 1 hora'
    return `Hace ${hours} horas`
  }
  </script>