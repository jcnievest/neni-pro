import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { catalogDemo } from '../src/lib/catalog-demo.js';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.APP_ORIGIN || 'http://127.0.0.1:5184';
const api = process.env.TEST_API || 'http://127.0.0.1:54339';
for (const url of [origin, api]) assert.equal(new URL(url).hostname, '127.0.0.1');
const shots = new URL('../docs/landing-catalogo/screenshots/', import.meta.url).pathname;
const assets = new URL('../public/landing/', import.meta.url).pathname;
await mkdir(shots, { recursive: true });
await mkdir(assets, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [], mutations = [];
const uid = '00000000-0000-0000-0000-000000000001';
const order = { id: '30000000-0000-4000-8000-000000000001', user_id: uid, reference_number: 12, client_name: 'Cliente de ejemplo', total: 350, advance: 100, balance: 250, status: 'apartado', delivery_date: '2026-12-20', created_at: '2026-12-10T12:00:00Z' };

async function newPage({ productScreens = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 780 }, reducedMotion: 'reduce' });
  await context.route('**/*', async route => {
    const req = route.request(), url = new URL(req.url());
    if (![origin, api].includes(url.origin)) return route.abort();
    // Wrap the actual shared instance before React imports it, including Vite's
    // cache-busting URLs. Importing it again from page.evaluate can create a copy.
    if (url.origin === origin && url.pathname === '/src/lib/analytics.js') {
      const response = await route.fetch();
      const body = await response.text();
      return route.fulfill({ response, body: `${body}\nconst originalStart = campaignAnalytics.trackRegistrationStart;\ncampaignAnalytics.trackRegistrationStart = method => { window.registrationStarts.push(method); sessionStorage.setItem('test-registration-start', method); return originalStart(method); };` });
    }
    if (url.origin === api && req.method() !== 'GET' && req.method() !== 'HEAD') mutations.push(url.pathname);
    const json = value => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(value) });
    if (productScreens && url.pathname === '/rest/v1/rpc/get_public_catalog') return json({ settings: { ...catalogDemo, catalog_orders_enabled: true, catalog_public: true }, products: catalogDemo.products });
    if (productScreens && url.pathname === '/rest/v1/orders') return json([order]);
    if (productScreens && url.pathname === '/rest/v1/order_items') return json([{ id: 'sample-item', order_id: order.id, product_name: 'Blusa tejida', quantity: 1, unit_price: 350, unit_cost: 200 }]);
    if (productScreens && url.pathname === '/rest/v1/payments') return json([]);
    if (productScreens && url.pathname === '/rest/v1/deliveries') return json([{ id: 'sample-delivery', order_id: order.id, delivery_date: '2026-12-20', delivered: false }]);
    if (productScreens && url.pathname === '/rest/v1/settings') return json([{ id: 'sample-settings', user_id: uid, shop_name: catalogDemo.shop_name, catalog_slug: 'demo', catalog_public: true, catalog_orders_enabled: true }]);
    if (url.pathname === '/rest/v1/catalog_order_requests') return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'content-range': '*/0' }, body: '[]' });
    if (url.pathname.startsWith('/rest/v1/rpc/record_')) return json(null);
    return route.continue();
  });
  await context.addInitScript(() => { window.pixelEvents = []; window.registrationStarts = []; window.fbq = (...args) => window.pixelEvents.push(args); });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => errors.push(error.message));
  return page;
}

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].filter(img => img.complete).map(img => img.decode().catch(() => {})));
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}
async function noOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth), `overflow: ${page.url()}`);
}
async function screenshot(page, name, fullPage = false) {
  await settle(page); await noOverflow(page);
  const viewport = page.viewportSize();
  // The app scrolls body at 100% height. Expand only the capture viewport so
  // a full-page image includes every section instead of a clipped scroll box.
  if (fullPage) {
    const height = await page.locator('#root').evaluate(el => el.scrollHeight);
    await page.setViewportSize({ width: viewport.width, height: Math.max(viewport.height, height) });
    await page.evaluate(() => { window.scrollTo(0, 0); document.body.scrollTo(0, 0); });
    await settle(page);
  }
  await page.screenshot({ path: `${shots}${name}.png`, animations: 'disabled' });
  if (fullPage) await page.setViewportSize(viewport);
}
async function login(page, password = 'test-password') {
  await page.goto(`${origin}/login`);
  await page.getByLabel('Correo electrónico').fill('demo@example.test');
  await page.getByLabel('Contraseña', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Iniciar sesión', exact: true }).click();
}

try {
  // Actual application screens with disposable responses, not recreated product mockups.
  const product = await newPage({ productScreens: true });
  await product.goto(`${origin}/catalogo?tienda=demo`);
  await product.getByText('Blusa tejida', { exact: true }).waitFor();
  await settle(product);
  for (const img of await product.locator('img').all()) await img.evaluate(el => el.decode());
  await screenshot(product, 'source-catalog');
  await sharp(await product.screenshot()).webp({ quality: 86 }).toFile(`${assets}catalog.webp`);
  await login(product); await product.waitForURL('**/inicio');
  await product.goto(`${origin}/pedidos`);
  await product.getByText('Cliente de ejemplo', { exact: true }).waitFor();
  await screenshot(product, 'source-orders');
  await sharp(await product.screenshot()).webp({ quality: 86 }).toFile(`${assets}orders.webp`);
  await product.goto(`${origin}/cobros`);
  await product.getByText('Cliente de ejemplo', { exact: true }).waitFor();
  await screenshot(product, 'source-payments');
  await sharp(await product.screenshot()).webp({ quality: 86 }).toFile(`${assets}payments.webp`);
  await product.context().close();

  const page = await newPage();
  for (const [width, height] of [[320, 740], [390, 844], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto(`${origin}/`); await page.getByRole('heading', { level: 1 }).waitFor(); await settle(page);
    assert.equal(await page.locator('h1').innerText(), 'De vender por WhatsApp a tener tu propio negocio.');
    const cta = await page.locator('.landing-hero .campaign-link').boundingBox();
    assert.ok(cta.y + cta.height < height, 'hero CTA visible');
    await screenshot(page, `landing-${width}`);
    for (const img of await page.locator('img').all()) { await img.scrollIntoViewIfNeeded(); await img.evaluate(el => el.decode()); }
    await noOverflow(page);
    if (width === 390 || width === 1440) { await page.evaluate(() => window.scrollTo(0, 0)); await screenshot(page, `landing-full-${width}`, true); }
  }
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto(`${origin}/`);
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('link', { name: 'Tu catálogo', exact: true }).focus();
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('navigation', { name: 'Navegación móvil' }).count(), 0);
  assert.equal(await page.getByRole('button', { name: 'Abrir menú' }).evaluate(el => el === document.activeElement), true);
  const question = page.locator('summary').first(); await question.focus(); await page.keyboard.press('Enter');
  assert.equal(await question.evaluate(el => el.parentElement.open), true);

  await page.goto(`${origin}/?utm_source=instagram&utm_medium=paid_social&utm_campaign=negocio-con-orden&utm_content=tia-nenis-video&email=private@example.test`);
  await page.locator('.landing-hero').getByRole('link', { name: 'Ver catálogo de ejemplo' }).click();
  await page.waitForURL('**/ejemplo-catalogo?**');
  assert.ok(!page.url().includes('private'));
  const initialMutations = mutations.length;
  await page.getByLabel('Buscar producto').fill('blusa');
  assert.equal(await page.getByRole('article').count(), 1);
  const item = page.getByRole('article', { name: 'Blusa tejida' });
  for (let i = 0; i < 4; i++) await item.getByRole('button').click();
  assert.equal(await item.getByRole('button').isDisabled(), true);
  await page.getByRole('button', { name: 'Revisar selección (4)' }).click();
  await page.getByRole('dialog').waitFor();
  await page.getByRole('button', { name: 'Quitar una unidad de Blusa tejida' }).click();
  assert.equal(await page.getByLabel('Cantidad de Blusa tejida', { exact: true }).innerText(), '3');
  await screenshot(page, 'demo-review-mobile');
  await page.setViewportSize({ width: 320, height: 740 }); await noOverflow(page);
  const dialog = await page.getByRole('dialog').boundingBox();
  assert.ok(dialog.x >= 0 && dialog.x + dialog.width <= 320);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Eliminar Blusa tejida' }).click();
  await page.getByText('Tu selección está vacía.').waitFor();
  await page.keyboard.press('Escape');
  await page.getByLabel('Buscar producto').fill('sin coincidencias');
  await page.getByText('No encontramos productos con ese nombre.').waitFor();
  await page.getByLabel('Buscar producto').fill('');
  await screenshot(page, 'demo-mobile', true);
  await page.setViewportSize({ width: 320, height: 740 }); await noOverflow(page);
  await page.setViewportSize({ width: 1440, height: 900 }); await screenshot(page, 'demo-desktop', true);
  assert.equal(mutations.length, initialMutations, 'demo must not write to any API');
  assert.deepEqual(await page.evaluate(() => window.pixelEvents), [], 'no production analytics locally');
  await page.getByRole('link', { name: 'Quiero mi catálogo digital' }).click();
  await page.waitForURL('**/register?**');
  assert.equal(new URL(page.url()).searchParams.get('utm_source'), 'instagram');
  assert.deepEqual(await page.evaluate(() => window.registrationStarts), []);
  await page.setViewportSize({ width: 390, height: 844 });
  await screenshot(page, 'register-mobile', true);
  await page.getByLabel('Correo electrónico').fill('demo@example.test');
  await page.getByLabel('Contraseña', { exact: true }).fill('test-password');
  await page.getByLabel('Confirmar contraseña').fill('different-password');
  await page.getByRole('button', { name: 'Crear cuenta', exact: true }).click();
  await page.getByRole('alert').filter({ hasText: 'Las contraseñas no coinciden' }).waitFor();
  await page.getByLabel('Confirmar contraseña').fill('test-password');
  await page.getByRole('button', { name: 'Crear cuenta', exact: true }).click();
  await page.getByRole('heading', { name: 'Revisa tu correo' }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.registrationStarts), ['email']);
  assert.deepEqual(await page.evaluate(() => window.pixelEvents), []);
  await screenshot(page, 'register-confirmation-mobile');

  await login(page, 'wrong-password'); await page.getByRole('alert').waitFor();
  assert.ok(!(await page.getByRole('alert').innerText()).includes('Invalid login'));
  await page.goto(`${origin}/forgot-password`);
  await page.getByLabel('Correo electrónico').fill('demo@example.test'); await page.getByRole('button', { name: 'Enviar enlace' }).click();
  await page.getByText(/Si existe una cuenta con ese correo/).waitFor();
  await page.goto(`${api}/`);
  await page.getByRole('link', { name: 'Reset test password' }).click();
  await page.getByRole('heading', { name: 'Nueva contraseña' }).waitFor();
  await screenshot(page, 'reset-mobile', true);
  await page.context().close();
  const confirmation = await newPage(); await confirmation.goto(`${api}/`);
  await confirmation.getByRole('link', { name: 'Confirm test account' }).click();
  await confirmation.waitForURL('**/inicio');
  const google = await newPage(); await google.goto(`${origin}/register`);
  await google.getByRole('heading', { name: 'Crea tu cuenta' }).waitFor();
  await google.getByRole('button', { name: 'Continuar con Google' }).click();
  await google.waitForURL('**/inicio');
  assert.equal(await google.evaluate(() => sessionStorage.getItem('test-registration-start')), 'google');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ ok: true, screenshots: shots, checks: ['actual app screenshots / fake data', '320/390/768/1440', 'CTA first viewport', 'assets decoded', 'keyboard menu/FAQ/dialog', 'demo search/stock/quantity/remove', 'no demo API writes', 'UTM through demo and registration', 'email awaiting confirmation', 'login error in Spanish', 'simulated confirmation and Google', 'password recovery screen', 'no production events'] }));
} finally { await browser.close(); }
