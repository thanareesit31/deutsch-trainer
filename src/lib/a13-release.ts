import {parseL15GuidedState,mergeL15GuidedState,type L15GuidedState} from './l15-grammar-state';
import {parseL16GrammarState,mergeL16GrammarState,type L16GrammarState} from './l16-grammar-state';
import type { DialogueAnnotatedPart } from './phrase-dialogue-learning';

export type ReleaseSkill = 'vocabulary' | 'grammar' | 'phrases';
export type ReleaseModel = { text: string; meaning: string; sentences: DialogueAnnotatedPart[][]; audio: string; speaker?: 'A' | 'B' };
export type ReleaseNoun = { article: string; word: string; plural: boolean };
export type ReleaseCard = {
  id: string; title: string; purpose: string; notes: string[]; context: string[][];
  models: ReleaseModel[]; targetIds: string[]; noun: ReleaseNoun | null; wordAudio: string | null;
};
type ReleaseUnlock = { subskill: string; minCorrectContexts: number; minPracticeSessions: number; requiresAttempt: boolean };
type ReleasePractice = { familyId: string; contextId: string } & ({ stage: 0; unlock: null } | { stage: 1; unlock: ReleaseUnlock } | { stage: 2 | 3; unlock: ReleaseUnlock });
export type ReleaseTask = {
  id: string; version: number; targetId: string; subskill: string; difficulty: number; difficultyRationale: string;
  requiredCardIds: string[]; prompt: string; cue: string;
  context: string[][]; options: string[]; tokens: string[]; startWith: string; acceptedAnswers: string[];
  assistance: string[]; feedback: { reason: string; models: ReleaseModel[]; errors?: { response: string; category: string; message: string }[] };
  noun: ReleaseNoun | null; articleTarget: boolean; spelling: boolean;
  answerScope?: 'fragment' | 'sentence';
} & ({ kind: 'choice' | 'order' | 'write'; practice?: ReleasePractice & { stage: 0 | 1 } } | { kind: 'write'; practice: ReleasePractice & { stage: 2 | 3 } });
export type ReleaseCourse = { lessonId: string; skill: ReleaseSkill; title: string; purpose: string; cards: ReleaseCard[]; tasks: ReleaseTask[]; glossary: { text: string; meaning: string; noun: ReleaseNoun | null; audio: string }[] };
export type ReleaseAttempt = { id: string; taskId: string; response: string; correct: boolean; helpUsed: boolean; helpKnown?: boolean; submittedAt: string; selectionReason: string; sessionId?: string };
export type ReleaseActive = { taskId: string; draft: string; helpUsed: boolean; startedAt: string; selectionReason: string; origin: 'learn' | 'practice' | null; learningCardId: string | null };
export type A14GrammarCheckpoint = { page: number; seen: string[]; drafts: string[]; updatedAt: number };
export type ReleaseState = { version: 1; learned: string[]; cursor: number; active: ReleaseActive | null; attempts: ReleaseAttempt[]; round: { id: string; startedAt: string; limit: number } | null; guidedL15?: L15GuidedState; guidedL16?: L16GrammarState; a14Grammar?: Record<string, A14GrammarCheckpoint> };
export const releaseStateKey = (course: Pick<ReleaseCourse, 'lessonId' | 'skill'>) => `deutsch-trainer-release-course-v1-${course.lessonId}-${course.skill}`;
export const emptyReleaseState = (): ReleaseState => ({ version: 1, learned: [], cursor: 0, active: null, attempts: [], round: null });
const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === 'string';
export const normalizeReleaseAnswer = (value: string) => value.normalize('NFC').trim().toLocaleLowerCase('de');
export function gradeReleaseTask(task: ReleaseTask, response: string) {
  return task.acceptedAnswers.some(answer => task.spelling ? answer.normalize('NFC').trim() === response.normalize('NFC').trim() : normalizeReleaseAnswer(answer) === normalizeReleaseAnswer(response));
}

