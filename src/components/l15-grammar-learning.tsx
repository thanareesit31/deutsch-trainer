"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useLessonState} from './lesson-state-provider';
import {gradeReleaseTask,parseReleaseState,mergeReleaseStates,releaseStateKey,type ReleaseCourse} from '@/lib/a13-release';
import {emptyL15GuidedState,commitL15GuidedState,type GrammarProgress,type GuidedResponse as Response,type L15GuidedState} from '@/lib/l15-grammar-state';
import {l15GuidedTasks} from '@/lib/l15-grammar-catalog';
import { ArrowRight, ChevronLeft, Volume2 } from 'lucide-react';
import { l15GrammarLearningCards, type L15LearningCard, type L15LearningTask, type OwnerReference } from '@/data/l15-grammar-learning';
import { L15OwnershipLearning } from './l15-ownership-learning';
import { AnnotatedReply } from './phrase-sentence';
import { useVocabularyAudio } from './vocabulary-audio';
import { NounText } from './noun-text';
import { ArticleLegend } from './profession-matching';
import type { Item } from '@/lib/content';

const emptyDraft = ():Response => ({kind:'draft',text:'',selection:[],reviewed:false});
type EndingColors = 'nominativ' | 'akkusativ';

function highlightGrammarEndings(text: string, endingColors: EndingColors) {
  const possessiveEnding = endingColors === 'akkusativ' ? /^(sein|ihr)(en)$/iu : /^(sein|ihr)(e)$/iu;
  return text.split(/\b(Lampen|seinen?|ihren?)\b/iu).map((part, index) => {
    if (part.toLowerCase() === 'lampen') {
      return <span key={index}>{part.slice(0, -2)}<strong className="l15-plural-ending">{part.slice(-2)}</strong></span>;
    }
    const match = possessiveEnding.exec(part);
    if (match) {
      return <span key={index}>{match[1]}<strong className="l15-possessive-ending">{match[2]}</strong></span>;
    }
    return part;
  });
}
function renderPossessiveExample(text: string, endingColors?: EndingColors) {
  return text.split(/\b((?:sein|ihr)(?:e|en)?)\b/iu).map((part, index) => {
    const content = endingColors ? highlightGrammarEndings(part, endingColors) : part;
    return index % 2 === 1
      ? <span key={index} className="l15-example-possessive">{content}</span>
      : content;
  });
}
function ContextText({text, endingColors}: {text:string; endingColors?:EndingColors}) {
  return <>{text.split(/(der Sessel|der Balkon|das Zimmer|die Lampe[n]?)/u).map((part,index) => {
    const plural = part === 'die Lampen';
    const item: Item | undefined = plural ? {id:'',lessonId:'L15',skill:'vocabulary',group:'',title:part,answer:part,meaning:'',article:'die',word:'Lampen',pluralOnly:true} : undefined;
    return /^(der|die|das) /u.test(part) ? <NounText key={index} text={part} item={item} renderLabel={endingColors ? label => highlightGrammarEndings(label, endingColors) : undefined} /> : <span key={index}>{endingColors ? highlightGrammarEndings(part, endingColors) : part}</span>;
  })}</>;
}
function OwnerReferenceExample({reference, example, meaning, audio, explanation}: {
  reference: OwnerReference;
  example: ReactNode;
  meaning: string;
  audio: ReactNode;
  explanation: string;
}) {
  const pair = useRef<HTMLDivElement>(null);
  const [path, setPath] = useState('');
  const [nameNoteOpen, setNameNoteOpen] = useState(false);
  const arrowId = useId();
  const nameNoteId = useId();
  const possessiveName = reference.owner + reference.ending;

  useEffect(() => {
    const row = pair.current;
    const owner = row?.querySelector('.l15-reference-owner');
    const possessive = row?.querySelector('.l15-example-possessive');
    if (!row || !owner || !possessive) return;

    const draw = () => {
      const bounds = row.getBoundingClientRect();
      if (!bounds.width) return;
      const from = possessive.getBoundingClientRect();
      const to = owner.getBoundingClientRect();
      const x = from.left + from.width / 2 - bounds.left;
      const y = from.top - bounds.top - 2;
      const targetX = to.left + to.width / 2 - bounds.left;
      const targetY = to.top - bounds.top - 3;
      setPath(`M ${x} ${y} C ${x} 0 ${targetX} 0 ${targetX} ${targetY}`);
    };

    const observer = new ResizeObserver(draw);
    observer.observe(row);
    observer.observe(owner);
    observer.observe(possessive);
    draw();
    return () => observer.disconnect();
  }, []);

  return <>
    <div className="l15-reference-pair" ref={pair}>
      <div className="l15-reference-source" onPointerLeave={event => {
        if (event.pointerType === 'mouse' && !event.currentTarget.querySelector(':focus-visible')) setNameNoteOpen(false);
      }}>
        <p lang="de">{reference.beforeName}<button
          type="button"
          className="l15-reference-owner"
          aria-describedby={nameNoteId}
          onPointerEnter={event => { if (event.pointerType === 'mouse') setNameNoteOpen(true); }}
          onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setNameNoteOpen(true); }}
          onBlur={() => setNameNoteOpen(false)}
          onClick={() => setNameNoteOpen(true)}
          onKeyDown={event => { if (event.key === 'Escape') setNameNoteOpen(false); }}
        >{reference.owner}<span className="l15-reference-name-ending">{reference.ending}</span></button>{reference.afterName}</p>
        <span className="l15-reference-name-note" id={nameNoteId} role="tooltip" lang="th" hidden={!nameNoteOpen}>
          <strong lang="de">{reference.owner} + {reference.ending} = {possessiveName}</strong>
          <span>เติม {reference.ending} ท้ายชื่อเพื่อบอกว่าเป็นของ {reference.owner} ดังนั้น <span lang="de">{possessiveName} Wohnung</span> จึงแปลว่า “ห้องชุดของอันนา”</span>
        </span>
      </div>
      {example}
      <div className="l15-reference-translation">{reference.meaning}</div>
      <div className="l15-reference-translation"><span>{meaning}</span>{audio}</div>
      <svg className="l15-reference-arrow" aria-hidden="true">
        <defs>
          <marker id={arrowId} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto" viewBox="0 0 6 6">
            <path d="M 0 0 L 6 3 L 0 6 Z" fill="currentColor"/>
          </marker>
        </defs>
        <path d={path} fill="none" stroke="currentColor" strokeWidth="1.5" markerEnd={`url(#${arrowId})`}/>
      </svg>
    </div>
    <p className="l15-reference-note"><ContextText text={explanation}/></p>
  </>;
}

