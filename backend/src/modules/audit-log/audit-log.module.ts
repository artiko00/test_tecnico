import { Module } from '@nestjs/common';
import { AuditLogService } from './audit-log.service';
import { auditLogProviders } from './audit-log.providers';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  providers: [AuditLogService, ...auditLogProviders],
  exports: [AuditLogService],
})
export class AuditLogModule {}
