const API_URL = import.meta.env.VITE_API_URL || ''

export function getSession() {
  try {
    const sesionLocal = JSON.parse(localStorage.getItem('sesion') || 'null')

    if (sesionLocal && !sesionLocal.invitado) {
      return sesionLocal
    }

    // Limpia invitados guardados por la versión anterior.
    if (sesionLocal?.invitado) {
      localStorage.removeItem('sesion')
    }

    const sesionInvitado = JSON.parse(
      sessionStorage.getItem('sesion_invitado') || 'null',
    )

    return sesionInvitado?.invitado ? sesionInvitado : null
  } catch {
    return null
  }
}

export function saveSession(session) {
  localStorage.setItem('sesion', JSON.stringify(session))
  sessionStorage.removeItem('sesion_invitado')
  window.dispatchEvent(new Event('sesionActualizada'))
}

export function clearSession() {
  localStorage.removeItem('sesion')
  sessionStorage.removeItem('sesion_invitado')
  window.dispatchEvent(new Event('sesionActualizada'))
}

export async function api(path, options = {}) {
  const session = getSession()
  const headers = new Headers(options.headers || {})

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (session?.token) {
    headers.set('Authorization', `Bearer ${session.token}`)
  }

  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    let message = `Error ${response.status}`

    try {
      const body = await response.json()
      message = body.message || body.mensaje || message
    } catch {
      // La respuesta no contenía JSON.
    }

    throw new Error(message)
  }

  return response.status === 204 ? null : response.json()
}

export function normalizeProduct(product) {
  return {
    ...product,
    id: Number(product.id),
    price: Number(product.price),
    game: product.game || 'TCG',
    image: product.image || '/images/77610.webp',
  }
}