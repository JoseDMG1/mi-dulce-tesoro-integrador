# Especificaciones del Sistema - Mi Dulce Tesoro Web Admin Frontend

> Documento generado el 31/08/2026 con las especificaciones completas del sistema actual.

---

## 1. Información General

| Campo | Valor |
|-------|-------|
| **Nombre del proyecto** | `midulcetesoro-webadmin-frontend` |
| **Versión** | `1.0.0` |
| **Tipo** | Frontend SPA (Single Page Application) |
| **Propósito** | Panel de administración web para el negocio "Mi Dulce Tesoro" - gestión de ventas, gastos y reportes |
| **Autenticación** | JWT (con modo mock para desarrollo) |
| **Proveedor de autenticación** | Logifly |
| **Moneda** | Soles peruanos (S/) |
| **Zona horaria** | Peru (UTC-5) |

---

## 2. Stack Tecnológico

### 2.1 Frontend

| Tecnología | Versión | Uso |
|------------|---------|-----|
| **React** | 19.1.0 | Framework de UI |
| **TypeScript** | 5.8.3 | Tipado estático |
| **Vite** | 6.3.5 | Bundler y dev server |
| **Tailwind CSS** | 3.4.17 | Framework CSS utility-first |
| **PostCSS** | 8.5.6 | Procesamiento CSS |
| **Autoprefixer** | 10.4.21 | Prefijos CSS automáticos |

### 2.2 Dependencias Principales

| Paquete | Versión | Uso |
|---------|---------|-----|
| **axios** | 1.10.0 | Cliente HTTP |
| **moment** | 2.30.1 | Manejo de fechas (locale `es`) |
| **lucide-react** | 0.517.0 | Iconos |
| **react-toastify** | 11.0.5 | Notificaciones toast |
| **jspdf** | 2.5.1 | Generación de PDFs |
| **jspdf-autotable** | 3.8.2 | Tablas en PDFs |

### 2.3 Herramientas de Desarrollo

| Paquete | Versión | Uso |
|---------|---------|-----|
| **ESLint** | 9.25.0 | Linting |
| **typescript-eslint** | 8.30.1 | Linting TypeScript |
| **eslint-plugin-react-hooks** | 5.2.0 | Reglas React Hooks |
| **eslint-plugin-react-refresh** | 0.4.19 | Hot reload React |
| **@vitejs/plugin-react** | 4.4.1 | Plugin React para Vite |

---

## 3. Configuración del Proyecto

### 3.1 TypeScript

**`tsconfig.json`** (raíz):
- Referencia a `tsconfig.app.json` y `tsconfig.node.json`

**`tsconfig.app.json`** (aplicación):
- Target: `ES2020`
- Lib: `ES2020`, `DOM`, `DOM.Iterable`
- Module: `ESNext` con resolución `bundler`
- JSX: `react-jsx`
- Strict mode habilitado
- `noUnusedLocals: true`
- `noUnusedParameters: true`
- `noFallthroughCasesInSwitch: true`

**`tsconfig.node.json`** (Node/tooling):
- Target: `ES2022`
- Module: `ESNext`
- ModuleResolution: `bundler`

### 3.2 Vite

```typescript
// vite.config.ts
{
  plugins: [react()],
  base: './'  // Rutas relativas para compatibilidad con subdirectorios
}
```

### 3.3 ESLint

- Configuración plana (flat config) con `typescript-eslint`
- Reglas de React Hooks habilitadas
- `react-refresh/only-export-components` en modo `warn`
- Archivos ignorados: `dist/`

### 3.4 Tailwind CSS

**Paleta de colores personalizada (brand):**

