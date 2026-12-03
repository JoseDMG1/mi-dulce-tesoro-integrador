# Mi Dulce Tesoro - Admin Backend - Especificaciones del Sistema

## Índice

- [1. Información General](#1-información-general)
- [2. Arquitectura y Tecnologías](#2-arquitectura-y-tecnologías)
- [3. Estructura del Proyecto](#3-estructura-del-proyecto)
- [4. Variables de Entorno](#4-variables-de-entorno)
- [5. Base de Datos](#5-base-de-datos)
- [6. API REST - Endpoints](#6-api-rest---endpoints)
- [7. Sistema de Autenticación](#7-sistema-de-autenticación)
- [8. Entidades y Modelos](#8-entidades-y-modelos)
- [9. Stored Procedures](#9-stored-procedures)
- [10. Configuración Docker](#10-configuración-docker)
- [11. Configuración de Desarrollo](#11-configuración-de-desarrollo)
- [12. Scripts Disponibles](#12-scripts-disponibles)
- [13. Dependencias](#13-dependencias)
- [14. Configuración de Zona Horaria](#14-configuración-de-zona-horaria)
- [15. Notas y Observaciones](#15-notas-y-observaciones)

---

## 1. Información General

| Campo | Valor |
|-------|-------|
| **Nombre** | Mi Dulce Tesoro - Admin Backend |
| **Versión** | 1.0.0 |
| **Licencia** | MIT |
| **Autor** | jemgdev |
| **Puerto por defecto** | 3000 (app) / 3001 (desarrollo local) |
| **Base de datos** | MySQL 8.0 |
| **Arquitectura** | Clean Architecture / Hexagonal |

---

## 2. Arquitectura y Tecnologías

### Stack Principal

| Tecnología | Versión | Uso |
|------------|---------|-----|
| Node.js | 22 (Alpine) | Runtime |
| TypeScript | 5.7.2 | Lenguaje |
| Express | 4.21.2 | Framework web/REST |
| TypeORM | 0.3.25 | ORM para MySQL |
| MySQL | 8.0 | Base de datos relacional |
| Docker | - | Contenedores |

### Servicios Externos

| Servicio | Uso |
|----------|-----|
| **Logifly** | Autenticación externa (login, verificación de tokens) |
| **ExcelJS** | Generación de reportes Excel (.xlsx) |

### Herramientas de Desarrollo

| Herramienta | Versión | Uso |
|-------------|---------|-----|
| Jest | 29.7.0 | Testing unitario |
| ts-jest | 29.2.5 | Soporte TypeScript en Jest |
| ESLint | 9.26.0 | Linting |
| Prettier | 3.5.3 | Formateo de código |
| Axios | 1.10.0 | HTTP client (Logifly) |
| Loggerfy | 1.0.1 | Logging estructurado |

### Capas de la Arquitectura

```
src/
├── core/
│   ├── domain/          # Contratos e interfaces
│   │   ├── models/      # Interfaces de dominio
│   │   └── repositories/# Contratos de repositorios
│   ├── infrastructure/  # Implementaciones concretas
│   │   └── repositories/
│   └── usecases/        # Lógica de negocio
├── middlewares/          # Middleware HTTP (auth)
├── routes/              # Definición de endpoints Express
├── entities/            # Entidades TypeORM
├── clients/             # Configuración DataSource
├── environments.ts      # Variables de entorno
└── utils/               # Helpers y constantes
```

---

## 3. Estructura del Proyecto

```
midulcetesoro-admin-backend/
├── .dockerignore
├── .env                         # Variables de entorno (no versionado)
├── .env.example                 # Plantilla de variables de entorno
├── .gitignore
├── .prettierignore
├── .prettierrc                  # Configuración Prettier
├── Dockerfile                   # Build + runtime multi-etapa
├── LICENSE                      # MIT
├── README.md
├── docker-compose.yml           # Orquestación app + MySQL
├── eslint.config.mjs            # Configuración ESLint
├── jest.config.js               # Configuración Jest
├── package.json
├── package-lock.json
├── tsconfig.json
├── docker/
│   └── mysql/
│       └── init.sql             # Inicialización BD: tablas, stored procedures, seed
└── src/
    ├── server.ts                # Punto de entrada Express
    ├── environments.ts          # Definición de variables de entorno
    ├── clients/
    │   └── data-source.ts       # Configuración TypeORM DataSource
    ├── entities/                # Entidades TypeORM (9 entidades)
    │   ├── user.entity.ts
    │   ├── product.entity.ts
    │   ├── category.entity.ts
    │   ├── expense.entity.ts
    │   ├── sale.entity.ts
    │   ├── sale-history.entity.ts
    │   ├── sale-product.entity.ts
    │   ├── payment-method.entity.ts
    │   └── payment-type.entity.ts
    ├── core/
    │   ├── domain/
    │   │   ├── models/
    │   │   │   ├── product.ts
    │   │   │   ├── category.ts
    │   │   │   ├── expense.ts
    │   │   │   └── sale-history.model.ts
    │   │   └── repositories/
    │   │       ├── auth.repository.ts
    │   │       ├── category.repository.ts
    │   │       ├── expense.repository.ts
    │   │       ├── product.repository.ts
    │   │       ├── report.repository.ts
    │   │       ├── sale-history.repository.ts
    │   │       └── statistic.repository.ts
    │   ├── infrastructure/
    │   │   └── repositories/
    │   │       ├── auth.logifly.repository.ts
    │   │       ├── auth.mock.repository.ts
    │   │       ├── category.typeorm.repository.ts
    │   │       ├── expense.typeorm.repository.ts
    │   │       ├── product.typeorm.repository.ts
    │   │       ├── report.library.repository.ts
    │   │       ├── sale-history.typeorm.repository.ts
    │   │       └── statistic.typeorm.repository.ts
    │   └── usecases/
    │       ├── expense-statistic.usecase.ts
    │       ├── get-reports.usecase.ts
    │       ├── get-statistic.usecase.ts
    │       ├── list-categories.usecase.ts
    │       ├── list-expense.usecase.ts
    │       ├── list-products.usecase.ts
    │       ├── list-sale-history.usecase.ts
    │       ├── save-expense.usecase.ts
    │       ├── signin.usecase.ts
    │       └── validate-user.usecase.ts
    ├── middlewares/
    │   └── auth.middleware.ts
    ├── routes/
    │   ├── auth.routes.ts
    │   ├── category.routes.ts
    │   ├── expense.routes.ts
    │   ├── product.routes.ts
    │   ├── report.routes.ts
    │   ├── sale-history.routes.ts
    │   └── statistic.routes.ts
    └── utils/
        ├── response.ts
        ├── utils.ts
        └── constants/
            ├── message-codes.ts
            ├── messages.ts
            └── status-codes.ts
```

---

## 4. Variables de Entorno

### App

| Variable | Descripción | Default | Ejemplo (.env) |
|----------|-------------|---------|----------------|
| `PORT` | Puerto del servidor | `3000` | `3001` |
| `APP_PORT` | Puerto host para Docker app | `3001` | `3001` |
| `MYSQL_PORT` | Puerto host para MySQL Docker | `3307` | `3307` |

### Base de datos

| Variable | Descripción | Default | Ejemplo |
|----------|-------------|---------|---------|
| `DATABASE_HOST` | Host de MySQL | `localhost` | `db` (en Docker) |
| `DATABASE_PORT` | Puerto MySQL | `3306` | `3306` |
| `DATABASE_USERNAME` | Usuario MySQL | - | `root` |
| `DATABASE_PASSWORD` | Contraseña MySQL | - | - |
| `DATABASE_NAME` | Nombre de BD | `midulcetesoro` | `midulcetesoro` |

### Docker MySQL (solo docker-compose)

| Variable | Descripción |
|----------|-------------|
| `MYSQL_ROOT_PASSWORD` | Password root de MySQL |
| `MYSQL_DATABASE` | Nombre de BD a crear |
| `MYSQL_USER` | Usuario de la BD |
| `MYSQL_PASSWORD` | Contraseña del usuario |

### Autenticación Logifly

| Variable | Descripción | Requerido |
|----------|-------------|-----------|
| `LOGIFLY_BASE_URL` | URL base del servicio Logifly | **Sí** |
| `LOGIFLY_EMAIL` | Email del owner para auth | **Sí** |
| `LOGIFLY_PASSWORD` | Password del owner para auth | **Sí** |
| `MOCK_AUTH` | Activar modo mock (`true`/`false`) | No |
| `JWT_SECRET` | Secreto JWT (definido pero sin uso actual) | No |

> **Nota**: `LOGIFLY_BASE_URL`, `LOGIFLY_EMAIL` y `LOGIFLY_PASSWORD` son obligatorios cuando `MOCK_AUTH=false`.

---

## 5. Base de Datos

### Tipo

- **Motor**: MySQL 8.0
- **Charset**: `utf8mb4`
- **Timezone**: `Z` (UTC)
- **Synchronize**: `false` (las tablas se crean vía `docker/mysql/init.sql`)
- **Connection Limit**: 3

### Tablas

#### `category`

| Columna | Tipo | Constraints |
|---------|------|-------------|
| `id` | VARCHAR(255) | PRIMARY KEY |
| `name` | VARCHAR(255) | UNIQUE |

#### `product`

| Columna | Tipo | Constraints |
|---------|------|-------------|
| `id` | VARCHAR(255) | PRIMARY KEY |
| `name` | VARCHAR(255) | UNIQUE |
| `price` | DOUBLE | NOT NULL |
| `img` | VARCHAR(255) | DEFAULT `/images/product-default.png` |
| `categoryId` | VARCHAR(255) | FK → `category.id` |

**Relaciones**:
- N:1 con `category`
- 1:N con `sale_product`

#### `payment_method`

| Columna | Tipo | Constraints |
|---------|------|-------------|
| `id` | VARCHAR(255) | PRIMARY KEY |
| `name` | VARCHAR(255) | UNIQUE |

**Seed**:
- `C` = Efectivo
- `T` = Transferencia

#### `payment_type`

| Columna | Tipo | Constraints |
|---------|------|-------------|
| `id` | VARCHAR(255) | PRIMARY KEY |
| `name` | VARCHAR(255) | UNIQUE |

**Seed**:
- `B` = Boleta
- `F` = Factura

#### `sale`

| Columna | Tipo | Constraints |
|---------|------|-------------|
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT |
| `ticketCode` | VARCHAR(255) | NOT NULL |
| `paymentMethodId` | VARCHAR(255) | FK → `payment_method.id` |
| `paymentTypeId` | VARCHAR(255) | FK → `payment_type.id`, DEFAULT `'B'` |
| `taxedOperation` | DOUBLE | NOT NULL |
| `igv` | DOUBLE | NOT NULL |
| `totalAmount` | DOUBLE | NOT NULL |
| `registerDatetime` | TIMESTAMP | NOT NULL |
| `dni` | VARCHAR(255) | NULLABLE |
| `ruc` | VARCHAR(255) | NULLABLE |

#### `sale_product`

| Columna | Tipo | Constraints |
|---------|------|-------------|
| `id` | VARCHAR(255) | PRIMARY KEY |
| `saleId` | INT | FK → `sale.id` |
| `productId` | VARCHAR(255) | FK → `product.id` |
| `productQuantity` | INT | NOT NULL |

#### `expense`

| Columna | Tipo | Constraints |
|---------|------|-------------|
| `id` | VARCHAR(255) | PRIMARY KEY |
| `user` | VARCHAR(255) | NOT NULL |
| `registerDatetime` | TIMESTAMP | NOT NULL |
| `amount` | DOUBLE | NOT NULL |
| `location` | VARCHAR(255) | NOT NULL |
| `source` | VARCHAR(255) | NOT NULL |
| `description` | TEXT | NULLABLE |

#### `sale_history`

| Columna | Tipo | Constraints |
|---------|------|-------------|
| `id` | VARCHAR(255) | PRIMARY KEY |
| `ticketCode` | VARCHAR(255) | NOT NULL |
| `productName` | VARCHAR(255) | NOT NULL |
| `productPrice` | DOUBLE | NOT NULL |
| `productCategoryName` | VARCHAR(255) | NOT NULL |
| `paymentMethodName` | VARCHAR(255) | NOT NULL |
| `paymentTypeName` | VARCHAR(255) | NOT NULL |
| `registerDatetime` | TIMESTAMP | NOT NULL |
| `productQuantity` | INT | NOT NULL |
| `dni` | VARCHAR(255) | NULLABLE |
| `ruc` | VARCHAR(255) | NULLABLE |

> **Nota**: La tabla `sale_history` es una tabla denormalizada probablemente poblada por el sistema de ventas externo; la API solo la lee.

#### `user` (entidad TypeORM - no en init.sql)

| Columna | Tipo | Constraints |
|---------|------|-------------|
| `id` | VARCHAR(36) | PRIMARY KEY |
| `email` | VARCHAR(255) | UNIQUE |
| `passwordHash` | VARCHAR(255) | NOT NULL |
| `role` | VARCHAR(50) | DEFAULT `'user'` |
| `createdAt` | DATETIME | NOT NULL |

> **Nota**: Esta tabla está definida en TypeORM pero **no se crea en init.sql**. La autenticación real la gestiona Logifly.

### Diagrama de Relaciones

```
category (1) ──── (N) product
product (1) ──── (N) sale_product
sale (1) ──── (N) sale_product
sale (N) ──── (1) payment_method
sale (N) ──── (1) payment_type
```

---

## 6. API REST - Endpoints

### Prefijo base: `/api/v1`

### Healthcheck

| Método | Ruta | Autenticación | Descripción |
|--------|------|---------------|-------------|
| GET | `/health` | No | Verificar estado del servidor |

### Autenticación (sin auth)

| Método | Ruta | Descripción | Body/Params |
|--------|------|-------------|-------------|
| POST | `/api/v1/signin` | Iniciar sesión | `{ email, password }` |
| GET | `/api/v1/validate` | Validar token | Header: `Authorization: Bearer <token>` |
| POST | `/api/v1/request-password-change` | Solicitar cambio contraseña | `{ email }` |

### Protegidas (Bearer token)

| Método | Ruta | Descripción | Query Params |
|--------|------|-------------|--------------|
| GET | `/api/v1/sale-histories` | Historial de ventas por fecha | `date` (obligatorio), `limit`, `page` |
| GET | `/api/v1/products` | Lista de productos | `categoryId` (opcional) |
| GET | `/api/v1/categories` | Lista de categorías | - |
| GET | `/api/v1/statistics` | Estadísticas de ventas | `date`, `reportTimeRange` (`day`/`month`), `reportType` (`unity`/`money`), `categoryName`, `productName` |
| GET | `/api/v1/reports` | Generar reporte Excel | `date`, `categoryName` (ambos obligatorios) |
| GET | `/api/v1/expenses/statistics` | Total de gastos | `date`, `reportTimeRange` (`day`/`month`) |
| GET | `/api/v1/expenses` | Lista de gastos por fecha | `date` |
| POST | `/api/v1/expenses` | Registrar gasto | `{ user, amount, location, source, description }` |

### CORS

Orígenes permitidos:
- `http://localhost:5173`
- `http://localhost:3000`
- `http://localhost:8080`

Métodos: `GET`, `POST`, `OPTIONS`

Headers personalizados: `id-token`, `Content-Disposition`

---

## 7. Sistema de Autenticación

### Configuración

La autenticación está **delegada al servicio externo Logifly**, con un **modo mock** disponible para desarrollo controlado por la variable `MOCK_AUTH`.

### Modos de Autenticación

#### Mock (`MOCK_AUTH=true`)

- `AuthMockRepository`: genera tokens mock con `uuid`
- No valida contraseña real
- `verify` siempre retorna `true` si hay token
- Útil para desarrollo local

#### Real (`MOCK_AUTH=false`)

- `AuthLogiflyRepository`: usa las funciones de Logifly

### Flujo de Autenticación Real

```
1. logiflyOwnerLogin()
   → POST {LOGIFLY_BASE_URL}/api/v1/owners/signin
   → Autentica el owner/root

2. logiflyLogin(ownerToken, email, password)
   → POST {LOGIFLY_BASE_URL}/api/v1/signin
   → Header: origin: midulcetesoro-api.jemgdev.click
   → Autentica al usuario

3. logiflyVerifyUser(token)
   → POST {LOGIFLY_BASE_URL}/api/v1/verify
   → Header: roles: ['user'], app: 'Mi Dulce Tesoro'
   → Valida token
```

### Middleware de Autenticación

Ubicación: `src/middlewares/auth.middleware.ts`

- Exige header `Authorization: Bearer <token>`
- Modo mock: acepta cualquier token
- Modo real: llama a `logiflyVerifyUser`
- Retorna `401` si el token no es válido

---

## 8. Entidades y Modelos

### Entidades TypeORM

| Entidad | Archivo | Tabla |
|---------|---------|-------|
| `User` | `user.entity.ts` | `user` |
| `Product` | `product.entity.ts` | `product` |
| `Category` | `category.entity.ts` | `category` |
| `Expense` | `expense.entity.ts` | `expense` |
| `Sale` | `sale.entity.ts` | `sale` |
| `SaleHistory` | `sale-history.entity.ts` | `sale_history` |
| `SaleProduct` | `sale-product.entity.ts` | `sale_product` |
| `PaymentMethod` | `payment-method.entity.ts` | `payment_method` |
| `PaymentType` | `payment-type.entity.ts` | `payment_type` |

### Interfaces de Dominio

#### `Product`
```typescript
interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  img: string;
}
```

#### `Category`
```typescript
interface Category {
  id: string;
  name: string;
}
```

#### `Expense`
```typescript
interface Expense {
  id: string;
  user: string;
  registerDatetime: string;
  amount: number;
  location: string;
  source: string;
  description: string;
}
```

#### `SaleHistoryModel`
```typescript
interface SaleHistoryModel {
  id: string;
  ticketCode: string;
  productName: string;
  productPrice: number;
  productCategoryName: string;
  paymentMethodName: string;
  paymentTypeName: string;
  registerDatetime: string;
  productQuantity: number;
  dni?: string;
  ruc?: string;
}
```

---

## 9. Stored Procedures

| Nombre | Descripción |
|--------|-------------|
| `get_sales_by_month_and_category` | Reporte de ventas mensual por categoría |
| `get_sales_summary_by_month` | Resumen de ventas por producto (por mes) |
| `get_sales_summary_by_month_and_category` | Resumen por categoría |
| `get_sales_summary_by_month_and_payment_method` | Resumen por método de pago |
| `get_sales_summary_by_month_and_payment_method_and_category` | Resumen por método de pago y categoría |

---

## 10. Configuración Docker

### Dockerfile (Multi-etapa)

1. **Build**: `node:22-alpine` → `npm ci` → `npm run build`
2. **Runtime**: `node:22-alpine` → `npm ci --omit=dev` → Expone puerto 3000

### docker-compose.yml

| Servicio | Imagen | Puerto | Volúmenes |
|----------|--------|--------|-----------|
| `app` | Build desde `Dockerfile` | `${APP_PORT}:3000` | - |
| `db` | `mysql:8.0` | `${MYSQL_PORT}:3306` | `mysql_data:/var/lib/mysql` |

### Inicialización MySQL

El archivo `docker/mysql/init.sql` se ejecuta automáticamente al crear el contenedor:
- Crea todas las tablas
- Inserta datos seed (payment_method, payment_type)
- Crea stored procedures

---

## 11. Configuración de Desarrollo

### TypeScript (`tsconfig.json`)

```json
{
  "target": "ES2024",
  "module": "CommonJS",
  "strict": true,
  "experimentalDecorators": true,
  "emitDecoratorMetadata": true,
  "outDir": "./dist",
  "esModuleInterop": true,
  "skipLibCheck": true
}
```

### ESLint (`eslint.config.mjs`)

- Flat config
- `typescript-eslint` recommended + `eslint` recommended
- `eslint-plugin-jest` para tests

### Prettier (`.prettierrc`)

```json
{
  "singleQuote": true,
  "semi": false,
  "tabWidth": 2
}
```

### Jest (`jest.config.js`)

- Preset: `ts-jest`
- Entorno: `node`
- Cobertura umbral: **80%** (statements, functions, branches, lines)

---

## 12. Scripts Disponibles

| Script | Comando | Descripción |
|--------|---------|-------------|
| `start` | `node dist/server.js` | Ejecuta versión compilada |
| `dev` | `ts-node src/server.ts` | Servidor en desarrollo |
| `build` | `tsc` | Compila TypeScript a `dist/` |
| `test` | `jest test --no-cache --coverage --runInBand` | Tests con cobertura |
| `format` | `npx prettier . --check --write` | Formatea código |
| `lint` | `eslint .` | Lint |
| `docker:up` | `docker compose up` | Levanta app + BD |
| `docker:down` | `docker compose down` | Detiene contenedores |
| `docker:build` | `docker compose build` | Construye imágenes |

---

## 13. Dependencias

### Producción

| Paquete | Versión | Uso |
|---------|---------|-----|
| `express` | 4.21.2 | Framework web |
| `typeorm` | 0.3.25 | ORM |
| `mysql2` | 3.11.3 | Driver MySQL |
| `axios` | 1.10.0 | HTTP client |
| `cors` | 2.8.5 | Middleware CORS |
| `dotenv` | 16.4.5 | Variables de entorno |
| `exceljs` | 4.4.0 | Generación Excel |
| `loggerfy` | 1.0.1 | Logging |
| `uuid` | 11.1.0 | Generación de IDs |

### Desarrollo

| Paquete | Versión | Uso |
|---------|---------|-----|
| `typescript` | 5.7.2 | Compilador |
| `ts-node` | 10.9.2 | Ejecución TS directa |
| `jest` | 29.7.0 | Testing |
| `ts-jest` | 29.2.5 | Soporte TS en Jest |
| `eslint` | 9.26.0 | Linting |
| `prettier` | 3.5.3 | Formateo |
| `@types/express` | 4.17.21 | Tipos Express |
| `@types/cors` | 2.8.17 | Tipos CORS |
| `@types/uuid` | 10.0.0 | Tipos UUID |
| `@types/jest` | 29.5.14 | Tipos Jest |

---

## 14. Configuración de Zona Horaria

El sistema maneja conversión entre **UTC** y **hora Perú (UTC-5)**:

- **`convertPeruToUtc(date: Date)`**: Convierte hora local Peruana a UTC
- **`getUtcRangeFromLocalDateString(dateStr: string)`**: Obtiene rango UTC completo para una fecha local peruana

Todas las consultas por fecha en la base de datos convierten entre la fecha local peruana y UTC para los rangos de búsqueda.

---

## 15. Notas y Observaciones

1. **`dist/` desactualizado**: La carpeta `dist/` contiene restos de una versión previa con estructura `/handlers`. Ejecutar `npm run build` regenera correctamente.

2. **`JWT_SECRET` sin uso**: Aunque está definido en el entorno, no se emplea en el código actual. La autenticación la maneja Logifly.

3. **Entidad `User` sin tabla SQL**: Existe en TypeORM pero no se crea en `init.sql`. La autenticación real la gestiona Logifly.

4. **Solo POST de gastos**: No hay endpoints de actualización/eliminación de productos o ventas. Solo se pueden crear gastos.

5. **`sale_history` denormalizada**: Tabla poblada por el sistema de ventas externo; la API solo la lee.

6. **CORS restringido**: Solo permite `localhost:5173`, `:3000`, `:8080` (desarrollo).

7. **Zona horaria**: El sistema está configurado para Perú (UTC-5).

8. **Git**: Rama `main`. Historial incluye fix de conectividad Logifly IPv6, adición de endpoint `request-password-change`, y características de "expenses".

---

*Documento generado el 31 de agosto de 2026*
