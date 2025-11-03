import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BookFormPage } from './BookFormPage';

// Mock de componentes y hooks
vi.mock('../components/layout/Navbar', () => ({
  Navbar: () => <div>Navbar</div>,
}));

const mockNavigate = vi.fn();
const mockUseParams = vi.fn();

vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useParams: () => mockUseParams(),
}));

const mockUseBook = vi.fn();
const mockUseCreateBook = vi.fn();
const mockUseUpdateBook = vi.fn();

vi.mock('../hooks/useBooks', () => ({
  useBook: (id: string) => mockUseBook(id),
  useCreateBook: () => mockUseCreateBook(),
  useUpdateBook: () => mockUseUpdateBook(),
}));

describe('BookFormPage', () => {
  const mockMutateAsync = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseParams.mockReturnValue({});
    mockUseBook.mockReturnValue({ data: undefined });
    mockUseCreateBook.mockReturnValue({ mutateAsync: mockMutateAsync });
    mockUseUpdateBook.mockReturnValue({ mutateAsync: mockMutateAsync });
  });

  it('should render create form when no id is provided', () => {
    render(<BookFormPage />);

    expect(screen.getByText('Nuevo Libro')).toBeInTheDocument();
    expect(screen.getByText('Crear')).toBeInTheDocument();
  });

  it('should render edit form when id is provided', () => {
    mockUseParams.mockReturnValue({ id: '123' });
    mockUseBook.mockReturnValue({
      data: {
        id: '123',
        titulo: 'Test Book',
        autor: 'Test Author',
        editorial: 'Test Editorial',
        precio: 1000,
        genero: 'Fiction',
        disponibilidad: true,
      },
    });

    render(<BookFormPage />);

    expect(screen.getByText('Editar Libro')).toBeInTheDocument();
    expect(screen.getByText('Actualizar')).toBeInTheDocument();
  });

  it('should render all form fields', () => {
    render(<BookFormPage />);

    expect(screen.getByText(/título \*/i)).toBeInTheDocument();
    expect(screen.getByText(/autor \*/i)).toBeInTheDocument();
    expect(screen.getByText(/editorial \*/i)).toBeInTheDocument();
    expect(screen.getByText(/precio \*/i)).toBeInTheDocument();
    expect(screen.getByText(/género \*/i)).toBeInTheDocument();
    expect(screen.getByText(/disponible/i)).toBeInTheDocument();
    expect(screen.getByText(/cancelar/i)).toBeInTheDocument();
  });
});
