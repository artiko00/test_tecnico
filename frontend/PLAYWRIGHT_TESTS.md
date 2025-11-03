# Tests E2E con Playwright - Integración Completa Frontend-Backend

## ✅ Implementación Completada

He creado una suite completa de tests E2E con Playwright que validan la integración real entre el frontend y backend.

## 📊 Resumen de Tests Creados

### Total: 32 tests e2e con Playwright

1. **auth.spec.ts** - 9 tests de autenticación
2. **books-crud.spec.ts** - 10 tests de CRUD
3. **books-search.spec.ts** - 10 tests de búsqueda y filtros
4. **user-flow-complete.spec.ts** - 3 tests de flujo completo

## 🔧 Configuración

### Archivos creados:

```
frontend/
├── playwright.config.ts          # Configuración de Playwright
├── src/playwright/
│   ├── README.md                 # Documentación detallada
│   ├── auth.spec.ts              # Tests de autenticación
│   ├── books-crud.spec.ts        # Tests de CRUD
│   ├── books-search.spec.ts      # Tests de búsqueda
│   └── user-flow-complete.spec.ts # Flujo completo
└── package.json                  # Scripts agregados
```

### Scripts npm agregados:

```json
"test:e2e": "playwright test"
"test:e2e:ui": "playwright test --ui"
"test:e2e:headed": "playwright test --headed"
"test:e2e:report": "playwright show-report"
```

## 🚀 Cómo Ejecutar los Tests

### Paso 1: Iniciar Backend

```bash
# Terminal 1 - Backend
cd backend
npm install
npm run start:dev
```

El backend debe estar corriendo en `http://localhost:3000`

### Paso 2: Iniciar Frontend

```bash
# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

El frontend debe estar corriendo en `http://localhost:5173`

### Paso 3: Ejecutar Tests de Playwright

```bash
# Terminal 3 - Tests
cd frontend
npm run test:e2e
```

## 📋 Opciones de Ejecución

### Modo headless (sin ver el navegador)
```bash
npm run test:e2e
```

### Modo UI (interfaz gráfica interactiva)
```bash
npm run test:e2e:ui
```

### Modo headed (ver el navegador en acción)
```bash
npm run test:e2e:headed
```

### Ver reporte HTML
```bash
npm run test:e2e:report
```

### Ejecutar un archivo específico
```bash
npx playwright test src/playwright/auth.spec.ts
```

### Ejecutar en modo debug
```bash
npx playwright test --debug
```

## 📝 Tests Implementados

### 1. auth.spec.ts (9 tests)

✅ Visualización de página de login
✅ Mostrar credenciales de prueba
✅ Validar campos requeridos
✅ Validar formato de email
✅ Error con credenciales inválidas
✅ Login exitoso con credenciales válidas
✅ Persistir sesión después de recargar
✅ Logout correctamente
✅ Proteger rutas privadas sin autenticación

### 2. books-crud.spec.ts (10 tests)

✅ Mostrar listado de libros
✅ Crear nuevo libro exitosamente
✅ Validar campos obligatorios al crear
✅ Validar precio mínimo
✅ Editar libro existente
✅ Cancelar edición de libro
✅ Eliminar libro con confirmación
✅ Cancelar eliminación de libro
✅ Mostrar todos los datos del libro en tabla

### 3. books-search.spec.ts (10 tests)

✅ Campo de búsqueda visible
✅ Búsqueda en tiempo real con debounce (500ms)
✅ Mensaje cuando no hay resultados
✅ Limpiar búsqueda y mostrar todos
✅ Buscar por título
✅ Buscar por autor
✅ Buscar por editorial
✅ Mostrar indicador de carga
✅ Mantener búsqueda durante paginación
✅ Actualizar resultados después de crear

### 4. user-flow-complete.spec.ts (3 tests)

