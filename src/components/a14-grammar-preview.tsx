"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Volume2 } from "lucide-react";
import { a14Principles } from "@/data/a14-grammar-principles";
import { a14GrammarCourses, a14GrammarTaskId } from "@/data/a14-grammar-courses";
import { gradeReleaseTask, parseReleaseState, releaseStateKey, type ReleaseAttempt } from "@/lib/a13-release";
import { useLessonState } from "./lesson-state-provider";
import cards from "@/data/a14-grammar-preview.json";
import { useVocabularyAudio } from "./vocabulary-audio";

type Card = typeof cards[number];
type Result = {
  id?: string;
  responseId: string;
  targetId: string;
  subskill: string;
  mode: "recognition" | "constrained-production";
  difficulty: number;
  assistance: string[];
  response: string;
  correct: boolean;
  submittedAt: string;
};
type Progress = {
  layout: 2;
  page: number;
  seen: string[];
  drafts: string[];
  attempts: Result[][];
};
const empty = (): Progress => ({layout: 2, page: 0, seen: [], drafts: ["", ""], attempts: [[], []]});
const roles: Record<string, string> = {
  subject: "ประธาน", verb: "กริยาผัน", auxiliary: "กริยาผัน", time: "เวลา", connector: "คำเชื่อม",
};
const normalize = (value: string) => value.normalize("NFC").trim().replace(/[.!?]+$/, "").trim().replace(/\s+/g, " ").toLocaleLowerCase("de");
const modelText = (model: Card["models"][number]) =>
  model.groups.map(group => group.text.replace(/[\[\]]/g, "")).join(" ");
const complete = (state: Progress) => state.attempts.every(list => list.length > 0);

function read(key: string): Progress {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? "null");
    if (data && Array.isArray(data.seen) && data.drafts?.length === 2 &&
        data.attempts?.length === 2 && data.attempts.every(Array.isArray)) {
      if (data.layout === 2 && [0,1,2,3,4,5].includes(data.page)) return data;
      const oldPages = [0, 2, 4, 5];
      if (Number.isInteger(data.page) && oldPages[data.page] !== undefined) {
        return { ...data, layout: 2, page: oldPages[data.page] };
      }
    }
  } catch { /* A disabled browser store still allows a single lesson. */ }
  return empty();
}

