import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { AllExceptionsFilter } from './http-exception.filter';

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;
  let mockGetResponse: jest.Mock;
  let mockGetRequest: jest.Mock;
  let mockHttpArgumentsHost: jest.Mock;

  beforeEach(() => {
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    mockGetResponse = jest.fn().mockReturnValue({
      status: mockStatus,
    });
    mockGetRequest = jest.fn().mockReturnValue({
      url: '/test',
      method: 'GET',
    });
    mockHttpArgumentsHost = jest.fn().mockReturnValue({
      getResponse: mockGetResponse,
      getRequest: mockGetRequest,
    });

    filter = new AllExceptionsFilter();
  });

  it('should be defined', () => {
    expect(filter).toBeDefined();
  });

  describe('catch', () => {
    it('should handle HttpException with message string', () => {
      const exception = new HttpException('Test error', HttpStatus.BAD_REQUEST);
      const host: ArgumentsHost = {
        switchToHttp: mockHttpArgumentsHost,
      } as any;

      filter.catch(exception, host);

      expect(mockStatus).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
      expect(mockJson).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: HttpStatus.BAD_REQUEST,
          timestamp: expect.any(String),
          path: '/test',
          method: 'GET',
          message: 'Test error',
          error: expect.any(String),
        }),
      );
    });

    it('should handle HttpException with response object', () => {
      const exception = new HttpException(
        {
          message: 'Validation failed',
          error: 'Bad Request',
        },
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
      const host: ArgumentsHost = {
        switchToHttp: mockHttpArgumentsHost,
      } as any;

      filter.catch(exception, host);

      expect(mockStatus).toHaveBeenCalledWith(
        HttpStatus.UNPROCESSABLE_ENTITY,
      );
      expect(mockJson).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
          message: 'Validation failed',
          error: 'Bad Request',
        }),
      );
    });

    it('should handle HttpException with array of messages', () => {
      const exception = new HttpException(
        {
          message: ['Error 1', 'Error 2'],
        },
        HttpStatus.BAD_REQUEST,
      );
      const host: ArgumentsHost = {
        switchToHttp: mockHttpArgumentsHost,
      } as any;

      filter.catch(exception, host);

      expect(mockJson).toHaveBeenCalledWith(
        expect.objectContaining({
          message: ['Error 1', 'Error 2'],
        }),
      );
    });

    it('should include timestamp in ISO format', () => {
      const exception = new HttpException('Test', HttpStatus.BAD_REQUEST);
      const host: ArgumentsHost = {
        switchToHttp: mockHttpArgumentsHost,
      } as any;

      filter.catch(exception, host);

      const callArgs = mockJson.mock.calls[0][0];
      expect(callArgs.timestamp).toBeDefined();
      expect(() => new Date(callArgs.timestamp)).not.toThrow();
    });

    it('should include request path and method', () => {
      mockGetRequest.mockReturnValue({
        url: '/api/books',
        method: 'POST',
      });

      const exception = new HttpException('Test', HttpStatus.BAD_REQUEST);
      const host: ArgumentsHost = {
        switchToHttp: mockHttpArgumentsHost,
      } as any;

      filter.catch(exception, host);

      expect(mockJson).toHaveBeenCalledWith(
        expect.objectContaining({
          path: '/api/books',
          method: 'POST',
        }),
      );
    });
  });
});
