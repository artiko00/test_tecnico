import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Op } from 'sequelize';
import { Book } from './entities/book.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { FilterBooksDto, SortOrder } from './dto/filter-books.dto';

export interface PaginatedBooks {
  data: Book[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

@Injectable()
export class BooksService {
  constructor(
    @Inject('BOOKS_REPOSITORY')
    private booksRepository: typeof Book,
  ) {}

  async create(createBookDto: CreateBookDto): Promise<Book> {
    return this.booksRepository.create(createBookDto as any);
  }

  async findAll(filterDto: FilterBooksDto): Promise<PaginatedBooks> {
    const {
      genero,
      editorial,
      autor,
      disponibilidad,
      search,
      sortBy = 'createdAt',
      sortOrder = SortOrder.DESC,
      page = 1,
      limit = 10,
    } = filterDto;

    const where: any = {};

    if (genero) {
      where.genero = genero;
    }

    if (editorial) {
      where.editorial = editorial;
    }

    if (autor) {
      where.autor = autor;
    }

    if (disponibilidad !== undefined) {
      where.disponibilidad = disponibilidad;
    }

    if (search) {
      where[Op.or] = [
        { titulo: { [Op.iLike]: `%${search}%` } },
        { autor: { [Op.iLike]: `%${search}%` } },
        { editorial: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const offset = (page - 1) * limit;

    const { rows: data, count: total } = await this.booksRepository.findAndCountAll({
      where,
      order: [[sortBy, sortOrder]],
      limit,
      offset,
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string): Promise<Book> {
    const book = await this.booksRepository.findByPk(id);
    if (!book) {
      throw new NotFoundException(`Libro con ID ${id} no encontrado`);
    }
    return book;
  }

  async update(id: string, updateBookDto: UpdateBookDto): Promise<Book> {
    const book = await this.findOne(id);
    await book.update(updateBookDto);
    return book;
  }

  async remove(id: string): Promise<void> {
    const book = await this.findOne(id);
    
    await book.destroy();
  }

  async restore(id: string): Promise<Book> {
    const book = await this.booksRepository.findByPk(id, {
      paranoid: false, 
    });

    if (!book) {
      throw new NotFoundException(`Libro con ID ${id} no encontrado`);
    }

    if (!book.deletedAt) {
      throw new NotFoundException(`Libro con ID ${id} no está eliminado`);
    }

    await book.restore();
    return book;
  }

  async exportToCSV(): Promise<string> {
    const books = await this.booksRepository.findAll({
      raw: true,
    });

    if (books.length === 0) {
      return 'id,titulo,autor,editorial,precio,disponibilidad,genero,imagen_url,createdAt,updatedAt\n';
    }

    const headers = [
      'id',
      'titulo',
      'autor',
      'editorial',
      'precio',
      'disponibilidad',
      'genero',
      'imagen_url',
      'createdAt',
      'updatedAt',
    ];
    let csv = headers.join(',') + '\n';

    books.forEach((book: any) => {
      const row = [
        book.id,
        `"${(book.titulo || '').replace(/"/g, '""')}"`,
        `"${(book.autor || '').replace(/"/g, '""')}"`,
        `"${(book.editorial || '').replace(/"/g, '""')}"`,
        book.precio,
        book.disponibilidad ? 'true' : 'false',
        `"${(book.genero || '').replace(/"/g, '""')}"`,
        book.imagen_url || '',
        book.createdAt || '',
        book.updatedAt || '',
      ];
      csv += row.join(',') + '\n';
    });

    return csv;
  }

  async getUniqueGenres(): Promise<string[]> {
    const books = await this.booksRepository.findAll({
      attributes: ['genero'],
      group: ['genero'],
    });
    return books.map((book) => book.genero).sort();
  }

  async getUniqueEditorials(): Promise<string[]> {
    const books = await this.booksRepository.findAll({
      attributes: ['editorial'],
      group: ['editorial'],
    });
    return books.map((book) => book.editorial).sort();
  }

  async getUniqueAuthors(): Promise<string[]> {
    const books = await this.booksRepository.findAll({
      attributes: ['autor'],
      group: ['autor'],
    });
    return books.map((book) => book.autor).sort();
  }
}
