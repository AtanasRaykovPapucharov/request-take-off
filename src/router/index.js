import { defineRouter } from '#q-app'
import { createRouter, createWebHashHistory, createMemoryHistory } from 'vue-router'

const routes = [{
  path: '/', component: () => import('@/layouts/MainLayout.vue'), children: [
    { path: '', name: 'menu', component: () => import('@/pages/MenuPage.vue') },
    { path: 'book', name: 'book', component: () => import('@/pages/BookPage.vue') },
    { path: 'academy', name: 'academy', component: () => import('@/pages/AcademyPage.vue') },
    { path: 'academy/:lab', name: 'lab', component: () => import('@/pages/LabPage.vue') },
    { path: 'simulator', name: 'simulator', component: () => import('@/pages/SimulatorPage.vue') },
    { path: 'profile', name: 'profile', component: () => import('@/pages/ProfilePage.vue') },
    { path: 'settings', name: 'settings', component: () => import('@/pages/SettingsPage.vue') }
  ]
}, { path: '/:rest(.*)*', redirect: '/' }]

export default defineRouter(() => {
  let framed = false
  try { framed = window.self !== window.top } catch { framed = true }
  // Inside someone else's page the address bar is not ours, so keep the route in memory.
  return createRouter({ scrollBehavior: () => ({ left: 0, top: 0 }), routes, history: framed ? createMemoryHistory() : createWebHashHistory() })
})
