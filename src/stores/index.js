import { defineStore } from 'pinia'
import {
  authAPI,
  storeAPI,
  storeSetupAPI,
  messageAPI,
  setAuthToken,
  removeAuthToken
} from '@/services/api'

// ============================================
// STORE DE AUTENTICACIÓN
// ============================================
export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    token: localStorage.getItem('auth_token') || null,
    loading: false
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    currentUser: (state) => state.user
  },

  actions: {
    async login(credentials) {
      this.loading = true
      try {
        const { data } = await authAPI.login(credentials)
        this.user = data.user
        this.token = data.token

        // Persistencia
        localStorage.setItem('user', JSON.stringify(this.user))
        // Header Authorization + guarda auth_token
        setAuthToken(this.token)

        return data
      } catch (error) {
        throw error
      } finally {
        this.loading = false
      }
    },

    async register(userData) {
      this.loading = true
      try {
        const { data } = await authAPI.register(userData)
        this.user = data.user
        this.token = data.token

        localStorage.setItem('user', JSON.stringify(this.user))
        setAuthToken(this.token)

        return data
      } catch (error) {
        throw error
      } finally {
        this.loading = false
      }
    },

    async loginWithGoogle(googleData) {
      this.loading = true
      try {
        const { data } = await authAPI.loginWithGoogle(googleData)
        this.user = data.user
        this.token = data.token

        localStorage.setItem('user', JSON.stringify(this.user))
        setAuthToken(this.token)

        return data
      } catch (error) {
        throw error
      } finally {
        this.loading = false
      }
    },

    async logout() {
      try {
        await authAPI.logout()
      } catch (error) {
        console.error('Error en logout:', error)
      } finally {
        this.user = null
        this.token = null
        removeAuthToken() // limpia header + storage
      }
    },

    async fetchUser() {
      try {
        const response = await authAPI.getUser()
        this.user = response.data
        localStorage.setItem('user', JSON.stringify(this.user))
      } catch (error) {
        console.error('Error obteniendo usuario:', error)
      }
    },

    // Llamar esto apenas arranca la app (ver main.js)
    initializeAuth() {
      const savedUser = localStorage.getItem('user')
      if (savedUser) {
        try {
          this.user = JSON.parse(savedUser)
        } catch (e) {
          console.warn('User inválido en storage, limpiando…')
          localStorage.removeItem('user')
        }
      }
      const tk = localStorage.getItem('auth_token')
      if (tk) {
        this.token = tk
        setAuthToken(tk) // reinyecta Authorization tras refresh
      }
    }
  }
})

// ============================================
// STORE DE TIENDAS
// ============================================
export const useStoresStore = defineStore('stores', {
  state: () => ({
    nearbyStores: [],
    myStore: null,
    selectedStore: null,
    userLocation: null,
    loading: false,
    lastFetch: null
  }),

  getters: {
    storeCount: (state) => state.nearbyStores.length,
    hasStore: (state) => !!state.myStore,
    storesByCategory: (state) => (category) => {
      if (category === 'todas') return state.nearbyStores
      return state.nearbyStores.filter(s => s.category === category)
    }
  },

  actions: {
    async fetchNearbyStores(lat, lng, radius = 10) {
      this.loading = true
      try {
        const response = await storeAPI.getNearby(lat, lng, radius)
        this.nearbyStores = response.data.stores || []
        this.userLocation = { lat, lng }
        this.lastFetch = new Date()
        return this.nearbyStores
      } catch (error) {
        console.error('Error buscando tiendas:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchMyStore() {
      try {
        const response = await storeSetupAPI.getMyStore()
        this.myStore = response.data
        return this.myStore
      } catch (error) {
        if (error.response?.status === 404) {
          this.myStore = null
        } else {
          console.error('Error obteniendo mi tienda:', error)
        }
        throw error
      }
    },

    async fetchStoreById(id) {
      try {
        const response = await storeAPI.getById(id)
        this.selectedStore = response.data
        return this.selectedStore
      } catch (error) {
        console.error('Error obteniendo tienda:', error)
        throw error
      }
    },

    async updateStoreMode(mode) {
      try {
        await storeAPI.toggleMode(mode)
        if (this.myStore) {
          this.myStore.mode = mode
          this.myStore.is_online = mode === 'vendedor'
        }
      } catch (error) {
        console.error('Error actualizando modo:', error)
        throw error
      }
    },

    async updateStoreLocation(lat, lng) {
      try {
        await storeAPI.updateLocation(lat, lng)
        if (this.myStore) {
          this.myStore.lat = lat
          this.myStore.lng = lng
          this.myStore.updated_at = new Date().toISOString()
        }
      } catch (error) {
        console.error('Error actualizando ubicación:', error)
        throw error
      }
    },

    clearStores() {
      this.nearbyStores = []
      this.selectedStore = null
    },

    setUserLocation(location) {
      this.userLocation = location
    }
  }
})

// ============================================
// STORE DE MENSAJES/NOTIFICACIONES
// ============================================
export const useMessagesStore = defineStore('messages', {
  state: () => ({
    unreadMessages: [],
    allMessages: [],
    stats: {
      unread_count: 0,
      today_alerts: 0,
      this_week_alerts: 0
    },
    polling: false
  }),

  getters: {
    unreadCount: (state) => state.unreadMessages.length,
    hasUnread: (state) => state.unreadMessages.length > 0
  },

  actions: {
    async fetchUnreadMessages() {
      try {
        const response = await messageAPI.getUnread()
        this.unreadMessages = response.data.messages || []
        return this.unreadMessages
      } catch (error) {
        console.error('Error obteniendo mensajes:', error)
        return []
      }
    },

    async fetchMessageHistory(page = 1) {
      try {
        const response = await messageAPI.getHistory(page, 20)
        this.allMessages = response.data.data || []
        return this.allMessages
      } catch (error) {
        console.error('Error obteniendo historial:', error)
        throw error
      }
    },

    async fetchStats() {
      try {
        const response = await messageAPI.getStats()
        this.stats = response.data
      } catch (error) {
        console.error('Error obteniendo estadísticas:', error)
      }
    },

    async markAsRead(messageId) {
      try {
        await messageAPI.markAsRead(messageId)
        this.unreadMessages = this.unreadMessages.filter(m => m.id !== messageId)

        const message = this.allMessages.find(m => m.id === messageId)
        if (message) {
          message.is_read = true
        }
      } catch (error) {
        console.error('Error marcando como leído:', error)
      }
    },

    async markAllAsRead() {
      try {
        await messageAPI.markAllAsRead()
        this.unreadMessages = []
        this.allMessages.forEach(m => { m.is_read = true })
      } catch (error) {
        console.error('Error marcando todos como leído:', error)
      }
    },

    addUnreadMessage(message) {
      // Evitar duplicados
      if (!this.unreadMessages.find(m => m.id === message.id)) {
        this.unreadMessages.unshift(message)
      }
    },

    clearMessages() {
      this.unreadMessages = []
      this.allMessages = []
    }
  }
})
