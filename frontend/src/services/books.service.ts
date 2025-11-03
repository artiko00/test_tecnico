import api from './api';
import type {
  Book,
  CreateBookDto,
  UpdateBookDto,
  BookFilters,
  PaginatedResponse,
} from '../types';

export const booksService = {
  async getBooks(filters: BookFilters = {}): Promise<PaginatedResponse<Book>> {
    const response = await api.get<PaginatedResponse<Book>>('/books', {
      params: filters,
    });
    return response.data;
  },

  async getBook(id: string): Promise<Book> {
    const response = await api.get<Book>(`/books/${id}`);
    return response.data;
  },

  async createBook(data: CreateBookDto): Promise<Book> {
    const response = await api.post<Book>('/books', data);
    return response.data;
  },

  async updateBook(id: string, data: UpdateBookDto): Promise<Book> {
    const response = await api.patch<Book>(`/books/${id}`, data);
    return response.data;
  },

  async deleteBook(id: string): Promise<void> {
    await api.delete(`/books/${id}`);
  },

  async uploadImage(id: string, file: File): Promise<{ imagen_url: string }> {
    const formData = new FormData();
    formData.append('image', file);
    const response = await api.post<{ imagen_url: string }>(
      `/books/${id}/image`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return response.data;
  },

  async exportToCSV(): Promise<Blob> {
    const response = await api.get('/books/export/csv', {
      responseType: 'blob',
    });
    return response.data;
  },

  async getGenres(): Promise<string[]> {
    const response = await api.get<string[]>('/books/filters/genres');
    return response.data;
  },

  async getEditorials(): Promise<string[]> {
    const response = await api.get<string[]>('/books/filters/editorials');
    return response.data;
  },

  async getAuthors(): Promise<string[]> {
    const response = await api.get<string[]>('/books/filters/authors');
    return response.data;
  },
};
