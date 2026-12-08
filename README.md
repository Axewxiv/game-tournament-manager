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

| Nombre | Registro |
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
git clone https://github.com/Axewxiv/game-tournament-manager.git
cd game-tournament-manager
cd Proyecto-Arquitectura
docker compose up --build
```

Verificar que todo esté arriba:

- REST: http://localhost:3001/health
- GraphQL: http://localhost:3002/health

Para detener: `docker compose down`.
Para borrar también los datos y volver a cargar el seed: `docker compose down -v`.



## 5. Pruebas en Postman

1. Importar `postman/JSON para importar a POSTMAN/Torneos-REST-vs-GraphQL.postman_collection.json`.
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

## 8. Fase 2: Despliegue en Kubernetes (Docker Desktop)

En esta fase se despliegan en Kubernetes las **mismas imágenes** construidas en la fase 1. El manifiesto se encuentra en `k8s/torneos-k8s.yaml` y crea el namespace `torneos` con los siguientes recursos:

| Recurso | Imagen | Servicio | Acceso |
|---|---|---|---|
| MongoDB | `torneos-mongo:latest` | `ClusterIP` (`mongo`) | Interno (`mongo:27017`) |
| REST API | `torneos-rest-api:latest` | `NodePort` | `localhost:30001` o `port-forward` en `3001` |
| GraphQL API | `torneos-graphql-api:latest` | `NodePort` | `localhost:30002` o `port-forward` en `3002` |

Además incluye un `Secret` con las credenciales de MongoDB, un `PersistentVolumeClaim` para los datos y *initContainers* que hacen que las APIs esperen a que MongoDB esté disponible.

### 8.1 Requisitos

- Docker Desktop con Kubernetes habilitado (*Settings → Kubernetes → Enable Kubernetes*).
- `kubectl` instalado (en Fedora: `sudo dnf install kubernetes1.37-client`, o la versión disponible).
- Si los pods no encuentran las imágenes locales (`ErrImagePull`), activar *Use containerd for pulling and storing images* en *Settings → General* de Docker Desktop y reconstruir las imágenes.

Verificar el contexto:

```bash
kubectl config use-context docker-desktop
kubectl get nodes
```

### 8.2 Construir las imágenes

Detener los contenedores de la fase 1 (para no duplicar servicios) y construir las imágenes:

```bash
cd game-tournament-manager/Proyecto-Arquitectura
docker compose down
docker compose build
docker images | grep torneos
```

Deben existir `torneos-mongo`, `torneos-rest-api` y `torneos-graphql-api`. No es necesario ejecutar `docker compose up`.

### 8.3 Desplegar

```bash
kubectl apply -f k8s/torneos-k8s.yaml
```

### 8.4 Verificar el estado

```bash
kubectl get pods -n torneos
kubectl get svc -n torneos
```

Los tres pods (`mongo`, `rest-api`, `graphql-api`) deben quedar en `Running` y `1/1`. Es normal que las APIs pasen unos instantes en `Init` mientras esperan a MongoDB. Para ver los logs:

```bash
kubectl logs -n torneos deploy/mongo
kubectl logs -n torneos deploy/rest-api
kubectl logs -n torneos deploy/graphql-api
```

### 8.5 Pruebas de las APIs

> **Importante:** antes de probar, verificar que los contenedores de la fase 1 estén detenidos (`docker compose down`). Si siguen corriendo, ellos responderán en los puertos `3001` y `3002` y la prueba no corresponderá a Kubernetes (`docker ps | grep torneos` no debe mostrar nada).

**Acceso mediante `port-forward` (recomendado).** En Docker Desktop para Linux los `NodePort` (`30001` y `30002`) pueden no estar disponibles en `localhost`, por lo que se redirigen los puertos del clúster con `port-forward`, cada comando en una terminal distinta y manteniéndolas abiertas:

```bash
kubectl port-forward -n torneos svc/rest-api 3001:3001
kubectl port-forward -n torneos svc/graphql-api 3002:3002
```

Con esto, las APIs quedan en `localhost:3001` y `localhost:3002`, los mismos puertos de la fase 1, por lo que la colección de Postman funciona sin cambios. En Docker Desktop para Windows y macOS también se puede acceder directamente por los NodePort `http://localhost:30001` y `http://localhost:30002`.

**Health checks:**

```bash
curl http://localhost:3001/health
curl http://localhost:3002/health
```

**REST:**

```bash
curl http://localhost:3001/api/videojuegos
curl http://localhost:3001/api/torneos

curl -X POST http://localhost:3001/api/videojuegos \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Mortal Kombat 1","descripcion":"Juego de pelea","disponible":true}'
```

**GraphQL:**

