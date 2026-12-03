# Mi Dulce Tesoro - Web Admin Frontend

Panel de administración para **"Mi Dulce Tesoro"** (negocio de repostería). Aplicación SPA construida con **React + TypeScript + Vite** y estilizada con **Tailwind CSS**.

## Tecnologías

| Categoría | Tecnología |
|---|---|
| Framework | React 19 + TypeScript |
| Build Tool | Vite |
| Estilos | Tailwind CSS |
| HTTP Client | Axios |
| Icons | Lucide React |
| PDF | jsPDF + jspdf-autotable |

## Requisitos

- **Docker** + **Docker Compose** (para el despliegue)
- **Node.js 20** (solo para desarrollo local)

## Despliegue con Docker

El proyecto está dockerizado para ejecutarse en un servidor local (por ejemplo Ubuntu Server con Docker). La imagen usa un **multi-stage build**: compila la aplicación con Node y la sirve con **nginx**.

### Configuración del entorno

Copia el archivo de ejemplo y ajusta los valores:

```bash
cp .env.production.example .env.production
```

Variables:

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base del backend API que consume el frontend | `http://localhost:3001` |
| `VITE_ENV` | Identificador de entorno | `production` |
| `PORT` | Puerto del host donde se expone el frontend (nginx) | `8080` |

> En el Compose principal, deja `VITE_API_URL` vacío. Nginx reenvía la API desde el mismo dominio. Selecciona una URL explícita solo al ejecutar el frontend separado.

### Construir y levantar

```bash
# Construir la imagen y levantar el contenedor
docker compose up -d --build

# Verificar el estado
docker compose ps
```

La aplicación estará disponible en `http://localhost:8080` (o el `PORT` configurado).

### Detener / reiniciar

```bash
# Detener contenedores
docker compose down

# Detener y eliminar contenedores + volúmenes
docker compose down -v

# Ver logs
docker compose logs -f
```

## Desarrollo local

```bash
npm install
npm run dev        # Servidor de desarrollo
npm run lint       # Ejecutar linter
npm run build:prod # Build de producción
npm run preview    # Vista previa del build
```

## Estructura

```
.
├── Dockerfile            # Multi-stage: build (node) + serve (nginx)
├── nginx.conf            # Configuración de nginx para la SPA
├── docker-compose.yml    # Orquestación del contenedor
├── .dockerignore
├── .env.production.example
├── public/
├── src/
│   ├── components/
│   ├── services/         # Capa de comunicación con la API
│   ├── types/
│   ├── App.tsx
│   ├── config.ts
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```
