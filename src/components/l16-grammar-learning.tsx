"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import type { ReleaseCourse } from '@/lib/a13-release';
import { parseReleaseState, releaseStateKey } from '@/lib/a13-release';
import { l16GrammarCards } from '@/lib/l16-grammar-cards';
import { emptyL16GrammarState } from '@/lib/l16-grammar-state';
import { Context, Models } from './a13-release-course';
import { useLessonState } from './lesson-state-provider';

const summaryRows = [
  ['จากตอนนี้ไปข้างหน้า', 'in + ระยะเวลา', 'in einer Stunde', 'อีกหนึ่งชั่วโมง'],
  ['ย้อนจากตอนนี้', 'vor + ระยะเวลา', 'vor einem Tag', 'หนึ่งวันที่แล้ว'],
  ['ก่อนเหตุการณ์', 'vor + เหตุการณ์', 'vor dem Termin', 'ก่อนนัด'],
  ['หลังเหตุการณ์', 'nach + เหตุการณ์', 'nach dem Unterricht', 'หลังเลิกเรียน'],
];

const exampleTimelines = [
  { order: [0, 1], reference: 0, phrase: 'in einer Stunde' },
  { order: [1, 0], reference: 0, phrase: 'vor einem Tag' },
  { order: [1, 0], reference: 0, phrase: 'vor dem Termin' },
  { order: [0, 1], reference: 0, phrase: 'nach dem Unterricht' },
];

const timelines = [
  {
    title: 'นับจากตอนนี้',
    anchor: 'ตอนนี้',
    points: [
      { form: 'vor + ระยะเวลา', example: 'vor einem Tag', meaning: 'หนึ่งวันที่แล้ว' },
      { form: 'in + ระยะเวลา', example: 'in einer Stunde', meaning: 'อีกหนึ่งชั่วโมง' },
    ],
  },
  {
    title: 'เทียบกับเหตุการณ์',
    anchor: 'เหตุการณ์ที่พูดถึง',
    points: [
      { form: 'vor + เหตุการณ์', example: 'vor dem Termin', meaning: 'ก่อนนัด' },
      { form: 'nach + เหตุการณ์', example: 'nach dem Unterricht', meaning: 'หลังเลิกเรียน' },
    ],
  },
];

export function L16GrammarLearning({ course, index }: { course: ReleaseCourse; index: number }) {
  const router = useRouter();
  const storage = useLessonState();
  const cards = l16GrammarCards(course);
  const card = cards[index];
  if (!card) return null;
  const timeline = exampleTimelines[index];

  function next() {
    const latest = parseReleaseState(storage.read(releaseStateKey(course)), course);
    const current = latest.guidedL16 ?? emptyL16GrammarState();
    if (index > current.completed.length) return;
    const count = Math.max(current.completed.length, index + 1);
    const completed = Array.from({ length: count }, (_, position) => position);
    const learned = count === cards.length ? [...new Set([...latest.learned, course.cards[0].id])] : latest.learned;
    storage.write(releaseStateKey(course), JSON.stringify({
      ...latest,
      guidedL16: { version: 1, completed },
      learned,
      cursor: count === cards.length ? Math.max(latest.cursor, 1) : latest.cursor,
    }));
    router.push(index === cards.length - 1 ? '/practice/L16/grammar' : `/learn/L16/grammar/${cards[index + 1].slug}`);
  }

  return <main className="guided-learning l16-grammar-learning" aria-label={`ไวยากรณ์บท 16 การ์ด ${index + 1} จาก 5`}>
    <div className="vocabulary-image-progress"><span>{index + 1} / {cards.length}</span><div className="vocabulary-image-progress-track" aria-hidden="true"><span style={{ width: `${(index + 1) / cards.length * 100}%` }}/></div></div>
    <section className="guided-card ownership-teaching-card">
      <header className="ownership-heading"><h1>{card.title}</h1><p>{card.purpose}</p></header>
      {timeline ? <>
        <figure className="l16-timeline">
          <figcaption>เส้นเวลาของตัวอย่าง</figcaption>
          <div className="l16-timeline-axis l16-timeline-example-axis">
            {timeline.order.map(position => {
              const [label, time] = card.context[position];
              const reference = position === timeline.reference;
              return <div className={reference ? 'l16-timeline-anchor' : 'l16-timeline-point'} key={label}>
                <strong>{time}</strong>
                <span>{label}</span>
                {reference ? <span>จุดอ้างอิง</span> : <span lang="de">{timeline.phrase}</span>}
              </div>;
            })}
          </div>
        </figure>
        <div className="l16-grammar-layout">
          <aside className="l16-grammar-context"><h2>ดูจุดอ้างอิงเวลา</h2><Context rows={card.context}/><p>{card.explanation}</p></aside>
          <div className="l16-grammar-example"><h2>ดูประโยคตัวอย่าง</h2><Models models={card.models} glossary={course.glossary}/></div>
        </div>
      </> : <div className="l16-grammar-summary">
        <p>{card.explanation}</p>
        {timelines.map(({ title, anchor, points }) => (
          <figure className="l16-timeline" key={title}>
            <figcaption>{title}</figcaption>
            <div className="l16-timeline-axis">
              <div className="l16-timeline-point">
                <strong>{points[0].form}</strong>
                <span lang="de">{points[0].example}</span>
                <span>{points[0].meaning}</span>
              </div>
              <div className="l16-timeline-anchor">{anchor}</div>
              <div className="l16-timeline-point">
                <strong>{points[1].form}</strong>
                <span lang="de">{points[1].example}</span>
                <span>{points[1].meaning}</span>
              </div>
            </div>
          </figure>
        ))}
        <div className="l16-summary-grid">
          {summaryRows.map(row => <article className="l16-summary-item" key={row[1]}>
            <h2>{row[0]}</h2><strong>{row[1]}</strong>
            <p><span lang="de">{row[2]}</span><span>{row[3]}</span></p>
          </article>)}
        </div>
        <div className="l16-grammar-dative"><h2>สังเกตรูปคำหลังบุพบท</h2><p>ในตัวอย่างเหล่านี้ in, vor และ nach ใช้กับ Dativ: <span lang="de">einer Stunde</span>, <span lang="de">einem Tag</span>, <span lang="de">dem Termin</span> และ <span lang="de">dem Unterricht</span></p></div>
      </div>}
    </section>
    <footer className="ownership-footer">
      <Link className="button secondary" href={index === 0 ? '/learn/L16/grammar' : `/learn/L16/grammar/${cards[index - 1].slug}`}>{index === 0 ? 'กลับไปเลือกการ์ด' : 'ย้อนกลับ'}</Link>
      <button className="button primary" onClick={next}>{index === cards.length - 1 ? 'เรียนครบแล้ว · ฝึกสิ่งที่เรียน' : 'หน้าถัดไป'}<ArrowRight size={18}/></button>
    </footer>
  </main>;
}
