import { Book } from '../../modules/books/entities/book.entity';

export interface BookFactoryOptions {
  id?: string;
  titulo?: string;
  autor?: string;
  editorial?: string;
  precio?: number;
  disponibilidad?: boolean;
  genero?: string;
  imagen_url?: string | null;
  deletedAt?: Date | null;
}

export class BookFactory {
  static create(options: BookFactoryOptions = {}): Partial<Book> {
    return {
      id: options.id || '123e4567-e89b-12d3-a456-426614174000',
      titulo: options.titulo || 'Test Book',
      autor: options.autor || 'Test Author',
      editorial: options.editorial || 'Test Editorial',
      precio: options.precio || 1000,
      disponibilidad: options.disponibilidad ?? true,
      genero: options.genero || 'Fiction',
      imagen_url: options.imagen_url !== undefined ? options.imagen_url : null,
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date('2025-01-01'),
      deletedAt: options.deletedAt !== undefined ? options.deletedAt : null,
    };
  }

  static createMany(count: number, options: BookFactoryOptions = {}): Partial<Book>[] {
    return Array.from({ length: count }, (_, i) =>
      this.create({
        ...options,
        id: `book-${i + 1}`,
        titulo: options.titulo || `Book ${i + 1}`,
      }),
    );
  }

  static createDeleted(options: BookFactoryOptions = {}): Partial<Book> {
    return this.create({
      ...options,
      deletedAt: new Date('2025-01-15'),
    });
  }

  static createWithImage(imageUrl: string): Partial<Book> {
    return this.create({ imagen_url: imageUrl });
  }
}
