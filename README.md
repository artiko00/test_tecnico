# CMPC Libros - Sistema de Gestión de Inventario

Aplicación web fullstack para la gestión de inventario de libros de la tienda CMPC-libros. Sistema completo con autenticación JWT, CRUD de libros, filtros avanzados, exportación CSV y manejo de imágenes.

## Tecnologías

### Backend
- **NestJS 10** con TypeScript
- **PostgreSQL 15** con Sequelize ORM
- **JWT** (passport-jwt) para autenticación
- **Winston** para logging
- **Swagger/OpenAPI** para documentación de API
- **Multer** para upload de imágenes

### Frontend
- **React 18** con TypeScript
- **Vite** como build tool
- **React Router 6** para navegación
- **TailwindCSS** para estilos
- **React Hook Form + Zod** para formularios y validación
- **TanStack Query** para gestión de estado del servidor
- **Axios** para HTTP client

### DevOps
- Docker + Docker Compose
- PostgreSQL en contenedor

## Requisitos Previos

- Node.js 18+ y npm
- Docker y Docker Compose (opcional)
- PostgreSQL 15+ (si no usa Docker)

## Instalación y Configuración

### Opción 1: Con Docker Compose (Recomendado)

1. Clonar el repositorio y configurar variables de entorno:

```bash
cd cmpc
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

2. Levantar todos los servicios:

```bash
docker-compose up
```

La aplicación estará disponible en:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3002/api
- Swagger Docs: http://localhost:3002/api/docs

### Opción 2: Desarrollo Local (Sin Docker)

#### Backend

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus configuraciones

# Ejecutar migraciones
npm run migration:run

# Ejecutar seeders (datos de prueba)
npm run seed:run

# Iniciar en modo desarrollo
npm run start:dev
```

#### Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Iniciar en modo desarrollo
npm run dev
```

## Usuarios de Prueba

Una vez ejecutados los seeders, puedes usar estos usuarios:

- **Email**: admin@cmpc.com
  **Password**: password123

- **Email**: user@cmpc.com
  **Password**: password123

## Estructura del Proyecto

```
cmpc/
├── backend/              # API NestJS
│   ├── src/
│   │   ├── modules/      # Módulos (auth, books, users, audit-log)
│   │   ├── common/       # Recursos compartidos
│   │   ├── config/       # Configuración
│   │   └── database/     # Migraciones y seeders
│   ├── uploads/          # Archivos subidos
│   └── Dockerfile
├── frontend/             # Aplicación React
│   ├── src/
│   │   ├── components/   # Componentes reutilizables
│   │   ├── pages/        # Páginas/vistas
│   │   ├── services/     # Servicios API
│   │   ├── hooks/        # Custom hooks
│   │   ├── contexts/     # Contextos de React
│   │   └── types/        # Tipos TypeScript
│   └── Dockerfile
├── docs/                 # Documentación
└── docker-compose.yml    # Orquestación de contenedores
```

## Funcionalidades Principales

### Autenticación
- Login con JWT
- Protección de rutas
- Sesión persistente en localStorage

### Gestión de Libros
- Listado con paginación del lado del servidor
- Búsqueda en tiempo real con debounce (título, autor, editorial)
- Filtrado por género, editorial, autor y disponibilidad
- Ordenamiento dinámico
- CRUD completo (Crear, Leer, Actualizar, Eliminar)
- Soft delete (eliminación lógica)
- Upload de imágenes
- Exportación a CSV

### Backend API
- Arquitectura modular con principios SOLID
- Validación de DTOs con class-validator
- Manejo centralizado de errores
- Logging de requests y auditoría
- Interceptores para transformación de respuestas
- Documentación Swagger interactiva

## Comandos Útiles

### Backend

```bash
# Desarrollo
npm run start:dev

# Build
npm run build

# Tests
npm run test
npm run test:cov

# Migraciones
npm run migration:run
npm run migration:revert

