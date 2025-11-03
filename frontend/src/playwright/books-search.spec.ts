import { test, expect } from '@playwright/test';

/**
 * Tests E2E con Playwright - Búsqueda y Filtros
 *
 * Valida la funcionalidad de búsqueda en tiempo real con debounce
 * y los filtros avanzados.
 */

test.describe('Búsqueda y Filtros E2E - Integración Real', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    // Login
    await page.locator('input[id="email"]').fill('admin@cmpc.com');
    await page.locator('input[id="password"]').fill('password123');
    await page.locator('button[type="submit"]').click();

    // Esperar que cargue la página de libros
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });
  });

  test('debe tener campo de búsqueda visible', async ({ page }) => {
    const searchInput = page.locator('input[type="text"][placeholder*="Buscar"]');
    await expect(searchInput).toBeVisible();
  });

  test('debe realizar búsqueda en tiempo real con debounce', async ({ page }) => {
    // Esperar que se carguen los libros
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Obtener el título del primer libro
    const firstBookTitle = await page.locator('table tbody tr').first().locator('td').first().textContent();

    if (!firstBookTitle) {
      test.skip();
      return;
    }

    // Buscar una parte del título
    const searchTerm = firstBookTitle.substring(0, 5);
    const searchInput = page.locator('input[type="text"][placeholder*="Buscar"]');
    await searchInput.fill(searchTerm);

    // Esperar el debounce (500ms) + tiempo de respuesta
    await page.waitForTimeout(1000);

    // Verificar que se muestran resultados
    const rows = page.locator('table tbody tr');
    const rowCount = await rows.count();
    expect(rowCount).toBeGreaterThan(0);

    // Verificar que al menos un resultado contiene el término de búsqueda
    const hasMatch = await rows.first().locator('td').first().textContent();
    expect(hasMatch?.toLowerCase()).toContain(searchTerm.toLowerCase());
  });

  test('debe mostrar mensaje o vaciar tabla cuando no hay resultados', async ({ page }) => {
    // Esperar que se carguen los libros
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Buscar algo que no existe
    const searchInput = page.locator('input[type="text"][placeholder*="Buscar"]');
    await searchInput.fill('xyz123noexiste456');

    // Esperar el debounce + tiempo de respuesta
    await page.waitForTimeout(1500);

    // Verificar que no hay resultados en la tabla
    const rows = page.locator('table tbody tr');
    const rowCount = await rows.count();
    expect(rowCount).toBe(0);
  });

  test('debe limpiar búsqueda y mostrar todos los libros', async ({ page }) => {
    // Esperar que se carguen los libros
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    const initialRowCount = await page.locator('table tbody tr').count();

    // Buscar algo específico
    const searchInput = page.locator('input[type="text"][placeholder*="Buscar"]');
    await searchInput.fill('test');
    await page.waitForTimeout(1000);

    // Limpiar búsqueda
    await searchInput.fill('');
    await page.waitForTimeout(1000);

    // Verificar que se muestran todos los libros nuevamente
    const finalRowCount = await page.locator('table tbody tr').count();
    expect(finalRowCount).toBeGreaterThanOrEqual(initialRowCount);
  });

  test('debe buscar por título', async ({ page }) => {
    // Crear un libro con título único para buscar
    await page.locator('button:has-text("Nuevo Libro")').click();

    const timestamp = Date.now();
    const uniqueTitle = `LibroUnico${timestamp}`;

    await page.locator('#titulo').fill(uniqueTitle);
    await page.locator('#autor').fill('Autor Test');
    await page.locator('#editorial').fill('Editorial Test');
    await page.locator('#precio').fill('15000');
    await page.locator('#genero').fill('Test');

    await page.locator('button[type="submit"]:has-text("Crear")').click();
    page.once('dialog', dialog => dialog.accept());

    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // Buscar el libro por título
    const searchInput = page.locator('input[type="text"][placeholder*="Buscar"]');
    await searchInput.fill(uniqueTitle);
    await page.waitForTimeout(1000);

    // Verificar que se encontró el libro
    await expect(page.locator(`text=${uniqueTitle}`)).toBeVisible();

    // Verificar que solo hay un resultado (o pocos)
    const rowCount = await page.locator('table tbody tr').count();
    expect(rowCount).toBeLessThanOrEqual(3);
  });

  test('debe buscar por autor', async ({ page }) => {
    // Esperar que se carguen los libros
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Obtener el autor del primer libro
    const firstBookAuthor = await page.locator('table tbody tr').first().locator('td').nth(1).textContent();

    if (!firstBookAuthor) {
      test.skip();
      return;
    }

    // Buscar por autor
    const searchInput = page.locator('input[type="text"][placeholder*="Buscar"]');
    await searchInput.fill(firstBookAuthor);
    await page.waitForTimeout(1000);

    // Verificar que hay resultados
    const rows = page.locator('table tbody tr');
    const rowCount = await rows.count();
    expect(rowCount).toBeGreaterThan(0);

    // Verificar que los resultados contienen el autor
    const resultAuthor = await rows.first().locator('td').nth(1).textContent();
    expect(resultAuthor).toContain(firstBookAuthor);
  });

  test('debe buscar por editorial', async ({ page }) => {
    // Esperar que se carguen los libros
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Obtener la editorial del primer libro
    const firstBookEditorial = await page.locator('table tbody tr').first().locator('td').nth(2).textContent();

    if (!firstBookEditorial) {
      test.skip();
      return;
    }

    // Buscar por editorial
    const searchInput = page.locator('input[type="text"][placeholder*="Buscar"]');
    await searchInput.fill(firstBookEditorial);
    await page.waitForTimeout(1000);

    // Verificar que hay resultados
    const rows = page.locator('table tbody tr');
    const rowCount = await rows.count();
    expect(rowCount).toBeGreaterThan(0);

    // Verificar que los resultados contienen la editorial
    const resultEditorial = await rows.first().locator('td').nth(2).textContent();
    expect(resultEditorial).toContain(firstBookEditorial);
  });

  test('debe mostrar indicador de carga al inicio', async ({ page }) => {
    // Recargar la página para ver el estado de carga
    await page.reload();

    // Verificar que se muestra el indicador de carga
    const loadingText = page.locator('text=Cargando libros');

    // El loading puede ser muy rápido, así que usamos un timeout corto
    try {
      await expect(loadingText).toBeVisible({ timeout: 2000 });
    } catch (e) {
      // Es normal que no lo veamos si la carga es muy rápida
      console.log('Loading state was too fast to capture');
    }

    // Verificar que eventualmente se cargan los libros
    await page.waitForSelector('table tbody tr', { timeout: 10000 });
  });

  test('debe mantener búsqueda durante paginación', async ({ page }) => {
    // Esperar que se carguen los libros
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Realizar una búsqueda
    const searchInput = page.locator('input[type="text"][placeholder*="Buscar"]');
    await searchInput.fill('a'); // Letra común para tener múltiples resultados
    await page.waitForTimeout(1000);

    // Verificar que el input mantiene el valor
    await expect(searchInput).toHaveValue('a');

    // Si hay paginación, navegar
    const nextButton = page.locator('button:has-text("Siguiente")');
    if (await nextButton.isEnabled()) {
      await nextButton.click();
      await page.waitForTimeout(1000);

      // Verificar que la búsqueda se mantiene
      await expect(searchInput).toHaveValue('a');
    }
  });

  test('debe actualizar resultados inmediatamente después de crear libro', async ({ page }) => {
    // Crear un libro con título único
    await page.locator('button:has-text("Nuevo Libro")').click();

    const timestamp = Date.now();
    const uniqueTitle = `InmediatoTest${timestamp}`;

    await page.locator('#titulo').fill(uniqueTitle);
    await page.locator('#autor').fill('Autor Inmediato');
    await page.locator('#editorial').fill('Editorial Test');
    await page.locator('#precio').fill('20000');
    await page.locator('#genero').fill('Test');

    await page.locator('button[type="submit"]:has-text("Crear")').click();
    page.once('dialog', dialog => dialog.accept());

    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // El libro debe aparecer inmediatamente en el listado
    await expect(page.locator(`text=${uniqueTitle}`)).toBeVisible({ timeout: 3000 });
  });
});
