<script setup>
import { ref } from 'vue'
import { useRouter, RouterView, RouterLink } from 'vue-router'
import { logoutApi } from '../services/api'

import {
  CContainer,
  CSidebar,
  CSidebarBrand,
  CSidebarNav,
  CNavItem,
  CHeader,
  CHeaderToggler,
  CHeaderBrand,
  CHeaderNav,
  CButton,
} from '@coreui/vue'

import CIcon from '@coreui/icons-vue'
import {
  cilMenu,
  cilSpeedometer,
  cilPeople,
  cilAccountLogout,
} from '@coreui/icons'

const router = useRouter()
const sidebarVisible = ref(true)

async function handleLogout() {
  try {
    await logoutApi()
    router.push('/login')
  } catch (error) {
    alert(error.message)
  }
}
</script>

<template>
  <div class="coreui-layout">
    <CSidebar
      class="border-end"
      :visible="sidebarVisible"
    >
      <CSidebarBrand class="sidebar-brand">
        Pegawai App
      </CSidebarBrand>

      <CSidebarNav>
        <CNavItem>
          <RouterLink class="nav-link" to="/dashboard">
            <CIcon :icon="cilSpeedometer" class="nav-icon" />
            Dashboard
          </RouterLink>
        </CNavItem>

        <CNavItem>
          <RouterLink class="nav-link" to="/pegawai">
            <CIcon :icon="cilPeople" class="nav-icon" />
            Data Pegawai
          </RouterLink>
        </CNavItem>
      </CSidebarNav>
    </CSidebar>

    <div class="wrapper d-flex flex-column min-vh-100">
      <CHeader class="px-3 border-bottom">
        <CHeaderToggler @click="sidebarVisible = !sidebarVisible">
          <CIcon :icon="cilMenu" />
        </CHeaderToggler>

        <CHeaderBrand class="ms-3">
          Dashboard Admin
        </CHeaderBrand>

        <CHeaderNav class="ms-auto">
          <CButton color="danger" variant="outline" size="sm" @click="handleLogout">
            <CIcon :icon="cilAccountLogout" class="me-1" />
            Logout
          </CButton>
        </CHeaderNav>
      </CHeader>

      <main class="body flex-grow-1 px-3 py-4">
        <CContainer fluid>
          <RouterView />
        </CContainer>
      </main>
    </div>
  </div>
</template>