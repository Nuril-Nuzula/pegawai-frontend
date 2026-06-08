<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
// import { getPegawai, getImageUrl, removeToken } from '../services/api'
import {getPegawai, createPegawai, updatePegawai, deletePegawai, getImageUrl, removeToken,} from '../services/api'

const router = useRouter()

const pegawaiList = ref([])
const loading = ref(false)
const errorMessage = ref('')
const searchKeyword = ref('')
const showForm = ref(false)
const submitLoading = ref(false)
const isEditMode = ref(false)
const selectedPegawaiId = ref(null)
const currentImage = ref('')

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

async function loadPegawai() {
  try {
    loading.value = true
    errorMessage.value = ''

    const data = await getPegawai()
    pegawaiList.value = data
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    loading.value = false
  }
}

function openCreateForm() {
  resetForm()
  isEditMode.value = false
  selectedPegawaiId.value = null
  currentImage.value = ''
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  resetForm()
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

  const fileInput = document.getElementById('gambar')
  if (fileInput) {
    fileInput.value = ''
  }
}

function openEditForm(pegawai) {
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

  const fileInput = document.getElementById('gambar')
  if (fileInput) {
    fileInput.value = ''
  }

  showForm.value = true
}

function handleFileChange(event) {
  const file = event.target.files[0]

  if (!file) {
    form.value.gambar = null
    return
  }

  const maxSize = 2 * 1024 * 1024 // 2 MB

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
    } else {
      await createPegawai(form.value)
    }

    closeForm()
    await loadPegawai()
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    submitLoading.value = false
  }
}

function logout() {
  removeToken()
  router.push('/login')
}

onMounted(() => {
  loadPegawai()
})

async function handleDeletePegawai(pegawai) {
  const confirmation = confirm(
    `Yakin mau hapus data ${pegawai.nama}?`
  )

  if (!confirmation) {
    return
  }

  try {
    errorMessage.value = ''

    await deletePegawai(pegawai.id)

    await loadPegawai()
  } catch (error) {
    errorMessage.value = error.message
  }
}

</script>

<template>
  <div class="dashboard-page">
    <div class="topbar">
      <div>
        <h1>Dashboard Pegawai</h1>
        <p>Kelola data pegawai dari backend CI4</p>
      </div>

      <button class="logout-btn" @click="logout">
        Logout
      </button>
    </div>

    <div class="content-card">
      <div class="card-header">
        <div>
          <h2>Data Pegawai</h2>
           <p>Total: {{ filteredPegawaiList.length }} pegawai</p>
        </div>

        <button @click="openCreateForm">
             + Tambah Pegawai
        </button>
      </div>

      <div class="search-box">
        <input
          v-model="searchKeyword"
          type="text"
          placeholder="Cari nama, jabatan, bidang, email, atau alamat..."
        />
      </div>

      <form
        v-if="showForm"
        class="pegawai-form"
        @submit.prevent="handleSubmitPegawai">
        <div class="form-title">
            <h3>{{ isEditMode ? 'Edit Pegawai' : 'Tambah Pegawai' }}</h3>
            <p v-if="isEditMode">
                Kosongkan gambar kalau tidak ingin mengganti foto.
            </p>
        </div>
        <div class="form-grid">
            <div class="form-group">
            <label>Nama</label>
            <input
                v-model="form.nama"
                type="text"
                placeholder="Masukkan nama"
            />
            </div>

            <div class="form-group">
            <label>Jabatan</label>
            <input
                v-model="form.jabatan"
                type="text"
                placeholder="Masukkan jabatan"
            />
            </div>

            <div class="form-group">
            <label>Bidang</label>
            <input
                v-model="form.bidang"
                type="text"
                placeholder="Masukkan bidang"
            />
            </div>

            <div class="form-group">
            <label>Email</label>
            <input
                v-model="form.email"
                type="email"
                placeholder="Masukkan email"
            />
            </div>

            <div class="form-group form-full">
            <label>Alamat</label>
            <input
                v-model="form.alamat"
                type="text"
                placeholder="Masukkan alamat"
            />
            </div>

            <div class="form-group form-full">
                <label>
                    Gambar
                    <span v-if="isEditMode">(opsional)</span>
                </label>

                <div v-if="isEditMode && currentImage" class="current-image">
                    <img
                    :src="getImageUrl(currentImage)"
                    alt="Gambar lama"
                    />
                    <p>Gambar lama akan tetap dipakai jika tidak memilih gambar baru.</p>
                </div>

                <input
                    id="gambar"
                    type="file"
                    accept="image/*"
                    @change="handleFileChange"
                />
            </div>
        </div>

        <div class="form-actions">
            <button
            type="button"
            class="cancel-btn"
            @click="closeForm"
            >
            Batal
            </button>

            <button
            type="submit"
            :disabled="submitLoading"
            >
            {{
                submitLoading
                ? 'Menyimpan...'
                : isEditMode
                    ? 'Update Pegawai'
                    : 'Simpan Pegawai'
            }}
            </button>
        </div>
        </form>

      <p v-if="loading" class="info">
        Mengambil data...
      </p>

      <p v-else-if="errorMessage" class="error">
        {{ errorMessage }}
      </p>

      <div v-else-if="filteredPegawaiList.length === 0" class="empty">
        Data pegawai tidak ditemukan.
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Foto</th>
              <th>Nama</th>
              <th>Jabatan</th>
              <th>Bidang</th>
              <th>Email</th>
              <th>Alamat</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="pegawai in filteredPegawaiList" :key="pegawai.id">
              <td>
                <img
                  v-if="pegawai.gambar"
                  class="avatar"
                  :src="getImageUrl(pegawai.gambar)"
                  :alt="pegawai.nama"
                />

                <div v-else class="avatar-placeholder">
                  -
                </div>
              </td>

              <td>{{ pegawai.nama }}</td>
              <td>{{ pegawai.jabatan }}</td>
              <td>{{ pegawai.bidang }}</td>
              <td>{{ pegawai.email }}</td>
              <td>{{ pegawai.alamat }}</td>

              <td>
                <div class="action-buttons">
                  <button class="edit-btn" @click="openEditForm(pegawai)">
                    Edit
                  </button>

                  <button
                    class="delete-btn"
                    @click="handleDeletePegawai(pegawai)"
                  >
                    Hapus
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>