```bash
curl -X POST http://localhost:3002/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ obtenerTorneos { nombreTorneo videojuego { nombre } organizador { username } } }"}'
```

**Conexión directa a MongoDB** (desde dentro del clúster):

```bash
kubectl exec -it -n torneos deploy/mongo -- \
  mongosh -u admin -p admin123 --authenticationDatabase admin torneos
```

**Postman:** con los `port-forward` activos, usar la colección tal como está (`localhost:3001` y `localhost:3002`).

**Comprobar la recuperación automática y el escalado:**

```bash
kubectl delete pod -n torneos -l app=rest-api     # Kubernetes crea un pod nuevo automáticamente
kubectl scale deployment/rest-api -n torneos --replicas=3
kubectl scale deployment/rest-api -n torneos --replicas=1
```

Tras borrar o reiniciar pods, el `port-forward` sobre un pod eliminado puede cortarse; basta con volver a ejecutarlo.

### 8.6 Actualizar el código y volver a probar

Si se modifica el código de una API, hay que reconstruir la imagen y reiniciar el pod (la imagen conserva el tag `latest`, por lo que Kubernetes no detecta el cambio por sí solo):

```bash
docker compose build rest-api            # o graphql-api
kubectl rollout restart deployment/rest-api -n torneos
```

Si se modifica el YAML: `kubectl apply -f k8s/torneos-k8s.yaml`.

### 8.7 Limpieza

```bash
kubectl delete -f k8s/torneos-k8s.yaml
```

Esto elimina el namespace y todos sus recursos, **incluido el volumen con los datos de MongoDB**. Al volver a desplegar, el seed se carga de nuevo. Para reiniciar solo los datos:

```bash
kubectl delete pvc mongo-pvc -n torneos
kubectl apply -f k8s/torneos-k8s.yaml
kubectl rollout restart deployment/mongo -n torneos
```

### 8.8 Solución de problemas

| Síntoma | Causa probable | Solución |
|---|---|---|
| `kubectl: instrucción no encontrada` | `kubectl` no está instalado | `sudo dnf install kubernetes1.37-client` (o la versión disponible) |
| `ErrImagePull` / `ImagePullBackOff` | El clúster no ve las imágenes locales | Verificar nombres con `docker images`; activar *containerd image store* en Docker Desktop y reconstruir |
| `CrashLoopBackOff` en una API | Falla la conexión a MongoDB | `kubectl logs -n torneos deploy/rest-api`; revisar credenciales en el `Secret` |
| Pods en `Init` mucho tiempo | MongoDB aún no está listo | Esperar y revisar `kubectl logs -n torneos deploy/mongo` |
| El NodePort (`30001`/`30002`) no responde | Docker Desktop en Linux no lo publica en `localhost` | Usar `port-forward` (ver 8.5) |
| `localhost:3001` responde pero no es Kubernetes | Siguen corriendo los contenedores de Compose | `docker compose down` y verificar con `docker ps` |
| Cambió el usuario o contraseña y no se aplica | MongoDB solo lee esas variables con el volumen vacío | Borrar el PVC (ver 8.7) y volver a desplegar |

## 9. Conclusiones del equipo

Docker y Kubernetes son herramientas fundamentales en el desarrollo de software actualmente. Nos permiten guardar en contenedores nuestros proyectos, desplegarlos de manera segura y orquestada para todos los servicios junto con prevención ante la caída de un Pod. Además, son una práctica profesional con la que trabajamos en nuestro día a día como desarrolladores de software, en el diseño de la arquitectura de software para la planificación de un proyecto. 

En la primera fase, Docker y Docker Compose nos permitieron empaquetar la API REST, la API GraphQL y la base de datos MongoDB en imágenes independientes, y levantar todo el sistema con un solo comando, sin instalar Node ni MongoDB en nuestras computadoras. En la segunda fase, comprobamos que esas mismas imágenes se podían desplegar en Kubernetes sin modificar el código, lo que demuestra la portabilidad que ofrecen los contenedores: lo que funciona en un entorno funciona igual en otro.

Kubernetes nos sirvió para ver cómo se mantiene funcionando un sistema de forma confiable. Con él, nuestras aplicaciones pueden recuperarse solas cuando algo falla: al eliminar uno de los servicios, el sistema lo volvió a crear automáticamente sin que tuviéramos que intervenir. También pudimos aumentar la capacidad de la API de forma rápida, pasando de una a tres copias con un solo comando, y sin interrumpir el servicio. Además, nos ayudó a mantener la información de la base de datos aunque los servicios se reiniciaran, y a proteger datos sensibles como las contraseñas, guardándolas aparte del resto de la configuración.

Con nuestra próxima integración al campo laboral en la industria del desarrollo de software, el uso de Docker y Kubernetes son habilidades que agradeceremos haber aprendido en el curso.
