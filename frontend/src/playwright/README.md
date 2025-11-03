# Tests E2E con Playwright

Tests de integración end-to-end que validan el frontend y backend trabajando juntos.

## Diferencia con tests de Vitest

- **Tests de Vitest (src/e2e/)**: Usan MSW para mockear las APIs. No requieren backend corriendo.
- **Tests de Playwright (src/playwright/)**: Interactúan con el backend real. Requieren ambos servicios corriendo.

## Requisitos Previos

1. **Base de datos**: PostgreSQL corriendo con la BD configurada
2. **Backend**: Servidor NestJS corriendo en `http://localhost:3000`
3. **Frontend**: Servidor Vite corriendo en `http://localhost:5173`

## Preparación del Entorno

### 1. Iniciar Base de Datos (con Docker)

```bash
# Desde la raíz del proyecto
docker-compose up -d postgres
```

### 2. Iniciar Backend

```bash
cd backend
npm install
npm run start:dev
```

El backend debería estar disponible en: `http://localhost:3000`

### 3. Iniciar Frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend debería estar disponible en: `http://localhost:5173`

## Ejecutar Tests

### Ejecutar todos los tests (headless)

```bash
npm run test:e2e
```

### Ejecutar con interfaz gráfica

```bash
npm run test:e2e:ui
```

### Ejecutar viendo el navegador (headed)

```bash
npm run test:e2e:headed
```

### Ver reporte de resultados

```bash
npm run test:e2e:report
```

## Estructura de Tests

```
src/playwright/
├── auth.spec.ts              # Tests de autenticación
├── books-crud.spec.ts        # Tests de CRUD de libros
├── books-search.spec.ts      # Tests de búsqueda y filtros
└── user-flow-complete.spec.ts # Flujo completo de usuario
```

## Tests Incluidos

### 1. auth.spec.ts (9 tests)
- Visualización de página de login
- Validación de campos requeridos
- Validación de formato de email
- Login con credenciales inválidas
- Login exitoso
- Persistencia de sesión
- Logout
- Protección de rutas privadas

### 2. books-crud.spec.ts (10 tests)
- Visualización del listado de libros
- Creación de nuevo libro
- Validación de campos obligatorios
- Validación de precio mínimo
- Edición de libro existente
- Cancelar edición
- Eliminación con confirmación
- Cancelar eliminación
- Visualización de datos completos

### 3. books-search.spec.ts (10 tests)
- Campo de búsqueda visible
- Búsqueda en tiempo real con debounce
- Sin resultados de búsqueda
- Limpiar búsqueda
- Búsqueda por título
- Búsqueda por autor
- Búsqueda por editorial
- Indicador de carga
- Mantener búsqueda durante paginación
- Actualización inmediata después de crear

### 4. user-flow-complete.spec.ts (3 tests)
- Flujo completo: login → crear → buscar → editar → eliminar → logout
- Manejo de errores de red
- Mantener estado durante navegación

## Datos de Prueba

Los tests usan las siguientes credenciales (deben existir en el backend):

```
Email: admin@cmpc.com
Password: password123
```

## Solución de Problemas

### Error: "Target page, context or browser has been closed"

- Verifica que el frontend esté corriendo en `http://localhost:5173`
- Verifica que el backend esté corriendo en `http://localhost:3000`

### Error: "Timeout 10000ms exceeded"

- El backend puede estar lento o no responder
- Verifica los logs del backend
- Verifica la conexión a la base de datos

### Tests fallan con "Login failed"

- Verifica que el usuario `admin@cmpc.com` existe en la BD
- Verifica que la contraseña sea correcta
- Revisa los logs del backend para errores de autenticación

### Base de datos con datos antiguos

Si necesitas una BD limpia:

```bash
# Detener y eliminar contenedores
docker-compose down -v

# Volver a iniciar
docker-compose up -d

# El backend creará las tablas automáticamente
# Puedes necesitar crear el usuario de prueba manualmente
```

## Buenas Prácticas

1. **Ejecutar tests en orden**: Los tests están diseñados para ejecutarse secuencialmente (workers: 1)
2. **Datos únicos**: Los tests crean datos con timestamps para evitar conflictos
3. **Limpieza**: Los tests eliminan los datos que crean cuando es posible
4. **Timeouts**: Se usan timeouts generosos para operaciones de red

## CI/CD

Para ejecutar en CI/CD, asegúrate de:

1. Iniciar PostgreSQL antes de los tests
2. Iniciar el backend y esperar a que esté listo
3. Iniciar el frontend y esperar a que esté listo
4. Ejecutar los tests con `npm run test:e2e`
5. Los navegadores de Playwright ya están instalados en el CI

Ejemplo de configuración (GitHub Actions):

```yaml
- name: Start services
  run: |
    docker-compose up -d postgres
    cd backend && npm run start:dev &
    cd frontend && npm run dev &
    sleep 10 # Esperar que los servicios estén listos

- name: Run E2E tests
  run: |
    cd frontend
    npm run test:e2e
```

## Performance

Los tests de Playwright son más lentos que los de Vitest porque:

- Inician un navegador real (Chromium)
- Hacen requests reales al backend
- Esperan renderizado completo del DOM
- Incluyen delays para debounce y animaciones

Tiempo estimado: **3-5 minutos** para todos los tests.
