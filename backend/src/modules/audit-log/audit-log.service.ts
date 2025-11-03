import { Injectable, Inject } from '@nestjs/common';
import { AuditLog } from './entities/audit-log.entity';

export interface CreateAuditLogDto {
  user_id?: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  changes?: object;
  ip_address?: string;
  user_agent?: string;
}

@Injectable()
export class AuditLogService {
  constructor(
    @Inject('AUDIT_LOG_REPOSITORY')
    private auditLogRepository: typeof AuditLog,
  ) {}

  async create(createAuditLogDto: CreateAuditLogDto): Promise<AuditLog> {
    return this.auditLogRepository.create(createAuditLogDto as any);
  }

  async findAll(options?: {
    userId?: string;
    entityType?: string;
    limit?: number;
  }): Promise<AuditLog[]> {
    const where: any = {};

    if (options?.userId) {
      where.user_id = options.userId;
    }

    if (options?.entityType) {
      where.entity_type = options.entityType;
    }

    return this.auditLogRepository.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: options?.limit || 100,
      include: ['user'],
    });
  }

  async findByEntity(entityType: string, entityId: string): Promise<AuditLog[]> {
    return this.auditLogRepository.findAll({
      where: {
        entity_type: entityType,
        entity_id: entityId,
      },
      order: [['createdAt', 'DESC']],
      include: ['user'],
    });
  }
}
