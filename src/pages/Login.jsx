import { useState } from 'react'
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom'
import { Alert, Container, Form } from 'react-bootstrap'
import { Text } from '../components/atoms/Text'
import { Input } from '../components/atoms/Input'
import { Button } from '../components/atoms/Button'
import { validarLogin, guardarSesion } from '../utils/validarLogin'
import { api, saveSession } from '../services/api'

function Login({ adminOnly = false }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [modoRegistro, setModoRegistro] = useState(false)
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
  })
  const [errores, setErrores] = useState({})
  const [errorApi, setErrorApi] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))

    if (errores[name]) {
      setErrores((prev) => ({ ...prev, [name]: undefined }))
    }

    setErrorApi('')
    setMensaje('')
  }

  const cambiarModo = () => {
    setModoRegistro((actual) => !actual)
    setErrores({})
    setErrorApi('')
    setMensaje('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const nuevosErrores = validarLogin(form)

    if (modoRegistro && !adminOnly) {
      if (!form.nombre.trim()) {
        nuevosErrores.nombre = 'Ingresa tu nombre.'
      } else if (form.nombre.trim().length > 120) {
        nuevosErrores.nombre = 'El nombre no puede superar 120 caracteres.'
      }
    }

    setErrores(nuevosErrores)
    setErrorApi('')
    setMensaje('')

    if (Object.keys(nuevosErrores).length > 0) return

    setCargando(true)

    try {
      if (modoRegistro && !adminOnly) {
        await api('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            nombre: form.nombre.trim(),
            email: form.email.trim(),
            password: form.password,
          }),
        })

        setModoRegistro(false)
        setForm((prev) => ({ ...prev, password: '' }))
        setMensaje('Cuenta creada. Ahora puedes iniciar sesión.')
        return
      }

      const sesion = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: form.email.trim(),
          password: form.password,
        }),
      })

      if (adminOnly && sesion.rol !== 'ADMIN') {
        setErrorApi('Esta cuenta no tiene permisos de administrador.')
        return
      }

      if (!adminOnly && sesion.rol === 'ADMIN') {
        setErrorApi('Usa el acceso para administradores.')
        return
      }

      saveSession(sesion)

      const destino = adminOnly
        ? '/gestion'
        : location.state?.desde ||
          (sesion.rol === 'VENDEDOR' ? '/gestion' : '/home')

      navigate(destino)
    } catch (error) {
      setErrorApi(error.message || 'No se pudo completar la solicitud.')
    } finally {
      setCargando(false)
    }
  }

  const handleInvitado = () => {
    guardarSesion({ invitado: true })
    navigate('/home')
  }

  return (
    <Container className="my-5" style={{ maxWidth: 420 }}>
      <div className="text-center mb-4">
        <Text variant="h2">
          {adminOnly
            ? 'Acceso administrador'
            : modoRegistro
              ? 'Crear cuenta de cliente'
              : 'Iniciar sesión'}
        </Text>
      </div>

      {mensaje && (
        <Alert variant="success" role="status">
          {mensaje}
        </Alert>
      )}

      {errorApi && (
        <Alert variant="danger" role="alert">
          {errorApi}
        </Alert>
      )}

      <Form
        noValidate
        onSubmit={handleSubmit}
        aria-label={
          adminOnly
            ? 'Formulario de acceso de administrador'
            : modoRegistro
              ? 'Formulario de registro'
              : 'Formulario de inicio de sesión'
        }
      >
        {modoRegistro && !adminOnly && (
          <Form.Group className="mb-3" controlId="registro-nombre">
            <Form.Label>Nombre</Form.Label>
            <Input
              type="text"
              name="nombre"
              placeholder="Tu nombre"
              autoComplete="name"
              value={form.nombre}
              onChange={handleChange}
              isInvalid={!!errores.nombre}
            />
            <Form.Control.Feedback type="invalid">
              {errores.nombre}
            </Form.Control.Feedback>
          </Form.Group>
        )}

        <Form.Group className="mb-3" controlId="login-email">
          <Form.Label>Correo electrónico</Form.Label>
          <Input
            type="email"
            name="email"
            placeholder="nombre@correo.com"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            isInvalid={!!errores.email}
          />
          <Form.Control.Feedback type="invalid">
            {errores.email}
          </Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-4" controlId="login-password">
          <Form.Label>Contraseña</Form.Label>
          <Input
            type="password"
            name="password"
            placeholder="Mínimo 8 caracteres"
            autoComplete={modoRegistro ? 'new-password' : 'current-password'}
            value={form.password}
            onChange={handleChange}
            isInvalid={!!errores.password}
          />
          <Form.Control.Feedback type="invalid">
            {errores.password}
          </Form.Control.Feedback>
        </Form.Group>

        <Button
          type="submit"
          variant="primary"
          className="w-100"
          disabled={cargando}
        >
          {cargando
            ? modoRegistro
              ? 'Creando cuenta…'
              : 'Ingresando…'
            : adminOnly
              ? 'Entrar como administrador'
              : modoRegistro
                ? 'Crear cuenta'
                : 'Entrar'}
        </Button>
      </Form>

      {!adminOnly && (
        <>
          <div className="text-center mt-3">
            {modoRegistro ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}{' '}
            <Button type="button" variant="link" onClick={cambiarModo}>
              {modoRegistro ? 'Iniciar sesión' : 'Crear cuenta'}
            </Button>
          </div>

          <div className="d-flex align-items-center my-3">
            <hr className="flex-grow-1" />
            <span className="mx-3 text-muted">o</span>
            <hr className="flex-grow-1" />
          </div>

          <Button
            type="button"
            variant="outline-secondary"
            className="w-100"
            onClick={handleInvitado}
          >
            Entrar como invitado
          </Button>
        </>
      )}

      {adminOnly && (
        <p className="text-center mt-3 mb-0">
          <RouterLink to="/login">Volver al acceso de la tienda</RouterLink>
        </p>
      )}
    </Container>
  )
}

export default Login