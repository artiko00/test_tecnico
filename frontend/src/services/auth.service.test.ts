import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { authService } from './auth.service';
import api from './api';
import type { LoginCredentials, RegisterData, AuthResponse, User } from '../types';

// Mock axios
vi.mock('./api', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

describe('authService', () => {
  const mockAuthResponse: AuthResponse = {
    access_token: 'mock-token-123',
    user: {
      id: 'user-1',
      email: 'test@example.com',
      name: 'Test User',
    },
  };

  const mockUser: User = {
    id: 'user-1',
    email: 'test@example.com',
    name: 'Test User',
  };

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      const credentials: LoginCredentials = {
        email: 'test@example.com',
        password: 'password123',
      };

      vi.mocked(api.post).mockResolvedValue({ data: mockAuthResponse });

      const result = await authService.login(credentials);

      expect(api.post).toHaveBeenCalledWith('/auth/login', credentials);
      expect(result).toEqual(mockAuthResponse);
    });

    it('should throw error on login failure', async () => {
      const credentials: LoginCredentials = {
        email: 'test@example.com',
        password: 'wrong-password',
      };

      const error = new Error('Invalid credentials');
      vi.mocked(api.post).mockRejectedValue(error);

      await expect(authService.login(credentials)).rejects.toThrow('Invalid credentials');
    });
  });

  describe('register', () => {
    it('should register user successfully', async () => {
      const registerData: RegisterData = {
        email: 'newuser@example.com',
        password: 'password123',
        name: 'New User',
      };

      vi.mocked(api.post).mockResolvedValue({ data: mockAuthResponse });

      const result = await authService.register(registerData);

      expect(api.post).toHaveBeenCalledWith('/auth/register', registerData);
      expect(result).toEqual(mockAuthResponse);
    });

    it('should throw error if email already exists', async () => {
      const registerData: RegisterData = {
        email: 'existing@example.com',
        password: 'password123',
        name: 'User',
      };

      const error = new Error('Email already registered');
      vi.mocked(api.post).mockRejectedValue(error);

      await expect(authService.register(registerData)).rejects.toThrow('Email already registered');
    });
  });

  describe('getProfile', () => {
    it('should get user profile successfully', async () => {
      vi.mocked(api.get).mockResolvedValue({ data: mockUser });

      const result = await authService.getProfile();

      expect(api.get).toHaveBeenCalledWith('/auth/profile');
      expect(result).toEqual(mockUser);
    });

    it('should throw error if not authenticated', async () => {
      const error = new Error('Unauthorized');
      vi.mocked(api.get).mockRejectedValue(error);

      await expect(authService.getProfile()).rejects.toThrow('Unauthorized');
    });
  });

  describe('setToken', () => {
    it('should save token to localStorage', () => {
      const token = 'test-token-123';

      authService.setToken(token);

      expect(localStorage.getItem('access_token')).toBe(token);
    });
  });

  describe('getToken', () => {
    it('should retrieve token from localStorage', () => {
      const token = 'test-token-123';
      localStorage.setItem('access_token', token);

      const result = authService.getToken();

      expect(result).toBe(token);
    });

    it('should return null if no token exists', () => {
      const result = authService.getToken();

      expect(result).toBeNull();
    });
  });

  describe('removeToken', () => {
    it('should remove token and user from localStorage', () => {
      localStorage.setItem('access_token', 'token');
      localStorage.setItem('user', JSON.stringify(mockUser));

      authService.removeToken();

      expect(localStorage.getItem('access_token')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
    });
  });

  describe('setUser', () => {
    it('should save user to localStorage', () => {
      authService.setUser(mockUser);

      const storedUser = localStorage.getItem('user');
      expect(storedUser).toBeTruthy();
      expect(JSON.parse(storedUser!)).toEqual(mockUser);
    });
  });

  describe('getUser', () => {
    it('should retrieve user from localStorage', () => {
      localStorage.setItem('user', JSON.stringify(mockUser));

      const result = authService.getUser();

      expect(result).toEqual(mockUser);
    });

    it('should return null if no user exists', () => {
      const result = authService.getUser();

      expect(result).toBeNull();
    });

    it('should parse JSON correctly', () => {
      const user = { id: '2', email: 'user2@test.com', name: 'User 2' };
      localStorage.setItem('user', JSON.stringify(user));

      const result = authService.getUser();

      expect(result).toEqual(user);
    });
  });
});
