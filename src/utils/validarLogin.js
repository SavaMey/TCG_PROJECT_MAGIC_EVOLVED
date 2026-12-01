const email_regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const espacios_regex = /\s/
const min_password = 8

export function validarLogin({ email, password }) {
  const errores = {}

  if (!email.trim()) {
    errores.email = 'Ingresa tu correo electrónico.'
  } else if (!email_regex.test(email.trim())) {
    errores.email =
      'Ingresa un correo válido, por ejemplo nombre@correo.com.'
  }

  if (!password) {
    errores.password = 'Ingresa tu contraseña.'
  } else if (espacios_regex.test(password)) {
    errores.password = 'La contraseña no puede contener espacios.'
  } else if (password.length < min_password) {
    errores.password =
      `La contraseña debe tener al menos ${min_password} caracteres.`
  }

  return errores
}

export function guardarSesion(sesion) {
  try {
    if (sesion?.invitado) {
      // El invitado dura solo mientras esta pestaña siga abierta.
      sessionStorage.setItem('sesion_invitado', JSON.stringify(sesion))

      // Elimina la sesión de invitado antigua que pudiera seguir guardada.
      localStorage.removeItem('sesion')
    } else {
      // Aqui la sesión normal se guarda.
      localStorage.setItem('sesion', JSON.stringify(sesion))
      sessionStorage.removeItem('sesion_invitado')
    }

    window.dispatchEvent(new Event('sesionActualizada'))
  } catch (error) {
    console.error('No se pudo guardar la sesión:', error)
  }
}

export function obtenerSesion() {
  try {
    const sesionLocal = JSON.parse(localStorage.getItem('sesion') || 'null')

    if (sesionLocal && !sesionLocal.invitado) {
      return sesionLocal
    }

    // Limpia invitados que quedaron guardados por la versión anterior.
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

export function cerrarSesion() {
  try {
    localStorage.removeItem('sesion')
    sessionStorage.removeItem('sesion_invitado')
    window.dispatchEvent(new Event('sesionActualizada'))
  } catch (error) {
    console.error('No se pudo cerrar la sesión:', error)
  }
}