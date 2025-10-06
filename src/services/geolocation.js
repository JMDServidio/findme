/**
 * Servicio de Geolocalización para VendeLocal PWA
 */

let watchId = null

/**
 * Verificar si el navegador soporta geolocalización
 */
export const isGeolocationSupported = () => {
  return 'geolocation' in navigator
}

/**
 * Obtener ubicación actual del usuario (una sola vez)
 */
export const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!isGeolocationSupported()) {
      reject(new Error('Tu navegador no soporta geolocalización'))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        })
      },
      (error) => {
        let errorMessage = 'Error al obtener ubicación'
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Permiso de ubicación denegado. Activalo en la configuración del navegador.'
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Ubicación no disponible'
            break
          case error.TIMEOUT:
            errorMessage = 'Tiempo de espera agotado'
            break
        }
        
        reject(new Error(errorMessage))
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    )
  })
}

/**
 * Monitorear ubicación en tiempo real
 * @param {Function} onUpdate - Callback cuando hay cambio de ubicación
 * @param {Function} onError - Callback cuando hay error
 */
export const watchLocation = (onUpdate, onError) => {
  if (!isGeolocationSupported()) {
    onError?.(new Error('Geolocalización no soportada'))
    return null
  }

  // Si ya hay un watch activo, detenerlo primero
  if (watchId !== null) {
    stopWatchingLocation()
  }

  watchId = navigator.geolocation.watchPosition(
    (position) => {
      onUpdate({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp
      })
    },
    (error) => {
      onError?.(error)
    },
    {
      enableHighAccuracy: true,
      timeout: 30000,
      maximumAge: 10000 // Cache por 10 segundos
    }
  )

  return watchId
}

/**
 * Detener monitoreo de ubicación
 */
export const stopWatchingLocation = () => {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId)
    watchId = null
  }
}

/**
 * Calcular distancia entre dos puntos (fórmula Haversine)
 * @returns {number} Distancia en kilómetros
 */
export const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371 // Radio de la Tierra en km
  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c
  
  return distance
}

/**
 * Convertir grados a radianes
 */
const toRadians = (degrees) => {
  return degrees * (Math.PI / 180)
}

/**
 * Formatear distancia para mostrar al usuario
 */
export const formatDistance = (km) => {
  if (km < 1) {
    return `${Math.round(km * 1000)} metros`
  }
  return `${km.toFixed(1)} km`
}

/**
 * Verificar si un punto está dentro de un radio
 */
export const isWithinRadius = (lat1, lng1, lat2, lng2, radiusKm) => {
  const distance = calculateDistance(lat1, lng1, lat2, lng2)
  return distance <= radiusKm
}

/**
 * Pedir permiso de ubicación
 */
export const requestLocationPermission = async () => {
  try {
    const result = await navigator.permissions.query({ name: 'geolocation' })
    return result.state // 'granted', 'denied', 'prompt'
  } catch (error) {
    // Algunos navegadores no soportan permissions API
    return 'unknown'
  }
}

/**
 * Ordenar lista de tiendas por distancia
 */
export const sortByDistance = (stores, userLat, userLng) => {
  return stores
    .map(store => ({
      ...store,
      distance: calculateDistance(userLat, userLng, store.lat, store.lng)
    }))
    .sort((a, b) => a.distance - b.distance)
}

/**
 * Filtrar tiendas dentro de un radio
 */
export const filterByRadius = (stores, userLat, userLng, radiusKm) => {
  return stores.filter(store => 
    isWithinRadius(userLat, userLng, store.lat, store.lng, radiusKm)
  )
}

/**
 * Obtener coordenadas de Villa de las Rosas, Córdoba (default)
 */
export const getDefaultLocation = () => {
  return {
    lat: -31.8833,
    lng: -65.0167,
    name: 'Villa de las Rosas, Córdoba'
  }
}