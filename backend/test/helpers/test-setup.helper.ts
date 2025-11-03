import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { AppModule } from '../../src/app.module';
import { User } from '../../src/modules/users/entities/user.entity';
import { Book } from '../../src/modules/books/entities/book.entity';
import { AuditLog } from '../../src/modules/audit-log/entities/audit-log.entity';

let sequelizeInstance: Sequelize;

/**
 * Creates a NestJS application configured for E2E testing with SQLite in-memory database
 */
export async function createTestApp(): Promise<INestApplication> {
  // Create SQLite in-memory database for E2E tests
  sequelizeInstance = new Sequelize({
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false,
    models: [User, Book, AuditLog],
  });

  await sequelizeInstance.sync({ force: true });

  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider('SEQUELIZE')
    .useValue(sequelizeInstance)
    .compile();

  const app = moduleFixture.createNestApplication();

  // Configure app like in main.ts
  app.setGlobalPrefix('api');

  app.enableCors();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.init();

  return app;
}

/**
 * Clears all data from the test database
 */
export async function clearDatabase(): Promise<void> {
  if (sequelizeInstance) {
    await sequelizeInstance.truncate({ cascade: true, restartIdentity: true });
  }
}

/**
 * Closes the test database and application
 */
export async function closeTestApp(app: INestApplication): Promise<void> {
  if (sequelizeInstance) {
    await sequelizeInstance.close();
  }
  if (app) {
    await app.close();
  }
}

/**
 * Executes raw SQL query on test database
 */
export async function executeRawQuery(query: string): Promise<any> {
  if (sequelizeInstance) {
    return sequelizeInstance.query(query);
  }
}
