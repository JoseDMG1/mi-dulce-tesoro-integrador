# Mi Dulce Tesoro - Admin Backend

Backend de administración para Mi Dulce Tesoro. API REST construida con Node.js, Express, TypeScript y TypeORM sobre MySQL, empaquetada y ejecutada con Docker.

## Requisitos

- Docker
- Docker Compose

## Configuración

1. Copia el archivo de variables de entorno:

```bash
cp .env.example .env
```

2. Edita `.env` y configura los valores de la base de datos y la autenticación Logifly.

> **Importante:** Para EC2, usa la cuenta configurada mediante `PANEL_EMAIL`, `PANEL_PASSWORD` y `JWT_SECRET`. Logifly se usa cuando no están configurados el acceso local ni el modo de pruebas. Para que Dulce IA genere respuestas con DeepSeek, configura `DEEPSEEK_API_KEY`; el modelo y la URL se pueden ajustar con `DEEPSEEK_MODEL` y `DEEPSEEK_BASE_URL`.

## Ejecución con Docker

Levanta la aplicación y la base de datos MySQL (8.0):

```bash
docker compose up -d
```

- **API:** `http://localhost:3000`
- **MySQL:** `localhost:3306`

La primera vez, MySQL crea automáticamente las tablas, stored procedures y datos semilla definidos en `docker/mysql/init.sql`.

### Cambiar el puerto de la API

El puerto `3000` del host puede estar ocupado. Para usar otro puerto, configura `APP_PORT` en `.env` (por ejemplo `APP_PORT=3001`).

### Detener

```bash
docker compose down
```

Para detener y eliminar los datos de la base de datos (volumen):

```bash
docker compose down -v
```

## Desarrollo local (sin Docker)

```bash
npm install
npm run dev
```

## Scripts

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Ejecuta el servidor en modo desarrollo (ts-node) |
| `npm run build` | Compila TypeScript a `dist/` |
| `npm run start` | Ejecuta la versión compilada |
| `npm run docker:up` | Levanta app + base de datos con Docker Compose |
| `npm run docker:down` | Detiene los contenedores |
| `npm run docker:build` | Construye las imágenes Docker |

## Endpoints

| Método | Ruta | Auth |
|--------|------|------|
| POST | `/api/v1/signin` | No |
| GET | `/api/v1/validate` | No |
| POST | `/api/v1/request-password-change` | No |
| GET | `/api/v1/sale-histories` | Sí |
| GET | `/api/v1/products` | Sí |
| GET | `/api/v1/categories` | Sí |
| GET | `/api/v1/statistics` | Sí |
| GET | `/api/v1/reports` | Sí |
| GET | `/api/v1/expenses/statistics` | Sí |
| GET | `/api/v1/expenses` | Sí |
| POST | `/api/v1/expenses` | Sí |
| GET | `/health` | No |

## Asistente Dulce IA

El endpoint autenticado `POST /api/v1/chat` planifica rangos de consulta, obtiene cifras de MySQL y carga la última lectura del almacén y redacta las respuestas con DeepSeek cuando `DEEPSEEK_API_KEY` está configurada. Sin clave, mantiene las respuestas locales por reglas para permitir el funcionamiento del panel.
