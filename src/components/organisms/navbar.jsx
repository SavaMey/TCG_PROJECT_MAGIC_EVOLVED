import { Navbar as BsNavbar, Nav, Container, Badge } from 'react-bootstrap'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Image } from '../atoms/Image'
import { useCart } from '../../hooks/useCart'
import { obtenerSesion, cerrarSesion } from '../../utils/validarLogin'
import '../../styles/organisms/navbar.css'

export function NavBar() {
  const { count } = useCart()
  const navigate = useNavigate()
  const [sesion, setSesion] = useState(obtenerSesion())

  const esVendedor = sesion?.rol === 'VENDEDOR'
  const esAdmin = sesion?.rol === 'ADMIN'
  const mostrarTienda = !esVendedor

  useEffect(() => {
    const actualizarSesion = () => {
      setSesion(obtenerSesion())
    }

    window.addEventListener('storage', actualizarSesion)
    window.addEventListener('sesionActualizada', actualizarSesion)

    return () => {
      window.removeEventListener('storage', actualizarSesion)
      window.removeEventListener('sesionActualizada', actualizarSesion)
    }
  }, [])

  const handleCerrarSesion = () => {
    cerrarSesion()
    setSesion(null)
    navigate('/login')
  }

  return (
    <BsNavbar bg="dark" variant="dark" expand="lg" collapseOnSelect>
      <Container>
        <BsNavbar.Brand
          as={Link}
          to={esVendedor ? '/gestion' : '/home'}
          className="navbar-marca"
        >
          <Image src="/images/77610.webp" alt="Logo TCGPOKEMAGIC" />
          TCGPOKEMAGIC
        </BsNavbar.Brand>

        <BsNavbar.Toggle aria-controls="basic-navbar-nav" />

        <BsNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {mostrarTienda && (
              <>
                <Nav.Link as={NavLink} to="/home" end eventKey="/home">
                  Inicio
                </Nav.Link>

                <Nav.Link as={NavLink} to="/cartas">
                  Cartas
                </Nav.Link>
              </>
            )}

            {(esAdmin || esVendedor) && (
              <>
                <Nav.Link as={NavLink} to="/gestion/productos">
                  Productos
                </Nav.Link>

                <Nav.Link as={NavLink} to="/gestion/pedidos">
                  Órdenes
                </Nav.Link>
              </>
            )}

            {esAdmin && (
              <Nav.Link as={NavLink} to="/gestion/usuarios">
                Usuarios
              </Nav.Link>
            )}
          </Nav>

          <Nav>
            {mostrarTienda && (
              <Nav.Link as={NavLink} to="/carrito">
                🛒 Carrito
                <Badge bg="warning" text="dark" pill className="ms-2">
                  {count}
                </Badge>
              </Nav.Link>
            )}

            {!sesion ? (
              <Nav.Link as={Link} to="/login">
                Iniciar sesión
              </Nav.Link>
            ) : (
              <>
                <Nav.Link disabled>
                  {sesion.invitado
                    ? 'Invitado'
                    : sesion.rol
                      ? `${sesion.email} · ${sesion.rol}`
                      : sesion.email}
                </Nav.Link>

                <Nav.Link onClick={handleCerrarSesion}>
                  Cerrar sesión
                </Nav.Link>
              </>
            )}
          </Nav>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  )
}