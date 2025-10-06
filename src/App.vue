<template>
    <div id="app" class="min-h-screen bg-gray-50">
      <!-- Notificaciones globales -->
      <NotificationToast 
        ref="notifications"
        @storeClicked="handleStoreClick"
        @messageRead="handleMessageRead"
      />
  
      <!-- Navigation bar (solo si está autenticado) -->
      <nav v-if="isAuthenticated && !hideNav" class="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div class="max-w-2xl mx-auto px-4">
          <div class="flex items-center justify-between h-16">
            <!-- Logo -->
            <router-link to="/" class="flex items-center gap-2">
              <div class="text-2xl">🏪</div>
              <span class="font-bold text-xl text-primary-600">VendeLocal</span>
            </router-link>
  
            <!-- Menu items -->
            <div class="flex items-center gap-4">
              <!-- Notificaciones -->
              <button 
                @click="showMessages"
                class="relative p-2 text-gray-600 hover:text-primary-600 transition"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span 
                  v-if="unreadCount > 0"
                  class="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center"
                >
                  {{ unreadCount > 9 ? '9+' : unreadCount }}
                </span>
              </button>
  
              <!-- Menu hamburguesa -->
              <button 
                @click="showMenu = !showMenu"
                class="p-2 text-gray-600 hover:text-primary-600 transition"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
  
        <!-- Menu desplegable -->
        <transition name="slide-down">
          <div v-if="showMenu" class="bg-white border-t border-gray-200 py-2">
            <div class="max-w-2xl mx-auto px-4 space-y-1">
              <router-link 
                to="/"
                @click="showMenu = false"
                class="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded"
              >
                🏠 Inicio
              </router-link>
              <router-link 
                to="/vendor"
                @click="showMenu = false"
                class="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded"
              >
                🛒 Panel de Vendedor
              </router-link>
              <router-link 
                to="/products"
                @click="showMenu = false"
                class="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded"
              >
                📦 Mis Productos
              </router-link>
              <router-link 
                to="/settings"
                @click="showMenu = false"
                class="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded"
              >
                ⚙️ Configuración
              </router-link>
              <hr class="my-2">
              <button 
                @click="handleLogout"
                class="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded"
              >
                🚪 Cerrar Sesión
              </button>
            </div>
          </div>
        </transition>
      </nav>
  
      <!-- Contenido principal -->
      <main>
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
  
      <!-- PWA Install prompt -->
      <div 
        v-if="showInstallPrompt"
        class="fixed bottom-4 left-4 right-4 bg-primary-600 text-white p-4 rounded-lg shadow-xl z-50 max-w-md mx-auto"
      >
        <div class="flex items-start gap-3">
          <div class="text-2xl">📱</div>
          <div class="flex-1">
            <p class="font-semibold mb-1">Instalar VendeLocal</p>
            <p class="text-sm text-primary-100 mb-3">
              Instalá la app en tu dispositivo para un acceso más rápido
            </p>
            <div class="flex gap-2">
              <button 
                @click="installPWA"
                class="bg-white text-primary-600 px-4 py-2 rounded font-medium text-sm hover:bg-primary-50 transition"
              >
                Instalar
              </button>
              <button 
                @click="dismissInstallPrompt"
                class="text-white px-4 py-2 rounded font-medium text-sm hover:bg-primary-700 transition"
              >
                Ahora no
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, computed, onMounted } from 'vue'
  import { useRouter, useRoute } from 'vue-router'
  import { useAuthStore, useMessagesStore } from '@/stores'
  import NotificationToast from '@/components/NotificationToast.vue'
  import { setupSmartPolling } from '@/services/polling'
  
  const router = useRouter()
  const route = useRoute()
  const authStore = useAuthStore()
  const messagesStore = useMessagesStore()
  
  const showMenu = ref(false)
  const showInstallPrompt = ref(false)
  const deferredPrompt = ref(null)
  const notifications = ref(null)
  
  const isAuthenticated = computed(() => authStore.isAuthenticated)
  const unreadCount = computed(() => messagesStore.unreadCount)
  
  // Ocultar nav en ciertas rutas
  const hideNav = computed(() => {
    const hiddenRoutes = ['Login', 'Register', 'NotFound']
    return hiddenRoutes.includes(route.name)
  })
  
  onMounted(() => {
    authStore.initializeAuth()

    // SOLO si está autenticado
   // if (authStore.isAuthenticated) {
     // setupSmartPolling(handleNewMessages)
    //}
  
    // PWA install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault()
      deferredPrompt.value = e
      showInstallPrompt.value = true
    })
  })
  
  const handleNewMessages = (messages) => {
    messages.forEach(message => {
      messagesStore.addUnreadMessage(message)
    })
  }
  
  const showMessages = () => {
    router.push('/messages')
    showMenu.value = false
  }
  
  const handleLogout = async () => {
    showMenu.value = false
    await authStore.logout()
    router.push('/login')
  }
  
  const handleStoreClick = (storeId) => {
    router.push(`/store/${storeId}`)
  }
  
  const handleMessageRead = (messageId) => {
    messagesStore.markAsRead(messageId)
  }
  
  const installPWA = async () => {
    if (!deferredPrompt.value) return
  
    deferredPrompt.value.prompt()
    const { outcome } = await deferredPrompt.value.userChoice
    
    if (outcome === 'accepted') {
      console.log('PWA instalada')
    }
    
    deferredPrompt.value = null
    showInstallPrompt.value = false
  }
  
  const dismissInstallPrompt = () => {
    showInstallPrompt.value = false
    localStorage.setItem('pwa_install_dismissed', 'true')
  }
  </script>
  
  <style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
  
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  
  /* Transiciones */
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.2s ease;
  }
  
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }
  
  .slide-down-enter-active,
  .slide-down-leave-active {
    transition: all 0.3s ease;
  }
  
  .slide-down-enter-from {
    transform: translateY(-100%);
    opacity: 0;
  }
  
  .slide-down-leave-to {
    transform: translateY(-100%);
    opacity: 0;
  }
  
  /* Scrollbar personalizado */
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  
  ::-webkit-scrollbar-track {
    background: #f1f1f1;
  }
  
  ::-webkit-scrollbar-thumb {
    background: #10b981;
    border-radius: 4px;
  }
  
  ::-webkit-scrollbar-thumb:hover {
    background: #059669;
  }
  </style>