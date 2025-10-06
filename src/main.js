import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import './style.css'

// Crear app
const app = createApp(App)

// Usar plugins
app.use(createPinia())
app.use(router)

// Montar app
app.mount('#app')

// Registrar Service Worker para PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registrado:', registration)
      })
      .catch(error => {
        console.log('SW registro fallido:', error)
      })
  })
}