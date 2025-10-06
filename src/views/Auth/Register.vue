<template>
    <div class="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div class="text-center mb-8">
          <div class="text-6xl mb-4">🏪</div>
          <h1 class="text-3xl font-bold text-gray-900 mb-2">Crear Cuenta</h1>
          <p class="text-gray-600">Unite a VendeLocal hoy</p>
        </div>
  
        <form @submit.prevent="handleRegister" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Nombre completo</label>
            <input v-model="form.name" type="text" required class="input-field" placeholder="Juan Pérez" />
          </div>
  
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input v-model="form.email" type="email" required class="input-field" placeholder="tu@email.com" />
          </div>
  
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
            <input v-model="form.password" type="password" required minlength="6" class="input-field" placeholder="Mínimo 6 caracteres" />
          </div>
  
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Confirmar contraseña</label>
            <input v-model="form.password_confirmation" type="password" required class="input-field" placeholder="Repetir contraseña" />
          </div>
  
          <div v-if="error" class="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
            {{ error }}
          </div>
  
          <button type="submit" :disabled="loading" class="btn-primary w-full">
            {{ loading ? 'Creando cuenta...' : 'Crear Cuenta' }}
          </button>
        </form>
  
        <div class="mt-6 text-center">
          <p class="text-gray-600">
            ¿Ya tenés cuenta?
            <router-link to="/login" class="text-primary-600 font-semibold hover:underline">
              Iniciar sesión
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
  
  const form = ref({ name: '', email: '', password: '', password_confirmation: '' })
  const loading = ref(false)
  const error = ref(null)
  
  const handleRegister = async () => {
    if (form.value.password !== form.value.password_confirmation) {
      error.value = 'Las contraseñas no coinciden'
      return
    }
    loading.value = true
    error.value = null
    try {
      await authStore.register(form.value)
      router.push('/setup')
    } catch (err) {
      error.value = 'Error al crear la cuenta'
    } finally {
      loading.value = false
    }
  }
  </script>