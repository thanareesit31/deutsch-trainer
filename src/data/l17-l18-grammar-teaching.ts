export const grammarTeaching: Record<string, {
  situation: string;
  visual: { label: string; parts: string[]; meaning: string }[];
  transition?: boolean;
  principles: { title: string; explanation: string }[];
  firstObservation: string;
  comparison: string;
  forms: string[];
  rule: string;
}> = {
  'L17-werden': {
    situation: 'ตอนนี้นีน่ากำลังเรียน ต่อไปเธอจะเป็นครู',
    visual: [
      { label: 'ตอนนี้', parts: ['Nina', 'ist', 'Studentin.'], meaning: 'นีน่าเป็นนักศึกษา' },
      { label: 'ต่อไป', parts: ['Nina', 'wird', 'Lehrerin.'], meaning: 'นีน่าจะเป็นครู' },
    ],
    transition: true,
    principles: [
      { title: 'เริ่มจากสิ่งที่จะเปลี่ยน', explanation: 'ในบทนี้ใช้ werden เพื่อบอกว่าคนคนหนึ่งจะเป็นอะไรหรือกำลังเปลี่ยนไปเป็นอะไร เมื่อพูดถึงนีน่า คำว่า Lehrerin บอกอาชีพที่เธอจะเป็น' },
      { title: 'หาประธานแล้วจึงผัน', explanation: 'ถามก่อนว่าใครจะเป็นครู ถ้าพูดถึง Nina ให้ใช้รูปเดียวกับ sie เอกพจน์คือ wird ถ้านีน่าพูดเอง ประธานเปลี่ยนเป็น ich จึงใช้ werde ส่วน wir ใช้ werden' },
      { title: 'บอกอาชีพหลัง werden', explanation: 'เมื่อบอกอาชีพตรง ๆ โดยทั่วไปใช้ชื่ออาชีพโดยไม่เติม ein หรือ eine เช่น wird Lehrerin หากเห็น werden ตามหลัง will รูป werden ตรงนั้นเป็น Infinitiv เพราะ will เป็นกริยาที่ผันแล้ว' },
    ],
    firstObservation: 'wird เชื่อมคนที่พูดถึงกับสิ่งที่เธอจะเป็น คำว่า Lehrerin บอกอาชีพ',
    comparison: 'ถ้านีน่าพูดถึงตัวเอง ให้เปลี่ยนจาก Nina เป็น ich แล้วดูว่ารูป werden เปลี่ยนอย่างไร',
    forms: ['Nina [wird] Lehrerin.', 'Ich [werde] Lehrerin.', 'Wir [werden] Lehrerinnen.'],
    rule: 'เลือกประธานก่อน แล้วจับคู่กับรูปกริยา Nina ใช้ wird, ich ใช้ werde และ wir ใช้ werden',
  },
  'L17-wollen': {
    situation: 'คุยกับเพื่อนเรื่องอาชีพที่อยากทำในอนาคต',
    visual: [
      { label: 'ความตั้งใจของฉัน', parts: ['Ich', 'will', 'Lehrerin werden.'], meaning: 'ฉันอยากเป็นครู' },
    ],
    principles: [
      { title: 'เริ่มจากความตั้งใจของผู้พูด', explanation: 'ใช้ wollen เมื่อบอกว่าผู้พูดหรือคนที่กล่าวถึงตั้งใจทำอะไร กริยาหลักบอกว่าตั้งใจทำสิ่งใด' },
      { title: 'ผันคำที่บอกความตั้งใจ', explanation: 'ดูประธานก่อน ich ใช้ will, du ใช้ willst และ wir ใช้ wollen ส่วนกริยาที่บอกกิจกรรมยังเป็น Infinitiv เช่น leben หรือ werden' },
      { title: 'หาตำแหน่งของกริยาทั้งสอง', explanation: 'ในประโยคบอกเล่าวางรูปผันของ wollen ตำแหน่งที่สอง จะเริ่มด้วย ich หรือคำบอกเวลาอย่าง Später ก็ได้ แล้วเก็บ Infinitiv ไว้ท้ายประโยค' },
    ],
    firstObservation: 'will บอกความตั้งใจ ส่วน werden ที่ท้ายประโยคบอกว่าอยากเป็นอะไร',
    comparison: 'ลองขึ้นต้นด้วย Später เพื่อบอกเวลา แล้วดูตำแหน่งของ will',
    forms: ['Ich [will] im Ausland [leben].', 'Später [will] ich im Ausland [leben].'],
    rule: 'เมื่อ Später มาอยู่ตำแหน่งแรก will ยังอยู่ตำแหน่งสอง ส่วน leben อยู่ท้ายทั้งสองประโยค',
  },
  'L17-mit-ohne': {
    situation: 'กำลังบอกเพื่อนว่าจะมางานกับเพื่อนอีกคน หรือจะมาโดยไม่มีเพื่อนมาด้วย',
    visual: [
      { label: 'มากับเพื่อน', parts: ['Ich komme', 'mit', 'einem Freund.'], meaning: 'ฉันมากับเพื่อนคนหนึ่ง' },
      { label: 'มาโดยไม่มีเพื่อนมาด้วย', parts: ['Ich komme', 'ohne', 'einen Freund.'], meaning: 'ฉันมาโดยไม่มีเพื่อนมาด้วย' },
    ],
    principles: [
      { title: 'เลือกจากความหมายที่ต้องการ', explanation: 'ถ้ามีคนหรือสิ่งของไปด้วย ใช้ mit ถ้าไม่มีหรือไม่ใช้สิ่งนั้น ใช้ ohne' },
      { title: 'บุพบทกำหนดรูปของ Artikel', explanation: 'mit ใช้ Dativ ส่วน ohne ใช้ Akkusativ เช่น ein Freund เปลี่ยนเป็น einem Freund หลัง mit และ einen Freund หลัง ohne การเปลี่ยนอยู่ที่คำหน้า Freund' },
      { title: 'ดูว่านามต้องมี Artikel หรือไม่', explanation: 'เมื่อพูดถึงเงินทั่ว ๆ ไป ใช้ ohne Geld ได้เลย เมื่อวลีเดิมไม่มี Artikel ก็ไม่ต้องเติมขึ้นมาเพื่อแสดง Akkusativ' },
    ],
    firstObservation: 'mit einem Freund แปลว่ามากับเพื่อนผู้ชายคนหนึ่ง คำว่า mit บอกว่ามีคนมาด้วย',
    comparison: 'ยังพูดถึงเพื่อนคนเดิม ลองเปลี่ยนจาก “มากับเพื่อน” เป็น “มาโดยไม่มีเพื่อนมาด้วย”',
    forms: ['Ich komme mit [einem] Freund.', 'Ich komme ohne [einen] Freund.'],
    rule: 'หลัง mit ใช้ Dativ จึงเป็น einem Freund หลัง ohne ใช้ Akkusativ จึงเป็น einen Freund',
  },
  'L18-imperativ-sie': {
    situation: 'ฟังคู่สนทนาพูดไม่ทัน จึงขอให้เขาพูดช้าลงอย่างสุภาพ',
    visual: [
      { label: 'ขอให้คู่สนทนาพูดช้าลง', parts: ['Sprechen', 'Sie', 'bitte langsam.'], meaning: 'กรุณาพูดช้า ๆ' },
    ],
    principles: [
      { title: 'ใช้เมื่อขอให้คู่สนทนาทำอะไร', explanation: 'ใช้รูปคำขอแบบ Sie กับคนที่เราเรียกอย่างสุภาพ เช่น เมื่อขอให้เจ้าหน้าที่พูดช้าลง bitte ช่วยให้น้ำเสียงเป็นคำขอ' },
      { title: 'วางกริยาไว้หน้า Sie', explanation: 'เทียบ Sie sprechen ซึ่งเป็นประโยคบอกเล่า กับคำขอที่ขึ้นต้นด้วย Sprechen Sie ใช้ Sie ตัวพิมพ์ใหญ่เพราะกำลังพูดกับคู่สนทนาอย่างสุภาพ' },
      { title: 'แยกส่วนหน้าของกริยาเมื่อจำเป็น', explanation: 'เมื่อใช้ aufstehen ให้วาง Stehen ขึ้นต้น ตามด้วย Sie แล้ววาง auf ท้ายประโยค ตำแหน่งของ Sie ยังเหมือนคำขอแบบกริยาทั่วไป' },
    ],
    firstObservation: 'เริ่มด้วย Sprechen แล้วตามด้วย Sie คำว่า bitte ช่วยให้คำขอสุภาพขึ้น',
    comparison: 'ถ้าขอให้คู่สนทนาลุกขึ้น ให้ใช้ aufstehen แล้วสังเกตว่า auf ไปอยู่ตรงไหน',
    forms: ['[Sprechen] Sie bitte langsam.', '[Stehen] Sie bitte [auf].'],
    rule: 'กริยาอยู่หน้า Sie ทั้งคู่ เมื่อใช้ aufstehen ให้วาง Stehen ต้นประโยคและแยก auf ไว้ท้าย',
  },
  'L18-sollen': {
    situation: 'มีคนบอกให้คุณทำท่าฝึกนี้ คุณเล่าต่อว่าคุณได้รับคำแนะนำให้ทำอะไร',
    visual: [
      { label: 'เล่าว่าได้รับคำแนะนำอะไร', parts: ['Ich', 'soll', 'diese Übung machen.'], meaning: 'มีคนบอกให้ฉันทำท่าฝึกนี้' },
    ],
    principles: [
      { title: 'ใช้เมื่อบอกสิ่งที่ได้รับมอบหมาย', explanation: 'ใช้ sollen เมื่อเล่าว่ามีคนบอกหรือขอให้ใครทำอะไร เช่น ผู้สอนให้ฉันทำท่าฝึกนี้ หากกำลังบอกความตั้งใจของตัวเอง ให้คิดถึง wollen จากบท 17' },
      { title: 'ผันตามคนที่ต้องทำ', explanation: 'ถ้าฉันเป็นคนที่ต้องทำ ใช้ ich soll ถ้าพูดกับเพื่อนว่าเธอต้องทำ ใช้ du sollst ส่วนกิจกรรม เช่น machen ยังใช้รูป Infinitiv' },
      { title: 'ดูว่ากำลังเล่าหรือถามยืนยัน', explanation: 'ในประโยคบอกเล่า กริยาผันอยู่ตำแหน่งสอง ในคำถามที่ตอบว่าใช่หรือไม่ กริยาผันอยู่ต้นประโยค ทั้งสองแบบวางกริยาหลักไว้ท้าย' },
    ],
    firstObservation: 'Ich soll … บอกสิ่งที่อีกคนให้เราทำ โดยวาง machen ไว้ท้ายประโยค',
    comparison: 'เมื่ออยากถามกลับว่าต้องมาพรุ่งนี้ไหม ลองสังเกตว่า soll ย้ายไปอยู่ตรงไหน',
    forms: ['Ich [soll] diese Übung machen.', '[Soll] ich morgen kommen?'],
    rule: 'ประโยคบอกเล่าวาง soll หลัง Ich ส่วนคำถามที่ตอบได้ว่าใช่หรือไม่เริ่มด้วย Soll กริยาหลักยังอยู่ท้ายทั้งคู่',
  },
};
