"use client";
import { useContent } from "./content-provider";
import dynamic from 'next/dynamic';
import { a14GrammarEnabled } from '@/data/a14-grammar-courses';
import { levels } from '@/data/a14-vocabulary';
import { A13ReleaseCourse, findReleaseCourse } from './a13-release-course';
import { A13ReleasePractice } from './a13-release-practice';
import { L15PhraseLearning } from './l15-phrase-learning';
import { L15GrammarLearning } from './l15-grammar-learning';
import { ReleaseGrammarLearning } from './release-grammar-learning';
import { ReleaseVocabularyLearning } from './release-vocabulary-learning';
import { parseReleaseState, releaseStateKey } from '@/lib/a13-release';
import { l02VocabularyProgress } from "@/lib/l02-vocabulary-progress";
import { learningProgressItemIds, readLearnedImageVocabularyIds } from "@/lib/vocabulary-image-learning-storage";
import { L01PhraseDiscovery } from "./l01-phrase-discovery";
import { PhraseDialogueLearning } from "./phrase-dialogue-learning";
import { a11PhraseDialogues } from "@/data/a11-phrase-dialogues";
import { L02PhraseDiscovery } from "./l02-phrase-discovery";
import { L13ContextLesson } from "./l13-context-reading";
import { PracticeAccountSync } from "./practice-account-sync";
import { L13PhrasePages } from "./l13-phrase-pages";
import { L13VocabularyPractice } from "./l13-vocabulary-practice";
import { A11VocabularyPractice } from "./a11-vocabulary-practice";
import { A11GrammarPractice } from "./a11-grammar-practice";
import { A11PhrasePractice } from "./a11-phrase-practice";
import a11PhraseTargets from "@/data/a11-phrase-targets.json";
import { L14VocabularyPractice } from "./l14-vocabulary-practice";
import { GrammarPilot } from "./dative-pilot";
import { GrammarLearningEntryPoints, L01GrammarEntryRedirect, L02SentencesRedirect } from "./grammar-learning";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  Sun,
  LayoutDashboard,
  BookOpen,
  ListChecks,
  RotateCcw,
  ChartNoAxesCombined,
  Settings,
  ChevronRight,
  ArrowUpRight,
  Flame,
  Sparkles,
  Check,
  ArrowRight,
  Leaf,
  Menu,
  X,
  CircleHelp,
  LogOut,
} from "lucide-react";
import {
  getLevel,
  skills,
  skillName,
  type Item,
  type Mode,
  type Skill,
} from "@/lib/content";
import { makeQuestion, sessionItems, type Question } from "@/lib/engine";
import { isTestWorkspaceUser, isL13GrammarPracticeAvailable, isL14GrammarPracticeAvailable, isVocabularyPracticeAvailable, isA11VocabularyPracticeAvailable, isA11GrammarPracticeAvailable, isA11PhrasePracticeAvailable, isPhrasePracticeAvailable, useStore } from "./store";
import { useLearning } from "./learning-store";
import {
  LearnActivity,
  PracticeEntry,
  PracticeGrammarTopics,
  PracticeLessonEntry,
  ReviewPage,
  HistoryProgress,
  LearningHome,
} from "./learning-pages";
import { Badge, Empty, Meter, SectionTitle, skillIcons } from "./ui";
import { Session } from "./practice";
import { ExerciseReportAdmin } from "./exercise-report-admin";
import { SettingsPage } from "./progress";
import { AuthScreen } from "./auth-screen";
import { TestWorkspaceNotice } from "./test-workspace-notice";
import { A13GrammarEntryPoints, L03FamilyPluralPage, VocabularyLearningEntryPoints } from "./vocabulary-learning";
import { AlphabetLearningPage } from "./alphabet-learning";
import { VocabularyImageMatching } from "./vocabulary-image-matching";
import { l13VocabularyImageGroups, vocabularyImageGroups, lessonVocabularyImageGroups } from "@/lib/vocabulary-image-content";
import { LearningBreadcrumbs } from "./learning-breadcrumbs";
import { GuidedLearningPage } from "./guided-learning";
import { GrammarDiscoveryPage, PossessiveSummaryPage } from "./grammar-discovery";
import { GrammarConjugationPage } from "./grammar-conjugation";
import { L14PhraseLearning } from "./l14-phrase-learning";
import { L14PhrasePractice } from "./l14-phrase-practice";
import { grammarDiscoveryLesson } from "@/lib/grammar-discovery";
import { grammarConjugationTopic } from "@/lib/grammar-conjugation";
import { completedDiscoveryTopics } from "@/lib/grammar-discovery-progress";
import { lessonStateKeys, useLessonState } from "./lesson-state-provider";