| Token | Valor | Descripción |
|-------|-------|-------------|
| `brand.brown` | `#762F1D` | Marrón principal |
| `brand.orange` | `#EEA159` | Naranja principal |
| `brand.brown-light` | `#8B4A37` | Marrón claro |
| `brand.brown-dark` | `#5A2416` | Marrón oscuro |
| `brand.orange-light` | `#F2B574` | Naranja claro |
| `brand.orange-dark` | `#D4904A` | Naranja oscuro |
| `primary` | `#762F1D` | Primario (alias de brown) |
| `secondary` | `#EEA159` | Secundario (alias de orange) |
| `accent` | `#F2B574` | Acento |
| `cream` | `#FFF9F1` | Fondo cálido |
| `text` | `#3C1F0F` | Texto principal oscuro |
| `text-light` | `#8B4A37` | Texto secundario |
| `border` | `#E0D6CE` | Bordes sutiles |
| `error` | `#dc2626` | Error (rojo) |
| `success` | `#16a34a` | Éxito (verde) |
| `warning` | `#d97706` | Advertencia (amarillo) |

### 3.5 Variables de Entorno

| Variable | Ejemplo | Descripción |
|----------|---------|-------------|
| `VITE_API_URL` | `""` | Mismo origen mediante Nginx en el Compose principal |
| `VITE_ENV` | `production` | Entorno de la aplicación |
| `PORT` | `8081` | Puerto de exposición (nginx/Docker) |

**Acceso en código:**
```typescript
// src/config.ts
export const config = {
  apiBaseUrl: import.meta.env.VITE_API_URL,
  env: import.meta.env.VITE_ENV
};
```

---

## 4. Arquitectura del Proyecto

### 4.1 Estructura de Directorios

```
midulcetesoro-webadmin-frontend/
├── public/                          # Assets estáticos
│   ├── logo.png                     # Logo principal
│   ├── logo-v1.png                  # Logo versión 1 (navbar)
│   ├── logoMDT.png                  # Logo alternativo
│   ├── icon.png                     # Icono general
│   ├── favicon.ico                  # Favicon
│   ├── favicon-*.png                # Favicons various sizes
│   ├── android-icon-*.png           # Iconos Android
│   ├── apple-icon-*.png             # Iconos Apple
│   ├── ms-icon-*.png                # Iconos Microsoft
│   ├── manifest.json                # PWA manifest
│   └── browserconfig.xml            # Config Microsoft browsers
├── src/
│   ├── main.tsx                     # Entry point (ReactDOM.createRoot)
│   ├── App.tsx                      # Componente raíz (routing, auth state)
│   ├── config.ts                    # Configuración de variables de entorno
│   ├── index.css                    # Estilos globales (Tailwind directives)
│   ├── vite-env.d.ts                # Tipos Vite
│   ├── components/
│   │   ├── Login.tsx                # Vista de login/recuperación contraseña
│   │   ├── Navigation.tsx           # Barra de navegación superior
│   │   ├── Dashboard.tsx            # Dashboard principal (resumen del día)
│   │   ├── DailyReports.tsx         # Reportes diarios de ventas
│   │   ├── MonthlyReports.tsx       # Reportes mensuales de ventas
│   │   ├── ExpensesReports.tsx      # Gestión y reporte de gastos
│   │   └── Chart.tsx                # Componente gráfico (barras/pie)
│   ├── services/
│   │   ├── api.ts                   # Servicio API principal (axios + fetch)
│   │   └── dataService.ts           # Capa de abstracción sobre ApiService
│   └── types/
│       └── index.ts                 # Definiciones de tipos TypeScript
├── index.html                       # HTML entry point
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
└── .env.production.example
```

### 4.2 Patrón de Arquitectura

- **SPA sin router** — Navegación por estado (`activeTab`) en `App.tsx`
- **Componentes funcionales** — 100% hooks de React
- **Estado local** — `useState` + `useEffect` (sin Redux/Zustand)
- **Persistencia** — `localStorage` para tokens y datos de usuario
- **Servicios estáticos** — `ApiService` y `DataService` como clases con métodos estáticos
- **API layer** — Mix de `fetch` y `axios` dentro de `ApiService`

---

## 5. Autenticación

### 5.1 Flujo de Login

