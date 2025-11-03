import { User } from '../../modules/users/entities/user.entity';

export interface UserFactoryOptions {
  id?: string;
  email?: string;
  name?: string;
  password?: string;
}

export class UserFactory {
  static create(options: UserFactoryOptions = {}): Partial<User> {
    return {
      id: options.id || '123e4567-e89b-12d3-a456-426614174000',
      email: options.email || 'test@example.com',
      name: options.name || 'Test User',
      password: options.password || 'hashedPassword',
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date('2025-01-01'),
    };
  }

  static createMany(count: number, options: UserFactoryOptions = {}): Partial<User>[] {
    return Array.from({ length: count }, (_, i) =>
      this.create({
        ...options,
        id: `user-${i + 1}`,
        email: options.email || `user${i + 1}@example.com`,
        name: options.name || `User ${i + 1}`,
      }),
    );
  }

  static createWithPassword(password: string = 'password123'): Partial<User> {
    return this.create({ password });
  }
}
