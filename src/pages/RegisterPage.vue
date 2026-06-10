<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { register } from '../services/api'

import {
  CContainer,
  CRow,
  CCol,
  CCard,
  CCardBody,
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
const confirmPassword = ref('')
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

async function handleRegister() {
  errorMessage.value = ''
  successMessage.value = ''

  if (!username.value || !password.value || !confirmPassword.value) {
    errorMessage.value = 'Semua field wajib diisi'
    return
  }

  if (password.value.length < 5) {
    errorMessage.value = 'Password minimal 5 karakter'
    return
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Konfirmasi password tidak sama'
    return
  }

  try {
    loading.value = true

    await register(username.value, password.value)

    successMessage.value = 'Register berhasil, silakan login'

    setTimeout(() => {
      router.push('/login')
    }, 800)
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
          <CCard class="auth-card">
            <CCardBody>
              <CForm @submit.prevent="handleRegister">
                <div class="auth-header">
                  <h1>Register</h1>
                  <p>Buat akun baru</p>
                </div>

                <CAlert v-if="errorMessage" color="danger">
                  {{ errorMessage }}
                </CAlert>

                <CAlert v-if="successMessage" color="success">
                  {{ successMessage }}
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

                <CInputGroup class="mb-3">
                  <CInputGroupText>
                    <CIcon :icon="cilLockLocked" />
                  </CInputGroupText>
                  <CFormInput
                    v-model="password"
                    type="password"
                    placeholder="Password"
                    autocomplete="new-password"
                  />
                </CInputGroup>

                <CInputGroup class="mb-4">
                  <CInputGroupText>
                    <CIcon :icon="cilLockLocked" />
                  </CInputGroupText>
                  <CFormInput
                    v-model="confirmPassword"
                    type="password"
                    placeholder="Konfirmasi Password"
                    autocomplete="new-password"
                  />
                </CInputGroup>

                <div class="d-grid">
                  <CButton color="primary" type="submit" :disabled="loading">
                    {{ loading ? 'Loading...' : 'Register' }}
                  </CButton>
                </div>

                <div class="auth-footer">
                  <span>Sudah punya akun?</span>
                  <RouterLink to="/login">
                    Login
                  </RouterLink>
                </div>
              </CForm>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </CContainer>
  </div>
</template>