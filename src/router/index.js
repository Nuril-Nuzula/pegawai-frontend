import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from '../pages/LoginPage.vue'
import DashboardPage from '../pages/DashboardPage.vue'
import { checkSession } from '../services/api'
import RegisterPage from '../pages/RegisterPage.vue'
import { profile } from '../services/api'
import PegawaiPage from '../pages/PegawaiPage.vue'
import AppLayout from '../layouts/AppLayout.vue'

const routes = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/login',
    component: LoginPage,
  },
  {
    path: '/register',
    component: RegisterPage,
  },
  {
    path: '/',
    component: AppLayout,
    meta: {
      requiresAuth: true,
    },
    children: [
      {
        path: 'dashboard',
        component: DashboardPage,
      },
      {
        path: 'pegawai',
        component: PegawaiPage,
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth || to.matched.some((record) => record.meta.requiresAuth)) {
    try {
      await profile()
      return true
    } catch (error) {
      return '/login'
    }
  }

  if (to.path === '/login') {
    try {
      await profile()
      return '/dashboard'
    } catch (error) {
      return true
    }
  }

  return true
})

export default router