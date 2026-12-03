"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { lessonVocabularyImageGroups, vocabularyImageActivity, vocabularyImageGroups, l13VocabularyImageGroups } from "@/lib/vocabulary-image-content";
import { getLevel, skills } from "@/lib/content";
import { grammarDiscoveryLesson } from "@/lib/grammar-discovery";
import { grammarConjugationTopic } from "@/lib/grammar-conjugation";
import { useContent } from "./content-provider";
import { a13ReleaseCourses } from "@/data/a13-release";
import { releaseVocabularyItems } from "@/lib/release-vocabulary-learning";

// Derive the navigation hierarchy from the route, so direct links and reloads keep it.
export function LearningBreadcrumbs() {
  const path = usePathname();
  const { lessons, items } = useContent();
  const parts = path.split("/").filter(Boolean);
  if (!["lesson", "learn", "practice"].includes(parts[0]) || !parts[1]) return null;
  const lesson = lessons.find((entry) => entry.id === parts[1]);
  if (!lesson) return null;
  const level = getLevel(lesson.id);
  const practice = parts[0] === "practice";
  const vocabularyCourse = a13ReleaseCourses.find(course => course.lessonId === lesson.id && course.skill === "vocabulary");
  const imageGroup = parts[2] === "vocabulary"
    ? lesson.id === "L01" ? vocabularyImageGroups.find((group) => group.route === path)
      : lesson.id === "L13" ? l13VocabularyImageGroups.find((group) => group.route === path)
        : vocabularyCourse ? lessonVocabularyImageGroups(releaseVocabularyItems(vocabularyCourse), lesson.id).find(group => group.route === path)
        : /^L(?:0[3-9]|1[0-2]|1[4-5])$/u.test(lesson.id) ? lessonVocabularyImageGroups(items, lesson.id).find((group) => group.route === path)
          : undefined
    : undefined;
  const crumbs = [
    { label: level, href: `/${practice ? "practice" : "learn"}?level=${level}` },
    { label: `Lektion ${String(lesson.number).padStart(2, "0")}`, href: practice ? `/practice/${lesson.id}` : `/lesson/${lesson.id}` },
  ];
  if (practice && parts[2]) {
    crumbs.push({ label: skills.find((skill) => skill.id === parts[2])?.de ?? parts[2], href: `/practice/${lesson.id}/${parts[2]}` });
    const topicLabel = ({
      rating: "แสดงความคิดเห็นต่อสถานที่",
      city: "สิ่งที่มีในเมือง",
      favorite: "สถานที่โปรด",
      opinions: "ถามและแลกเปลี่ยนความคิดเห็น",
      ask: "ถามทาง",
      describe: "บอกทาง",
      unknown: "บอกว่าไม่รู้ทาง",
      thanks: "ขอบคุณ",
      urban: "สถานที่ในเมือง",
      culture: "ร้านค้าและวัฒนธรรม",
      leisure: "สันทนาการและธรรมชาติ",
      extra: "คำศัพท์เพิ่มเติม",
      daily: "ฝึกต่อวันนี้",
      "dativ-pilot": "Personalpronomen im Dativ",
      "es-gibt": "Es gibt + Akkusativ",
      verbs: "Verben",
      "lokale-praepositionen": "Lokale Präpositionen",
      "wo-dativ": "Wo? + Dativ",
      possessivartikel: "Possessivartikel ihr/sein",
      "temporale-praepositionen": "in / vor / nach",
      werden: "werden",
      wollen: "wollen + Infinitiv",
      "mit-ohne": "mit / ohne",
      "imperativ-sie": "Imperativ Sie",
      sollen: "sollen + Infinitiv",
      basic: "รอบพื้นฐาน",
    } as Record<string, string>)[parts[3]];
    if (topicLabel) crumbs.push({ label: topicLabel, href: path });
  }
  if (parts[0] === "learn" && parts[2]) {
    crumbs.push({ label: skills.find((skill) => skill.id === parts[2])?.de ?? parts[2], href: `/learn/${lesson.id}/${parts[2]}` });
    if (parts[3]) {
      const l13Label = lesson.id === "L13" ? ({
        "phrases:rating": "แสดงความคิดเห็นต่อสถานที่",
        "phrases:city": "สิ่งที่มีในเมือง",
        "phrases:favorite": "สถานที่โปรด",
        "phrases:opinions": "ถามและแลกเปลี่ยนความคิดเห็น",
        "vocabulary:extra": "Zusatzwortschatz",
        "grammar:verben": "Verben",
        "grammar:adjektive": "Adjektive",
        "grammar:es-gibt": "Es gibt + Akkusativ",
        "grammar:dativ": "Personalpronomen im Dativ",
      } as Record<string, string>)[`${parts[2]}:${parts[3]}`] : undefined;
      const a13Label = ({
        "L13:vocabulary:challenge": "ฝึกคำศัพท์ขั้นสูง",
        "L13:vocabulary:picture-article": "ดูภาพเลือก Artikel",
        "L14:vocabulary:directions": "Wege und Richtungen",
        "L14:grammar:lokale-praepositionen": "Lokale Präpositionen",
        "L14:grammar:wo-dativ": "Wo? + Dativ",
        "L15:grammar:possessivartikel": "Possessivartikel: ihr / sein",
        "L15:grammar:preview-ownership": "Possessivartikel: ihr / sein",
        "L16:grammar:temporale-praepositionen": "in + ระยะเวลา",
        "L16:grammar:temporale-praepositionen-vor-dauer": "vor + ระยะเวลา",
        "L16:grammar:temporale-praepositionen-vor-ereignis": "vor + เหตุการณ์",
        "L16:grammar:temporale-praepositionen-nach": "nach + เหตุการณ์",
        "L16:grammar:temporale-praepositionen-zusammenfassung": "สรุปการบอกเวลา",
        "L15:phrases:show-rooms": "แนะนำห้อง",
        "L15:phrases:give-opinions": "แสดงความคิดเห็น",
        "L15:phrases:describe-ownership": "บอกเจ้าของ",
        "L15:phrases:find-a-room": "หาห้องพัก",
      } as Record<string, string>)[`${lesson.id}:${parts[2]}:${parts[3]}`];
      const familyLabel = lesson.id === "L03" && parts[2] === "vocabulary" && parts[3] === "familie-plural" ? "Familienplural" : undefined;
      const discoveryLabel = parts[2] === "grammar" ? grammarDiscoveryLesson(lesson.id)?.topics.find((topic) => topic.slug === parts[3])?.title : undefined;
      const l12ImageLabel = lesson.id === "L12" && parts[2] === "vocabulary" && parts[3] === "images" ? imageGroup?.germanTitle ?? "Bilder Wortschatz" : undefined;
      const previewLabel = lesson.id === "L01" && parts[2] === "phrases" && parts[3] === "discovery" ? "เรียนผ่านบทสนทนา" : undefined;
      const label = previewLabel ?? l13Label ?? a13Label ?? familyLabel ?? discoveryLabel ?? l12ImageLabel ?? (parts[3] === "alphabet" ? "Das Alphabet"
        : parts[3] === "numbers" ? "Die Zahlen"
        : imageGroup ? imageGroup.germanTitle
        : parts[2] === "vocabulary" && ["images", "core-images", "core"].includes(parts[3]) ? vocabularyImageActivity.germanTitle
        : parts[3] === "pronouns" ? "Personalpronomen"
        : parts[3] === "verbs" ? "Verben"
        : parts[3] === "sentences" ? "Fragen und Sätze"
        : parts[3].replaceAll("-", " ").replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase("de")));
      const href = imageGroup ? imageGroup.route
        : lesson.id === "L13" && parts[2] === "vocabulary" && parts[3] === "images" && !parts[4]
        ? "/learn/L13/vocabulary/images/urban"
        : lesson.id === "L13" && parts[2] === "vocabulary" && parts[3] === "images"
        ? "/learn/L13/vocabulary/images/urban"
        : `/learn/${lesson.id}/${parts[2]}/${parts[3]}`;
      crumbs.push({ label, href });
      if (lesson.id === "L03" && parts[2] === "grammar" && parts[3] === "mein-dein" && parts[4] === "summary")
        crumbs.push({ label: "สรุป", href: path });
      if (parts[2] === "grammar" && grammarConjugationTopic(lesson.id, parts[3])) {
        if (parts[4] === "summary") crumbs.push({ label: "ตารางสรุป", href: path });
        if (parts[4] === "conjugation" && parts[5]) crumbs.push({ label: "ฝึกผันกริยา", href: path });
      }
    }
  }
  return (
    <nav className="learning-breadcrumbs" aria-label={practice ? "เส้นทางแบบฝึกหัด" : "เส้นทางบทเรียน"}>
      <ol>{crumbs.map((crumb, index) => (
        <li key={crumb.href}>
          {index > 0 && <span className="breadcrumb-separator" aria-hidden="true">/</span>}
          {index === crumbs.length - 1
            ? <span aria-current="page">{crumb.label}</span>
            : <Link href={crumb.href}>{crumb.label}</Link>}
        </li>
      ))}</ol>
    </nav>
  );
}

