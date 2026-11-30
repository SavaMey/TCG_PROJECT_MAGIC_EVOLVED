# TCG Poke Magic — Manual de instalación y uso de la base de datos

**Proyecto académico — MySQL 8.4 con Docker Desktop**

Esta guía permite a un docente o integrante del equipo crear, iniciar, consultar y detener la base de datos de **TCG Poke Magic**, incluso si nunca ha trabajado con este proyecto.

> **Alcance actual:** este módulo contiene una base MySQL local con cinco tablas y nueve productos iniciales. No incluye por sí solo el backend Spring Boot, la autenticación JWT ni la conexión final del frontend con la API. Esas piezas se integran por separado.

## 1. ¿Para qué sirve?

La base de datos almacena información que la tienda necesitará para sus operaciones: productos, usuarios, roles, pedidos y detalles de pedidos. React **no se conecta directamente** a MySQL: el flujo previsto es **React → API REST de Spring Boot → MySQL**.

### Tablas

| Tabla | Descripción |
|---|---|
| `productos` | Catálogo: juego, nombre, descripción, precio, imagen, stock y estado activo. |
| `roles` | Tipos de usuario: `ADMIN` y `CLIENTE`. |
| `usuarios` | Cuentas de usuario, referencia a rol y contraseña almacenada mediante hash. |
| `pedidos` | Compras vinculadas a usuarios, con estado, total y fecha. |
| `detalle_pedido` | Productos, cantidades y precios de cada pedido. |

Al iniciar por primera vez se cargan **nueve productos** y **dos roles**. La tabla `usuarios` parte vacía: las cuentas deben crearse mediante el backend cuando esté desarrollado.

## 2. Requisitos previos

- Windows con **Docker Desktop** instalado y abierto; debe indicar que el motor está funcionando (`Engine running`).
- **PowerShell**, por ejemplo la terminal integrada de VS Code.
- Una copia del repositorio del proyecto con la carpeta `database`.
- Conexión a internet para descargar la imagen `mysql:8.4` la primera vez.

No es necesario instalar MySQL directamente en Windows para usar esta configuración. Node.js y npm son necesarios para ejecutar el frontend, **no** para iniciar la base de datos.

## 3. Archivos de la carpeta `database`

```text
database/
├── .env.example                 # Ejemplo de variables de contraseña
├── .gitignore                   # Excluye .env del control de versiones
├── docker-compose.yml          # Configuración de MySQL con Docker
├── README.md                   # Este manual
└── init/
    └── 01_esquema_y_datos.sql  # Crea tablas y carga datos de ejemplo
```

El archivo `.env` se crea en el equipo del evaluador y **no debe publicarse** en GitHub ni compartirse en capturas.

## 4. Instalación inicial (solo la primera vez)

Abra una terminal de PowerShell **en la raíz del proyecto**, donde están `src`, `public` y `database`.

**Paso 1.** Abra Docker Desktop y compruebe que está iniciado.

**Paso 2.** Copie el archivo de ejemplo de contraseñas:

```powershell
Copy-Item .\database\.env.example .\database\.env
```

**Paso 3.** Abra `database/.env` con un editor. Configure **dos contraseñas diferentes y seguras** en las variables existentes:

```dotenv
MYSQL_ROOT_PASSWORD=CAMBIAR_POR_CLAVE_ROOT_SEGURA
MYSQL_PASSWORD=CAMBIAR_POR_CLAVE_APP_SEGURA
```

- `MYSQL_ROOT_PASSWORD` corresponde al administrador de MySQL.
- `MYSQL_PASSWORD` corresponde al usuario de aplicación `tcg_app`.
- No utilice literalmente los valores de ejemplo.
- Si usa caracteres especiales en contraseñas, revise el formato de variables de entorno de Docker Compose.

**Paso 4.** Cree e inicie el contenedor desde la raíz del proyecto:

```powershell
docker compose --env-file .\database\.env -f .\database\docker-compose.yml up -d
```

