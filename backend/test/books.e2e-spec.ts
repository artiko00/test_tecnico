import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Books (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let createdBookId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Configurar prefijo global como en main.ts
    app.setGlobalPrefix('api');

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();

    // Crear usuario y obtener token para los tests
    const authResponse = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: `booktest${Date.now()}@example.com`,
        password: 'Password123!',
        name: 'Book Tester',
      });

    authToken = authResponse.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/books (POST)', () => {
    it('should create a new book', () => {
      return request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          titulo: 'Test Book E2E',
          autor: 'Test Author',
          editorial: 'Test Editorial',
          precio: 1500,
          genero: 'Fiction',
          disponibilidad: true,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.titulo).toBe('Test Book E2E');
          expect(res.body.precio).toBe(1500);
          createdBookId = res.body.id;
        });
    });

    it('should fail without authentication', () => {
      return request(app.getHttpServer())
        .post('/api/books')
        .send({
          titulo: 'Test Book',
          autor: 'Test Author',
          editorial: 'Test Editorial',
          precio: 1000,
          genero: 'Fiction',
        })
        .expect(401);
    });

    it('should fail with invalid data', () => {
      return request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          titulo: 'Test',
          // missing required fields
        })
        .expect(400);
    });

    it('should fail with negative price', () => {
      return request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          titulo: 'Test Book',
          autor: 'Test Author',
          editorial: 'Test Editorial',
          precio: -100,
          genero: 'Fiction',
        })
        .expect(400);
    });
  });

  describe('/api/books (GET)', () => {
    it('should get paginated books', () => {
      return request(app.getHttpServer())
        .get('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('meta');
          expect(res.body.meta).toHaveProperty('total');
          expect(res.body.meta).toHaveProperty('page');
          expect(res.body.meta).toHaveProperty('limit');
          expect(res.body.meta).toHaveProperty('totalPages');
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });

    it('should filter by genero', () => {
      return request(app.getHttpServer())
        .get('/api/books?genero=Fiction')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.data.every((book: any) => book.genero === 'Fiction')).toBe(true);
        });
    });

    it('should paginate correctly', () => {
      return request(app.getHttpServer())
        .get('/api/books?page=1&limit=5')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.meta.page).toBe(1);
          expect(res.body.meta.limit).toBe(5);
          expect(res.body.data.length).toBeLessThanOrEqual(5);
        });
    });

    it('should search books', () => {
      return request(app.getHttpServer())
        .get('/api/books?search=Test')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body.data)).toBe(true);
        });
    });
  });

  describe('/api/books/:id (GET)', () => {
    it('should get a book by id', () => {
      return request(app.getHttpServer())
        .get(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdBookId);
          expect(res.body.titulo).toBe('Test Book E2E');
        });
    });

    it('should fail with invalid UUID', () => {
      return request(app.getHttpServer())
        .get('/api/books/invalid-uuid')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);
    });

    it('should return 404 for non-existent book', () => {
      return request(app.getHttpServer())
        .get('/api/books/123e4567-e89b-12d3-a456-426614174999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('/api/books/:id (PATCH)', () => {
    it('should update a book', () => {
      return request(app.getHttpServer())
        .patch(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          titulo: 'Updated Test Book',
          precio: 2000,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.titulo).toBe('Updated Test Book');
          expect(res.body.precio).toBe(2000);
        });
    });

    it('should fail without authentication', () => {
      return request(app.getHttpServer())
        .patch(`/api/books/${createdBookId}`)
        .send({ titulo: 'Hack Attempt' })
        .expect(401);
    });

    it('should fail with invalid data', () => {
      return request(app.getHttpServer())
        .patch(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ precio: 'invalid' })
        .expect(400);
    });
  });

  describe('/api/books/filters/* (GET)', () => {
    it('should get unique genres', () => {
      return request(app.getHttpServer())
        .get('/api/books/filters/genres')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('should get unique editorials', () => {
      return request(app.getHttpServer())
        .get('/api/books/filters/editorials')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('should get unique authors', () => {
      return request(app.getHttpServer())
        .get('/api/books/filters/authors')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });

  describe('/api/books/export/csv (GET)', () => {
    it('should export books to CSV', () => {
      return request(app.getHttpServer())
        .get('/api/books/export/csv')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect('Content-Type', /text\/csv/)
        .expect((res) => {
          expect(res.text).toContain('id,titulo,autor');
        });
    });
  });

  describe('/api/books/:id (DELETE)', () => {
    it('should soft delete a book', () => {
      return request(app.getHttpServer())
        .delete(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.message).toContain('eliminado exitosamente');
        });
    });

    it('should not find deleted book', () => {
      return request(app.getHttpServer())
        .get(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('/api/books/:id/restore (POST)', () => {
    it('should restore a deleted book', () => {
      return request(app.getHttpServer())
        .post(`/api/books/${createdBookId}/restore`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdBookId);
          expect(res.body.deletedAt).toBeNull();
        });
    });

    it('should find restored book', () => {
      return request(app.getHttpServer())
        .get(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });
  });
});
