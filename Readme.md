# 🏪 VendeLocal - Marketplace Hiperlocal PWA

Una Progressive Web App para comprar y vender productos en tu vecindario usando geolocalización en tiempo real.

## 📋 Características

- ✅ PWA instalable (funciona como app nativa)
- 📍 Geolocalización en tiempo real
- 🗺️ Mapa interactivo con OpenStreetMap (gratis)
- 🔔 Notificaciones por polling (sin servicios pagos)
- 🛒 Modo vendedor/usuario
- 📦 Gestión de productos con fotos y videos
- 💰 Modelo freemium (10 productos gratis)
- 🌐 Funciona offline con caché

---

## 🚀 Instalación

### **Prerrequisitos**

- PHP 8.1+
- Composer
- Node.js 18+
- MySQL/MariaDB
- Hosting con soporte PHP

### **1. Backend (Laravel)**

```bash
# Clonar o crear proyecto Laravel
composer create-project laravel/laravel vendelocal-api
cd vendelocal-api

# Instalar dependencias adicionales
composer require laravel/sanctum

# Configurar .env
cp .env.example .env
```

**Editar `.env`:**
```env
APP_NAME=VendeLocal
APP_URL=https://vendelocal.craneosoluciones.net

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=vendelocal
DB_USERNAME=root
DB_PASSWORD=

FILESYSTEM_DISK=public
```

```bash
# Crear base de datos
mysql -u root -p
CREATE DATABASE vendelocal;
exit;

# Copiar archivos del proyecto
# - Modelos en app/Models/
# - Controladores en app/Http/Controllers/
# - Rutas en routes/api.php

# Ejecutar migraciones (copiar el SQL del artifact)
# Importar el schema SQL en MySQL

# Generar key
php artisan key:generate

# Crear storage link
php artisan storage:link

# Instalar Sanctum
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate

# Iniciar servidor
php artisan serve
```

### **2. Frontend (Vue PWA)**

```bash
# Crear proyecto
npm create vite@latest vendelocal-pwa -- --template vue
cd vendelocal-pwa

# Instalar dependencias
npm install vue-router@4 pinia@2 axios leaflet vite-plugin-pwa tailwindcss autoprefixer postcss

# Copiar archivos del proyecto
# - Estructura completa de src/
# - Todos los componentes, vistas, stores, etc.

# Inicializar Tailwind
npx tailwindcss init -p

# Crear archivo .env
```

**`.env` del frontend:**
```env
VITE_API_URL=https://vendelocal.craneosoluciones.net/api
```

```bash
# Iniciar servidor de desarrollo
npm run dev

# Build para producción
npm run build
```

---

## 📁 Estructura del Proyecto

### **Backend (Laravel)**
```
vendelocal-api/
├── app/
│   ├── Http/Controllers/
│   │   ├── AuthController.php
│   │   ├── StoreController.php
│   │   └── MessageController.php
│   └── Models/
│       ├── User.php
│       ├── Store.php
│       ├── Product.php
│       ├── FeaturedOffer.php
│       ├── Message.php
│       └── LocationHistory.php
├── routes/
│   └── api.php
├── database/
│   └── migrations/
└── storage/
    └── app/public/
```

### **Frontend (Vue PWA)**
```
vendelocal-pwa/
├── src/
│   ├── components/
│   │   ├── MapView.vue
│   │   ├── StoreCard.vue
│   │   ├── ModeToggle.vue
│   │   └── NotificationToast.vue
│   ├── views/
│   │   ├── Home.vue
│   │   ├── Auth/
│   │   │   ├── Login.vue
│   │   │   └── Register.vue
│   │   ├── Vendor/
│   │   │   ├── Dashboard.vue
│   │   │   └── Products.vue
│   │   └── User/
│   │       ├── ListView.vue
│   │       └── StoreDetail.vue
│   ├── services/
│   │   ├── api.js
│   │   ├── geolocation.js
│   │   └── polling.js
│   ├── stores/
│   │   └── index.js
│   ├── router/
│   │   └── index.js
│   └── App.vue
├── public/
│   ├── icons/
│   └── manifest.json
├── vite.config.js
└── tailwind.config.js
```

---

## 🔧 Configuración

### **Laravel CORS (config/cors.php)**

```php
'paths' => ['api/*'],
'allowed_origins' => ['https://localhost:3000', 'https://tudominio.com'],
'allowed_methods' => ['*'],
'allowed_headers' => ['*'],
'exposed_headers' => [],
'max_age' => 0,
'supports_credentials' => false,
```

### **Subir a Hosting**

