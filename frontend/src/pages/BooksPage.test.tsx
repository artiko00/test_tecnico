import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BooksPage } from './BooksPage';

// Mock de todos los hooks y componentes
vi.mock('../components/layout/Navbar', () => ({
  Navbar: () => <div>Navbar</div>,
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}));

const mockUseBooks = vi.fn();
const mockUseDeleteBook = vi.fn();
const mockUseDebounce = vi.fn();

vi.mock('../hooks/useBooks', () => ({
  useBooks: () => mockUseBooks(),
  useDeleteBook: () => mockUseDeleteBook(),
}));

vi.mock('../hooks/useDebounce', () => ({
  useDebounce: (value: string) => mockUseDebounce(value),
}));

describe('BooksPage', () => {
  const mockMutateAsync = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock de useDebounce devuelve el valor directamente
    mockUseDebounce.mockImplementation((value: string) => value);

    // Mock de useDeleteBook
    mockUseDeleteBook.mockReturnValue({
      mutateAsync: mockMutateAsync,
    });
  });

  it('should render loading state', () => {
    mockUseBooks.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    });

    render(<BooksPage />);

    expect(screen.getByText('Cargando libros...')).toBeInTheDocument();
  });

  it('should render error state', () => {
    mockUseBooks.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Test error'),
    });

    render(<BooksPage />);

    expect(screen.getByText(/error al cargar/i)).toBeInTheDocument();
  });

  it('should render books list', () => {
    const mockBooks = {
      data: [
        {
          id: '1',
          titulo: 'Test Book',
          autor: 'Test Author',
          editorial: 'Test Editorial',
          precio: 1000,
          genero: 'Fiction',
          disponibilidad: true,
        },
      ],
      meta: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      },
    };

    mockUseBooks.mockReturnValue({
      data: mockBooks,
      isLoading: false,
      error: null,
    });

    render(<BooksPage />);

    expect(screen.getByText('Test Book')).toBeInTheDocument();
    expect(screen.getByText('Test Author')).toBeInTheDocument();
  });

  it('should handle delete confirmation', async () => {
    const user = userEvent.setup();
    const mockBooks = {
      data: [
        {
          id: '1',
          titulo: 'Test Book',
          autor: 'Test Author',
          editorial: 'Test Editorial',
          precio: 1000,
          genero: 'Fiction',
          disponibilidad: true,
        },
      ],
      meta: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      },
    };

    mockUseBooks.mockReturnValue({
      data: mockBooks,
      isLoading: false,
      error: null,
    });

    // Mock window.confirm y window.alert
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    mockMutateAsync.mockResolvedValue(undefined);

    render(<BooksPage />);

    const deleteButton = screen.getAllByText('Eliminar')[0];
    await user.click(deleteButton);

    await waitFor(() => {
      expect(confirmSpy).toHaveBeenCalled();
      expect(mockMutateAsync).toHaveBeenCalledWith('1');
      expect(alertSpy).toHaveBeenCalledWith('Libro eliminado exitosamente');
    });

    confirmSpy.mockRestore();
    alertSpy.mockRestore();
  });

  it('should handle delete cancellation', async () => {
    const user = userEvent.setup();
    const mockBooks = {
      data: [
        {
          id: '1',
          titulo: 'Test Book',
          autor: 'Test Author',
          editorial: 'Test Editorial',
          precio: 1000,
          genero: 'Fiction',
          disponibilidad: true,
        },
      ],
      meta: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      },
    };

    mockUseBooks.mockReturnValue({
      data: mockBooks,
      isLoading: false,
      error: null,
    });

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    render(<BooksPage />);

    const deleteButton = screen.getAllByText('Eliminar')[0];
    await user.click(deleteButton);

    expect(confirmSpy).toHaveBeenCalled();
    expect(mockMutateAsync).not.toHaveBeenCalled();

    confirmSpy.mockRestore();
  });

  it('should handle delete error', async () => {
    const user = userEvent.setup();
    const mockBooks = {
      data: [
        {
          id: '1',
          titulo: 'Test Book',
          autor: 'Test Author',
          editorial: 'Test Editorial',
          precio: 1000,
          genero: 'Fiction',
          disponibilidad: true,
        },
      ],
      meta: {
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      },
    };

    mockUseBooks.mockReturnValue({
      data: mockBooks,
      isLoading: false,
      error: null,
    });

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    mockMutateAsync.mockRejectedValue(new Error('Delete failed'));

    render(<BooksPage />);

    const deleteButton = screen.getAllByText('Eliminar')[0];
    await user.click(deleteButton);

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Error al eliminar el libro');
    });

    confirmSpy.mockRestore();
    alertSpy.mockRestore();
  });
});
