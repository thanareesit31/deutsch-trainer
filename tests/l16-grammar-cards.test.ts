import assert from 'node:assert/strict';
import test from 'node:test';
import { a13ReleaseCourses } from '../src/data/a13-release';
import { emptyReleaseState, mergeReleaseStates, parseReleaseState } from '../src/lib/a13-release';
import { l16GrammarCards } from '../src/lib/l16-grammar-cards';

const course = a13ReleaseCourses.find(entry => entry.lessonId === 'L16' && entry.skill === 'grammar');
if (!course) throw Error('Missing L16 grammar course');

test('L16 separates four temporal meanings and a combined summary', () => {
  const cards = l16GrammarCards(course);
  assert.deepEqual(cards.map(card => card.title), [
    'in + ระยะเวลา', 'vor + ระยะเวลา', 'vor + เหตุการณ์', 'nach + เหตุการณ์', 'สรุปการบอกเวลา',
  ]);
  assert.deepEqual(cards.slice(0, 4).map(card => card.models.length), [1, 1, 1, 1]);
  assert.equal(cards[4].models.length, 0);
  assert.equal(course.cards.length, 1);
  assert.ok(course.tasks.every(task => task.requiredCardIds.includes(course.cards[0].id)));
});

test('card progress survives account serialization and concurrent saves without changing attempts', () => {
  const old = { ...emptyReleaseState(), learned: [course.cards[0].id] };
  const remote = { ...old, guidedL16: { version: 1 as const, completed: [0, 1] } };
  const pending = { ...old, guidedL16: { version: 1 as const, completed: [0, 1, 2] } };
  const merged = mergeReleaseStates(remote, pending);
  assert.deepEqual(parseReleaseState(JSON.stringify(merged), course).guidedL16?.completed, [0, 1, 2]);
  assert.deepEqual(merged.learned, old.learned);
  assert.deepEqual(merged.attempts, []);
  assert.throws(() => parseReleaseState(JSON.stringify({ ...old, guidedL16: { version: 1, completed: [0, 2] } }), course), /ลำดับการ์ด/);
});
