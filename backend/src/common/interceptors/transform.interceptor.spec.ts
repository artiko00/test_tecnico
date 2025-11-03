import { of } from 'rxjs';
import { ExecutionContext, CallHandler } from '@nestjs/common';
import { TransformInterceptor } from './transform.interceptor';

describe('TransformInterceptor', () => {
  let interceptor: TransformInterceptor<any>;

  beforeEach(() => {
    interceptor = new TransformInterceptor();
  });

  it('should be defined', () => {
    expect(interceptor).toBeDefined();
  });

  describe('intercept', () => {
    const mockExecutionContext = {
      switchToHttp: () => ({
        getResponse: () => ({ statusCode: 200 }),
      }),
    } as ExecutionContext;

    it('should wrap response data in standardized format', (done) => {
      const testData = { id: 1, name: 'Test' };
      const mockCallHandler: CallHandler = {
        handle: () => of(testData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            statusCode: 200,
            data: testData,
            timestamp: expect.any(String),
          });
          done();
        },
      });
    });

    it('should handle null data', (done) => {
      const mockCallHandler: CallHandler = {
        handle: () => of(null),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            statusCode: 200,
            data: null,
            timestamp: expect.any(String),
          });
          done();
        },
      });
    });

    it('should handle array data', (done) => {
      const testData = [{ id: 1 }, { id: 2 }];
      const mockCallHandler: CallHandler = {
        handle: () => of(testData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            statusCode: 200,
            data: testData,
            timestamp: expect.any(String),
          });
          done();
        },
      });
    });

    it('should preserve pagination metadata', (done) => {
      const testData = {
        data: [{ id: 1 }],
        meta: { page: 1, total: 100 },
      };
      const mockCallHandler: CallHandler = {
        handle: () => of(testData),
      };

      interceptor.intercept(mockExecutionContext, mockCallHandler).subscribe({
        next: (result) => {
          expect(result).toEqual({
            statusCode: 200,
            data: testData,
            timestamp: expect.any(String),
          });
          done();
        },
      });
    });
  });
});
