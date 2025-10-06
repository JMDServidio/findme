/**
 * Sistema de Polling para notificaciones
 * Simula notificaciones push consultando el servidor periódicamente
 */

import { messageAPI } from './api'

let pollingInterval = null
let isPolling = false

/**
 * Iniciar polling de mensajes no leídos
 * @param {Function} onNewMessages - Callback cuando hay mensajes nuevos
 * @param {Number} intervalSeconds - Intervalo en segundos (default: 10)
 */
export const startPolling = (onNewMessages, intervalSeconds = 10) => {
  // No iniciar si ya está corriendo
  if (isPolling) {
    console.log('Polling ya está activo')
    return
  }

  console.log(`Iniciando polling cada ${intervalSeconds} segundos`)
  isPolling = true

  // Consultar inmediatamente
  checkForNewMessages(onNewMessages)

  // Luego consultar periódicamente
  pollingInterval = setInterval(() => {
    checkForNewMessages(onNewMessages)
  }, intervalSeconds * 1000)
}

/**
 * Detener polling
 */
export const stopPolling = () => {
  if (pollingInterval) {
    clearInterval(pollingInterval)
    pollingInterval = null
    isPolling = false
    console.log('Polling detenido')
  }
}

/**
 * Verificar si hay polling activo
 */
export const isPollingActive = () => {
  return isPolling
}

/**
 * Consultar mensajes no leídos
 */
const checkForNewMessages = async (callback) => {
  try {
    const response = await messageAPI.getUnread()
    const messages = response.data.messages || []

    if (messages.length > 0) {
      console.log(`${messages.length} mensajes nuevos encontrados`)
      callback(messages)
    }
  } catch (error) {
    console.error('Error en polling:', error)
    // No detener el polling por un error temporal
  }
}

/**
 * Vibrar dispositivo si es soportado
 */
export const vibrate = (pattern = 200) => {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern)
  }
}

/**
 * Reproducir sonido de notificación
 */
export const playNotificationSound = () => {
  try {
    const audio = new Audio('/sounds/notification.mp3')
    audio.volume = 0.5
    audio.play().catch(e => console.log('No se pudo reproducir sonido:', e))
  } catch (error) {
    console.log('Audio no disponible')
  }
}

/**
 * Mostrar notificación del navegador (si está permitido)
 * Nota: En PWA esto puede funcionar en Android pero no en iOS
 */
export const showBrowserNotification = (title, options = {}) => {
  if (!('Notification' in window)) {
    console.log('Notificaciones no soportadas')
    return
  }

  if (Notification.permission === 'granted') {
    new Notification(title, {
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      vibrate: [200, 100, 200],
      ...options
    })
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        new Notification(title, options)
      }
    })
  }
}

/**
 * Pedir permiso para notificaciones del navegador
 */
export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    return 'unsupported'
  }

  if (Notification.permission === 'granted') {
    return 'granted'
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission()
    return permission
  }

  return 'denied'
}

/**
 * Crear notificación local simulada (para mostrar en la UI)
 */
export const createLocalNotification = (message) => {
  return {
    id: message.id || Date.now(),
    title: getNotificationTitle(message),
    body: message.message,
    icon: message.store?.profile_photo || '/icons/icon-192x192.png',
    storeId: message.store_id,
    storeName: message.store?.name,
    timestamp: message.created_at || new Date().toISOString(),
    type: message.type || 'alert'
  }
}

/**
 * Obtener título apropiado según tipo de mensaje
 */
const getNotificationTitle = (message) => {
  switch (message.type) {
    case 'proximity':
      return '🔔 Cliente cerca'
    case 'message':
      return '💬 Nuevo mensaje'
    case 'alert':
      return '⚡ Alerta'
    default:
      return 'VendeLocal'
  }
}

/**
 * Configurar polling inteligente basado en actividad
 * Polling rápido cuando la app está activa, lento cuando está en background
 */
export const setupSmartPolling = (onNewMessages) => {
  let fastInterval = 10 // segundos
  let slowInterval = 30 // segundos

  const startFastPolling = () => {
    stopPolling()
    startPolling(onNewMessages, fastInterval)
  }

  const startSlowPolling = () => {
    stopPolling()
    startPolling(onNewMessages, slowInterval)
  }

  // Detectar cuando la app está visible/oculta
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      startSlowPolling()
    } else {
      startFastPolling()
    }
  })

  // Iniciar con polling rápido
  startFastPolling()
}

export default {
  startPolling,
  stopPolling,
  isPollingActive,
  vibrate,
  playNotificationSound,
  showBrowserNotification,
  requestNotificationPermission,
  createLocalNotification,
  setupSmartPolling
}