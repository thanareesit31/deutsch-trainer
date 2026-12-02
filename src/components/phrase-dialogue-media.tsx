"use client";
import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import { useVocabularyAudio } from "./vocabulary-audio";

export function DialogueAudio({ source, following, onComplete, label = 'ฟังบทสนทนา' }: { source: string; following?: readonly string[]; onComplete?: () => void; label?: string }) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const pauseBetween = useRef<number | undefined>(undefined);
  const [playing, setPlaying] = useState(false), [error, setError] = useState('');
  useEffect(() => () => {
    window.clearTimeout(pauseBetween.current);
    if (ref.current) { ref.current.onended = null; ref.current.onerror = null; ref.current.pause(); ref.current = null; }
  }, []);
  function play() {
    setError(''); setPlaying(true);
    const audio = new Audio(source); ref.current = audio;
    const remaining = [...(following ?? [])];
    const failed = () => {
      if (ref.current !== audio) return;
      window.clearTimeout(pauseBetween.current);
      setPlaying(false); setError('เล่นเสียงไม่สำเร็จ กดฟังอีกครั้ง');
    };
    audio.onended = () => {
      const next = remaining.shift();
      if (!next) { setPlaying(false); onComplete?.(); return; }
      pauseBetween.current = window.setTimeout(() => {
        if (ref.current !== audio) return;
        audio.src = next;
        void audio.play().catch(failed);
      }, 300);
    };
    audio.onerror = failed;
    void audio.play().catch(failed);
  }
  return <div className="l02-dialogue-audio"><button type="button" className="button secondary" disabled={playing} onClick={play}><Volume2 size={20} aria-hidden="true" />{playing ? 'กำลังเล่นเสียง' : label}</button>{error && <p role="alert">{error}</p>}</div>;
}
export function FeedbackDialogueAudio({ source, text }: { source?: string; text: string }) {
  const { play, error } = useVocabularyAudio();
  return <><button type="button" className="german-listen-text" aria-label="ฟังบทสนทนา A และ B" onClick={() => play(text, source)}><Volume2 size={16} aria-hidden="true" /></button>{error && <span role="status" className="audio-listen-error">{error}</span>}</>;
}
