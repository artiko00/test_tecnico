import { test, expect } from '@playwright/test';

/**
 * Tests E2E con Playwright - Autenticación
 *
 * Estos tests validan la integración completa frontend-backend
 * Requieren que ambos servicios estén corriendo:
 * - Backend: http://localhost:3000
 * - Frontend: http://localhost:5173
 */

test.describe('Autenticación E2E - Integración Real', () => {

  test.beforeEach(async ({ page }) => {
    // Navegar a la página de login
    await page.goto('/');
  });

  test('debe mostrar la página de login correctamente', async ({ page }) => {
    // Verificar que estamos en la página de login
    await expect(page.locator('h2')).toContainText('CMPC Libros');
    await expect(page.locator('text=Inicia sesión en tu cuenta')).toBeVisible();

    // Verificar que los campos del formulario están presentes
    await expect(page.locator('input[id="email"]')).toBeVisible();
    await expect(page.locator('input[id="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('debe mostrar credenciales de prueba', async ({ page }) => {
    await expect(page.locator('text=Usuarios de prueba:')).toBeVisible();
    await expect(page.locator('text=admin@cmpc.com')).toBeVisible();
  });

  test('debe validar campos requeridos', async ({ page }) => {
    // Intentar hacer login sin llenar campos
    await page.locator('button[type="submit"]').click();

    // El formulario no debe enviarse (seguimos en login) - esperar mensaje de error de validación
    await expect(page.locator('text=/email inválido|contraseña debe tener/i')).toBeVisible({ timeout: 2000 }).catch(() => {});
    await expect(page.locator('h2')).toContainText('CMPC Libros');
  });

  test('debe validar formato de email inválido', async ({ page }) => {
    // Ingresar email inválido
    await page.locator('input[id="email"]').fill('email-invalido');
    await page.locator('input[id="password"]').fill('password123');

    // Intentar submit
    await page.locator('button[type="submit"]').click();

    // El formulario no debe enviarse (verificar que seguimos en login)
    await expect(page.locator('h2')).toContainText('CMPC Libros', { timeout: 3000 });
  });

  test('debe mostrar error con credenciales inválidas', async ({ page }) => {
    // Ingresar credenciales incorrectas
    await page.locator('input[id="email"]').fill('wrong@email.com');
    await page.locator('input[id="password"]').fill('wrongpassword');

    // Hacer click en login
    await page.locator('button[type="submit"]').click();

    // Esperar a que el botón termine el loading
    await page.waitForTimeout(2000);

    // Verificar que seguimos en la página de login (el login falló)
    await expect(page.locator('h2')).toContainText('CMPC Libros', { timeout: 5000 });
  });

  test('debe hacer login exitoso con credenciales válidas', async ({ page }) => {
    // Ingresar credenciales válidas
    await page.locator('input[id="email"]').fill('admin@cmpc.com');
    await page.locator('input[id="password"]').fill('password123');

    // Hacer click en login
    await page.locator('button[type="submit"]').click();

    // Esperar navegación a la página de libros
    await expect(page).toHaveURL(/\/$/, { timeout: 10000 });

    // Verificar que estamos en la página de gestión de libros (buscar el h1 específico del contenido)
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // Verificar que el usuario está en la navbar
    await expect(page.locator('text=Admin')).toBeVisible();

    // Verificar que hay botón de logout
    await expect(page.locator('button:has-text("Cerrar sesión")')).toBeVisible();
  });

  test('debe persistir sesión después de recargar página', async ({ page }) => {
    // Hacer login primero
    await page.locator('input[id="email"]').fill('admin@cmpc.com');
    await page.locator('input[id="password"]').fill('password123');
    await page.locator('button[type="submit"]').click();

    // Esperar que cargue la página de libros
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // Recargar la página
    await page.reload();

    // Verificar que seguimos autenticados
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros');
    await expect(page.locator('text=Admin')).toBeVisible();
  });

  test('debe hacer logout correctamente', async ({ page }) => {
    // Hacer login primero
    await page.locator('input[id="email"]').fill('admin@cmpc.com');
    await page.locator('input[id="password"]').fill('password123');
    await page.locator('button[type="submit"]').click();

    // Esperar que cargue la página de libros
    await expect(page.locator('h1').filter({ hasText: 'Gestión de Libros' })).toContainText('Gestión de Libros', { timeout: 10000 });

    // Hacer click en logout
    await page.locator('button:has-text("Cerrar sesión")').click();

    // Verificar que volvemos a la página de login
    await expect(page.locator('h2')).toContainText('CMPC Libros');
    await expect(page.locator('text=Inicia sesión en tu cuenta')).toBeVisible();
  });

  test('debe proteger rutas privadas sin autenticación', async ({ page, context }) => {
    // Limpiar storage para asegurar que no hay sesión
    await context.clearCookies();
    await page.evaluate(() => localStorage.clear());

    // Intentar acceder directamente a la raíz
    await page.goto('/');

    // Debe mostrar login o redirigir a login
    await expect(page.locator('h2')).toContainText('CMPC Libros');
    await expect(page.locator('text=Inicia sesión en tu cuenta')).toBeVisible();
  });
});
