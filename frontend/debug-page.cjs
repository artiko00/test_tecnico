const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Capturar errores de consola
  page.on('console', msg => console.log('CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.goto('http://localhost:5181');
  await page.waitForTimeout(3000);

  const content = await page.content();
  console.log('\n=== PAGE CONTENT ===');
  console.log(content.substring(0, 500));

  await browser.close();
})();