function GrammarCard({card, progress, onChange, onPrevious, onNext}: {card:L15LearningCard; progress:GrammarProgress; onChange:(patch:Partial<GrammarProgress>)=>void; onPrevious:()=>void; onNext:()=>void}) {
  const {page,testPage,responses}=progress;
  const ready=Array.from({length:card.pages.length+1},(_,index)=>index).every(index=>progress.seen.includes(index));
  const setResponses=(responses:GrammarProgress['responses'])=>onChange({responses});
  const {play,error} = useVocabularyAudio();
  const summaryAt = card.pages.length;
  const task = card.tasks[page-summaryAt-1];
  const response = task ? responses[task.id] ?? emptyDraft() : null;
  const lessonPage = card.pages[page];
  const total = card.pages.length+1+card.tasks.length;
  function go(next:number) {
    if (next <= summaryAt && task && response?.kind === 'draft') setResponses({...responses,[task.id]:{...response,reviewed:true}});
    if(next>summaryAt&&!ready){next=Array.from({length:summaryAt+1},(_,index)=>index).find(index=>!progress.seen.includes(index))??0;}
    onChange({page:next,...(next>summaryAt?{testPage:next}:{seen:[...new Set([...progress.seen,next])]})});
  }
  function update(draft:Response) { if (task) setResponses({...responses,[task.id]:draft}); }
  function check() {
    if (!task || !response || response.kind === 'checked' || !response.text.trim()) return;
    update({...response,kind:'checked',correct:gradeReleaseTask(l15GuidedTasks.find(entry=>entry.id===task.id)??missingTask(),response.text),taskId:task.id,version:task.version,targetId:task.targetId,subskill:task.subskill});
  }
  const examples = lessonPage?.examples ?? (task && response?.kind === 'checked' ? [task.model] : []);
  const isTip = card.id === 'connected';
  const endingColors = card.id === 'akkusativ' || lessonPage?.comparison || (task?.kind === 'order' && response?.kind === 'checked')
    ? 'akkusativ'
    : card.id === 'nominativ' || isTip ? 'nominativ' : undefined;
  const renderExampleSentence = (model: (typeof examples)[number]) => (
    <AnnotatedReply sentences={[model.parts]} renderText={text => renderPossessiveExample(text, endingColors)}/>
  );
  const renderExampleAudio = (sentence: string) => (
    <button className="ownership-sentence-audio" onClick={()=>play(sentence)} aria-label={`ฟัง ${sentence}`}><Volume2 size={18}/></button>
  );
  const referenceModel = lessonPage?.ownerReference ? examples[0] : undefined;
  const renderExample = (model: (typeof examples)[number]) => (
    <div className="ownership-example l15-annotated-model" key={model.sentence}>
      {renderExampleSentence(model)}
      <div className="l15-model-meaning">
        <span>{model.meaning}</span>
        {renderExampleAudio(model.sentence)}
      </div>
    </div>
  );
  return <main className="guided-learning ownership-preview l15-continuation" data-card={card.id}>
    <nav className="learning-category-tabs" aria-label="หัวข้อที่กำลังเรียน">
      <button aria-current={page===0?'page':undefined} onClick={()=>go(0)}>{isTip ? 'หาเจ้าของ' : 'หลักการ'}</button>
      <button aria-current={page>0&&page<summaryAt?'page':undefined} onClick={()=>go(1)}>{isTip ? 'ย้ายกรรม' : 'ตัวอย่าง'}</button>
      <button aria-current={page===summaryAt?'page':undefined} onClick={()=>go(summaryAt)}>สรุป</button>
      <button disabled={!ready} aria-current={page>summaryAt?'page':undefined} onClick={()=>go(testPage)}>ทดสอบ</button>
    </nav>
    <div className="vocabulary-image-progress"><span>{page+1} / {total}</span><div className="vocabulary-image-progress-track" aria-hidden="true"><span style={{width:`${(page+1)/total*100}%`}} /></div></div>
    <ArticleLegend />
    <section className="guided-card ownership-teaching-card">
      <header className={lessonPage?.ownerReference ? 'sr-only' : `ownership-heading${response?.kind==='checked' ? ' l15-checked-heading' : ''}`}><h1>{lessonPage && endingColors ? highlightGrammarEndings(lessonPage.title, endingColors) : lessonPage?.title ?? (page===summaryAt?card.title:task?.prompt)}</h1></header>
      {lessonPage?.ownerReference && referenceModel ? <OwnerReferenceExample reference={lessonPage.ownerReference} example={renderExampleSentence(referenceModel)} meaning={referenceModel.meaning} audio={renderExampleAudio(referenceModel.sentence)} explanation={lessonPage.explanation}/> : lessonPage?.comparison ? <div className="l15-order-comparison">
        <p className="l15-comparison-context"><ContextText text={lessonPage.context}/></p>
        <div className="l15-comparison-first">
          <div className="l15-comparison-heading">
            <h2>เล่าทั่วไป · ขึ้นต้นด้วยประธาน</h2>
            {renderExampleAudio(lessonPage.comparison.sentence)}
          </div>
          {renderExampleSentence(lessonPage.comparison)}
        </div>
        {examples.map(model => (
          <div className="l15-comparison-first l15-annotated-model" key={model.sentence}>
            <div className="l15-comparison-heading">
              <h2>พูดถึงเก้าอี้ก่อน · ขึ้นต้นด้วยกรรมตรง</h2>
              {renderExampleAudio(model.sentence)}
            </div>
            {renderExampleSentence(model)}
          </div>
        ))}
        <div className="l15-reference-note l15-comparison-note">
          <h2>คำอธิบาย</h2>
          <ul>
            <li>ทั้งสองแบบแปลว่า {lessonPage.comparison.meaning}</li>
            {lessonPage.explanation.split('\n').map(line => <li key={line}><ContextText text={line} endingColors={endingColors}/></li>)}
          </ul>
        </div>
      </div> : page===summaryAt ? <><table className="ownership-summary-table"><thead><tr>{card.summary.headers.map(header=><th scope="col" key={header}>{header}</th>)}</tr></thead><tbody>{card.summary.rows.map(row=><tr key={row[0]}>{row.map((cell,index)=>index===0?<th scope="row" key={index}><ContextText text={cell} endingColors={endingColors}/></th>:<td key={index}><ContextText text={cell} endingColors={endingColors}/></td>)}</tr>)}</tbody></table><p className="l15-summary-note"><ContextText text={card.summary.rule} endingColors={endingColors}/></p></> : <>
        <div className="ownership-detail-layout l15-explanation-layout">
          <aside className="l15-context"><ContextText text={lessonPage?.context ?? (response?.kind==='checked' ? task?.context.split('\n').filter(line=>!line.includes('_____')).join('\n') : task?.context) ?? ''} endingColors={endingColors}/>{lessonPage && <p className="l15-explanation"><ContextText text={lessonPage.explanation} endingColors={endingColors}/></p>}{task && response?.kind==='checked' && <div className="ownership-feedback" role="status"><h2>{response.correct?'ถูกต้อง':'ลองเทียบกับตัวอย่าง'}</h2><p>คุณตอบ <span lang="de">{response.text}</span></p><p>{task.reason}</p></div>}</aside>
          <div className="ownership-detail-copy">
            {task && response && response.kind==='draft' && <div className="l15-response">
              {task.kind==='choice' && <div className="ownership-options">{task.options.map(option=><button className={`button secondary${response.text===option?' selected':''}`} key={option} aria-pressed={response.text===option} onClick={()=>update({...response,text:option})}>{option}</button>)}</div>}
              {task.kind==='write' && <label>คำตอบ<input autoComplete="off" spellCheck={false} value={response.text} onChange={event=>update({...response,text:event.target.value})} /></label>}
              {task.kind==='order' && <>
                <div className="l15-order-answer" aria-label="ประโยคที่เรียง">{response.selection.map((index,at)=><button key={index} onClick={()=>{const selection=response.selection.filter((_,position)=>position!==at);update({...response,selection,text:selection.map(index=>task.tokens[index]).join(' ')});}}>{task.tokens[index]}</button>)}</div>
                <div className="l15-order-tokens" aria-label="คำที่ให้">{task.tokens.map((token,index)=><button key={index} disabled={response.selection.includes(index)} onClick={()=>{const selection=[...response.selection,index];update({...response,selection,text:selection.map(index=>task.tokens[index]).join(' ')});}}>{token}</button>)}</div>
              </>}
            </div>}

            {examples.map(renderExample)}
          </div>
        </div>
      </>}
      {error && <p role="alert">{error}</p>}
    </section>
    <footer className="ownership-footer" aria-label="ควบคุมบทเรียน"><button className="button secondary" onClick={()=>page===0?onPrevious():go(page-1)}><ChevronLeft size={18}/>ย้อนกลับ</button>
      {response?.kind==='draft'?<button className="button primary" disabled={!response.text.trim()} onClick={check}>ตรวจคำตอบ</button>:<button className="button primary" onClick={()=>page+1===total?onNext():go(page+1)}>หน้าถัดไป<ArrowRight size={18}/></button>}
    </footer>
  </main>;
}

