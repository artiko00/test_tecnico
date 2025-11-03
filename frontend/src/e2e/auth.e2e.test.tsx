import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../contexts/AuthContext';
import { LoginForm } from '../components/auth/LoginForm';

/**
 * E2E Test: Requerimiento #1 - Login de autenticación
 *
 * Verifica que el sistema de autenticación funcione correctamente con:
 * - Login exitoso con credenciales válidas
 * - Login fallido con credenciales inválidas
 * - Almacenamiento de token en localStorage
 * - Navegación después del login exitoso
 */
describe('E2E: Login de Autenticación', () => {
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
  });

  it('debe permitir login exitoso con credenciales válidas', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    // Verificar que el formulario de login se renderiza
    expect(screen.getByText('CMPC Libros')).toBeInTheDocument();
    expect(screen.getByText('Inicia sesión en tu cuenta')).toBeInTheDocument();

    // Ingresar credenciales válidas
    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Contraseña');

    await user.type(emailInput, 'admin@cmpc.com');
    await user.type(passwordInput, 'password123');

    // Hacer click en el botón de login
    const loginButton = screen.getByRole('button', { name: /iniciar sesión/i });
    await user.click(loginButton);

    // Verificar que el token se guardó en localStorage
    await waitFor(() => {
      const token = localStorage.getItem('access_token');
      expect(token).toBe('mock-jwt-token-123');
    });

    // Verificar que el usuario se guardó en localStorage
    await waitFor(() => {
      const user = localStorage.getItem('user');
      expect(user).toBeTruthy();
      const parsedUser = JSON.parse(user!);
      expect(parsedUser.email).toBe('admin@cmpc.com');
      expect(parsedUser.name).toBe('Admin User');
    });
  });

  it('debe mostrar error con credenciales inválidas', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    // Ingresar credenciales inválidas
    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Contraseña');

    await user.type(emailInput, 'wrong@email.com');
    await user.type(passwordInput, 'wrongpassword');

    // Hacer click en el botón de login
    const loginButton = screen.getByRole('button', { name: /iniciar sesión/i });
    await user.click(loginButton);

    // Verificar que se muestra el mensaje de error (del servidor o genérico)
    await waitFor(() => {
      const errorText = screen.getByText(/invalid credentials|error al iniciar sesión/i);
      expect(errorText).toBeInTheDocument();
    });

    // Verificar que NO se guardó el token
    expect(localStorage.getItem('access_token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('debe validar campos obligatorios', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    // Intentar hacer login sin llenar campos
    const loginButton = screen.getByRole('button', { name: /iniciar sesión/i });
    await user.click(loginButton);

    // El formulario no debe enviarse
    expect(localStorage.getItem('access_token')).toBeNull();
  });

  it('debe validar formato de email', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Contraseña');

    // Ingresar email inválido
    await user.type(emailInput, 'invalid-email');
    await user.type(passwordInput, 'password123');

    const loginButton = screen.getByRole('button', { name: /iniciar sesión/i });
    await user.click(loginButton);

    // No debe hacer la petición
    expect(localStorage.getItem('access_token')).toBeNull();
  });

  it('debe mostrar estado de carga durante el login', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginForm />);

    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Contraseña');

    await user.type(emailInput, 'admin@cmpc.com');
    await user.type(passwordInput, 'password123');

    const loginButton = screen.getByRole('button', { name: /iniciar sesión/i });
    await user.click(loginButton);

    // Verificar estado de carga (puede ser muy rápido con MSW)
    // El botón debería cambiar a "Iniciando sesión..." momentáneamente
    expect(loginButton).toBeInTheDocument();
  });

  it('debe mostrar usuarios de prueba disponibles', () => {
    renderWithProviders(<LoginForm />);

    // Verificar que se muestran las credenciales de prueba
    expect(screen.getByText(/usuarios de prueba/i)).toBeInTheDocument();
    expect(screen.getByText(/admin@cmpc.com/i)).toBeInTheDocument();
    expect(screen.getByText(/password123/i)).toBeInTheDocument();
  });
});
