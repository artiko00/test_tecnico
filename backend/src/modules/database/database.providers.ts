import { Sequelize } from 'sequelize-typescript';
import { ConfigService } from '@nestjs/config';
import { User } from '../users/entities/user.entity';
import { Book } from '../books/entities/book.entity';
import { AuditLog } from '../audit-log/entities/audit-log.entity';

export const databaseProviders = [
  {
    provide: 'SEQUELIZE',
    useFactory: async (configService: ConfigService) => {
      const sequelize = new Sequelize({
        dialect: 'postgres',
        host: configService.get('database.host'),
        port: configService.get('database.port'),
        username: configService.get('database.username'),
        password: configService.get('database.password'),
        database: configService.get('database.database'),
        logging: configService.get('NODE_ENV') === 'development' ? console.log : false,
      });

      sequelize.addModels([User, Book, AuditLog]);

      if (configService.get('database.sync')) {
        await sequelize.sync();
      }

      return sequelize;
    },
    inject: [ConfigService],
  },
];