// Keep the current category visible when a narrow screen needs horizontal scrolling.
export function LearningCategoryTabs({ currentKey, children, ariaLabel = "หมวดคำศัพท์" }: { currentKey: string | number; children: ReactNode; ariaLabel?: string }) {
  const navigation = useRef<HTMLElement>(null);
  function enabledTabs() {
    return [...(navigation.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)') ?? [])];
  }
  function moveCategory(direction: number, focused?: HTMLElement | null) {
    const tabs = enabledTabs();
    const focusedIndex = focused ? tabs.indexOf(focused) : -1;
    const current = focusedIndex >= 0 ? focusedIndex : tabs.findIndex((tab) => tab.getAttribute("aria-current") === "page");
    const next = current >= 0 ? tabs[current + direction] : undefined;
    if (!next) return false;
    next.focus({ preventScroll: true });
    next.click();
    return true;
  }
  useEffect(() => {
    const element = navigation.current;
    const current = element?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!element || !current) return;
    const offset = current.getBoundingClientRect().left - element.getBoundingClientRect().left;
    element.scrollTo({ left: element.scrollLeft + offset - (element.clientWidth - current.offsetWidth) / 2 });
  }, [currentKey]);
  useEffect(() => {
    function navigateWithArrow(event: KeyboardEvent) {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key) || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const element = navigation.current;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (!element || target?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="slider"]')) return;
      // Preserve native arrow behavior in controls outside the category strip.
      if (target?.closest('button, a, [role="tab"]') && !element.contains(target)) return;
      if (moveCategory(event.key === "ArrowRight" ? 1 : -1, target)) event.preventDefault();
    }
    document.addEventListener("keydown", navigateWithArrow);
    return () => document.removeEventListener("keydown", navigateWithArrow);
  }, []);
  return <nav ref={navigation} className="learning-category-tabs" aria-label={ariaLabel}>{children}</nav>;
}

export function CategoryTabLabel({ german, thai }: { german: string; thai: string }) {
  return <><span className="category-tab-german" lang="de">{german}</span><span className="category-tab-thai" lang="th">{thai}</span></>;
}
