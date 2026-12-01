import { useEffect, useState } from 'react'
import {
  Alert,
  Button,
  Container,
  Form,
  Spinner,
  Table,
} from 'react-bootstrap'
import { Link, useLocation } from 'react-router-dom'
import { api, normalizeProduct } from '../services/api'
import { formatPrice } from '../utils/formatPrice'
import { Text } from '../components/atoms/Text'

const formularioProductoInicial = {
  game: '',
  name: '',
  description: '',
  price: '',
  image: '',
  stock: '0',
  activo: true,
}

const formularioUsuarioInicial = {
  nombre: '',
  email: '',
  password: '',
  rolId: '2',
  activo: true,
}

export default function Gestion() {
  const { pathname } = useLocation()
  const usersPage = pathname.endsWith('/usuarios')
  const ordersPage = pathname.endsWith('/pedidos')
  const section = usersPage ? 'usuarios' : ordersPage ? 'pedidos' : 'productos'

  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [reload, setReload] = useState(0)

  const [editingProductId, setEditingProductId] = useState(null)
  const [productForm, setProductForm] = useState(formularioProductoInicial)

  const [editingUserId, setEditingUserId] = useState(null)
  const [userForm, setUserForm] = useState(formularioUsuarioInicial)

  useEffect(() => {
    setLoading(true)
    setError('')

    api(`/${section}`)
      .then((data) => {
        setRows(
          section === 'productos'
            ? data.map(normalizeProduct)
            : data,
        )
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [section, reload])

  const handleChange = (event, setForm) => {
    const { name, value, type, checked } = event.target

    setForm((actual) => ({
      ...actual,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  // PRODUCTOS

  const handleEditarProducto = (product) => {
    setEditingProductId(product.id)
    setProductForm({
      game: product.game || '',
      name: product.name || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      image: product.image || '',
      stock: String(product.stock ?? 0),
      activo: product.activo !== false,
    })
    setMensaje('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancelarEdicionProducto = () => {
    setEditingProductId(null)
    setProductForm(formularioProductoInicial)
    setError('')
    setMensaje('')
  }

  const handleGuardarProducto = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMensaje('')

    const producto = {
      game: productForm.game.trim(),
      name: productForm.name.trim(),
      description: productForm.description.trim(),
      price: Number(productForm.price),
      image: productForm.image.trim(),
      stock: Number(productForm.stock),
      activo: productForm.activo,
    }

    try {
      if (editingProductId) {
        await api(`/productos/${editingProductId}`, {
          method: 'PUT',
          body: JSON.stringify(producto),
        })
        setMensaje('Producto actualizado correctamente.')
      } else {
        await api('/productos', {
          method: 'POST',
          body: JSON.stringify(producto),
        })
        setMensaje('Producto creado correctamente.')
      }

      setEditingProductId(null)
      setProductForm(formularioProductoInicial)
      setReload((actual) => actual + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleCambiarEstadoProducto = async (product) => {
    setError('')
    setMensaje('')

    try {
      if (product.activo) {
        const confirmar = window.confirm(
          `¿Quieres desactivar "${product.name}"?`,
        )
        if (!confirmar) return

        await api(`/productos/${product.id}`, { method: 'DELETE' })
        setMensaje('Producto desactivado.')
      } else {
        await api(`/productos/${product.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            game: product.game,
            name: product.name,
            description: product.description || '',
            price: product.price,
            image: product.image || '',
            stock: product.stock ?? 0,
            activo: true,
          }),
        })
        setMensaje('Producto activado.')
      }

      setReload((actual) => actual + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  // PEDIDOS

  const handleActualizarEstadoPedido = async (order, nuevoEstado) => {
    setError('')
    setMensaje('')

    try {
      await api(`/pedidos/${order.id}`, {
        method: 'PUT',
        body: JSON.stringify({ estado: nuevoEstado }),
      })

      setMensaje(`Pedido #${order.id} actualizado a ${nuevoEstado}.`)
      setReload((actual) => actual + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleCancelarPedido = async (order) => {
    const confirmar = window.confirm(
      `¿Quieres cancelar el pedido #${order.id}? El stock de sus productos se restaurará.`,
    )

    if (!confirmar) return

    setError('')
    setMensaje('')

    try {
      await api(`/pedidos/${order.id}`, { method: 'DELETE' })
      setMensaje(`Pedido #${order.id} cancelado.`)
      setReload((actual) => actual + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  // USUARIOS

  const handleEditarUsuario = (user) => {
    setEditingUserId(user.id)
    setUserForm({
      nombre: user.nombre || '',
      email: user.email || '',
      password: '',
      // Convierte las cuentas VENDEDOR antiguas al perfil ADMIN, ya que al final son lo mismo.
      rolId: String(
        user.rolNombre === 'VENDEDOR' ? 1 : user.rolId,
      ),
      activo: user.activo !== false,
    })
    setMensaje('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancelarEdicionUsuario = () => {
    setEditingUserId(null)
    setUserForm(formularioUsuarioInicial)
    setError('')
    setMensaje('')
  }

  const handleGuardarUsuario = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMensaje('')

    const usuario = {
      nombre: userForm.nombre.trim(),
      email: userForm.email.trim(),
      password: userForm.password.trim() || null,
      rolId: Number(userForm.rolId),
      activo: userForm.activo,
    }

    try {
      if (editingUserId) {
        await api(`/usuarios/${editingUserId}`, {
          method: 'PUT',
          body: JSON.stringify(usuario),
        })
        setMensaje('Usuario actualizado correctamente.')
      } else {
        await api('/usuarios', {
          method: 'POST',
          body: JSON.stringify(usuario),
        })
        setMensaje('Usuario creado correctamente.')
      }

      setEditingUserId(null)
      setUserForm(formularioUsuarioInicial)
      setReload((actual) => actual + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleCambiarEstadoUsuario = async (user) => {
    setError('')
    setMensaje('')

    try {
      if (user.activo) {
        const confirmar = window.confirm(
          `¿Quieres desactivar la cuenta de ${user.nombre}?`,
        )
        if (!confirmar) return

        await api(`/usuarios/${user.id}`, { method: 'DELETE' })
        setMensaje('Usuario desactivado.')
      } else {
        await api(`/usuarios/${user.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            nombre: user.nombre,
            email: user.email,
            password: null,
            rolId: user.rolNombre === 'VENDEDOR' ? 1 : user.rolId,
            activo: true,
          }),
        })
        setMensaje('Usuario activado.')
      }

      setReload((actual) => actual + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Container as="main" className="my-5">
      <Text variant="h1">
        {usersPage ? 'Usuarios' : ordersPage ? 'Órdenes' : 'Productos'}
      </Text>

      <div className="d-flex gap-3 mb-4">
        <Link to="/gestion/productos">Productos</Link>
        <Link to="/gestion/pedidos">Órdenes</Link>
        <Link to="/gestion/usuarios">Usuarios</Link>
      </div>

      {mensaje && <Alert variant="success">{mensaje}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      {section === 'productos' && (
        <section className="mb-5">
          <h2>
            {editingProductId ? 'Editar producto' : 'Agregar producto'}
          </h2>

          <Form onSubmit={handleGuardarProducto}>
            <Form.Group className="mb-3">
              <Form.Label>Juego</Form.Label>
              <Form.Control
                name="game"
                value={productForm.game}
                onChange={(event) => handleChange(event, setProductForm)}
                maxLength={60}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Nombre del producto</Form.Label>
              <Form.Control
                name="name"
                value={productForm.name}
                onChange={(event) => handleChange(event, setProductForm)}
                maxLength={180}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="description"
                value={productForm.description}
                onChange={(event) => handleChange(event, setProductForm)}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Precio</Form.Label>
              <Form.Control
                type="number"
                name="price"
                value={productForm.price}
                onChange={(event) => handleChange(event, setProductForm)}
                min="0"
                step="1"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>URL de la imagen</Form.Label>
              <Form.Control
                type="url"
                name="image"
                value={productForm.image}
                onChange={(event) => handleChange(event, setProductForm)}
                maxLength={1000}
                placeholder="https://i.ibb.co/..."
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Stock</Form.Label>
              <Form.Control
                type="number"
                name="stock"
                value={productForm.stock}
                onChange={(event) => handleChange(event, setProductForm)}
                min="0"
                step="1"
                required
              />
            </Form.Group>

            <Form.Check
              className="mb-3"
              type="checkbox"
              name="activo"
              label="Producto activo"
              checked={productForm.activo}
              onChange={(event) => handleChange(event, setProductForm)}
            />

            <Button type="submit" disabled={saving}>
              {saving
                ? 'Guardando…'
                : editingProductId
                  ? 'Guardar cambios'
                  : 'Agregar producto'}
            </Button>

            {editingProductId && (
              <Button
                type="button"
                variant="secondary"
                className="ms-2"
                onClick={handleCancelarEdicionProducto}
                disabled={saving}
              >
                Cancelar edición
              </Button>
            )}
          </Form>
        </section>
      )}

      {section === 'usuarios' && (
        <section className="mb-5">
          <h2>{editingUserId ? 'Editar usuario' : 'Agregar usuario'}</h2>

          <Form onSubmit={handleGuardarUsuario}>
            <Form.Group className="mb-3">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                name="nombre"
                value={userForm.nombre}
                onChange={(event) => handleChange(event, setUserForm)}
                maxLength={120}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Correo electrónico</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={userForm.email}
                onChange={(event) => handleChange(event, setUserForm)}
                maxLength={180}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>
                Contraseña {editingUserId && '(déjala vacía para conservarla)'}
              </Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={userForm.password}
                onChange={(event) => handleChange(event, setUserForm)}
                minLength={8}
                required={!editingUserId}
                autoComplete="new-password"
              />
              <Form.Text muted>
                Debe tener al menos 8 caracteres al crear una cuenta o cambiar
                su contraseña.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Rol</Form.Label>
              <Form.Select
                name="rolId"
                value={userForm.rolId}
                onChange={(event) => handleChange(event, setUserForm)}
                required
              >
                <option value="2">CLIENTE</option>
                <option value="1">ADMIN</option>
              </Form.Select>
            </Form.Group>

            <Form.Check
              className="mb-3"
              type="checkbox"
              name="activo"
              label="Usuario activo"
              checked={userForm.activo}
              onChange={(event) => handleChange(event, setUserForm)}
            />

            <Button type="submit" disabled={saving}>
              {saving
                ? 'Guardando…'
                : editingUserId
                  ? 'Guardar cambios'
                  : 'Agregar usuario'}
            </Button>

            {editingUserId && (
              <Button
                type="button"
                variant="secondary"
                className="ms-2"
                onClick={handleCancelarEdicionUsuario}
                disabled={saving}
              >
                Cancelar edición
              </Button>
            )}
          </Form>
        </section>
      )}

      {loading ? (
        <div>
          <Spinner animation="border" /> Cargando…
        </div>
      ) : (
        <>
          {section === 'productos' && (
            <Table responsive striped>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Juego</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.game}</td>
                    <td>${formatPrice(product.price)}</td>
                    <td>{product.stock}</td>
                    <td>{product.activo ? 'Activo' : 'Inactivo'}</td>
                    <td className="d-flex gap-2 flex-wrap">
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => handleEditarProducto(product)}
                      >
                        Editar
                      </Button>

                      <Button
                        size="sm"
                        variant={
                          product.activo
                            ? 'outline-danger'
                            : 'outline-success'
                        }
                        onClick={() => handleCambiarEstadoProducto(product)}
                      >
                        {product.activo ? 'Desactivar' : 'Activar'}
                      </Button>

                      <Link
                        className="btn btn-sm btn-outline-secondary"
                        to={`/gestion/productos/${product.id}`}
                      >
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}

          {section === 'pedidos' && (
            <Table responsive striped>
              <thead>
                <tr>
                  <th>N.º</th>
                  <th>Usuario</th>
                  <th>Estado</th>
                  <th>Total</th>
                  <th>Creado</th>
                  <th>Detalle</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.usuarioId}</td>
                    <td>{order.estado}</td>
                    <td>${formatPrice(order.total)}</td>
                    <td>
                      {order.creadoEn
                        ? new Date(order.creadoEn).toLocaleString()
                        : '—'}
                    </td>
                    <td>
                      {order.detalles
                        ?.map(
                          (line) =>
                            `${line.productoNombre || line.productoId} × ${line.cantidad}`,
                        )
                        .join(', ')}
                    </td>
                    <td>
                      {order.estado === 'PENDIENTE' && (
                        <>
                          <Button
                            size="sm"
                            className="me-2 mb-1"
                            onClick={() =>
                              handleActualizarEstadoPedido(order, 'PAGADO')
                            }
                          >
                            Marcar pagado
                          </Button>

                          <Button
                            size="sm"
                            variant="outline-danger"
                            className="mb-1"
                            onClick={() => handleCancelarPedido(order)}
                          >
                            Cancelar
                          </Button>
                        </>
                      )}

                      {order.estado === 'PAGADO' && (
                        <Button
                          size="sm"
                          onClick={() =>
                            handleActualizarEstadoPedido(order, 'ENVIADO')
                          }
                        >
                          Marcar enviado
                        </Button>
                      )}

                      {order.estado === 'ENVIADO' && (
                        <Button
                          size="sm"
                          onClick={() =>
                            handleActualizarEstadoPedido(order, 'COMPLETADO')
                          }
                        >
                          Marcar completado
                        </Button>
                      )}

                      {(order.estado === 'COMPLETADO' ||
                        order.estado === 'CANCELADO') &&
                        '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}

          {section === 'usuarios' && (
            <Table responsive striped>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Activo</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((user) => (
                  <tr key={user.id}>
                    <td>{user.nombre}</td>
                    <td>{user.email}</td>
                    <td>{user.rolNombre}</td>
                    <td>{user.activo ? 'Sí' : 'No'}</td>
                    <td className="d-flex gap-2 flex-wrap">
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => handleEditarUsuario(user)}
                      >
                        Editar
                      </Button>

                      <Button
                        size="sm"
                        variant={
                          user.activo
                            ? 'outline-danger'
                            : 'outline-success'
                        }
                        onClick={() => handleCambiarEstadoUsuario(user)}
                      >
                        {user.activo ? 'Desactivar' : 'Activar'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </>
      )}
    </Container>
  )
}