<template>
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-2xl mx-auto p-4">
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-2xl font-bold text-gray-900">Mensajes</h1>
          <button v-if="unreadCount > 0" @click="markAllAsRead" class="text-sm text-primary-600 hover:underline">
            Marcar todos como leídos
          </button>
        </div>
  
        <div class="flex gap-2 mb-6">
          <button
            @click="activeTab = 'unread'"
            :class="['px-4 py-2 rounded-lg font-medium transition',
              activeTab === 'unread' ? 'bg-primary-500 text-white' : 'bg-white text-gray-700']"
          >
            No leídos {{ unreadCount > 0 ? `(${unreadCount})` : '' }}
          </button>
          <button
            @click="activeTab = 'all'"
            :class="['px-4 py-2 rounded-lg font-medium transition',
              activeTab === 'all' ? 'bg-primary-500 text-white' : 'bg-white text-gray-700']"
          >
            Todos
          </button>
        </div>
  
        <div v-if="loading" class="text-center py-12">Cargando...</div>
  
        <div v-else-if="displayedMessages.length === 0" class="text-center py-12">
          <div class="text-6xl mb-4">📭</div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">No hay mensajes</h3>
        </div>
  
        <div v-else class="space-y-3">
          <div
            v-for="message in displayedMessages"
            :key="message.id"
            :class="['bg-white rounded-lg p-4 border-l-4 cursor-pointer',
              message.is_read ? 'border-gray-300' : 'border-primary-500']"
            @click="handleMessageClick(message)"
          >
            <div class="flex items-start gap-3">
              <div class="text-2xl">{{ getMessageIcon(message.type) }}</div>
              <div class="flex-1">
                <p :class="['font-semibold', message.is_read ? 'text-gray-700' : 'text-gray-900']">
                  {{ message.message }}
                </p>
                <p class="text-xs text-gray-500 mt-1">{{ formatTime(message.created_at) }}</p>
              </div>
              <button v-if="!message.is_read" @click.stop="markAsRead(message.id)" class="text-primary-600">✓</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, computed, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { useMessagesStore } from '@/stores'
  
  const router = useRouter()
  const messagesStore = useMessagesStore()
  const activeTab = ref('unread')
  const loading = ref(false)
  
  const unreadCount = computed(() => messagesStore.unreadCount)
  const displayedMessages = computed(() => {
    return activeTab.value === 'unread' ? messagesStore.unreadMessages : messagesStore.allMessages
  })
  
  onMounted(async () => {
    loading.value = true
    try {
      await messagesStore.fetchUnreadMessages()
      await messagesStore.fetchMessageHistory()
    } finally {
      loading.value = false
    }
  })
  
  const markAsRead = async (messageId) => {
    await messagesStore.markAsRead(messageId)
  }
  
  const markAllAsRead = async () => {
    await messagesStore.markAllAsRead()
  }
  
  const handleMessageClick = (message) => {
    if (!message.is_read) markAsRead(message.id)
    if (message.store_id) router.push(`/store/${message.store_id}`)
  }
  
  const getMessageIcon = (type) => {
    const icons = { proximity: '🔔', message: '💬', alert: '⚡' }
    return icons[type] || '📬'
  }
  
  const formatTime = (timestamp) => {
    const diff = new Date() - new Date(timestamp)
    if (diff < 60000) return 'Ahora'
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} h`
    return new Date(timestamp).toLocaleDateString()
  }
  </script>