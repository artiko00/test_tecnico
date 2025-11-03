import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { BooksService } from './books.service';
import { Book } from './entities/book.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { FilterBooksDto, SortOrder } from './dto/filter-books.dto';

describe('BooksService', () => {
  let service: BooksService;
  let mockBooksRepository: any;

  const mockBook = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    titulo: 'Test Book',
    autor: 'Test Author',
    editorial: 'Test Editorial',
    precio: 1000,
    disponibilidad: true,
    genero: 'Fiction',
    imagen_url: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    update: jest.fn(),
    destroy: jest.fn(),
    restore: jest.fn(),
  };

  beforeEach(async () => {
    mockBooksRepository = {
      create: jest.fn(),
      findAndCountAll: jest.fn(),
      findByPk: jest.fn(),
      findAll: jest.fn(),
    };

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
      mockBooksRepository.create.mockResolvedValue(mockBook);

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
      const books = [mockBook];
      mockBooksRepository.findAndCountAll.mockResolvedValue({
        rows: books,
        count: 1,
      });

      const result = await service.findAll(filters);

      expect(mockBooksRepository.findAndCountAll).toHaveBeenCalledWith({
        where: {},
        order: [['createdAt', 'DESC']],
        limit: 10,
        offset: 0,
      });
      expect(result).toEqual({
        data: books,
        meta: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      });
    });

    it('should filter by genero', async () => {
      const filtersWithGenre = { ...filters, genero: 'Fiction' };
      mockBooksRepository.findAndCountAll.mockResolvedValue({
        rows: [mockBook],
        count: 1,
      });

      await service.findAll(filtersWithGenre);

      expect(mockBooksRepository.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { genero: 'Fiction' },
        }),
      );
    });

    it('should filter by editorial', async () => {
      const filtersWithEditorial = { ...filters, editorial: 'Test Editorial' };
      mockBooksRepository.findAndCountAll.mockResolvedValue({
        rows: [mockBook],
        count: 1,
      });

      await service.findAll(filtersWithEditorial);

      expect(mockBooksRepository.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { editorial: 'Test Editorial' },
        }),
      );
    });

    it('should filter by autor', async () => {
      const filtersWithAutor = { ...filters, autor: 'Test Author' };
      mockBooksRepository.findAndCountAll.mockResolvedValue({
        rows: [mockBook],
        count: 1,
      });

      await service.findAll(filtersWithAutor);

      expect(mockBooksRepository.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { autor: 'Test Author' },
        }),
      );
    });

    it('should filter by disponibilidad', async () => {
      const filtersWithDisponibilidad = { ...filters, disponibilidad: true };
      mockBooksRepository.findAndCountAll.mockResolvedValue({
        rows: [mockBook],
        count: 1,
      });

      await service.findAll(filtersWithDisponibilidad);

      expect(mockBooksRepository.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { disponibilidad: true },
        }),
      );
    });

    it('should search by text', async () => {
      const filtersWithSearch = { ...filters, search: 'test' };
      mockBooksRepository.findAndCountAll.mockResolvedValue({
        rows: [mockBook],
        count: 1,
      });

      await service.findAll(filtersWithSearch);

      expect(mockBooksRepository.findAndCountAll).toHaveBeenCalled();
    });

    it('should handle pagination correctly', async () => {
      const page2Filters = { ...filters, page: 2 };
      mockBooksRepository.findAndCountAll.mockResolvedValue({
        rows: [],
        count: 15,
      });

      const result = await service.findAll(page2Filters);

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
      mockBooksRepository.findByPk.mockResolvedValue(mockBook);

      const result = await service.findOne(mockBook.id);

      expect(mockBooksRepository.findByPk).toHaveBeenCalledWith(mockBook.id);
      expect(result).toEqual(mockBook);
    });

    it('should throw NotFoundException if book not found', async () => {
      mockBooksRepository.findByPk.mockResolvedValue(null);

      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findOne('non-existent-id')).rejects.toThrow(
        'Libro con ID non-existent-id no encontrado',
      );
    });
  });

  describe('update', () => {
    const updateBookDto: UpdateBookDto = {
      titulo: 'Updated Book',
      precio: 3000,
    };

    it('should update a book', async () => {
      const updatedBookData = { ...mockBook, ...updateBookDto };
      const bookInstance = {
        ...mockBook,
        update: jest.fn().mockImplementation(async (data) => {
          Object.assign(bookInstance, data);
          return bookInstance;
        }),
      };
      mockBooksRepository.findByPk.mockResolvedValue(bookInstance);

      const result = await service.update(mockBook.id, updateBookDto);

      expect(mockBooksRepository.findByPk).toHaveBeenCalledWith(mockBook.id);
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
      mockBooksRepository.findByPk.mockResolvedValue(mockBook);
      mockBook.destroy.mockResolvedValue(undefined);

      await service.remove(mockBook.id);

      expect(mockBooksRepository.findByPk).toHaveBeenCalledWith(mockBook.id);
      expect(mockBook.destroy).toHaveBeenCalled();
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
      const deletedBookInstance = {
        ...mockBook,
        deletedAt: new Date(),
        restore: jest.fn().mockImplementation(async () => {
          deletedBookInstance.deletedAt = null;
          return deletedBookInstance;
        }),
      };
      mockBooksRepository.findByPk.mockResolvedValue(deletedBookInstance);

      const result = await service.restore(mockBook.id);

      expect(mockBooksRepository.findByPk).toHaveBeenCalledWith(mockBook.id, {
        paranoid: false,
      });
      expect(deletedBookInstance.restore).toHaveBeenCalled();
      expect(result.deletedAt).toBeNull();
    });

    it('should throw NotFoundException if book not found', async () => {
      mockBooksRepository.findByPk.mockResolvedValue(null);

      await expect(service.restore('non-existent-id')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException if book is not deleted', async () => {
      mockBooksRepository.findByPk.mockResolvedValue(mockBook);

      await expect(service.restore(mockBook.id)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.restore(mockBook.id)).rejects.toThrow(
        'no está eliminado',
      );
    });
  });

  describe('exportToCSV', () => {
    it('should export books to CSV format', async () => {
      mockBooksRepository.findAll.mockResolvedValue([mockBook]);

      const result = await service.exportToCSV();

      expect(mockBooksRepository.findAll).toHaveBeenCalled();
      expect(result).toContain('id,titulo,autor,editorial');
      expect(result).toContain('Test Book');
      expect(result).toContain('Test Author');
    });

    it('should return headers only if no books', async () => {
      mockBooksRepository.findAll.mockResolvedValue([]);

      const result = await service.exportToCSV();

      expect(result).toContain('id,titulo,autor');
      expect(result.split('\n').length).toBe(2); // Header + empty line
    });
  });

  describe('getUniqueGenres', () => {
    it('should return unique genres sorted', async () => {
      const books = [
        { genero: 'Fiction' },
        { genero: 'Non-Fiction' },
        { genero: 'Adventure' },
      ];
      mockBooksRepository.findAll.mockResolvedValue(books);

      const result = await service.getUniqueGenres();

      expect(mockBooksRepository.findAll).toHaveBeenCalledWith({
        attributes: ['genero'],
        group: ['genero'],
      });
      expect(result).toEqual(['Adventure', 'Fiction', 'Non-Fiction']);
    });
  });

  describe('getUniqueEditorials', () => {
    it('should return unique editorials sorted', async () => {
      const books = [
        { editorial: 'Editorial A' },
        { editorial: 'Editorial C' },
        { editorial: 'Editorial B' },
      ];
      mockBooksRepository.findAll.mockResolvedValue(books);

      const result = await service.getUniqueEditorials();

      expect(result).toEqual(['Editorial A', 'Editorial B', 'Editorial C']);
    });
  });

  describe('getUniqueAuthors', () => {
    it('should return unique authors sorted', async () => {
      const books = [
        { autor: 'Author Z' },
        { autor: 'Author A' },
        { autor: 'Author M' },
      ];
      mockBooksRepository.findAll.mockResolvedValue(books);

      const result = await service.getUniqueAuthors();

      expect(result).toEqual(['Author A', 'Author M', 'Author Z']);
    });
  });
});
