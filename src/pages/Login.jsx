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
    codigoInvitacion: '',
  })
  const [errores, setErrores] = useState({})
  const [errorApi, setErrorApi] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))

    if (errores[name]) {
      setErrores((prev) => ({
        ...prev,
        [name]: undefined,
      }))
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

  const handleSubmit = async (event) => {
    event.preventDefault()

    const nuevosErrores = validarLogin(form)

    if (modoRegistro) {
      if (!form.nombre.trim()) {
        nuevosErrores.nombre = 'Ingresa tu nombre.'
      } else if (form.nombre.trim().length > 120) {
        nuevosErrores.nombre = 'El nombre no puede superar 120 caracteres.'
      }
    }

    if (modoRegistro && adminOnly && !form.codigoInvitacion.trim()) {
      nuevosErrores.codigoInvitacion =
        'Ingresa el código de invitación.'
    }

    setErrores(nuevosErrores)
    setErrorApi('')
    setMensaje('')

    if (Object.keys(nuevosErrores).length > 0) return

    setCargando(true)

    try {
      if (modoRegistro) {
        const rutaRegistro = adminOnly
          ? '/auth/register-admin'
          : '/auth/register'

        const datosRegistro = {
          nombre: form.nombre.trim(),
          email: form.email.trim(),
          password: form.password,
        }

        if (adminOnly) {
          datosRegistro.codigoInvitacion = form.codigoInvitacion.trim()
        }

        await api(rutaRegistro, {
          method: 'POST',
          body: JSON.stringify(datosRegistro),
        })

        setModoRegistro(false)
        setForm((prev) => ({
          ...prev,
          password: '',
          codigoInvitacion: '',
        }))
        setMensaje(
          adminOnly
            ? 'Cuenta de administrador creada. Ahora puedes iniciar sesión.'
            : 'Cuenta creada. Ahora puedes iniciar sesión.',
        )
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

      const destino =
        location.state?.desde ||
        (sesion.rol === 'ADMIN' ? '/gestion' : '/home')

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
            ? modoRegistro
              ? 'Crear cuenta admin'
              : 'Acceso administrador'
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
            ? modoRegistro
              ? 'Formulario para crear cuenta de administrador'
              : 'Formulario de acceso de administrador'
            : modoRegistro
              ? 'Formulario de registro de cliente'
              : 'Formulario de inicio de sesión'
        }
      >
        {modoRegistro && (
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

        {modoRegistro && adminOnly && (
          <Form.Group className="mb-3" controlId="registro-codigo-invitacion">
            <Form.Label>Código de invitación</Form.Label>
            <Input
              type="password"
              name="codigoInvitacion"
              placeholder="Código privado"
              autoComplete="off"
              value={form.codigoInvitacion}
              onChange={handleChange}
              isInvalid={!!errores.codigoInvitacion}
            />
            <Form.Control.Feedback type="invalid">
              {errores.codigoInvitacion}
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
              ? modoRegistro
                ? 'Crear cuenta admin'
                : 'Entrar como administrador'
              : modoRegistro
                ? 'Crear cuenta'
                : 'Entrar'}
        </Button>
      </Form>

      {adminOnly ? (
        <>
          <div className="text-center mt-3">
            {modoRegistro
              ? '¿Ya tienes cuenta de administrador?'
              : '¿Necesitas crear una cuenta?'}{' '}
            <Button type="button" variant="link" onClick={cambiarModo}>
              {modoRegistro
                ? 'Volver al login admin'
                : 'Crear cuenta admin'}
            </Button>
          </div>

          <p className="text-center mt-3 mb-0">
            <RouterLink to="/login">Volver al acceso de la tienda</RouterLink>
          </p>
        </>
      ) : (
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
    </Container>
  )
}

export default Login