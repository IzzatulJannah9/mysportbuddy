import { createRouter, createWebHistory } from '@ionic/vue-router'
import { auth } from '../firebase'

// ==============================
// IMPORT HALAMAN
// ==============================

import LoginPage from '../views/LoginPage.vue'
import RegisterPage from '../views/Registerpage.vue'
import HomePage from '../views/HomePage.vue'
import WorkoutPage from '../views/WorkoutPage.vue'

// Jadwal
import JadwalPage from '../views/JadwalPage.vue'
import FormJadwalPage from '../views/FormJadwalPage.vue'

// Progress
import ProgressPage from '../views/ProgressPage.vue'
import FormProgressPage from '../views/FormProgressPage.vue'

// Rekomendasi
import RekomendasiPage from '../views/RekomendasiPage.vue'

// AI
import AiSaranPage from '../views/AiSaranPage.vue'


// ==============================
// ROUTES
// ==============================

const routes = [

  // ============================
  // HALAMAN AWAL
  // ============================
  {
    path: '/',
    redirect: '/home'
  },


  // ============================
  // LOGIN
  // ============================
  {
    path: '/login',
    name: 'Login',
    component: LoginPage
  },


  // ============================
  // REGISTER (DAFTAR AKUN)
  // ============================
  {
    path: '/register',
    name: 'Register',
    component: RegisterPage
  },


  // ============================
  // HOME / DASHBOARD
  // ============================
  {
    path: '/home',
    name: 'Home',
    component: HomePage,
    meta: { requiresAuth: true }
  },


  // ============================
  // WORKOUT
  // ============================
  {
    path: '/workout',
    name: 'Workout',
    component: WorkoutPage,
    meta: { requiresAuth: true }
  },


  // ============================
  // JADWAL
  // ============================
  {
    path: '/jadwal',
    name: 'Jadwal',
    component: JadwalPage,
    meta: { requiresAuth: true }
  },

  // Tambah Jadwal
  {
    path: '/jadwal/tambah',
    name: 'TambahJadwal',
    component: FormJadwalPage,
    meta: { requiresAuth: true }
  },

  // Edit Jadwal
  {
    path: '/jadwal/edit/:id',
    name: 'EditJadwal',
    component: FormJadwalPage,
    meta: { requiresAuth: true }
  },


  // ============================
  // PROGRESS
  // ============================
  {
    path: '/progress',
    name: 'Progress',
    component: ProgressPage,
    meta: { requiresAuth: true }
  },

  // Tambah Progress
  {
    path: '/progress/tambah',
    name: 'TambahProgress',
    component: FormProgressPage,
    meta: { requiresAuth: true }
  },

  // Edit Progress
  {
    path: '/progress/edit/:id',
    name: 'EditProgress',
    component: FormProgressPage,
    meta: { requiresAuth: true }
  },


  // ============================
  // REKOMENDASI
  // ============================
  {
    path: '/rekomendasi',
    name: 'Rekomendasi',
    component: RekomendasiPage,
    meta: { requiresAuth: true }
  },


  // ============================
  // TANYA AI
  // ============================
  {
    path: '/ai',
    name: 'AiSaran',
    component: AiSaranPage,
    meta: { requiresAuth: true }
  }

]


// ==============================
// CREATE ROUTER
// ==============================

const router = createRouter({

  history: createWebHistory(
    import.meta.env.BASE_URL
  ),

  routes

})

router.beforeEach(async (to) => {
  await auth.authStateReady()
  const isLoggedIn = Boolean(auth.currentUser)

  if (to.meta.requiresAuth && !isLoggedIn) {
    return '/login'
  }

  if ((to.path === '/login' || to.path === '/register') && isLoggedIn) {
    return '/home'
  }
})


// ==============================
// EXPORT ROUTER
// ==============================

export default router