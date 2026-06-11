<script setup>
import { computed, onMounted, ref, watch } from 'vue'

import {
  getPegawai,
  createPegawai,
  updatePegawai,
  deletePegawai,
  getImageUrl,
} from '../services/api'

import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CFormTextarea,
  CInputGroup,
  CInputGroupText,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CPagination,
  CPaginationItem,
} from '@coreui/vue'

const pegawaiList = ref([])
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const searchKeyword = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(10)

const showDeleteModal = ref(false)
const selectedDeletePegawai = ref(null)
const deleteLoading = ref(false)

const showForm = ref(false)
const submitLoading = ref(false)
const isEditMode = ref(false)
const selectedPegawaiId = ref(null)
const currentImage = ref('')
const fileInputKey = ref(0)

const form = ref({
  nama: '',
  jabatan: '',
  bidang: '',
  alamat: '',
  email: '',
  gambar: null,
  gambarLama: '',
})

const filteredPegawaiList = computed(() => {
  const keyword = searchKeyword.value.toLowerCase().trim()

  if (!keyword) {
    return pegawaiList.value
  }

  return pegawaiList.value.filter((pegawai) => {
    return (
      pegawai.nama?.toLowerCase().includes(keyword) ||
      pegawai.jabatan?.toLowerCase().includes(keyword) ||
      pegawai.bidang?.toLowerCase().includes(keyword) ||
      pegawai.email?.toLowerCase().includes(keyword) ||
      pegawai.alamat?.toLowerCase().includes(keyword)
    )
  })
})

watch(searchKeyword, () => {
  currentPage.value = 1
})

const totalPages = computed(() => {
  return Math.ceil(filteredPegawaiList.value.length / itemsPerPage.value)
})

const paginatedPegawaiList = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value

  return filteredPegawaiList.value.slice(start, end)
})

const paginationStart = computed(() => {
  if (filteredPegawaiList.value.length === 0) {
    return 0
  }

  return (currentPage.value - 1) * itemsPerPage.value + 1
})

const paginationEnd = computed(() => {
  const end = currentPage.value * itemsPerPage.value

  return Math.min(end, filteredPegawaiList.value.length)
})

function goToPage(page) {
  if (page < 1 || page > totalPages.value) {
    return
  }

  currentPage.value = page
}

const paginationItems = computed(() => {
  const total = totalPages.value
  const current = currentPage.value
  const maxVisible = 5

  if (total <= maxVisible + 2) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages = []

  if (current <= 3) {
    pages.push(1, 2, 3, 4, 5, '...', total)
  } else if (current >= total - 2) {
    pages.push(1, '...', total - 4, total - 3, total - 2, total - 1, total)
  } else {
    pages.push(1, '...', current - 2, current - 1, current, current + 1, current + 2, '...', total)
  }

  return pages
})

