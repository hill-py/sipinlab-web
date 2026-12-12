import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppLayout from '@/layouts/AppLayout.vue'
import LoginView from '@/views/LoginView.vue'

const routes = [
  { path: '/login', name: 'login', component: LoginView, meta: { title: 'Masuk', guest: true } },
  {
    path: '/',
    component: AppLayout,
    meta: { title: 'SIPINLAB', requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: 'Dasbor' },
      },
      {
        path: 'alat',
        name: 'alat',
        component: () => import('@/views/alat/AlatListView.vue'),
        meta: { title: 'Data Alat' },
      },
      {
        path: 'alat/tambah',
        name: 'alat-tambah',
        component: () => import('@/views/alat/AlatFormView.vue'),
        meta: { title: 'Tambah Alat' },
      },
      {
        path: 'alat/:id',
        name: 'alat-detail',
        component: () => import('@/views/alat/AlatDetailView.vue'),
        props: true,
        meta: { title: 'Detail Alat' },
      },
      {
        path: 'alat/:id/ubah',
        name: 'alat-ubah',
        component: () => import('@/views/alat/AlatFormView.vue'),
        props: true,
        meta: { title: 'Ubah Alat' },
      },
      {
        path: 'kategori',
        name: 'kategori',
        component: () => import('@/views/KategoriView.vue'),
        meta: { title: 'Kategori' },
      },
      {
        path: 'peminjaman',
        name: 'peminjaman',
        component: () => import('@/views/peminjaman/PeminjamanListView.vue'),
        meta: { title: 'Peminjaman' },
      },
      {
        path: 'peminjaman/tambah',
        name: 'peminjaman-tambah',
        component: () => import('@/views/peminjaman/PeminjamanFormView.vue'),
        meta: { title: 'Catat Peminjaman' },
      },
      {
        path: 'profil',
        name: 'profil',
        component: () => import('@/views/ProfilView.vue'),
        meta: { title: 'Profil' },
      },
    ],
  },
  {
    path: '/peminjaman/:id/cetak',
    name: 'peminjaman-cetak',
    component: () => import('@/views/peminjaman/PeminjamanPrintView.vue'),
    props: true,
    meta: { title: 'Bukti Peminjaman', requiresAuth: true },
  },
  {
    path: '/komponen',
    name: 'komponen',
    component: () => import('@/views/KomponenView.vue'),
    meta: { title: 'Komponen' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Halaman Tidak Ditemukan' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.matched.some((r) => r.meta.requiresAuth) && !auth.isLoggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guest && auth.isLoggedIn) {
    return { name: 'dashboard' }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} - SIPINLAB` : 'SIPINLAB'
})

export default router