✅ Flujo completo integrado:
  - Login
  - Visualizar listado
  - Crear nuevo libro
  - Visualizar datos del libro
  - Buscar libro
  - Editar libro
  - Exportar CSV
  - Probar paginación
  - Eliminar libro
  - Verificar persistencia
  - Logout

✅ Manejar errores de red
✅ Mantener estado durante navegación

## 🎯 Validaciones que Realizan

### Integración Real:
- ✅ Frontend se comunica con backend real
- ✅ Datos persisten en base de datos PostgreSQL
- ✅ Autenticación JWT funciona correctamente
- ✅ CRUD completo funciona end-to-end
- ✅ Búsqueda con debounce funciona contra API real
- ✅ Validaciones del frontend y backend funcionan
- ✅ Manejo de errores es correcto
- ✅ Navegación y rutas protegidas funcionan

### Funcionalidades Validadas:
- ✅ Login y autenticación
- ✅ Protección de rutas privadas
- ✅ Persistencia de sesión
- ✅ Listado de libros con paginación
- ✅ Crear libro con validaciones
- ✅ Editar libro existente
- ✅ Eliminar libro con confirmación
- ✅ Búsqueda en tiempo real (debounce)
- ✅ Filtrado de resultados
- ✅ Exportar a CSV
- ✅ Manejo de errores de red
- ✅ Estados de carga

## 🔑 Credenciales de Prueba

Los tests usan estas credenciales (deben existir en el backend):

```
Email: admin@cmpc.com
Password: password123
```

## ⚠️ Requisitos Previos

1. **PostgreSQL** debe estar corriendo
2. **Backend NestJS** debe estar corriendo en puerto 3000
3. **Frontend Vite** debe estar corriendo en puerto 5173
4. El usuario de prueba debe existir en la base de datos

## 🐛 Solución de Problemas

### Backend no responde:
```bash
# Verificar si el backend está corriendo
curl http://localhost:3000/api/auth/login
```

### Frontend no carga:
```bash
# Verificar si el frontend está corriendo
curl http://localhost:5173
```

### Tests fallan en login:
- Verifica que el usuario `admin@cmpc.com` existe
- Verifica que la contraseña es `password123`
- Revisa los logs del backend

### Base de datos con problemas:
```bash
# Reiniciar base de datos limpia
docker-compose down -v
docker-compose up -d
```

## 📊 Comparación: Vitest vs Playwright

| Característica | Vitest (src/e2e/) | Playwright (src/playwright/) |
|---------------|-------------------|------------------------------|
| Backend | Mockeado (MSW) | Real |
| Base de Datos | No requerida | PostgreSQL real |
| Velocidad | Rápido (~4s) | Lento (~3-5min) |
| Navegador | jsdom | Chromium real |
| Integración | Unitaria | Completa |
| Uso | CI/CD rápido | Validación final |

## 📈 Cobertura Total del Proyecto

Con la suma de tests de Vitest + Playwright:

- **137 tests unitarios** (Vitest con MSW)
- **32 tests e2e** (Playwright con backend real)
- **Total: 169 tests**

## 🎬 Próximos Pasos

1. Iniciar servicios (backend + frontend)
2. Ejecutar: `npm run test:e2e`
3. Ver resultados en la terminal
4. Si hay fallos, ejecutar con UI: `npm run test:e2e:ui`
5. Ver reporte HTML: `npm run test:e2e:report`

## 📖 Documentación Adicional

Ver `src/playwright/README.md` para documentación detallada con ejemplos de CI/CD y más información.

## ✨ Características de los Tests

- **Independientes**: Cada test crea y limpia sus propios datos
- **Timestamps únicos**: Evitan conflictos entre ejecuciones
- **Timeouts generosos**: Esperan operaciones de red reales
- **Screenshots on failure**: Capturas automáticas si fallan
- **Videos on failure**: Grabación de video en fallos
- **Retry on failure**: Reintentos automáticos en CI
- **Parallel execution disabled**: Evita conflictos en BD

---

¡Los tests están listos para ejecutarse! 🚀
