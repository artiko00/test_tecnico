import { Sequelize } from 'sequelize-typescript';
import { User } from '../../modules/users/entities/user.entity';
import { Book } from '../../modules/books/entities/book.entity';
import { AuditLog } from '../../modules/audit-log/entities/audit-log.entity';

export async function createTestDatabase(): Promise<Sequelize> {
  const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false,
    models: [User, Book, AuditLog],
  });

  await sequelize.sync({ force: true });

  return sequelize;
}

export async function closeTestDatabase(sequelize: Sequelize): Promise<void> {
  await sequelize.close();
}

export async function clearTestDatabase(sequelize: Sequelize): Promise<void> {
  await sequelize.truncate({ cascade: true, restartIdentity: true });
}
