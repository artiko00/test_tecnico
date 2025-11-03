import { http, HttpResponse } from 'msw';

const API_URL = 'http://localhost:3000/api';

export const mockUser = {
  id: 'user-1',
  email: 'admin@cmpc.com',
  name: 'Admin User',
};

export const mockBooks = [
  {
    id: 'book-1',
    titulo: 'Cien años de soledad',
    autor: 'Gabriel García Márquez',
    editorial: 'Editorial Sudamericana',
    precio: 15000,
    genero: 'Ficción',
    disponibilidad: true,
    imagen_url: null,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'book-2',
    titulo: 'Don Quijote de la Mancha',
    autor: 'Miguel de Cervantes',
    editorial: 'Editorial Planeta',
    precio: 12000,
    genero: 'Clásico',
    disponibilidad: true,
    imagen_url: null,
    createdAt: '2024-01-02T00:00:00.000Z',
    updatedAt: '2024-01-02T00:00:00.000Z',
  },
  {
    id: 'book-3',
    titulo: 'El principito',
    autor: 'Antoine de Saint-Exupéry',
    editorial: 'Salamandra',
    precio: 8000,
    genero: 'Infantil',
    disponibilidad: false,
    imagen_url: null,
    createdAt: '2024-01-03T00:00:00.000Z',
    updatedAt: '2024-01-03T00:00:00.000Z',
  },
];

export const handlers = [
  
  http.post(`${API_URL}/auth/login`, async ({ request }) => {
    const body = await request.json();
    const { email, password } = body as { email: string; password: string };

    if (email === 'admin@cmpc.com' && password === 'password123') {
      return HttpResponse.json({
        access_token: 'mock-jwt-token-123',
        user: mockUser,
      });
    }

    return HttpResponse.json(
      { message: 'Invalid credentials' },
      { status: 401 }
    );
  }),

  http.post(`${API_URL}/auth/register`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({
      access_token: 'mock-jwt-token-123',
      user: {
        id: 'user-new',
        email: (body as any).email,
        name: (body as any).name,
      },
    });
  }),

  http.get(`${API_URL}/auth/profile`, () => {
    return HttpResponse.json(mockUser);
  }),

  http.get(`${API_URL}/books`, ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = parseInt(url.searchParams.get('limit') || '10');
    const search = url.searchParams.get('search');
    const genero = url.searchParams.get('genero');
    const autor = url.searchParams.get('autor');
    const editorial = url.searchParams.get('editorial');
    const disponibilidad = url.searchParams.get('disponibilidad');
    const sortBy = url.searchParams.get('sortBy') || 'createdAt';
    const sortOrder = url.searchParams.get('sortOrder') || 'DESC';

    let filteredBooks = [...mockBooks];

    if (search) {
      const searchLower = search.toLowerCase();
      filteredBooks = filteredBooks.filter(
        (book) =>
          book.titulo.toLowerCase().includes(searchLower) ||
          book.autor.toLowerCase().includes(searchLower) ||
          book.editorial.toLowerCase().includes(searchLower)
      );
    }

    if (genero) {
      filteredBooks = filteredBooks.filter((book) => book.genero === genero);
    }

    if (autor) {
      filteredBooks = filteredBooks.filter((book) => book.autor === autor);
    }

    if (editorial) {
      filteredBooks = filteredBooks.filter((book) => book.editorial === editorial);
    }

    if (disponibilidad !== null && disponibilidad !== undefined) {
      const disp = disponibilidad === 'true';
      filteredBooks = filteredBooks.filter((book) => book.disponibilidad === disp);
    }

    filteredBooks.sort((a: any, b: any) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      const order = sortOrder === 'ASC' ? 1 : -1;
      return aVal > bVal ? order : aVal < bVal ? -order : 0;
    });

    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedBooks = filteredBooks.slice(start, end);

    return HttpResponse.json({
      data: paginatedBooks,
      meta: {
        total: filteredBooks.length,
        page,
        limit,
        totalPages: Math.ceil(filteredBooks.length / limit),
      },
    });
  }),

  http.get(`${API_URL}/books/:id`, ({ params }) => {
    const { id } = params;
    const book = mockBooks.find((b) => b.id === id);

    if (book) {
      return HttpResponse.json(book);
    }

    return HttpResponse.json(
      { message: 'Book not found' },
      { status: 404 }
    );
  }),

  http.post(`${API_URL}/books`, async ({ request }) => {
    const body = await request.json();
    const newBook = {
      id: `book-${Date.now()}`,
      ...(body as any),
      imagen_url: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockBooks.push(newBook);

    return HttpResponse.json(newBook, { status: 201 });
  }),

  http.patch(`${API_URL}/books/:id`, async ({ params, request }) => {
    const { id } = params;
    const body = await request.json();
    const bookIndex = mockBooks.findIndex((b) => b.id === id);

    if (bookIndex !== -1) {
      mockBooks[bookIndex] = {
        ...mockBooks[bookIndex],
        ...(body as any),
        updatedAt: new Date().toISOString(),
      };

      return HttpResponse.json(mockBooks[bookIndex]);
    }

    return HttpResponse.json(
      { message: 'Book not found' },
      { status: 404 }
    );
  }),

  http.delete(`${API_URL}/books/:id`, ({ params }) => {
    const { id } = params;
    const bookIndex = mockBooks.findIndex((b) => b.id === id);

    if (bookIndex !== -1) {
      mockBooks.splice(bookIndex, 1);
      return HttpResponse.json(null, { status: 204 });
    }

    return HttpResponse.json(
      { message: 'Book not found' },
      { status: 404 }
    );
  }),

  http.post(`${API_URL}/books/:id/image`, ({ params }) => {
    const { id } = params;
    return HttpResponse.json({
      imagen_url: `/uploads/${id}-image.jpg`,
    });
  }),

  http.get(`${API_URL}/books/export/csv`, () => {
    const csvContent = 'titulo,autor,editorial,precio,genero,disponibilidad\n';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    return HttpResponse.arrayBuffer(blob.arrayBuffer());
  }),

  http.get(`${API_URL}/books/filters/genres`, () => {
    return HttpResponse.json(['Ficción', 'Clásico', 'Infantil', 'Ciencia Ficción']);
  }),

  http.get(`${API_URL}/books/filters/editorials`, () => {
    return HttpResponse.json(['Editorial Sudamericana', 'Editorial Planeta', 'Salamandra']);
  }),

  http.get(`${API_URL}/books/filters/authors`, () => {
    return HttpResponse.json([
      'Gabriel García Márquez',
      'Miguel de Cervantes',
      'Antoine de Saint-Exupéry',
    ]);
  }),
];
