import { of, throwError } from 'rxjs';
import { ExecutionContext, CallHandler } from '@nestjs/common';
import { LoggingInterceptor } from './logging.interceptor';

describe('LoggingInterceptor', () => {
  let interceptor: LoggingInterceptor;
  let mockLogger: any;

  beforeEach(() => {
    mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
    };
    interceptor = new LoggingInterceptor();
    (interceptor as any).logger = mockLogger;
  });

  const createMockExecutionContext = (
    method: string,
    url: string,
  ): ExecutionContext => {
    return {
      getClass: jest.fn().mockReturnValue({ name: 'TestController' }),
      getHandler: jest.fn().mockReturnValue({ name: 'testMethod' }),
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue({
          method,
          url,
        }),
      }),
    } as unknown as ExecutionContext;
  };

  it('should be defined', () => {
    expect(interceptor).toBeDefined();
  });

  it('should log request and response', (done) => {
    const context = createMockExecutionContext('GET', '/test');
    const mockCallHandler: CallHandler = {
      handle: () => of({ data: 'test' }),
    };

    interceptor.intercept(context, mockCallHandler).subscribe({
      next: (result) => {
        expect(mockLogger.log).toHaveBeenCalled();
        expect(result).toEqual({ data: 'test' });
        done();
      },
    });
  });

  it('should log request method and URL', (done) => {
    const context = createMockExecutionContext('POST', '/api/books');
    const mockCallHandler: CallHandler = {
      handle: () => of({ data: 'test' }),
    };

    interceptor.intercept(context, mockCallHandler).subscribe({
      next: () => {
        const logCalls = mockLogger.log.mock.calls;
        const logMessage = logCalls[0][0];
        expect(logMessage).toContain('POST');
        expect(logMessage).toContain('/api/books');
        done();
      },
    });
  });

  it('should log execution time', (done) => {
    const context = createMockExecutionContext('GET', '/test');
    const mockCallHandler: CallHandler = {
      handle: () => of({ data: 'test' }),
    };

    interceptor.intercept(context, mockCallHandler).subscribe({
      next: () => {
        const logCalls = mockLogger.log.mock.calls;
        expect(logCalls.length).toBeGreaterThan(0);
        const lastLog = logCalls[logCalls.length - 1][0];
        expect(lastLog).toContain('ms');
        done();
      },
    });
  });

  it('should log controller and handler names', (done) => {
    const context = createMockExecutionContext('GET', '/test');
    const mockCallHandler: CallHandler = {
      handle: () => of({ data: 'test' }),
    };

    interceptor.intercept(context, mockCallHandler).subscribe({
      next: () => {
        const logCalls = mockLogger.log.mock.calls;
        const logMessage = logCalls[0][0];
        expect(logMessage).toContain('TestController');
        expect(logMessage).toContain('testMethod');
        done();
      },
    });
  });

  it('should handle errors', (done) => {
    const context = createMockExecutionContext('GET', '/test');
    const mockCallHandler: CallHandler = {
      handle: () => throwError(() => new Error('Test error')),
    };

    interceptor.intercept(context, mockCallHandler).subscribe({
      error: (error) => {
        expect(error.message).toBe('Test error');
        done();
      },
    });
  });
});