```
Usuario ingresa email + password
        │
        ▼
POST /api/v1/signin { email, password }
        │
        ▼
Respuesta: { code: "OPERATION_SUCCESSFUL", data: { token, refreshToken } }
        │
        ▼
Guardar tokens en localStorage:
  - localStorage.setItem('token', token)
  - localStorage.setItem('refresh_token', refreshToken)
        │
        ▼
Generar datos de usuario mock (email → name, role: 'owner')
        │
        ▼
Guardar userData en localStorage: localStorage.setItem('user_data', JSON.stringify(userData))
```

### 5.2 Validación de Sesión

Al cargar la app (`App.tsx` → `useEffect`):
1. Verificar si existe token en `localStorage`
2. Si existe, llamar `GET /api/v1/validate` con `Authorization: Bearer <token>`
3. Si `data.isValid === true` → sesión válida
4. Si no hay token o la validación falla → mostrar login

### 5.3 Recuperación de Contraseña

```
POST /api/v1/request-password-change { email }
```
- Muestra vista de éxito después de enviar
- No hay flujo de reset en el frontend (se maneja por email externo)

### 5.4 Cierre de Sesión

- Elimina `token`, `refresh_token` y `user_data` de `localStorage`
- Resetea estado de autenticación a `false`
- Vuelve a la vista de login

### 5.5 Almacenamiento en localStorage

| Key | Contenido | Tipo |
|-----|-----------|------|
| `token` | JWT de autenticación | `string` |
| `refresh_token` | Token de refresco | `string` |
| `user_data` | Datos del usuario `{id, email, name, role}` | JSON string |
| `user` | Datos del usuario (compatibilidad login) | JSON string |

### 5.6 Endpoints de Autenticación

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/api/v1/signin` | Iniciar sesión |
| `GET` | `/api/v1/validate` | Validar token actual |
| `POST` | `/api/v1/request-password-change` | Solicitar cambio de contraseña |

---

## 6. Navegación y Vistas

### 6.1 Estructura de Navegación

La aplicación utiliza **navegación por tabs** controlada desde `App.tsx` con el estado `activeTab`.

| Tab ID | Label | Componente | Descripción |
|--------|-------|------------|-------------|
| `dashboard` | Dashboard | `<Dashboard />` | Resumen del día actual |
| `daily` | Reportes Diarios | `<DailyReports />` | Detalle de ventas por día |
| `monthly` | Reportes Mensuales | `<MonthlyReports />` | Resumen mensual por categoría |
| `expenses` | Gastos | `<ExpensesReports />` | Registro y consulta de gastos |

### 6.2 Componente Navigation (`Navigation.tsx`)

- **Logo**: `/logo-v1.png` (responsive: 25w mobile, 20w md, 56w lg)
- **Desktop**: Tabs horizontales con iconos (BarChart3, Calendar, TrendingUp, DollarSign)
- **Mobile**: Tabs en barra inferior con iconos solamente
- **Usuario**: Muestra nombre + botón "Salir"
- **Estilos activo**: Fondo `brand-orange/20`, texto `brand-brown`, borde `brand-orange/30`

---

## 7. Componentes Detallados

### 7.1 Login (`Login.tsx`)

**Vistas internas:**
| Vista | Descripción |
|-------|-------------|
| `login` | Formulario email + password |
| `forgot-password` | Formulario solo email para recuperación |
| `forgot-success` | Confirmación de envío de email |

**Características:**
- Logo: `/logo.png`
- Toggle mostrar/ocultar contraseña (iconos Eye/EyeOff)
- Validación de campos vacíos
- Validación de formato email en recuperación
- Branding "Autenticado por Logifly" en ambas vistas
- Loading states con spinner animado
- Mensajes de error con icono AlertCircle

**Estado interno:**
```typescript
// Login
email: string
password: string
showPassword: boolean
error: string
loading: boolean