export type StartSession = (
  pool: Item[],
  mode: Mode | "review",
  count: number,
  title: string,
  origin: string,
  prioritize?: boolean,
  ordered?: boolean,
) => void;
const nav = [
  { path: "/", label: "หน้าแรก", icon: LayoutDashboard },
  { path: "/learn", label: "บทเรียน", icon: BookOpen },
  { path: "/practice", label: "แบบฝึกหัด", icon: ListChecks },
  { path: "/review", label: "ทบทวน", icon: RotateCcw },
  { path: "/progress", label: "ความก้าวหน้า", icon: ChartNoAxesCombined },
];
const additionalGrammarPilotRoutes = [
  { path: "/practice/L14/grammar/basic", topic: "l14Grammar" },
  { path: "/practice/L14/grammar/daily", topic: "l14GrammarDaily" },
  { path: "/practice/L14/grammar/lokale-praepositionen", topic: "l14LokalePraepositionen" },
  { path: "/practice/L14/grammar/wo-dativ", topic: "l14WoDativ" },
  { path: "/practice/L15/grammar/basic", topic: "l15Grammar" },
  { path: "/practice/L15/grammar/possessivartikel", topic: "l15Possessivartikel" },
  { path: "/practice/L16/grammar/basic", topic: "l16Grammar" },
  { path: "/practice/L16/grammar/temporale-praepositionen", topic: "l16TemporalePraepositionen" },
  { path: "/practice/L17/grammar/basic", topic: "l17Grammar" },
  { path: "/practice/L17/grammar/werden", topic: "l17Werden" },
  { path: "/practice/L17/grammar/wollen", topic: "l17Wollen" },
  { path: "/practice/L17/grammar/mit-ohne", topic: "l17MitOhne" },
  { path: "/practice/L18/grammar/basic", topic: "l18Grammar" },
  { path: "/practice/L18/grammar/imperativ-sie", topic: "l18ImperativSie" },
  { path: "/practice/L18/grammar/sollen", topic: "l18Sollen" },
] as const;
export default function Trainer() {
  return (
    <Suspense fallback={<div className="loading">กำลังเปิดบทเรียน…</div>}>
      <AuthenticatedApp />
    </Suspense>
  );
}
function AuthenticatedApp() {
  const { ready, user } = useStore();
  if (!ready)
    return (
      <div className="loading">
        <Sun className="spin" size={32} />
        <p>กำลังเชื่อมต่อพื้นที่เรียนรู้ของคุณ…</p>
      </div>
    );
  if (!user) return <AuthScreen />;
  return isTestWorkspaceUser(user) || isL13GrammarPracticeAvailable(user) || isL14GrammarPracticeAvailable(user) || isVocabularyPracticeAvailable(user) || isA11VocabularyPracticeAvailable(user) || isA11GrammarPracticeAvailable(user) || isA11PhrasePracticeAvailable(user) || isPhrasePracticeAvailable(user) ? <PracticeAccountSync key={user.id} userId={user.id}><App /></PracticeAccountSync> : <App />;
}
const GrammarPreview = dynamic(() => import('./a14-grammar-preview'), { ssr: false });

