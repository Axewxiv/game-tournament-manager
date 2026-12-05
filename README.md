# Proyecto Arquitectura: REST vs GraphQL (Sistema de Torneos de Videojuegos)

## 1. Contexto del proyecto

Este proyecto implementa el backend de una plataforma de **torneos de videojuegos**. Los usuarios pueden ser administradores, organizadores o jugadores; los organizadores crean torneos de un videojuego y los jugadores tienen un perfil con su *gamertag*.

El mismo **CRUD** (Crear, Leer, Actualizar y Eliminar) se implementó con **dos arquitecturas de API** para poder compararlas:

| | API REST | API GraphQL |
|---|---|---|
| Tecnología | Node.js + Express 5 | Node.js + Apollo Server 5 |
| Puerto | `3001` | `3002` |
| Endpoint | `/api/<recurso>` | `/graphql` (un único endpoint) |
| Base de datos | MongoDB (Mongoose) | MongoDB (Mongoose) |

Entidades con CRUD completo: **usuarios, videojuegos, jugadores y torneos** (los torneos se relacionan con un videojuego y un organizador; los jugadores con un usuario).

> El diseño original en MySQL (9 tablas) se conserva como referencia en `docs/torneos-mysql-original.sql`.

## 2. Integrantes

| Nombre | Matrícula / Rol |
|---|---|
| _Axel Xaviani Ibarra Viilanueva_ | _24310129_ |
| _Leonel Hermenegildo Tapia Ramirez_ | _24310143_ |
| _Diego David Ponce Ramirez_ | _24310118_ |

## 3. Estructura de archivos

```
Proyecto-Arquitectura/
├── docker-compose.yml          # Levanta MongoDB + REST + GraphQL en una misma red
├── README.md
├── mongo/
│   ├── Dockerfile              # Imagen de MongoDB con datos iniciales
│   └── init/01-seed.js         # Datos de ejemplo (usuarios, videojuegos, jugadores, torneos)
├── rest-api/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── server.js
│       ├── config/database.js
│       ├── models/             # Usuario, Videojuego, Jugador, Torneo
│       ├── controllers/        # CRUD genérico + configuración por entidad
│       ├── routes/routes.js
│       └── middleware/errores.js
├── graphql-api/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── server.js
│       ├── config/database.js
│       ├── models/
│       └── graphql/typeDefs.js, resolvers.js
├── postman/
│   └── Torneos-REST-vs-GraphQL.postman_collection.json
└── docs/torneos-mysql-original.sql
```

## 4. Cómo probar con Docker Desktop

**Requisitos:** Docker Desktop abierto y en ejecución. No se necesita instalar Node ni MongoDB. El puerto 3000, 3001 y 270127 deben estar disponibles.


### Opción A: Docker Compose (recomendada)

```bash
git clone <URL-DEL-REPOSITORIO>
cd Proyecto-Arquitectura
docker compose up --build
```

Verifica que todo esté arriba:

- REST: http://localhost:3001/health
- GraphQL: http://localhost:3002/health

Para detener: `docker compose down`.
Para borrar también los datos y volver a cargar el seed: `docker compose down -v`.

### Opción B: Dockerfiles con `docker network`

```bash
docker network create torneos-net

# 1) MongoDB con datos iniciales
docker build -t torneos-mongo ./mongo
docker run -d --name torneos-mongo --network torneos-net -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin -e MONGO_INITDB_ROOT_PASSWORD=admin123 \
  -e MONGO_INITDB_DATABASE=torneos torneos-mongo

# 2) API REST
docker build -t torneos-rest-api ./rest-api
docker run -d --name torneos-rest-api --network torneos-net -p 3001:3001 \
  -e PORT=3001 -e MONGO_URI="mongodb://admin:admin123@torneos-mongo:27017/torneos?authSource=admin" \
  torneos-rest-api

# 3) API GraphQL
docker build -t torneos-graphql-api ./graphql-api
docker run -d --name torneos-graphql-api --network torneos-net -p 3002:3002 \
  -e PORT=3002 -e MONGO_URI="mongodb://admin:admin123@torneos-mongo:27017/torneos?authSource=admin" \
  torneos-graphql-api
```

> Si las APIs arrancan antes que Mongo, reintentan la conexión automáticamente durante ~30 s.

Limpieza: `docker rm -f torneos-mongo torneos-rest-api torneos-graphql-api && docker network rm torneos-net`

## 5. Pruebas en Postman

1. Importa `postman/Torneos-REST-vs-GraphQL.postman_collection.json`.
2. Las variables de colección ya apuntan a los datos del seed (`usuario_id`, `videojuego_id`, `jugador_id`, `torneo_id`).
3. Carpeta **REST**: `Listar`, `Obtener por ID`, `Crear`, `Actualizar`, `Eliminar` por cada entidad.
4. Carpeta **GraphQL**: mismas operaciones (`query` / `mutation`) en `POST http://localhost:3002/graphql`.
5. Para probar `Eliminar` sin perder el seed, primero ejecuta `Crear`, copia el `id` devuelto y úsalo en `Eliminar`.

### Endpoints REST

| Método | Ruta | Acción |
|---|---|---|
| GET | `/api/{recurso}` | Listar |
| GET | `/api/{recurso}/:id` | Obtener uno |
| POST | `/api/{recurso}` | Crear |
| PUT | `/api/{recurso}/:id` | Actualizar |
| DELETE | `/api/{recurso}/:id` | Eliminar |

`{recurso}` ∈ `usuarios`, `videojuegos`, `jugadores`, `torneos`.

Ejemplo (`POST /api/videojuegos`):

```json
{ "nombre": "Mortal Kombat 1", "descripcion": "Juego de pelea", "disponible": true }
```

### Operaciones GraphQL

`obtenerUsuarios`, `obtenerUsuario(id)`, `crearUsuario`, `actualizarUsuario`, `eliminarUsuario` (y lo equivalente para Videojuego, Jugador y Torneo).

Ejemplo:

```graphql
query {
  obtenerTorneos {
    nombreTorneo
    videojuego { nombre }
    organizador { username }
  }
}
```

## 6. Datos iniciales (seed)

Se cargan automáticamente la primera vez que se crea el volumen de Mongo: 5 usuarios, 4 videojuegos, 3 jugadores y 2 torneos. Contraseñas de ejemplo: `admin` / `organizador` → `Admin123!`; jugadores → `Jugador123!` (guardadas con bcrypt, nunca se devuelven en las APIs).

## 7. Comparativa REST vs GraphQL (observaciones)

| Aspecto | REST | GraphQL |
|---|---|---|
| Endpoints | Uno por recurso y verbo | Uno solo (`/graphql`) |
| Datos relacionados | Se devuelven poblados siempre | El cliente pide solo los campos que necesita |
| Sobre/infra-obtención | Respuesta fija por endpoint | Respuesta a la medida de la consulta |
| Errores | Códigos HTTP (400, 404, 409) | Siempre HTTP 200 con arreglo `errors` |
| Contrato | Implícito (documentación aparte) | Esquema tipado auto-documentado |
| Complejidad de implementación | Menor | Mayor (esquema + resolvers) |
