import { useEffect, useState } from 'react'
import { Alert, Container, Spinner, Table } from 'react-bootstrap'
import { Link, useLocation } from 'react-router-dom'
import { api, normalizeProduct } from '../services/api'
import { formatPrice } from '../utils/formatPrice'
import { Text } from '../components/atoms/Text'

export default function Gestion() {
  const { pathname } = useLocation()
  const usersPage = pathname.endsWith('/usuarios')
  const ordersPage = pathname.endsWith('/pedidos')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const section = usersPage ? 'usuarios' : ordersPage ? 'pedidos' : 'productos'

  useEffect(() => {
    api(`/${section}`)
      .then((data) =>
        setRows(
          section === 'productos'
            ? data
                .filter((product) => product.activo !== false)
                .map(normalizeProduct)
            : data,
        ),
      )
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [section])

  return (
    <Container as="main" className="my-5">
      <Text variant="h1">
        {usersPage ? 'Usuarios' : ordersPage ? 'Órdenes' : 'Productos'}
      </Text>

      <div className="d-flex gap-3 mb-4">
        <Link to="/gestion/productos">Productos</Link>
        <Link to="/gestion/pedidos">Órdenes</Link>
      </div>

      {loading && (
        <div>
          <Spinner animation="border" /> Cargando…
        </div>
      )}

      {error && <Alert variant="danger">{error}</Alert>}

      {!loading && !error && section === 'productos' && (
        <Table responsive striped>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Juego</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((product) => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>{product.game}</td>
                <td>${formatPrice(product.price)}</td>
                <td>{product.stock}</td>
                <td>
                  <Link to={`/gestion/productos/${product.id}`}>
                    Ver detalle
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {!loading && !error && section === 'pedidos' && (
        <Table responsive striped>
          <thead>
            <tr>
              <th>N.º</th>
              <th>Usuario</th>
              <th>Estado</th>
              <th>Total</th>
              <th>Creado</th>
              <th>Detalle</th>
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
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      {!loading && !error && section === 'usuarios' && (
        <Table responsive striped>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Email</th>
              <th>Rol</th>
              <th>Activo</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((user) => (
              <tr key={user.id}>
                <td>{user.nombre}</td>
                <td>{user.email}</td>
                <td>{user.rolNombre}</td>
                <td>{user.activo ? 'Sí' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  )
}