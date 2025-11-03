import { of, throwError, delay } from 'rxjs';
import { ExecutionContext, CallHandler, RequestTimeoutException } from '@nestjs/common';
import { TimeoutInterceptor } from './timeout.interceptor';

describe('TimeoutInterceptor', () => {
  let interceptor: TimeoutInterceptor;

  beforeEach(() => {
    interceptor = new TimeoutInterceptor();
  });

  const mockExecutionContext = {} as ExecutionContext;

  it('should be defined', () => {
    expect(interceptor).toBeDefined();
  });

  it('should pass through if response is within timeout', (done) => {
    const mockCallHandler: CallHandler = {
      handle: () => of({ data: 'test' }),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: (result) => {
        expect(result).toEqual({ data: 'test' });
        done();
      },
    });
  });

  it('should throw RequestTimeoutException if response takes too long', (done) => {
    const mockCallHandler: CallHandler = {
      handle: () => of({ data: 'test' }).pipe(delay(6000)), // 6 seconds delay
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      error: (error) => {
        expect(error).toBeInstanceOf(RequestTimeoutException);
        done();
      },
    });
  }, 10000); // Increase test timeout

  it('should pass through errors from handler', (done) => {
    const testError = new Error('Test error');
    const mockCallHandler: CallHandler = {
      handle: () => throwError(() => testError),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      error: (error) => {
        expect(error).toBe(testError);
        done();
      },
    });
  });

  it('should handle immediate responses', (done) => {
    const mockCallHandler: CallHandler = {
      handle: () => of('immediate'),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: (result) => {
        expect(result).toBe('immediate');
        done();
      },
    });
  });

  it('should handle null responses', (done) => {
    const mockCallHandler: CallHandler = {
      handle: () => of(null),
    };

    interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
      next: (result) => {
        expect(result).toBeNull();
        done();
      },
    });
  });
});
