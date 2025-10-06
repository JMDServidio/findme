<template>
    <div class="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div class="text-center mb-8">
          <div class="text-6xl mb-4">🏪</div>
          <h1 class="text-3xl font-bold text-gray-900 mb-2">VendeLocal</h1>
          <p class="text-gray-600">Compra y vende en tu barrio</p>
        </div>
  
        <form @submit.prevent="handleLogin" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input v-model="form.email" type="email" required class="input-field" placeholder="tu@email.com" />
          </div>
  
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
            <input v-model="form.password" type="password" required class="input-field" placeholder="••••••••" />
          </div>
  
          <div v-if="error" class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
            {{ error }}
          </div>
  
          <button type="submit" :disabled="loading" class="btn-primary w-full">
            <span v-if="!loading">Iniciar Sesión</span>
            <span v-else>Iniciando...</span>
          </button>
        </form>
  
        <div class="mt-6 text-center">
          <p class="text-gray-600">
            ¿No tenés cuenta?
            <router-link to="/register" class="text-primary-600 font-semibold hover:underline">
              Registrate gratis
            </router-link>
          </p>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { useAuthStore } from '@/stores'
  
  const router = useRouter()
  const authStore = useAuthStore()
  
  const form = ref({ email: '', password: '' })
  const loading = ref(false)
  const error = ref(null)
  
  const handleLogin = async () => {
    loading.value = true
    error.value = null
    try {
      await authStore.login(form.value)
      router.push('/')
    } catch (err) {
      error.value = 'Error al iniciar sesión'
    } finally {
      loading.value = false
    }
  }
  </script>