La primera ejecución descarga MySQL, crea el contenedor y un volumen persistente, y ejecuta `init/01_esquema_y_datos.sql` para cargar la estructura y los productos.

**Paso 5.** Verifique el estado:

```powershell
docker ps --filter "name=tcg-poke-magic-db"
```

Espere a que el estado indique `Up ... (healthy)`. Si dice `health: starting`, la inicialización todavía está en progreso.

## 5. Datos de conexión

| Parámetro | Valor para conectarse desde Windows |
|---|---|
| Servidor (host) | `127.0.0.1` |
| Puerto | `3307` |
| Base de datos | `tcg_poke_magic` |
| Usuario de aplicación | `tcg_app` |
| Contraseña | La definida en `MYSQL_PASSWORD` de `database/.env` |
| Contenedor | `tcg-poke-magic-db` |

**Importante:** el puerto `3307` es el del computador anfitrión; dentro del contenedor MySQL usa el puerto `3306`. El puerto publicado escucha únicamente en `127.0.0.1`, por lo que **otra persona no podrá conectarse remotamente** a la base instalada en este PC sin una infraestructura adicional.

## 6. Consultar la base de datos sin instalar otra herramienta

Desde PowerShell, en la raíz del proyecto, ejecute:

```powershell
docker exec -it tcg-poke-magic-db mysql -u tcg_app -p -D tcg_poke_magic
```

Cuando aparezca `Enter password:`, escriba la contraseña de `MYSQL_PASSWORD`. **Los caracteres no se muestran al escribir.**

Una vez que aparezca el indicador `mysql>`, puede ejecutar estas consultas (cada una termina con `;`):

```sql
SHOW TABLES;
SELECT COUNT(*) AS total_productos FROM productos;
SELECT id, game, name, price, stock, activo FROM productos;
SELECT id, nombre FROM roles;
SELECT COUNT(*) AS total_usuarios FROM usuarios;
DESCRIBE productos;
```

Para salir de MySQL:

```sql
EXIT;
```

**Resultado inicial esperado:** cinco tablas (`productos`, `roles`, `usuarios`, `pedidos`, `detalle_pedido`), nueve productos, los roles `ADMIN` y `CLIENTE`, y cero usuarios registrados. Los pedidos también comienzan vacíos.

### Alternativa: ejecutar una consulta directamente desde PowerShell

```powershell
docker exec -it tcg-poke-magic-db mysql -u tcg_app -p -D tcg_poke_magic -e "SELECT COUNT(*) AS total_productos FROM productos;"
```

Se solicitará la contraseña. La opción `-it` permite introducirla por teclado.

## 7. Iniciar, detener y reiniciar la base

Todos los comandos siguientes se ejecutan desde la raíz del proyecto:

**Detener sin eliminar los datos:**

```powershell
docker compose --env-file .\database\.env -f .\database\docker-compose.yml stop
```

**Volver a iniciar:**

```powershell
docker compose --env-file .\database\.env -f .\database\docker-compose.yml start
```

**Iniciar o crear si todavía no existe:**

```powershell
docker compose --env-file .\database\.env -f .\database\docker-compose.yml up -d
```

**Eliminar el contenedor y la red, conservando los datos del volumen:**

```powershell
docker compose --env-file .\database\.env -f .\database\docker-compose.yml down
```

**ADVERTENCIA — borrar toda esta base y recrearla desde cero:**

```powershell
docker compose --env-file .\database\.env -f .\database\docker-compose.yml down -v
```

**`down -v` borra permanentemente el volumen de este proyecto**, incluidos usuarios, pedidos y cambios realizados después de la instalación. Úselo exclusivamente cuando se quiera reiniciar deliberadamente la base y no haya datos que conservar. No hace falta usarlo para detener o volver a iniciar.

## 8. Cambios en los archivos SQL y contraseñas

