import cards from './a14-grammar-preview.json';
import type { ReleaseCourse, ReleaseTask } from '../lib/a13-release';

export const a14GrammarEnabled = process.env.NEXT_PUBLIC_A14_GRAMMAR !== 'false' &&
  process.env.NEXT_PUBLIC_A14_VOCABULARY !== 'false' &&
  process.env.NEXT_PUBLIC_A13_RELEASE_LESSONS !== 'false';

export const a14GrammarTaskId = (cardId: string, question: number) =>
  cardId + (question === 0 ? '-A' : '-B') + '-v1-check-r1';

export const a14GrammarCourses: ReleaseCourse[] = Array.from({ length: 6 }, (_, index) => {
  const lessonId = 'L' + (19 + index);
  const entries = cards.filter(card => card.id.startsWith(lessonId + '-'));
  return {
    lessonId, skill: 'grammar', title: 'ไวยากรณ์', purpose: 'เข้าใจและลองใช้โครงสร้าง',
    glossary: [],
    cards: entries.map(card => ({
      id: card.id, title: card.title, purpose: card.title, notes: [], context: [],
      targetIds: [card.id], models: [], noun: null, wordAudio: null,
    })),
    tasks: entries.flatMap(card => card.checks.map((check, question): ReleaseTask => {
      const answer = check.prompt.replace('___', check.answers[0]);
      return {
        id: a14GrammarTaskId(card.id, question), version: 1, targetId: card.id,
        requiredCardIds: [card.id], subskill: card.subskill,
        kind: question === 0 ? 'choice' : 'write', difficulty: question + 1,
        difficultyRationale: question === 0 ? 'เลือกจากรูปที่กำหนด' : 'เรียกคืนรูปและเติมคำในประโยค',
        prompt: question === 0 ? 'เลือกคำตอบ' : 'เติมคำในช่องว่าง',
        cue: check.prompt, options: check.options, acceptedAnswers: check.answers,
        assistance: [question === 0 ? 'options' : 'sentence-frame', ...(check.hint ? ['cue'] : [])],
        context: check.hint ? [['ข้อมูล', check.hint]] : [], tokens: [], startWith: '',
        noun: null, articleTarget: false, spelling: false,
        feedback: { reason: check.reason, models: [{
          text: answer, meaning: check.thai, audio: '',
          sentences: [[{ text: answer, role: 'other', label: 'ตัวอย่าง' }]],
        }] },
      };
    })),
  };
});
