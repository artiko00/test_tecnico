import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { FilterBooksDto, SortOrder } from './dto/filter-books.dto';
import type { Response } from 'express';

describe('BooksController', () => {
  let controller: BooksController;
  let booksService: BooksService;

  const mockBooksService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
    restore: jest.fn(),
    exportToCSV: jest.fn(),
    getUniqueGenres: jest.fn(),
    getUniqueEditorials: jest.fn(),
    getUniqueAuthors: jest.fn(),
  };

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
  };

  const mockPaginatedBooks = {
    data: [mockBook],
    meta: {
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [
        {
          provide: BooksService,
          useValue: mockBooksService,
        },
      ],
    }).compile();

    controller = module.get<BooksController>(BooksController);
    booksService = module.get<BooksService>(BooksService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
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
      mockBooksService.create.mockResolvedValue(mockBook);

      const result = await controller.create(createBookDto);

      expect(booksService.create).toHaveBeenCalledWith(createBookDto);
      expect(result).toEqual(mockBook);
    });
  });

  describe('findAll', () => {
    const filterDto: FilterBooksDto = {
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: SortOrder.DESC,
    };

    it('should return paginated books', async () => {
      mockBooksService.findAll.mockResolvedValue(mockPaginatedBooks);

      const result = await controller.findAll(filterDto);

      expect(booksService.findAll).toHaveBeenCalledWith(filterDto);
      expect(result).toEqual(mockPaginatedBooks);
    });

    it('should pass filters to service', async () => {
      const filtersWithGenre = { ...filterDto, genero: 'Fiction' };
      mockBooksService.findAll.mockResolvedValue(mockPaginatedBooks);

      await controller.findAll(filtersWithGenre);

      expect(booksService.findAll).toHaveBeenCalledWith(filtersWithGenre);
    });
  });

  describe('exportCSV', () => {
    it('should export books to CSV', async () => {
      const csvContent = 'id,titulo,autor\n123,Test Book,Test Author';
      mockBooksService.exportToCSV.mockResolvedValue(csvContent);

      const mockResponse = {
        header: jest.fn(),
        send: jest.fn(),
      } as unknown as Response;

      await controller.exportCSV(mockResponse);

      expect(booksService.exportToCSV).toHaveBeenCalled();
      expect(mockResponse.header).toHaveBeenCalledWith(
        'Content-Type',
        'text/csv',
      );
      expect(mockResponse.header).toHaveBeenCalledWith(
        'Content-Disposition',
        'attachment; filename=books.csv',
      );
      expect(mockResponse.send).toHaveBeenCalledWith(csvContent);
    });
  });

  describe('getGenres', () => {
    it('should return list of unique genres', async () => {
      const genres = ['Fiction', 'Non-Fiction', 'Adventure'];
      mockBooksService.getUniqueGenres.mockResolvedValue(genres);

      const result = await controller.getGenres();

      expect(booksService.getUniqueGenres).toHaveBeenCalled();
      expect(result).toEqual(genres);
    });
  });

  describe('getEditorials', () => {
    it('should return list of unique editorials', async () => {
      const editorials = ['Editorial A', 'Editorial B'];
      mockBooksService.getUniqueEditorials.mockResolvedValue(editorials);

      const result = await controller.getEditorials();

      expect(booksService.getUniqueEditorials).toHaveBeenCalled();
      expect(result).toEqual(editorials);
    });
  });

  describe('getAuthors', () => {
    it('should return list of unique authors', async () => {
      const authors = ['Author A', 'Author B'];
      mockBooksService.getUniqueAuthors.mockResolvedValue(authors);

      const result = await controller.getAuthors();

      expect(booksService.getUniqueAuthors).toHaveBeenCalled();
      expect(result).toEqual(authors);
    });
  });

  describe('findOne', () => {
    it('should return a book by id', async () => {
      mockBooksService.findOne.mockResolvedValue(mockBook);

      const result = await controller.findOne(mockBook.id);

      expect(booksService.findOne).toHaveBeenCalledWith(mockBook.id);
      expect(result).toEqual(mockBook);
    });
  });

  describe('update', () => {
    const updateBookDto: UpdateBookDto = {
      titulo: 'Updated Book',
      precio: 3000,
    };

    it('should update a book', async () => {
      const updatedBook = { ...mockBook, ...updateBookDto };
      mockBooksService.update.mockResolvedValue(updatedBook);

      const result = await controller.update(mockBook.id, updateBookDto);

      expect(booksService.update).toHaveBeenCalledWith(
        mockBook.id,
        updateBookDto,
      );
      expect(result).toEqual(updatedBook);
    });
  });

  describe('remove', () => {
    it('should soft delete a book', async () => {
      mockBooksService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(mockBook.id);

      expect(booksService.remove).toHaveBeenCalledWith(mockBook.id);
      expect(result).toEqual({ message: 'Libro eliminado exitosamente' });
    });
  });

  describe('restore', () => {
    it('should restore a soft deleted book', async () => {
      const restoredBook = { ...mockBook };
      mockBooksService.restore.mockResolvedValue(restoredBook);

      const result = await controller.restore(mockBook.id);

      expect(booksService.restore).toHaveBeenCalledWith(mockBook.id);
      expect(result).toEqual(restoredBook);
    });
  });

  describe('uploadImage', () => {
    const mockFile = {
      filename: 'book-123456.jpg',
      originalname: 'test.jpg',
      mimetype: 'image/jpeg',
      size: 1024,
    } as Express.Multer.File;

    it('should upload image and update book', async () => {
      const bookWithImage = {
        ...mockBook,
        imagen_url: '/uploads/book-123456.jpg',
      };
      mockBooksService.update.mockResolvedValue(bookWithImage);

      const result = await controller.uploadImage(mockBook.id, mockFile);

      expect(booksService.update).toHaveBeenCalledWith(mockBook.id, {
        imagen_url: '/uploads/book-123456.jpg',
      });
      expect(result).toEqual({
        message: 'Imagen subida exitosamente',
        imagen_url: '/uploads/book-123456.jpg',
      });
    });

    it('should throw BadRequestException if no file provided', async () => {
      await expect(
        controller.uploadImage(mockBook.id, null as any),
      ).rejects.toThrow(BadRequestException);
      await expect(
        controller.uploadImage(mockBook.id, null as any),
      ).rejects.toThrow('No se proporcionó ningún archivo');
    });

    it('should throw BadRequestException if file is undefined', async () => {
      await expect(
        controller.uploadImage(mockBook.id, undefined as any),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