// Forgot password
forgotEmail: string
forgotError: string
forgotLoading: boolean
```

### 7.2 Dashboard (`Dashboard.tsx`)

**Funcionalidad:** Resumen del día actual con ventas, gastos y ganancias.

**Datos mostrados:**
- Fecha actual (formato largo español)
- 3 tarjetas de resumen:
  - Total Ventas (S/)
  - Total Gastos (S/)
  - Total Ganancias (S/) — color dinámico: verde (positivo), rojo (negativo), neutro (cero)
- Tabla de "Ventas Recientes" del día
- Gráficos (si hay datos): ventas por categoría (barras) y métodos de pago (pie)

**Cálculo de fecha Peru:**
```typescript
const peruOffsetMs = 5 * 60 * 60 * 1000;
const peruDate = new Date(now.getTime() - peruOffsetMs);
const today = peruDate.toISOString().split('T')[0]; // YYYY-MM-DD
```

**Tabla de ventas:**
| Columna | Descripción |
|---------|-------------|
| N° Boleta/Factura | `{paymentTypeName}-{ticketCode}` |
| Categoría | `productCategoryName` |
| Producto | `productName` |
| Precio | `S/ {productPrice}` |
| Cantidad | `productQuantity` |
| Total | `productPrice × productQuantity` |
| Método de pago | Badge: "Transferencia" (verde) / "Efectivo" (naranja) |
| Fecha | Formato `moment.calendar()` capitalizado |

### 7.3 DailyReports (`DailyReports.tsx`)

**Funcionalidad:** Reporte detallado de ventas diarias con filtros y exportación PDF.

**Filtros:**
| Filtro | Tipo | Descripción |
|--------|------|-------------|
| Fecha | `input[type=date]` | Seleccionar día (default: hoy en hora Peru) |
| Categoría | `select` | Filtrar por categoría de producto |
| Buscar | `input[type=text]` | Buscar por ticket o producto |

**Tarjetas de resumen:** Igual que Dashboard (Ventas, Gastos, Ganancias)

**Gráficos:**
- Pie chart: Ventas por categoría
- Bar chart: Ventas por hora (**simulado** con datos aleatorios)

**Exportación PDF:**
- Nombre: `reporte-diario-{fecha}-{categoría}{filtro}.pdf`
- Contenido del PDF:
  1. Header con marca "Mi Dulce Tesoro"
  2. Resumen ejecutivo (fecha, categoría, filtros, totales)
  3. Métricas principales (Ventas, Gastos, Ganancias)
  4. Tabla de detalle de ventas
  5. Análisis por categoría
  6. Análisis y observaciones (ticket promedio, producto más vendido, método preferido)
  7. Footer con timestamp
- Colores brand en PDF: `brandBrown: [118, 47, 29]`, `brandOrange: [238, 161, 89]`

### 7.4 MonthlyReports (`MonthlyReports.tsx`)

**Funcionalidad:** Reporte mensual de ventas por producto/categoría.

**Filtros:**
| Filtro | Tipo | Descripción |
|--------|------|-------------|
| Mes | `input[type=month]` | Seleccionar mes (default: mes actual) |
| Categoría | `select` | Filtrar por categoría (carga desde API) |

**Tarjetas de resumen:**
- Total Ventas (siempre)
- Total Gastos (solo sin categoría seleccionada)
- Total Ganancias (solo sin categoría seleccionada)

**Gráfico:** Pie chart con distribución de ventas por producto.

**Tabla de detalle:**
| Columna | Descripción |
|---------|-------------|
| Nombre de producto | `productName` |
| Ventas unitarias | `totalQuantitySale` |
| Ventas en soles totales | `totalAmountSale` |
| Fila TOTAL | Suma de todas las columnas |

**Exportación PDF:**
- Nombre: `reporte-mensual-{mes}-{categoría}.pdf`
- Contenido:
  1. Header brand
  2. Resumen ejecutivo (período, categoría, productos analizados)
  3. Métricas principales
  4. Tabla de productos
  5. Métodos de pago
  6. Análisis y recomendaciones
  7. Footer

### 7.5 ExpensesReports (`ExpensesReports.tsx`)

**Funcionalidad:** Registro, consulta y filtrado de gastos.

**Formulario de registro:**
| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| `amount` | `number` | Sí | Monto del gasto |
| `location` | `text` | No | Dónde se hizo (ej: "Plaza Vea") |
| `source` | `text` | No | Procedencia del dinero (ej: "Caja", "Yape") |
| `description` | `text` | No | Descripción (ej: "Frutas, Verduras") |

**Nota:** El campo `user` se obtiene automáticamente de `localStorage.getItem('user')`.

**Filtros básicos:**
- Fecha (`input[type=date]`)

**Filtros avanzados (toggle):**
| Filtro | Tipo |
|--------|------|
| Desde (fecha) | `input[type=date]` |
| Hasta (fecha) | `input[type=date]` |
| Usuario | `input[type=text]` |
| Lugar | `input[type=text]` |
| Procedencia | `input[type=text]` |

**Tabla de gastos:**
| Columna | Descripción |
|---------|-------------|
| Usuario | `user` |
| Fecha | `registerDatetime` (solo fecha) |
| Monto | `S/ {amount.toFixed(2)}` |
| Lugar | `location` |
| Procedencia | `source` |
| Descripción | `description` |

**Notificaciones:** Usa `react-toastify` para éxito/error al guardar.

### 7.6 Chart (`Chart.tsx`)

**Componente gráfico personalizado (sin librería externa).**

**Props:**
```typescript
interface ChartProps {
  data: { label: string; value: number; color?: string }[];
  type: 'bar' | 'pie';
  title?: string;
  height?: number; // default: 200
}
```

**Tipos de gráfico:**
- **Barras (`bar`):** Barras verticales con labels, valores en S/ y colores predefinidos
- **Pie (`pie`):** Dona SVG con legenda lateral, porcentajes y valores

**Colores predefinidos:**
```
#3B82F6, #10B981, #F59E0B, #EF4444, #8B5CF6,
#06B6D4, #84CC16, #F97316, #EC4899, #6366F1
```

---

## 8. Servicios API

### 8.1 ApiService (`services/api.ts`)

Clase estática que gestiona todas las comunicaciones con el backend.

**URL Base:**
```
${import.meta.env.VITE_API_URL}/api/v1
```

**HTTP Clients utilizados:**
- `fetch` nativo: Para `signin`, `requestPasswordChange`
- `axios`: Para `authenticatedRequest`, `getStatisticRequest`, `createExpense`

#### Endpoints Implementados

| Método | Endpoint | Método HTTP | Autenticado | Descripción |
|--------|----------|-------------|-------------|-------------|
| `signIn` | `/signin` | POST (fetch) | No | Login |
| `requestPasswordChange` | `/request-password-change` | POST (fetch) | No | Solicitar cambio contraseña |
| `getSaleHistory` | `/sale-histories?date=&limit=&page=` | GET (axios) | Sí | Historial de ventas |
| `getProducts` | `/products?categoryId=` | GET (axios) | Sí | Lista de productos |
| `getCategories` | `/categories` | GET (axios) | Sí | Lista de categorías |
| `getExpenses` | `/expenses?date=` | GET (axios) | Sí | Gastos por fecha |
| `createExpense` | `/expenses` | POST (axios) | Sí | Crear gasto |
| `getExpenseStatistics` | `/expenses/statistics?date=&reportTimeRange=` | GET (axios) | Sí | Estadísticas de gastos |
| `getStatisticRequest` | `/statistics?date=&reportTimeRange=&reportType=&categoryName=&productName=` | GET (axios) | Sí | Estadísticas de ventas |
| `validateUserRequest` | `/validate` | GET (axios) | Sí | Validar token |

#### Formato de Respuesta API

Todas las respuestas exitosas usan el código:
```json
{
  "code": "OPERATION_SUCCESSFUL",
  "message": "Operation successful",
  "data": { ... }
}
```

### 8.2 DataService (`services/dataService.ts`)

Capa de abstracción que simplifica el uso de `ApiService` para los componentes.

**Métodos:**

| Método | Parámetros | Retorna | Descripción |
|--------|------------|---------|-------------|
| `getSalesForDate` | `{ date, limit?, page? }` | `SaleHistory[]` | Ventas para una fecha |
| `getDailySummary` | `sales: SaleHistory[]` | `DailySummary` | Resumen del día (calculado localmente) |
| `getActualDate` | `month, year` | `string` | Formato fecha `YYYY-MM-DD` |
| `getMonthlyReport` | `month, year, categoryName?` | `MonthlyReport` | Reporte mensual |
| `getProducts` | `categoryId?` | `Product[]` | Productos |
| `getCategories` | — | `Category[]` | Categorías |
| `getCategoriesFromSales` | `sales` | `string[]` | Categorías únicas de ventas |
| `getExpensesSummary` | `date, range` | `number` | Total de gastos |

**Cálculo de `DailySummary`:**
```typescript
totalSales = sum(sale.productPrice * sale.productQuantity)
totalOrders = sales.length
averageOrderValue = totalSales / totalOrders
```

---

## 9. Tipos y Modelos de Datos

### 9.1 Tipos de Autenticación

```typescript
interface SignInRequest {
  email: string;
  password: string;
}

interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface SignInResponse {
  success: boolean;
  message?: string;
  data?: {
    token: string;
    refreshToken: string;
    user?: AuthUser;
  };
  error?: string;
}

interface SignInApiResponse {
  code: string;
  message: string;
  data: {
    token: string;
    refreshToken: string;
  };
}
```

### 9.2 Tipos de Ventas

```typescript
interface SaleHistory {
  id: string;
  paymentMethodName: string;    // "cash" | "transferency"
  paymentTypeName: string;      // "Boleta" | "Factura"
  productCategoryName: string;
  productName: string;
  productPrice: number;
  productQuantity: number;
  registerDateTime: string;     // ISO datetime
  registerDatetime: string;     // ISO datetime (alias)
  ticketCode: string;
}

interface SaleHistoryParams {
  date: string;       // YYYY-MM-DD
  limit?: number;
  page?: number;
}
```

### 9.3 Tipos de Productos y Categorías

```typescript
interface Product {
  id: string;
  name: string;
  category: string;
  img: string;
  price: number;
}

interface Category {
  id: string;
  name: string;
}
```

### 9.4 Tipos de Reportes

```typescript
interface DailySummary {
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
}

interface MonthlyReport {
  products: ProductReport[];
  paymentMethods: PaymentMethod[];
}

