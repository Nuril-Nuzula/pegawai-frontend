<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { login } from '../services/api'

import {
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
  CCardGroup,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CButton,
  CAlert,
} from '@coreui/vue'

import CIcon from '@coreui/icons-vue'
import { cilUser, cilLockLocked } from '@coreui/icons'

const router = useRouter()

const username = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')

async function handleLogin() {
  errorMessage.value = ''

  if (!username.value || !password.value) {
    errorMessage.value = 'Username dan password wajib diisi'
    return
  }

  try {
    loading.value = true

    await login(username.value, password.value)

    router.push('/dashboard')
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <CContainer>
      <CRow class="justify-content-center">
        <CCol md="8" lg="6" xl="5">
          <CCardGroup>
            <CCard class="auth-card">
              <CCardBody>
                <CForm @submit.prevent="handleLogin">
                  <div class="auth-header">
                    <h1>Login</h1>
                    <p>Masuk ke dashboard pegawai</p>
                  </div>

                  <CAlert v-if="errorMessage" color="danger">
                    {{ errorMessage }}
                  </CAlert>

                  <CInputGroup class="mb-3">
                    <CInputGroupText>
                      <CIcon :icon="cilUser" />
                    </CInputGroupText>
                    <CFormInput
                      v-model="username"
                      type="text"
                      placeholder="Username"
                      autocomplete="username"
                    />
                  </CInputGroup>

                  <CInputGroup class="mb-4">
                    <CInputGroupText>
                      <CIcon :icon="cilLockLocked" />
                    </CInputGroupText>
                    <CFormInput
                      v-model="password"
                      type="password"
                      placeholder="Password"
                      autocomplete="current-password"
                    />
                  </CInputGroup>

                  <div class="d-grid">
                    <CButton color="primary" type="submit" :disabled="loading">
                      {{ loading ? 'Loading...' : 'Login' }}
                    </CButton>
                  </div>

                  <div class="auth-footer">
                    <span>Belum punya akun?</span>
                    <RouterLink to="/register">
                      Register
                    </RouterLink>
                  </div>
                </CForm>
              </CCardBody>
            </CCard>
          </CCardGroup>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>