function App() {
  const { items, lessons, coreVocabulary } = useContent();
  const path = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, ready, error, user, signOut } = useStore();
  const allowUnlearnedPractice = isTestWorkspaceUser(user);
  const history = useLearning();
  const selectedSession =
    history.sessions.find((s) => s.id === searchParams.get("id")) ||
    [...history.sessions]
      .filter((s) => !s.completed)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
  const session = selectedSession
    ? {
        ...selectedSession,
        questions: history.sessionItems
          .filter((i) => i.session_id === selectedSession.id)
          .sort((a, b) => a.ordinal - b.ordinal)
          .map((i) => i.question),
      }
    : null;
  const [startError, setStartError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    setSignOutError("");
    try {
      await signOut();
    } catch (cause) {
      setSignOutError(
        `ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง: ${
          cause instanceof Error ? cause.message : "เชื่อมต่อไม่ได้"
        }`,
      );
    } finally {
      setSigningOut(false);
    }
  }

  const start: StartSession = async (
    pool,
    mode,
    count,
    title,
    origin,
    _prioritize,
    ordered,
  ) => {
    try {
      const learned = new Set(history.exposures.map((e) => e.item_id));
      const eligible = allowUnlearnedPractice
        ? pool
        : pool.filter((i) => learned.has(i.id));
      const selected = ordered
        ? eligible
        : sessionItems(eligible, count, {}, false);
      if (!selected.length) {
        router.push("/practice");
        return;
      }
      const questions = selected.map((item) => {
        const selectedMode: Mode =
          mode === "review" || mode === "flash"
            ? item.skill === "reading" || item.skill === "listening"
              ? "choice"
              : item.group === "Satzbau"
                ? "order"
                : "typing"
            : mode;
        const question = makeQuestion(items, item, selectedMode);
        return { ...question, hint: undefined };
      });
      const id = crypto.randomUUID();
      await history.act("start", { sessionId: id, questions, title, origin });
      setStartError("");
      router.push(`/session?id=${id}`);
    } catch (e) {
      setStartError((e as Error).message);
    }
  };
  const active = (p: string) =>
    p === "/"
      ? path === p
      : path.startsWith(p) || (p === "/learn" && path.startsWith("/lesson"));
  let page: React.ReactNode;
  const parts = path.split("/").filter(Boolean);
  const a14GrammarRoute = levels.includes("A1.4") && /^\/learn\/L(19|2[0-4])\/grammar(\/[a-z-]+)?$/.test(path);
  const additionalGrammarPilot = additionalGrammarPilotRoutes.find(route => route.path === path);
  const catalogVocabularyImageGroups = ["L03", "L04", "L05", "L06", "L07", "L08", "L09", "L10", "L11", "L12", "L14", "L15"]
    .flatMap((lessonId) => lessonVocabularyImageGroups(items, lessonId));
  const l02FamilienstandImageGroups = lessonVocabularyImageGroups(items, "L02", ["Familienstand"]);
  if (!ready)
    page = (
      <div className="loading">
        <Sun className="spin" size={32} />
        <p>กำลังเปิดพื้นที่เรียนรู้ของคุณ…</p>
      </div>
    );
  else if (!history.ready)
    page = (
      <Empty
        title="กำลังเปิดประวัติการเรียน"
        text={history.error || "กำลังโหลดข้อมูล…"}
      >
        <button
          className="button secondary"
          onClick={() => void history.reload().catch(() => {})}
        >
          ลองโหลดใหม่
        </button>
      </Empty>
    );
  else if (path === "/") page = <LearningHome />;
  else if (path === "/learn")
    page = (
      <LessonList
        key={searchParams.toString()}
        initialLevel={searchParams.get("level") || "A1.1"}
      />
    );
  else if (parts[0] === "lesson" && lessons.some((l) => l.id === parts[1]))
    page = <LessonDetail id={parts[1]} />;
  else if (["/practice/L13/grammar/dativ-pilot", "/practice/L13/grammar/es-gibt", "/practice/L13/grammar/verbs", "/practice/L13/grammar/basic", "/practice/L13/grammar/daily"].includes(path))
    page = (allowUnlearnedPractice || isL13GrammarPracticeAvailable(user)) && user
      ? <GrammarPilot userId={user.id} topic={path.endsWith("/daily") ? "daily" : path.endsWith("/dativ-pilot") ? "dative" : path.endsWith("/es-gibt") ? "esGibt" : path.endsWith("/verbs") ? "verbs" : "basic"} learnedItemIds={history.exposures.map(entry => entry.item_id)} />
      : <div className="page-heading"><h1>ชุดนี้เปิดเฉพาะบัญชีทดลอง</h1><Link href="/practice">กลับไปแบบฝึกหัด</Link></div>;
  else if (user && (a14GrammarEnabled || allowUnlearnedPractice) && a14GrammarRoute) {
    page = <GrammarPreview key={user.id + path} userId={user.id} lessonId={parts[1]} slug={parts[3]} account={!allowUnlearnedPractice} />;
  }
  else if (path === '/learn/L15/grammar/preview-ownership') {
    const course=findReleaseCourse('L15','grammar');
    page=course&&user?<L15GrammarLearning course={course}/>:null;
  }
  else if ((parts[0] === 'learn' || parts[0] === 'practice') && findReleaseCourse(parts[1], parts[2] ?? '')) {
    const course = findReleaseCourse(parts[1], parts[2]);
    page = course && user ? parts[0] === 'practice'
      ? <A13ReleasePractice key={`${user.id}:${course.lessonId}:${course.skill}`} course={course} userId={user.id} guidedCardId={searchParams.get('guided') ?? undefined} resumeId={searchParams.get('resume') ?? undefined} afterLearning={course.skill === 'vocabulary' && searchParams.get('from') === 'learn'} />
      : course.skill === 'vocabulary'
      ? <ReleaseVocabularyLearning key={`${user.id}:${course.lessonId}:vocabulary`} course={course} path={path} resumePrevious={searchParams.get('resume') === 'previous'} />
      : course.skill === 'grammar'
      ? <ReleaseGrammarLearning key={`${user.id}:${course.lessonId}:grammar:${parts[3] ?? 'entry'}`} course={course} topicSlug={parts[3]} />
      : course.lessonId === 'L15' && course.skill === 'phrases'
      ? <L15PhraseLearning key={`${user.id}:L15:phrases:${parts[3] ?? 'entry'}`} course={course} slug={parts[3]} />
      : <A13ReleaseCourse key={`${user.id}:${course.lessonId}:${course.skill}:learn`} course={course} mode="learn" /> : null;
  }
  else if (additionalGrammarPilot)
    page = (allowUnlearnedPractice || (additionalGrammarPilot.path.startsWith("/practice/L14/") && isL14GrammarPracticeAvailable(user))) && user
      ? <GrammarPilot userId={user.id} topic={additionalGrammarPilot.topic} learnedItemIds={history.exposures.map(entry => entry.item_id)} />
      : <div className="page-heading"><h1>ชุดนี้เปิดเฉพาะบัญชีทดลอง</h1><Link href="/practice">กลับไปแบบฝึกหัด</Link></div>;
  else if (path === "/practice/L13/phrases" || path.startsWith("/practice/L13/phrases/")) page = <L13PhrasePages key={path} mode="practice" slug={parts[3]} />;
  else if (path === "/practice/L14/phrases" || path.startsWith("/practice/L14/phrases/")) page = <L14PhrasePractice key={path} slug={parts[3]} />;
  else if (path === "/learn/L13/phrases" || path.startsWith("/learn/L13/phrases/")) page = <L13PhrasePages key={path} mode="learn" slug={parts[3]} />;
  else if (path === "/practice/L13/vocabulary" || path.startsWith("/practice/L13/vocabulary/")) page = <L13VocabularyPractice key={path} slug={parts[3]} />;
  else if (parts[0] === "practice" && /^L(?:0[1-9]|1[0-2])$/.test(parts[1] ?? "") && parts[2] === "vocabulary" && parts.length <= 4)
    page = isA11VocabularyPracticeAvailable(user) ? <A11VocabularyPractice key={path} lessonId={parts[1]} slug={parts[3]} /> : <PracticeEntry />;
  else if (parts[0] === "practice" && /^L(?:0[1-9]|1[0-2])$/.test(parts[1] ?? "") && parts[2] === "grammar" && parts.length <= 4)
    page = isA11GrammarPracticeAvailable(user) ? <A11GrammarPractice key={path} lessonId={parts[1]} slug={parts[3]} /> : <PracticeEntry />;
  else if (parts[0] === "practice" && /^L(?:0[1-9]|1[0-2])$/.test(parts[1] ?? "") && parts[2] === "phrases" && parts.length <= 4)
    page = isA11PhrasePracticeAvailable(user) ? <A11PhrasePractice key={path} lessonId={parts[1]} slug={parts[3]} /> : <PracticeEntry />;
  else if (path === "/practice/L14/vocabulary" || path.startsWith("/practice/L14/vocabulary/")) page = <L14VocabularyPractice key={path} slug={parts[3]} />;
  else if (path === "/practice/L13/grammar") page = <PracticeGrammarTopics />;
  else if (["L14", "L15", "L16", "L17", "L18"].some(lessonId => path === `/practice/${lessonId}/grammar`)) page = <PracticeGrammarTopics lessonId={parts[1]} />;
  else if (parts[0] === "practice" && parts.length === 2 && lessons.some((lesson) => lesson.id === parts[1]))
    page = <PracticeLessonEntry lessonId={parts[1]} />;
  else if (
    parts[0] === "practice" &&
    lessons.some((l) => l.id === parts[1]) &&
    skills.some((s) => s.id === parts[2])
  )
    page = <PracticeEntry />;
  else if (path === "/practice")
    page = <PracticeEntry key={searchParams.toString()} initialLevel={searchParams.get("level") || "A1.3"} />;
  else if (path === "/review") page = <ReviewPage start={start} />;
  else if (path === "/learn/L01/phrases") page = <L01PhraseDiscovery key={`${user?.id}:all`} />;
  else if (path === "/learn/L01/phrases/discovery") page = <L01PhraseDiscovery key={`${user?.id}:${searchParams.get("part")}`} scope={searchParams.get("part") === "supplement" ? "supplement" : "all"} />;
  else if (path === "/learn/L02/phrases" || path === "/learn/L02/phrases/sentences") page = <L02PhraseDiscovery key={user?.id} />;
  else if (parts[0] === "learn" && /^L(?:0[3-9]|1[0-2])$/.test(parts[1] ?? "") && parts[2] === "phrases" && parts.length === 3)
    page = a11PhraseDialogues[parts[1]] ? <PhraseDialogueLearning key={`${user?.id}:${parts[1]}`} lessonId={parts[1]} topics={a11PhraseDialogues[parts[1]]} /> : <LessonDetail id={parts[1]} />;
  else if (path === "/learn/L14/phrases") page = <L14PhraseLearning key={path} />;
  else if (path === "/learn/L02/grammar/sentences") page = <L02SentencesRedirect />;
  else if (path === "/learn/L02/vocabulary")
    page = <VocabularyLearningEntryPoints key={path} lessonId="L02" />;
  else if (path === "/learn/L13/vocabulary")
    page = <VocabularyLearningEntryPoints key={path} lessonId="L13" />;
  else if (path === "/learn/L14/vocabulary" || path === "/learn/L15/vocabulary")
    page = <VocabularyLearningEntryPoints key={path} lessonId={parts[1]} />;
  else if (path === "/learn/L14/vocabulary/directions")
    page = <GuidedLearningPage key={path} lessonId="L14" skill="vocabulary" />;
  else if (path === "/learn/L03/vocabulary/familie-plural")
    page = <L03FamilyPluralPage key={path} />;
  else if (parts[0] === "learn" && parts[1] && /^L(?:0[3-9]|1[0-2])$/u.test(parts[1]) && parts[2] === "vocabulary" && parts.length === 3)
    page = <VocabularyLearningEntryPoints key={path} lessonId={parts[1]} />;
  else if (process.env.NODE_ENV !== "production" && path === "/__prototype/L13/context-reading")
    page = <L13ContextLesson key={path} mode="reading" />;
  else if (process.env.NODE_ENV !== "production" && path === "/__prototype/L13/context-listening")
    page = <L13ContextLesson key={path} mode="listening" />;
  else if (["L13", "L14", "L15"].some((lessonId) => path === `/learn/${lessonId}/grammar`))
    page = <A13GrammarEntryPoints key={path} lessonId={parts[1] as "L13" | "L14" | "L15"} />;
  else if (path === "/learn/L03/grammar/mein-dein/summary")
    page = <PossessiveSummaryPage key={path} />;
  else if (parts[0] === "learn" && parts[2] === "grammar" && grammarConjugationTopic(parts[1], parts[3]) && parts[4] === "summary" && parts.length === 5)
    page = <GrammarConjugationPage key={path} lessonId={parts[1]} topicSlug={parts[3]} summary />;
  else if (parts[0] === "learn" && parts[2] === "grammar" && grammarConjugationTopic(parts[1], parts[3])?.verbs.some((verb) => verb.id === parts[5]) && parts[4] === "conjugation" && parts.length === 6)
    page = <GrammarConjugationPage key={path} lessonId={parts[1]} topicSlug={parts[3]} verbId={parts[5]} />;
  else if (parts[0] === "learn" && grammarDiscoveryLesson(parts[1]) && parts[2] === "grammar" && parts.length <= 4)
    page = <GrammarDiscoveryPage key={path} lessonId={parts[1]} topicSlug={parts[3]} />;
  else if (
    parts[0] === "learn" && parts[1] === "L02" && parts[2] === "vocabulary" && parts.length === 4 &&
    (parts[3] === "numbers" || parts[3] === "core")
  ) page = <GuidedLearningPage key={path} lessonId="L02" skill="vocabulary" track={parts[3]} />;
  else if (parts[0] === "learn" && parts[1] === "L13" && parts[2] === "grammar" && ["verbs", "verben"].includes(parts[3]))
    page = <GuidedLearningPage key={path} lessonId="L13" skill="grammar" grammarTrack="verbs" />;
  else if (parts[0] === "learn" && parts[1] === "L13" && parts[2] === "grammar" && ["es-gibt", "dativ"].includes(parts[3]))
    page = <GuidedLearningPage key={path} lessonId="L13" skill="grammar" grammarTrack={parts[3] as "es-gibt" | "dativ"} />;
  else if (path === "/learn/L14/grammar/lokale-praepositionen")
    page = <GuidedLearningPage key={path} lessonId="L14" skill="grammar" grammarTrack="lokale-praepositionen" />;
  else if (path === "/learn/L14/grammar/wo-dativ")
    page = <GuidedLearningPage key={path} lessonId="L14" skill="grammar" grammarTrack="wo-dativ" />;
  else if (path === "/learn/L15/grammar/possessivartikel")
    page = <GuidedLearningPage key={path} lessonId="L15" skill="grammar" grammarTrack="possessivartikel" />;
  else if (
    parts[0] === "learn" && parts[1] === "L13" && parts[2] === "vocabulary" &&
    parts.length === 4 && ["extra"].includes(parts[3])
  ) page = <LearnActivity key={path} lessonId="L13" skill="vocabulary" collection={parts[3] as "core" | "extra"} start={start} />;
  else if (parts[0] === "learn" && ["L01", "L02"].includes(parts[1]) && parts[2] === "grammar" && parts.length === 3)
    page = <GrammarLearningEntryPoints lessonId={parts[1]} />;
  else if (path === "/learn/L01/grammar/pronouns") page = <L01GrammarEntryRedirect />;
  else if (path === "/learn/L01/grammar/verbs") page = <LearnActivity key={path} lessonId="L01" skill="grammar" start={start} />;
  else if (parts[0] === "learn" && parts[1] === "L02" && parts[2] === "grammar" && ["pronouns", "verbs"].includes(parts[3]))
    page = <GuidedLearningPage key={path} lessonId="L02" skill="grammar" grammarTrack={parts[3] as import("@/lib/grammar-learning").GrammarTrack} />;
  else if (path === "/learn/L01/vocabulary/alphabet")
    page = <AlphabetLearningPage />;
  else if (vocabularyImageGroups.some((group) => group.route === path))
    page = (
      <VocabularyImageMatching
        key={path}
        items={items}
        groupId={vocabularyImageGroups.find((group) => group.route === path)!.id}
        lessonId="L01"
      />
    );
  else if (l13VocabularyImageGroups.some((group) => group.route === path))
    page = <VocabularyImageMatching key={path} items={items} groupId={l13VocabularyImageGroups.find((group) => group.route === path)!.id} lessonId="L13" />;
  else if (l02FamilienstandImageGroups.some((group) => group.route === path)) {
    const group = l02FamilienstandImageGroups.find((entry) => entry.route === path);
    if (group) page = <VocabularyImageMatching key={path} items={items} groupId={group.id} lessonId="L02" />;
  }
  else if (catalogVocabularyImageGroups.some((group) => group.route === path)) {
    const group = catalogVocabularyImageGroups.find((entry) => entry.route === path);
    if (group) page = <VocabularyImageMatching key={path} items={items} groupId={group.id} lessonId={path.split("/")[2] || ""} />;
  }
  else if (parts[0] === "learn" && parts[1] && parts[2])
    page =
      parts[1] === "L01" && parts[2] === "vocabulary" ? (
        <VocabularyLearningEntryPoints
          key={path}
          lessonId={parts[1]}
        />
      ) : (
        <LearnActivity
          key={path}
          lessonId={parts[1]}
          skill={parts[2] as Skill}
          start={start}
        />
      );
  else if (path === "/progress")
    page = <HistoryProgress query={searchParams.toString()} />;
  else if (path === "/reports") page = <ExerciseReportAdmin />;
  else if (path === "/settings") page = <SettingsPage />;
  else if (path === "/session" && session)
    page = <Session key={session.id} plan={session} start={start} />;
  else
    page = (
      <Empty
        title={
          path === "/session" ? "คำตอบที่ฝึกไว้ถูกบันทึกแล้ว" : "ไม่พบหน้านี้"
        }
        text="เลือกบทเรียนเพื่อเริ่มรอบฝึกใหม่ได้เลย"
      >
        <Link className="button primary" href="/learn">
          ไปที่บทเรียน <ArrowRight size={16} />
        </Link>
      </Empty>
    );
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        ข้ามไปเนื้อหา
      </a>
      {mobileMenu && (
        <button
          className="nav-scrim"
          aria-label="ปิดเมนู"
          onClick={() => setMobileMenu(false)}
        />
      )}
      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <Link href="/" className="brand" onClick={() => setMobileMenu(false)}>
          <span className="brand-mark">
            <Sun size={26} />
          </span>
          <span>
            Deutsch
            <span className="brand-sub">
              mit Sun<span className="brand-dot">.</span>
            </span>
          </span>
        </Link>
        <span className="nav-label">MEIN LERNRAUM</span>
        <nav aria-label="เมนูหลัก">
          {nav.map((n) => (
            <Link
              href={n.path}
              key={n.path}
              className={`nav-item ${active(n.path) ? "active" : ""}`}
              onClick={() => setMobileMenu(false)}
            >
              <n.icon size={20} />
              <span>{n.label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-note">
          <span className="note-sun">✳</span>
          <p>
            ทุกคำที่จำได้
            <br />
            คืออีกก้าวที่ไกลขึ้น
          </p>
          <small>Ein Schritt nach dem anderen.</small>
          <span className="note-line" />
        </div>
        <div className="sidebar-bottom">
          <Link
            className={`nav-item ${active("/settings") ? "active" : ""}`}
            href="/settings"
            onClick={() => setMobileMenu(false)}
          >
            <Settings size={20} />
            ตั้งค่าและข้อมูล
          </Link>
          <div className="profile">
            <span className="avatar">
              {(user?.email || "S").slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{user?.email || "ผู้เรียน"}</strong>
              <small>บัญชีผู้เรียน</small>
            </div>
            <span className="online-dot" />
          </div>
          <div className="sidebar-account-actions">
            <span className="level-pill">
              <span className="german-flag" />
              A1.1 — {levels[levels.length - 1]}
            </span>
            <button
              className="topbar-signout sidebar-signout"
              onClick={() => void handleSignOut()}
              disabled={signingOut || history.busy}
              aria-label="ออกจากระบบ"
            >
              <LogOut size={16} aria-hidden="true" />
              <span>{signingOut ? "กำลังออก…" : "ออกจากระบบ"}</span>
            </button>
          </div>
        </div>
      </aside>
      <div className="app-content">
        {!a14GrammarRoute && <TestWorkspaceNotice />}
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button menu-toggle"
              aria-label={mobileMenu ? "ปิดเมนู" : "เปิดเมนู"}
              onClick={() => setMobileMenu(!mobileMenu)}
            >
              {mobileMenu ? <X /> : <Menu />}
            </button>
            <span className="topbar-mobile">Deutsch mit Sun</span>
          </div>
          <div className="topbar-right">
            <button
              className="topbar-signout"
              onClick={() => void handleSignOut()}
              disabled={signingOut || history.busy}
              aria-label="ออกจากระบบ"
            >
              <LogOut size={16} aria-hidden="true" />
              <span>{signingOut ? "กำลังออก…" : "ออกจากระบบ"}</span>
            </button>
          </div>
        </header>
        <main
          id="main"
          className={
            path === "/session" ? "main-content session-main" : "main-content"
          }
        >
          {(signOutError || error || startError || history.error) && (
            <div role="alert" className="notice error">
              {signOutError || error || startError || history.error}
            </div>
          )}
          <LearningBreadcrumbs />
          {page}
        </main>
        <footer className="footer">
          <span>
            <Leaf size={14} />
            เรียนทีละนิด เติบโตทุกวัน
          </span>
          <Link href="/settings">
            บันทึกบนบัญชีของคุณ · สำรองข้อมูล <ArrowUpRight size={13} />
          </Link>
        </footer>
      </div>
    </div>
  );
}

function LessonList({ initialLevel }: { initialLevel: string }) {
  const { items, lessons, coreVocabulary } = useContent();
  const history = useLearning();
  const lessonState = useLessonState();
  const imageStates = [
    lessonState.read(lessonStateKeys.images),
    lessonState.read(lessonStateKeys.l02Vocabulary),
    lessonState.read(lessonStateKeys.l13Images),
    ...lessons.map((lesson) => lessonState.read(lessonStateKeys.vocabularyImages(lesson.id))),
  ];
  const learnedIds = learningProgressItemIds(
    items,
    history.exposures.map((exposure) => exposure.item_id),
    imageStates,
  );
  const [level, setLevel] = useState(initialLevel);
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">DEIN LERNWEG</span>
          <h1>บทเรียนของคุณ</h1>
          <p>เลือกบทที่อยากฝึกได้เลย ทุกบทเปิดให้เรียนอย่างอิสระ</p>
        </div>
        <span className="quiet-pill">
          {lessons.length} บทเรียน · {coreVocabulary.length} คำหลัก
        </span>
      </div>
      <div className="segmented level-switch" aria-label="เลือกระดับ">
        {levels.map((l) => (
          <button
            className={level === l ? "selected" : ""}
            onClick={() => setLevel(l)}
            key={l}
          >
            {l}
            <span>Lektion {l === "A1.1" ? "01–06" : l === "A1.2" ? "07–12" : l === "A1.3" ? "13–18" : "19–24"}</span>
          </button>
        ))}
      </div>
      <div className="lesson-grid">
        {lessons
          .filter((l) => l.level === level)
          .map((l) => {
            const l02Progress = l.id === "L02" ? l02VocabularyProgress({
              items,
              flow: l.learningFlows?.vocabulary,
              exposureIds: history.exposures.map((exposure) => exposure.item_id),
              imageLearnedIds: readLearnedImageVocabularyIds(lessonState.read(lessonStateKeys.l02Vocabulary)),
            }) : undefined;
            const releaseCourse = findReleaseCourse(l.id, 'vocabulary');
            const releaseState = releaseCourse ? parseReleaseState(lessonState.read(releaseStateKey(releaseCourse)), releaseCourse) : null;
            const pool = releaseCourse?.cards ?? l02Progress?.targets ?? coreVocabulary.filter((w) => w.lessonId === l.id);
            const learned = releaseState ? releaseState.learned.length : pool.filter((w) => learnedIds.has(w.id)).length;
            const pct = l02Progress?.percentage ?? (pool.length ? Math.round((learned / pool.length) * 100) : 0);
            const any = learned > 0;
            return (
              <Link className="lesson-card" href={`/lesson/${l.id}`} key={l.id}>
                <div className="lesson-card-top">
                  <span className="lesson-num">
                    {String(l.number).padStart(2, "0")}
                  </span>
                  <Badge state={any ? "learning" : "new"} />
                </div>
                <span className="eyebrow">
                  LEKTION {String(l.number).padStart(2, "0")}
                </span>
                <h2>{l.title}</h2>
                <p>{l.thai}</p>
                <div className="lesson-tags">
                  <span>{pool.length} คำหลัก</span>
                  {l.id === "L01" && <span>6 ทักษะ</span>}
                </div>
                <Meter value={pct} label={`${l.id} คำศัพท์ที่เคยเรียน`} />
                <div className="lesson-card-bottom">
                  <span>คำศัพท์ที่เคยเรียน {pct}%</span>
                  <ArrowRight size={18} />
                </div>
              </Link>
            );
          })}
      </div>
      <div className="notice">
        <CircleHelp size={19} />
        <span>
          L01 มีแบบฝึกทั้ง 6 ทักษะ ส่วน L02 เลือกเรียนตัวเลขหรือคำศัพท์ประจำบท และเรียน Grammatik แบบต่อเนื่อง
          บทอื่นพร้อมเพิ่มเนื้อหาเมื่อจัดเตรียมบทเรียนแล้ว
        </span>
      </div>
    </>
  );
}
function LessonDetail({ id }: { id: string }) {
  const { items, lessons, coreVocabulary } = useContent();
  const lesson = lessons.find((l) => l.id === id)!;
  const { user } = useStore();
  const history = useLearning();
  const lessonState = useLessonState();
  const imageStates = [
    lessonState.read(lessonStateKeys.images),
    lessonState.read(lessonStateKeys.l02Vocabulary),
    lessonState.read(lessonStateKeys.l13Images),
    ...lessons.map((entry) => lessonState.read(lessonStateKeys.vocabularyImages(entry.id))),
  ];
  const learnedIds = learningProgressItemIds(
    items,
    history.exposures.map((exposure) => exposure.item_id),
    imageStates,
  );
  const lessonSkills = skills;
  return (
    <>
      <div className="lesson-heading">
        <span className="lesson-heading-num">
          {String(lesson.number).padStart(2, "0")}
        </span>
        <div>
          <span className="eyebrow">
            {lesson.level} / LEKTION {String(lesson.number).padStart(2, "0")}
          </span>
          <h1>{lesson.title}</h1>
          <p>{lesson.thai}</p>
        </div>
      </div>
      <SectionTitle
        title="วันนี้อยากเรียนทักษะไหน?"
        eyebrow="EIN SCHRITT WEITER"
      />
      <div className="skills-grid">
        {lessonSkills.map((s) => {
          const Icon = skillIcons[s.id];
          const releaseCourse = findReleaseCourse(id, s.id);
          const releaseState = releaseCourse ? parseReleaseState(lessonState.read(releaseStateKey(releaseCourse)), releaseCourse) : null;
          const grammarPreview = (a14GrammarEnabled || isTestWorkspaceUser(user)) && lesson.level === "A1.4" && s.id === "grammar";
          const hasDedicatedContent = grammarPreview || !!releaseCourse || s.id === "phrases" && (id === "L14" || (isA11PhrasePracticeAvailable(user) && /^L(?:0[3-9]|1[0-2])$/.test(id)));
          const l02Progress = id === "L02" && s.id === "vocabulary" ? l02VocabularyProgress({
            items, flow: lesson.learningFlows?.vocabulary,
            exposureIds: history.exposures.map(exposure => exposure.item_id),
            imageLearnedIds: readLearnedImageVocabularyIds(lessonState.read(lessonStateKeys.l02Vocabulary)),
          }) : undefined;
          const pool = l02Progress?.targets ?? items.filter(
            (i) => i.lessonId === id && i.skill === s.id,
          );
          const discovery = s.id === "grammar" ? grammarDiscoveryLesson(id) : undefined;
          const discoveryCompleted = discovery
            ? completedDiscoveryTopics(lessonState.read(lessonStateKeys.discoveryGrammar(id)), discovery).length
            : 0;
          const pct = l02Progress?.percentage ?? (pool.length
            ? Math.round(
                (pool.filter((i) => learnedIds.has(i.id)).length *
                  100) /
                  pool.length,
              )
            : 0);
          const content = (
            <>
              <div className="skill-top">
                <span className={`icon-tile large ${s.color}`}>
                  <Icon size={24} />
                </span>
                {pool.length || discovery || hasDedicatedContent ? (
                  <ArrowUpRight size={20} />
                ) : (
                  <span className="quiet-pill">กำลังเตรียมเนื้อหา</span>
                )}
              </div>
              <span className="eyebrow">{s.de}</span>
              <h2>{s.th}</h2>
              <p>{s.description}</p>
              {discovery && !pool.length && (
                <>
                  <div className="skill-count">เรียนแล้ว {discoveryCompleted} / {discovery.topics.length} หัวข้อ</div>
                  <Meter value={Math.round(discoveryCompleted / discovery.topics.length * 100)} label="เรียนไวยากรณ์" />
                </>
              )}
              {releaseCourse && releaseState && <div className="skill-count">เรียนแล้ว {releaseState.learned.length} / {releaseCourse.cards.length} ประเด็น · ตอบแล้ว {releaseState.attempts.length} ครั้ง</div>}
              {!releaseCourse && pool.length > 0 && (
                <>
                  <div className="skill-count">
                    {pool.length} รายการ
                    {s.id === "vocabulary" && id === "L01"
                      ? " · ศัพท์หลัก 7 + ศัพท์เสริม 16"
                      : ""}
                  </div>
                  <Meter value={pct} label={`เคยเรียน ${s.th}`} />
                  <small>เคยเรียน {pct}%</small>
                </>
              )}
              {hasDedicatedContent && /^L(?:0[3-9]|1[0-2])$/.test(id) && s.id === "phrases" && (
                <div className="skill-count">{a11PhraseTargets.filter(target => target.lessonId === id).length} ประโยค</div>
              )}
            </>
          );
          return pool.length || discovery || hasDedicatedContent || isTestWorkspaceUser(user) ? (
            <Link
              key={s.id}
              href={`/learn/${id}/${s.id}`}
              className="skill-card"
            >
              {content}
            </Link>
          ) : (
            <div className="skill-card unavailable" key={s.id}>
              {content}
            </div>
          );
        })}
      </div>
      <Link href={`/progress?lesson=${id}`} className="lesson-progress-link">
        <ChartNoAxesCombined size={21} />
        <span>ดูความก้าวหน้ารายข้อของบทนี้</span>
        <ChevronRight size={18} />
      </Link>
    </>
  );
}
