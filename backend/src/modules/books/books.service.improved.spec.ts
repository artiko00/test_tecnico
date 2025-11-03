import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { BooksService } from './books.service';
import { Book } from './entities/book.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { FilterBooksDto, SortOrder } from './dto/filter-books.dto';
import { createMockRepository, createMockInstance, MockRepository } from '../../test/mocks/repository.mock';
import { BookFactory } from '../../test/factories/book.factory';

describe('BooksService (Improved)', () => {
  let service: BooksService;
  let mockBooksRepository: MockRepository<Book>;

  beforeEach(async () => {
    mockBooksRepository = createMockRepository<Book>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        {
          provide: 'BOOKS_REPOSITORY',
          useValue: mockBooksRepository,
        },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createBookDto: CreateBookDto = {
      titulo: 'New Book',
      autor: 'New Author',
      editorial: 'New Editorial',
      precio: 2000,
      genero: 'Fiction',
      disponibilidad: true,
    };

    it('should create a new book', async () => {
      const mockBook = BookFactory.create({ titulo: 'New Book', precio: 2000 });
      mockBooksRepository.create.mockResolvedValue(mockBook as Book);

      const result = await service.create(createBookDto);

      expect(mockBooksRepository.create).toHaveBeenCalledWith(createBookDto);
      expect(result).toEqual(mockBook);
    });
  });

  describe('findAll', () => {
    const filters: FilterBooksDto = {
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: SortOrder.DESC,
    };

    it('should return paginated books', async () => {
      const books = BookFactory.createMany(5);
      mockBooksRepository.findAndCountAll.mockResolvedValue({
        rows: books as Book[],
        count: 5,
      });

      const result = await service.findAll(filters);

      expect(mockBooksRepository.findAndCountAll).toHaveBeenCalledWith({
        where: {},
        order: [['createdAt', 'DESC']],
        limit: 10,
        offset: 0,
      });
      expect(result.data).toHaveLength(5);
      expect(result.meta.total).toBe(5);
      expect(result.meta.totalPages).toBe(1);
    });

    it('should filter by genero', async () => {
      const fictionBooks = BookFactory.createMany(3, { genero: 'Fiction' });
      mockBooksRepository.findAndCountAll.mockResolvedValue({
        rows: fictionBooks as Book[],
        count: 3,
      });

      await service.findAll({ ...filters, genero: 'Fiction' });

      expect(mockBooksRepository.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { genero: 'Fiction' },
        }),
      );
    });

    it('should filter by editorial', async () => {
      const editorialBooks = BookFactory.createMany(2, { editorial: 'Test Editorial' });
      mockBooksRepository.findAndCountAll.mockResolvedValue({
        rows: editorialBooks as Book[],
        count: 2,
      });

      await service.findAll({ ...filters, editorial: 'Test Editorial' });

      expect(mockBooksRepository.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { editorial: 'Test Editorial' },
        }),
      );
    });

    it('should handle pagination correctly', async () => {
      const books = BookFactory.createMany(15);
      mockBooksRepository.findAndCountAll.mockResolvedValue({
        rows: books.slice(10, 15) as Book[],
        count: 15,
      });

      const result = await service.findAll({ ...filters, page: 2 });

      expect(mockBooksRepository.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          offset: 10,
        }),
      );
      expect(result.meta.totalPages).toBe(2);
    });
  });

  describe('findOne', () => {
    it('should return a book by id', async () => {
      const mockBook = BookFactory.create();
      mockBooksRepository.findByPk.mockResolvedValue(mockBook as Book);

      const result = await service.findOne(mockBook.id!);

      expect(mockBooksRepository.findByPk).toHaveBeenCalledWith(mockBook.id);
      expect(result).toEqual(mockBook);
    });

    it('should throw NotFoundException if book not found', async () => {
      mockBooksRepository.findByPk.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const updateBookDto: UpdateBookDto = {
      titulo: 'Updated Book',
      precio: 3000,
    };

    it('should update a book', async () => {
      const originalBook = BookFactory.create();
      const updatedBook = { ...originalBook, ...updateBookDto };
      const bookInstance = {
        ...updatedBook,
        update: jest.fn().mockImplementation(async function(this: any, data: any) {
          Object.assign(this, data);
          return this;
        }),
      };
      mockBooksRepository.findByPk.mockResolvedValue(bookInstance as unknown as Book);

      const result = await service.update(originalBook.id!, updateBookDto);

      expect(mockBooksRepository.findByPk).toHaveBeenCalledWith(originalBook.id);
      expect(bookInstance.update).toHaveBeenCalledWith(updateBookDto);
      expect(result.titulo).toEqual(updateBookDto.titulo);
      expect(result.precio).toEqual(updateBookDto.precio);
    });

    it('should throw NotFoundException if book not found', async () => {
      mockBooksRepository.findByPk.mockResolvedValue(null);

      await expect(
        service.update('non-existent-id', updateBookDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should soft delete a book', async () => {
      const mockBook = BookFactory.create();
      const bookInstance = createMockInstance(mockBook);
      mockBooksRepository.findByPk.mockResolvedValue(bookInstance as unknown as Book);

      await service.remove(mockBook.id!);

      expect(mockBooksRepository.findByPk).toHaveBeenCalledWith(mockBook.id);
      expect(bookInstance.destroy).toHaveBeenCalled();
    });

    it('should throw NotFoundException if book not found', async () => {
      mockBooksRepository.findByPk.mockResolvedValue(null);

      await expect(service.remove('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('restore', () => {
    it('should restore a soft deleted book', async () => {
      const deletedBook = BookFactory.createDeleted();
      const bookInstance = {
        ...deletedBook,
        restore: jest.fn().mockImplementation(async function(this: any) {
          this.deletedAt = null;
          return this;
        }),
      };
      mockBooksRepository.findByPk.mockResolvedValue(bookInstance as unknown as Book);

      const result = await service.restore(deletedBook.id!);

      expect(mockBooksRepository.findByPk).toHaveBeenCalledWith(deletedBook.id, {
        paranoid: false,
      });
      expect(bookInstance.restore).toHaveBeenCalled();
      expect(result.deletedAt).toBeNull();
    });

    it('should throw NotFoundException if book not found', async () => {
      mockBooksRepository.findByPk.mockResolvedValue(null);

      await expect(service.restore('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException if book is not deleted', async () => {
      const activeBook = BookFactory.create();
      mockBooksRepository.findByPk.mockResolvedValue(activeBook as Book);

      await expect(service.restore(activeBook.id!)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('exportToCSV', () => {
    it('should export books to CSV format', async () => {
      const books = BookFactory.createMany(3);
      mockBooksRepository.findAll.mockResolvedValue(books as Book[]);

      const result = await service.exportToCSV();

      expect(mockBooksRepository.findAll).toHaveBeenCalled();
      expect(result).toContain('id,titulo,autor,editorial');
      expect(result).toContain('Book 1');
      expect(result).toContain('Test Author');
    });

    it('should return headers only if no books', async () => {
      mockBooksRepository.findAll.mockResolvedValue([]);

      const result = await service.exportToCSV();

      expect(result).toContain('id,titulo,autor');
      expect(result.split('\n').length).toBe(2);
    });
  });

  describe('getUniqueGenres', () => {
    it('should return unique genres sorted', async () => {
      const books = [
        { genero: 'Fiction' },
        { genero: 'Non-Fiction' },
        { genero: 'Adventure' },
      ];
      mockBooksRepository.findAll.mockResolvedValue(books as Book[]);

      const result = await service.getUniqueGenres();

      expect(mockBooksRepository.findAll).toHaveBeenCalledWith({
        attributes: ['genero'],
        group: ['genero'],
      });
      expect(result).toEqual(['Adventure', 'Fiction', 'Non-Fiction']);
    });
  });
});
