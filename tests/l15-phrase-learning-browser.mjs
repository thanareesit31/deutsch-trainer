import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chromium } from 'playwright-core';
import { startTestApi } from '../scripts/test-workspace-api.mjs';
import { a13ReleaseCourses } from '../src/data/a13-release.ts';
import { releaseOrderIndices } from '../src/lib/a13-release.ts';

const origin = process.env.L15_ORIGIN ?? 'http://localhost:3002';
const key = 'deutsch-trainer-release-course-v1-L15-phrases';
const course = a13ReleaseCourses.find(course => course.lessonId === 'L15' && course.skill === 'phrases');
const account = {
  id: randomUUID(), email: 'ordinary-l15-phrases@deutsch.test', aud: 'authenticated', role: 'authenticated',
  app_metadata: { provider: 'email', providers: ['email'] }, user_metadata: {},
  created_at: new Date().toISOString(), email_confirmed_at: new Date().toISOString(),
};
const api = await startTestApi({ port: 0, webPort: 3002, restore: { accounts: [account], rows: {} } });
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 740 } });
page.setDefaultTimeout(30000);
await page.route('**/__test-db/**', async route => {
  try {
    const url = new URL(route.request().url());
    const response = await route.fetch({ url: api.url + url.pathname.replace(/^\/__test-db/, '') + url.search });
    await route.fulfill({ response });
  } catch { await route.abort().catch(() => {}); }
});
async function savedWhen(predicate) {
  for (let count = 0; count < 90; count++) {
    const snapshot = await api.snapshot();
    const state = snapshot.rows.learner_lesson_states.find(row => row.user_id === account.id && row.lesson_key === key)?.state;
    if (state && predicate(state)) return state;
    await page.waitForTimeout(100);
  }
  throw Error('Phrase lesson did not save its checkpoint');
}

async function fillAnswer(lesson, task) {
  const options = lesson.locator('.release-options button');
  if (task.kind === 'choice') {
    await options.getByText(task.acceptedAnswers[0], { exact: true }).click();
  } else if (task.kind === 'write') {
    await lesson.getByRole('textbox', { name: 'คำตอบภาษาเยอรมัน' }).fill(task.acceptedAnswers[0]);
  } else {
    const remaining = [...task.tokens];
    let answer = task.acceptedAnswers[0];
    while (answer) {
      const index = remaining.findIndex(token => answer === token || answer.startsWith(token + ' '));
      assert.notEqual(index, -1);
      const [token] = remaining.splice(index, 1);
      await options.getByText(token, { exact: true }).first().click();
      answer = answer.slice(token.length).trimStart();
    }
  }
}

