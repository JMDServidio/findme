<template>
    <div class="min-h-screen bg-gray-50 py-8">
      <div class="max-w-2xl mx-auto px-4">
        <!-- Progreso -->
        <div class="mb-8">
          <div class="flex items-center justify-between mb-2">
            <h2 class="text-2xl font-bold text-gray-900">Crear tu tienda</h2>
            <span class="text-sm text-gray-600">Paso {{ currentStep }} de 4</span>
          </div>
          
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div class="bg-primary-500 h-2 rounded-full transition-all" :style="{ width: `${(currentStep / 4) * 100}%` }"></div>
          </div>
        </div>
  
        <!-- Contenido -->
        <div class="bg-white rounded-xl shadow-lg p-8">
          <!-- Paso 1: Foto -->
          <div v-if="currentStep === 1" class="space-y-6">
            <div class="text-center">
              <div class="text-6xl mb-4">📸</div>
              <h3 class="text-2xl font-bold text-gray-900 mb-2">Foto de perfil</h3>
              <p class="text-gray-600">Sube una foto que represente tu tienda</p>
            </div>
  
            <div class="flex flex-col items-center">
              <div class="w-40 h-40 mb-4 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                <img v-if="photoPreview" :src="photoPreview" class="w-full h-full object-cover" />
                <div v-else class="text-6xl">🏪</div>
              </div>
  
              <input ref="photoInput" @change="handlePhotoChange" type="file" accept="image/*" class="hidden" />
              <button @click="$refs.photoInput.click()" class="bg-primary-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-600">
                Seleccionar foto
              </button>
            </div>
          </div>
  
          <!-- Paso 2: Datos -->
          <div v-else-if="currentStep === 2" class="space-y-6">
            <div class="text-center mb-6">
              <div class="text-6xl mb-4">📝</div>
              <h3 class="text-2xl font-bold text-gray-900 mb-2">Datos de tu tienda</h3>
            </div>
  
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
              <input v-model="storeData.name" type="text" required class="input-field" placeholder="Empanadas Don Juan" />
            </div>
  
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Categoría *</label>
              <select v-model="storeData.category" required class="input-field">
                <option value="">Seleccionar</option>
                <option value="comida">🍕 Comida</option>
                <option value="artesanias">🎨 Artesanías</option>
                <option value="ropa">👕 Ropa</option>
                <option value="servicios">🔧 Servicios</option>
                <option value="otros">📦 Otros</option>
              </select>
            </div>
  
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
              <textarea v-model="storeData.description" rows="4" class="input-field"></textarea>
            </div>
          </div>
  
          <!-- Paso 3: Productos -->
          <div v-else-if="currentStep === 3" class="space-y-6">
            <div class="text-center mb-6">
              <div class="text-6xl mb-4">📦</div>
              <h3 class="text-2xl font-bold text-gray-900 mb-2">Agregá productos</h3>
              <p class="text-gray-600">Mínimo 3 productos</p>
            </div>
  
            <div v-if="products.length > 0" class="space-y-3 mb-4">
              <div v-for="(product, index) in products" :key="index" class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div class="w-16 h-16 bg-gray-200 rounded">
                  <img v-if="product.photoPreview" :src="product.photoPreview" class="w-full h-full object-cover rounded" />
                </div>
                <div class="flex-1">
                  <p class="font-semibold">{{ product.name }}</p>
                  <p class="text-sm text-primary-600">${{ product.price }}</p>
                </div>
                <button @click="removeProduct(index)" class="text-red-600">🗑️</button>
              </div>
            </div>
  
            <form @submit.prevent="addProduct" class="space-y-4 border-t pt-4">
              <h4 class="font-semibold">Agregar producto</h4>
              <input v-model="newProduct.name" type="text" required class="input-field" placeholder="Nombre" />
              <input v-model="newProduct.price" type="number" step="0.01" required class="input-field" placeholder="Precio" />
              <input @change="handleProductPhotoChange" type="file" accept="image/*" required class="input-field" />
              <button type="submit" class="w-full bg-gray-200 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-300">
                + Agregar
              </button>
            </form>
          </div>
  
          <!-- Paso 4: Ofertas destacadas -->
          <div v-else-if="currentStep === 4" class="space-y-6">
            <div class="text-center mb-6">
              <div class="text-6xl mb-4">⭐</div>
              <h3 class="text-2xl font-bold text-gray-900 mb-2">Ofertas destacadas</h3>
              <p class="text-gray-600">Seleccioná 3 productos</p>
            </div>
  
            <div class="space-y-3">
              <div
                v-for="(product, index) in products"
                :key="index"
                @click="toggleFeatured(index)"
                :class="['flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer',
                  selectedProducts.includes(index) ? 'border-yellow-400 bg-yellow-50' : 'border-gray-200']"
              >
                <div class="w-16 h-16 bg-gray-200 rounded">
                  <img v-if="product.photoPreview" :src="product.photoPreview" class="w-full h-full object-cover rounded" />
                </div>
                <div class="flex-1">
                  <p class="font-semibold">{{ product.name }}</p>
                  <p class="text-sm text-primary-600">${{ product.price }}</p>
                </div>
                <div v-if="selectedProducts.includes(index)" class="text-2xl">⭐</div>
              </div>
            </div>
            <p class="text-sm text-gray-600 text-center">{{ selectedProducts.length }} de 3 seleccionados</p>
          </div>
  
          <!-- Botones -->
          <div class="flex gap-4 mt-8">
            <button v-if="currentStep > 1" @click="currentStep--" class="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium">
              ← Anterior
            </button>
            <button @click="nextStep" :disabled="!canProceed" class="flex-1 bg-primary-500 text-white py-3 rounded-lg font-medium disabled:opacity-50">
              {{ currentStep === 4 ? '✅ Finalizar' : 'Siguiente →' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, computed } from 'vue'
  import { useRouter } from 'vue-router'
  import { storeSetupAPI } from '@/services/api'
  
  const router = useRouter()
  const currentStep = ref(1)
  const photoPreview = ref(null)
  const photoFile = ref(null)
  
  const storeData = ref({ name: '', category: '', description: '' })
  const products = ref([])
  const newProduct = ref({ name: '', price: '', photo: null, photoPreview: null })
  const selectedProducts = ref([])
  
  const canProceed = computed(() => {
    if (currentStep.value === 1) return !!photoFile.value
    if (currentStep.value === 2) return storeData.value.name && storeData.value.category
    if (currentStep.value === 3) return products.value.length >= 3
    if (currentStep.value === 4) return selectedProducts.value.length === 3
    return false
  })
  
  const handlePhotoChange = (event) => {
    const file = event.target.files[0]
    if (file) {
      photoFile.value = file
      photoPreview.value = URL.createObjectURL(file)
    }
  }
  
  const handleProductPhotoChange = (event) => {
    const file = event.target.files[0]
    if (file) {
      newProduct.value.photo = file
      newProduct.value.photoPreview = URL.createObjectURL(file)
    }
  }
  
  const addProduct = () => {
    products.value.push({ ...newProduct.value })
    newProduct.value = { name: '', price: '', photo: null, photoPreview: null }
  }
  
  const removeProduct = (index) => {
    products.value.splice(index, 1)
    selectedProducts.value = selectedProducts.value.filter(i => i !== index).map(i => i > index ? i - 1 : i)
  }
  
  const toggleFeatured = (index) => {
    const pos = selectedProducts.value.indexOf(index)
    if (pos !== -1) {
      selectedProducts.value.splice(pos, 1)
    } else if (selectedProducts.value.length < 3) {
      selectedProducts.value.push(index)
    } else {
      alert('Solo 3 productos destacados')
    }
  }
  
  const nextStep = async () => {
    if (currentStep.value === 4) {
      await finishSetup()
    } else {
      currentStep.value++
    }
  }
  
  const finishSetup = async () => {
    try {
      await storeSetupAPI.create({ name: storeData.value.name })
      
      const photoFormData = new FormData()
      photoFormData.append('photo', photoFile.value)
      await storeSetupAPI.uploadPhoto(photoFormData)
      
      await storeSetupAPI.updateInfo({
        description: storeData.value.description,
        category: storeData.value.category
      })
      
      for (const product of products.value) {
        const productFormData = new FormData()
        productFormData.append('name', product.name)
        productFormData.append('price', product.price)
        productFormData.append('photo', product.photo)
        await storeSetupAPI.addProduct(productFormData)
      }
      
      const productIds = selectedProducts.value.map(i => i + 1)
      await storeSetupAPI.setFeaturedOffers({ product_ids: productIds })
      
      alert('🎉 ¡Tienda creada!')
      router.push('/vendor')
    } catch (error) {
      alert('Error creando tienda')
    }
  }
  </script>