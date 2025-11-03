import { test, expect } from '@playwright/test';

/**
 * Tests E2E con Playwright - CRUD de Libros
 *
 * Valida las operaciones de crear, leer, actualizar y eliminar libros
 * contra el backend real.
 */

test.describe('CRUD de Libros E2E - Integración Real', () => {

  // Helper para hacer login antes de cada test
  test.beforeEach(async ({ page }) => {
    await page.goto('/');

    // Login
    await page.locator('input[id="email"]').fill('admin@cmpc.com');
    await page.locator('input[id="password"]').fill('password123');
    await page.locator('button[type="submit"]').click();

    // Esperar que cargue la página de libros
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });
  });

  test('debe mostrar el listado de libros', async ({ page }) => {
    // Esperar que se carguen los libros
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Verificar que hay al menos un libro
    const rows = page.locator('table tbody tr');
    await expect(rows.first()).toBeVisible();

    // Verificar encabezados de la tabla
    await expect(page.locator('th:has-text("Título")')).toBeVisible();
    await expect(page.locator('th:has-text("Autor")')).toBeVisible();
    await expect(page.locator('th:has-text("Editorial")')).toBeVisible();
    await expect(page.locator('th:has-text("Precio")')).toBeVisible();
    await expect(page.locator('th:has-text("Disponible")')).toBeVisible();
  });

  test('debe crear un nuevo libro exitosamente', async ({ page }) => {
    // Click en botón "Nuevo Libro"
    await page.locator('button:has-text("Nuevo Libro")').click();

    // Esperar formulario
    await expect(page.locator('h3')).toContainText('Nuevo Libro');

    // Generar datos únicos para el test
    const timestamp = Date.now();
    const titulo = `Libro Test Playwright ${timestamp}`;

    // Llenar formulario
    await page.locator('#titulo').fill(titulo);
    await page.locator('#autor').fill('Autor Test Playwright');
    await page.locator('#editorial').fill('Editorial Test');
    await page.locator('#precio').fill('25000');
    await page.locator('#genero').fill('Test');
    await page.locator('#disponibilidad').check();

    // Hacer click en crear
    await page.locator('button[type="submit"]:has-text("Crear")').click();

    // Esperar alert de éxito
    page.once('dialog', dialog => {
      expect(dialog.message()).toContain('exitosamente');
      dialog.accept();
    });

    // Esperar volver al listado
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // Verificar que el libro aparece en el listado
    await expect(page.locator(`text=${titulo}`)).toBeVisible({ timeout: 5000 });
  });

  test('debe validar campos obligatorios al crear libro', async ({ page }) => {
    // Click en botón "Nuevo Libro"
    await page.locator('button:has-text("Nuevo Libro")').click();

    // Esperar formulario
    await expect(page.locator('h3')).toContainText('Nuevo Libro');

    // Intentar crear sin llenar campos
    await page.locator('button[type="submit"]:has-text("Crear")').click();

    // Verificar que seguimos en el formulario (no se envió)
    await expect(page.locator('h3')).toContainText('Nuevo Libro');
  });

  test('debe validar precio mínimo', async ({ page }) => {
    // Click en botón "Nuevo Libro"
    await page.locator('button:has-text("Nuevo Libro")').click();

    // Llenar formulario con precio negativo
    await page.locator('#titulo').fill('Test');
    await page.locator('#autor').fill('Test');
    await page.locator('#editorial').fill('Test');
    await page.locator('#precio').fill('-100');
    await page.locator('#genero').fill('Test');

    // Intentar crear
    await page.locator('button[type="submit"]:has-text("Crear")').click();

    // Debe mostrar error de validación o permanecer en el formulario
    await expect(page.locator('h3')).toContainText('Nuevo Libro');
  });

  test('debe editar un libro existente', async ({ page }) => {
    // Esperar que se carguen los libros
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Obtener el primer libro de la lista
    const firstRow = page.locator('table tbody tr').first();
    const originalTitle = await firstRow.locator('td').first().textContent();

    // Click en botón "Editar" del primer libro
    await firstRow.locator('button:has-text("Editar")').click();

    // Esperar formulario de edición
    await expect(page.locator('h3')).toContainText('Editar Libro');

    // Verificar que los campos se cargaron
    const tituloInput = page.locator('#titulo');
    await expect(tituloInput).toHaveValue(originalTitle || '');

    // Modificar el precio
    await page.locator('#precio').fill('35000');

    // Guardar cambios
    await page.locator('button[type="submit"]:has-text("Actualizar")').click();

    // Esperar alert de éxito
    page.once('dialog', dialog => {
      expect(dialog.message()).toContain('actualizado exitosamente');
      dialog.accept();
    });

    // Esperar volver al listado
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // Verificar que el libro sigue en el listado
    await expect(page.locator(`text=${originalTitle}`)).toBeVisible();
  });

  test('debe cancelar edición de libro', async ({ page }) => {
    // Esperar que se carguen los libros
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    // Click en botón "Editar" del primer libro
    await page.locator('table tbody tr').first().locator('button:has-text("Editar")').click();

    // Esperar formulario de edición
    await expect(page.locator('h3')).toContainText('Editar Libro');

    // Click en cancelar
    await page.locator('button:has-text("Cancelar")').click();

    // Verificar que volvemos al listado
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros');
  });

  test('debe eliminar un libro con confirmación', async ({ page }) => {
    // Primero crear un libro para eliminar
    await page.locator('button:has-text("Nuevo Libro")').click();

    const timestamp = Date.now();
    const titulo = `Libro a Eliminar ${timestamp}`;

    await page.locator('#titulo').fill(titulo);
    await page.locator('#autor').fill('Autor Test');
    await page.locator('#editorial').fill('Editorial Test');
    await page.locator('#precio').fill('10000');
    await page.locator('#genero').fill('Test');

    await page.locator('button[type="submit"]:has-text("Crear")').click();

    // Aceptar alert de creación
    page.once('dialog', dialog => dialog.accept());

    // Esperar volver al listado
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // Buscar el libro que acabamos de crear
    const bookRow = page.locator(`tr:has-text("${titulo}")`);
    await expect(bookRow).toBeVisible({ timeout: 5000 });

    // Configurar handler para los diálogos
    page.on('dialog', async dialog => {
      if (dialog.message().includes('eliminar')) {
        await dialog.accept(); // Confirmar eliminación
      } else {
        await dialog.accept(); // Aceptar mensaje de éxito
      }
    });

    // Click en eliminar
    await bookRow.locator('button:has-text("Eliminar")').click();

    // Esperar un momento para que se elimine
    await page.waitForTimeout(1000);

    // Verificar que el libro ya no aparece
    await expect(page.locator(`text=${titulo}`)).not.toBeVisible();
  });

  test('debe cancelar eliminación de libro', async ({ page }) => {
    // Esperar que se carguen los libros
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    const firstRow = page.locator('table tbody tr').first();
    const bookTitle = await firstRow.locator('td').first().textContent();

    // Configurar handler para rechazar el diálogo
    page.once('dialog', dialog => {
      expect(dialog.message()).toContain('eliminar');
      dialog.dismiss(); // Cancelar
    });

    // Click en eliminar
    await firstRow.locator('button:has-text("Eliminar")').click();

    // Esperar un momento
    await page.waitForTimeout(500);

    // Verificar que el libro sigue en el listado
    await expect(page.locator(`text=${bookTitle}`)).toBeVisible();
  });

  test('debe mostrar todos los datos del libro en la tabla', async ({ page }) => {
    // Esperar que se carguen los libros
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    const firstRow = page.locator('table tbody tr').first();

    // Verificar que se muestran todos los campos
    const cells = firstRow.locator('td');
    await expect(cells.nth(0)).toBeVisible(); // Título
    await expect(cells.nth(1)).toBeVisible(); // Autor
    await expect(cells.nth(2)).toBeVisible(); // Editorial
    await expect(cells.nth(3)).toBeVisible(); // Precio
    await expect(cells.nth(4)).toBeVisible(); // Disponibilidad
  });
});
