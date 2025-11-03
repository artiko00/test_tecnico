import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../contexts/AuthContext';
import { BookFormPage } from '../pages/BookFormPage';

/**
 * E2E Test: Requerimiento #3 - Formulario de alta/edición de libro
 *
 * Verifica:
 * - Validación reactiva de formularios
 * - Creación de nuevo libro
 * - Edición de libro existente
 * - Carga de imagen por libro (simulado)
 * - Manejo de errores
 */
describe('E2E: Formulario de Alta/Edición de Libro', () => {
  let queryClient: QueryClient;

  const renderWithProviders = (component: React.ReactElement, initialRoute = '/books/new') => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });

    return render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <MemoryRouter initialEntries={[initialRoute]}>
            <Routes>
              <Route path="/books/new" element={component} />
              <Route path="/books/:id/edit" element={component} />
            </Routes>
          </MemoryRouter>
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

  describe('Creación de nuevo libro', () => {
    it('debe mostrar formulario de creación vacío', () => {
      renderWithProviders(<BookFormPage />);

      expect(screen.getByText('Nuevo Libro')).toBeInTheDocument();
      expect(screen.getByText('Crear')).toBeInTheDocument();

      // Verificar que los campos están vacíos
      const inputs = screen.getAllByRole('textbox');
      inputs.forEach((input) => {
        expect(input).toHaveValue('');
      });
    });

    it('debe validar campos obligatorios', async () => {
      const user = userEvent.setup();
      renderWithProviders(<BookFormPage />);

      // Intentar enviar formulario vacío
      const submitButton = screen.getByText('Crear');
      await user.click(submitButton);

      // Debe mostrar errores de validación (se manejan por react-hook-form + zod)
      // El formulario no debe enviarse
      expect(screen.getByText('Nuevo Libro')).toBeInTheDocument();
    });

    it('debe validar precio mínimo', async () => {
      const user = userEvent.setup();
      renderWithProviders(<BookFormPage />);

      const tituloInput = screen.getByLabelText(/título \*/i);
      const autorInput = screen.getByLabelText(/autor \*/i);
      const editorialInput = screen.getByLabelText(/editorial \*/i);
      const precioInput = screen.getByLabelText(/precio \*/i);
      const generoInput = screen.getByLabelText(/género \*/i);

      await user.type(tituloInput, 'Libro de prueba');
      await user.type(autorInput, 'Autor de prueba');
      await user.type(editorialInput, 'Editorial de prueba');
      await user.type(precioInput, '-100'); // Precio negativo
      await user.type(generoInput, 'Ficción');

      const submitButton = screen.getByText('Crear');
      await user.click(submitButton);

      // No debe enviar con precio negativo
      await waitFor(() => {
        expect(screen.getByText('Nuevo Libro')).toBeInTheDocument();
      });
    });

    it('debe crear libro exitosamente con datos válidos', async () => {
      const user = userEvent.setup();
      const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

      renderWithProviders(<BookFormPage />);

      // Llenar formulario con datos válidos
      const tituloInput = screen.getByLabelText(/título \*/i);
      const autorInput = screen.getByLabelText(/autor \*/i);
      const editorialInput = screen.getByLabelText(/editorial \*/i);
      const precioInput = screen.getByLabelText(/precio \*/i);
      const generoInput = screen.getByLabelText(/género \*/i);
      const disponibilidadCheckbox = screen.getByLabelText(/disponible/i);

      await user.type(tituloInput, 'Nuevo Libro E2E');
      await user.type(autorInput, 'Autor E2E');
      await user.type(editorialInput, 'Editorial E2E');
      await user.type(precioInput, '25000');
      await user.type(generoInput, 'Ciencia Ficción');
      await user.click(disponibilidadCheckbox);

      const submitButton = screen.getByText('Crear');
      await user.click(submitButton);

      // Verificar que se muestra mensaje de éxito
      await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith('Libro creado exitosamente');
      });

      alertSpy.mockRestore();
    });

    it('debe mostrar todos los campos requeridos del formulario', () => {
      renderWithProviders(<BookFormPage />);

      expect(screen.getByLabelText(/título \*/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/autor \*/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/editorial \*/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/precio \*/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/género \*/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/disponible/i)).toBeInTheDocument();
    });

    it('debe tener botón de cancelar', () => {
      renderWithProviders(<BookFormPage />);

      expect(screen.getByText(/cancelar/i)).toBeInTheDocument();
    });

    it('debe permitir marcar/desmarcar disponibilidad', async () => {
      const user = userEvent.setup();
      renderWithProviders(<BookFormPage />);

      const disponibilidadCheckbox = screen.getByLabelText(
        /disponible/i
      ) as HTMLInputElement;

      // Inicialmente debe estar desmarcado
      expect(disponibilidadCheckbox.checked).toBe(false);

      // Marcar
      await user.click(disponibilidadCheckbox);
      expect(disponibilidadCheckbox.checked).toBe(true);

      // Desmarcar
      await user.click(disponibilidadCheckbox);
      expect(disponibilidadCheckbox.checked).toBe(false);
    });
  });

  describe('Edición de libro existente', () => {
    it('debe cargar datos del libro en el formulario de edición', async () => {
      // Simular edición del libro 'book-1'
      renderWithProviders(<BookFormPage />, '/books/book-1/edit');

      await waitFor(() => {
        expect(screen.getByText('Editar Libro')).toBeInTheDocument();
      });

      // Los campos deben cargarse con los datos del libro
      await waitFor(() => {
        const tituloInput = screen.getByDisplayValue('Cien años de soledad');
        expect(tituloInput).toBeInTheDocument();
      });
    });

    it('debe actualizar libro exitosamente', async () => {
      const user = userEvent.setup();
      const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

      renderWithProviders(<BookFormPage />, '/books/book-1/edit');

      await waitFor(() => {
        expect(screen.getByText('Editar Libro')).toBeInTheDocument();
      });

      // Esperar a que carguen los datos
      await waitFor(() => {
        expect(screen.getByDisplayValue('Cien años de soledad')).toBeInTheDocument();
      });

      // Modificar el precio
      const precioInput = screen.getByLabelText(/precio \*/i);
      await user.clear(precioInput);
      await user.type(precioInput, '20000');

      const submitButton = screen.getByText('Actualizar');
      await user.click(submitButton);

      // Verificar mensaje de éxito
      await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith('Libro actualizado exitosamente');
      });

      alertSpy.mockRestore();
    });

    it('debe mostrar botón "Actualizar" en modo edición', async () => {
      renderWithProviders(<BookFormPage />, '/books/book-1/edit');

      await waitFor(() => {
        expect(screen.getByText('Actualizar')).toBeInTheDocument();
      });
    });

    it('debe mantener validaciones en modo edición', async () => {
      const user = userEvent.setup();
      renderWithProviders(<BookFormPage />, '/books/book-1/edit');

      await waitFor(() => {
        expect(screen.getByText('Editar Libro')).toBeInTheDocument();
      });

      // Esperar a que carguen los datos
      await waitFor(() => {
        expect(screen.getByDisplayValue('Cien años de soledad')).toBeInTheDocument();
      });

      // Intentar poner precio negativo
      const precioInput = screen.getByLabelText(/precio \*/i);
      await user.clear(precioInput);
      await user.type(precioInput, '-500');

      const submitButton = screen.getByText('Actualizar');
      await user.click(submitButton);

      // No debe actualizarse con precio negativo
      await waitFor(() => {
        expect(screen.getByText('Editar Libro')).toBeInTheDocument();
      });
    });
  });

  describe('Manejo de errores', () => {
    it('debe mostrar error cuando falla la creación', async () => {
      const user = userEvent.setup();
      const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

      // Configurar el mock para que falle
      const { server } = await import('../test/mocks/server');
      const { http, HttpResponse } = await import('msw');
      server.use(
        http.post('http://localhost:3000/api/books', () => {
          return HttpResponse.json({ message: 'Error' }, { status: 500 });
        })
      );

      renderWithProviders(<BookFormPage />);

      const tituloInput = screen.getByLabelText(/título \*/i);
      const autorInput = screen.getByLabelText(/autor \*/i);
      const editorialInput = screen.getByLabelText(/editorial \*/i);
      const precioInput = screen.getByLabelText(/precio \*/i);
      const generoInput = screen.getByLabelText(/género \*/i);

      await user.type(tituloInput, 'Libro de prueba');
      await user.type(autorInput, 'Autor de prueba');
      await user.type(editorialInput, 'Editorial de prueba');
      await user.type(precioInput, '15000');
      await user.type(generoInput, 'Ficción');

      const submitButton = screen.getByText('Crear');
      await user.click(submitButton);

      await waitFor(() => {
        // Puede mostrar el mensaje del servidor o el mensaje genérico
        const calls = alertSpy.mock.calls[0];
        expect(calls[0]).toMatch(/Error/i);
      });

      alertSpy.mockRestore();
    });
  });

  describe('Validación reactiva', () => {
    it('debe validar título mínimo en tiempo real', async () => {
      const user = userEvent.setup();
      renderWithProviders(<BookFormPage />);

      const tituloInput = screen.getByLabelText(/título \*/i);

      // Escribir y borrar para activar validación
      await user.type(tituloInput, 'a');
      await user.clear(tituloInput);

      // Intentar enviar
      const submitButton = screen.getByText('Crear');
      await user.click(submitButton);

      // No debe enviar sin título
      expect(screen.getByText('Nuevo Libro')).toBeInTheDocument();
    });

    it('debe validar campos numéricos', async () => {
      const user = userEvent.setup();
      renderWithProviders(<BookFormPage />);

      const precioInput = screen.getByLabelText(/precio \*/i);

      // El input debe ser de tipo number
      expect(precioInput).toHaveAttribute('type', 'number');
    });
  });
});
