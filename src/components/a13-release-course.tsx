"use client";
import { ExerciseReportButton } from "./exercise-report";

import Link from 'next/link';
import Image from 'next/image';
import { L15DialogueAudio, L15PhraseDialogue } from './l15-phrase-dialogue';
import { useEffect, useState } from 'react';
import { grammarTeaching } from '@/data/l17-l18-grammar-teaching';
import { releaseCourses } from '@/data/release-courses';
import { gradeReleaseTask, parseReleaseState, releaseOrderIndices, releaseStateKey, selectReleaseTask, type ReleaseCard, type ReleaseCourse, type ReleaseModel, type ReleaseState } from '@/lib/a13-release';
import { AnnotatedReply } from './phrase-sentence';
import { DialogueAudio } from './phrase-dialogue-media';
import {useVocabularyAudio} from './vocabulary-audio';
import {Volume2} from 'lucide-react';
import { useLessonState } from './lesson-state-provider';
import { NounPrefix, NounText } from './noun-text';
import { ArticleLegend } from './profession-matching';
import type { Item } from '@/lib/content';
import { releaseResponseFeedback } from '@/lib/a13-response-feedback';
import { useStore } from './store';
import { readL13PracticeHistory, type PracticeHistory } from '@/lib/practice-planner';

export function findReleaseCourse(lessonId: string, skill: string): ReleaseCourse | undefined {
  return process.env.NEXT_PUBLIC_A13_RELEASE_LESSONS === 'false' ? undefined : releaseCourses.find(course => course.lessonId === lessonId && course.skill === skill);
}
export function nounItem(noun: NonNullable<ReleaseCard['noun']>): Item {
  return { id: '', lessonId: '', skill: 'vocabulary', group: '', title: `${noun.article} ${noun.word}`, answer: `${noun.article} ${noun.word}`, meaning: '', word: noun.word, article: noun.article, pluralOnly: noun.plural };
}
type CourseGlossary = ReleaseCourse['glossary'];

export function Models({ models, noun, glossary }: { models: ReleaseModel[]; noun?: ReleaseCard['noun']; glossary?: CourseGlossary }) {
  const { play, error } = useVocabularyAudio();
  const [selected, setSelected] = useState<{ model: ReleaseModel; word: string; meaning: string }>();
  const entries = new Map(glossary?.map(entry => [(entry.noun?.word ?? entry.text).toLocaleLowerCase('de'), entry]));
  const glossaryPattern = entries.size ? new RegExp(
    `(?<![\\p{L}\\p{M}])(${[...entries.keys()].sort((a, b) => b.length - a.length)
      .map(word => word.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{M}])`, 'giu',
  ) : undefined;

  return <div className="release-models phrase-teaching-models">{models.map((model, index) => {
    const selection = selected?.model === model ? selected : undefined;
    const entry = selection && entries.get(selection.word.toLocaleLowerCase('de'));
    const renderText = glossaryPattern ? (text: string) => text.split(glossaryPattern).map((word, position) => {
      if (position % 2 === 0) return word;
      const match = entries.get(word.toLocaleLowerCase('de'));
      if (!match) return word;
      return <button key={position} type="button" className="l15-phrase-word"
        aria-pressed={selection?.word === word}
        onClick={() => setSelected(selection?.word === word ? undefined : { model, word, meaning: match.meaning })}>{word}</button>;
    }) : undefined;

    return <div className="release-model" key={index}>
      {model.speaker && <span className="release-speaker">{model.speaker}</span>}
      <div onKeyDown={event => { if (event.key === 'Escape') setSelected(undefined); }}>
        {noun && model.text === `${noun.article} ${noun.word}`
          ? <p lang="de"><NounText text={model.text} item={nounItem(noun)} /></p>
          : <AnnotatedReply sentences={model.sentences} renderText={renderText} />}
        {selection && <div className="release-word-detail" role="group" aria-label={`คำศัพท์ ${selection.word}`}>
          <span lang="de">{entry?.noun ? <NounText text={entry.text} item={nounItem(entry.noun)} /> : selection.word}</span>
          <span lang="th">{selection.meaning}</span>
          <button type="button" className="german-listen-text" aria-label={`ฟังคำศัพท์ ${selection.word}`}
            onClick={() => play(entry?.text ?? selection.word, entry?.audio)}><Volume2 size={16} /></button>
        </div>}
        <p lang="th">{model.meaning}</p>
        {model.audio ? <DialogueAudio source={model.audio} label={model.speaker ? `ฟัง ${model.speaker}` : 'ฟังตัวอย่าง'} />
          : <button className="button secondary" onClick={() => play(model.text)}><Volume2 size={18} />ฟังตัวอย่าง</button>}
        {error && <p role="alert">{error}</p>}
      </div>
    </div>;
  })}</div>;
}
export function Context({ rows }: { rows: string[][] }) {
  return rows.length ? <dl className="release-context">{rows.map((row, index) => <div key={index}><dt>{row[0]}</dt><dd>{row.slice(1).join(' · ')}</dd></div>)}</dl> : null;
}
function L15PhraseContext({ rows }: { rows: string[][] }) {
  const room = rows.find(row => row[0] === 'ภาพห้อง' && row[1] === 'ห้องทำงาน');
  return <>
    {room && <Image className="l15-phrase-scene" src="/images/lektion-15-vocabulary/arbeitszimmer.png" alt="ห้องทำงาน" width={360} height={240}/>}
    <Context rows={room ? rows.filter(row => row !== room) : rows}/>
  </>;
}

