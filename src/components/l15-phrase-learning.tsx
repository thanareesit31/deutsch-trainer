"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { parseReleaseState, releaseStateKey, type ReleaseCourse } from '@/lib/a13-release';
import { A13ReleaseCourse } from './a13-release-course';
import { useLessonState } from './lesson-state-provider';

const topics = [
  { slug: 'show-rooms', title: 'แนะนำห้อง', detail: 'ถามว่าห้องนี้คือห้องอะไร และถามว่าที่พักมีระเบียงไหม', image: '/images/lektion-15-vocabulary/arbeitszimmer.png', cardIds: ['L15-D01', 'L15-D02'] },
  { slug: 'give-opinions', title: 'แสดงความคิดเห็น', detail: 'ถามและบอกว่าคิดอย่างไรกับห้องหรือสวน', image: '/images/lektion-15-vocabulary/garten.png', cardIds: ['L15-D03', 'L15-D04'] },
  { slug: 'describe-ownership', title: 'บอกเจ้าของ', detail: 'ถามและบอกว่าเฟอร์นิเจอร์เป็นของใคร', image: '/images/l15-ownership-preview/owners-in-room-v2.png', cardIds: ['L15-D05', 'L15-D06'] },
  { slug: 'find-a-room', title: 'หาห้องพัก', detail: 'ถามว่าห้องยังว่างไหมและค่าเช่าเดือนละเท่าไร', image: '/images/lektion-15-vocabulary/zimmer.png', cardIds: ['L15-D07', 'L15-D08'] },
];
const entry = '/learn/L15/phrases';

export function L15PhraseLearning({ course, slug }: { course: ReleaseCourse; slug?: string }) {
  const router = useRouter();
  const storage = useLessonState();
  const state = parseReleaseState(storage.read(releaseStateKey(course)), course);
  const pending = state.active;
  const pendingCard = pending?.learningCardId ?? course.tasks.find(task => task.id === pending?.taskId)?.requiredCardIds[0];
  const pendingTopic = topics.find(topic => pendingCard && topic.cardIds.includes(pendingCard));
  const requested = topics.find(topic => topic.slug === slug);
  const available = (cardId: string) => {
    const index = course.cards.findIndex(card => card.id === cardId);
    return index >= 0 && course.cards.slice(0, index).every(card => state.learned.includes(card.id));
  };
  if (requested && (!pendingTopic || pendingTopic === requested) && (available(requested.cardIds[0]) || pendingTopic === requested)) {
    const start = requested.cardIds.find(id => !state.learned.includes(id) && available(id)) ?? requested.cardIds[0];
    return <A13ReleaseCourse
      key={requested.slug}
      course={course}
      mode="learn"
      startCardId={start}
      phraseTopic={requested}
      onAdvancePhraseTopic={cardId => {
        const nextTopic = topics.find(topic => topic.cardIds.includes(cardId));
        if (nextTopic && nextTopic !== requested) router.push(`${entry}/${nextTopic.slug}`);
      }}
    />;
  }

  return <main className="vocabulary-learning l15-phrase-entry">
    <h1 className="sr-only">ประโยคและสำนวน บท 15</h1>
    {pendingTopic && <Link className="button primary" href={`${entry}/${pendingTopic.slug}`}>ทำข้อที่ค้างไว้ต่อ <ArrowRight size={18}/></Link>}
    {topics.map(topic => {
        const seen = topic.cardIds.filter(id => state.learned.includes(id)).length;
        const accessible = available(topic.cardIds[0]) && (!pendingTopic || pendingTopic === topic);
        const content = <>
          <span className="vocabulary-image-entry-art" aria-hidden="true"><Image src={topic.image} alt="" width={176} height={132}/></span>
          <span className="alphabet-entry-copy">
            <span className="alphabet-entry-title"><strong>{topic.title}</strong></span>
            <small>{topic.detail}</small>
            <small>{accessible ? `เปิดเรียนแล้ว ${seen} / ${topic.cardIds.length} บทสนทนา` : pendingTopic ? 'ทำข้อที่ค้างไว้ก่อน' : 'เรียนหัวข้อก่อนหน้าเพื่อเปิดหัวข้อนี้'}</small>
          </span>
          {accessible && <span className="alphabet-entry-arrow" aria-hidden="true">→</span>}
        </>;
        return accessible
          ? <Link className="alphabet-entry-card vocabulary-image-entry-card" key={topic.slug} href={`${entry}/${topic.slug}`}>{content}</Link>
          : <div className="alphabet-entry-card vocabulary-image-entry-card" aria-disabled="true" key={topic.slug}>{content}</div>;
    })}
  </main>;
}
