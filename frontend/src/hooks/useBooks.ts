import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { booksService } from '../services/books.service';
import type { BookFilters, CreateBookDto, UpdateBookDto } from '../types';

export const useBooks = (filters: BookFilters = {}) => {
  return useQuery({
    queryKey: ['books', filters],
    queryFn: () => booksService.getBooks(filters),
  });
};

export const useBook = (id: string) => {
  return useQuery({
    queryKey: ['book', id],
    queryFn: () => booksService.getBook(id),
    enabled: !!id,
  });
};

export const useCreateBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateBookDto) => booksService.createBook(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });
};

export const useUpdateBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateBookDto }) =>
      booksService.updateBook(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['book', variables.id] });
    },
  });
};

export const useDeleteBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => booksService.deleteBook(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });
};

export const useUploadImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      booksService.uploadImage(id, file),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['book', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });
};

export const useGenres = () => {
  return useQuery({
    queryKey: ['genres'],
    queryFn: () => booksService.getGenres(),
    staleTime: 1000 * 60 * 5, 
  });
};

export const useEditorials = () => {
  return useQuery({
    queryKey: ['editorials'],
    queryFn: () => booksService.getEditorials(),
    staleTime: 1000 * 60 * 5,
  });
};

export const useAuthors = () => {
  return useQuery({
    queryKey: ['authors'],
    queryFn: () => booksService.getAuthors(),
    staleTime: 1000 * 60 * 5,
  });
};
