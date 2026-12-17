import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import data from '../src/data/a14.json' with { type: 'json' };
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
page.setDefaultTimeout(60000);
try {
  await page.route('**/__test-db/auth/v1/**', async route => {
    const response = await route.fetch();
    if (!response.headers()['content-type']?.includes('json')) return route.fulfill({ response });
    const data = await response.json();
    if (data.user) data.user.email = 'ordinary-learner@deutsch.test';
    if (data.email) data.email = 'ordinary-learner@deutsch.test';
    return route.fulfill({ response, json: data });
  });
  await page.goto('http://localhost:3004/learn?level=A1.4');
  await page.getByLabel('อีเมล', { exact: true }).fill('tester2@deutsch.test');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('TestOnly123!');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await page.locator('a[href="/lesson/L19"]').first().waitFor({timeout:15000});
  assert.equal(await page.locator('.lesson-card').count(),6);
  assert.ok(await page.locator('.level-switch').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await page.locator('a[href="/lesson/L19"]').first().click();
  await page.locator('a[href="/learn/L19/vocabulary"]').first().click();
  await page.locator('.vocabulary-image-entry-card').first().waitFor();

  for(const lesson of data.lessons){
    if(lesson.id!=='L19') await page.goto('http://localhost:3004/learn/'+lesson.id+'/vocabulary');
    await page.locator('.vocabulary-image-entry-card').first().click();
    const item=lesson.targets[0];
    const card=page.locator('[data-vocabulary-id="'+item.id+'"]');
    await card.waitFor({timeout:15000});
    await page.waitForFunction(()=>document.querySelector('.l13-city-image img')?.naturalWidth>0);
    if(await card.getAttribute('data-matched')!=='true'){
      const saved=page.waitForResponse(r=>r.url().includes('/learner_lesson_states') && r.request().method()==='POST' && r.request().postData()?.includes(item.id));
      await page.locator('button.profession-option').filter({hasText:item.title}).first().click();
      await card.locator('button.l13-city-image').click();
      assert.ok((await saved).ok());
    }
    await page.reload();
    await card.locator('.l13-city-answer').waitFor({timeout:12000});
    const clip=page.waitForResponse(r=>r.url().endsWith(item.audio),{timeout:8000});
    await card.locator('.profession-audio-word').click();
    assert.ok((await clip).ok());
    console.log(lesson.id, 'saved and restored');
  }
} catch(e) {
  console.error((await page.locator('body').innerText()).slice(-500));
  throw e;
} finally {await browser.close()}
