import { defineConfig, devices } from '@playwright/test';

/**
 * Configuración de Playwright para tests e2e
 * Tests contra frontend y backend reales
 */
export default defineConfig({
  testDir: './src/playwright',
  testMatch: '**/*.spec.ts',
  fullyParallel: false, // Evitar concurrencia que pueda causar conflictos en BD
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1, // Un worker a la vez para evitar conflictos
  reporter: 'html',

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // No configuramos webServer aquí porque el usuario lo iniciará manualmente
  // Para ejecutar los tests:
  // 1. En una terminal: cd backend && npm run start:dev
  // 2. En otra terminal: cd frontend && npm run dev
  // 3. En otra terminal: cd frontend && npm run test:playwright
});
