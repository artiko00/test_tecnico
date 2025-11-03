import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  app.setGlobalPrefix(configService.get<string>('apiPrefix') || 'api');

  app.enableCors();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('CMPC Libros API')
    .setDescription(
      'API REST para la gestión de inventario de libros de la tienda CMPC-libros. ' +
      'Incluye autenticación JWT, CRUD completo de libros con filtros avanzados, ' +
      'paginación, búsqueda, exportación a CSV y gestión de imágenes.',
    )
    .setVersion('1.0')
    .addTag('Autenticación', 'Endpoints para registro y login de usuarios')
    .addTag('Libros', 'Endpoints para la gestión de libros')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Ingrese el token JWT',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'CMPC Libros API Docs',
    customfavIcon: 'https://nestjs.com/favicon.ico',
    customCss: '.swagger-ui .topbar { display: none }',
  });

  const port = configService.get('port');
  await app.listen(port);

  console.log(`Application is running on: http://localhost:${port}/${configService.get('apiPrefix')}`);
  console.log(`Swagger documentation: http://localhost:${port}/${configService.get('apiPrefix')}/docs`);
}
bootstrap();
