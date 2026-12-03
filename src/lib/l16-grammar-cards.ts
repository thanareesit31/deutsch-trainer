import type { ReleaseCourse, ReleaseModel } from './a13-release';

export type L16GrammarCard = {
  slug: string;
  symbol: string;
  title: string;
  purpose: string;
  explanation: string;
  context: string[][];
  models: ReleaseModel[];
};

export const l16GrammarSlugs = [
  'temporale-praepositionen',
  'temporale-praepositionen-vor-dauer',
  'temporale-praepositionen-vor-ereignis',
  'temporale-praepositionen-nach',
  'temporale-praepositionen-zusammenfassung',
] as const;

export function l16GrammarCards(course: ReleaseCourse): L16GrammarCard[] {
  const original = course.cards.find(card => card.id === 'L16-temporale-praepositionen');
  const earlier = course.tasks.find(task => task.id === 'A13-L16-TEMPORALE-PRAEPOSITIONEN-002-PREP3')?.feedback.models[0];
  if (!original || original.models.length < 3 || !earlier) throw Error('ข้อมูลไวยากรณ์บท 16 ไม่ครบ');
  return [
    {
      slug: l16GrammarSlugs[0], symbol: 'in', title: 'in + ระยะเวลา',
      purpose: 'บอกว่าอีกนานเท่าไรจึงจะเกิดเหตุการณ์',
      explanation: 'เริ่มนับจากตอนนี้ไปข้างหน้า เช่น ตอนนี้เก้าโมง อีกหนึ่งชั่วโมงจะเป็นสิบโมง จึงใช้ in einer Stunde',
      context: [['ตอนนี้', '09:00'], ['จะมาถึง', '10:00'], ['ช่วงเวลาระหว่างนั้น', 'หนึ่งชั่วโมง']],
      models: [original.models[0]],
    },
    {
      slug: l16GrammarSlugs[1], symbol: 'vor', title: 'vor + ระยะเวลา',
      purpose: 'บอกว่าเหตุการณ์ผ่านมาแล้วนานเท่าไร',
      explanation: 'เริ่มนับย้อนจากตอนนี้ ถ้าวันนี้เป็นวันอังคารและนัดเกิดเมื่อวันจันทร์ ใช้ vor einem Tag เพื่อบอกว่า “หนึ่งวันที่แล้ว”',
      context: [['ตอนนี้', 'วันอังคาร'], ['นัดเกิด', 'วันจันทร์'], ['ผ่านไป', 'หนึ่งวัน']],
      models: [earlier],
    },
    {
      slug: l16GrammarSlugs[2], symbol: 'vor', title: 'vor + เหตุการณ์',
      purpose: 'บอกว่าสิ่งหนึ่งเกิดก่อนอีกเหตุการณ์หนึ่ง',
      explanation: 'ใช้เวลาของเหตุการณ์เป็นจุดอ้างอิง เช่น ฉันมาก่อนเวลานัด คำว่า vor dem Termin จึงหมายถึง “ก่อนนัด” ไม่ได้บอกว่าเหตุการณ์นั้นเกิดในอดีต',
      context: [['เวลานัด', '10:00'], ['ฉันมาถึง', '09:30'], ['ความสัมพันธ์', 'มาถึงก่อนนัด']],
      models: [original.models[2]],
    },
    {
      slug: l16GrammarSlugs[3], symbol: 'nach', title: 'nach + เหตุการณ์',
      purpose: 'บอกว่าสิ่งหนึ่งเกิดหลังอีกเหตุการณ์หนึ่ง',
      explanation: 'ใช้เหตุการณ์เป็นจุดอ้างอิง เช่น กินอาหารหลังเลิกเรียน จึงใช้ nach dem Unterricht',
      context: [['เรียนจบ', '12:00'], ['กินอาหาร', '12:30'], ['ความสัมพันธ์', 'กินหลังเลิกเรียน']],
      models: [original.models[1]],
    },
    {
      slug: l16GrammarSlugs[4], symbol: 'in / vor / nach', title: 'สรุปการบอกเวลา',
      purpose: 'เทียบทั้งสี่แบบและดูรูป Dativ ที่ใช้ร่วมกัน',
      explanation: 'เลือกจุดอ้างอิงก่อน: นับไปข้างหน้าหรือนับย้อนจากตอนนี้ หรือเทียบกับเหตุการณ์อีกอย่างหนึ่ง จากนั้นดูรูป Dativ ของคำที่ตามหลัง in, vor, nach',
      context: [], models: [],
    },
  ];
}
