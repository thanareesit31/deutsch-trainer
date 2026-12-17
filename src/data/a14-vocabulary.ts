import data from './a14.json';
import type { ReleaseCard, ReleaseCourse, ReleaseTask } from '../lib/a13-release';

export const a14Enabled = process.env.NEXT_PUBLIC_A14_VOCABULARY !== 'false' && process.env.NEXT_PUBLIC_A13_RELEASE_LESSONS !== 'false';
export const levels = ['A1.1','A1.2','A1.3', ...(a14Enabled ? ['A1.4'] : [])];
export const a14Lessons = a14Enabled ? data.lessons.map(({targets, ...lesson}) => lesson) : [];
export const a14Words = new Map(data.lessons.flatMap(l => l.targets.map(w => [w.id,w] as const)));

export function buildVocabularyCourse(lesson: typeof data.lessons[number]): ReleaseCourse {
  const cards = lesson.targets.map((w): ReleaseCard => ({
    id:w.id, title:w.title, purpose:w.meaning, targetIds:[w.id], wordAudio:w.audio,
    noun:w.kind==='noun' ? {article:w.title.split(' ')[0],word:w.title.slice(4),plural:false} : null,
    notes:[], context:[], models:[],
  }));
  const tasks: ReleaseTask[] = [];
  cards.forEach((card,index) => {
    const {id,noun,title,purpose} = card;
    const model = {text:title,meaning:purpose,audio:card.wordAudio!,sentences:[[{
      text:title,role:'other' as const,label:'คำศัพท์',
    }]]};
    function add(subskill:string, prompt:string, cue:string, answer:string, options:string[], rationale:string) {
      const spelling = subskill==='word_spelling';
      const articleTarget = subskill==='noun_article';
      tasks.push({
        id:id+'-'+subskill,version:1,targetId:id,requiredCardIds:[id],subskill,
        kind:spelling?'write':'choice',difficulty:spelling?3:articleTarget?2:1,difficultyRationale:rationale,
        prompt,cue,options,acceptedAnswers:[answer],noun,articleTarget,spelling,
        context:articleTarget?[['จำนวน','เอกพจน์']]:[],tokens:[],startWith:'',
        assistance:['optional-prior-model'],feedback:{reason:title+' หมายถึง '+purpose,models:[model]},
        practice:{stage:0,unlock:null,contextId:id+'-lexical',familyId:id+'-'+subskill},
      });
    }
    const alternatives = [5,11].map(offset=>cards[(index+offset)%cards.length].purpose);
    alternatives.splice((index*7+lesson.number)%3,0,purpose);
    add('word_meaning','เลือกความหมายของคำนี้',title,purpose,alternatives,'จำแนกความหมายจากตัวเลือกภาษาไทย');
    if(noun) add('noun_article','เลือก Artikel ของคำนามนี้',noun.word,noun.article,['der','die','das'],'จำเพศจากคำนามโดยไม่มีจุดสี');
    add('word_spelling','พิมพ์คำภาษาเยอรมันให้ตรงกับความหมาย',purpose,noun?.word??title,[],'เขียนจากความหมายโดยให้ Artikel สำหรับคำนาม');
  });
  return {lessonId:lesson.id,skill:'vocabulary',title:'คำศัพท์',purpose:lesson.thai,cards,tasks,glossary:[]};
}
export const a14Courses = a14Enabled ? data.lessons.map(buildVocabularyCourse) : [];
