import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../contexts/AuthContext';
import { LoginForm } from '../components/auth/LoginForm';
import { BooksPage } from '../pages/BooksPage';
import { BookFormPage } from '../pages/BookFormPage';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';

/**
 * E2E Test: Flujo completo de usuario
 *
 * Verifica el flujo end-to-end completo:
 * 1. Login de autenticación
 * 2. Visualización del listado de libros
 * 3. Creación de nuevo libro
 * 4. Visualización de datos de un libro (Requerimiento #4)
 * 5. Edición de libro existente
 * 6. Eliminación de libro
 * 7. Búsqueda y filtrado
 * 8. Logout
 */
describe('E2E: Flujo Completo de Usuario', () => {
  let queryClient: QueryClient;

  const App = () => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    return (
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter initialEntries={['/login']}>
            <Routes>
              <Route path="/login" element={<LoginForm />} />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <BooksPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/books/new"
                element={
                  <ProtectedRoute>
                    <BookFormPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/books/:id/edit"
                element={
                  <ProtectedRoute>
                    <BookFormPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </QueryClientProvider>
    );
  };

  beforeEach(() => {
    localStorage.clear();
  });

  it('debe completar el flujo completo: login → listar → crear → visualizar → editar → eliminar', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm');
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(<App />);

    // ========== PASO 1: LOGIN ==========
    console.log('PASO 1: Login de usuario');

    await waitFor(() => {
      expect(screen.getByText('CMPC Libros')).toBeInTheDocument();
      expect(screen.getByText('Inicia sesión en tu cuenta')).toBeInTheDocument();
    });

    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Contraseña');

    await user.type(emailInput, 'admin@cmpc.com');
    await user.type(passwordInput, 'password123');

    const loginButton = screen.getByRole('button', { name: /iniciar sesión/i });
    await user.click(loginButton);

    // Verificar autenticación exitosa
    await waitFor(() => {
      expect(localStorage.getItem('access_token')).toBe('mock-jwt-token-123');
    });

    // ========== PASO 2: VISUALIZAR LISTADO DE LIBROS ==========
    console.log('PASO 2: Visualizar listado de libros');

    await waitFor(() => {
      expect(screen.getByText('Gestión de Libros')).toBeInTheDocument();
    });

    // Verificar que se cargan los libros
    await waitFor(() => {
      expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
      expect(screen.getByText('Gabriel García Márquez')).toBeInTheDocument();
      expect(screen.getByText('Don Quijote de la Mancha')).toBeInTheDocument();
    });

    // ========== PASO 3: CREAR NUEVO LIBRO ==========
    console.log('PASO 3: Crear nuevo libro');

    const nuevoLibroButton = screen.getByText(/nuevo libro/i);
    await user.click(nuevoLibroButton);

    await waitFor(() => {
      expect(screen.getByText('Nuevo Libro')).toBeInTheDocument();
    });

    const tituloInput = screen.getByLabelText(/título \*/i);
    const autorInput = screen.getByLabelText(/autor \*/i);
    const editorialInput = screen.getByLabelText(/editorial \*/i);
    const precioInput = screen.getByLabelText(/precio \*/i);
    const generoInput = screen.getByLabelText(/género \*/i);
    const disponibilidadCheckbox = screen.getByLabelText(/disponible/i);

    await user.type(tituloInput, 'Libro E2E Test');
    await user.type(autorInput, 'Autor E2E Test');
    await user.type(editorialInput, 'Editorial E2E');
    await user.type(precioInput, '30000');
    await user.type(generoInput, 'Test');
    await user.click(disponibilidadCheckbox);

    const crearButton = screen.getByText('Crear');
    await user.click(crearButton);

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Libro creado exitosamente');
    });

    // Debe regresar al listado
    await waitFor(() => {
      expect(screen.getByText('Gestión de Libros')).toBeInTheDocument();
    });

    // ========== PASO 4: VISUALIZAR DATOS DE UN LIBRO (Requerimiento #4) ==========
    console.log('PASO 4: Visualizar datos completos de un libro');

    // Verificar que el nuevo libro aparece en el listado con sus datos
    await waitFor(() => {
      expect(screen.getByText('Libro E2E Test')).toBeInTheDocument();
    });

    // Verificar que se muestran los datos del libro en la tabla
    expect(screen.getByText('Autor E2E Test')).toBeInTheDocument();
    expect(screen.getByText('Editorial E2E')).toBeInTheDocument();
    expect(screen.getByText('$30000')).toBeInTheDocument();

    // Verificar que existe el elemento del libro en la tabla
    const libroElement = screen.getByText('Libro E2E Test').closest('tr');
    expect(libroElement).toBeInTheDocument();

    // ========== PASO 5: EDITAR LIBRO ==========
    console.log('PASO 5: Editar libro existente');

    // Buscar el libro de prueba y hacer click en editar
    const editButtons = screen.getAllByText(/editar/i);
    // Editar el primer libro de la lista
    await user.click(editButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('Editar Libro')).toBeInTheDocument();
    });

    // Esperar a que carguen los datos del libro
    await waitFor(() => {
      const precioEditInput = screen.getByLabelText(/precio \*/i);
      expect((precioEditInput as HTMLInputElement).value).not.toBe('');
    });

    // Modificar el precio
    const precioEditInput = screen.getByLabelText(/precio \*/i);
    await user.clear(precioEditInput);
    await user.type(precioEditInput, '35000');

    const actualizarButton = screen.getByText('Actualizar');
    await user.click(actualizarButton);

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Libro actualizado exitosamente');
    });

    // Debe regresar al listado
    await waitFor(() => {
      expect(screen.getByText('Gestión de Libros')).toBeInTheDocument();
    });

    // ========== PASO 6: BUSCAR Y FILTRAR ==========
    console.log('PASO 6: Buscar y filtrar libros');

    // Buscar por término
    const searchInput = screen.getByPlaceholderText(/buscar por título/i);
    await user.type(searchInput, 'Don Quijote');

    // Esperar a que se actualicen los resultados (con debounce)
    await waitFor(
      () => {
        expect(screen.getByText('Don Quijote de la Mancha')).toBeInTheDocument();
      },
      { timeout: 1000 }
    );

    // Limpiar búsqueda
    await user.clear(searchInput);

    await waitFor(
      () => {
        expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
      },
      { timeout: 1000 }
    );

    // ========== PASO 7: ELIMINAR LIBRO ==========
    console.log('PASO 7: Eliminar libro');

    // Confirmar que hay libros antes de eliminar
    const booksBeforeDelete = screen.getAllByText(/editar/i);
    const initialBookCount = booksBeforeDelete.length;

    confirmSpy.mockReturnValue(true);

    const deleteButtons = screen.getAllByText(/eliminar/i);
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(confirmSpy).toHaveBeenCalledWith(
        '¿Estás seguro de eliminar este libro?'
      );
      expect(alertSpy).toHaveBeenCalledWith('Libro eliminado exitosamente');
    });

    // Verificar que el libro fue eliminado
    await waitFor(() => {
      const booksAfterDelete = screen.queryAllByText(/editar/i);
      expect(booksAfterDelete.length).toBeLessThan(initialBookCount);
    });

    // ========== PASO 8: EXPORTAR A CSV ==========
    console.log('PASO 8: Exportar a CSV');

    const exportButton = screen.getByText(/exportar csv/i);
    expect(exportButton).toBeInTheDocument();

    // Click en exportar (se mockea la descarga)
    await user.click(exportButton);

    // Verificar que no hay errores
    await waitFor(() => {
      expect(screen.getByText('Gestión de Libros')).toBeInTheDocument();
    });

    // ========== PASO 9: LOGOUT ==========
    console.log('PASO 9: Logout');

    const logoutButton = screen.getByText(/cerrar sesión/i);
    await user.click(logoutButton);

    // Verificar que se limpia el localStorage
    await waitFor(() => {
      expect(localStorage.getItem('access_token')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
    });

    // Debe redirigir a login
    await waitFor(() => {
      expect(screen.getByText('Inicia sesión en tu cuenta')).toBeInTheDocument();
    });

    console.log('✅ Flujo completo E2E completado exitosamente');

    confirmSpy.mockRestore();
    alertSpy.mockRestore();
  });

  it('debe proteger rutas privadas sin autenticación', async () => {
    render(<App />);

    // Usuario no autenticado debe ver login
    await waitFor(() => {
      expect(screen.getByText('Inicia sesión en tu cuenta')).toBeInTheDocument();
    });

    // Verificar que no puede acceder al contenido sin login
    expect(screen.queryByText('Gestión de Libros')).not.toBeInTheDocument();
  });

  it('debe mantener sesión después de refrescar', async () => {
    // Simular usuario ya autenticado
    localStorage.setItem('access_token', 'mock-jwt-token-123');
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 'user-1',
        email: 'admin@cmpc.com',
        name: 'Admin User',
      })
    );

    // Crear App que inicia en la raíz
    const AppWithAuth = () => {
      queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      });

      return (
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <MemoryRouter initialEntries={['/']}>
              <Routes>
                <Route path="/login" element={<LoginForm />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <BooksPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </QueryClientProvider>
      );
    };

    render(<AppWithAuth />);

    // Debe cargar directamente el listado
    await waitFor(() => {
      expect(screen.getByText('Gestión de Libros')).toBeInTheDocument();
    });

    // Verificar que se muestran los libros
    await waitFor(() => {
      expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
    });
  });

  it('debe manejar errores de red correctamente', async () => {
    // Simular usuario autenticado
    localStorage.setItem('access_token', 'mock-jwt-token-123');
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 'user-1',
        email: 'admin@cmpc.com',
        name: 'Admin User',
      })
    );

    // Configurar el mock para que falle la carga de libros
    const { server } = await import('../test/mocks/server');
    const { http, HttpResponse } = await import('msw');
    server.use(
      http.get('http://localhost:3000/api/books', () => {
        return HttpResponse.json({ message: 'Network error' }, { status: 500 });
      })
    );

    // Crear App que inicia en la raíz
    const AppWithAuth = () => {
      queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      });

      return (
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <MemoryRouter initialEntries={['/']}>
              <Routes>
                <Route path="/login" element={<LoginForm />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <BooksPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </QueryClientProvider>
      );
    };

    render(<AppWithAuth />);

    // Debe mostrar mensaje de error
    await waitFor(() => {
      expect(screen.getByText(/error al cargar/i)).toBeInTheDocument();
    });
  });
});
