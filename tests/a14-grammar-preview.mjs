import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import cards from '../src/data/a14-grammar-preview.json' with {type:'json'};

const browser = await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
const page = await browser.newPage({viewport:{width:375,height:812}});
const base = 'http://localhost:3004';
const button = name => page.getByRole('button',{name,exact:true});
const view = page.locator('main.guided-learning');
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.setDefaultTimeout(18000);
async function fits() {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url());
}
try {
  await page.goto(base+'/lesson/L19',{timeout:90000});
  await page.getByLabel('อีเมล',{exact:true}).fill('tester2@deutsch.test');
  await page.getByLabel('รหัสผ่าน',{exact:true}).fill('TestOnly123!');
  await button('เข้าสู่ระบบ').click();
  await page.locator('a[href="/learn/L19/grammar"]').first().click();
  const index = page.getByRole('main',{name:'การ์ดไวยากรณ์บท 19',exact:true});
  await index.waitFor();
  assert.equal(await index.locator('.alphabet-entry-card').count(),4);
  assert.equal(await page.getByRole('button',{name:'รีเซตการทดลอง'}).count(),0);
  await index.locator('a[href="/learn/L19/grammar/imperative-du"]').click();
  for(const [i,card] of cards.entries()) {
    await view.getByRole('heading',{name:card.title,exact:true}).waitFor();
    await fits();
    await button('ถัดไป').click();
    if (!i) {
      await page.screenshot({path:'.tools/a14-first.png'});
      await button('ฟังเสียง').click();
    }
    await button('ถัดไป').click();
    await fits();
    await button('ถัดไป').click();
    await button('ถัดไป').click();
    const [a,b] = card.checks;
    assert.equal(await view.getByRole('status').count(),0);
    if (!i) {
      await button(a.options.find(opt => opt !== a.answers[0])).click();
      await button('ตรวจคำตอบ').click();
      await view.getByText('ยังไม่ถูก',{exact:true}).waitFor();
      await page.reload();
      await view.getByText('ยังไม่ถูก',{exact:true}).waitFor();
      await button('ลองตอบอีกครั้ง').click();
    }
    await button(a.answers[0]).click();
    await button('ตรวจคำตอบ').click();
    await view.getByText('ถูกต้อง',{exact:true}).waitFor();
    await button('ถัดไป').click();
    const input = view.getByLabel('คำตอบภาษาเยอรมัน');
    await input.fill(b.answers.at(-1).toLowerCase());
    if (!i) {
      await page.reload();
      assert.equal(await input.inputValue(),'sei');
    }
    await button('ตรวจคำตอบ').click();
    await view.getByText('ถูกต้อง',{exact:true}).waitFor();
    await fits();
    console.log(card.id,'passed');
    if (i === cards.length-1) break;
    const next = cards[i+1];
    if (next.id.slice(0,3) !== card.id.slice(0,3)) {
      await view.getByRole('link',{name:'ถัดไป'}).click();
      await page.getByRole('main',{name:'การ์ดไวยากรณ์บท '+card.id.slice(1,3),exact:true}).waitFor();
      await page.goto(base+'/lesson/'+next.id.slice(0,3));
      await page.locator('a[href="/learn/'+next.id.slice(0,3)+'/grammar"]').first().click();
      await page.locator('a[href="/learn/'+next.id.slice(0,3)+'/grammar/'+next.subskill+'"]').click();
    } else await view.getByRole('link',{name:'ถัดไป',exact:true}).click();
  }
  await page.setViewportSize({width:1280,height:900});
  await page.goto(base+'/learn/L19/grammar');
  await page.getByText('เรียนแล้ว · ทบทวนได้').first().waitFor();
  assert.equal(await page.getByText('เรียนแล้ว · ทบทวนได้').count(),4);
  await fits();
  assert.deepEqual(errors,[]);
} catch(error) {
  console.error((await page.locator('body').innerText()).slice(-900),errors);
  await page.screenshot({path:'.tools/a14-error.png'});
  throw error;
} finally {await browser.close()}