try {
  await page.goto(origin + '/learn/L15/phrases', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByLabel('อีเมล', { exact: true }).fill(account.email);
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('TestOnly123!');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  const entries = page.locator('.l15-phrase-entry .vocabulary-image-entry-card');
  await entries.last().waitFor();
  assert.deepEqual(await entries.locator('.alphabet-entry-title').allTextContents(), ['แนะนำห้อง', 'แสดงความคิดเห็น', 'บอกเจ้าของ', 'หาห้องพัก']);
  assert.equal(await entries.locator('img').count(), 4);
  await entries.locator('img').last().scrollIntoViewIfNeeded();
  for (const thumbnail of await entries.locator('img').all()) {
    await thumbnail.evaluate(img => img.decode());
    assert.ok(await thumbnail.evaluate(img => img.naturalWidth > 0));
  }
  assert.equal(await page.locator('.l15-phrase-entry [aria-disabled="true"]').count(), 3);
  await page.locator('a[href="/learn/L15/phrases/show-rooms"]').click();
  const lesson = page.locator('.l15-phrase-topic');
  await lesson.getByRole('button', { name: 'ลองตอบ', exact: true }).waitFor();
  assert.equal(await lesson.locator('.release-glossary').count(), 0);
  const scene = lesson.getByRole('img', { name: 'ห้องทำงาน' });
  await scene.evaluate(img => img.decode());
  const token = lesson.getByRole('button', { name: 'Arbeitszimmer', exact: true });
  await token.scrollIntoViewIfNeeded();
  const turn = lesson.locator('.l15-phrase-turn').last();
  const before = await turn.boundingBox();
  await token.click();
  const word = page.getByRole('group', { name: 'คำศัพท์ Arbeitszimmer' });
  assert.match(await word.textContent(), /das Arbeitszimmer.*ห้องทำงาน/);
  assert.equal(await word.getByRole('button', { name: 'ฟังคำศัพท์ das Arbeitszimmer' }).count(), 1);
  assert.deepEqual(await turn.boundingBox(), before, 'Word help has no effect on dialogue layout');
  const anchor = await token.boundingBox();
  const bubble = await word.boundingBox();
  assert.ok(anchor && bubble && (bubble.y + bubble.height <= anchor.y || bubble.y >= anchor.y + anchor.height));
  await token.press('Escape');
  await word.waitFor({ state: 'hidden' });
  for (const viewport of [{ width: 390, height: 740 }, { width: 820, height: 1050 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(viewport);
    assert.equal(await lesson.evaluate(el => el.scrollWidth > el.clientWidth + 1), false);
    assert.deepEqual(await lesson.locator('.release-speaker').allTextContents(), ['A', 'B']);
    assert.equal(await lesson.locator('button.release-speaker').count(), 0);
    assert.equal(await lesson.locator('.phrase-annotation-arrow:visible').count() > 0, true);
    assert.equal(await lesson.getByRole('button', { name: 'ฟังตัวอย่างนี้', exact: true }).count(), 1);
  }
  const [voiceA, voiceB] = course.cards[0].models.map(model => model.audio);
  assert.notEqual(voiceA, voiceB);
  const requestedAudio = [];
  const logAudio = request => {
    const path = new URL(request.url()).pathname;
    if (path === voiceA || path === voiceB) requestedAudio.push(path);
  };
  page.on('request', logAudio);
  await Promise.all([
    page.waitForRequest(request => new URL(request.url()).pathname === voiceB),
    lesson.getByRole('button', { name: 'ฟังตัวอย่างนี้', exact: true }).click(),
  ]);
  page.off('request', logAudio);
  assert.deepEqual([...new Set(requestedAudio)], [voiceA, voiceB]);
  await lesson.getByRole('button', { name: 'ลองตอบ', exact: true }).click();
  const active = await savedWhen(state => !!state.active && state.active.origin === 'learn');
  const task = course.tasks.find(task => task.id === active.active.taskId);
  assert.deepEqual(task.requiredCardIds, ['L15-D01']);
  assert.equal(await lesson.locator('.phrase-annotation-arrow').count(), 0);
  const exercise = lesson.locator('.l15-phrase-exercise-layout');
  const room = exercise.getByRole('img', { name: 'ห้องทำงาน' });
  await room.evaluate(img => img.decode());
  assert.deepEqual(await exercise.locator('.release-speaker').allTextContents(), ['A', 'B']);
  assert.equal(await exercise.locator('.release-cue').textContent(), task.cue);
  const speaker = task.id.includes('-A-') ? 'A' : 'B';
  const answer = exercise.getByRole('group', { name: `เติมประโยค ${speaker}` }).locator('.l15-phrase-blank');
  assert.ok((await room.boundingBox()).x < (await answer.boundingBox()).x);
  await page.setViewportSize({ width: 390, height: 740 });
  assert.ok((await room.boundingBox()).y < (await answer.boundingBox()).y);
  assert.equal(await exercise.evaluate(element => element.scrollWidth > element.clientWidth + 1), false);
  assert.equal(task.kind, 'order');
  const options = lesson.locator('.release-options button');
  assert.equal(await lesson.getByRole('button', { name: 'ย้อนคำล่าสุด' }).count(), 0);
  const wordBank = await options.allTextContents();
  const wordToReturn = wordBank[0];
  const [retainedWord] = wordBank.slice(1);
  await options.first().click();
  await options.first().click();
  assert.deepEqual(await options.allTextContents(), wordBank.slice(2));
  await answer.getByRole('button', { name: `คืนคำ ${wordToReturn}`, exact: true }).click();
  assert.deepEqual(await options.allTextContents(), [...wordBank.slice(2), wordToReturn]);
  assert.equal(await answer.getByRole('button', { name: `คืนคำ ${retainedWord}`, exact: true }).count(), 1);
  await answer.getByRole('button', { name: `คืนคำ ${retainedWord}`, exact: true }).click();
  assert.deepEqual(await options.allTextContents(), [...wordBank.slice(2), wordToReturn, retainedWord]);
  await fillAnswer(lesson, task);
  const drafted = await savedWhen(state => {
    if (state.active?.taskId !== task.id) return false;
    const draft = state.active.draft;
    return task.kind === 'order'
      ? releaseOrderIndices(draft, task).map(index => task.tokens[index]).join(' ') === task.acceptedAnswers[0]
      : draft === task.acceptedAnswers[0];
  });
  await page.goto(origin + '/learn/L15/phrases', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByRole('link', { name: 'ทำข้อที่ค้างไว้ต่อ' }).click();
  await lesson.getByRole('button', { name: 'ตรวจคำตอบ', exact: true }).click();
  const checked = await savedWhen(state => state.attempts.some(attempt => attempt.taskId === task.id));
  assert.equal(checked.attempts.length, drafted.attempts.length + 1);
  assert.equal(checked.attempts.at(-1).correct, true);
  assert.equal(await lesson.getByRole('link', { name: 'ฝึกสิ่งที่เพิ่งเรียน' }).count(), 0);
  await lesson.getByRole('button', { name: 'ถัดไป', exact: true }).click();
  await lesson.getByRole('heading', { name: 'บอกว่ามีห้องชนิดใด', exact: true }).waitFor();
  const practice = lesson.getByRole('link', { name: 'ฝึกสิ่งที่เพิ่งเรียน', exact: true });
  const topics = ['show-rooms', 'give-opinions', 'describe-ownership', 'find-a-room'];
  for (let index = 1; index < course.cards.length; index++) {
    if (index % 2 === 0) {
      await page.waitForURL(`**/learn/L15/phrases/${topics[index / 2]}`);
      await lesson.getByRole('heading', { name: course.cards[index].purpose, exact: true }).waitFor();
      assert.equal(await lesson.getByRole('heading', { name: 'เรียนหัวข้อนี้ครบแล้ว' }).count(), 0);
      assert.equal(await practice.count(), 0);
      if (index === 4) {
        await savedWhen(state => state.cursor === index && !state.active);
        await page.reload({ waitUntil: 'domcontentloaded' });
        await lesson.getByRole('heading', { name: course.cards[index].purpose, exact: true }).waitFor();
      }
    }
    await lesson.getByRole('button', { name: 'ลองตอบ', exact: true }).click();
    const checkpoint = await savedWhen(state => state.active?.learningCardId === course.cards[index].id);
    const question = course.tasks.find(task => task.id === checkpoint.active.taskId);
    await fillAnswer(lesson, question);
    await lesson.getByRole('button', { name: 'ตรวจคำตอบ', exact: true }).click();
    await lesson.locator('.release-feedback').waitFor();
    if (index < course.cards.length - 1) {
      assert.equal(await practice.count(), 0);
      await lesson.getByRole('button', { name: 'ถัดไป', exact: true }).click();
    }
  }
  await lesson.locator('.release-feedback').getByRole('link', { name: 'ฝึกสิ่งที่เพิ่งเรียน' }).waitFor();
  assert.equal(await lesson.getByRole('button', { name: 'ถัดไป', exact: true }).count(), 0);
  await savedWhen(state => state.attempts.length === course.cards.length);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await lesson.locator('.release-feedback').getByRole('link', { name: 'ฝึกสิ่งที่เพิ่งเรียน' }).waitFor();
  await practice.click();
  await page.waitForURL('**/practice/L15/phrases');
  await savedWhen(state => state.cursor === course.cards.length && !state.active);
  await page.goto(origin + '/learn/L15/phrases/find-a-room', { waitUntil: 'domcontentloaded' });
  await lesson.getByRole('heading', { name: course.cards.at(-1).purpose, exact: true }).waitFor();
  assert.equal(await lesson.getByRole('heading', { name: 'เรียนหมวดประโยคครบแล้ว' }).count(), 0);
  await practice.waitFor();
  console.log('L15 phrase audio, room exercise, word return, draft resume, next-topic navigation and practice from the last card passed.');

} finally {
  await page.context().unrouteAll({ behavior: 'ignoreErrors' });
  await browser.close();
  await api.close();
}
