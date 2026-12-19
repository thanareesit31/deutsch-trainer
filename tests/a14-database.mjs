import {createDatabase,userId} from './learning-database.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const db=await createDatabase();
try {
  await db.exec('reset role');
  for (const name of ['20261217000000_a14_vocabulary','20261217001000_a14_catalog']) {
    const sql=await readFile('supabase/migrations/'+name+'.sql','utf8');
    await db.exec(sql);
    await db.exec(sql);
  }
  await db.exec('set role authenticated');
  const rows=(await db.query("select * from public.release_course_tasks where skill='vocabulary' and lesson_id between 'L19' and 'L24'")).rows;
  assert.equal(new Set(rows.map(q=>q.definition.targetId)).size,144);
  for (const q of new Map(rows.map(q=>[q.lesson_id,q])).values()) {
    const key='deutsch-trainer-release-course-v1-'+q.lesson_id+'-vocabulary';
    const bank='a13-release-'+q.lesson_id.toLowerCase()+'-vocabulary';
    const now=new Date().toISOString();
    const entry={question:q.definition,response:'draft',selected:[],tokenOrder:[],hintUsed:false,translationUsed:false,attempt:null};
    const session={id:'round-'+q.lesson_id,createdAt:now,updatedAt:now,position:0,completed:false,items:[entry]};
    const sync=()=>db.query('select public.sync_practice_session($1,$2::jsonb)',[bank,JSON.stringify(session)]);
    await assert.rejects(sync(),/not been learned/);
    const learn=ids=>db.query('insert into public.learner_lesson_states(user_id,lesson_key,state) values($1,$2,$3)',[userId,key,{version:1,learned:ids,cursor:0,active:null,attempts:[]}]);
    await assert.rejects(learn(['L01-fake']));
    await learn(q.required_card_ids);
    await sync();
    const read=async()=> (await db.query('select state from public.learner_practice_sessions where bank_key=$1',[bank])).rows;
    assert.equal((await read())[0].state.items[0].response,'draft');
    entry.attempt={response:q.accepted_answers[0],correct:true,status:'completed',submittedAt:now,assisted:false,confidence:null};
    session.completed=true;
    await sync();
    assert.equal((await read())[0].state.items[0].attempt.correct,true);
    await db.exec("set request.jwt.claim.sub='22222222-2222-4222-8222-222222222222'");
    assert.equal((await read()).length,0);
    assert.equal((await db.query('select state from public.learner_lesson_states where lesson_key=$1',[key])).rows.length,0);
    await db.exec("set request.jwt.claim.sub='"+userId+"'");
  }
  console.log(rows.length,'tasks, 6 account routes passed');
} finally {await db.close()}
