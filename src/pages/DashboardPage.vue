<script setup>
import { ref, onMounted } from 'vue'
import { profile, getPegawai } from '../services/api'

import {
  CRow,
  CCol,
  CCard,
  CCardBody,
  CCardTitle,
  CCardText,
} from '@coreui/vue'

const currentUser = ref(null)
const totalPegawai = ref(0)

onMounted(async () => {
  currentUser.value = await profile()

  const data = await getPegawai()
  totalPegawai.value = data.length
})
</script>

<template>
  <div>
    <h2 class="mb-4">Dashboard</h2>

    <CRow>
      <CCol md="6" lg="4">
        <CCard>
          <CCardBody>
            <CCardTitle>Total Pegawai</CCardTitle>
            <CCardText class="dashboard-number">
              {{ totalPegawai }}
            </CCardText>
          </CCardBody>
        </CCard>
      </CCol>

      <CCol md="6" lg="4">
        <CCard>
          <CCardBody>
            <CCardTitle>User Login</CCardTitle>
            <CCardText>
              {{ currentUser?.username || '-' }}
            </CCardText>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  </div>
</template>