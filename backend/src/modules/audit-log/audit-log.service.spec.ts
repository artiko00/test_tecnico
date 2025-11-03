import { Test, TestingModule } from '@nestjs/testing';
import { AuditLogService } from './audit-log.service';
import { AuditLog } from './entities/audit-log.entity';

describe('AuditLogService', () => {
  let service: AuditLogService;
  let mockAuditLogRepository: any;

  const mockAuditLog = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    user_id: 'user-123',
    action: 'CREATE',
    entity_type: 'Book',
    entity_id: 'book-123',
    changes: { titulo: 'New Book' },
    ip_address: '192.168.1.1',
    user_agent: 'Mozilla/5.0',
    createdAt: new Date(),
  };

  beforeEach(async () => {
    mockAuditLogRepository = {
      create: jest.fn(),
      findAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditLogService,
        {
          provide: 'AUDIT_LOG_REPOSITORY',
          useValue: mockAuditLogRepository,
        },
      ],
    }).compile();

    service = module.get<AuditLogService>(AuditLogService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createAuditLogDto = {
      user_id: 'user-123',
      action: 'CREATE',
      entity_type: 'Book',
      entity_id: 'book-123',
      changes: { titulo: 'New Book' },
      ip_address: '192.168.1.1',
      user_agent: 'Mozilla/5.0',
    };

    it('should create an audit log entry', async () => {
      mockAuditLogRepository.create.mockResolvedValue(mockAuditLog);

      const result = await service.create(createAuditLogDto);

      expect(mockAuditLogRepository.create).toHaveBeenCalledWith(
        createAuditLogDto,
      );
      expect(result).toEqual(mockAuditLog);
    });

    it('should create audit log with minimal data', async () => {
      const minimalDto = {
        action: 'LOGIN',
        entity_type: 'User',
      };
      const minimalLog = { ...mockAuditLog, ...minimalDto };
      mockAuditLogRepository.create.mockResolvedValue(minimalLog);

      const result = await service.create(minimalDto);

      expect(mockAuditLogRepository.create).toHaveBeenCalledWith(minimalDto);
      expect(result).toEqual(minimalLog);
    });
  });

  describe('findAll', () => {
    it('should return all audit logs with default limit', async () => {
      const logs = [mockAuditLog];
      mockAuditLogRepository.findAll.mockResolvedValue(logs);

      const result = await service.findAll();

      expect(mockAuditLogRepository.findAll).toHaveBeenCalledWith({
        where: {},
        order: [['createdAt', 'DESC']],
        limit: 100,
        include: ['user'],
      });
      expect(result).toEqual(logs);
    });

    it('should filter by userId', async () => {
      const logs = [mockAuditLog];
      mockAuditLogRepository.findAll.mockResolvedValue(logs);

      const result = await service.findAll({ userId: 'user-123' });

      expect(mockAuditLogRepository.findAll).toHaveBeenCalledWith({
        where: { user_id: 'user-123' },
        order: [['createdAt', 'DESC']],
        limit: 100,
        include: ['user'],
      });
      expect(result).toEqual(logs);
    });

    it('should filter by entityType', async () => {
      const logs = [mockAuditLog];
      mockAuditLogRepository.findAll.mockResolvedValue(logs);

      const result = await service.findAll({ entityType: 'Book' });

      expect(mockAuditLogRepository.findAll).toHaveBeenCalledWith({
        where: { entity_type: 'Book' },
        order: [['createdAt', 'DESC']],
        limit: 100,
        include: ['user'],
      });
      expect(result).toEqual(logs);
    });

    it('should apply custom limit', async () => {
      const logs = [mockAuditLog];
      mockAuditLogRepository.findAll.mockResolvedValue(logs);

      const result = await service.findAll({ limit: 50 });

      expect(mockAuditLogRepository.findAll).toHaveBeenCalledWith({
        where: {},
        order: [['createdAt', 'DESC']],
        limit: 50,
        include: ['user'],
      });
      expect(result).toEqual(logs);
    });

    it('should filter by both userId and entityType', async () => {
      const logs = [mockAuditLog];
      mockAuditLogRepository.findAll.mockResolvedValue(logs);

      const result = await service.findAll({
        userId: 'user-123',
        entityType: 'Book',
        limit: 25,
      });

      expect(mockAuditLogRepository.findAll).toHaveBeenCalledWith({
        where: {
          user_id: 'user-123',
          entity_type: 'Book',
        },
        order: [['createdAt', 'DESC']],
        limit: 25,
        include: ['user'],
      });
      expect(result).toEqual(logs);
    });

    it('should return empty array if no logs found', async () => {
      mockAuditLogRepository.findAll.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findByEntity', () => {
    it('should return audit logs for specific entity', async () => {
      const logs = [mockAuditLog];
      mockAuditLogRepository.findAll.mockResolvedValue(logs);

      const result = await service.findByEntity('Book', 'book-123');

      expect(mockAuditLogRepository.findAll).toHaveBeenCalledWith({
        where: {
          entity_type: 'Book',
          entity_id: 'book-123',
        },
        order: [['createdAt', 'DESC']],
        include: ['user'],
      });
      expect(result).toEqual(logs);
    });

    it('should return empty array if no logs found for entity', async () => {
      mockAuditLogRepository.findAll.mockResolvedValue([]);

      const result = await service.findByEntity('Book', 'non-existent');

      expect(result).toEqual([]);
    });

    it('should handle multiple logs for same entity', async () => {
      const multipleLogs = [
        { ...mockAuditLog, action: 'CREATE' },
        { ...mockAuditLog, action: 'UPDATE' },
        { ...mockAuditLog, action: 'DELETE' },
      ];
      mockAuditLogRepository.findAll.mockResolvedValue(multipleLogs);

      const result = await service.findByEntity('Book', 'book-123');

      expect(result).toHaveLength(3);
      expect(result).toEqual(multipleLogs);
    });
  });
});
