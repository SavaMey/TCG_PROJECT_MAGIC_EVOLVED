
import { useEffect, useState } from 'react'
import { Container, Card, Badge, Toast, ToastContainer, Alert, Spinner } from 'react-bootstrap'
import { useNavigate, useParams } from 'react-router-dom'
import { api, normalizeProduct } from '../services/api'
import { Image } from '../components/atoms/Image'
import { Text } from '../components/atoms/Text'
import { Button } from '../components/atoms/Button'
import { formatPrice } from '../utils/formatPrice'
import { useCart } from '../hooks/useCart'
import { getSession } from '../services/api'

function CartaDetalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [card, setCard] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const { addToCart } = useCart()
  const role = getSession()?.rol
  const [mostrarMensaje, setMostrarMensaje] = useState(false)

  useEffect(() => {
    api(`/productos/${id}`).then((product) => setCard(normalizeProduct(product)))
      .catch((err) => setError(err.message)).finally(() => setCargando(false))
  }, [id])

  const handleAgregarAlCarrito = () => {
    if (!card) return

    addToCart(card)
    setMostrarMensaje(true)
  }

  if (cargando) return <Container className="my-5 text-center"><Spinner animation="border" /></Container>
  if (error || !card || card.activo === false) {
    return (
      <Container as="main" className="my-5 text-center">
        <Text variant="h1">{error ? 'No se pudo cargar el producto' : 'Carta no encontrada'}</Text>
        {error && <Alert variant="danger">{error}</Alert>}
        <Button
          className="btn-comprar-bs mt-3"
          onClick={() => navigate('/cartas')}
        >
          Volver al listado
        </Button>
      </Container>
    )
  }

  return (
    <>
      <Container as="main" className="my-5" style={{ maxWidth: 720 }}>
        <Button
          variant="outline-dark"
          className="mb-3"
          onClick={() => navigate(-1)}
        >
          ← Volver
        </Button>

        <Card>
          <Image
            src={card.image}
            alt={`${card.game}: ${card.name}`}
            className="card-img-top carta-img-detalle"
          />

          <Card.Body>
            <Badge bg="dark" className="mb-2">
              {card.game}
            </Badge>

            <Text variant="h2">{card.name}</Text>
            <Text variant="p">{card.description}</Text>
            <Text variant="h4">
              PRECIO: ${formatPrice(card.price)}
            </Text>
          </Card.Body>

          {role !== 'VENDEDOR' && <Button
            className="btn-comprar-bs mt-2"
            onClick={handleAgregarAlCarrito}
          >
            Agregar al carrito
          </Button>}
        </Card>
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

export default CartaDetalle
