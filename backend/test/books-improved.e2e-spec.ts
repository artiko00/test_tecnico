import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp, clearDatabase, closeTestApp } from './helpers/test-setup.helper';

describe('Books (e2e) - Improved', () => {
  let app: INestApplication;
  let authToken: string;
  let createdBookId: string;

  const testUser = {
    email: 'booktest@example.com',
    password: 'Password123!',
    name: 'Book Tester',
  };

  const testBook = {
    titulo: 'Test Book E2E',
    autor: 'Test Author',
    editorial: 'Test Editorial',
    precio: 1500,
    genero: 'Fiction',
    disponibilidad: true,
  };

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  beforeEach(async () => {
    await clearDatabase();

    // Register user and get token for each test
    const authResponse = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send(testUser);

    authToken = authResponse.body.access_token;
  });

  describe('/api/books (POST)', () => {
    it('should create a new book', () => {
      return request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testBook)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.titulo).toBe(testBook.titulo);
          expect(res.body.precio).toBe(testBook.precio);
          expect(res.body.disponibilidad).toBe(testBook.disponibilidad);
          createdBookId = res.body.id;
        });
    });

    it('should fail without authentication', () => {
      return request(app.getHttpServer())
        .post('/api/books')
        .send(testBook)
        .expect(401);
    });

    it('should fail with invalid data - missing titulo', () => {
      return request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          autor: 'Author',
          editorial: 'Editorial',
          precio: 1000,
        })
        .expect(400);
    });

    it('should fail with negative price', () => {
      return request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          ...testBook,
          precio: -100,
        })
        .expect(400);
    });

    it('should create book with minimal required fields', () => {
      return request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          titulo: 'Minimal Book',
          autor: 'Author',
          editorial: 'Editorial',
          precio: 1000,
          genero: 'Fiction',
        })
        .expect(201);
    });
  });

  describe('/api/books (GET)', () => {
    beforeEach(async () => {
      // Create some test books
      await request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testBook);

      await request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          ...testBook,
          titulo: 'Another Book',
          genero: 'Non-Fiction',
        });
    });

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
          expect(res.body.data.length).toBeGreaterThan(0);
        });
    });

    it('should filter by genero', () => {
      return request(app.getHttpServer())
        .get('/api/books?genero=Fiction')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.data.length).toBeGreaterThan(0);
          expect(res.body.data.every((book: any) => book.genero === 'Fiction')).toBe(true);
        });
    });

    it('should paginate correctly', () => {
      return request(app.getHttpServer())
        .get('/api/books?page=1&limit=1')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.meta.page).toBe(1);
          expect(res.body.meta.limit).toBe(1);
          expect(res.body.data.length).toBe(1);
        });
    });

    it('should search books by titulo', () => {
      return request(app.getHttpServer())
        .get('/api/books?search=Test')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body.data)).toBe(true);
          expect(res.body.data.length).toBeGreaterThan(0);
        });
    });

    it('should return empty results for non-matching search', () => {
      return request(app.getHttpServer())
        .get('/api/books?search=NonExistentBook123456')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toEqual([]);
          expect(res.body.meta.total).toBe(0);
        });
    });
  });

  describe('/api/books/:id (GET)', () => {
    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testBook);

      createdBookId = response.body.id;
    });

    it('should get a book by id', () => {
      return request(app.getHttpServer())
        .get(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdBookId);
          expect(res.body.titulo).toBe(testBook.titulo);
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
    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testBook);

      createdBookId = response.body.id;
    });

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
          // Other fields should remain unchanged
          expect(res.body.autor).toBe(testBook.autor);
        });
    });

    it('should fail without authentication', () => {
      return request(app.getHttpServer())
        .patch(`/api/books/${createdBookId}`)
        .send({ titulo: 'Hack Attempt' })
        .expect(401);
    });

    it('should fail with invalid price', () => {
      return request(app.getHttpServer())
        .patch(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ precio: -100 })
        .expect(400);
    });

    it('should update only specified fields', () => {
      return request(app.getHttpServer())
        .patch(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ precio: 3000 })
        .expect(200)
        .expect((res) => {
          expect(res.body.precio).toBe(3000);
          expect(res.body.titulo).toBe(testBook.titulo); // Unchanged
        });
    });
  });

  describe('/api/books/filters/* (GET)', () => {
    beforeEach(async () => {
      // Create books with different values
      await request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testBook);

      await request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          ...testBook,
          genero: 'Adventure',
          editorial: 'Another Editorial',
        });
    });

    it('should get unique genres', () => {
      return request(app.getHttpServer())
        .get('/api/books/filters/genres')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
          expect(res.body).toContain('Fiction');
        });
    });

    it('should get unique editorials', () => {
      return request(app.getHttpServer())
        .get('/api/books/filters/editorials')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
        });
    });

    it('should get unique authors', () => {
      return request(app.getHttpServer())
        .get('/api/books/filters/authors')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
        });
    });
  });

  describe('/api/books/export/csv (GET)', () => {
    beforeEach(async () => {
      await request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testBook);
    });

    it('should export books to CSV', () => {
      return request(app.getHttpServer())
        .get('/api/books/export/csv')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect('Content-Type', /text\/csv/)
        .expect((res) => {
          expect(res.text).toContain('id,titulo,autor');
          expect(res.text).toContain(testBook.titulo);
        });
    });
  });

  describe('/api/books/:id (DELETE) and /api/books/:id/restore (POST)', () => {
    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/books')
        .set('Authorization', `Bearer ${authToken}`)
        .send(testBook);

      createdBookId = response.body.id;
    });

    it('should soft delete a book', () => {
      return request(app.getHttpServer())
        .delete(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.message).toContain('eliminado exitosamente');
        });
    });

    it('should not find deleted book in normal queries', async () => {
      await request(app.getHttpServer())
        .delete(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`);

      return request(app.getHttpServer())
        .get(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should restore a deleted book', async () => {
      // Delete first
      await request(app.getHttpServer())
        .delete(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`);

      // Then restore
      return request(app.getHttpServer())
        .post(`/api/books/${createdBookId}/restore`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdBookId);
          expect(res.body.deletedAt).toBeNull();
        });
    });

    it('should find restored book after restoration', async () => {
      // Delete
      await request(app.getHttpServer())
        .delete(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`);

      // Restore
      await request(app.getHttpServer())
        .post(`/api/books/${createdBookId}/restore`)
        .set('Authorization', `Bearer ${authToken}`);

      // Find
      return request(app.getHttpServer())
        .get(`/api/books/${createdBookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });
  });
});