#### **Backend:**
1. Subir archivos Laravel al hosting (ej: `/public_html/api/`)
2. Configurar `.env` con credenciales de producción
3. Ejecutar:
```bash
composer install --optimize-autoloader --no-dev
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

#### **Frontend:**
1. Build:
```bash
npm run build
```
2. Subir carpeta `dist/` al hosting (ej: `/public_html/`)
3. Configurar archivo `.htaccess` para SPA:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

---

## 🌐 Uso

### **Como Vendedor:**

1. Registrarse / Login
2. Crear tienda (4 pasos):
   - Subir foto de perfil
   - Completar datos
   - Agregar productos (fotos/videos)
   - Seleccionar 3 ofertas destacadas
3. Activar "Modo Vendedor"
4. Actualizar ubicación manualmente
5. Recibir alertas cuando clientes estén cerca

### **Como Usuario/Comprador:**

1. Registrarse / Login
2. Activar ubicación
3. Ver tiendas en mapa o lista
4. Filtrar por categoría
5. Ver ofertas y productos
6. Alertar al vendedor cuando estés cerca

---

## 🔔 Sistema de Notificaciones

El sistema usa **polling** en lugar de push notifications:

- La app consulta el servidor cada 10 segundos
- Cuando hay mensajes nuevos, se muestran como notificaciones locales
- Vibración del dispositivo al recibir alertas
- No requiere servicios pagos (Firebase, Pusher, etc.)

---

## 📊 Base de Datos

Importar el schema SQL completo del artifact `vendelocal_database`

Tablas principales:
- `users` - Usuarios
- `stores` - Tiendas
- `products` - Productos
- `featured_offers` - 3 ofertas destacadas por tienda
- `messages` - Mensajes/alertas
- `location_history` - Historial de ubicaciones

---

## 🚦 Flujo Completo

```
1. Usuario se registra
2. Crea su tienda (setup en 4 pasos)
3. Toggle modo "Vendedor" → actualiza ubicación
4. Otros usuarios cerca ven su tienda en el mapa
5. Usuario clickea "Alertar vendedor"
6. Vendedor recibe notificación (polling)
7. Ambos pueden ver info de la tienda
```

---

## 🛠️ Desarrollo Local

```bash
# Terminal 1: Laravel
cd vendelocal-api
php artisan serve

# Terminal 2: Vue
cd vendelocal-pwa
npm run dev

# Abrir: https://localhost:3000
```

---

## 📱 Instalación como PWA

1. Abrir la web en Chrome/Safari mobile
2. Click en "Agregar a pantalla de inicio"
3. La app se instala como nativa
4. Funciona offline con caché

---

## 🎨 Personalización

### Colores (tailwind.config.js):
```javascript
colors: {
  primary: {
    500: '#10b981', // Verde por defecto
    // Cambiar por el color de tu marca
  }
}
```

### Categorías (agregar en todos los archivos):
```javascript
const categories = [
  { value: 'tu_categoria', label: 'Tu Categoría', icon: '🎯' }
]
```

---

## 🐛 Troubleshooting

### Error CORS:
- Verificar `config/cors.php` en Laravel
- Agregar dominio en `allowed_origins`

### Ubicación no funciona:
- Verificar que esté en HTTPS (requerido por navegadores)
- Dar permisos de ubicación en el navegador

### Imágenes no cargan:
- Ejecutar `php artisan storage:link`
- Verificar permisos de carpeta `storage/`

### Polling no funciona:
- Verificar token de autenticación
- Ver console del navegador para errores

---

## 📈 Escalabilidad

**Para 500-2000 usuarios:**
- Hosting actual es suficiente
- MySQL con índices en `lat`, `lng`

**Para 10k+ usuarios:**
- Migrar a VPS (DigitalOcean $5/mes)
- PostgreSQL con PostGIS
- Redis para caché

**Para 100k+ usuarios:**
- Cloud (AWS/Google Cloud)
- Load balancer
- CDN para imágenes (Cloudinary)

---

## 📄 Licencia

MIT License - Usá y modificá como quieras

---

## 🤝 Contribuir

Este es tu proyecto! Modificalo como necesites para tu comunidad.

---

## 📞 Soporte

Si tenés dudas:
1. Revisá la consola del navegador (F12)
2. Verificá logs de Laravel (`storage/logs/`)
3. Probá endpoints en Postman

---

## ✨ Próximas Mejoras

- [ ] Chat entre usuario y vendedor
- [ ] Sistema de valoraciones
- [ ] Pagos integrados
- [ ] Estadísticas avanzadas
- [ ] Modo oscuro
- [ ] Múltiples idiomas

---

¡Éxito con tu proyecto! 🚀