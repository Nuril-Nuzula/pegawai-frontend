const API_BASE_URL = '/api'

export function createBasicToken(username, password) {
    return btoa(`${username}:${password}`)
}

export function saveToken(token) {
    localStorage.setItem('auth_token', token)
}

export function getToken() {
    return localStorage.getItem('auth_token')
}

export function removeToken() {
    localStorage.removeItem('auth_token')
}

export async function login(username, password) {
    const token = createBasicToken(username, password)

    const response = await fetch(`${API_BASE_URL}/pegawai`, {
        method: 'GET',
        headers: {
            'Authorization': `Basic ${token}`
        },
    })

    if (!response.ok) {
        throw new Error('Login failed')
    }

    saveToken(token)
    return true
}

export async function getPegawai() {
    const token = getToken()

    const response = await fetch(`${API_BASE_URL}/pegawai`, {
        method: 'GET',
        headers: {
            'Authorization': `Basic ${token}`
        },
    })

    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.message || 'Failed to fetch pegawai')
    }

    return result.data_pegawai
}

export function getImageUrl(filename) {
    if (!filename){ return '' }

return `${API_BASE_URL}/gambar/${filename}`
}

export async function createPegawai(payload) {
  const token = getToken()

  const formData = new FormData()
  formData.append('nama', payload.nama)
  formData.append('jabatan', payload.jabatan)
  formData.append('bidang', payload.bidang)
  formData.append('alamat', payload.alamat)
  formData.append('email', payload.email)
  formData.append('gambar', payload.gambar)

  const response = await fetch(`${API_BASE_URL}/pegawai`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${token}`,
    },
    body: formData,
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || 'Gagal menambahkan pegawai')
  }

  return result
}

export async function updatePegawai(id, payload) {
  const token = getToken()
  const hasNewImage = payload.gambar instanceof File

  let body
  const headers = {
    Authorization: `Basic ${token}`,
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
  } else {
    body = new URLSearchParams()
    body.append('nama', payload.nama)
    body.append('jabatan', payload.jabatan)
    body.append('bidang', payload.bidang)
    body.append('alamat', payload.alamat)
    body.append('email', payload.email)
    body.append('gambarLama', payload.gambarLama || '')

    headers['Content-Type'] = 'application/x-www-form-urlencoded'
  }


  const response = await fetch(`${API_BASE_URL}/pegawai/ubah/${id}`, {
    method: 'POST',
    headers,
    body,
  })

  const result = await response.json()


  if (!response.ok) {
    let message = 'Gagal mengupdate pegawai'

    if (typeof result.message === 'string') {
      message = result.message
    }

    if (typeof result.messages === 'object') {
      if (result.messages.message && typeof result.messages.message === 'object') {
        message = Object.values(result.messages.message).join(', ')
      } else {
        message = Object.values(result.messages).join(', ')
      }
    }

    throw new Error(message)
  }

  return result
}

export async function deletePegawai(id) {
  const token = getToken()

  const response = await fetch(`${API_BASE_URL}/pegawai/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Basic ${token}`,
    },
  })

  const result = await response.json()

  if (!response.ok) {
    let message = 'Gagal menghapus pegawai'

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