export function Card({ card, glossary }: { card: ReleaseCard; glossary?: CourseGlossary }) {
  return <article className="release-card">
    <h2>{card.noun ? <NounText text={card.title} item={nounItem(card.noun)} /> : card.title}</h2>
    <p>{card.purpose}</p><Context rows={card.context} />
    {card.wordAudio && <DialogueAudio source={card.wordAudio} label="ฟังคำศัพท์" />}
    <Models models={card.models} noun={card.noun} glossary={glossary} />
    {card.notes.map((note, index) => <p className="release-note" key={index}>{note}</p>)}
  </article>;
}

export function ReleaseEvidenceSummary({ lesson = 'all', skill = 'all' }: { lesson?: string; skill?: string }) {
  const storage = useLessonState();
  const { user } = useStore();
  const [practice, setPractice] = useState<PracticeHistory[]>([]);
  useEffect(() => {
    function refresh() { if (user) setPractice(readL13PracticeHistory(user.id, localStorage).filter(h => /^\/practice\/L(?:1[5-9]|2[0-4])\//.test(h.href))); }
    refresh(); window.addEventListener('practice-progress-updated', refresh); window.addEventListener('release-practice-history-refreshed', refresh); window.addEventListener('storage', refresh);
    return () => { window.removeEventListener('practice-progress-updated', refresh); window.removeEventListener('release-practice-history-refreshed', refresh); window.removeEventListener('storage', refresh); };
  }, [user]);
  const rows = releaseCourses.filter(c => (lesson === 'all' || c.lessonId === lesson) && (skill === 'all' || c.skill === skill)).map(course => {
    const state = parseReleaseState(storage.read(releaseStateKey(course)), course);
    const observations = practice.filter(h => h.href.startsWith(`/practice/${course.lessonId}/${course.skill}/`)).flatMap(h => h.items.flatMap(item => item.result && typeof item.result.correct === 'boolean' ? [{ id: `${h.id}:${item.question.id}`, taskId: item.question.id, response: '', correct: item.result.correct, helpUsed: item.result.assisted !== false, submittedAt: new Date(item.result.submittedAt).toISOString(), selectionReason: 'ประวัติรอบฝึก' }] : []));
    return { course, state: { ...state, attempts: [...state.attempts, ...observations].sort((a, b) => Date.parse(a.submittedAt) - Date.parse(b.submittedAt)) } };
  }).filter(row => row.state.learned.length || row.state.attempts.length);
  if (!rows.length) return null;
  return <section className="release-evidence"><h2>ผลเรียนและฝึกบท 15–18</h2><p>แยกคำตอบแรกและการใช้ตัวช่วยตามทักษะ การตอบถูกครั้งเดียวยังไม่ใช่หลักฐานว่าชำนาญ</p>{rows.map(({ course, state }) => {
    const first = [...new Map([...state.attempts].reverse().map(a => [a.taskId, a])).values()];
    const subskills = [...new Set(course.tasks.map(q => q.subskill))];
    return <details className="release-card" key={`${course.lessonId}:${course.skill}`}><summary>บท {course.lessonId.slice(1)} · {course.title} · เรียน {state.learned.length}/{course.cards.length} ประเด็น · ตอบ {state.attempts.length} ครั้ง</summary>{subskills.map(subskill => {
      const ids = new Set(course.tasks.filter(q => q.subskill === subskill).map(q => q.id));
      const observations = first.filter(a => ids.has(a.taskId));
      return <p key={subskill}>{releaseSubskillLabel(subskill)}: คำตอบแรก {observations.length} ข้อ · ถูกโดยไม่เปิดตัวช่วย {observations.filter(a => a.correct && !a.helpUsed).length} · เปิดตัวช่วย {observations.filter(a => a.helpUsed).length}</p>;
    })}<Link className="button secondary" href={`/practice/${course.lessonId}/${course.skill}`}>ฝึกต่อ</Link></details>;
  })}</section>;
}

function releaseSubskillLabel(subskill: string) {
  const labels: Record<string, string> = { word_meaning: 'ความหมายของคำ', lexical_chunk_meaning: 'ความหมายของวลี', noun_article: 'Artikel เอกพจน์', plural_article: 'Artikel พหูพจน์', word_spelling: 'สะกดคำ', phrase_bounded_production: 'เขียนบทตอบตามข้อมูลที่กำหนด', grammar_bounded_production: 'ใช้โครงสร้างตามข้อมูลที่กำหนด', lexical_chunk_form: 'ประกอบวลี', phrase_dialogue_response: 'เลือกบทตอบ', phrase_word_order: 'เรียงคำถามและคำตอบ', possessor_reference: 'ระบุเจ้าของ', possessor_reference_plural: 'ระบุเจ้าของหลายคน', possessive_case_ending: 'รูปท้ายคำแสดงเจ้าของ', possessive_reference_and_inflection: 'เลือกและผันคำแสดงเจ้าของ', declarative_word_order: 'เรียงประโยคบอกเล่า', temporal_relation: 'ความสัมพันธ์ของเวลา', temporal_dative_inflection: 'รูป Dativ หลังคำบอกเวลา', werden_conjugation: 'ผัน werden', wollen_conjugation: 'ผัน wollen', sollen_conjugation: 'ผัน sollen', preposition_case_inflection: 'รูปคำหลังบุพบท', accompaniment_presence_meaning: 'บอกว่ามีหรือไม่มีสิ่งที่ไปด้วย', modal_sentence_word_order: 'เรียงประโยค Modalverb', formal_imperative_form: 'รูปคำสั่งสุภาพ', formal_imperative_word_order: 'เรียงคำสั่งสุภาพ' };
  return labels[subskill] ?? 'เลือกใช้โครงสร้าง';
}

function GuidedGrammarCard({ card, glossary, step }: {
  card: ReleaseCard;
  glossary: CourseGlossary;
  step: number;
}) {
  const teaching = grammarTeaching[card.id];

  return <article className="release-card">
    <h2>{card.title}</h2>
    {step === 0 ? <>
      <p>{teaching.situation}</p>
      <div className="grammar-principle-visual" data-transition={teaching.transition || undefined}>
        {teaching.visual.map(({ label, parts, meaning }, index) => (
          <div className="grammar-principle-scene" key={label}>
            {index === 1 && teaching.transition && <span className="grammar-principle-arrow" aria-hidden="true">→</span>}
            <h3>{label}</h3>
            <p lang="de">{parts[0]}{' '}
              {card.id === 'L18-imperativ-sie' && <span aria-hidden="true">→ </span>}
              <strong>{parts[1]}</strong>{' '}
              {card.id === 'L18-imperativ-sie' && <span aria-hidden="true">→ </span>}
              {parts[2]}
            </p>
            <p lang="th">{meaning}</p>
          </div>
        ))}
      </div>
      {teaching.principles.map(({ title, explanation }) => <section className="release-context" key={title}>
        <h3>{title}</h3>
        <p>{explanation}</p>
      </section>)}
    </> : step === 1 ? <>
      <Models models={card.models.slice(0, 1)} glossary={glossary}/>
      <p>{teaching.firstObservation}</p>
    </> : step === 2 ? <>
      <p>{teaching.comparison}</p>
      <div className="release-context">
        {teaching.forms.map(form => <p lang="de" key={form}>
          {form.split(/[\[\]]/).map((part, index) => index % 2
            ? <strong style={{ color: 'var(--sentence-main-verb)' }} key={index}>{part}</strong>
            : part)}
        </p>)}
      </div>
      <Models models={card.models.slice(1)} glossary={glossary}/>
      <p>{teaching.rule}</p>
    </> : <>
      <Context rows={card.context}/>
      {card.notes.map(note => <p key={note}>{note}</p>)}
    </>}
  </article>;
}

type PhraseTopic = { title: string; cardIds: string[] };

export function A13ReleaseCourse({ course, mode, onTrialComplete, startCardId, phraseTopic, onAdvancePhraseTopic }: { course: ReleaseCourse; mode: 'learn' | 'practice'; onTrialComplete?: () => void; startCardId?: string; phraseTopic?: PhraseTopic; onAdvancePhraseTopic?: (cardId: string) => void }) {
  const storage = useLessonState();
  const [state, setState] = useState<ReleaseState>(() => {
    const saved = parseReleaseState(storage.read(releaseStateKey(course)), course);
    if (phraseTopic) {
      const savedCard = course.cards[saved.cursor];
      const savedTopicCard = savedCard ?? course.cards.at(-1);
      if (savedTopicCard && phraseTopic.cardIds.includes(savedTopicCard.id)) return saved;
    }
    const index = course.cards.findIndex(card => card.id === startCardId);
    return !saved.active && index >= 0 && course.cards.slice(0, index).every(card => saved.learned.includes(card.id))
      ? { ...saved, cursor: index } : saved;
  });
  const [feedbackId, setFeedbackId] = useState<string | null>(() => state.active ? state.attempts.filter(a => a.taskId === state.active?.taskId && Date.parse(a.submittedAt) >= Date.parse(state.active.startedAt)).at(-1)?.id ?? null : null);
  const [grammarStep, setGrammarStep] = useState(0);
  const [returnedWords, setReturnedWords] = useState<number[]>([]);
  const [phase, setPhase] = useState<'model' | 'activity'>(() => state.active ? 'activity' : 'model');
  const persist = (next: ReleaseState) => { storage.write(releaseStateKey(course), JSON.stringify(next)); setState(next); };
  const task = course.tasks.find(q => q.id === state.active?.taskId);
  const checked = state.attempts.find(a => a.id === feedbackId);
  const phraseComplete = !!phraseTopic && state.cursor === course.cards.length && state.learned.length === course.cards.length;
  const currentCard = phraseComplete ? course.cards.at(-1) : course.cards[state.cursor];
  const card = !phraseTopic || (currentCard && phraseTopic.cardIds.includes(currentCard.id)) ? currentCard : undefined;
  const phraseCardNumber = phraseTopic && card ? phraseTopic.cardIds.indexOf(card.id) + 1 : phraseTopic?.cardIds.length ?? 0;
  function begin(next: ReleaseState, cardId?: string) {
    const choice = selectReleaseTask(course, next, Date.now(), cardId);
    if (!choice) return;
    setReturnedWords([]);
    setFeedbackId(null); setPhase('activity');
    const now = new Date().toISOString();
    persist({ ...next, round: mode === 'practice' ? next.round ?? { id: crypto.randomUUID(), startedAt: now, limit: 10 } : next.round, active: { taskId: choice.task.id, draft: '', helpUsed: false, startedAt: now, selectionReason: choice.reason, origin: mode, learningCardId: mode === 'learn' ? cardId ?? null : null } });
  }
  function learnAndTry() {
    if (!card) return;
    const next = { ...state, learned: [...new Set([...state.learned, card.id])] };
    begin(next, card.id);
  }
  function draft(value: string) {
    if (state.active && !checked) persist({ ...state, active: { ...state.active, draft: value } });
  }
  function check() {
    if (!task || !state.active || checked) return;
    const response = task.kind === 'order' ? releaseOrderIndices(state.active.draft, task).map(index => task.tokens[index]).join(' ') : state.active.draft.trim();
    const attempt = { id: crypto.randomUUID(), taskId: task.id, response, correct: gradeReleaseTask(task, response), helpUsed: state.active.helpUsed, submittedAt: new Date().toISOString(), selectionReason: state.active.selectionReason };
    persist({ ...state, attempts: [...state.attempts, attempt] }); setFeedbackId(attempt.id);
  }
  function next() {
    if (state.active?.origin !== mode) {
      const taughtCurrent = state.active?.origin === 'learn' && state.active.learningCardId === card?.id;
      persist({ ...state, active: null, cursor: taughtCurrent ? Math.min(course.cards.length, state.cursor + 1) : state.cursor });
      setFeedbackId(null); setPhase('model'); onTrialComplete?.(); return;
    }
    if (mode === 'practice') {
      if (state.round && state.attempts.filter(a => Date.parse(a.submittedAt) >= Date.parse(state.round?.startedAt ?? '')).length >= state.round.limit) {
        persist({ ...state, active: null, round: null }); setFeedbackId(null); setPhase('model'); return;
      }
      begin({ ...state, active: null }); return;
    }
    setGrammarStep(0);
    const cursor = state.active.learningCardId === card?.id ? Math.min(course.cards.length, state.cursor + 1) : state.cursor;
    persist({ ...state, cursor, active: null });
    setFeedbackId(null);
    setPhase('model');
    const nextCard = course.cards[cursor];
    if (nextCard) onAdvancePhraseTopic?.(nextCard.id);
    onTrialComplete?.();
  }
  const selected = task && state.active ? releaseOrderIndices(state.active.draft, task) : [];
  const isLastPhraseCheck = !!phraseTopic && state.active?.origin === 'learn'
    && state.active.learningCardId === card?.id && state.cursor === course.cards.length - 1
    && state.learned.length === course.cards.length;
  const canCheck = task && state.active && (task.kind === 'order' ? selected.length === task.tokens.length : !!state.active.draft.trim());
  const dialogueTarget = phraseTopic && task && task.kind !== 'write' && task.cue
    ? /-([AB])-(?:try-)?v[0-9]+$/.exec(task.id)?.[1]
    : undefined;
  const responseControls = task && state.active && <>
      {task.startWith && <p>เริ่มด้วย <strong lang="de">{task.startWith}</strong></p>}
      {task.kind === 'choice' && dialogueTarget && <div className="release-order-answer l15-phrase-blank" aria-live="polite">
        <span lang={state.active.draft ? 'de' : undefined}>{state.active.draft || 'เลือกคำตอบด้านล่าง'}</span>
      </div>}
      {task.kind === 'choice' && <div className="release-options">{task.options.map(option => <button className={`button secondary${state.active?.draft === option ? ' selected' : ''}`} aria-pressed={state.active?.draft === option} disabled={!!checked} onClick={() => draft(option)} key={option}>{option}</button>)}</div>}
      {task.kind === 'write' && <div className="release-answer-area">{task.spelling && task.noun && <NounPrefix noun={{ article: task.noun.article, color: task.noun.plural ? 'plural' : task.noun.article, label: `${task.noun.article} ${task.noun.word}` }} />}<input aria-label="คำตอบภาษาเยอรมัน" autoComplete="off" autoCapitalize="off" spellCheck={false} disabled={!!checked} value={state.active.draft} onChange={event => draft(event.target.value)} />{!checked && <div className="release-characters">{['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(letter => <button className="button secondary" key={letter} onClick={() => draft((state.active?.draft ?? '') + letter)}>{letter}</button>)}</div>}</div>}
      {task.kind === 'order' && <>
        <div className={`release-order-answer${dialogueTarget ? ' l15-phrase-blank' : ''}`} lang={selected.length ? 'de' : undefined} aria-live="polite">
          {selected.length ? selected.map(index =>
            <button className="button secondary" key={index} disabled={!!checked} aria-label={`คืนคำ ${task.tokens[index]}`} onClick={() => {
              if (phraseTopic) setReturnedWords(words => [...words.filter(word => word !== index), index]);
              draft(JSON.stringify(selected.filter(word => word !== index)));
            }}>{task.tokens[index]}</button>
          ) : 'เลือกคำตามลำดับ'}
        </div>
        <div className="release-options">
          {[
            ...task.tokens.flatMap((_, index) => returnedWords.includes(index) ? [] : [index]),
            ...returnedWords,
          ].filter(index => !phraseTopic || !selected.includes(index)).map(index => (
            <button className="button secondary" key={index} disabled={!!checked || selected.includes(index)} lang="de" onClick={() => draft(JSON.stringify([...selected, index]))}>{task.tokens[index]}</button>
          ))}
        </div>
        {!phraseTopic && !checked && <button className="button secondary" onClick={() => draft(JSON.stringify(selected.slice(0, -1)))}>ย้อนคำล่าสุด</button>}
      </>}
  </>;
  const guidedGrammar = mode === 'learn' && course.skill === 'grammar' &&
    (course.lessonId === 'L17' || course.lessonId === 'L18');
  const grammarCard = state.active?.learningCardId
    ? course.cards.find(entry => entry.id === state.active?.learningCardId) ?? card
    : card;
  const grammarIndex = `/learn/${course.lessonId}/grammar`;
  const grammarPage = phase === 'activity' ? 4 : grammarStep;
  function goGrammarPage(page: number) {
    if (page < 4) {
      if (phase === 'activity' && state.active && !checked && !state.active.helpUsed) {
        persist({ ...state, active: { ...state.active, helpUsed: true } });
      }
      setGrammarStep(page);
      setPhase('model');
    } else if (state.active) {
      setPhase('activity');
    } else {
      learnAndTry();
    }
  }

  return <section className={`release-course phrase-teaching-models${phraseTopic ? ' guided-learning phrase-dialogue-learning l15-phrase-topic' : guidedGrammar ? ' guided-learning release-grammar-learning' : ''}`}>
    {phraseTopic ? <h1 className="sr-only">{phraseTopic.title}</h1> : guidedGrammar ? <h1 className="sr-only">ไวยากรณ์ บท {Number(course.lessonId.slice(1))}</h1> : <header className="page-heading"><Link href={`/lesson/${course.lessonId}`}>บท {Number(course.lessonId.slice(1))}</Link><h1>{course.title}</h1><p>{course.purpose}</p></header>}
    {course.skill === 'vocabulary' && <div className="release-article-legend"><ArticleLegend /></div>}
    {phraseTopic ? <div className="vocabulary-image-progress" aria-label={`บทสนทนา ${phraseCardNumber} จาก ${phraseTopic.cardIds.length}`}>
      <span>{phraseCardNumber} / {phraseTopic.cardIds.length}</span>
      <div className="vocabulary-image-progress-track" aria-hidden="true"><span style={{ width: `${phraseCardNumber / phraseTopic.cardIds.length * 100}%` }} /></div>
    </div> : guidedGrammar ? grammarCard && <>
      <nav className="learning-category-tabs" aria-label="หัวข้อที่กำลังเรียน">
        {['หลักการ', 'ตัวอย่าง', 'เปรียบเทียบ', 'สรุป', 'ทดสอบ'].map((label, page) => <button type="button" key={label}
          aria-current={grammarPage === page ? 'page' : undefined}
          disabled={page === 4 && !state.active && grammarStep < 3}
          onClick={() => goGrammarPage(page)}>{label}</button>)}
      </nav>
      <div className="vocabulary-image-progress" aria-label="ความคืบหน้าในการ์ด">
        <span>{grammarPage + 1} / 5</span>
        <div className="vocabulary-image-progress-track" aria-hidden="true">
          <span style={{ width: `${(grammarPage + 1) * 20}%` }}/>
        </div>
      </div>
    </> : <nav className="release-navigation"><Link href={`/learn/${course.lessonId}/${course.skill}`}>เรียนรู้</Link><Link href={`/practice/${course.lessonId}/${course.skill}`}>ฝึกสิ่งที่เรียนแล้ว</Link></nav>}
    {guidedGrammar && grammarCard && grammarTeaching[grammarCard.id] && phase === 'model'
      ? <GuidedGrammarCard key={grammarCard.id} card={grammarCard} glossary={course.glossary} step={grammarStep}/>
      : phase === 'activity' && task && state.active ? <article className="release-card phrase-teaching-task">
      {state.active.origin !== mode && <p role="status">ทำโจทย์ที่ค้างให้เสร็จ แล้วกลับไป{mode === 'learn' ? 'เรียน' : 'ฝึก'}</p>}{!phraseTopic && !guidedGrammar && <p className="release-note">{state.active.selectionReason}</p>}{mode === 'practice' && state.round && <p>รอบละไม่เกิน 10 ข้อ · ตอบแล้ว {state.attempts.filter(a => Date.parse(a.submittedAt) >= Date.parse(state.round?.startedAt ?? '')).length}</p>}<h2>{phraseTopic ? task.kind === 'order' ? 'เรียงคำให้เป็นประโยค' : task.kind === 'choice' ? 'เลือกคำตอบให้ตรงกับสถานการณ์' : 'เขียนประโยคภาษาเยอรมัน' : task.prompt}</h2>
      {dialogueTarget ? <div className="l15-phrase-model-layout l15-phrase-exercise-layout">
        <aside aria-label="สถานการณ์"><L15PhraseContext rows={task.context}/></aside>
        <div className="l15-phrase-exercise-turns">
          {(['A', 'B'] as const).map(speaker => <div className="l15-phrase-exercise-turn" key={speaker}>
            <span className="release-speaker" aria-label={speaker === 'A' ? 'A คำถาม' : 'B คำตอบ'}>{speaker}</span>
            {speaker === dialogueTarget
              ? <div className="l15-phrase-response" role="group" aria-label={`เติมประโยค ${speaker}`}>{responseControls}</div>
              : <p className="release-cue" lang="de">{task.cue}</p>}
          </div>)}
        </div>
      </div> : phraseTopic ? <L15PhraseContext rows={task.context}/> : <Context rows={task.context}/>}
      {!dialogueTarget && task.cue && <p lang="de" className="release-cue">{!task.articleTarget && !task.spelling && task.noun ? <NounText text={task.cue} item={nounItem(task.noun)} /> : task.cue}</p>}
      {!dialogueTarget && responseControls}
      {!checked ? <div className="release-actions"><button className="button primary" disabled={!canCheck} onClick={check}>ตรวจคำตอบ</button>{!guidedGrammar && <button className="button secondary" disabled={state.active.helpUsed} onClick={() => persist({ ...state, active: state.active ? { ...state.active, helpUsed: true } : null })}>ดูตัวอย่างช่วย</button>}</div> : <div className="release-feedback" role="status"><h3>{checked.correct ? 'ถูกต้อง' : 'ลองเทียบกับตัวอย่างนี้'}</h3><p>คำตอบของคุณ: <span lang="de">{checked.response}</span></p><p>คำตอบ: <span lang="de">{task.spelling && task.noun ? <NounText text={`${task.noun.article} ${task.noun.word}`} item={nounItem(task.noun)} /> : task.acceptedAnswers[0]}</span></p>{task.articleTarget && task.noun && <p><NounText text={`${task.noun.article} ${task.noun.word}`} item={nounItem(task.noun)} /></p>}{phraseTopic ? <L15PhraseDialogue key={task.id} models={task.feedback.models} glossary={course.glossary}/> : <Models models={task.feedback.models} noun={task.noun} glossary={course.glossary} />}<p data-feedback-category={releaseResponseFeedback(course, task, checked.response).category}>{releaseResponseFeedback(course, task, checked.response).message}</p>{guidedGrammar ? null : isLastPhraseCheck ? <div className="guided-navigation">
        <Link className="button secondary" href="/learn/L15/phrases" onNavigate={next}>กลับไปเลือกหัวข้อ</Link>
        <Link className="button primary" href="/practice/L15/phrases" onNavigate={next}>ฝึกสิ่งที่เพิ่งเรียน</Link>
      </div> : <button className="button primary" onClick={next}>{phraseTopic ? 'ถัดไป' : mode === 'learn' ? 'เรียนประเด็นต่อไป' : 'โจทย์แนะนำถัดไป'}</button>}{mode === 'learn' && !phraseTopic && !guidedGrammar && <Link className="button secondary" href={`/practice/${course.lessonId}/${course.skill}/basic?guided=${encodeURIComponent(state.active.learningCardId ?? '')}`} onClick={() => persist({ ...state, active: null, cursor: state.active?.learningCardId === card?.id ? Math.min(course.cards.length, state.cursor + 1) : state.cursor })}>ฝึกสิ่งที่เพิ่งเรียน</Link>}</div>}
      <ExerciseReportButton context={{lessonId:course.lessonId,skill:course.skill,questionId:task.id,questionVersion:task.version,bankKey:releaseStateKey(course),...(state.round?{sessionId:state.round.id}:{}),prompt:[task.prompt,task.cue,task.startWith?"เริ่มด้วย "+task.startWith:"",...task.context.map(row=>row.join(" · ")),task.kind==='choice'?task.options.join(" | "):""].filter(Boolean).join("\n"),learnerAnswer:checked?.response??(task.kind==='order'?selected.map(index=>task.tokens[index]).join(' '):state.active.draft),checked:!!checked,...(checked?{correct:checked.correct,expectedAnswers:task.acceptedAnswers,feedback:releaseResponseFeedback(course,task,checked.response).message}:{})}} />
      {state.active.helpUsed && !checked && !guidedGrammar && <div className="release-help"><p>คำตอบนี้จะบันทึกว่าใช้ตัวช่วย</p>{course.cards.filter(c => task.requiredCardIds.includes(c.id)).map(c => phraseTopic
        ? <article className="release-card" key={c.id}><h3>{c.purpose}</h3><Context rows={c.context}/><L15PhraseDialogue models={c.models} glossary={course.glossary}/></article>
        : <Card card={c} key={c.id} glossary={course.glossary} />)}</div>}
    </article> : phraseTopic ? card ? <article className="guided-card release-card phrase-teaching-models">
      <h2>{card.purpose}</h2>
      <div className="l15-phrase-model-layout">
        <aside aria-label="สถานการณ์">
          <L15DialogueAudio models={card.models}/>
          <L15PhraseContext rows={card.context}/>
        </aside>
        <L15PhraseDialogue key={card.id} models={card.models} glossary={course.glossary} audioInContext/>
      </div>
      <div className="guided-navigation">
        <Link className="button secondary" href="/learn/L15/phrases">กลับไปเลือกหัวข้อ</Link>
        {phraseComplete
          ? <Link className="button primary" href="/practice/L15/phrases">ฝึกสิ่งที่เพิ่งเรียน</Link>
          : <button className="button primary" onClick={learnAndTry}>ลองตอบ</button>}
      </div>
    </article> : null : mode === 'learn' && card ? <>{!guidedGrammar && <><p>ประเด็น {state.cursor + 1} / {course.cards.length}</p><progress value={state.cursor} max={course.cards.length} /></>}<Card card={card} glossary={course.glossary} /><div className={guidedGrammar ? 'release-grammar-next' : undefined}><button className="button primary" onClick={learnAndTry}>ลองใช้สิ่งที่เพิ่งเรียน</button></div></> : <article className="release-card"><h2>{mode === 'learn' ? 'เรียนครบส่วนนี้แล้ว' : 'ฝึกจากสิ่งที่เรียนแล้ว'}</h2><p>เรียนแล้ว {state.learned.length} / {course.cards.length} ประเด็น</p><p>ผลจะแยกตามสิ่งที่โจทย์วัด การดูตัวอย่างหรือทำถูกครั้งเดียวยังไม่ถือว่าชำนาญ</p>{state.learned.length ? <button className="button primary" onClick={() => begin({ ...state, active: null })}>เริ่มรอบแนะนำ</button> : <Link className="button primary" href={`/learn/${course.lessonId}/${course.skill}`}>เริ่มเรียนก่อนฝึก</Link>}<div className="release-topic-list">{course.cards.filter(c => state.learned.includes(c.id)).map(c => <button className="button secondary" key={c.id} onClick={() => begin({ ...state, active: null }, c.id)}>ฝึก {c.title}</button>)}</div></article>}
    {guidedGrammar && grammarCard && <footer className="ownership-footer">
      {grammarPage > 0
        ? <button className="button secondary" onClick={() => goGrammarPage(grammarPage - 1)}>ย้อนกลับ</button>
        : <Link className="button secondary" href={grammarIndex}>ย้อนกลับ</Link>}
      {grammarPage === 4 && checked && grammarCard.id === course.cards.at(-1)?.id
        ? <Link className="button primary" href={`/practice/${course.lessonId}/grammar/basic?guided=${encodeURIComponent(grammarCard.id)}`} onNavigate={next}>ถัดไป</Link>
        : <button className="button primary" disabled={grammarPage === 4 && !checked}
            onClick={() => grammarPage < 4 ? goGrammarPage(grammarPage + 1) : next()}>ถัดไป</button>}
    </footer>}
  </section>;
}