interface ProductReport {
  productName: string;
  totalQuantitySale: string;    // Nota: es string en la API
  totalAmountSale: number;
}

interface PaymentMethod {
  paymentMethodName: string;
  totalQuantitySale: number;
  totalAmountSale: number;
}
```

### 9.5 Tipos de Gastos

```typescript
interface Expense {
  id: string;
  user: string;
  registerDatetime: string;     // ISO datetime
  amount: number;
  location: string;
  source: string;
  description: string;
}

interface ExpenseStatistics {
  totalAmount: number;
  totalCount: number;
}
```

### 9.6 Tipos de Respuesta API

```typescript
interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

interface SaleHistoryResponse {
  code: string;
  message: string;
  data: SaleHistory[];
}

interface ProductsResponse {
  code: string;
  message: string;
  data: Product[];
}

interface CategoriesResponse {
  code: string;
  message: string;
  data: Category[];
}
```

---

## 10. Endpoints del Backend

### 10.1 Autenticación

| Método | Endpoint | Body | Respuesta |
|--------|----------|------|-----------|
| POST | `/api/v1/signin` | `{ email, password }` | `{ code, message, data: { token, refreshToken } }` |
| GET | `/api/v1/validate` | — (Bearer token) | `{ code, message, data: { isValid: boolean } }` |
| POST | `/api/v1/request-password-change` | `{ email }` | `{ code, message }` |

### 10.2 Datos

| Método | Endpoint | Parámetros | Respuesta |
|--------|----------|------------|-----------|
| GET | `/api/v1/sale-histories` | `date`, `limit?`, `page?` | `SaleHistory[]` |
| GET | `/api/v1/products` | `categoryId?` | `Product[]` |
| GET | `/api/v1/categories` | — | `Category[]` |
| GET | `/api/v1/statistics` | `date`, `reportTimeRange`, `reportType`, `categoryName?`, `productName?` | Estadísticas de ventas |
| GET | `/api/v1/reports` | `date`, `categoryName?` | Archivo Excel |

### 10.3 Gastos

| Método | Endpoint | Parámetros/Body | Respuesta |
|--------|----------|-----------------|-----------|
| GET | `/api/v1/expenses` | `date` | `Expense[]` |
| POST | `/api/v1/expenses` | `{ user, amount, location, source, description }` | Confirmación |
| GET | `/api/v1/expenses/statistics` | `date`, `reportTimeRange` | `ExpenseStatistics` |

---

## 11. Despliegue

### 11.1 Docker

**Dockerfile (multi-stage):**
1. **Build stage**: `node:20-alpine`
   - Instala dependencias (`npm install`)
   - Build de producción (`npm run build:prod`)
2. **Serve stage**: `nginx:alpine`
   - Copia `nginx.conf` y archivos build a `/usr/share/nginx/html`
   - Expone puerto 80

**docker-compose.yml:**
```yaml
services:
  frontend:
    build:
      context: .
      args:
        VITE_API_URL: ${VITE_API_URL:-http://localhost:3001}
        VITE_ENV: ${VITE_ENV:-production}
    container_name: midulcetesoro-webadmin-frontend
    ports:
      - "${PORT:-8080}:80"
    restart: unless-stopped
```

### 11.2 Nginx Configuración

```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache de assets (1 año)
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Compresión gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript
               text/xml application/xml text/javascript image/svg+xml;
    gzip_min_length 1024;
}
```

### 11.3 Comandos de Build

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo Vite |
| `npm run build:dev` | Build en modo development |
| `npm run build:prod` | Build en modo production |
| `npm run lint` | Ejecutar ESLint |
| `npm run preview` | Preview del build |

---

## 12. Estados de Carga y UX

### 12.1 Estados de Loading

Todos los componentes principales manejan 3 estados:

| Estado | UI |
|--------|----|
| **Loading** | Spinner circular (brand-brown) + texto descriptivo |
| **Error** | Banner rojo con borde y mensaje de error |
| **Sin datos** | Mensaje centrado "No hay datos disponibles" |

**Estilo del spinner:**
```css
w-12 h-12 border-4 border-brand-brown border-t-transparent rounded-full animate-spin
```

### 12.2 Moneda y Formato

- **Moneda:** Soles peruanos (S/)
- **Formato número:** `toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })`
- **Fecha larga:** `toLocaleDateString('es-ES', { weekday, year, month, day })`
- **Fecha moment:** `moment(date).calendar()` capitalizado

### 12.3 Badges de Método de Pago

| paymentMethodName | Estilo | Texto |
|-------------------|--------|-------|
| `transferency` | `bg-green-100 text-green-800` | Transferencia |
| `cash` | `bg-brand-orange/20 text-brand-brown` | Efectivo |
| Otro | `bg-red-100 text-error` | — |

---

## 13. Dependencia del Backend

El frontend depende de un backend REST API con las siguientes características:

- **URL base:** Configurable via `VITE_API_URL`
- **Prefijo de rutas:** `/api/v1`
- **Puerto por defecto:** `3001` (en Docker)
- **Autenticación:** JWT Bearer token
- **CORS:** Debe incluir el origen del frontend
- **Modo mock:** `MOCK_AUTH=true` acepta cualquier credencial
- **Base de datos:** MySQL (puerto `3307` en Docker)

### 13.1 Endpoints Requeridos

| # | Método | Ruta | Función en Frontend |
|---|--------|------|---------------------|
| 1 | POST | `/api/v1/signin` | Login |
| 2 | GET | `/api/v1/validate` | Verificar sesión |
| 3 | POST | `/api/v1/request-password-change` | Recuperar contraseña |
| 4 | GET | `/api/v1/sale-histories` | Dashboard + Reportes Diarios |
| 5 | GET | `/api/v1/products` | Catálogo de productos |
| 6 | GET | `/api/v1/categories` | Lista de categorías |
| 7 | GET | `/api/v1/statistics` | Reportes Mensuales |
| 8 | GET | `/api/v1/expenses` | Reporte de Gastos |
| 9 | POST | `/api/v1/expenses` | Registrar gasto |
| 10 | GET | `/api/v1/expenses/statistics` | Resumen de gastos |

---

## 14. Limitaciones y Notas Conocidas

1. **Sin router externo** — La navegación es por estado, no por URLs. No se pueden compartir enlaces directos a vistas.
2. **Sin estado global** — Cada componente carga sus propios datos al montar. No hay cache entre vistas.
3. **Gráfico de ventas por hora es simulado** — En `DailyReports.tsx` se generan datos aleatorios: `Math.floor(Math.random() * 1000) + 100`.
4. **`@ts-expect-error` en varios archivos** — Hay suppression comments en `Dashboard.tsx` (moment locale), `DailyReports.tsx` (moment locale), `dataService.ts` (tipado de respuesta API), y `api.ts` (tipado de respuesta).
5. **Mix de fetch y axios** — `signIn` y `requestPasswordChange` usan `fetch`, el resto usa `axios`. No hay unificación.
6. **No hay refresh de token** — El `refreshToken` se almacena pero no se usa para renovar el `token` expirado.
7. **No hay control de roles** — El `role` del usuario se almacena pero no se usa para restricciones de acceso.
8. **Duplicación de tipos** — `SaleHistory`, `Product`, `Category` están definidos tanto en `types/index.ts` como en `services/api.ts`.
9. **Cálculo de ganancias inline** — La lógica `totalSales - expenseStats` se repite en Dashboard, DailyReports y MonthlyReports sin abstraerse.
10. **La tabla de gastos no tiene paginación** — Se muestran todos los gastos del día sin límite.

---

## 15. Assets Estáticos

| Archivo | Uso |
|---------|-----|
| `/logo.png` | Logo principal (Login) |
| `/logo-v1.png` | Logo navbar (Navigation) |
| `/logoMDT.png` | Logo alternativo (no utilizado en componentes) |
| `/icon.png` | Icono general |
| `/favicon.ico` | Favicon del navegador |
| `/favicon-{16,32,96}x*.png` | Favicons various sizes |
| `/android-icon-*.png` | Iconos PWA Android |
| `/apple-icon-*.png` | Iconos PWA Apple |
| `/ms-icon-*.png` | Iconos PWA Microsoft |
| `/manifest.json` | Manifest PWA |
| `/browserconfig.xml` | Config Microsoft tiles |

---

## 16. Resumen de Funcionalidades por Vista

| Vista | Resumen | Exporta PDF | Filtros | Gráficos |
|-------|---------|-------------|---------|----------|
| **Login** | Autenticación + recuperación contraseña | No | No | No |
| **Dashboard** | Resumen ventas/gastos/ganancias del día | No | No | Barras + Pie (si hay datos) |
| **Reportes Diarios** | Detalle ventas diarias con tabla completa | Sí | Fecha, Categoría, Búsqueda | Pie + Barras (simulado) |
| **Reportes Mensuales** | Resumen mensual por producto/categoría | Sí | Mes, Categoría | Pie |
| **Gastos** | Registro + consulta de gastos | No | Fecha + Avanzados | No |
