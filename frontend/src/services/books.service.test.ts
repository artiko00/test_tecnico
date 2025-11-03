import { describe, it, expect, vi, beforeEach } from 'vitest';
import { booksService } from './books.service';
import api from './api';
import type { Book, CreateBookDto, UpdateBookDto, BookFilters, PaginatedResponse } from '../types';

// Mock axios
vi.mock('./api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('booksService', () => {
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

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getBooks', () => {
    it('should fetch books with filters', async () => {
      const filters: BookFilters = {
        page: 1,
        limit: 10,
        genero: 'Fiction',
      };

      vi.mocked(api.get).mockResolvedValue({ data: mockPaginatedResponse });

      const result = await booksService.getBooks(filters);

      expect(api.get).toHaveBeenCalledWith('/books', { params: filters });
      expect(result).toEqual(mockPaginatedResponse);
    });

    it('should fetch books without filters', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: mockPaginatedResponse });

      const result = await booksService.getBooks();

      expect(api.get).toHaveBeenCalledWith('/books', { params: {} });
      expect(result).toEqual(mockPaginatedResponse);
    });

    it('should throw error on fetch failure', async () => {
      const error = new Error('Network error');
      vi.mocked(api.get).mockRejectedValue(error);

      await expect(booksService.getBooks()).rejects.toThrow('Network error');
    });
  });

  describe('getBook', () => {
    it('should fetch single book by id', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: mockBook });

      const result = await booksService.getBook('book-1');

      expect(api.get).toHaveBeenCalledWith('/books/book-1');
      expect(result).toEqual(mockBook);
    });

    it('should throw error if book not found', async () => {
      const error = new Error('Book not found');
      vi.mocked(api.get).mockRejectedValue(error);

      await expect(booksService.getBook('non-existent')).rejects.toThrow('Book not found');
    });
  });

  describe('createBook', () => {
    it('should create a new book', async () => {
      const newBook: CreateBookDto = {
        titulo: 'New Book',
        autor: 'New Author',
        editorial: 'New Editorial',
        precio: 2000,
        genero: 'Non-Fiction',
        disponibilidad: true,
      };

      vi.mocked(api.post).mockResolvedValue({ data: mockBook });

      const result = await booksService.createBook(newBook);

      expect(api.post).toHaveBeenCalledWith('/books', newBook);
      expect(result).toEqual(mockBook);
    });

    it('should throw error on creation failure', async () => {
      const newBook: CreateBookDto = {
        titulo: 'Invalid Book',
        autor: 'Author',
        editorial: 'Editorial',
        precio: -100, // Invalid price
        genero: 'Fiction',
      };

      const error = new Error('Validation error');
      vi.mocked(api.post).mockRejectedValue(error);

      await expect(booksService.createBook(newBook)).rejects.toThrow('Validation error');
    });
  });

  describe('updateBook', () => {
    it('should update an existing book', async () => {
      const updateData: UpdateBookDto = {
        precio: 1500,
        disponibilidad: false,
      };

      const updatedBook = { ...mockBook, ...updateData };
      vi.mocked(api.patch).mockResolvedValue({ data: updatedBook });

      const result = await booksService.updateBook('book-1', updateData);

      expect(api.patch).toHaveBeenCalledWith('/books/book-1', updateData);
      expect(result).toEqual(updatedBook);
    });

    it('should throw error if book not found', async () => {
      const updateData: UpdateBookDto = { precio: 1500 };
      const error = new Error('Book not found');
      vi.mocked(api.patch).mockRejectedValue(error);

      await expect(booksService.updateBook('non-existent', updateData)).rejects.toThrow(
        'Book not found'
      );
    });
  });

  describe('deleteBook', () => {
    it('should delete a book', async () => {
      vi.mocked(api.delete).mockResolvedValue({ data: undefined });

      await booksService.deleteBook('book-1');

      expect(api.delete).toHaveBeenCalledWith('/books/book-1');
    });

    it('should throw error if book not found', async () => {
      const error = new Error('Book not found');
      vi.mocked(api.delete).mockRejectedValue(error);

      await expect(booksService.deleteBook('non-existent')).rejects.toThrow('Book not found');
    });
  });

  describe('uploadImage', () => {
    it('should upload image for a book', async () => {
      const mockFile = new File(['image content'], 'test.jpg', { type: 'image/jpeg' });
      const mockResponse = { imagen_url: '/uploads/test.jpg' };

      vi.mocked(api.post).mockResolvedValue({ data: mockResponse });

      const result = await booksService.uploadImage('book-1', mockFile);

      expect(api.post).toHaveBeenCalledWith(
        '/books/book-1/image',
        expect.any(FormData),
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should throw error on upload failure', async () => {
      const mockFile = new File(['image'], 'test.jpg', { type: 'image/jpeg' });
      const error = new Error('Upload failed');
      vi.mocked(api.post).mockRejectedValue(error);

      await expect(booksService.uploadImage('book-1', mockFile)).rejects.toThrow('Upload failed');
    });
  });

  describe('exportToCSV', () => {
    it('should export books to CSV', async () => {
      const mockBlob = new Blob(['csv content'], { type: 'text/csv' });
      vi.mocked(api.get).mockResolvedValue({ data: mockBlob });

      const result = await booksService.exportToCSV();

      expect(api.get).toHaveBeenCalledWith('/books/export/csv', {
        responseType: 'blob',
      });
      expect(result).toEqual(mockBlob);
    });

    it('should throw error on export failure', async () => {
      const error = new Error('Export failed');
      vi.mocked(api.get).mockRejectedValue(error);

      await expect(booksService.exportToCSV()).rejects.toThrow('Export failed');
    });
  });

  describe('getGenres', () => {
    it('should fetch list of genres', async () => {
      const mockGenres = ['Fiction', 'Non-Fiction', 'Adventure'];
      vi.mocked(api.get).mockResolvedValue({ data: mockGenres });

      const result = await booksService.getGenres();

      expect(api.get).toHaveBeenCalledWith('/books/filters/genres');
      expect(result).toEqual(mockGenres);
    });

    it('should return empty array if no genres', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: [] });

      const result = await booksService.getGenres();

      expect(result).toEqual([]);
    });
  });

  describe('getEditorials', () => {
    it('should fetch list of editorials', async () => {
      const mockEditorials = ['Editorial A', 'Editorial B'];
      vi.mocked(api.get).mockResolvedValue({ data: mockEditorials });

      const result = await booksService.getEditorials();

      expect(api.get).toHaveBeenCalledWith('/books/filters/editorials');
      expect(result).toEqual(mockEditorials);
    });
  });

  describe('getAuthors', () => {
    it('should fetch list of authors', async () => {
      const mockAuthors = ['Author A', 'Author B', 'Author C'];
      vi.mocked(api.get).mockResolvedValue({ data: mockAuthors });

      const result = await booksService.getAuthors();

      expect(api.get).toHaveBeenCalledWith('/books/filters/authors');
      expect(result).toEqual(mockAuthors);
    });
  });
});
