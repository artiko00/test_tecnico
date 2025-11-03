import { AuditLog } from '../../modules/audit-log/entities/audit-log.entity';

export interface AuditLogFactoryOptions {
  id?: string;
  user_id?: string;
  action?: string;
  entity_type?: string;
  entity_id?: string;
  changes?: object;
  ip_address?: string;
  user_agent?: string;
}

export class AuditLogFactory {
  static create(options: AuditLogFactoryOptions = {}): Partial<AuditLog> {
    return {
      id: options.id || '123e4567-e89b-12d3-a456-426614174000',
      user_id: options.user_id || 'user-123',
      action: options.action || 'CREATE',
      entity_type: options.entity_type || 'Book',
      entity_id: options.entity_id || 'book-123',
      changes: options.changes || { titulo: 'New Book' },
      ip_address: options.ip_address || '192.168.1.1',
      user_agent: options.user_agent || 'Mozilla/5.0',
      createdAt: new Date('2025-01-01'),
    };
  }

  static createMany(count: number, options: AuditLogFactoryOptions = {}): Partial<AuditLog>[] {
    return Array.from({ length: count }, (_, i) =>
      this.create({
        ...options,
        id: `audit-log-${i + 1}`,
      }),
    );
  }

  static createForEntity(entityType: string, entityId: string): Partial<AuditLog> {
    return this.create({ entity_type: entityType, entity_id: entityId });
  }
}