export function L15GrammarLearning({course,initialCard}:{course:ReleaseCourse;initialCard?:number}) {
  const storage=useLessonState();
  const router=useRouter();
  const key=releaseStateKey(course);
  const [state,setState]=useState(()=>{
    const saved=parseReleaseState(storage.read(key),course);
    if(initialCard===undefined)return saved;
    const guided=saved.guidedL15??emptyL15GuidedState();
    if(guided.active===initialCard)return saved;
    const card=l15GrammarLearningCards[initialCard-1];
    return commitL15GuidedState(saved,{...guided,active:initialCard,complete:false,updatedAt:new Date().toISOString(),...(card?{cards:{...guided.cards,[card.id]:{...guided.cards[card.id],seen:[...new Set([...guided.cards[card.id].seen,0])]}}}:{})});
  });
  const current=useRef(state);
  const guided=state.guidedL15??emptyL15GuidedState();
  function update(change:(value:L15GuidedState)=>L15GuidedState) {
    const remote=parseReleaseState(storage.read(key),course);
    const base=mergeReleaseStates(remote,current.current);
    const next=commitL15GuidedState(base,{...change(base.guidedL15??emptyL15GuidedState()),updatedAt:new Date().toISOString()});
    current.current=next;setState(next);storage.write(key,JSON.stringify(next));
  }
  function enter(active:number) {
    update(value=>{const card=l15GrammarLearningCards[active-1];return {...value,active,complete:false,...(card?{cards:{...value.cards,[card.id]:{...value.cards[card.id],seen:[...new Set([...value.cards[card.id].seen,0])]}}}:{})};});
    const card=l15GrammarLearningCards[active-1];
    router.replace(`/learn/L15/grammar/${card?`possessivartikel-${card.id}`:'possessivartikel'}`);
  }
  return <div className="l15-grammar-preview-course">
    <div hidden={guided.active!==0||guided.complete}><L15OwnershipLearning progress={guided.owner} onChange={patch=>update(value=>({...value,owner:{...value.owner,...patch}}))} onNextCard={()=>enter(1)}/></div>
    {l15GrammarLearningCards.map((card,index)=><div key={card.id} hidden={guided.active!==index+1||guided.complete}><GrammarCard card={card} progress={guided.cards[card.id]} onChange={patch=>update(value=>({...value,cards:{...value.cards,[card.id]:{...value.cards[card.id],...patch}}}))} onPrevious={()=>enter(index)} onNext={()=>index+1===l15GrammarLearningCards.length?update(value=>({...value,complete:true})):enter(index+2)}/></div>)}
    {guided.complete && <main className="guided-learning ownership-preview"><section className="guided-card ownership-teaching-card"><h1>เรียนครบเรื่อง sein / ihr แล้ว</h1><p>เลือกคำตามเจ้าของ แล้วดูเพศ จำนวน และหน้าที่ของคำนามในประโยค</p></section><footer className="ownership-footer"><button className="button secondary" onClick={()=>update(value=>({...value,complete:false}))}>ย้อนกลับ</button><Link className="button primary" href="/practice/L15/grammar">ฝึกสิ่งที่เรียนแล้ว<ArrowRight size={18}/></Link><button className="button secondary" onClick={()=>enter(0)}>กลับไปดูการ์ดแรก</button></footer></main>}
  </div>;
}
function missingTask():never {throw Error('ไม่พบโจทย์บทเรียน');}