export default function GrammarPreview({userId, lessonId, slug, account}: {
  userId: string; lessonId: string; slug?: string; account: boolean;
}) {
  const storage = useLessonState();
  const course = a14GrammarCourses.find(entry => entry.lessonId === lessonId)!;
  const accountKey = releaseStateKey(course);
  const lesson = cards.filter(card => card.id.startsWith(lessonId + "-"));
  const base = "/learn/" + lessonId + "/grammar";
  const key = (card: Card) => "a14-grammar-preview:v1:" + userId + ":" + card.id;
  const [records, setRecords] = useState(() => {
    if (!account) return lesson.map(card => read(key(card)));
    const saved = parseReleaseState(storage.read(accountKey), course);
    return lesson.map(card => {
      const checkpoint = saved.a14Grammar?.[card.id];
      const attempts = card.checks.map((_, question) => saved.attempts
        .filter(attempt => attempt.taskId === a14GrammarTaskId(card.id, question))
        .map((attempt): Result => ({
          id: attempt.id, responseId: attempt.taskId, targetId: card.id, subskill: card.subskill,
          mode: question === 0 ? "recognition" : "constrained-production",
          difficulty: question + 1, assistance: attempt.helpUsed ? ["prior-feedback"] : [],
          response: attempt.response, correct: attempt.correct, submittedAt: attempt.submittedAt,
        })));
      return { ...empty(), ...checkpoint, attempts };
    });
  });
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(false);
  const {play, error} = useVocabularyAudio();
  const index = lesson.findIndex(card => card.subskill === slug);
  const number = Number(lessonId.slice(1));
  if (index < 0 || records.slice(0,index).some(record => !complete(record))) {
    return <main className="vocabulary-learning" aria-label={`การ์ดไวยากรณ์บท ${number}`}>
      {lesson.map((card,i) => {
        const available = i === 0 || records.slice(0,i).every(complete);
        const record = records[i];
        const content = <>
          <span className="alphabet-entry-symbols" aria-hidden="true">{card.symbol}</span>
          <span className="alphabet-entry-copy">
            <span className="eyebrow">GRAMMATIK · {i+1} / {lesson.length}</span>
            <span className="alphabet-entry-title"><strong>{card.title}</strong></span>
            <small>{complete(record) ? "เรียนแล้ว · ทบทวนได้" : !available ? "เรียนการ์ดก่อนหน้าให้ครบก่อน" : record.page ? "เรียนต่อ" : "เริ่มเรียน"}</small>
          </span>
          <span className="alphabet-entry-arrow" aria-hidden="true">→</span>
        </>;
        return available ? <Link key={card.id} className="alphabet-entry-card" href={base + "/" + card.subskill}>{content}</Link>
          : <div key={card.id} className="alphabet-entry-card" aria-disabled="true">{content}</div>;
      })}
    </main>;
  }

  const card = lesson[index];
  const state = records[index];
  const page = state.page;
  const model = page === 1 || page === 2 ? card.models[page - 1] : undefined;
  const q = page - 4;
  const task = card.checks[q];
  const draft = state.drafts[q];
  const attempts = state.attempts[q];
  const result = retry ? undefined : attempts?.at(-1);
  const answer = task?.prompt.replace("___", task.answers[0]);
  const last = index === lesson.length - 1;
  const next = last ? base : base + "/" + lesson[index+1].subskill;

  function save(patch: Partial<Progress>, attempt?: ReleaseAttempt) {
    const updated = {...state, ...patch};
    setRecords(records.map((record,i) => i === index ? updated : record));
    try {
      if (account) {
        const saved = parseReleaseState(storage.read(accountKey), course);
        const {page, seen, drafts} = updated;
        storage.write(accountKey, JSON.stringify({
          ...saved,
          learned: seen.includes(card.id + "-model-v1") && seen.includes(card.id + "-context-v1")
            ? [...new Set([...saved.learned, card.id])] : saved.learned,
          attempts: attempt ? [...saved.attempts, attempt] : saved.attempts,
          a14Grammar: { ...saved.a14Grammar, [card.id]: {page, seen, drafts, updatedAt: Date.now()} },
        }));
      } else localStorage.setItem(key(card), JSON.stringify(updated));
      setFailed(false);
    } catch { setFailed(true); }
  }
  function move(to: number) {
    window.speechSynthesis?.cancel();
    setRetry(false);
    const seen = new Set(state.seen);
    if (model) seen.add(card.id + (page === 1 ? "-model-v1" : "-context-v1"));
    save({page: to, seen: [...seen]});
  }
  function type(value: string) {
    save({drafts: state.drafts.map((text,i) => i === q ? value : text)});
  }
  function submit() {
    if (result || !normalize(draft) || state.seen.length < 2) return;
    const taskId = a14GrammarTaskId(card.id, q);
    const canonical = course.tasks.find(entry => entry.id === taskId);
    if (!canonical) return;
    const choice = task.options.length > 0;
    const attempt: Result = {
      id: account ? crypto.randomUUID() : undefined,
      responseId: taskId,
      targetId: card.id, subskill: card.subskill,
      mode: choice ? "recognition" : "constrained-production",
      difficulty: choice ? 1 : 2,
      assistance: [choice ? "options" : "sentence-frame", ...(task.hint ? ["cue"] : []), ...(retry ? ["prior-feedback"] : [])],
      response: draft, correct: account ? gradeReleaseTask(canonical, draft) : task.answers.some(value => normalize(value) === normalize(draft)),
      submittedAt: new Date().toISOString(),
    };
    save({ attempts: state.attempts.map((list,i) => i === q ? [...list,attempt] : list) }, attempt.id ? {
      id: attempt.id, taskId, response: draft, correct: attempt.correct, submittedAt: attempt.submittedAt,
      helpUsed: retry, selectionReason: "ทดสอบท้ายการ์ด",
    } : undefined);
    setRetry(false);
  }
  function listen(text: string) {
    return <button type="button" className="button secondary a14-grammar-listen" onClick={() => play(text)}><Volume2 size={19}/> ฟังเสียง</button>;
  }
  return <main className="guided-learning a14-grammar-lesson">
    <nav className="learning-category-tabs" aria-label="หัวข้อที่กำลังเรียน">
        {["หลักการ", "ตัวอย่าง", "เปรียบเทียบ", "สรุป", "ทดสอบ"].map((title,i) => <button key={title} type="button"
          aria-current={Math.min(page, 4) === i ? "page" : undefined} disabled={i > 1 && i > state.seen.length + (i === 4 ? 2 : 1)}
          onClick={() => move(i === 4 && state.attempts[0].length && !complete(state) ? 5 : i)}>{title}</button>)}
    </nav>
    <div className="vocabulary-image-progress"><span>{page+1} / 6</span>
      <div className="vocabulary-image-progress-track"><span style={{width:((page+1) / 6 * 100)+"%"}}/></div>
    </div>
    <section className="guided-card a14-grammar-panel">
      <h1>{card.title}</h1>
      {page === 0 ? <>
        <p>{a14Principles[card.id]}</p>
        <aside className="a14-grammar-note">
          {card.models.map(model => <div key={model.thai}>
            <strong lang="de">{modelText(model)}</strong>
            <p>{model.thai}</p>
          </div>)}
        </aside>
      </> : page === 3 ? <>
        {card.models.map(model => <aside key={model.note} className="a14-grammar-note">{model.note}</aside>)}
      </> : model ? <>
        {page === 2 && <p>{card.models[0].thai} · <span lang="de">
          {modelText(card.models[0])}
        </span></p>}
        <div className="a14-grammar-sentence" lang="de">
          {model.groups.map((group,i) => <span key={i} data-role={group.role}>
            <strong>{group.text.split(/[\[\]]/).map((part,j) => j%2 ? <em key={j}>{part}</em> : part)}</strong>
            <small lang="th">{("label" in group && group.label) || roles[group.role]}</small>
          </span>)}
        </div>
        <p>{model.thai}</p>
        {listen(modelText(model))}
        <aside className="a14-grammar-note">{model.note}</aside>
      </> : result ? <div role="status" className="a14-grammar-feedback" data-correct={result.correct}>
        <b>{result.correct ? "ถูกต้อง" : "ยังไม่ถูก"}</b>
        {!result.correct && <p>คำตอบของคุณ · {result.response}</p>}
        <strong lang="de">{answer}</strong>
        <p>{task.thai}</p>
        {listen(answer)}
        <aside className="a14-grammar-note">{task.reason}</aside>
        <button type="button" className="a14-grammar-retry" onClick={() => {type(""); setRetry(true);}}>ลองตอบอีกครั้ง</button>
      </div> : <form onSubmit={event => {event.preventDefault(); submit();}}>
        <p>{task.options.length ? "เลือกคำตอบ" : "เติมคำในช่องว่าง"} {q+1} / 2</p>
        {task.hint && <p>{task.hint}</p>}
        <strong className="a14-grammar-prompt" lang="de">{task.prompt}</strong>
        {task.options.length ? <div className="a14-grammar-options">{task.options.map(option =>
          <button type="button" key={option} aria-pressed={draft === option} onClick={() => type(option)}>{option}</button>)}</div>
          : <><input aria-label="คำตอบภาษาเยอรมัน" value={draft} lang="de" maxLength={100} spellCheck={false} autoComplete="off" autoCapitalize="off" onChange={event => type(event.target.value)}/>
            <div className="a14-grammar-keys">{["ä","ö","ü","ß"].map(letter => <button key={letter} type="button" onClick={() => type(draft+letter)}>{letter}</button>)}</div></>}
        <button className="button primary" type="submit" disabled={!normalize(draft)}>ตรวจคำตอบ <Check size={17}/></button>
      </form>}
      {error && <p role="alert">{error}</p>}
      {failed && <p role="alert">บันทึกไม่สำเร็จ หากออกจากหน้านี้ข้อมูลอาจหาย</p>}
    </section>
    <footer className="ownership-footer">
      {page === 0 ? <Link className="button secondary" href={base}>ย้อนกลับ</Link>
        : <button className="button secondary" onClick={() => move(page-1)}>ย้อนกลับ</button>}
      {(page < 4 || result) && (page < 5 ?
        <button className="button primary" onClick={() => move(page+1)}>ถัดไป <ArrowRight size={17}/></button>
        : <Link className="button primary" href={next}>ถัดไป <ArrowRight size={17}/></Link>)}
    </footer>
  </main>;
}
