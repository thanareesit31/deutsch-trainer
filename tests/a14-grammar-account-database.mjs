import assert from 'node:assert/strict';
import { createDatabase, userId } from './learning-database.mjs';
const db = await createDatabase();
try {
  const tasks = (await db.query("select * from public.release_course_tasks where skill='grammar' and lesson_id between 'L19' and 'L24'")).rows;
  assert.equal(tasks.length, 54);
  for (const row of tasks.filter(r => r.task_id.endsWith('G01-A-v1-check-r1'))) {
    const card = row.required_card_ids[0];
    const key = 'deutsch-trainer-release-course-v1-'+row.lesson_id+'-grammar';
    const response = {id:card+'-test',taskId:row.task_id,response:row.accepted_answers[0],correct:true,helpUsed:false,submittedAt:new Date().toISOString(),selectionReason:'ทดสอบท้ายการ์ด'};
    const state = {version:1,cursor:0,active:null,learned:[card],attempts:[response],
      a14Grammar:{[card]:{page:4,seen:[card+'-model-v1',card+'-context-v1'],drafts:['',''],updatedAt:Date.now()}}};
    const insert = value => db.query('insert into public.learner_lesson_states(user_id,lesson_key,state) values($1,$2,$3)',[userId,key,value]);
    await assert.rejects(insert({...state,learned:[]}), /not been learned/);
    await assert.rejects(insert({...state,attempts:[{...response,correct:false}]}), /Incorrect course grading/);
    await insert(state);
    await assert.rejects(db.query('update public.learner_lesson_states set state=$1 where lesson_key=$2',[{...state,attempts:[]},key]), /cannot be removed/);
    await db.exec("set request.jwt.claim.sub='22222222-2222-4222-8222-222222222222'");
    assert.equal((await db.query('select * from public.learner_lesson_states where lesson_key=$1',[key])).rows.length,0);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[userId]);
  }
  console.log('54 tasks, eligibility, server grading, immutable attempts and account isolation verified');
} finally { await db.close(); }
