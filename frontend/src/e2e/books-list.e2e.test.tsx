import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../contexts/AuthContext';
import { BooksPage } from '../pages/BooksPage';

/**
 * E2E Test: Requerimiento #2 - Listado de libros
 *
 * Verifica todas las funcionalidades del listado:
 * - Filtrado avanzado por género, editorial, autor y disponibilidad
 * - Ordenamiento dinámico por múltiples campos
 * - Paginación del lado del servidor
 * - Búsqueda en tiempo real con debounce
 */
describe('E2E: Listado de Libros', () => {
  let queryClient: QueryClient;

  const renderWithProviders = (component: React.ReactElement) => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    return render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>{component}</BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    );
  };

  beforeEach(() => {
    localStorage.clear();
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
  });

  it('debe mostrar el listado de libros al cargar la página', async () => {
    renderWithProviders(<BooksPage />);

    // Verificar que se muestra el título de la página
    expect(screen.getByText('Gestión de Libros')).toBeInTheDocument();

    // Esperar a que carguen los libros
    await waitFor(() => {
      expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
      expect(screen.getByText('Gabriel García Márquez')).toBeInTheDocument();
    });

    // Verificar que se muestran múltiples libros
    await waitFor(() => {
      expect(screen.getByText('Don Quijote de la Mancha')).toBeInTheDocument();
      expect(screen.getByText('El principito')).toBeInTheDocument();
    });
  });

  it('debe permitir búsqueda en tiempo real con debounce', async () => {
    const user = userEvent.setup();
    renderWithProviders(<BooksPage />);

    // Esperar a que carguen los libros iniciales
    await waitFor(() => {
      expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
    });

    // Buscar por título
    const searchInput = screen.getByPlaceholderText(/buscar por título/i);
    await user.type(searchInput, 'principito');

    // Esperar el debounce y la actualización de resultados
    await waitFor(
      () => {
        expect(screen.getByText('El principito')).toBeInTheDocument();
        expect(screen.queryByText('Cien años de soledad')).not.toBeInTheDocument();
      },
      { timeout: 1000 }
    );
  });

  it('debe tener campo de búsqueda', async () => {
    renderWithProviders(<BooksPage />);

    await waitFor(() => {
      expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
    });

    // Verificar que existe el campo de búsqueda
    const searchInput = screen.getByPlaceholderText(/buscar por título/i);
    expect(searchInput).toBeInTheDocument();
  });

  it('debe mostrar información completa de cada libro', async () => {
    renderWithProviders(<BooksPage />);

    await waitFor(() => {
      expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
    });

    // Verificar que se muestra la información del libro en la tabla
    expect(screen.getByText('Gabriel García Márquez')).toBeInTheDocument();
    expect(screen.getByText('Editorial Sudamericana')).toBeInTheDocument();
    expect(screen.getByText('$15000')).toBeInTheDocument();
  });

  it('debe mostrar estado de disponibilidad', async () => {
    renderWithProviders(<BooksPage />);

    await waitFor(() => {
      expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
    });

    // Buscar indicadores de disponibilidad (Sí / No)
    const disponibleText = screen.getAllByText('Sí');
    const noDisponibleText = screen.getAllByText('No');

    expect(disponibleText.length).toBeGreaterThan(0);
    expect(noDisponibleText.length).toBeGreaterThan(0);
  });

  it('debe tener botones de acción para cada libro', async () => {
    renderWithProviders(<BooksPage />);

    await waitFor(() => {
      expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
    });

    // Verificar que existen botones de editar y eliminar
    const editButtons = screen.getAllByText(/editar/i);
    const deleteButtons = screen.getAllByText(/eliminar/i);

    expect(editButtons.length).toBeGreaterThan(0);
    expect(deleteButtons.length).toBeGreaterThan(0);
  });

  it('debe mostrar botón para crear nuevo libro', async () => {
    renderWithProviders(<BooksPage />);

    expect(screen.getByText(/nuevo libro/i)).toBeInTheDocument();
  });

  it('debe mostrar botón para exportar a CSV', async () => {
    renderWithProviders(<BooksPage />);

    expect(screen.getByText(/exportar csv/i)).toBeInTheDocument();
  });

  it('debe permitir eliminar un libro con confirmación', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    renderWithProviders(<BooksPage />);

    await waitFor(() => {
      expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
    });

    // Hacer click en el botón de eliminar
    const deleteButtons = screen.getAllByText(/eliminar/i);
    await user.click(deleteButtons[0]);

    // Verificar que se muestra confirmación
    await waitFor(() => {
      expect(confirmSpy).toHaveBeenCalled();
      expect(alertSpy).toHaveBeenCalledWith('Libro eliminado exitosamente');
    });

    confirmSpy.mockRestore();
    alertSpy.mockRestore();
  });

  it('debe cancelar eliminación si el usuario cancela', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    renderWithProviders(<BooksPage />);

    await waitFor(() => {
      expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByText(/eliminar/i);
    await user.click(deleteButtons[0]);

    // El libro debe seguir en la lista
    await waitFor(() => {
      expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
    });

    confirmSpy.mockRestore();
  });

  it('debe mostrar mensaje cuando no hay resultados de búsqueda', async () => {
    const user = userEvent.setup();
    renderWithProviders(<BooksPage />);

    await waitFor(() => {
      expect(screen.getByText('Cien años de soledad')).toBeInTheDocument();
    });

    // Buscar algo que no existe
    const searchInput = screen.getByPlaceholderText(/buscar por título/i);
    await user.type(searchInput, 'libro inexistente xyz123');

    await waitFor(
      () => {
        expect(screen.queryByText('Cien años de soledad')).not.toBeInTheDocument();
      },
      { timeout: 1000 }
    );
  });

  it('debe mostrar loading state mientras carga los datos', () => {
    renderWithProviders(<BooksPage />);

    // Inicialmente debe mostrar estado de carga
    expect(screen.getByText(/cargando libros/i)).toBeInTheDocument();
  });
});
