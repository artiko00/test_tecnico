import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDebounce } from './useDebounce';

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  it('should return initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('initial', 500));

    expect(result.current).toBe('initial');
  });

  it('should debounce value changes with default delay', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: 'initial' } }
    );

    expect(result.current).toBe('initial');

    // Cambiar el valor
    rerender({ value: 'updated' });

    // El valor no debe cambiar inmediatamente
    expect(result.current).toBe('initial');

    // Avanzar el tiempo por debajo del delay
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(result.current).toBe('initial');

    // Avanzar el tiempo hasta completar el delay
    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(result.current).toBe('updated');
  });

  it('should debounce value changes with custom delay', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 1000 } }
    );

    expect(result.current).toBe('initial');

    rerender({ value: 'updated', delay: 1000 });

    // No debe cambiar antes del delay
    act(() => {
      vi.advanceTimersByTime(999);
    });
    expect(result.current).toBe('initial');

    // Debe cambiar después del delay
    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(result.current).toBe('updated');
  });

  it('should cancel previous timeout on rapid changes', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: 'first' } }
    );

    // Primer cambio
    rerender({ value: 'second' });
    act(() => {
      vi.advanceTimersByTime(300);
    });

    // Segundo cambio antes de que termine el delay
    rerender({ value: 'third' });
    act(() => {
      vi.advanceTimersByTime(300);
    });

    // El valor aún debe ser el inicial
    expect(result.current).toBe('first');

    // Completar el delay del último cambio
    act(() => {
      vi.advanceTimersByTime(200);
    });

    expect(result.current).toBe('third');
  });

  it('should work with different types (number)', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: 0 } }
    );

    expect(result.current).toBe(0);

    rerender({ value: 42 });
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current).toBe(42);
  });

  it('should work with different types (object)', () => {
    const initialObj = { name: 'John' };
    const updatedObj = { name: 'Jane' };

    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: initialObj } }
    );

    expect(result.current).toBe(initialObj);

    rerender({ value: updatedObj });
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current).toBe(updatedObj);
  });

  it('should cleanup timeout on unmount', () => {
    const { unmount } = renderHook(() => useDebounce('test', 500));

    // Verificar que no haya errores al desmontar
    expect(() => unmount()).not.toThrow();
  });
});
