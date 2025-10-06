<template>
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-4xl mx-auto p-4">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Mis Productos</h1>
            <p class="text-gray-600">{{ products.length }} productos</p>
          </div>
          <button @click="showAddProduct = true" class="bg-primary-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-600 flex items-center gap-2">
            <span>+</span> Agregar Producto
          </button>
        </div>
  
        <!-- Grid de productos -->
        <div v-if="products.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div v-for="product in products" :key="product.id" class="bg-white rounded-xl shadow overflow-hidden hover:shadow-lg transition group">
            <div class="relative h-48 bg-gray-200">
              <img v-if="product.photo" :src="getPhotoUrl(product.photo)" class="w-full h-full object-cover" />
              <div v-else class="w-full h-full flex items-center justify-center text-6xl">📦</div>
              
              <div class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <button @click="editProduct(product)" class="bg-white text-gray-900 p-2 rounded-full hover:bg-gray-100">✏️</button>
                <button @click="deleteProduct(product)" class="bg-red-500 text-white p-2 rounded-full hover:bg-red-600">🗑️</button>
              </div>
            </div>
  
            <div class="p-4">
              <h3 class="font-semibold text-lg text-gray-900 mb-1">{{ product.name }}</h3>
              <p class="text-sm text-gray-600 mb-3 line-clamp-2">{{ product.description || 'Sin descripción' }}</p>
              <p class="text-2xl font-bold text-primary-600">${{ formatPrice(product.price) }}</p>
            </div>
          </div>
        </div>
  
        <!-- Sin productos -->
        <div v-else class="text-center py-16">
          <div class="text-6xl mb-4">📦</div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">No tenés productos aún</h3>
          <p class="text-gray-600 mb-6">Agregá tu primer producto para empezar a vender</p>
          <button @click="showAddProduct = true" class="bg-primary-500 text-white px-8 py-3 rounded-lg font-medium hover:bg-primary-600">
            Agregar Producto
          </button>
        </div>
  
        <!-- Modal agregar/editar producto -->
        <transition name="fade">
          <div v-if="showAddProduct" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" @click="closeModal">
            <div class="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" @click.stop>
              <div class="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
                <h2 class="text-xl font-bold">{{ editingProduct ? 'Editar' : 'Nuevo' }} Producto</h2>
                <button @click="closeModal" class="p-2 hover:bg-gray-100 rounded-full">✕</button>
              </div>
  
              <form @submit.prevent="saveProduct" class="p-6 space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
                  <input v-model="productForm.name" type="text" required class="input-field" placeholder="Ej: Empanadas de carne" />
                </div>
  
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
                  <textarea v-model="productForm.description" rows="3" class="input-field"></textarea>
                </div>
  
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Precio *</label>
                  <input v-model="productForm.price" type="number" step="0.01" required class="input-field" placeholder="0.00" />
                </div>
  
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Foto *</label>
                  <input @change="handlePhotoChange" type="file" accept="image/*" class="input-field" />
                </div>
  
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Video (opcional, máx 5seg)</label>
                  <input @change="handleVideoChange" type="file" accept="video/*" class="input-field" />
                </div>
  
                <button type="submit" :disabled="saving" class="btn-primary w-full">
                  {{ saving ? 'Guardando...' : (editingProduct ? 'Actualizar' : 'Agregar') }}
                </button>
              </form>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue'
  import { storeSetupAPI } from '@/services/api'
  
  const products = ref([])
  const showAddProduct = ref(false)
  const editingProduct = ref(null)
  const saving = ref(false)
  
  const productForm = ref({
    name: '',
    description: '',
    price: '',
    photo: null,
    video: null
  })
  
  onMounted(async () => {
    await loadProducts()
  })
  
  const loadProducts = async () => {
    try {
      const response = await storeSetupAPI.getMyStore()
      products.value = response.data.products || []
    } catch (error) {
      console.error('Error:', error)
    }
  }
  
  const handlePhotoChange = (event) => {
    productForm.value.photo = event.target.files[0]
  }
  
  const handleVideoChange = (event) => {
    productForm.value.video = event.target.files[0]
  }
  
  const saveProduct = async () => {
    saving.value = true
    try {
      const formData = new FormData()
      formData.append('name', productForm.value.name)
      formData.append('description', productForm.value.description)
      formData.append('price', productForm.value.price)
      if (productForm.value.photo) formData.append('photo', productForm.value.photo)
      if (productForm.value.video) formData.append('video', productForm.value.video)
  
      await storeSetupAPI.addProduct(formData)
      await loadProducts()
      closeModal()
      alert('✅ Producto guardado')
    } catch (error) {
      alert('❌ Error guardando producto')
    } finally {
      saving.value = false
    }
  }
  
  const editProduct = (product) => {
    editingProduct.value = product
    productForm.value = { ...product }
    showAddProduct.value = true
  }
  
  const deleteProduct = (product) => {
    if (confirm(`¿Eliminar "${product.name}"?`)) {
      alert('Función en desarrollo')
    }
  }
  
  const closeModal = () => {
    showAddProduct.value = false
    editingProduct.value = null
    productForm.value = { name: '', description: '', price: '', photo: null, video: null }
  }
  
  const getPhotoUrl = (path) => {
    if (path.startsWith('http')) return path
    return `${import.meta.env.VITE_API_URL}/../storage/${path}`
  }
  
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-AR').format(price)
  }
  </script>
  
  <style scoped>
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  </style>