El script `database/init/01_esquema_y_datos.sql` se ejecuta **solo durante la primera inicialización de un volumen vacío**. Si edita el SQL después de crear el volumen, Docker **no** vuelve a ejecutarlo automáticamente. Las modificaciones posteriores deben aplicarse mediante scripts de migración o consultas SQL explícitas.

Del mismo modo, cambiar `database/.env` **no cambia automáticamente** las contraseñas de usuarios que ya existen dentro de MySQL. Para una base con datos importantes, esas contraseñas deben actualizarse mediante administración SQL, no borrando el volumen.

## 9. ¿Cómo se conectará con Spring Boot?

El backend deberá configurar una conexión JDBC con estos datos si se ejecuta **directamente en Windows**:

```properties
spring.datasource.url=jdbc:mysql://127.0.0.1:3307/tcg_poke_magic
spring.datasource.username=tcg_app
spring.datasource.password=VALOR_DE_MYSQL_PASSWORD
```

Este es **un ejemplo de configuración local**, no un archivo definitivo ni un backend ya configurado. Se recomienda obtener la contraseña de una variable de entorno y no subirla al repositorio. Si Spring Boot se ejecuta en un contenedor dentro de la misma red Docker, tendrá que usar el nombre de servicio `mysql` y el puerto interno `3306` en vez de `127.0.0.1:3307`.

Gabriel y el integrante encargado de integración deben acordar nombres de entidades, endpoints CRUD, Swagger, seguridad JWT y permisos. Hasta entonces, que MySQL esté activo **no demuestra que React ya consulte la base**.

## 10. Imágenes de productos

La columna `productos.image` almacena una ruta o URL de imagen. Los nueve registros iniciales utilizan rutas como `/images/88948_in_1000x1000.webp`, que apuntan a imágenes locales del frontend. Si más adelante se usa ImgBB, se podrá guardar una URL HTTPS en esa columna mediante el flujo de administración definido por el equipo.

## 11. Problemas frecuentes

| Problema | Qué revisar |
|---|---|
| `Cannot connect to Docker daemon` o error de `dockerDesktopLinuxEngine` | Abrir Docker Desktop y esperar a que indique `Engine running`. |
| `Access denied ... (using password: NO)` | Ejecutar `docker exec` con `-it` y `mysql -p` para introducir una contraseña. |
| `Access denied ... (using password: YES)` | Confirmar que usa `MYSQL_PASSWORD` para `tcg_app`, no la de root; revisar si la base se inicializó antes de cambiar `.env`. |
| Puerto `3307` ocupado | Revisar qué servicio lo utiliza antes de cambiar la configuración de Docker y los datos de conexión. |
| Las tablas no aparecen | Consultar el estado y los registros con `docker logs tcg-poke-magic-db`, y comprobar que el volumen se haya inicializado con `init/01_esquema_y_datos.sql`. |
| Se modificó el SQL pero no cambian los datos | El script de inicialización no se repite si el volumen ya tiene datos. |
| El profesor no puede conectarse a la base desde otro PC | Esta configuración está limitada al equipo local. Para acceso remoto o despliegue se necesita un servidor accesible y configurado de manera segura. |

## 12. Estado del proyecto y evidencia para la evaluación

Comprobaciones ya realizadas en el equipo de desarrollo:

- Docker Desktop operativo.
- Contenedor `tcg-poke-magic-db` en estado `healthy`.
- Conexión de `tcg_app` a `tcg_poke_magic` mediante la terminal.
- Cinco tablas creadas.
- Nueve productos iniciales.
- Roles `ADMIN` y `CLIENTE`.
- Tabla `usuarios` inicialmente vacía.

**Pendientes de desarrollo y verificación:** backend Spring Boot con CRUD y Swagger; API REST conectada a MySQL; autenticación JWT y permisos por rol; integración React–Spring Boot; persistencia de sesiones y restricciones de acceso; pruebas de integración, despliegue y documentación final.

**Para el evaluador:** esta guía le permitirá levantar y consultar la base de datos localmente. Para probar el sitio web completo será necesario instalar y ejecutar además el frontend y el backend correspondientes.
