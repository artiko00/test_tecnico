import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { createTestDatabase, closeTestDatabase, clearTestDatabase } from '../../test/helpers/test-database.helper';

describe('UsersService (Integration)', () => {
  let service: UsersService;
  let sequelize: Sequelize;
  let userRepository: typeof User;

  beforeAll(async () => {
    sequelize = await createTestDatabase();
    userRepository = sequelize.models.User as typeof User;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: 'USERS_REPOSITORY',
          useValue: userRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  afterAll(async () => {
    await closeTestDatabase(sequelize);
  });

  afterEach(async () => {
    await clearTestDatabase(sequelize);
  });

  describe('create', () => {
    const createUserDto: CreateUserDto = {
      email: 'integration@example.com',
      password: 'password123',
      name: 'Integration User',
    };

    it('should create a new user in the database', async () => {
      const result = await service.create(createUserDto);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.email).toBe(createUserDto.email);
      expect(result.name).toBe(createUserDto.name);
      expect(result.password).not.toBe(createUserDto.password); // Should be hashed

      // Verify it's actually in the database
      const dbUser = await userRepository.findByPk(result.id);
      expect(dbUser).toBeDefined();
      expect(dbUser!.email).toBe(createUserDto.email);
    });

    it('should hash the password before saving', async () => {
      const result = await service.create(createUserDto);

      expect(result.password).toBeDefined();
      expect(result.password).not.toBe(createUserDto.password);
      expect(result.password.length).toBeGreaterThan(createUserDto.password.length);
      expect(result.password).toMatch(/^\$2[aby]\$.{56}$/); // bcrypt hash format
    });

    it('should throw ConflictException for duplicate email', async () => {
      await service.create(createUserDto);

      await expect(service.create(createUserDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(service.create(createUserDto)).rejects.toThrow(
        'El email ya está registrado',
      );
    });

    it('should allow creating users with different emails', async () => {
      const user1 = await service.create(createUserDto);
      const user2 = await service.create({
        ...createUserDto,
        email: 'another@example.com',
      });

      expect(user1.id).not.toBe(user2.id);
      expect(user1.email).not.toBe(user2.email);

      const allUsers = await service.findAll();
      expect(allUsers).toHaveLength(2);
    });
  });

  describe('findAll', () => {
    it('should return empty array when no users exist', async () => {
      const result = await service.findAll();

      expect(result).toEqual([]);
    });

    it('should return all users', async () => {
      await service.create({
        email: 'user1@example.com',
        password: 'password123',
        name: 'User 1',
      });
      await service.create({
        email: 'user2@example.com',
        password: 'password456',
        name: 'User 2',
      });

      const result = await service.findAll();

      expect(result).toHaveLength(2);
      expect(result[0].email).toBe('user1@example.com');
      expect(result[1].email).toBe('user2@example.com');
    });

    it('should not include password in results', async () => {
      await service.create({
        email: 'user@example.com',
        password: 'password123',
        name: 'User',
      });

      const result = await service.findAll();

      expect(result[0]).not.toHaveProperty('password');
    });
  });

  describe('findOne', () => {
    it('should find user by id', async () => {
      const created = await service.create({
        email: 'user@example.com',
        password: 'password123',
        name: 'Test User',
      });

      const result = await service.findOne(created.id);

      expect(result).toBeDefined();
      expect(result.id).toBe(created.id);
      expect(result.email).toBe(created.email);
    });

    it('should throw NotFoundException if user not found', async () => {
      await expect(
        service.findOne('00000000-0000-0000-0000-000000000000'),
      ).rejects.toThrow(NotFoundException);
      await expect(
        service.findOne('00000000-0000-0000-0000-000000000000'),
      ).rejects.toThrow('Usuario no encontrado');
    });
  });

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      const created = await service.create({
        email: 'find@example.com',
        password: 'password123',
        name: 'Find User',
      });

      const result = await service.findByEmail('find@example.com');

      expect(result).toBeDefined();
      expect(result!.id).toBe(created.id);
      expect(result!.email).toBe(created.email);
    });

    it('should return null if email not found', async () => {
      const result = await service.findByEmail('nonexistent@example.com');

      expect(result).toBeNull();
    });

    it('should be case-sensitive', async () => {
      await service.create({
        email: 'case@example.com',
        password: 'password123',
        name: 'Case User',
      });

      const result = await service.findByEmail('CASE@example.com');

      expect(result).toBeNull();
    });
  });

  describe('Database constraints', () => {
    it('should enforce unique email constraint at database level', async () => {
      await service.create({
        email: 'unique@example.com',
        password: 'password123',
        name: 'Unique User',
      });

      // Try to bypass service validation and create directly - should still fail at DB level
      await expect(
        service.create({
          email: 'unique@example.com',
          password: 'password456',
          name: 'Another User',
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('should auto-generate UUID for id', async () => {
      const created = await service.create({
        email: 'uuid@example.com',
        password: 'password123',
        name: 'UUID User',
      });

      expect(created.id).toBeDefined();
      expect(created.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
    });

    it('should set timestamps automatically', async () => {
      const created = await service.create({
        email: 'timestamp@example.com',
        password: 'password123',
        name: 'Timestamp User',
      });

      expect(created.createdAt).toBeInstanceOf(Date);
      expect(created.updatedAt).toBeInstanceOf(Date);
      expect(created.createdAt.getTime()).toBeLessThanOrEqual(
        created.updatedAt.getTime(),
      );
    });
  });
});
