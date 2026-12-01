import { useEffect, useState } from 'react'
import { Alert, Col, Container, Row, Spinner, Toast, ToastContainer, } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { Text } from '../components/atoms/Text'
import { CardItem } from '../components/organisms/CardItem'
import { useCart } from '../hooks/useCart'
import { api, normalizeProduct } from '../services/api'

function Cartas() {
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [mostrarMensaje, setMostrarMensaje] = useState(false)
  const [cards, setCards] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    api('/productos')
      .then((products) => {
        const productosActivos = products
          .filter((product) => product.activo !== false)
          .map(normalizeProduct)

        setCards(productosActivos)
      })
      .catch((err) => {
        setError(`No se pudo cargar el catálogo: ${err.message}`)
      })
      .finally(() => setCargando(false))
  }, [])

  const handleAgregarAlCarrito = (card) => {
    addToCart(card)
    setMostrarMensaje(true)
  }

  return (
    <>
      <Container as="main" className="my-5">
        <button
          type="button"
          className="btn btn-secondary mb-3"
          onClick={() => navigate('/home')}
        >
          ← Volver
        </button>

        <Text variant="h1" className="text-center mb-4">
          LISTADO DE CARTAS
        </Text>

        {error && <Alert variant="danger">{error}</Alert>}

        {cargando && (
          <div className="text-center">
            <Spinner animation="border" role="status" />
            <span className="ms-2">Cargando catálogo…</span>
          </div>
        )}

        {!cargando && !error && cards.length === 0 && (
          <Alert variant="info">
            No hay productos activos disponibles.
          </Alert>
        )}

        {!cargando && !error && cards.length > 0 && (
          <Row xs={1} md={2} lg={3} className="g-4">
            {cards.map((card) => (
              <Col key={card.id}>
                <CardItem
                  card={card}
                  onAddToCart={() => handleAgregarAlCarrito(card)}
                />
              </Col>
            ))}
          </Row>
        )}
      </Container>

      <ToastContainer
        position="bottom-end"
        className="p-3 aviso-carrito"
        style={{ zIndex: 2000 }}
      >
        <Toast
          show={mostrarMensaje}
          onClose={() => setMostrarMensaje(false)}
          delay={3500}
          autohide
        >
          <Toast.Header>
            <strong className="me-auto">TCGPOKEMAGIC</strong>
            <span aria-hidden="true">✨</span>
          </Toast.Header>

          <Toast.Body>
            <div className="aviso-carrito-contenido">
              <img
                src="/images/botan_carrito.jpg"
                alt="Shishiro Botan"
                className="aviso-carrito-imagen"
              />
              <div>
                <strong className="aviso-carrito-titulo">
                  ¡Carta/sobre agregado!
                </strong>
                <p className="aviso-carrito-texto">
                  La carta/sobre se agregó al carrito correctamente.
                </p>
              </div>
            </div>
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </>
  )
}

export default Cartas