async function loadPegawai() {
  try {
    loading.value = true
    errorMessage.value = ''

    const data = await getPegawai()
    pegawaiList.value = data

    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value || 1
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}

function resetForm() {
  form.value = {
    nama: '',
    jabatan: '',
    bidang: '',
    alamat: '',
    email: '',
    gambar: null,
    gambarLama: '',
  }

  isEditMode.value = false
  selectedPegawaiId.value = null
  currentImage.value = ''
  fileInputKey.value++
}

function openCreateForm() {
  resetForm()
  errorMessage.value = ''
  successMessage.value = ''
  showForm.value = true
}

function openEditForm(pegawai) {
  errorMessage.value = ''
  successMessage.value = ''

  isEditMode.value = true
  selectedPegawaiId.value = pegawai.id
  currentImage.value = pegawai.gambar || ''

  form.value = {
    nama: pegawai.nama || '',
    jabatan: pegawai.jabatan || '',
    bidang: pegawai.bidang || '',
    alamat: pegawai.alamat || '',
    email: pegawai.email || '',
    gambar: null,
    gambarLama: pegawai.gambar || '',
  }

  fileInputKey.value++
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  resetForm()
}

function handleFileChange(event) {
  const file = event.target.files[0]

  if (!file) {
    form.value.gambar = null
    return
  }

  const maxSize = 2 * 1024 * 1024

  if (file.size > maxSize) {
    errorMessage.value = 'Ukuran gambar maksimal 2 MB'
    form.value.gambar = null
    event.target.value = ''
    return
  }

  errorMessage.value = ''
  form.value.gambar = file
}

async function handleSubmitPegawai() {
  errorMessage.value = ''
  successMessage.value = ''

  if (
    !form.value.nama ||
    !form.value.jabatan ||
    !form.value.bidang ||
    !form.value.alamat ||
    !form.value.email
  ) {
    errorMessage.value = 'Semua field wajib diisi'
    return
  }

  if (!isEditMode.value && !form.value.gambar) {
    errorMessage.value = 'Gambar wajib diisi saat tambah pegawai'
    return
  }

  try {
    submitLoading.value = true

    if (isEditMode.value) {
      await updatePegawai(selectedPegawaiId.value, form.value)
      successMessage.value = 'Data pegawai berhasil diupdate'
    } else {
      await createPegawai(form.value)
      successMessage.value = 'Data pegawai berhasil ditambahkan'
    }

    closeForm()
    await loadPegawai()
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    submitLoading.value = false
  }
}

function openDeleteModal(pegawai) {
  selectedDeletePegawai.value = pegawai
  showDeleteModal.value = true
}

function closeDeleteModal() {
  if (deleteLoading.value) {
    return
  }

  showDeleteModal.value = false
  selectedDeletePegawai.value = null
}

async function confirmDeletePegawai() {
  if (!selectedDeletePegawai.value) {
    return
  }

  try {
    deleteLoading.value = true
    errorMessage.value = ''
    successMessage.value = ''

    await deletePegawai(selectedDeletePegawai.value.id)

    successMessage.value = `Data ${selectedDeletePegawai.value.nama} berhasil dihapus`

    showDeleteModal.value = false
    selectedDeletePegawai.value = null

    await loadPegawai()
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    deleteLoading.value = false
  }
}

onMounted(() => {
  loadPegawai()
})
</script>

<template>
  <div class="pegawai-page">
    <div class="page-header">
      <div>
        <h2>Data Pegawai</h2>
        <p>Kelola data pegawai dari backend CodeIgniter 4</p>
      </div>

      <CButton color="primary" @click="openCreateForm">
        + Tambah Pegawai
      </CButton>
    </div>

    <CRow class="mb-4">
      <CCol md="4">
        <CCard>
          <CCardBody>
            <p class="stat-label">Total Pegawai</p>
            <h3 class="stat-number">{{ pegawaiList.length }}</h3>
          </CCardBody>
        </CCard>
      </CCol>

      <CCol md="4">
        <CCard>
          <CCardBody>
            <p class="stat-label">Hasil Filter</p>
            <h3 class="stat-number">{{ filteredPegawaiList.length }}</h3>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>

    <CAlert
      v-if="errorMessage"
      color="danger"
      dismissible
      @close="errorMessage = ''"
    >
      {{ errorMessage }}
    </CAlert>

    <CAlert
      v-if="successMessage"
      color="success"
      dismissible
      @close="successMessage = ''"
    >
      {{ successMessage }}
    </CAlert>

    <CCard>
      <CCardHeader>
        <div class="table-header">
          <div>
            <h5 class="mb-0">List Pegawai</h5>
            <small class="text-body-secondary">
              Cari berdasarkan nama, jabatan, bidang, email, atau alamat
            </small>
          </div>

          <CInputGroup class="search-input">
            <CInputGroupText>Cari</CInputGroupText>
            <CFormInput
              v-model="searchKeyword"
              type="text"
              placeholder="Ketik keyword..."
            />
          </CInputGroup>
        </div>
      </CCardHeader>

      <CCardBody>
        <div v-if="loading" class="loading-box">
          <CSpinner color="primary" />
          <p>Mengambil data pegawai...</p>
        </div>

        <CAlert v-else-if="filteredPegawaiList.length === 0" color="warning">
          Data pegawai tidak ditemukan.
        </CAlert>

        <CTable v-else hover responsive align="middle">
          <CTableHead>
            <CTableRow>
              <CTableHeaderCell>Foto</CTableHeaderCell>
              <CTableHeaderCell>Nama</CTableHeaderCell>
              <CTableHeaderCell>Jabatan</CTableHeaderCell>
              <CTableHeaderCell>Bidang</CTableHeaderCell>
              <CTableHeaderCell>Email</CTableHeaderCell>
              <CTableHeaderCell>Alamat</CTableHeaderCell>
              <CTableHeaderCell class="text-end">Aksi</CTableHeaderCell>
            </CTableRow>
          </CTableHead>

          <CTableBody>
            <CTableRow
              v-for="pegawai in paginatedPegawaiList"
              :key="pegawai.id"
            >
              <CTableDataCell>
                <img
                  v-if="pegawai.gambar"
                  class="pegawai-avatar"
                  :src="getImageUrl(pegawai.gambar)"
                  :alt="pegawai.nama"
                />

                <div v-else class="pegawai-avatar-placeholder">
                  -
                </div>
              </CTableDataCell>

              <CTableDataCell>
                <strong>{{ pegawai.nama }}</strong>
              </CTableDataCell>

              <CTableDataCell>
                
                  {{ pegawai.jabatan }}
                
              </CTableDataCell>

              <CTableDataCell>{{ pegawai.bidang }}</CTableDataCell>
              <CTableDataCell>{{ pegawai.email }}</CTableDataCell>
              <CTableDataCell>{{ pegawai.alamat }}</CTableDataCell>

              <CTableDataCell class="text-end">
                <CButton
                  color="warning"
                  variant="outline"
                  size="sm"
                  class="me-2"
                  @click="openEditForm(pegawai)"
                >
                  Edit
                </CButton>

                <CButton
                  color="danger"
                  variant="outline"
                  size="sm"
                  @click="openDeleteModal(pegawai)"
                >
                  Hapus
                </CButton>
              </CTableDataCell>
            </CTableRow>
          </CTableBody>
        </CTable>

          <div
            v-if="filteredPegawaiList.length > 0"
            class="pagination-wrapper"
          >
            <div class="pagination-info">
              Page {{ currentPage }} of {{ totalPages }} Pages.
            </div>

            <CPagination align="center" class="mb-0">
              <CPaginationItem
                :disabled="currentPage === 1"
                @click="goToPage(currentPage - 1)"
              >
                ‹
              </CPaginationItem>

              <CPaginationItem
                v-for="(page, index) in paginationItems"
                :key="`${page}-${index}`"
                :active="page === currentPage"
                :disabled="page === '...'"
                @click="page !== '...' && goToPage(page)"
              >
                {{ page }}
              </CPaginationItem>

              <CPaginationItem
                :disabled="currentPage === totalPages"
                @click="goToPage(currentPage + 1)"
              >
                ›
              </CPaginationItem>
            </CPagination>
          </div>
      </CCardBody>
    </CCard>

    <CModal
      size="lg"
      alignment="center"
      :visible="showForm"
      @close="closeForm"
    >
      <CModalHeader>
        <CModalTitle>
          {{ isEditMode ? 'Edit Pegawai' : 'Tambah Pegawai' }}
        </CModalTitle>
      </CModalHeader>

      <CForm @submit.prevent="handleSubmitPegawai">
        <CModalBody>
          <CAlert v-if="errorMessage" color="danger">
            {{ errorMessage }}
          </CAlert>

          <p v-if="isEditMode" class="text-body-secondary">
            Kosongkan gambar kalau tidak ingin mengganti foto.
          </p>

          <CRow class="g-3">
            <CCol md="6">
              <CFormLabel>Nama</CFormLabel>
              <CFormInput
                v-model="form.nama"
                type="text"
                placeholder="Masukkan nama"
              />
            </CCol>

            <CCol md="6">
              <CFormLabel>Jabatan</CFormLabel>
              <CFormInput
                v-model="form.jabatan"
                type="text"
                placeholder="Masukkan jabatan"
              />
            </CCol>

            <CCol md="6">
              <CFormLabel>Bidang</CFormLabel>
              <CFormInput
                v-model="form.bidang"
                type="text"
                placeholder="Masukkan bidang"
              />
            </CCol>

            <CCol md="6">
              <CFormLabel>Email</CFormLabel>
              <CFormInput
                v-model="form.email"
                type="email"
                placeholder="Masukkan email"
              />
            </CCol>

            <CCol md="12">
              <CFormLabel>Alamat</CFormLabel>
              <CFormTextarea
                v-model="form.alamat"
                rows="3"
                placeholder="Masukkan alamat"
              />
            </CCol>

            <CCol md="12">
              <CFormLabel>
                Gambar
                <span v-if="isEditMode" class="text-body-secondary">
                  (opsional)
                </span>
              </CFormLabel>

              <div
                v-if="isEditMode && currentImage"
                class="current-image-box"
              >
                <img
                  :src="getImageUrl(currentImage)"
                  alt="Gambar lama"
                />

                <div>
                  <strong>Gambar saat ini</strong>
                  <p>
                    Gambar lama akan tetap dipakai jika tidak memilih gambar baru.
                  </p>
                </div>
              </div>

              <CFormInput
                :key="fileInputKey"
                type="file"
                accept="image/*"
                @change="handleFileChange"
              />

              <small class="text-body-secondary">
                Format gambar JPG, JPEG, atau PNG. Maksimal 2 MB.
              </small>
            </CCol>
          </CRow>
        </CModalBody>

        <CModalFooter>
          <CButton
            type="button"
            color="secondary"
            variant="outline"
            @click="closeForm"
          >
            Batal
          </CButton>

          <CButton
            type="submit"
            color="primary"
            :disabled="submitLoading"
          >
            <CSpinner
              v-if="submitLoading"
              size="sm"
              class="me-2"
            />

            {{
              submitLoading
                ? 'Menyimpan...'
                : isEditMode
                  ? 'Update Pegawai'
                  : 'Simpan Pegawai'
            }}
          </CButton>
        </CModalFooter>
      </CForm>
    </CModal>

    <CModal
      alignment="center"
      :visible="showDeleteModal"
      @close="closeDeleteModal"
    >
      <CModalHeader>
        <CModalTitle>
          Konfirmasi Hapus
        </CModalTitle>
      </CModalHeader>

      <CModalBody>
        <CAlert color="danger">
          Data pegawai yang sudah dihapus tidak bisa dikembalikan.
        </CAlert>

        <p class="mb-2">
          Yakin mau menghapus data pegawai ini?
        </p>

        <div v-if="selectedDeletePegawai" class="delete-preview">
          <img
            v-if="selectedDeletePegawai.gambar"
            :src="getImageUrl(selectedDeletePegawai.gambar)"
            :alt="selectedDeletePegawai.nama"
          />

          <div v-else class="delete-preview-placeholder">
            -
          </div>

          <div>
            <strong>{{ selectedDeletePegawai.nama }}</strong>
            <p>{{ selectedDeletePegawai.jabatan }}</p>
            <small>{{ selectedDeletePegawai.email }}</small>
          </div>
        </div>
      </CModalBody>

      <CModalFooter>
        <CButton
          color="secondary"
          variant="outline"
          :disabled="deleteLoading"
          @click="closeDeleteModal"
        >
          Batal
        </CButton>

        <CButton
          color="danger"
          :disabled="deleteLoading"
          @click="confirmDeletePegawai"
        >
          <CSpinner
            v-if="deleteLoading"
            size="sm"
            class="me-2"
          />

          {{ deleteLoading ? 'Menghapus...' : 'Hapus' }}
        </CButton>
      </CModalFooter>
    </CModal>
  </div>
</template>

<style scoped>
.pegawai-page {
  width: 100%;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.page-header h2 {
  margin-bottom: 4px;
  font-weight: 700;
}

.page-header p {
  margin: 0;
  color: var(--cui-secondary-color);
}

.stat-label {
  margin-bottom: 6px;
  color: var(--cui-secondary-color);
  font-size: 14px;
}

.stat-number {
  margin: 0;
  font-weight: 700;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.search-input {
  max-width: 360px;
}

.loading-box {
  min-height: 220px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 16px;
  color: var(--cui-secondary-color);
}

.pegawai-avatar,
.pegawai-avatar-placeholder {
  width: 52px;
  height: 52px;
  border-radius: 12px;
}

.pegawai-avatar {
  object-fit: cover;
}

.pegawai-avatar-placeholder {
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--cui-tertiary-bg);
  color: var(--cui-secondary-color);
  font-weight: 700;
}

.current-image-box {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--cui-border-color);
  border-radius: 12px;
  background: var(--cui-tertiary-bg);
}

.current-image-box img {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: 12px;
}

.current-image-box p {
  margin: 4px 0 0;
  color: var(--cui-secondary-color);
  font-size: 14px;
}

@media (max-width: 768px) {
  .page-header,
  .table-header {
    flex-direction: column;
    align-items: stretch;
  }

  .search-input {
    max-width: 100%;
  }
}

.pagination-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--cui-border-color);
}

.pagination-info {
  color: var(--cui-body-color);
  font-size: 18px;
  font-weight: 600;
}

.pagination-wrapper .pagination {
  gap: 8px;
}

.pagination-wrapper .page-link {
  min-width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0;
  font-weight: 600;
}

@media (max-width: 768px) {
  .pagination-wrapper {
    flex-direction: column;
    align-items: stretch;
  }
}

.delete-preview {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border: 1px solid var(--cui-border-color);
  border-radius: 12px;
  background: var(--cui-tertiary-bg);
}

.delete-preview img,
.delete-preview-placeholder {
  width: 64px;
  height: 64px;
  border-radius: 12px;
}

.delete-preview img {
  object-fit: cover;
}

.delete-preview-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--cui-secondary-bg);
  color: var(--cui-secondary-color);
  font-weight: 700;
}

.delete-preview p {
  margin: 2px 0;
  color: var(--cui-secondary-color);
}

.delete-preview small {
  color: var(--cui-secondary-color);
}
</style>