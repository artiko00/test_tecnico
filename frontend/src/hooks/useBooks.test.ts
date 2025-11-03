import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React, { ReactNode } from 'react';
import {
  useBooks,
  useBook,
  useCreateBook,
  useUpdateBook,
  useDeleteBook,
  useUploadImage,
  useGenres,
  useEditorials,
  useAuthors,
} from './useBooks';
import { booksService } from '../services/books.service';
import type { Book, CreateBookDto, UpdateBookDto, PaginatedResponse } from '../types';

// Mock del servicio de libros
vi.mock('../services/books.service', () => ({
  booksService: {
    getBooks: vi.fn(),
    getBook: vi.fn(),
    createBook: vi.fn(),
    updateBook: vi.fn(),
    deleteBook: vi.fn(),
    uploadImage: vi.fn(),
    getGenres: vi.fn(),
    getEditorials: vi.fn(),
    getAuthors: vi.fn(),
  },
}));

describe('useBooks hooks', () => {
  let queryClient: QueryClient;

  const mockBook: Book = {
    id: 'book-1',
    titulo: 'Test Book',
    autor: 'Test Author',
    editorial: 'Test Editorial',
    precio: 1000,
    genero: 'Fiction',
    disponibilidad: true,
    imagen_url: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const mockPaginatedResponse: PaginatedResponse<Book> = {
    data: [mockBook],
    meta: {
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    },
  };

  const createWrapper = () => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
        mutations: {
          retry: false,
        },
      },
    });

    return ({ children }: { children: ReactNode }) =>
      React.createElement(QueryClientProvider, { client: queryClient }, children);
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('useBooks', () => {
    it('should fetch books without filters', async () => {
      vi.mocked(booksService.getBooks).mockResolvedValue(mockPaginatedResponse);

      const { result } = renderHook(() => useBooks(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(booksService.getBooks).toHaveBeenCalledWith({});
      expect(result.current.data).toEqual(mockPaginatedResponse);
    });

    it('should fetch books with filters', async () => {
      const filters = { page: 1, limit: 10, genero: 'Fiction' };
      vi.mocked(booksService.getBooks).mockResolvedValue(mockPaginatedResponse);

      const { result } = renderHook(() => useBooks(filters), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(booksService.getBooks).toHaveBeenCalledWith(filters);
      expect(result.current.data).toEqual(mockPaginatedResponse);
    });

    it('should handle error on fetch failure', async () => {
      const error = new Error('Network error');
      vi.mocked(booksService.getBooks).mockRejectedValue(error);

      const { result } = renderHook(() => useBooks(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useBook', () => {
    it('should fetch single book by id', async () => {
      vi.mocked(booksService.getBook).mockResolvedValue(mockBook);

      const { result } = renderHook(() => useBook('book-1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(booksService.getBook).toHaveBeenCalledWith('book-1');
      expect(result.current.data).toEqual(mockBook);
    });

    it('should not fetch when id is empty', () => {
      const { result } = renderHook(() => useBook(''), {
        wrapper: createWrapper(),
      });

      expect(result.current.fetchStatus).toBe('idle');
      expect(booksService.getBook).not.toHaveBeenCalled();
    });

    it('should handle error on fetch failure', async () => {
      const error = new Error('Book not found');
      vi.mocked(booksService.getBook).mockRejectedValue(error);

      const { result } = renderHook(() => useBook('non-existent'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useCreateBook', () => {
    it('should create a new book', async () => {
      const newBook: CreateBookDto = {
        titulo: 'New Book',
        autor: 'New Author',
        editorial: 'New Editorial',
        precio: 2000,
        genero: 'Non-Fiction',
        disponibilidad: true,
      };

      vi.mocked(booksService.createBook).mockResolvedValue(mockBook);

      const { result } = renderHook(() => useCreateBook(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(newBook);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(booksService.createBook).toHaveBeenCalledWith(newBook);
      expect(result.current.data).toEqual(mockBook);
    });

    it('should invalidate books query on success', async () => {
      const newBook: CreateBookDto = {
        titulo: 'New Book',
        autor: 'Author',
        editorial: 'Editorial',
        precio: 1500,
        genero: 'Fiction',
      };

      vi.mocked(booksService.createBook).mockResolvedValue(mockBook);

      const wrapper = createWrapper();
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

      const { result } = renderHook(() => useCreateBook(), { wrapper });

      result.current.mutate(newBook);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['books'] });
    });

    it('should handle error on creation failure', async () => {
      const error = new Error('Validation error');
      vi.mocked(booksService.createBook).mockRejectedValue(error);

      const { result } = renderHook(() => useCreateBook(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({
        titulo: 'Invalid',
        autor: 'Author',
        editorial: 'Editorial',
        precio: -100,
        genero: 'Fiction',
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useUpdateBook', () => {
    it('should update an existing book', async () => {
      const updateData: UpdateBookDto = {
        precio: 1500,
        disponibilidad: false,
      };

      const updatedBook = { ...mockBook, ...updateData };
      vi.mocked(booksService.updateBook).mockResolvedValue(updatedBook);

      const { result } = renderHook(() => useUpdateBook(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ id: 'book-1', data: updateData });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(booksService.updateBook).toHaveBeenCalledWith('book-1', updateData);
      expect(result.current.data).toEqual(updatedBook);
    });

    it('should invalidate books and book queries on success', async () => {
      const updateData: UpdateBookDto = { precio: 1500 };
      vi.mocked(booksService.updateBook).mockResolvedValue({ ...mockBook, ...updateData });

      const wrapper = createWrapper();
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

      const { result } = renderHook(() => useUpdateBook(), { wrapper });

      result.current.mutate({ id: 'book-1', data: updateData });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['books'] });
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['book', 'book-1'] });
    });

    it('should handle error on update failure', async () => {
      const error = new Error('Book not found');
      vi.mocked(booksService.updateBook).mockRejectedValue(error);

      const { result } = renderHook(() => useUpdateBook(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ id: 'non-existent', data: { precio: 1500 } });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useDeleteBook', () => {
    it('should delete a book', async () => {
      vi.mocked(booksService.deleteBook).mockResolvedValue();

      const { result } = renderHook(() => useDeleteBook(), {
        wrapper: createWrapper(),
      });

      result.current.mutate('book-1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(booksService.deleteBook).toHaveBeenCalledWith('book-1');
    });

    it('should invalidate books query on success', async () => {
      vi.mocked(booksService.deleteBook).mockResolvedValue();

      const wrapper = createWrapper();
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

      const { result } = renderHook(() => useDeleteBook(), { wrapper });

      result.current.mutate('book-1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['books'] });
    });

    it('should handle error on deletion failure', async () => {
      const error = new Error('Book not found');
      vi.mocked(booksService.deleteBook).mockRejectedValue(error);

      const { result } = renderHook(() => useDeleteBook(), {
        wrapper: createWrapper(),
      });

      result.current.mutate('non-existent');

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useUploadImage', () => {
    it('should upload image for a book', async () => {
      const mockFile = new File(['image'], 'test.jpg', { type: 'image/jpeg' });
      const mockResponse = { imagen_url: '/uploads/test.jpg' };

      vi.mocked(booksService.uploadImage).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useUploadImage(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ id: 'book-1', file: mockFile });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(booksService.uploadImage).toHaveBeenCalledWith('book-1', mockFile);
      expect(result.current.data).toEqual(mockResponse);
    });

    it('should invalidate book and books queries on success', async () => {
      const mockFile = new File(['image'], 'test.jpg', { type: 'image/jpeg' });
      vi.mocked(booksService.uploadImage).mockResolvedValue({ imagen_url: '/uploads/test.jpg' });

      const wrapper = createWrapper();
      const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

      const { result } = renderHook(() => useUploadImage(), { wrapper });

      result.current.mutate({ id: 'book-1', file: mockFile });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['book', 'book-1'] });
      expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['books'] });
    });

    it('should handle error on upload failure', async () => {
      const mockFile = new File(['image'], 'test.jpg', { type: 'image/jpeg' });
      const error = new Error('Upload failed');
      vi.mocked(booksService.uploadImage).mockRejectedValue(error);

      const { result } = renderHook(() => useUploadImage(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ id: 'book-1', file: mockFile });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useGenres', () => {
    it('should fetch list of genres', async () => {
      const mockGenres = ['Fiction', 'Non-Fiction', 'Adventure'];
      vi.mocked(booksService.getGenres).mockResolvedValue(mockGenres);

      const { result } = renderHook(() => useGenres(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(booksService.getGenres).toHaveBeenCalled();
      expect(result.current.data).toEqual(mockGenres);
    });

    it('should handle error on fetch failure', async () => {
      const error = new Error('Network error');
      vi.mocked(booksService.getGenres).mockRejectedValue(error);

      const { result } = renderHook(() => useGenres(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useEditorials', () => {
    it('should fetch list of editorials', async () => {
      const mockEditorials = ['Editorial A', 'Editorial B'];
      vi.mocked(booksService.getEditorials).mockResolvedValue(mockEditorials);

      const { result } = renderHook(() => useEditorials(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(booksService.getEditorials).toHaveBeenCalled();
      expect(result.current.data).toEqual(mockEditorials);
    });

    it('should handle error on fetch failure', async () => {
      const error = new Error('Network error');
      vi.mocked(booksService.getEditorials).mockRejectedValue(error);

      const { result } = renderHook(() => useEditorials(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useAuthors', () => {
    it('should fetch list of authors', async () => {
      const mockAuthors = ['Author A', 'Author B', 'Author C'];
      vi.mocked(booksService.getAuthors).mockResolvedValue(mockAuthors);

      const { result } = renderHook(() => useAuthors(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(booksService.getAuthors).toHaveBeenCalled();
      expect(result.current.data).toEqual(mockAuthors);
    });

    it('should handle error on fetch failure', async () => {
      const error = new Error('Network error');
      vi.mocked(booksService.getAuthors).mockRejectedValue(error);

      const { result } = renderHook(() => useAuthors(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });
});
