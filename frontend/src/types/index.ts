export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface Book {
  id: string;
  titulo: string;
  autor: string;
  editorial: string;
  precio: number;
  disponibilidad: boolean;
  genero: string;
  imagen_url?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookDto {
  titulo: string;
  autor: string;
  editorial: string;
  precio: number;
  disponibilidad?: boolean;
  genero: string;
  imagen_url?: string;
}

export interface UpdateBookDto extends Partial<CreateBookDto> {}

export interface BookFilters {
  genero?: string;
  editorial?: string;
  autor?: string;
  disponibilidad?: boolean;
  search?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
  timestamp: string;
  path: string;
}