# Seeders
npm run seed:run
npm run seed:revert

# Linter
npm run lint
```

### Frontend

```bash
# Desarrollo
npm run dev

# Build
npm run build

# Preview
npm run preview

# Linter
npm run lint
```

## API Endpoints

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/profile` - Obtener perfil (requiere autenticación)

### Libros
- `GET /api/books` - Listar libros (con filtros y paginación)
- `GET /api/books/:id` - Obtener libro por ID
- `POST /api/books` - Crear libro
- `PATCH /api/books/:id` - Actualizar libro
- `DELETE /api/books/:id` - Eliminar libro (soft delete)
- `POST /api/books/:id/image` - Subir imagen
- `GET /api/books/export/csv` - Exportar a CSV
- `GET /api/books/filters/genres` - Obtener géneros únicos
- `GET /api/books/filters/editorials` - Obtener editoriales únicas
- `GET /api/books/filters/authors` - Obtener autores únicos

Documentación completa en: http://localhost:3002/api/docs

## Base de Datos

### Modelo de Datos

#### Users
- id (UUID)
- email (único)
- password (hasheado con bcrypt)
- name
- timestamps

#### Books
- id (UUID)
- titulo
- autor
- editorial
- precio
- disponibilidad
- genero
- imagen_url
- timestamps
- deletedAt (soft delete)

#### AuditLogs
- id (UUID)
- user_id (FK a users)
- action
- entity_type
- entity_id
- changes (JSONB)
- ip_address
- user_agent
- timestamp

Ver diagrama completo en: `docs/diagrama-base-datos.md`

## Testing

El proyecto incluye configuración para tests unitarios, de integración y E2E.

### Tests Unitarios e Integración

```bash
# Backend (Jest)
cd backend
npm run test
npm run test:cov

# Frontend (Vitest)
cd frontend
npm run test
```

### Tests E2E (Playwright)

Tests end-to-end que validan la integración completa entre frontend y backend con servicios reales.

```bash
# Asegurarse que backend y frontend estén corriendo
cd backend && npm run start:dev
cd frontend && npm run dev

# Ejecutar tests E2E
cd frontend
npm run test:e2e

# Ver reporte HTML
npx playwright show-report
```

**Cobertura de tests E2E:**
- Autenticación (login, logout, persistencia de sesión, protección de rutas)
- CRUD de libros (crear, editar, eliminar, validaciones)
- Búsqueda y filtros en tiempo real
- Exportación CSV
- Flujo completo de usuario

## Decisiones de Diseño

1. **Monorepo**: Backend y frontend en el mismo repositorio para facilitar desarrollo
2. **Docker Compose**: Setup local simplificado y consistencia entre entornos
3. **JWT**: Autenticación stateless, escalable
4. **Soft Delete**: Permite auditoría y recuperación de datos
5. **Paginación del servidor**: Mejor rendimiento con grandes datasets
6. **Debounce en búsqueda**: Reduce carga del servidor (500ms)
7. **TailwindCSS**: Desarrollo rápido de UI
8. **React Query**: Cache inteligente y sincronización automática

## Características de Seguridad

- Contraseñas hasheadas con bcrypt
- Validación de JWT en cada request
- Validación de DTOs en el backend
- CORS configurado
- Guards para protección de rutas
- Interceptores para logging y auditoría

## Licencia

Este proyecto fue desarrollado como prueba técnica para CMPC.

## Calidad de Código

- **Código limpio**: Sin comentarios innecesarios, código autoexplicativo
- **TypeScript**: Tipado fuerte en todo el proyecto
- **Linting**: ESLint configurado en backend y frontend
- **Tests**: 31 tests E2E pasando (100% éxito)
- **Cobertura**: Tests unitarios con Jest y Vitest

## Soporte

Para problemas o preguntas sobre el proyecto, por favor revisa:
- Documentación de la API: http://localhost:3002/api/docs
