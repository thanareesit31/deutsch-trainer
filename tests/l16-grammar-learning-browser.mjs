import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const origin = process.env.L16_ORIGIN ?? 'http://localhost:3011';
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const titles = ['in + ระยะเวลา', 'vor + ระยะเวลา', 'vor + เหตุการณ์', 'nach + เหตุการณ์', 'สรุปการบอกเวลา'];
const slugs = ['temporale-praepositionen', 'temporale-praepositionen-vor-dauer', 'temporale-praepositionen-vor-ereignis', 'temporale-praepositionen-nach', 'temporale-praepositionen-zusammenfassung'];

async function login(email) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(45000);
  await page.goto(`${origin}/lesson/L16`, { waitUntil: 'domcontentloaded' });
  await page.getByLabel('อีเมล', { exact: true }).fill(email);
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('TestOnly123!');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await page.locator('a[href="/learn/L16/grammar"]').first().waitFor();
  return { context, page };
}

try {
  const first = await login('tester@deutsch.test');
  const { page } = first;
  await page.goto(`${origin}/learn/L16/grammar`);
  await page.locator('.alphabet-entry-card').last().waitFor();
  assert.equal(await page.locator('.alphabet-entry-card').count(), 5);
  assert.equal(await page.locator('.alphabet-entry-card[href]').count(), 1);
  for (let index = 0; index < titles.length; index++) {
    await page.locator(`a[href="/learn/L16/grammar/${slugs[index]}"]`).click();
    await page.getByRole('heading', { name: titles[index], exact: true }).waitFor();
    if (index < 4) {
      assert.equal(await page.locator('.l16-grammar-example .release-model').count(), 1);
      await page.getByRole('button', { name: 'หน้าถัดไป' }).click();
      await page.waitForURL(`**/learn/L16/grammar/${slugs[index + 1]}`);
      await page.goto(`${origin}/learn/L16/grammar`, { waitUntil: 'domcontentloaded' });
      await page.locator('.alphabet-entry-card').last().waitFor();
      assert.equal(await page.locator('.alphabet-entry-card[href]').count(), index + 2);
    } else {
      assert.equal(await page.locator('.l16-summary-item').count(), 4);
      await page.getByRole('button', { name: /เรียนครบแล้ว/ }).click();
      await page.waitForURL('**/practice/L16/grammar');
    }
  }
  await page.goto(`${origin}/learn/L16/grammar`, { waitUntil: 'domcontentloaded' });
  await page.locator('.alphabet-entry-card').last().waitFor();
  assert.equal(await page.locator('.alphabet-entry-card[href]').count(), 5);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('.alphabet-entry-card').last().waitFor();
  assert.equal(await page.locator('.alphabet-entry-card[href]').count(), 5);
  const second = await login('tester2@deutsch.test');
  await second.page.goto(`${origin}/learn/L16/grammar`);
  await second.page.locator('.alphabet-entry-card').last().waitFor();
  assert.equal(await second.page.locator('.alphabet-entry-card[href]').count(), 1, 'Another account starts at the first card');
  await second.context.close();
  await first.context.close();
  process.stdout.write('L16 five cards, focused examples, summary, sequential unlock, reload, Practice and account isolation passed.\n');
} finally {
  await browser.close();
}
