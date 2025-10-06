<template>
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-2xl mx-auto p-4 space-y-6">
        <div class="mb-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">Configuración</h1>
          <p class="text-gray-600">Administrá tu cuenta y preferencias</p>
        </div>
  
        <!-- Perfil -->
        <div class="bg-white rounded-xl shadow p-6">
          <h2 class="text-xl font-bold text-gray-900 mb-4">Perfil</h2>
          <div class="flex items-center gap-4 mb-6">
            <div class="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center text-3xl">
              {{ user?.name?.charAt(0) || '👤' }}
            </div>
            <div>
              <p class="font-semibold text-lg text-gray-900">{{ user?.name }}</p>
              <p class="text-gray-600">{{ user?.email }}</p>
            </div>
          </div>
        </div>
  
        <!-- Mi Tienda -->
        <div v-if="store" class="bg-white rounded-xl shadow p-6">
          <h2 class="text-xl font-bold text-gray-900 mb-4">Mi Tienda</h2>
          <div class="space-y-3">
            <router-link to="/vendor" class="block px-4 py-3 hover:bg-gray-50 rounded-lg">
              <p class="font-medium text-gray-900">Panel de vendedor</p>
            </router-link>
            <router-link to="/products" class="block px-4 py-3 hover:bg-gray-50 rounded-lg">
              <p class="font-medium text-gray-900">Productos</p>
            </router-link>
          </div>
        </div>
  
        <div v-else class="bg-white rounded-xl shadow p-6 text-center">
          <p class="text-gray-600 mb-4">No tenés una tienda creada</p>
          <router-link to="/setup" class="inline-block bg-primary-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-600">
            Crear mi tienda
          </router-link>
        </div>
  
        <!-- Cerrar sesión -->
        <button @click="handleLogout" class="w-full bg-red-50 text-red-600 py-3 rounded-lg font-medium hover:bg-red-100">
          Cerrar Sesión
        </button>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore, useStoresStore } from '@/stores'
  
  const router = useRouter()
  const authStore = useAuthStore()
  const storesStore = useStoresStore()
  
  const user = ref(null)
  const store = ref(null)
  
  onMounted(async () => {
    user.value = authStore.currentUser
    try {
      store.value = await storesStore.fetchMyStore()
    } catch (error) {
      // No tiene tienda
    }
  })
  
  const handleLogout = async () => {
    if (confirm('¿Cerrar sesión?')) {
      await authStore.logout()
      router.push('/login')
    }
  }
  </script>