export function parseReleaseState(raw: string | null, course: ReleaseCourse): ReleaseState {
  if (raw === null) return emptyReleaseState();
  const value: unknown = JSON.parse(raw);
  if (!record(value) || value.version !== 1 || !Array.isArray(value.learned) || !value.learned.every(text) || !Number.isInteger(value.cursor) || typeof value.cursor !== 'number' || value.cursor < 0 || value.cursor > course.cards.length || !Array.isArray(value.attempts)) throw Error('ข้อมูลบทเรียนไม่สมบูรณ์ กรุณาโหลดใหม่');
  const cardIds = new Set(course.cards.map(card => card.id));
  const learned = value.learned;
  if (value.learned.some(id => !cardIds.has(id)) || new Set(value.learned).size !== value.learned.length) throw Error('ไม่พบเนื้อหาที่บันทึกไว้');
  const tasks = new Map(course.tasks.map(task => [task.id, task]));
  let active: ReleaseActive | null = null;
  if (value.active !== null) {
    const a = value.active;
    if (!record(a) || !text(a.taskId) || !tasks.has(a.taskId) || !text(a.draft) || typeof a.helpUsed !== 'boolean' || !text(a.startedAt) || !Number.isFinite(Date.parse(a.startedAt))) throw Error('ข้อมูลร่างคำตอบไม่สมบูรณ์');
    active = { taskId: a.taskId, draft: a.draft, helpUsed: a.helpUsed, startedAt: a.startedAt, selectionReason: text(a.selectionReason) ? a.selectionReason : 'กลับมาทำโจทย์ที่ค้างไว้', origin: a.origin === 'learn' || a.origin === 'practice' ? a.origin : null, learningCardId: text(a.learningCardId) && cardIds.has(a.learningCardId) ? a.learningCardId : null };
  }
  const attempts = value.attempts.map((a): ReleaseAttempt => {
    if (!record(a) || !text(a.id) || !text(a.taskId) || !text(a.response) || typeof a.correct !== 'boolean' || typeof a.helpUsed !== 'boolean' || !text(a.submittedAt) || !Number.isFinite(Date.parse(a.submittedAt)) || !text(a.selectionReason)) throw Error('ข้อมูลคำตอบไม่สมบูรณ์');
    const task = tasks.get(a.taskId);
    if (!task || gradeReleaseTask(task, a.response) !== a.correct || task.requiredCardIds.some(id => !learned.includes(id))) throw Error('คำตอบไม่ตรงกับบทเรียนที่บันทึก');
    return { id: a.id, taskId: a.taskId, response: a.response, correct: a.correct, helpUsed: a.helpUsed, submittedAt: a.submittedAt, selectionReason: a.selectionReason };
  });
  if (new Set(attempts.map(a => a.id)).size !== attempts.length) throw Error('รหัสคำตอบซ้ำ');
  let round: ReleaseState['round'] = null;
  if (value.round !== null && value.round !== undefined) {
    const r = value.round;
    if (!record(r) || !text(r.id) || !text(r.startedAt) || !Number.isFinite(Date.parse(r.startedAt)) || r.limit !== 10) throw Error('ข้อมูลรอบฝึกไม่สมบูรณ์');
    round = { id: r.id, startedAt: r.startedAt, limit: r.limit };
  }
  const guidedL15=value.guidedL15===undefined?undefined:parseL15GuidedState(value.guidedL15,attempts);
  const guidedL16=value.guidedL16===undefined?undefined:parseL16GrammarState(value.guidedL16);
  const a14Grammar: Record<string, A14GrammarCheckpoint> = {};
  if (record(value.a14Grammar)) for (const [id, checkpoint] of Object.entries(value.a14Grammar)) {
    if (!cardIds.has(id) || !record(checkpoint) || typeof checkpoint.page !== 'number' ||
        !Number.isInteger(checkpoint.page) || checkpoint.page < 0 || checkpoint.page > 5 ||
        !Array.isArray(checkpoint.seen) || !checkpoint.seen.every(text) ||
        !Array.isArray(checkpoint.drafts) || checkpoint.drafts.length !== 2 || !checkpoint.drafts.every(text) ||
        typeof checkpoint.updatedAt !== 'number' || !Number.isFinite(checkpoint.updatedAt)) continue;
    a14Grammar[id] = { page: checkpoint.page, seen: checkpoint.seen, drafts: checkpoint.drafts, updatedAt: checkpoint.updatedAt };
  }
  return { version: 1, learned, cursor: value.cursor, active, attempts, round,...(guidedL15?{guidedL15}:{}),...(guidedL16?{guidedL16}:{}), ...(Object.keys(a14Grammar).length ? {a14Grammar} : {}) };
}

export { selectReleaseTask, selectReleaseRound, isReleaseTaskUnlocked } from './a13-practice-selection';

export function releaseOrderIndices(draft: string, task: ReleaseTask): number[] {
  if (!draft) return [];
  try {
    const value: unknown = JSON.parse(draft);
    return Array.isArray(value) && value.every((index: unknown) => typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < task.tokens.length) && new Set(value).size === value.length ? value : [];
  } catch { return []; }
}

export function mergeReleaseStates(remote: ReleaseState, pending: ReleaseState): ReleaseState {
  const ids = new Set(remote.attempts.map(a => a.id));
  for (const attempt of pending.attempts) {
    const saved = remote.attempts.find(a => a.id === attempt.id);
    const serverAddedKnownHelp = saved?.helpUsed === true && !attempt.helpUsed && JSON.stringify(saved) === JSON.stringify({ ...attempt, helpUsed: true });
    if (saved && JSON.stringify(saved) !== JSON.stringify(attempt) && !serverAddedKnownHelp) throw Error('คำตอบที่บันทึกแล้วเปลี่ยนแปลงไม่ได้');
  }
  const sameTrial = remote.active && pending.active && remote.active.taskId === pending.active.taskId && remote.active.startedAt === pending.active.startedAt;
  const active = sameTrial && pending.active ? { ...pending.active, helpUsed: pending.active.helpUsed || remote.active?.helpUsed === true } : pending.active;
  const incoming = pending.attempts.filter(a => !ids.has(a.id)).map(attempt => remote.active?.helpUsed && attempt.taskId === remote.active.taskId && Date.parse(attempt.submittedAt) >= Date.parse(remote.active.startedAt) ? { ...attempt, helpUsed: true } : attempt);
  const guidedL15=mergeL15GuidedState(remote.guidedL15,pending.guidedL15);
  const guidedL16=mergeL16GrammarState(remote.guidedL16,pending.guidedL16);
  const a14Grammar = { ...remote.a14Grammar };
  for (const [id, local] of Object.entries(pending.a14Grammar ?? {})) {
    const saved = a14Grammar[id];
    a14Grammar[id] = saved ? {
      ...(local.updatedAt >= saved.updatedAt ? local : saved),
      seen: [...new Set([...saved.seen, ...local.seen])],
    } : local;
  }
  return { ...pending,...(Object.keys(a14Grammar).length ? {a14Grammar} : {}),...(guidedL15?{guidedL15}:{}),...(guidedL16?{guidedL16}:{}), active, learned: [...new Set([...remote.learned, ...pending.learned])], cursor: Math.max(remote.cursor, pending.cursor), attempts: [...remote.attempts, ...incoming] };
}
