import { createRouter, createWebHistory } from 'vue-router'
 
import { useAuthStore } from '@/stores';

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { public: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Auth/Login.vue'),
    meta: { guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Auth/Register.vue'),
    meta: { guest: true }
  },
  {
    path: '/vendor',
    name: 'VendorDashboard',
    component: () => import('@/views/Vendor/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/setup',
    name: 'StoreSetup',
    component: () => import('@/views/Store/Setup.vue'),
    meta: { requiresAuth: true }
  },
 
  {
    path: '/store/:id',
    name: 'StoreDetail',
    component: () => import('@/views/User/StoreDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/products',
    name: 'MyProducts',
    component: () => import('@/views/Vendor/Products.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/messages',
    name: 'Messages',
    component: () => import('@/views/Messages.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/Settings.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Guard de navegación
router.beforeEach((to) => {
  const auth = useAuthStore();
  const isAuthed = !!auth.token; // o tu getter auth.isAuthenticated

  // Rutas públicas (como Home) pasan libre
  if (to.meta?.public) return true;

  // Rutas sólo para invitados (login/register): si ya estás logueado, vuelve al Home
  if (to.meta?.guest && isAuthed) {
    return { name: 'Home' };
  }

  // Rutas que requieren auth: si no hay sesión, a Login con redirect
  if (to.meta?.requiresAuth && !isAuthed) {
    return { name: 'Login', query: { redirect: to.fullPath } };
  }

  // (Opcional) Si no declara meta y no hay sesión, exige login
  if (!to.meta?.public && !to.meta?.guest && !isAuthed) {
    return { name: 'Login', query: { redirect: to.fullPath } };
  }

  return true;
});

export default router