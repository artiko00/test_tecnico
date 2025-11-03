import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  Index,
} from 'sequelize-typescript';
import { User } from '../../users/entities/user.entity';

@Table({
  tableName: 'audit_logs',
  timestamps: true,
  updatedAt: false, 
})
export class AuditLog extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: true, 
  })
  user_id: string;

  @BelongsTo(() => User)
  user: User;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  action: string; 

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  entity_type: string; 

  @Index
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  entity_id: string;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  changes: object; 

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  ip_address: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  user_agent: string;
}
