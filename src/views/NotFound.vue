<template>
    <div class="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center p-4">
      <div class="text-center">
        <div class="mb-8 animate-bounce">
          <h1 class="text-9xl font-bold text-white mb-4">404</h1>
          <div class="text-6xl mb-4">🗺️</div>
        </div>
  
        <h2 class="text-3xl font-bold text-white mb-4">¡Ups! Te perdiste</h2>
        <p class="text-xl text-primary-100 mb-8 max-w-md mx-auto">
          La página que buscás no existe. Activá tu GPS y volvé al camino.
        </p>
  
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <router-link to="/" class="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-primary-50">
            🏠 Volver al inicio
          </router-link>
          <button @click="$router.go(-1)" class="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 border-2 border-white">
            ← Volver atrás
          </button>
        </div>
      </div>
    </div>
  </template>