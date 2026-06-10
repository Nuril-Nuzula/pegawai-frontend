const API_BASE_URL = '/api'

export function saveToken(token) {
  localStorage.setItem('access_token', token)
}

export function getToken() {
  return localStorage.getItem('access_token')
}

export function removeToken() {
  localStorage.removeItem('access_token')
}

export function getAuthHeader() {
  const token = getToken()

  return {
    Authorization: `Bearer ${token}`,
  }
}

export async function login(username, password) {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({
      username,
      password,
    }),
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Username atau password salah')
  }

  return result
}

export async function register(username, password) {
  const response = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({
      username,
      password,
    }),
  })

  const result = await response.json()

  if (!response.ok) {
    let message = 'Register gagal'

    if (typeof result.message === 'string') {
      message = result.message
    }

    if (typeof result.messages === 'object') {
      message = Object.values(result.messages).join(', ')
    }

    throw new Error(message)
  }

  return result
}

export async function getPegawai() {
  const response = await apiFetch('/pegawai', {
    method: 'GET',
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Gagal mengambil data pegawai')
  }

  return result.data_pegawai || result.data || []
}

export function getImageUrl(filename) {
    if (!filename){ return '' }

return `${API_BASE_URL}/gambar/${filename}`
}

export async function createPegawai(payload) {
  const formData = new FormData()
  formData.append('nama', payload.nama)
  formData.append('jabatan', payload.jabatan)
  formData.append('bidang', payload.bidang)
  formData.append('alamat', payload.alamat)
  formData.append('email', payload.email)
  formData.append('gambar', payload.gambar)

  const response = await apiFetch('/pegawai', {
    method: 'POST',
    body: formData,
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Gagal menambahkan pegawai')
  }

  return result
}

export async function updatePegawai(id, payload) {
  const hasNewImage = payload.gambar instanceof File

  let body
  const options = {
    method: 'POST',
    credentials: 'include',
  }

  if (hasNewImage) {
    body = new FormData()
    body.append('nama', payload.nama)
    body.append('jabatan', payload.jabatan)
    body.append('bidang', payload.bidang)
    body.append('alamat', payload.alamat)
    body.append('email', payload.email)
    body.append('gambarLama', payload.gambarLama || '')
    body.append('gambar', payload.gambar)

    options.body = body
  } else {
    body = new URLSearchParams()
    body.append('nama', payload.nama)
    body.append('jabatan', payload.jabatan)
    body.append('bidang', payload.bidang)
    body.append('alamat', payload.alamat)
    body.append('email', payload.email)
    body.append('gambarLama', payload.gambarLama || '')

    options.headers = {
      'Content-Type': 'application/x-www-form-urlencoded',
    }

    options.body = body
  }

  const response = await apiFetch(`/pegawai/ubah/${id}`, options)

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Gagal mengupdate pegawai')
  }

  return result
}

export async function deletePegawai(id) {
  const response = await apiFetch(`/pegawai/${id}`, {
    method: 'DELETE',
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Gagal menghapus pegawai')
  }

  return result
}

export async function logoutApi() {
  const response = await fetch(`${API_BASE_URL}/logout`, {
    method: 'POST',
    credentials: 'include',
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Gagal logout')
  }

  return result
}

//check session token valid or not
// export async function checkSession() {
//   const token = getToken()

//   if (!token) {
//     return false
//   }

//   const response = await fetch(`${API_BASE_URL}/check-token`, {
//     method: 'GET',
//     headers: {
//       ...getAuthHeader(),
//     },
//   })

//   if (!response.ok) {
//     removeToken()
//     return false
//   }

//   return true
// }

export async function checkSession() {
  const response = await fetch(`${API_BASE_URL}/check-token`, {
    method: 'GET',
    credentials: 'include',
  })

  return response.ok
}

export async function profile() {
  const response = await fetch(`${API_BASE_URL}/profile`, {
    method: 'GET',
    credentials: 'include',
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Gagal mengambil profile')
  }

  return result.user
}

export async function refreshToken() {
  const response = await fetch(`${API_BASE_URL}/refresh-token`, {
    method: 'POST',
    credentials: 'include',
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Gagal refresh token')
  }

  return result
}

async function apiFetch(path, options = {}) {
  let response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
  })

  if (response.status !== 401) {
    return response
  }

  const refreshResponse = await fetch(`${API_BASE_URL}/refresh-token`, {
    method: 'POST',
    credentials: 'include',
  })

  if (!refreshResponse.ok) {
    throw new Error('Session sudah habis, silakan login ulang')
  }

  response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include',
  })

  return response
}

