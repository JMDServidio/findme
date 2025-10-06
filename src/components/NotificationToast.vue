<template>
    <teleport to="body">
      <!-- Container de notificaciones -->
      <div class="fixed top-4 left-4 right-4 z-[9999] pointer-events-none">
        <transition-group name="slide-down">
          <div
            v-for="notification in visibleNotifications"
            :key="notification.id"
            class="mb-3 pointer-events-auto"
          >
            <div 
              class="bg-white rounded-lg shadow-2xl overflow-hidden max-w-md mx-auto border-l-4"
              :class="getBorderColor(notification.type)"
            >
              <!-- Contenido -->
              <div class="p-4">
                <div class="flex items-start gap-3">
                  <!-- Ícono o foto -->
                  <div class="flex-shrink-0">
                    <img 
                      v-if="notification.icon"
                      :src="notification.icon" 
                      class="w-12 h-12 rounded-full object-cover"
                      alt="Tienda"
                    />
                    <div 
                      v-else
                      class="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                      :class="getIconBgColor(notification.type)"
                    >
                      {{ getIcon(notification.type) }}
                    </div>
                  </div>
  
                  <!-- Texto -->
                  <div class="flex-1 min-w-0">
                    <p class="font-bold text-gray-900 mb-1">
                      {{ notification.title }}
                    </p>
                    <p class="text-sm text-gray-600 line-clamp-2">
                      {{ notification.body }}
                    </p>
                    <p class="text-xs text-gray-400 mt-1">
                      {{ formatTime(notification.timestamp) }}
                    </p>
                  </div>
  
                  <!-- Botón cerrar -->
                  <button 
                    @click="removeNotification(notification.id)"
                    class="flex-shrink-0 text-gray-400 hover:text-gray-600 transition"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
  
                <!-- Botones de acción -->
                <div v-if="notification.actions" class="mt-3 flex gap-2">
                  <button
                    v-for="action in notification.actions"
                    :key="action.label"
                    @click="handleAction(action, notification)"
                    :class="[
                      'flex-1 px-4 py-2 rounded-lg text-sm font-medium transition',
                      action.primary 
                        ? 'bg-primary-500 text-white hover:bg-primary-600'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    ]"
                  >
                    {{ action.label }}
                  </button>
                </div>
              </div>
  
              <!-- Barra de progreso (auto-dismiss) -->
              <div 
                v-if="notification.autoDismiss"
                class="h-1 bg-primary-200"
              >
                <div 
                  class="h-full bg-primary-500 transition-all"
                  :style="{ width: getProgressWidth(notification) }"
                ></div>
              </div>
            </div>
          </div>
        </transition-group>
      </div>
    </teleport>
  </template>
  
  <script setup>
  import { ref, onMounted, onUnmounted, computed } from 'vue'
  import { startPolling, stopPolling, createLocalNotification, vibrate } from '@/services/polling'
  import { messageAPI } from '@/services/api'
  
  const emit = defineEmits(['storeClicked', 'messageRead'])
  
  const notifications = ref([])
  const timers = ref({})
  
  onMounted(() => {
  // SOLO iniciar polling si está autenticado
  const authStore = useAuthStore()
  if (authStore.isAuthenticated) {
  //  startPolling(handleNewMessages, 10)
  }
})

onUnmounted(() => {
  stopPolling()
  clearAllTimers()
})
  const visibleNotifications = computed(() => {
    return notifications.value.filter(n => !n.dismissed)
  })
  
  const handleNewMessages = (messages) => {
    messages.forEach(message => {
      const notification = createLocalNotification(message)
      
      // Evitar duplicados
      if (!notifications.value.find(n => n.id === notification.id)) {
        addNotification({
          ...notification,
          autoDismiss: true,
          duration: 5000, // 5 segundos
          actions: getActionsForMessage(message)
        })
        
        // Vibrar para alertar al usuario
        vibrate([200, 100, 200])
      }
    })
  }
  
  const getActionsForMessage = (message) => {
    if (message.type === 'proximity') {
      return [
        {
          label: 'Ver tienda',
          primary: true,
          handler: () => {
            emit('storeClicked', message.store_id)
            markAsRead(message.id)
          }
        },
        {
          label: 'Cerrar',
          handler: () => {
            markAsRead(message.id)
          }
        }
      ]
    }
    
    return [
      {
        label: 'OK',
        primary: true,
        handler: () => {
          markAsRead(message.id)
        }
      }
    ]
  }
  
  const addNotification = (notification) => {
    notifications.value.unshift({
      ...notification,
      addedAt: Date.now()
    })
  
    // Auto-dismiss si está configurado
    if (notification.autoDismiss) {
      timers.value[notification.id] = setTimeout(() => {
        removeNotification(notification.id)
      }, notification.duration)
    }
  }
  
  const removeNotification = (id) => {
    const index = notifications.value.findIndex(n => n.id === id)
    if (index !== -1) {
      notifications.value[index].dismissed = true
      
      // Eliminar después de la animación
      setTimeout(() => {
        notifications.value = notifications.value.filter(n => n.id !== id)
      }, 300)
    }
  
    // Limpiar timer
    if (timers.value[id]) {
      clearTimeout(timers.value[id])
      delete timers.value[id]
    }
  }
  
  const handleAction = (action, notification) => {
    if (action.handler) {
      action.handler()
    }
    removeNotification(notification.id)
  }
  
  const markAsRead = async (messageId) => {
    try {
      await messageAPI.markAsRead(messageId)
      emit('messageRead', messageId)
    } catch (error) {
      console.error('Error marcando mensaje como leído:', error)
    }
  }
  
  const clearAllTimers = () => {
    Object.values(timers.value).forEach(timer => clearTimeout(timer))
    timers.value = {}
  }
  
  const getProgressWidth = (notification) => {
    if (!notification.autoDismiss) return '100%'
    
    const elapsed = Date.now() - notification.addedAt
    const progress = Math.max(0, 100 - (elapsed / notification.duration * 100))
    return `${progress}%`
  }
  
  const getBorderColor = (type) => {
    const colors = {
      proximity: 'border-primary-500',
      message: 'border-blue-500',
      alert: 'border-yellow-500',
      error: 'border-red-500',
      success: 'border-green-500'
    }
    return colors[type] || 'border-gray-500'
  }
  
  const getIconBgColor = (type) => {
    const colors = {
      proximity: 'bg-primary-100',
      message: 'bg-blue-100',
      alert: 'bg-yellow-100',
      error: 'bg-red-100',
      success: 'bg-green-100'
    }
    return colors[type] || 'bg-gray-100'
  }
  
  const getIcon = (type) => {
    const icons = {
      proximity: '🔔',
      message: '💬',
      alert: '⚡',
      error: '❌',
      success: '✅'
    }
    return icons[type] || '📬'
  }
  
  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now - date
    
    if (diff < 60000) return 'Ahora'
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} h`
    return date.toLocaleDateString()
  }
  
  // Exponer método para agregar notificaciones manualmente
  defineExpose({
    addNotification
  })
  </script>
  
  <style scoped>
  .slide-down-enter-active,
  .slide-down-leave-active {
    transition: all 0.3s ease;
  }
  
  .slide-down-enter-from {
    transform: translateY(-100%);
    opacity: 0;
  }
  
  .slide-down-leave-to {
    transform: translateX(100%);
    opacity: 0;
  }
  
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  </style>