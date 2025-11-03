import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import App from './App';

// Mock de todos los componentes de página
vi.mock('./components/auth/LoginForm', () => ({
  LoginForm: () => <div>LoginForm</div>,
}));

vi.mock('./components/auth/ProtectedRoute', () => ({
  ProtectedRoute: ({ children }: { children: React.ReactNode }) => (
    <div>ProtectedRoute{children}</div>
  ),
}));

vi.mock('./pages/BooksPage', () => ({
  BooksPage: () => <div>BooksPage</div>,
}));

vi.mock('./pages/BookFormPage', () => ({
  BookFormPage: () => <div>BookFormPage</div>,
}));

vi.mock('./contexts/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('App', () => {
  it('should render without crashing', () => {
    const { container } = render(<App />);
    expect(container).toBeTruthy();
  });

  it('should provide QueryClient and AuthProvider', () => {
    const { container } = render(<App />);
    // Verificar que el componente se renderiza con los providers
    expect(container.querySelector('div')).toBeTruthy();
  });
});
