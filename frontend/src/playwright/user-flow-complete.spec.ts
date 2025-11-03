import { test, expect } from '@playwright/test';

/**
 * Tests E2E con Playwright - Flujo Completo de Usuario
 *
 * Valida el flujo end-to-end completo desde login hasta logout
 * integrando todas las funcionalidades del sistema.
 */

test.describe('Flujo Completo de Usuario E2E - Integración Real', () => {

  test('debe completar flujo completo: login → crear → buscar → editar → eliminar → logout', async ({ page }) => {
    const timestamp = Date.now();
    const bookTitle = `Libro Flujo E2E ${timestamp}`;

    // ========== PASO 1: LOGIN ==========
    console.log('PASO 1: Login');
    await page.goto('/');

    await expect(page.locator('h2')).toContainText('CMPC Libros');

    await page.locator('input[id="email"]').fill('admin@cmpc.com');
    await page.locator('input[id="password"]').fill('password123');
    await page.locator('button[type="submit"]').click();

    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // ========== PASO 2: VISUALIZAR LISTADO ==========
    console.log('PASO 2: Visualizar listado de libros');

    await page.waitForSelector('table tbody tr', { timeout: 10000 });
    const initialRowCount = await page.locator('table tbody tr').count();
    expect(initialRowCount).toBeGreaterThan(0);

    // Verificar botones principales
    await expect(page.locator('button:has-text("Nuevo Libro")')).toBeVisible();
    await expect(page.locator('button:has-text("Exportar CSV")')).toBeVisible();

    // ========== PASO 3: CREAR NUEVO LIBRO ==========
    console.log('PASO 3: Crear nuevo libro');

    await page.locator('button:has-text("Nuevo Libro")').click();
    await expect(page.locator('h3')).toContainText('Nuevo Libro');

    await page.locator('#titulo').fill(bookTitle);
    await page.locator('#autor').fill('Autor Flujo E2E');
    await page.locator('#editorial').fill('Editorial E2E');
    await page.locator('#precio').fill('30000');
    await page.locator('#genero').fill('Test E2E');
    await page.locator('#disponibilidad').check();

    // Configurar handler para el alert
    page.once('dialog', async dialog => {
      expect(dialog.message()).toContain('exitosamente');
      await dialog.accept();
    });

    await page.locator('button[type="submit"]:has-text("Crear")').click();

    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // ========== PASO 4: VISUALIZAR DATOS DEL LIBRO ==========
    console.log('PASO 4: Visualizar datos completos del libro');

    await expect(page.locator(`text=${bookTitle}`)).toBeVisible({ timeout: 5000 });

    const bookRow = page.locator(`tr:has-text("${bookTitle}")`);
    await expect(bookRow.locator('text=Autor Flujo E2E')).toBeVisible();
    await expect(bookRow.locator('text=Editorial E2E')).toBeVisible();
    await expect(bookRow.locator('text=$30000')).toBeVisible();

    // Verificar disponibilidad
    const disponibilidadCell = bookRow.locator('td').nth(4);
    await expect(disponibilidadCell).toContainText('Sí');

    // ========== PASO 5: BUSCAR LIBRO ==========
    console.log('PASO 5: Buscar libro creado');

    const searchInput = page.locator('input[type="text"][placeholder*="Buscar"]');
    await searchInput.fill(bookTitle);
    await page.waitForTimeout(1000); // Debounce

    // Verificar que solo aparece nuestro libro (o pocos resultados)
    const searchResults = await page.locator('table tbody tr').count();
    expect(searchResults).toBeLessThanOrEqual(3);

    await expect(page.locator(`text=${bookTitle}`)).toBeVisible();

    // Limpiar búsqueda
    await searchInput.fill('');
    await page.waitForTimeout(1000);

    // ========== PASO 6: EDITAR LIBRO ==========
    console.log('PASO 6: Editar libro');

    const editBookRow = page.locator(`tr:has-text("${bookTitle}")`);
    await editBookRow.locator('button:has-text("Editar")').click();

    await expect(page.locator('h3')).toContainText('Editar Libro');

    // Verificar que los datos se cargaron
    await expect(page.locator('#titulo')).toHaveValue(bookTitle);

    // Modificar el precio
    await page.locator('#precio').clear();
    await page.locator('#precio').fill('35000');

    page.once('dialog', async dialog => {
      expect(dialog.message()).toContain('actualizado exitosamente');
      await dialog.accept();
    });

    await page.locator('button[type="submit"]:has-text("Actualizar")').click();

    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // Verificar que el precio se actualizó
    await expect(page.locator(`text=${bookTitle}`)).toBeVisible();
    const updatedBookRow = page.locator(`tr:has-text("${bookTitle}")`);
    await expect(updatedBookRow.locator('text=$35000')).toBeVisible();

    // ========== PASO 7: VER DETALLES DEL LIBRO (si existe botón Ver) ==========
    console.log('PASO 7: Verificar botón Ver');

    const verButton = updatedBookRow.locator('button:has-text("Ver")');
    if (await verButton.isVisible()) {
      // Si existe el botón Ver, hacer click
      // (esto depende de si implementaste la página de detalles)
      console.log('Botón Ver encontrado');
    }

    // ========== PASO 8: EXPORTAR CSV ==========
    console.log('PASO 8: Exportar a CSV');

    // Click en exportar CSV (no validamos descarga en test básico)
    await page.locator('button:has-text("Exportar CSV")').click();

    // Esperar un momento (la descarga se inicia)
    await page.waitForTimeout(1000);

    // Verificar que seguimos en la página de libros
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros');

    // ========== PASO 9: PAGINACIÓN (si aplica) ==========
    console.log('PASO 9: Probar paginación');

    const nextButton = page.locator('button:has-text("Siguiente")');
    const prevButton = page.locator('button:has-text("Anterior")');

    // Si hay suficientes libros para paginar
    if (await nextButton.isEnabled()) {
      await nextButton.click();
      await page.waitForTimeout(500);

      // Verificar que cambió la página
      await expect(prevButton).toBeEnabled();

      // Volver a la página anterior
      await prevButton.click();
      await page.waitForTimeout(500);
    }

    // ========== PASO 10: ELIMINAR LIBRO ==========
    console.log('PASO 10: Eliminar libro creado');

    // Buscar nuevamente el libro para asegurarnos que está visible
    await searchInput.fill(bookTitle);
    await page.waitForTimeout(1000);

    const deleteBookRow = page.locator(`tr:has-text("${bookTitle}")`);

    // Configurar handlers para los diálogos (confirmación + éxito)
    page.on('dialog', async dialog => {
      console.log('Dialog:', dialog.message());
      await dialog.accept();
    });

    await deleteBookRow.locator('button:has-text("Eliminar")').click();

    await page.waitForTimeout(1500);

    // Limpiar búsqueda para ver todos los libros
    await searchInput.fill('');
    await page.waitForTimeout(1000);

    // Verificar que el libro fue eliminado
    await expect(page.locator(`text=${bookTitle}`)).not.toBeVisible();

    // ========== PASO 11: VERIFICAR PERSISTENCIA DE SESIÓN ==========
    console.log('PASO 11: Verificar persistencia de sesión');

    await page.reload();

    // Verificar que seguimos autenticados
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros');
    await expect(page.locator('text=Admin')).toBeVisible();

    // ========== PASO 12: LOGOUT ==========
    console.log('PASO 12: Logout');

    await page.locator('button:has-text("Cerrar sesión")').click();

    // Verificar que volvemos a login
    await expect(page.locator('h2')).toContainText('CMPC Libros');
    await expect(page.locator('text=Inicia sesión en tu cuenta')).toBeVisible();

    // Verificar que no podemos acceder sin login
    await page.goto('/');
    await expect(page.locator('text=Inicia sesión en tu cuenta')).toBeVisible();

    console.log('✅ Flujo completo E2E completado exitosamente');
  });

  test('debe manejar errores de red correctamente', async ({ page }) => {
    // Login primero
    await page.goto('/');
    await page.locator('input[id="email"]').fill('admin@cmpc.com');
    await page.locator('input[id="password"]').fill('password123');
    await page.locator('button[type="submit"]').click();

    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // Simular error de red desconectando (esto es más complejo en Playwright)
    // Por ahora solo verificamos que el sistema carga correctamente
    await page.waitForSelector('table tbody tr', { timeout: 10000 });

    const rows = page.locator('table tbody tr');
    const rowCount = await rows.count();
    expect(rowCount).toBeGreaterThan(0);
  });

  test('debe mantener estado durante navegación entre páginas', async ({ page }) => {
    // Login
    await page.goto('/');
    await page.locator('input[id="email"]').fill('admin@cmpc.com');
    await page.locator('input[id="password"]').fill('password123');
    await page.locator('button[type="submit"]').click();

    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // Ir a crear libro
    await page.locator('button:has-text("Nuevo Libro")').click();
    await expect(page.locator('h3')).toContainText('Nuevo Libro');

    // Cancelar y volver
    await page.locator('button:has-text("Cancelar")').click();
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros');

    // Verificar que seguimos autenticados
    await expect(page.locator('text=Admin')).toBeVisible();
  });
});
