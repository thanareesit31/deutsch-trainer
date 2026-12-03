import type { DialogueAnnotatedPart } from '@/lib/phrase-dialogue-learning';

type Example = { sentence: string; meaning: string; parts: DialogueAnnotatedPart[] };
type Assessment = { id: string; version: 1; targetId: string; subskill: string; difficulty: 1 | 2; difficultyRationale: string; assistance: string[]; prompt: string; context: string; answer: string; reason: string; model: Example };
export type L15LearningTask = Assessment & ({ kind: 'choice'; options: string[] } | { kind: 'write' } | { kind: 'order'; tokens: string[] });
export type OwnerReference = { beforeName: string; owner: string; ending: string; afterName: string; meaning: string };
type TeachingPage = { title: string; explanation: string; context: string; examples: Example[]; ownerReference?: OwnerReference; comparison?: Example };
export type L15LearningCard = { id: string; title: string; pages: TeachingPage[]; summary: { headers: string[]; rows: string[][]; rule: string }; tasks: [L15LearningTask, L15LearningTask] };
const subject = (text: string, label = 'ประธาน'): DialogueAnnotatedPart => ({text,role:'subject',label,position:'ตำแหน่ง 1'});
const verb = (text: string): DialogueAnnotatedPart => ({text,role:'verb',label:'กริยาหลัก (ผันแล้ว)',position:'ตำแหน่ง 2'});
const rest = (text: string, label: string): DialogueAnnotatedPart => ({text,role:'other',label});
const example = (sentence: string, meaning: string, parts: DialogueAnnotatedPart[]): Example => ({sentence,meaning,parts});
const hisChair = example('Sein Sessel ist neu.','เก้าอี้นวมของเขาใหม่',[subject('Sein Sessel', 'ประธาน (Nominativ)'),verb('ist'),rest('neu.','ข้อมูลเกี่ยวกับประธาน')]);
const herLamp = example('Ihre Lampe ist neu.','โคมไฟของเธอใหม่',[subject('Ihre Lampe', 'ประธาน (Nominativ)'),verb('ist'),rest('neu.','ข้อมูลเกี่ยวกับประธาน')]);
const hisBalcony = example('Sein Balkon ist schön.','ระเบียงของเขาสวย',[subject('Sein Balkon', 'ประธาน (Nominativ)'),verb('ist'),rest('schön.','ข้อมูลเกี่ยวกับประธาน')]);
const opinion = example('Ich finde seinen Balkon schön.','ฉันคิดว่าระเบียงของเขาสวย',[subject('Ich', 'ประธาน (Nominativ)'),verb('finde'),rest('seinen Balkon','กรรมตรง (Akkusativ)'),rest('schön.','ความเห็น')]);
const herChair = example('Ich suche ihren Sessel.','ฉันกำลังหาเก้าอี้นวมของเธอ',[subject('Ich'),verb('suche'),rest('ihren Sessel.','กรรม (Akkusativ)')]);
const fronted = example('Ihren Sessel finde ich schön.','ฉันคิดว่าเก้าอี้นวมของเธอสวย',[{text:'Ihren Sessel',role:'other',label:'กรรมตรง (Akkusativ)',position:'ตำแหน่ง 1'},verb('finde'),{text:'ich',role:'subject',label:'ประธาน (Nominativ)',position:'ตำแหน่ง 3'},rest('schön.','ความเห็น')]);
const theirRoom = example('Ihr Zimmer ist groß.','ห้องของพวกเขาใหญ่',[subject('Ihr Zimmer'),verb('ist'),rest('groß.','ข้อมูลเกี่ยวกับประธาน')]);
const theirLamps = example('Ihre Lampen sind neu.','โคมไฟของพวกเขาใหม่',[subject('Ihre Lampen'),verb('sind'),rest('neu.','ข้อมูลเกี่ยวกับประธาน')]);
const basic = {version:1, difficulty:1, difficultyRationale:'มีเจ้าของ รากคำ Artikel และบริบทให้ เลือกรูปคำจากตัวเลือก', assistance:['ข้อมูลเจ้าของ','คำนามพร้อม Artikel','ตัวเลือก','กลับดูหน้าสอนได้']} satisfies Pick<Assessment,'version'|'difficulty'|'difficultyRationale'|'assistance'>;
const cardContent: L15LearningCard[] = [
 {id:'nominativ',title:'รูปคำใน Nominativ',pages:[
  {
   title:'Nominativ คืออะไร?',
   context:'ประธานคือคนหรือสิ่งที่ประโยคบอกว่าทำอะไรหรือเป็นอย่างไร ในภาษาเยอรมัน ประธานใช้รูป Nominativ\n\nประโยคนี้บอกว่าเก้าอี้นวมของเขาใหม่ ทั้งกลุ่มคำ sein Sessel คือประธาน',
   explanation:'Tom เป็นเจ้าของ และ der Sessel เป็นคำนามเพศชาย จึงใช้ sein Sessel ใน Nominativ',
   examples:[hisChair],
  },
  {
    title:'คำนามเพศกลาง (das)', context:'Tom เป็นเจ้าของ · das Zimmer',
    explanation:'ใช้ sein กับคำนามเพศกลาง → sein Zimmer',
    examples:[example('Sein Zimmer ist groß.','ห้องของเขาใหญ่',[subject('Sein Zimmer', 'ประธาน (Nominativ)'),verb('ist'),rest('groß.','ข้อมูลเกี่ยวกับประธาน')])],
  },
  {
   title:'คำนามเพศหญิง (die)', context:'Anna เป็นเจ้าของ · die Lampe',
   explanation:'ใช้ ihre กับคำนามเพศหญิง → ihre Lampe',
   examples:[herLamp],
  },
  {
    title:'คำนามพหูพจน์ (die)', context:'Anna เป็นเจ้าของ · die Lampen',
    explanation:'Lampe คือโคมไฟหนึ่งดวง ส่วน Lampen คือหลายดวง ทั้งสองใช้ ihre เมื่อเป็นของ Anna ตัว e สีแดงอยู่ท้าย ihre ส่วน en สีเหลืองอยู่ท้าย Lampen',
    examples:[example('Ihre Lampen sind neu.','โคมไฟของเธอใหม่',[subject('Ihre Lampen', 'ประธาน (Nominativ)'),verb('sind'),rest('neu.','ข้อมูลเกี่ยวกับประธาน')])],
  },
 ],summary:{headers:['คำนามใน Nominativ','ของเขา','ของเธอ'],rows:[['der Sessel','sein Sessel','ihr Sessel'],['das Zimmer','sein Zimmer','ihr Zimmer'],['die Lampe','seine Lampe','ihre Lampe'],['die Lampen (พหูพจน์)','seine Lampen','ihre Lampen']],rule:'ห้องกับโคมไฟเป็นของ Anna เหมือนกัน ห้องของเธอใช้ ihr Zimmer ส่วนโคมไฟของเธอใช้ ihre Lampe พอพูดถึงโคมไฟหลายดวง ก็ยังใช้ ihre เหมือนเดิม → ihre Lampen'},tasks:[
  {...basic,id:'A13-L15-GUIDED-NOM-01',targetId:'L15-possessivartikel-ending',subskill:'possessive_case_ending',kind:'choice',prompt:'เติมรูปของ sein- ให้ตรงกับคำนาม',context:'Tom เป็นเจ้าของ · die Lampe\n_____ Lampe ist neu.',options:['sein','seine','seinen'],answer:'seine',reason:'Lampe เป็นคำนามหญิงใน Nominativ จึงใช้ seine',model:example('Seine Lampe ist neu.','โคมไฟของเขาใหม่',[subject('Seine Lampe', 'ประธาน (Nominativ)'),verb('ist'),rest('neu.','ข้อมูลเกี่ยวกับประธาน')])},
  {...basic,id:'A13-L15-GUIDED-NOM-02',targetId:'L15-possessivartikel-ending',subskill:'possessive_case_ending',kind:'choice',prompt:'เติมรูปของ ihr- ให้ตรงกับคำนาม',context:'Anna เป็นเจ้าของ · das Zimmer\n_____ Zimmer ist groß.',options:['ihr','ihre','ihren'],answer:'ihr',reason:'Zimmer เป็นคำนามกลางใน Nominativ จึงใช้ ihr ไม่เติม -e',model:example('Ihr Zimmer ist groß.','ห้องของเธอใหญ่',[subject('Ihr Zimmer', 'ประธาน (Nominativ)'),verb('ist'),rest('groß.','ข้อมูลเกี่ยวกับประธาน')])}
 ]},
 {id:'akkusativ',title:'รูปคำใน Akkusativ',pages:[
  {title:'ระเบียงของเขาเป็นประธาน',explanation:'ประโยคนี้บอกว่าระเบียงของทอมสวย ทั้งกลุ่ม sein Balkon เป็นประธาน จึงใช้รูป Nominativ',context:'Tom เป็นเจ้าของ · der Balkon',examples:[hisBalcony]},
  {title:'ระเบียงของเขาเป็นกรรมตรง',explanation:'Ich (ฉัน) เป็นคนที่คิด จึงเป็นประธาน ส่วนระเบียงของทอมคือสิ่งที่ฉันคิดว่าสวย จึงเป็นกรรมตรงของ finde (Akkusativ)\n\nBalkon เป็นคำนามเพศชาย ในประโยคนี้ sein จึงเติม en เป็น seinen Balkon',context:'Tom เป็นเจ้าของ · der Balkon',examples:[opinion]},
  {title:'ฉันกำลังหาเก้าอี้นวมของเธอ',explanation:'ฉันกำลังหาอะไร? เก้าอี้นวมของอันนาเป็นสิ่งที่ฉันหา จึงเป็นกรรมของ suche (Akkusativ) และเป็นคำนามเพศชาย เลยเติม en ที่ ihr → ihren Sessel',context:'Anna เป็นเจ้าของ · der Sessel',examples:[herChair]}
 ],summary:{headers:['คำนาม','Nominativ','Akkusativ'],rows:[['der Sessel','sein / ihr','seinen / ihren'],['das Zimmer','sein / ihr','sein / ihr'],['die Lampe','seine / ihre','seine / ihre'],['die Lampen (พหูพจน์)','seine / ihre','seine / ihre']],rule:'ดูแถว der Sessel เมื่อเป็นกรรม Akkusativ คำแสดงความเป็นเจ้าของเปลี่ยนจาก sein เป็น seinen หรือจาก ihr เป็น ihren ส่วนสามแถวอื่นใช้รูปเดิม'},tasks:[
  {...basic,id:'A13-L15-GUIDED-AKK-01',targetId:'L15-possessivartikel-ending',subskill:'possessive_case_ending',kind:'choice',prompt:'เติมรูปของ sein- ให้ตรงกับหน้าที่ในประโยค',context:'Tom เป็นเจ้าของ · der Balkon\nIch finde _____ Balkon schön.',options:['sein','seine','seinen'],answer:'seinen',reason:'Balkon เป็นคำนามชายและเป็นกรรมของ finde จึงใช้ seinen',model:opinion},
  {...basic,id:'A13-L15-GUIDED-AKK-02',targetId:'L15-possessivartikel-ending',subskill:'possessive_case_ending',kind:'choice',prompt:'เติมรูปของ ihr- ให้ตรงกับหน้าที่ในประโยค',context:'Anna เป็นเจ้าของ · der Sessel\nIch suche _____ Sessel.',options:['ihr','ihre','ihren'],answer:'ihren',reason:'Sessel เป็นคำนามชายและเป็นสิ่งที่หา เป็นกรรม Akkusativ จึงใช้ ihren',model:herChair}
 ]},
 {id:'connected',title:'ข้อสังเกตการใช้ sein / ihr',pages:[
  {
   title:'ihre หมายถึงของใคร?',
   ownerReference:{beforeName:'Das ist ',owner:'Anna',ending:'s',afterName:' Wohnung.',meaning:'นี่คือห้องชุดของอันนา'},
   context:'die Lampe',
   explanation:'Ihre หมายถึง “ของอันนา” เพราะประโยคก่อนหน้าพูดถึง Anna ส่วน e สีแดงท้าย ihre ใช้กับ die Lampe ซึ่งเป็นคำนามเพศหญิงในรูป Nominativ',
   examples:[herLamp],
  },
  {
   title:'ย้ายกรรมขึ้นต้นประโยค',
   context:'Anna เป็นเจ้าของ · der Sessel',
   comparison:example('Ich finde ihren Sessel schön.',fronted.meaning,[
    subject('Ich', 'ประธาน (Nominativ)'),
    verb('finde'),
    {text:'ihren Sessel',role:'other',label:'กรรมตรง (Akkusativ)',position:'ตำแหน่ง 3'},
    rest('schön.','ความเห็น'),
   ]),
   explanation:'ich ยังเป็นประธาน ส่วน ihren Sessel ยังใช้รูปกรรมตรง\nfinde ยังอยู่ตำแหน่งที่ 2 ทั้งสองแบบ',
   examples:[fronted],
  }
 ],summary:{headers:['ดูอะไร','ตัดสินอย่างไร'],rows:[['เจ้าของในข้อความก่อนหน้า','Anna เป็นเจ้าของ → ใช้ ihr-'],['ประธานของประโยค','Ihre Lampe เป็นประธาน → ใช้ Nominativ'],['กรรมตรงของประโยค','ihren Sessel เป็นกรรมตรง → ใช้ Akkusativ'],['เมื่อย้ายกรรมมาขึ้นต้น','Ihren Sessel ยังเป็นกรรม และ finde อยู่ตำแหน่ง 2']],rule:'ดูว่าเป็นของใคร แล้วดูว่ากลุ่มคำทำหน้าที่อะไร'},tasks:[
  {...basic,difficulty:2,difficultyRationale:'ต้องตามเจ้าของจากข้อความก่อนหน้าและเขียนรูปคำเองในประโยคที่กำหนด',id:'A13-L15-GUIDED-USE-01',targetId:'L15-possessivartikel',subskill:'possessive_reference_and_inflection',kind:'write',prompt:'เติมคำแสดงความเป็นเจ้าของหนึ่งคำ',context:'Das ist Annas Wohnung.\ndie Lampe\n_____ Lampe ist neu.',answer:'ihre',assistance:['ประโยคระบุเจ้าของ','คำนามพร้อม Artikel','ประโยคเว้นช่อง','กลับดูหน้าสอนได้'],reason:'Anna เป็นเจ้าของ จึงใช้ ihr- และ Lampe เป็นคำนามหญิงใน Nominativ จึงเป็น ihre',model:herLamp},
  {...basic,difficulty:2,difficultyRationale:'ให้คำทั้งหมด แต่ต้องเรียงประโยคที่กรรมอยู่ต้นและประธานตามหลังกริยา',id:'A13-L15-GUIDED-USE-02',targetId:'L15-possessivartikel',subskill:'declarative_word_order',kind:'order',prompt:'เรียงประโยคโดยเริ่มด้วย Ihren Sessel',context:'Anna เป็นเจ้าของ · der Sessel\nบอกว่าเก้าอี้นวมของเธอ ฉันคิดว่าสวย',tokens:['schön.','ich','Ihren Sessel','finde'],answer:'Ihren Sessel finde ich schön.',assistance:['คำทั้งหมด','กลุ่มคำเริ่มต้น','ข้อมูลเจ้าของ','กลับดูหน้าสอนได้'],reason:'กรรม Ihren Sessel อยู่ตำแหน่ง 1 กริยา finde อยู่ตำแหน่ง 2 แล้วตามด้วยประธาน ich',model:fronted}
 ]},
 {id:'plural-owners',title:'ihr หมายถึงของพวกเขาได้ด้วย',pages:[
  {title:'เจ้าของหลายคน ใช้ ihr-',explanation:'เมื่อเจ้าของคือ Tom und Anna คำว่า ihr- หมายถึงของพวกเขา ต้องดูบริบทว่าเจ้าของเป็นผู้หญิงคนเดียวหรือหลายคน',context:'Tom und Anna wohnen zusammen.\nทอมกับอันนาอยู่ด้วยกัน · das Zimmer',examples:[theirRoom]},
  {title:'แยกจำนวนเจ้าของกับจำนวนสิ่งของ',explanation:'เจ้าของหลายคนใช้ ihr- ส่วน -e ใน ihre มาจากคำนามหญิงหรือพหูพจน์ ไม่ได้มาจากจำนวนเจ้าของ',context:'Tom und Anna เป็นเจ้าของ · die Lampen',examples:[theirLamps]}
 ],summary:{headers:['เจ้าของ','รูปคำ','ตัวอย่าง'],rows:[['Tom คนเดียว','sein-','sein Zimmer'],['Anna คนเดียว','ihr-','ihr Zimmer'],['Tom und Anna','ihr-','ihr Zimmer'],['Tom und Anna · หลายโคม','ihr- + -e','ihre Lampen']],rule:'ihr- หมายถึงของเธอหรือของพวกเขาได้ บริบทระบุเจ้าของ ส่วนคำนามกำหนดรูปท้าย'},tasks:[
  {...basic,difficultyRationale:'มีข้อความระบุเจ้าของหลายคน แล้วให้เลือกความหมายของ ihr จากสามทางเลือก',assistance:['ข้อความระบุเจ้าของ','ประโยคตัวอย่าง','ตัวเลือกความหมาย','กลับดูหน้าสอนได้'],id:'A13-L15-GUIDED-PLURAL-01',targetId:'L15-possessivartikel-plural-owner',subskill:'possessor_reference_plural',kind:'choice',prompt:'ihr ในข้อความนี้หมายถึงของใคร?',context:'Tom und Anna wohnen zusammen.\nIhr Zimmer ist groß.',options:['ของทอมคนเดียว','ของอันนาคนเดียว','ของทอมกับอันนา'],answer:'ของทอมกับอันนา',reason:'Tom und Anna เป็นเจ้าของร่วมกัน จึงหมายถึงห้องของพวกเขา',model:theirRoom},
  {...basic,difficultyRationale:'มีเจ้าของหลายคนและคำนามพร้อม Artikel ให้ เลือกรากจากสองทางเลือก',id:'A13-L15-GUIDED-PLURAL-02',targetId:'L15-possessivartikel-plural-owner',subskill:'possessor_reference_plural',kind:'choice',prompt:'เลือกคำที่ใช้บอกว่าเป็นห้องของพวกเขา',context:'Tom und Anna เป็นเจ้าของห้องร่วมกัน · das Zimmer\nDas ist _____ Zimmer.',options:['sein','ihr'],answer:'ihr',reason:'เจ้าของคือ Tom und Anna หลายคน จึงใช้ ihr- และ Zimmer เป็นคำนามกลาง จึงใช้รูป ihr',model:example('Das ist ihr Zimmer.','นี่คือห้องของพวกเขา',[subject('Das'),verb('ist'),rest('ihr Zimmer.','ส่วนเติมเต็ม (Nominativ)')])}
 ]}
];

export const l15GrammarLearningCards: L15LearningCard[] = cardContent.map(card => ({...card,pages:card.pages.flatMap(page => page.examples.map(model => ({...page,examples:[model]})))}));
