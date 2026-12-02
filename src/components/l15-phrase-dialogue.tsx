"use client";

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Volume2 } from 'lucide-react';
import type { ReleaseCourse, ReleaseModel } from '@/lib/a13-release';
import { NounText } from './noun-text';
import { AnnotatedReply } from './phrase-sentence';
import { PracticeGermanText } from './practice-german-text';
import { DialogueAudio } from './phrase-dialogue-media';
import { useVocabularyAudio } from './vocabulary-audio';

const dialogueMeanings: Readonly<Record<string, string>> = {
  was: 'อะไร', ja: 'ใช่', wie: 'อย่างไร', magst: 'ชอบ', mag: 'ชอบ',
  besonders: 'เป็นพิเศษ', toms: 'ของทอม', sein: 'ของเขา', klaras: 'ของคลารา',
  noch: 'ยัง', frei: 'ว่าง', kostet: 'ราคา', monat: 'เดือน', euro: 'ยูโร',
};
const nounLabels: Readonly<Record<string, string>> = {
  arbeitszimmer: 'das Arbeitszimmer', wohnung: 'die Wohnung', balkon: 'der Balkon',
  zimmer: 'das Zimmer', garten: 'der Garten', sessel: 'der Sessel', lampe: 'die Lampe',
  monat: 'der Monat', euro: 'der Euro',
};

export function L15DialogueAudio({models}: {models: ReleaseModel[]}) {
  const [first, ...following] = models.map(model => model.audio).filter(Boolean);
  return first ? <DialogueAudio key={first} source={first} following={following} label="ฟังตัวอย่างนี้"/> : null;
}

export function L15PhraseDialogue({models, glossary, audioInContext = false}: {
  models: ReleaseModel[];
  glossary: ReleaseCourse['glossary'];
  audioInContext?: boolean;
}) {
  const { play, error } = useVocabularyAudio();
  const [selected, setSelected] = useState<{word: string; meaning: string; x: number; y: number; below: boolean; keyboard: boolean}>();
  const trigger = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const glossaryByWord = new Map(glossary.map(entry => [(entry.noun?.word ?? entry.text).toLocaleLowerCase('de'), entry]));
  const meanings = {...dialogueMeanings, ...Object.fromEntries([...glossaryByWord].map(([word, entry]) => [word, entry.meaning]))};

  function closeWord() {
    setSelected(undefined);
    trigger.current?.focus();
  }

  useEffect(() => {
    if (!selected) return;
    if (selected.keyboard) popup.current?.querySelector('button')?.focus({preventScroll: true});
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !popup.current?.contains(event.target) && !trigger.current?.contains(event.target)) setSelected(undefined);
    };
    const dismiss = () => setSelected(undefined);
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', dismiss);
    window.addEventListener('scroll', dismiss, true);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('scroll', dismiss, true);
    };
  }, [selected]);

  const wordKey = selected?.word.toLocaleLowerCase('de') ?? '';
  const glossaryEntry = glossaryByWord.get(wordKey);
  const nounLabel = nounLabels[wordKey] ?? (glossaryEntry?.noun ? glossaryEntry.text : undefined);

  return <div className="release-models" onKeyDown={event => {
    if (event.key === 'Escape' && selected) closeWord();
  }}>
    {!audioInContext && <L15DialogueAudio models={models}/>}
    {models.map((model, index) => {
      return <div className="release-model l15-phrase-turn" key={model.text + index}>
        {model.speaker && <span className="release-speaker">{model.speaker}</span>}
        <div>
          <AnnotatedReply sentences={model.sentences} renderText={text =>
            <PracticeGermanText text={text} meanings={meanings} renderWord={(word, meaning, part) =>
              <button type="button" className="l15-phrase-word" key={part}
               onClick={event => {
                if (selected && trigger.current === event.currentTarget) {
                  closeWord();
                  return;
                }
                trigger.current = event.currentTarget;
                const bounds = event.currentTarget.getBoundingClientRect();
                const halfWidth = Math.min(118, window.innerWidth / 2);
                const below = bounds.top < 100;
                setSelected({
                  word, meaning, below, keyboard: event.detail === 0,
                  x: Math.max(halfWidth, Math.min(window.innerWidth - halfWidth, bounds.left + bounds.width / 2)),
                  y: below ? bounds.bottom + 6 : bounds.top - 6,
                });
              }}>{word}</button>
            }/>
          }/>
          <p lang="th">{model.meaning}</p>
        </div>
      </div>;
    })}
    {selected && createPortal(
      <div ref={popup} className="l15-phrase-word-note" data-below={selected.below || undefined}
        role="group" aria-label={`คำศัพท์ ${selected.word}`} style={{left: selected.x, top: selected.y}}>
        <span>{nounLabel && <strong lang="de"><NounText text={nounLabel}/> · </strong>}{selected.meaning}</span>
        <button type="button" className="german-listen-text"
          aria-label={`ฟังคำศัพท์ ${nounLabel ?? selected.word}`}
          onClick={() => play(nounLabel ?? selected.word, glossaryEntry?.audio)}><Volume2 size={16}/></button>
      </div>,
      document.body,
    )}
    {error && <p role="alert">{error}</p>}
  </div>;
}
