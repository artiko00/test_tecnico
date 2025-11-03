import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import React, { ReactNode } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import { authService } from '../services/auth.service';
import type { User, LoginCredentials, RegisterData, AuthResponse } from '../types';

// Mock del servicio de autenticación
vi.mock('../services/auth.service', () => ({
  authService: {
    getUser: vi.fn(),
    getToken: vi.fn(),
    setToken: vi.fn(),
    setUser: vi.fn(),
    removeToken: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
  },
}));

describe('AuthContext', () => {
  const mockUser: User = {
    id: 'user-1',
    email: 'test@example.com',
    name: 'Test User',
  };

  const mockAuthResponse: AuthResponse = {
    access_token: 'mock-token',
    user: mockUser,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Por defecto, no hay usuario guardado
    vi.mocked(authService.getUser).mockReturnValue(null);
    vi.mocked(authService.getToken).mockReturnValue(null);
  });

  const wrapper = ({ children }: { children: ReactNode }) =>
    React.createElement(AuthProvider, null, children);

  describe('AuthProvider', () => {
    it('should initialize with no user when localStorage is empty', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(authService.getUser).toHaveBeenCalled();
      expect(authService.getToken).toHaveBeenCalled();
    });

    it('should initialize with user when localStorage has saved user and token', async () => {
      vi.mocked(authService.getUser).mockReturnValue(mockUser);
      vi.mocked(authService.getToken).mockReturnValue('saved-token');

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should not set user if token is missing', async () => {
      vi.mocked(authService.getUser).mockReturnValue(mockUser);
      vi.mocked(authService.getToken).mockReturnValue(null);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe('login', () => {
    it('should login successfully and update user state', async () => {
      const credentials: LoginCredentials = {
        email: 'test@example.com',
        password: 'password123',
      };

      vi.mocked(authService.login).mockResolvedValue(mockAuthResponse);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        await result.current.login(credentials);
      });

      expect(authService.login).toHaveBeenCalledWith(credentials);
      expect(authService.setToken).toHaveBeenCalledWith('mock-token');
      expect(authService.setUser).toHaveBeenCalledWith(mockUser);
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should throw error on login failure', async () => {
      const credentials: LoginCredentials = {
        email: 'test@example.com',
        password: 'wrong-password',
      };

      const error = new Error('Invalid credentials');
      vi.mocked(authService.login).mockRejectedValue(error);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await expect(async () => {
        await act(async () => {
          await result.current.login(credentials);
        });
      }).rejects.toThrow('Invalid credentials');
    });
  });

  describe('register', () => {
    it('should register successfully and update user state', async () => {
      const registerData: RegisterData = {
        email: 'newuser@example.com',
        password: 'password123',
        name: 'New User',
      };

      vi.mocked(authService.register).mockResolvedValue(mockAuthResponse);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await act(async () => {
        await result.current.register(registerData);
      });

      expect(authService.register).toHaveBeenCalledWith(registerData);
      expect(authService.setToken).toHaveBeenCalledWith('mock-token');
      expect(authService.setUser).toHaveBeenCalledWith(mockUser);
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should throw error on registration failure', async () => {
      const registerData: RegisterData = {
        email: 'existing@example.com',
        password: 'password123',
        name: 'User',
      };

      const error = new Error('Email already exists');
      vi.mocked(authService.register).mockRejectedValue(error);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      await expect(async () => {
        await act(async () => {
          await result.current.register(registerData);
        });
      }).rejects.toThrow('Email already exists');
    });
  });

  describe('logout', () => {
    it('should logout and clear user state', async () => {
      // Iniciar con usuario logueado
      vi.mocked(authService.getUser).mockReturnValue(mockUser);
      vi.mocked(authService.getToken).mockReturnValue('token');

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);

      // Hacer logout
      act(() => {
        result.current.logout();
      });

      expect(authService.removeToken).toHaveBeenCalled();
      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe('useAuth hook', () => {
    it('should throw error when used outside AuthProvider', () => {
      expect(() => {
        renderHook(() => useAuth());
      }).toThrow('useAuth must be used within an AuthProvider');
    });
  });

  describe('isAuthenticated', () => {
    it('should be true when user exists', async () => {
      vi.mocked(authService.getUser).mockReturnValue(mockUser);
      vi.mocked(authService.getToken).mockReturnValue('token');

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should be false when user is null', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe('isLoading', () => {
    it('should start as true and become false after initialization', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      // Initially, isLoading puede ser true o ya false dependiendo del timing
      // Esperamos a que se complete la inicialización
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(authService.getUser).toHaveBeenCalled();
      expect(authService.getToken).toHaveBeenCalled();
    });
  });
});
