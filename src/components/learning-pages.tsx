"use client";
import { levels, a14Courses } from "@/data/a14-vocabulary";
import { parseReleaseState, releaseStateKey } from "@/lib/a13-release";
import { findReleaseCourse, ReleaseEvidenceSummary } from "./a13-release-course";
import { ArticleDot, ArticleLegend } from "./profession-matching";
import { NounText } from "./noun-text";
import { PracticeRecommendation } from "./practice-recommendation";
import { LearnPracticeLink } from "./learn-practice-link";
import { L13PracticeLanding, L14GrammarPracticeLanding } from "./practice-landing";
import { dayKey } from "@/lib/engine";
import { useContent } from "./content-provider";
import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LearningCategoryTabs } from "./learning-breadcrumbs";
import { GermanListenText } from "./german-listen-text";
import { ConjugationAudioForm, ConjugationBoard } from "./conjugation-matching";
import { isTestWorkspaceUser, isL13GrammarPracticeAvailable, isL14GrammarPracticeAvailable, isVocabularyPracticeAvailable, isA11VocabularyPracticeAvailable, isA11GrammarPracticeAvailable, isA11PhrasePracticeAvailable, isPhrasePracticeAvailable, isL14PhrasePracticeAvailable, isL14VocabularyPracticeAvailable, useStore } from "./store";
import {
  Sun,
  Check,
  BookOpen,
  Flame,
  ArrowUpRight,
  Sparkles,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ArrowRight,
} from "lucide-react";
import {
  getLevel,
  skills,
  skillName,
  type Item,
  type Skill,
} from "@/lib/content";
import {
  completedAttempts,
  dimensionLabels,
  reviewCandidates,
} from "@/lib/learning";
import { useLessonState, lessonStateKeys } from "./lesson-state-provider";
import { grammarDiscoveryLesson } from "@/lib/grammar-discovery";
import { completedDiscoveryTopics } from "@/lib/grammar-discovery-progress";
import { clearLastLessonPageRequest, isLastLessonPageRequested } from "@/lib/test-workspace-last-page";
import { useLearning } from "./learning-store";
import { l02VocabularyProgress } from "@/lib/l02-vocabulary-progress";
import { learningProgressItemIds, readLearnedImageVocabularyIds } from "@/lib/vocabulary-image-learning-storage";
import { Empty, Meter, SectionTitle, skillIcons } from "./ui";
import type { StartSession } from "./trainer";
export function LearningHome() {
  const h = useLearning();
  const { items, lessons, coreVocabulary } = useContent();
  const lessonState = useLessonState();
  const completed = completedAttempts(h.attempts);
  const imageStates = [
    lessonState.read(lessonStateKeys.images),
    lessonState.read(lessonStateKeys.l02Vocabulary),
    lessonState.read(lessonStateKeys.l13Images),
    ...lessons.map((lesson) => lessonState.read(lessonStateKeys.vocabularyImages(lesson.id))),
  ];
  const seen = learningProgressItemIds(
    items,
    h.exposures.map((exposure) => exposure.item_id),
    imageStates,
  );
  for (const course of a14Courses) {
    for (const id of parseReleaseState(lessonState.read(releaseStateKey(course)),course).learned) seen.add(id);
  }
  const l02 = lessons.find((entry) => entry.id === "L02");
  const l02Progress = l02VocabularyProgress({
    items,
    flow: l02?.learningFlows?.vocabulary,
    exposureIds: h.exposures.map((exposure) => exposure.item_id),
    imageLearnedIds: readLearnedImageVocabularyIds(lessonState.read(lessonStateKeys.l02Vocabulary)),
  });
  const practiced = h.knowledge.filter((k) => Number(k.attempts) > 0);
  const review = reviewCandidates(items, h.sessionItems, h.attempts);
  const latestExposure = [...h.exposures].sort((a, b) =>
    b.seen_at.localeCompare(a.seen_at),
  )[0];
  const last = items.find((item) => item.id === latestExposure?.item_id);
  const lesson = lessons.find((l) => l.id === last?.lessonId) || lessons[0];
  const counts = new Map<string, number>();
  for (const attempt of completed) {
    const key = dayKey(new Date(attempt.submitted_at));
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const today = counts.get(dayKey()) || 0;
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - 6 + index);
    return {
      day: date.toLocaleDateString("th-TH", { weekday: "short" }),
      count: counts.get(dayKey(date)) || 0,
      today: index === 6,
    };
  });
  const stats = [
    {
      label: "คำศัพท์หลัก",
      value: coreVocabulary.length,
      caption: `ครบทั้ง ${lessons.length} บทเรียน`,
      icon: BookOpen,
      color: "green",
      href: "/progress?skill=vocabulary&collection=core",
    },
    {
      label: "เคยฝึกแล้ว",
      value: practiced.length,
      caption: "เริ่มต้นแล้ว นับทุกทักษะ",
      icon: Flame,
      color: "orange",
      href: "/progress?status=practiced",
    },
    {
      label: "เคยเรียนแล้ว",
      value: seen.size,
      caption: "เนื้อหาที่เคยเปิดเรียน",
      icon: Check,
      color: "purple",
      href: "/progress?status=learned",
    },
    {
      label: "ควรทบทวน",
      value: review.length,
      caption: "กลับไปฝึกสิ่งที่ยังไม่แม่น",
      icon: RotateCcw,
      color: "pink",
      href: "/review",
    },
  ];
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">DEIN DEUTSCH, JEDEN TAG</span>
          <h1>
            Hallo, Sun <span className="wave">☀</span>
          </h1>
          <p>วันนี้มาเก่งภาษาเยอรมันขึ้นอีกนิดกัน</p>
        </div>
        <span className="date-label">
          {new Date().toLocaleDateString("th-TH", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>
      </div>
      <PracticeRecommendation />
      <section className="hero">
        <div className="hero-copy">
          <span className="hero-tag">
            <span />
            เล็กน้อยทุกวัน เปลี่ยนเป็นความมั่นใจ
          </span>
          <h2>
            ภาษาใหม่ เริ่มได้
            <br />
            ด้วย<span>ก้าวเล็ก ๆ ของเรา</span>
          </h2>
          <p>
            ฝึกคำศัพท์ เข้าใจไวยากรณ์ และค่อย ๆ พูดในแบบของคุณ
            <br className="desktop-break" />
            เลือกบทที่อยากเรียน แล้วไปต่อด้วยกัน
          </p>
          <Link className="button primary" href={`/lesson/${lesson.id}`}>
            {last ? "เรียนต่อจากครั้งก่อน" : "เริ่มบทเรียนแรก"}
            <ArrowRight size={18} />
          </Link>
          <Link className="button secondary" href="/practice">
            ไปแบบฝึกหัด <ArrowRight size={18} />
          </Link>
          <span className="hero-footnote">
            {lesson.id} · {lesson.title}
          </span>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-orbit" />
          <span className="art-spark spark-one">✳</span>
          <span className="art-spark spark-two">✦</span>
          <span className="art-dot" />
          <div className="speech-card">
            <span className="german-flag" />
            <small>EIN WORT, EIN ANFANG</small>
            <strong>Hallo!</strong>
            <span>สวัสดี จุดเริ่มต้นเล็ก ๆ ของเรา</span>
            <div className="speech-rule" />
            <span className="art-audio">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </span>
            <span className="sound-label">/haˈloː/</span>
          </div>
          <div className="mini-card">
            <span className="mini-sun">
              <Sun size={23} />
            </span>
            <span>
              Schön, dass du da bist.<small>ดีใจที่คุณอยู่ตรงนี้นะ</small>
            </span>
            <Check size={17} />
          </div>
          <div className="art-caption">
            Übung macht den Meister.<span>เก่งขึ้นได้ด้วยการฝึกฝน</span>
          </div>
        </div>
      </section>
      <div className="stats-grid">
        {stats.map((s) => (
          <Link className="stat-card" href={s.href} key={s.label}>
            <div className="stat-top">
              <span className={`icon-tile ${s.color}`}>
                <s.icon size={19} />
              </span>
              <ArrowUpRight size={17} />
            </div>
            <strong>
              {s.value}
              <small>{s.label === "คำศัพท์หลัก" ? "คำ" : "รายการ"}</small>
            </strong>
            <span className="stat-label">{s.label}</span>
            <small>{s.caption}</small>
          </Link>
        ))}
      </div>
      <div className="dashboard-columns">
        <section>
          <SectionTitle eyebrow="DEIN LERNWEG" title="เลือกเส้นทางการเรียน">
            <Link className="text-link" href="/learn">
              ดูทุกบท <ArrowRight size={15} />
            </Link>
          </SectionTitle>
          <div className="level-cards">
            {levels.map((level, i) => {
              const pool = [
                ...coreVocabulary.filter(
                  (word) => getLevel(word.lessonId) === level && word.lessonId !== "L02",
                ),
                ...(level === "A1.1" ? l02Progress.targets : []),
              ];
              const learned = pool.filter((w) => seen.has(w.id)).length;
              const pct = pool.length
                ? Math.round((learned / pool.length) * 100)
                : 0;
              return (
                <Link
                  className={`level-card level-${i}`}
                  href={`/learn?level=${level}`}
                  key={level}
                >
                  <div className="level-card-top">
                    <span className="level-number">{level}</span>
                    <ArrowUpRight size={21} />
                  </div>
                  <h3>
                    {["เริ่มต้นอย่างมั่นใจ", "ต่อยอดให้คล่องขึ้น", "ก้าวต่อไปในระดับ A1", "ใช้ภาษาในชีวิตประจำวัน"][i]}
                  </h3>
                  <p>
                    {["ทักทาย แนะนำตัว และเรื่องใกล้ตัว", "งานอดิเรก ชีวิตประจำวัน และการเดินทาง", "บทเรียน 13–18", "งานบ้าน เสื้อผ้า อากาศ และวันสำคัญ"][i]}
                  </p>
                  <div className="level-meta">
                    <span>Lektion {i === 0 ? "01–06" : i === 1 ? "07–12" : i === 2 ? "13–18" : "19–24"}</span>
                    <span>6 บท · {pool.length} คำ</span>
                  </div>
                  <Meter value={pct} label={`คำศัพท์ ${level} ที่เคยเรียน`} />
                  <div className="level-progress">
                    <span>
                      เคยเรียนแล้ว {learned} / {pool.length} คำ
                    </span>
                    <b>{pct}%</b>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
        <section className="weekly-card">
          <div className="weekly-title">
            <span className="icon-tile orange">
              <Flame size={18} />
            </span>
            <h3>ทีละนิด แต่สม่ำเสมอ</h3>
          </div>
          <p>ความพยายามใน 7 วันที่ผ่านมา</p>
          <div className="week-days">
            {week.map((d, i) => (
              <div className={`week-day ${d.today ? "today" : ""}`} key={i}>
                <span>{d.day}</span>
                <div className={d.count ? "done" : ""}>
                  {d.count ? <Check size={17} /> : <i />}
                </div>
              </div>
            ))}
          </div>
          <div className="weekly-summary">
            <span>
              <strong>{today}</strong> / 10 ข้อวันนี้
            </span>
            <span>
              {today >= 10 ? "ครบเป้าหมายแล้ว!" : "เริ่มเมื่อไหร่ก็ดีเสมอ"}
            </span>
          </div>
          <Meter value={Math.min(100, today * 10)} label="เป้าหมายวันนี้" />
          <small>ทุกครั้งที่ฝึก ความจำจะค่อย ๆ แข็งแรงขึ้น</small>
        </section>
      </div>
      <section className="review-banner">
        <div className="review-orb">
          <RotateCcw size={24} />
        </div>
        <div>
          <h3>
            {review.length
              ? `มี ${review.length} รายการรอให้คุณทบทวน`
              : "เว้นจังหวะ แล้วกลับมาทบทวน"}
          </h3>
          <p>
            {review.length
              ? "กลับมาฝึกสิ่งที่ยังไม่แม่น ให้จำได้นานกว่าเดิม"
              : "เมื่อเริ่มฝึก ระบบจะช่วยเลือกสิ่งที่ยังไม่แม่นให้คุณ"}
          </p>
        </div>
        <Link href="/review" className="button secondary">
          ไปทบทวน <ArrowRight size={17} />
        </Link>
      </section>
      <div className="bottom-note">
        <Sparkles size={15} />
        <span>
          ไม่ต้องเก่งทุกอย่างในวันเดียว แค่วันนี้ได้เรียนรู้อะไรเพิ่มก็พอแล้ว
        </span>
      </div>
    </>
  );
}

export function PracticeEntry({ initialLevel = "A1.3" }: { initialLevel?: string }) {
  const { user } = useStore();
  const { lessons } = useContent();
  const isTester = isTestWorkspaceUser(user);
  const vocabularyAvailable = isVocabularyPracticeAvailable(user);
  const l14VocabularyAvailable = isL14VocabularyPracticeAvailable(user);
  const phrasesAvailable = isPhrasePracticeAvailable(user);
  const l14PhrasesAvailable = isL14PhrasePracticeAvailable(user);
  const a11VocabularyAvailable = isA11VocabularyPracticeAvailable(user);
  const a11GrammarAvailable = isA11GrammarPracticeAvailable(user);
  const a11PhrasesAvailable = isA11PhrasePracticeAvailable(user);
  const releasedTopicCount = user ? lessons.flatMap(lesson => skills.filter(skill => findReleaseCourse(lesson.id, skill.id))).length : 0;
  const readyTopicCount = (isTester ? 20 : (vocabularyAvailable ? 4 : 0) + (phrasesAvailable ? 4 : 0) + (l14VocabularyAvailable ? 3 : 0) + (l14PhrasesAvailable ? 4 : 0)) + releasedTopicCount;
  const [level, setLevel] = useState(levels.includes(initialLevel) ? initialLevel : "A1.3");
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">DEIN ÜBUNGSWEG</span>
          <h1>แบบฝึกหัดของคุณ</h1>
          <p>เลือกบทเพื่อดูหมวดและหัวข้อที่ฝึกได้</p>
        </div>
        <span className="quiet-pill">{lessons.length} บทเรียน{readyTopicCount ? ` · ${readyTopicCount} หัวข้อพร้อมฝึก` : ""}</span>
      </div>
      <div className="segmented level-switch" role="group" aria-label="เลือกระดับแบบฝึกหัด">
        {levels.map((value) => (
          <button
            type="button"
            className={level === value ? "selected" : ""}
            onClick={() => setLevel(value)}
            aria-pressed={level === value}
            key={value}
          >
            {value}
            <span>Lektion {value === "A1.1" ? "01–06" : value === "A1.2" ? "07–12" : value === "A1.3" ? "13–18" : "19–24"}</span>
          </button>
        ))}
      </div>
      <div className="lesson-grid" aria-label={`บทเรียนระดับ ${level}`}>
        {lessons.filter((lesson) => lesson.level === level).map((lesson) => {
          const earlyLesson = /^L(?:0[1-9]|1[0-2])$/.test(lesson.id);
          const earlyGrammar = earlyLesson && a11GrammarAvailable;
          const releasedCount = user ? skills.filter(skill => findReleaseCourse(lesson.id, skill.id)).length : 0;
          const ready = releasedCount > 0 || (earlyLesson && (a11VocabularyAvailable || earlyGrammar || a11PhrasesAvailable)) || (isTester && ["L13", "L14", "L15", "L16", "L17", "L18"].includes(lesson.id)) || ((vocabularyAvailable || phrasesAvailable) && lesson.id === "L13") || (lesson.id==="L14"&&(l14PhrasesAvailable||l14VocabularyAvailable));
          const topicCount = releasedCount || (earlyLesson ? Number(a11VocabularyAvailable) + Number(earlyGrammar) + Number(a11PhrasesAvailable) : lesson.id === "L13" ? (isTester ? 11 : (vocabularyAvailable ? 4 : 0)+(phrasesAvailable ? 4 : 0)) : lesson.id === "L14" ? (isTester?9:(l14PhrasesAvailable?4:0)+(l14VocabularyAvailable?3:0)) : lesson.id === "L18" ? 2 : lesson.id === "L15" || lesson.id === "L16" ? 1 : 3);
          return (
            <Link className="lesson-card practice-catalog-card" href={`/practice/${lesson.id}`} key={lesson.id}>
              <div className="lesson-card-top">
                <span className="lesson-num">{String(lesson.number).padStart(2, "0")}</span>
                <span className={`practice-catalog-badge${ready ? "" : " pending"}`}>
                  {ready ? `${topicCount} หัวข้อพร้อมฝึก` : "กำลังเตรียม"}
                </span>
              </div>
              <span className="eyebrow">LEKTION {String(lesson.number).padStart(2, "0")}</span>
              <h2>{lesson.title}</h2>
              <p>{lesson.thai}</p>
              <div className="lesson-tags"><span>6 หมวด</span></div>
              <div className="lesson-card-bottom practice-catalog-bottom">
                <span>ดูหมวดแบบฝึก</span>
                <ArrowRight size={18} />
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}

const l13GrammarPracticeTopics = [
  { title: "Es gibt + Akkusativ", href: "/practice/L13/grammar/es-gibt" },
  { title: "Personalpronomen im Dativ", href: "/practice/L13/grammar/dativ-pilot" },
  { title: "Verben", href: "/practice/L13/grammar/verbs" },
] as const;
const additionalGrammarPracticeTopics = {
  L14: [
    { title: "Lokale Präpositionen", href: "/practice/L14/grammar/lokale-praepositionen" },
    { title: "Wo? + Dativ", href: "/practice/L14/grammar/wo-dativ" },
  ],
  L15: [
    { title: "Possessivartikel ihr/sein", href: "/practice/L15/grammar/possessivartikel" },
  ],
  L16: [
    { title: "in / vor / nach", href: "/practice/L16/grammar/temporale-praepositionen" },
  ],
  L17: [
    { title: "werden", href: "/practice/L17/grammar/werden" },
    { title: "mit / ohne", href: "/practice/L17/grammar/mit-ohne" },
    { title: "wollen + Infinitiv", href: "/practice/L17/grammar/wollen" },
  ],
  L18: [
    { title: "Imperativ Sie", href: "/practice/L18/grammar/imperativ-sie" },
    { title: "sollen + Infinitiv", href: "/practice/L18/grammar/sollen" },
  ],
} as const;

export function PracticeLessonEntry({ lessonId }: { lessonId: string }) {
  const { user } = useStore();
  const { lessons } = useContent();
  const lesson = lessons.find((entry) => entry.id === lessonId);
  const pilotAvailable = ["L13", "L14", "L15", "L16", "L17", "L18"].includes(lessonId) && isTestWorkspaceUser(user);
  const a11VocabularyAvailable = /^L(?:0[1-9]|1[0-2])$/.test(lessonId) && isA11VocabularyPracticeAvailable(user);
  const a11GrammarAvailable = /^L(?:0[1-9]|1[0-2])$/.test(lessonId) && isA11GrammarPracticeAvailable(user);
  const a11PhrasesAvailable = /^L(?:0[1-9]|1[0-2])$/.test(lessonId) && isA11PhrasePracticeAvailable(user);
  const grammarAvailable = lessonId === "L13" ? isL13GrammarPracticeAvailable(user) : lessonId === "L14" ? isL14GrammarPracticeAvailable(user) : a11GrammarAvailable || pilotAvailable;
  const grammarTopicCount = lessonId === "L14" || lessonId === "L18" ? 2 : lessonId === "L15" || lessonId === "L16" ? 1 : 3;

  if (!lesson) return null;

  return (
    <>
      <div className="lesson-heading practice-lesson-heading">
        <span className="lesson-heading-num">{String(lesson.number).padStart(2, "0")}</span>
        <div>
          <span className="eyebrow">{lesson.level} / LEKTION {String(lesson.number).padStart(2, "0")}</span>
          <h1>{lesson.title}</h1>
          <p>{lesson.thai}</p>
        </div>
      </div>
      <SectionTitle title="วันนี้อยากฝึกทักษะไหน?" eyebrow="EIN SCHRITT WEITER" />
      <div className="skills-grid">
        {skills.map((skill) => {
          const Icon = skillIcons[skill.id];
          const releaseCourse = user ? findReleaseCourse(lessonId, skill.id) : undefined;
          const available = Boolean(releaseCourse) || (skill.id === "phrases" && (a11PhrasesAvailable || (lessonId === "L13" && isPhrasePracticeAvailable(user)) || (lessonId === "L14" && isL14PhrasePracticeAvailable(user)))) || (grammarAvailable && skill.id === "grammar") || (skill.id === "vocabulary" && (a11VocabularyAvailable || (lessonId === "L13" && isVocabularyPracticeAvailable(user)) || (lessonId === "L14" && isL14VocabularyPracticeAvailable(user))));
          const content = <>
            <div className="skill-top">
              <span className={`icon-tile large ${skill.color}`}><Icon size={24} /></span>
              {available ? <ArrowUpRight size={20} /> : <span className="quiet-pill">กำลังเตรียมแบบฝึก</span>}
            </div>
            <span className="eyebrow">{skill.de}</span>
            <h2>{skill.th}</h2>
            <p>{skill.description}</p>
            {available && <div className="skill-count">{releaseCourse ? `${releaseCourse.cards.length} รายการพร้อมฝึก` : <>{skill.id === "vocabulary" ? a11VocabularyAvailable ? 1 : lessonId === "L14" ? 3 : 4 : skill.id === "phrases" ? a11PhrasesAvailable ? 1 : 4 : a11GrammarAvailable ? 1 : grammarTopicCount} หัวข้อพร้อมฝึก</>}</div>}
          </>;
          return available ? (
            <Link className="skill-card" href={`/practice/${lessonId}/${skill.id}`} key={skill.id}>{content}</Link>
          ) : (
            <div className="skill-card unavailable" key={skill.id}>{content}</div>
          );
        })}
      </div>
      {pilotAvailable && !findReleaseCourse(lessonId, "grammar") && <p className="practice-catalog-note">ผลชุดทดลองนี้ยังไม่รวมในความก้าวหน้าหลัก</p>}
    </>
  );
}

export function PracticeGrammarTopics({ lessonId = "L13" }: { lessonId?: string }) {
  const { user } = useStore();
  if (lessonId !== "L13" && lessonId !== "L14" && !isTestWorkspaceUser(user)) return <PracticeEntry />;
  if (lessonId === "L13" && !isL13GrammarPracticeAvailable(user)) return <PracticeEntry />;
  if (lessonId === "L14" && !isL14GrammarPracticeAvailable(user)) return <PracticeEntry />;
  const topics = lessonId === "L14" ? additionalGrammarPracticeTopics.L14
    : lessonId === "L15" ? additionalGrammarPracticeTopics.L15
    : lessonId === "L16" ? additionalGrammarPracticeTopics.L16
    : lessonId === "L17" ? additionalGrammarPracticeTopics.L17
    : lessonId === "L18" ? additionalGrammarPracticeTopics.L18
    : l13GrammarPracticeTopics;
  const topicCount = topics.length;

  if (lessonId === "L13" || lessonId === "L14") {
    const Landing = lessonId === "L13" ? L13PracticeLanding : L14GrammarPracticeLanding;
    return <Landing
      skill="grammar"
      eyebrow={`GRAMMATIK · LEKTION ${lessonId.slice(1)}`}
      title={`ฝึกไวยากรณ์บท ${lessonId.slice(1)}`}
      description={`เริ่มฝึกจากชุดรวมของบท ${lessonId.slice(1)} หรือเปิดรายการด้านล่างเพื่อเลือกหัวข้อที่ต้องการฝึก`}
      href={`/practice/${lessonId}/grammar/basic`}
      action="เริ่มฝึก"
      ariaLabel={`ทางเข้าชุดฝึกไวยากรณ์บท ${lessonId.slice(1)}`}
    >
      {topics.map((topic) => (
        <Link className="practice-grammar-topic" href={topic.href} key={topic.title}>
          <div><h2>{topic.title}</h2><p>5 ข้อต่อรอบ · คลัง {lessonId === "L13" ? 15 : 5} ข้อ</p></div>
          <span>เริ่มฝึก <ArrowRight size={18} /></span>
        </Link>
      ))}
      <p className="practice-catalog-note">ผลการฝึกนี้ยังไม่รวมในความก้าวหน้าหลัก</p>
    </Landing>;
  }

  return (
    <>
      <h1 className="sr-only">แบบฝึกไวยากรณ์บท {lessonId.slice(1)}</h1>
      <h2 className="practice-grammar-list-heading">{topicCount > 1 ? "ฝึกเฉพาะหัวข้อ" : "หัวข้อที่ฝึกได้"}</h2>
      <div className="practice-grammar-topic-list">
        {topics.map((topic) => (
          <Link className="practice-grammar-topic" href={topic.href} key={topic.title}>
            <div><h2>{topic.title}</h2><p>5 ข้อต่อรอบ · คลัง {lessonId === "L13" ? 15 : 5} ข้อ</p></div>
            <span>เริ่มฝึก <ArrowRight size={18} /></span>
          </Link>
        ))}
      </div>
      <p className="practice-catalog-note">ผลชุดทดลองนี้ยังไม่รวมในความก้าวหน้าหลัก</p>
    </>
  );
}

export function ReviewPage({ start }: { start: StartSession }) {
  const { items, lessons } = useContent();
  const history = useLearning();
  const reviewItems = reviewCandidates(
    items,
    history.sessionItems,
    history.attempts,
  );
  const itemByAttempt = new Map(
    history.sessionItems.map((entry) => [
      `${entry.session_id}:${entry.ordinal}`,
      entry.item_id,
    ]),
  );
  const latestByItem = new Map<string, (typeof history.attempts)[number]>();
  for (const attempt of completedAttempts(history.attempts)) {
    const itemId = itemByAttempt.get(
      `${attempt.session_id}:${attempt.ordinal}`,
    );
    if (!itemId) continue;
    const previous = latestByItem.get(itemId);
    if (!previous || attempt.submitted_at > previous.submitted_at)
      latestByItem.set(itemId, attempt);
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">WIEDERHOLEN & WACHSEN</span>
          <h1>ทบทวน</h1>
          <p>กลับมาฝึกข้อที่ตอบผิดหรือยังไม่มั่นใจ</p>
        </div>
        <span className="quiet-pill">{reviewItems.length} รายการ</span>
      </div>
      {reviewItems.length ? (
        <section className="panel review-summary">
          <ArticleLegend />
          <h2>{reviewItems.length} รายการที่รอทบทวน</h2>
          <p>คิวนี้อ้างอิงจากคำตอบครั้งล่าสุดและระดับความมั่นใจ</p>
          <div className="review-list">
            {reviewItems.map((item) => {
              const latest = latestByItem.get(item.id)!;
              const confidence = latest.confidence;
              const reason = !latest.correct
                ? "ตอบผิดล่าสุด"
                : confidence === "guess"
                  ? "ระบุว่ายังไม่มั่นใจ"
                  : confidence === "thought"
                    ? "ตอบถูกแต่ต้องคิด"
                    : "ยังไม่มีข้อมูลความมั่นใจ";
              return (
                <div className="review-row" key={item.id}>
                  <span
                    className={`icon-tile ${
                      skills.find((entry) => entry.id === item.skill)?.color ||
                      "green"
                    }`}
                  >
                    <RotateCcw size={17} />
                  </span>
                  <div>
                    <strong><NounText text={item.title} item={item} /></strong>
                    <small>
                      {item.lessonId} · {skillName(item.skill)} · {item.meaning}
                    </small>
                    <small>{reason}</small>
                  </div>
                  <span className="status review">
                    <i />
                    ควรทบทวน
                  </span>
                </div>
              );
            })}
          </div>
          <button
            className="button primary"
            onClick={() =>
              start(
                reviewItems,
                "review",
                0,
                "ทบทวนสิ่งที่ยังไม่แม่น",
                "/review",
              )
            }
          >
            เริ่มทบทวน {reviewItems.length} รายการ
          </button>
        </section>
      ) : (
        <Empty
          title="ยังไม่มีข้อที่ต้องทบทวน"
          text="ข้อที่ตอบผิดล่าสุด หรือยังไม่มั่นใจ จะแสดงตรงนี้"
        >
          <Link className="button primary" href="/practice">
            ไปแบบฝึกหัด
          </Link>
        </Empty>
      )}
    </>
  );
}

function VerbLesson({ allowIncompleteNavigation = false, previewLastPage = false }: { allowIncompleteNavigation?: boolean; previewLastPage?: boolean }) {
  const { items, lessons } = useContent();
  const history = useLearning();
  const verbs = [
    ...new Set(
      items
        .filter(
          (i) =>
            i.lessonId === "L01" &&
            i.skill === "grammar" &&
            (i.group.startsWith("Verbkonjugation") || i.group === "sein"),
        )
        .map((i) => (i.group === "sein" ? "sein" : i.group.split(" · ")[1])),
    ),
  ];
  const lessonState = useLessonState();
  const learningStorageKey = lessonStateKeys.verbs;
  const [verb, setVerb] = useState(verbs[0] || "kommen");
  const [completedVerbs, setCompletedVerbs] = useState<string[]>([]);
  const [replayingVerbs, setReplayingVerbs] = useState<string[]>([]);
  const [matchesByVerb, setMatchesByVerb] = useState<
    Record<string, Record<number, number>>
  >({});
  const [resultsByVerb, setResultsByVerb] = useState<
    Record<string, { item: Item; input: string; correct: boolean }[]>
  >({});
  const [orderByVerb, setOrderByVerb] = useState<Record<string, number[]>>({});
  const [restored, setRestored] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [showPrinciples, setShowPrinciples] = useState(true);
  const visibleStep = showPrinciples ? "principles" : showSummary ? "summary" : verb;
  useEffect(() => {
    if (previewLastPage && restored) {
      setShowPrinciples(false);
      setShowSummary(true);
    }
  }, [previewLastPage, restored]);
  const previousStep = useRef(visibleStep);
  useLayoutEffect(() => {
    if (previousStep.current !== visibleStep) {
      window.scrollTo({ top: 0, behavior: "instant" });
      previousStep.current = visibleStep;
    }
  }, [visibleStep]);
  const principles = lessons.find(
    (lesson) => lesson.id === "L01",
  )?.verbPrinciples;
  const introduction = lessons
    .find((lesson) => lesson.id === "L01")
    ?.verbIntroductions?.find((entry) => entry.infinitive === verb);
  const verbItems = items.filter(
    (i) =>
      i.lessonId === "L01" &&
      i.skill === "grammar" &&
      (verb === "sein"
        ? i.group === "sein"
        : i.group === `Verbkonjugation · ${verb}`),
  );
  const sessionItems = verbItems;
  const forms = sessionItems.map((i) => i.answer);
  const exposureKey = verbItems
    .map((i) => `${i.id}:${history.exposures.some((e) => e.item_id === i.id)}`)
    .join("|");
  useEffect(() => {
    if (
      !restored ||
      showPrinciples ||
      showSummary ||
      document.visibilityState !== "visible" ||
      history.busy
    )
      return;
    let cancelled = false;
    const exposed = new Set(history.exposures.map((e) => e.item_id));
    void (async () => {
      for (const entry of verbItems) {
        if (cancelled || exposed.has(entry.id)) continue;
        try {
          await history.act("expose", { itemId: entry.id });
          exposed.add(entry.id);
        } catch {
          break;
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    restored,
    verb,
    exposureKey,
    history.busy,
    showSummary,
    showPrinciples,
  ]); // eslint-disable-line react-hooks/exhaustive-deps
  const learned = verbItems.every((i) =>
    history.exposures.some((e) => e.item_id === i.id),
  );
  const matches = matchesByVerb[verb] || {};
  const formOrder = orderByVerb[verb] || [];
  const results = resultsByVerb[verb] || null;
  useEffect(() => {
    try {
      const saved = lessonState.read(learningStorageKey);
      if (saved) {
        const state = JSON.parse(saved);
        if (typeof state.verb === "string" && verbs.includes(state.verb))
          setVerb(state.verb);
        const savedReplayingVerbs = Array.isArray(state.replayingVerbs)
          ? state.replayingVerbs.filter(
              (v: unknown) => typeof v === "string" && verbs.includes(v),
            )
          : [];
        setReplayingVerbs(savedReplayingVerbs);
        const correctMatches: Record<string, Record<number, number>> = {};
        if (state.matchesByVerb && typeof state.matchesByVerb === "object") {
          for (const [name, assignments] of Object.entries(
            state.matchesByVerb,
          )) {
            if (!assignments || typeof assignments !== "object") continue;
            const group =
              name === "sein" ? "sein" : `Verbkonjugation · ${name}`;
            const entries = items.filter(
              (item) =>
                item.lessonId === "L01" &&
                item.skill === "grammar" &&
                item.group === group,
            );
            const correct: Record<number, number> = {};
            for (const [row, token] of Object.entries(
              assignments as Record<string, unknown>,
            )) {
              const rowIndex = Number(row);
              if (
                Number.isInteger(rowIndex) &&
                Number.isInteger(token) &&
                entries[rowIndex]?.answer === entries[token as number]?.answer
              )
                correct[rowIndex] = token as number;
            }
            correctMatches[name] = correct;
          }
        }
        setMatchesByVerb(correctMatches);
        const verifiedResults: typeof resultsByVerb = {};
        for (const [name, assignments] of Object.entries(correctMatches)) {
          const group =
            name === "sein" ? "sein" : `Verbkonjugation · ${name}`;
          const entries = items.filter(
            (item) =>
              item.lessonId === "L01" &&
              item.skill === "grammar" &&
              item.group === group,
          );
          if (
            entries.length === 6 &&
            entries.every(
              (item, row) =>
                assignments[row] !== undefined &&
                entries[assignments[row]]?.answer === item.answer,
            )
          ) {
            verifiedResults[name] = entries.map((item, row) => ({
              item,
              input: entries[assignments[row]].answer,
              correct: true,
            }));
          }
        }
        setResultsByVerb(verifiedResults);
        const verifiedVerbs = Object.keys(verifiedResults);
        const safeCompleted = Array.isArray(state.completedVerbs)
          ? state.completedVerbs.filter(
              (v: unknown) =>
                typeof v === "string" &&
                verbs.includes(v) &&
                (verifiedVerbs.includes(v) || savedReplayingVerbs.includes(v)),
            )
          : [];
        setCompletedVerbs(safeCompleted);
        if (state.orderByVerb && typeof state.orderByVerb === "object")
          setOrderByVerb(state.orderByVerb);
        setShowPrinciples(!previewLastPage && state.showPrinciples === true);
        // Older saves without a principles flag resume their saved verb.
        if (typeof state.showSummary === "boolean")
          setShowSummary(previewLastPage || (state.showSummary && verbs.every((name) => safeCompleted.includes(name))));
      }
    } catch {
      // Invalid activity drafts are replaced by the validated initial state.
    }
    setRestored(true);
  }, [lessonState.read]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!restored) return;
    lessonState.write(
      learningStorageKey,
      JSON.stringify({
        verb,
        completedVerbs,
        replayingVerbs,
        matchesByVerb,
        resultsByVerb,
        orderByVerb,
        showSummary,
        showIntroduction: false,
        showPrinciples,
      }),
    );
  }, [
    lessonState.write,
    restored,
    verb,
    completedVerbs,
    replayingVerbs,
    matchesByVerb,
    resultsByVerb,
    orderByVerb,
    showSummary,
    showPrinciples,
  ]);
  useEffect(() => {
    if (!orderByVerb[verb])
      setOrderByVerb((previous) => ({
        ...previous,
        [verb]: forms.map((_, i) => i).sort(() => Math.random() - 0.5),
      }));
  }, [verb, orderByVerb, forms.length]);
  function replayVerbs(targets: string[]) {
    // Reset only the activity draft; learned completion and database history persist.
    function keepOtherVerbs<T>(previous: Record<string, T>) {
      return Object.fromEntries(
        Object.entries(previous).filter(([name]) => !targets.includes(name)),
      );
    }
    setMatchesByVerb(keepOtherVerbs);
    setResultsByVerb(keepOtherVerbs);
    setOrderByVerb(keepOtherVerbs);
    setReplayingVerbs((previous) => [
      ...new Set([...previous, ...targets]),
    ]);
    setVerb(targets[0]);
    setShowPrinciples(false);
    setShowSummary(false);
  }
  function assign(row: number, offeredToken: number) {
    if (results || matches[row] !== undefined) return;
    const item = sessionItems[row];
    if (!item || forms[offeredToken] === undefined) return;
    const next = { ...matches };
    next[row] = offeredToken;
    setMatchesByVerb((previous) => ({ ...previous, [verb]: next }));
    if (Object.keys(next).length === sessionItems.length) {
      setResultsByVerb((previous) => ({
        ...previous,
        [verb]: sessionItems.map((matchedItem, index) => ({
          item: matchedItem,
          input: forms[next[index]],
          correct: true,
        })),
      }));
      setCompletedVerbs((previous) =>
        previous.includes(verb) ? previous : [...previous, verb],
      );
      setReplayingVerbs((previous) => previous.filter((name) => name !== verb));
    }
  }
  const selectedIndex = verbs.indexOf(verb);
  const nextVerb = verbs[selectedIndex + 1];
  const renderSummaryForm = (
    form: string,
    verbName: string,
    person: string,
  ) => {
    if (verbName === "sein") {
      if (["ich", "du", "er / sie / es"].includes(person))
        return <strong className="ending-result">{form}</strong>;
      if (form === "sind")
        return (
          <strong>
            s<span className="ending-result">in</span>d
          </strong>
        );
      return <strong>{form}</strong>;
    }
    if (verbName === "heißen" && person === "du")
      return (
        <strong>
          hei<span className="ending-result">ßt</span>
        </strong>
      );
    const stemLength = verbName.slice(0, -2).length;
    return (
      <strong>
        {form.slice(0, stemLength)}
        <span className="ending-result">{form.slice(stemLength)}</span>
      </strong>
    );
  };
  const summaryTable = (
    <section className="verb-summary">
      <h2>สรุปการผันกริยาที่เรียน</h2>
      <div
        className="verb-summary-scroll"
        role="region"
        aria-label="ตารางสรุปการผันกริยาทั้งหมด"
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              <th scope="col">ประธาน</th>
              {verbs.map((v) => (
                <th scope="col" lang="de" key={v}>
                  {v}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {["ich", "du", "er / sie / es", "wir", "ihr", "sie / Sie"].map(
              (person) => (
                <tr key={person}>
                  <th scope="row" lang="de">
                    {person}
                  </th>
                  {verbs.map((v) => {
                    const group =
                      v === "sein" ? "sein" : `Verbkonjugation · ${v}`;
                    const item = items.find(
                      (entry) =>
                        entry.group === group &&
                        entry.title.startsWith(`${person} +`),
                    );
                    return (
                      <td key={v}>
                        {item ? <ConjugationAudioForm speechText={`${person.split("/")[0].trim()} ${item.answer}`}>
                          {renderSummaryForm(item.answer, v, person)}
                        </ConjugationAudioForm> : "—"}
                      </td>
                    );
                  })}
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
  return (
    <>
      <h1 className="sr-only">Verben — กริยาและการผันตามประธาน</h1>
      {!showPrinciples && (showSummary || completedVerbs.includes(verb)) && (
        <div className="verb-replay-action">
          <button
            className="button secondary"
            type="button"
            onClick={() => replayVerbs(showSummary ? verbs : [verb])}
          >
            {showSummary ? "เรียนซ้ำ" : `เรียนซ้ำคำนี้ · ${verb}`}
          </button>
        </div>
      )}
      <div className="verb-sequence">
        <LearningCategoryTabs currentKey={visibleStep} ariaLabel="ลำดับคำกริยา">
          <button
            aria-current={showPrinciples ? "page" : undefined}
            onClick={() => setShowPrinciples(true)}
          >
            หลักการผัน
          </button>
          {verbs.map((v, i) => (
            <button
              key={v}
              disabled={
                !allowIncompleteNavigation && i > selectedIndex && !completedVerbs.includes(verbs[i - 1])
              }
              aria-current={!showPrinciples && !showSummary && v === verb ? "page" : undefined}
              onClick={() => {
                setVerb(v);
                setShowPrinciples(false);
                setShowSummary(false);
              }}
            >
              {v}
            </button>
          ))}
          <button
            disabled={!allowIncompleteNavigation && !verbs.every((v) => completedVerbs.includes(v))}
            aria-current={!showPrinciples && showSummary ? "page" : undefined}
            onClick={() => {
              setShowPrinciples(false);
              setShowSummary(true);
            }}
          >
            สรุป
          </button>
        </LearningCategoryTabs>
      </div>
      <div className="vocabulary-image-progress" aria-live="polite">
        <span>เรียนแล้ว {verbs.filter((name) => completedVerbs.includes(name)).length} / {verbs.length} คำกริยา</span>
        <div className="vocabulary-image-progress-track" aria-hidden="true">
          <span style={{ width: `${verbs.length ? verbs.filter((name) => completedVerbs.includes(name)).length / verbs.length * 100 : 0}%` }} />
        </div>
      </div>
      <section className="panel conjugation-panel">
        {showPrinciples ? (
          principles ? (
            <section className="verb-summary verb-principles">
              <h2>{principles.title}</h2>
              <p lang="de">
                {principles.infinitive} → {principles.stem} +{" "}
                <strong className="ending-result">
                  {principles.infinitiveEnding}
                </strong>
              </p>
              <p>{principles.explanation}</p>
              <div
                className="verb-summary-scroll"
                role="region"
                aria-label="ตารางหลักการผัน"
                tabIndex={0}
              >
                <table>
                  <thead>
                    <tr>
                      <th scope="col">ประธาน</th>
                      <th scope="col">คำแปล</th>
                      <th scope="col">Endung</th>
                      <th scope="col">ตัวอย่าง</th>
                    </tr>
                  </thead>
                  <tbody>
                    {principles.rows.map((row) => (
                      <tr key={row.subject}>
                        <th scope="row" lang="de">
                          {row.subject}
                        </th>
                        <td>{row.thaiSubject}</td>
                        <td lang="de">
                          <strong className="ending-result">
                            -{row.ending}
                          </strong>
                        </td>
                        <td lang="de">
                          {principles.stem}
                          <strong className="ending-result">
                            {row.ending}
                          </strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>{principles.note}</p>
              <button
                className="button primary verb-principles-next"
                onClick={() => {
                  setVerb(verbs[0] || "kommen");
                  setShowPrinciples(false);
                  setShowSummary(false);
                }}
              >
                หน้าถัดไป <ArrowRight size={17} />
              </button>
            </section>
          ) : (
            <p role="status">ยังไม่มีเนื้อหาหลักการผัน</p>
          )
        ) : showSummary ? (
          <>
            {summaryTable}
            <div className="result-actions">
              <button
                className="button primary"
                onClick={() => {
                  setVerb(verbs[verbs.length - 1] || "sein");
                  setShowPrinciples(false);
                  setShowSummary(false);
                }}
              >
                ย้อนกลับ
              </button>
              <LearnPracticeLink lessonId="L01" skill="grammar" />
            </div>
          </>
        ) : (
          <>
            {introduction && (
              <section
                className="verb-introduction"
                aria-label={`Introduction · ${verb}`}
              >
                <h2 lang="de" aria-label={introduction.infinitive}><GermanListenText text={introduction.infinitive} /></h2>
                <p>{introduction.thaiMeaning}</p>
                {introduction.meaningNote && (
                  <p className="muted-text">{introduction.meaningNote}</p>
                )}
                <div className="verb-introduction-examples">
                  {introduction.examples.map((example) => (
                    <div key={example.de}>
                      <p lang="de"><GermanListenText text={example.de} /></p>
                      <p className="muted-text">{example.th}</p>
                    </div>
                  ))}
                </div>
                {introduction.learningNote && (
                  <p className="guided-note">{introduction.learningNote}</p>
                )}
              </section>
            )}
            <ConjugationBoard
              key={verb}
              ariaLabel={`จับคู่รูปผัน ${verb}`}
              pairs={sessionItems.map((item) => ({
                id: item.id,
                left: item.title.split(" + ")[0],
                right: item.answer,
              }))}
              matchedIds={Object.keys(matches)
                .map((row) => sessionItems[Number(row)]?.id)
                .filter((id): id is string => !!id)}
              matchedTokenByRow={Object.fromEntries(Object.entries(matches)
                .map(([row, token]) => [sessionItems[Number(row)]?.id, sessionItems[token]?.id])
                .filter((entry): entry is [string, string] => !!entry[0] && !!entry[1]))}
              tokenOrder={formOrder.map((token) => sessionItems[token]?.id).filter((id): id is string => !!id)}
              busy={false}
              onMatch={(rowId, tokenId) => {
                const row = sessionItems.findIndex((item) => item.id === rowId);
                const token = sessionItems.findIndex((item) => item.id === tokenId);
                if (row >= 0 && token >= 0) assign(row, token);
              }}
            />
            <div className="conjugation-actions">
              {introduction && (
                <button
                  className="button secondary"
                  onClick={() => {
                    if (selectedIndex > 0) setVerb(verbs[selectedIndex - 1]);
                    else setShowPrinciples(true);
                  }}
                >
                  ย้อนกลับ
                </button>
              )}
              {results && (
                <button
                  className="button primary"
                  onClick={() => {
                    if (nextVerb) {
                      setVerb(nextVerb);
                    } else {
                      setShowSummary(true);
                    }
                  }}
                >
                  หน้าถัดไป
                  <ArrowRight size={17} />
                </button>
              )}
            </div>
            {!learned && (
              <p className="conjugation-hint">กำลังบันทึกเนื้อหาที่เห็น</p>
            )}
          </>
        )}
      </section>
    </>
  );
}

export function LearnActivity({
  lessonId,
  skill,
  collection,
  group,
  practiceHref,
  nextGroupHref,
  start,
}: {
  lessonId: string;
  skill: Skill;
  collection?: "core" | "extra";
  group?: string;
  practiceHref?: string;
  nextGroupHref?: string;
  start?: StartSession;
}) {
  const { user } = useStore();
  const allowIncompleteNavigation = isTestWorkspaceUser(user);
  const { items } = useContent();
  const h = useLearning();
  const pool = items.filter(
    (i) =>
      i.lessonId === lessonId &&
      i.skill === skill &&
      (!collection || i.collection === collection) &&
      (!group || i.group === group),
  );
  const [testLastPage] = useState(() => isLastLessonPageRequested());
  const [position, setPosition] = useState(() => testLastPage ? Math.max(0, pool.length - 1) : 0);
  useEffect(() => { if (isLastLessonPageRequested()) clearLastLessonPageRequest(); }, []);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const exposing = useRef<string | null>(null);
  const item = pool[position];
  if (skill === "grammar" && lessonId === "L01" && start) {
    return <VerbLesson allowIncompleteNavigation={allowIncompleteNavigation} previewLastPage={testLastPage} />;
  }
  const seen = !!item && h.exposures.some((e) => e.item_id === item.id);
  const phraseGroupLearned = lessonId === "L13" && skill === "phrases" && pool.every(entry => h.exposures.some(exposure => exposure.item_id === entry.id));
  // Only the mounted, visible Learn card produces an exposure. Catalog/Practice never do.
  useEffect(() => {
    function expose() {
      if (
        !item ||
        seen ||
        document.visibilityState !== "visible" ||
        exposing.current === item.id
      )
        return;
      exposing.current = item.id;
      void h
        .act("expose", { itemId: item.id })
        .catch((e) => setError(e.message))
        .finally(() => {
          exposing.current = null;
        });
    }
    expose();
    document.addEventListener("visibilitychange", expose);
    return () => document.removeEventListener("visibilitychange", expose);
  }, [item?.id, seen, retry]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!item)
    return (
      <Empty title="ยังไม่มีเนื้อหาในชุดนี้" text="เลือกบทเรียนหรือทักษะอื่น">
        <Link href="/learn" className="button primary">
          เลือกบทเรียน
        </Link>
      </Empty>
    );
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>เรียน{skillName(skill)}</h1>
          <p>
            {collection === "core"
              ? `${position + 1} / ${pool.length} รายการ · Hauptwortschatz · คำศัพท์หลัก`
              : collection === "extra"
                ? `${position + 1} / ${pool.length} รายการ · Zusatzwortschatz · คำศัพท์เสริม`
                : `${position + 1} / ${pool.length} รายการ`}
          </p>
        </div>
      </div>
      {item.skill === "vocabulary" && <ArticleLegend />}
      <section className="question-card">
        <span className="eyebrow">{item.group}</span>
        {item.passage && <p lang="de">{item.passage}</p>}
        <h2 lang="de"><NounText text={item.answer} item={item} /></h2>
        <p>{item.meaning}</p>
        {item.example && <p lang="de">Beispiel: {item.example}</p>}
        {item.notes && <p>{item.notes}</p>}
        {item.prompt && item.prompt !== item.meaning && <p>{item.prompt}</p>}
        {item.plural && <p lang="de">Plural: <ArticleDot article="plural" />die {item.plural}</p>}
        {item.reply && <p lang="de">คู่สนทนา: {item.reply}</p>}
        <p role="status">
          {seen
            ? lessonId === "L13" && skill === "phrases"
              ? phraseGroupLearned ? "เรียนครบหัวข้อนี้แล้ว พร้อมทำแบบฝึกหัด" : "บันทึกแล้ว เรียนประโยคต่อไปให้ครบหัวข้อนี้"
              : "บันทึกว่าเคยเรียนแล้ว · เข้าแบบฝึกได้ทันที"
            : "กำลังบันทึกการเรียน…"}
        </p>
        {error && !seen && (
          <div role="alert" className="notice error">
            {error}
            <button
              className="button secondary"
              onClick={() => {
                setError("");
                setRetry((v) => v + 1);
              }}
            >
              ลองบันทึกใหม่
            </button>
          </div>
        )}
        <div className="result-actions">
          {nextGroupHref && position === pool.length-1 && seen && <Link className="button primary" href={nextGroupHref}>หัวข้อถัดไป</Link>}
          <button
            className="button secondary"
              disabled={position === 0 || h.busy}
            onClick={() => setPosition((p) => p - 1)}
          >
            ก่อนหน้า
          </button>
          {position < pool.length - 1 && (
            <button
              className="button primary"
              disabled={(!seen && !allowIncompleteNavigation) || h.busy}
              onClick={() => {
                setError("");
                setPosition((p) => p + 1);
              }}
            >
              เรียนรายการถัดไป
            </button>
          )}
          {position === pool.length - 1 && seen && /^L(?:0[1-9]|1[0-2])$/.test(lessonId) && (skill === "vocabulary" || skill === "grammar" || skill === "phrases")
            ? <LearnPracticeLink lessonId={lessonId} skill={skill} />
            : (lessonId !== "L13" || skill !== "phrases" || (phraseGroupLearned && isPhrasePracticeAvailable(user))) && (
          <Link
            className="button secondary"
            href={practiceHref ?? (lessonId === "L13" && skill === "vocabulary" ? "/practice/L13/vocabulary/basic" : "/practice")}
          >
            {lessonId === "L13" && (skill === "vocabulary" || skill === "phrases") ? "ทำแบบฝึกหัด" : "ไปแบบฝึกหัด"}
          </Link>
          )}
        </div>
      </section>
    </>
  );
}
export function HistoryProgress({ query = "" }: { query?: string }) {
  const { items, lessons } = useContent();
  const history = useLearning();
  const lessonState = useLessonState();
  const params = useMemo(() => new URLSearchParams(query), [query]);
  const [level, setLevel] = useState("all");
  const [lesson, setLesson] = useState(params.get("lesson") || "all");
  const [skill, setSkill] = useState(params.get("skill") || "all");
  const [state, setState] = useState(params.get("status") || "all");
  const [collection, setCollection] = useState(
    params.get("collection") || "all",
  );
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Item | null>(null);
  const [page, setPage] = useState(0);
  const imageStates = [
    lessonState.read(lessonStateKeys.images),
    lessonState.read(lessonStateKeys.l02Vocabulary),
    lessonState.read(lessonStateKeys.l13Images),
    ...lessons.map((entry) => lessonState.read(lessonStateKeys.vocabularyImages(entry.id))),
  ];
  const learned = learningProgressItemIds(
    items,
    history.exposures.map((exposure) => exposure.item_id),
    imageStates,
  );
  for (const course of a14Courses) {
    for (const id of parseReleaseState(lessonState.read(releaseStateKey(course)),course).learned) learned.add(id);
  }
  const l02 = lessons.find((entry) => entry.id === "L02");
  const l02Vocabulary = l02VocabularyProgress({
    items,
    flow: l02?.learningFlows?.vocabulary,
    exposureIds: history.exposures.map((exposure) => exposure.item_id),
    imageLearnedIds: readLearnedImageVocabularyIds(lessonState.read(lessonStateKeys.l02Vocabulary)),
  });
  const discovery = lesson === "all" ? undefined : grammarDiscoveryLesson(lesson);
  const completedDiscovery = discovery
    ? completedDiscoveryTopics(
        lessonState.read(lessonStateKeys.discoveryGrammar(lesson)),
        discovery,
      )
    : [];
  const attempts = useMemo(() => {
    const result = new Map<string, { right: number; wrong: number }>();
    const byAttempt = new Map(
      completedAttempts(history.attempts).map((attempt) => [
        `${attempt.session_id}:${attempt.ordinal}`,
        attempt,
      ]),
    );
    for (const sessionItem of history.sessionItems) {
      const attempt = byAttempt.get(
        `${sessionItem.session_id}:${sessionItem.ordinal}`,
      );
      if (!attempt) continue;
      const counts = result.get(sessionItem.item_id) || { right: 0, wrong: 0 };
      if (attempt.correct) counts.right++;
      else counts.wrong++;
      result.set(sessionItem.item_id, counts);
    }
    return result;
  }, [history.attempts, history.sessionItems]);
  const errors = useMemo(() => {
    const completedKeys = new Set(
      completedAttempts(history.attempts).map(
        (attempt) => `${attempt.session_id}:${attempt.ordinal}`,
      ),
    );
    const byAttempt = new Map(
      history.sessionItems.map((sessionItem) => [
        `${sessionItem.session_id}:${sessionItem.ordinal}`,
        sessionItem.item_id,
      ]),
    );
    const result = new Map<string, Map<string, number>>();
    for (const evidence of history.evidence) {
      if (
        evidence.correct ||
        !completedKeys.has(`${evidence.session_id}:${evidence.ordinal}`)
      )
        continue;
      const itemId = byAttempt.get(
        `${evidence.session_id}:${evidence.ordinal}`,
      );
      if (!itemId) continue;
      const dimensions = result.get(itemId) || new Map<string, number>();
      dimensions.set(
        evidence.dimension,
        (dimensions.get(evidence.dimension) || 0) + 1,
      );
      result.set(itemId, dimensions);
    }
    return result;
  }, [history.attempts, history.evidence, history.sessionItems]);
  const filtered = items.filter((item) => {
    const count = attempts.get(item.id) || { right: 0, wrong: 0 };
    const isLearned = learned.has(item.id);
    const hasErrors = (errors.get(item.id)?.size || 0) > 0;
    return (
      (level === "all" || getLevel(item.lessonId) === level) &&
      (lesson === "all" || item.lessonId === lesson) &&
      (skill === "all" || item.skill === skill) &&
      (collection === "all" || item.collection === collection) &&
      (state === "all" ||
        (state === "notSeen" && !isLearned) ||
        (state === "learned" && isLearned) ||
        (state === "practiced" && count.right + count.wrong > 0) ||
        (state === "errors" && hasErrors)) &&
      `${item.title} ${item.meaning} ${item.group}`
        .toLocaleLowerCase()
        .includes(search.toLocaleLowerCase())
    );
  });
  const visible = filtered.slice(page * 30, page * 30 + 30);
  function change(action: () => void) {
    action();
    setPage(0);
  }
  function resetFilters() {
    setLevel("all");
    setLesson("all");
    setSkill("all");
    setState("all");
    setCollection("all");
    setSearch("");
    setPage(0);
  }
  function status(item: Item) {
    const count = attempts.get(item.id) || { right: 0, wrong: 0 };
    if (!learned.has(item.id))
      return { label: "ยังไม่เรียน", className: "new" };
    if (count.right + count.wrong === 0)
      return { label: "เคยเรียน", className: "learning" };
    if (count.wrong > 0) return { label: "มีข้อผิดพลาด", className: "review" };
    return { label: "เคยฝึกแล้ว", className: "mastered" };
  }
  const closeDetails = () => setSelected(null);
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">DEIN FORTSCHRITT</span>
          <h1>เห็นทุกก้าวที่คุณเติบโต</h1>
          <p>ดูสิ่งที่เรียนและผลการฝึกจากประวัติจริงของคุณ</p>
        </div>
        <Link href="/settings" className="button secondary">
          สำรองข้อมูล
        </Link>
      </div>
      <ReleaseEvidenceSummary lesson={lesson} skill={skill} />
      <div className="skill-progress-grid">
        {skills.map((entry) => {
          const pool = entry.id === "vocabulary"
            ? [
                ...items.filter((item) => item.skill === "vocabulary" && item.lessonId !== "L02"),
                ...l02Vocabulary.targets,
              ]
            : items.filter((item) => item.skill === entry.id);
          const seenCount = pool.filter((item) => learned.has(item.id)).length;
          const percentage = pool.length
            ? Math.round((seenCount / pool.length) * 100)
            : 0;
          const Icon = skillIcons[entry.id];
          return (
            <button
              className={`skill-summary ${
                skill === entry.id ? "selected" : ""
              }`}
              key={entry.id}
              onClick={() =>
                change(() => {
                  setSkill(entry.id);
                  setCollection("all");
                })
              }
            >
              <span className={`icon-tile ${entry.color}`}>
                <Icon size={19} />
              </span>
              <span>
                {entry.th}
                <strong>{percentage}%</strong>
              </span>
              <Meter value={percentage} label={`เคยเรียน ${entry.th}`} />
            </button>
          );
        })}
      </div>
      {visible.some(item => item.skill === "vocabulary" && (item.article || item.pluralOnly)) && <ArticleLegend />}
      <section className="panel progress-panel">
        <SectionTitle title="คลังการเรียนรู้ของคุณ">
          <span className="quiet-pill">{filtered.length} รายการ</span>
        </SectionTitle>
        <div className="search-field">
          <Search size={19} />
          <input
            aria-label="ค้นหาคำศัพท์หรือหัวข้อ"
            placeholder="ค้นหาคำศัพท์ คำแปล หรือหัวข้อ…"
            value={search}
            onChange={(event) => change(() => setSearch(event.target.value))}
          />
        </div>
        <div className="progress-filters">
          <label>
            ระดับ
            <select
              value={level}
              onChange={(event) =>
                change(() => {
                  setLevel(event.target.value);
                  setLesson("all");
                })
              }
            >
              <option value="all">ทุกระดับ</option>
              <option>A1.1</option>
              <option>A1.2</option>
              <option>A1.3</option>{levels.includes("A1.4") && <option>A1.4</option>}
            </select>
          </label>
          <label>
            บทเรียน
            <select
              value={lesson}
              onChange={(event) => change(() => setLesson(event.target.value))}
            >
              <option value="all">ทุกบท</option>
              {lessons
                .filter((entry) => level === "all" || entry.level === level)
                .map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.id} · {entry.thai}
                  </option>
                ))}
            </select>
          </label>
          <label>
            ทักษะ
            <select
              value={skill}
              onChange={(event) =>
                change(() => {
                  setSkill(event.target.value);
                  setCollection("all");
                })
              }
            >
              <option value="all">ทุกทักษะ</option>
              {skills.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.th}
                </option>
              ))}
            </select>
          </label>
          <label>
            สถานะ
            <select
              value={state}
              onChange={(event) => change(() => setState(event.target.value))}
            >
              <option value="all">ทุกสถานะ</option>
              <option value="notSeen">ยังไม่เรียน</option>
              <option value="learned">เคยเรียน</option>
              <option value="practiced">เคยฝึกแล้ว</option>
              <option value="errors">มีข้อผิดพลาด</option>
            </select>
          </label>
          <label>
            ชุดเนื้อหา
            <select
              value={collection}
              onChange={(event) =>
                change(() => {
                  setCollection(event.target.value);
                  if (event.target.value !== "all") setSkill("vocabulary");
                })
              }
            >
              <option value="all">ทุกชุด</option>
              <option value="core">ศัพท์หลัก</option>
              <option value="extra">ศัพท์เสริม</option>
            </select>
          </label>
          <button className="clear-filter" onClick={resetFilters}>
            ล้างตัวกรอง
          </button>
        </div>
        {discovery && (
          <section className="progress-discovery-summary" aria-labelledby="progress-discovery-title">
            <div className="progress-discovery-heading">
              <div>
                <span className="eyebrow">GRAMMATIK · LEKTION {lesson.slice(1)}</span>
                <h2 id="progress-discovery-title">ความคืบหน้า Grammar Discovery</h2>
              </div>
              <strong>{completedDiscovery.length}/{discovery.topics.length} หัวข้อ</strong>
            </div>
            <Meter
              value={Math.round((completedDiscovery.length / discovery.topics.length) * 100)}
              label={`Grammar Discovery บท ${lesson.slice(1)}`}
            />
            <ul>
              {discovery.topics.map((topic) => (
                <li key={topic.slug}>
                  <span>{topic.title}</span>
                  <span className={completedDiscovery.includes(topic.slug) ? "progress-discovery-done" : ""}>
                    {completedDiscovery.includes(topic.slug) ? "เรียนแล้ว" : "ยังไม่บันทึกว่าจบ"}
                  </span>
                </li>
              ))}
            </ul>
            <p>
              สถานะนี้นับจากการจบหัวข้อ Grammar Discovery โดยตรง แยกจากสถานะรายการในคลังด้านล่าง
              และไม่เพิ่ม Practice attempt หรือ Mastery
            </p>
          </section>
        )}
        {filtered.length === 0 ? (
          <Empty
            title="ยังไม่มีรายการที่ตรงกับตัวกรอง"
            text="ลองเปลี่ยนตัวกรองหรือคำค้นหา"
          >
            <button className="button secondary" onClick={resetFilters}>
              ดูเนื้อหาทั้งหมด
            </button>
          </Empty>
        ) : (
          <>
            <div className="table-scroll">
              <table className="progress-table">
                <caption className="sr-only">
                  ความก้าวหน้ารายข้อ กดเนื้อหาเพื่อดูหลักฐานการเรียน
                </caption>
                <thead>
                  <tr>
                    <th>เนื้อหา</th>
                    <th>บท / ทักษะ</th>
                    <th>ถูก / ผิด</th>
                    <th>ข้อผิดพลาดตามมิติ</th>
                    <th>สถานะ</th>
                    <th>
                      <span className="sr-only">ดูข้อมูล</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((item) => {
                    const count = attempts.get(item.id) || {
                      right: 0,
                      wrong: 0,
                    };
                    const dimensions = errors.get(item.id);
                    const itemStatus = status(item);
                    return (
                      <tr key={item.id}>
                        <td>
                          <button
                            className="item-link"
                            onClick={() => setSelected(item)}
                          >
                            <strong>{item.title}</strong>
                            <small>{item.meaning}</small>
                            {item.pluralOnly && (
                              <span className="plural-tag">Plural</span>
                            )}
                          </button>
                        </td>
                        <td>
                          <span>
                            {item.lessonId} · {skillName(item.skill)}
                          </span>
                          <small>{item.group}</small>
                        </td>
                        <td>
                          <span className="right-count">{count.right}</span>
                          <span className="slash">/</span>
                          <span className="wrong-count">{count.wrong}</span>
                        </td>
                        <td>
                          {dimensions?.size
                            ? [...dimensions]
                                .map(
                                  ([dimension, total]) =>
                                    `${
                                      dimensionLabels[
                                        dimension as keyof typeof dimensionLabels
                                      ]
                                    } ${total}`,
                                )
                                .join(" · ")
                            : "—"}
                        </td>
                        <td>
                          <span className={`status ${itemStatus.className}`}>
                            <i />
                            {itemStatus.label}
                          </span>
                        </td>
                        <td>
                          <button
                            className="icon-button"
                            aria-label={`ดูรายละเอียด ${item.title}`}
                            onClick={() => setSelected(item)}
                          >
                            <ChevronRight size={17} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <span>
                {page * 30 + 1}–{Math.min((page + 1) * 30, filtered.length)} จาก{" "}
                {filtered.length} รายการ
              </span>
              <div>
                <button
                  className="icon-button"
                  aria-label="หน้าก่อนหน้า"
                  disabled={page === 0}
                  onClick={() => setPage((value) => value - 1)}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  className="icon-button"
                  aria-label="หน้าถัดไป"
                  disabled={(page + 1) * 30 >= filtered.length}
                  onClick={() => setPage((value) => value + 1)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
      {selected && (
        <ProgressItemDetail
          item={selected}
          close={closeDetails}
          learned={learned.has(selected.id)}
          attempts={attempts.get(selected.id) || { right: 0, wrong: 0 }}
          errors={errors.get(selected.id) || new Map()}
          seenAt={
            history.exposures.find((entry) => entry.item_id === selected.id)
              ?.seen_at
          }
          sessionItems={history.sessionItems}
          historyAttempts={completedAttempts(history.attempts)}
        />
      )}
    </>
  );
}

function ProgressItemDetail({
  item,
  close,
  learned,
  attempts,
  errors,
  seenAt,
  sessionItems,
  historyAttempts,
}: {
  item: Item;
  close: () => void;
  learned: boolean;
  attempts: { right: number; wrong: number };
  errors: Map<string, number>;
  seenAt?: string;
  sessionItems: ReturnType<typeof useLearning>["sessionItems"];
  historyAttempts: ReturnType<typeof useLearning>["attempts"];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const evidence = historyAttempts
    .filter((attempt) =>
      sessionItems.some(
        (sessionItem) =>
          sessionItem.item_id === item.id &&
          sessionItem.session_id === attempt.session_id &&
          sessionItem.ordinal === attempt.ordinal,
      ),
    )
    .sort((a, b) => b.submitted_at.localeCompare(a.submitted_at));
  return (
    <dialog
      ref={dialog}
      className="detail-dialog"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      aria-labelledby="progress-item-title"
    >
      <div className="dialog-inner">
        <button
          className="icon-button dialog-close"
          aria-label="ปิดรายละเอียด"
          onClick={close}
        >
          <X size={21} />
        </button>
        <span className="eyebrow">
          {item.lessonId} · {skillName(item.skill)} · {item.group}
        </span>
        <h2 id="progress-item-title"><NounText text={item.title} item={item} /></h2>
        <p>{item.meaning}</p>
        {item.plural && <p lang="de">Plural: <ArticleDot article="plural" />die {item.plural}</p>}
        <div className="detail-stats">
          <div>
            <strong>{attempts.right}</strong>
            <span>ตอบถูกครั้งแรก</span>
          </div>
          <div>
            <strong>{attempts.wrong}</strong>
            <span>ตอบผิดครั้งแรก</span>
          </div>
          <div>
            <strong>{errors.size}</strong>
            <span>มิติที่เคยผิด</span>
          </div>
        </div>
        <dl>
          <div>
            <dt>สถานะ</dt>
            <dd>{learned ? "เคยเรียน" : "ยังไม่เรียน"}</dd>
          </div>
          {seenAt && (
            <div>
              <dt>เรียนเมื่อ</dt>
              <dd>{new Date(seenAt).toLocaleString("th-TH")}</dd>
            </div>
          )}
          {[...errors].map(([dimension, total]) => (
            <div key={dimension}>
              <dt>
                {dimensionLabels[dimension as keyof typeof dimensionLabels]}
              </dt>
              <dd>ผิด {total} ครั้ง</dd>
            </div>
          ))}
          {evidence.slice(0, 5).map((attempt) => (
            <div key={`${attempt.session_id}-${attempt.ordinal}`}>
              <dt>{new Date(attempt.submitted_at).toLocaleString("th-TH")}</dt>
              <dd>
                {attempt.correct ? "ถูก" : "ผิด"}
                {attempt.confidence
                  ? ` · ${
                      { easy: "ง่าย", thought: "ต้องคิด", guess: "ยังไม่มั่นใจ" }[
                        attempt.confidence
                      ]
                    }`
                  : ""}
              </dd>
            </div>
          ))}
        </dl>
        <Link
          className="button primary wide"
          href={
            learned
              ? "/practice"
              : `/learn/${item.lessonId}/${item.skill}`
          }
          onClick={close}
        >
          {learned ? "ไปแบบฝึกหัด" : "ไปเรียน"}
        </Link>
      </div>
    </dialog>
  );
}
