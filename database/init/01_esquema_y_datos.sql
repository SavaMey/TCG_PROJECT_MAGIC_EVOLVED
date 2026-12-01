CREATE DATABASE IF NOT EXISTS tcg_poke_magic CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tcg_poke_magic;

CREATE TABLE IF NOT EXISTS roles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  rol_id BIGINT NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuario_rol FOREIGN KEY (rol_id) REFERENCES roles(id)
);

CREATE TABLE IF NOT EXISTS productos (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  game VARCHAR(60) NOT NULL,
  name VARCHAR(180) NOT NULL,
  description TEXT,
  price INT NOT NULL,
  image VARCHAR(1000),
  stock INT NOT NULL DEFAULT 0,
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT chk_precio_positivo CHECK (price >= 0),
  CONSTRAINT chk_stock_positivo CHECK (stock >= 0)
);

CREATE TABLE IF NOT EXISTS pedidos (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
  total INT NOT NULL DEFAULT 0,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pedido_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  CONSTRAINT chk_total_positivo CHECK (total >= 0)
);

CREATE TABLE IF NOT EXISTS detalle_pedido (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  pedido_id BIGINT NOT NULL,
  producto_id BIGINT NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario INT NOT NULL,
  CONSTRAINT fk_detalle_pedido FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
  CONSTRAINT fk_detalle_producto FOREIGN KEY (producto_id) REFERENCES productos(id),
  CONSTRAINT chk_cantidad CHECK (cantidad > 0),
  CONSTRAINT chk_precio_unitario CHECK (precio_unitario >= 0)
);

INSERT IGNORE INTO roles (id, nombre) VALUES
  (1, 'ADMIN'),
  (2, 'CLIENTE'),
  (3, 'VENDEDOR');

INSERT INTO productos (id, game, name, description, price, image, stock, activo) VALUES
(1, 'Pokemon', 'Sceptile', 'Encuentra cartas y coleccionables de Pokémon, Magic: The Gathering, Yu-Gi-Oh!, Mitos y Leyendas, Hololive, y otros más.', 206964, 'https://i.ibb.co/TDK6PHK5/88948-in-1000x1000.webp', 10, TRUE),
(2, 'Hololive', 'Ouro Kronii', 'Carta de tipo Oshi (la carta principal que define la estrategia de tu mazo) de Ouro Kronii en su versión de máxima rareza paralela (OUR), con acabado holográfico especial (Foil).', 177830, 'https://i.ibb.co/YT10rfzf/ouro-kronii.webp', 10, TRUE),
(3, 'Magic', 'Cloud, Midgar Mercenary', 'Carta especial dibujada por TETSUYA NOMURA (Nomura CABRÓN!!!), una de las más valiosas.', 62999991, 'https://i.ibb.co/B2gpxgNj/638818-in-1000x1000.webp', 10, TRUE),
(4, 'Pokemon', 'Vaporeon Star', 'Sabías que en términos de re... Carta espacial de Vaporeon, edición X Power Keepers, ULTRA RARE, cotizada por los fanáticos del Pokemon.', 1259955, 'https://i.ibb.co/qLkF5tWS/90292-in-1000x1000.webp', 10, TRUE),
(5, 'Magic', 'Leonardo, Sewer Samurai Art Card (20/54) (Gold-Stamped Signature)', 'Carta especial de Kilian Mbappe aka Leonardo de las tortugas ninjas, de la edición limitada Art Series: Teenage Mutant Ninja Turtles.', 13770, 'https://i.ibb.co/MxSSfcNY/680290-in-1000x1000.webp', 10, TRUE),
(6, 'Hololive', 'Houshou Marine', 'Carta especial de Houshou Marine edición Quintet Spectrum, cuya rareza es extrema y cotizada.', 2700000, 'https://i.ibb.co/mVK3pbJZ/657538-in-1000x1000.webp', 10, TRUE),
(7, 'Hololive', 'Tokino Sora (OSR)', 'Carta Oshi de Tokino Sora, hSD01-001 del Start Deck Tokino Sora & AZKi. Por 5 luquitas te llevas a la pionera de Hololive; los aplausos del público se venden por separado.', 5000, 'https://i.ibb.co/FbxY77G5/img-sec3-01.webp', 10, TRUE),
(8, 'Pokemon', 'Mewtwo EX', 'Mewtwo EX de tipo Psíquico: lee tu mente, conoce tu estrategia y aun así se decepciona de tu mazo. Carta individual ideal para coleccionistas y entrenadores con mucha confianza.', 11990, 'https://i.ibb.co/20XmtZB4/ZKLH2LYVDNGQRPXUZTFFVVCHXQ.webp', 10, TRUE),
(9, 'Pokemon', 'Caja Misteriosa Pokémon Pokéstax', 'La caja para quienes disfrutan la emoción de abrir sobres y arrepentirse después: incluye 8 sobres Pokémon, 3 cartas aleatorias VMAX o V, 1 booster pack adicional, 100 fundas, entre 1 y 10 cartas graduadas PSA al azar (notas entre 1 y 10) y 1 sobre clásico del Team Rocket. Contenido sorpresa: ¡Giovanni no acepta reclamos!', 79990, 'https://i.ibb.co/B2kTLByS/pokemongarantizado.webp', 10, TRUE)
ON DUPLICATE KEY UPDATE id = id;