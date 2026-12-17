begin;
-- Extend the existing checks and validators without replacing newer account merge logic.
do $migration$
declare
  row_data record;
  body text;
  old_pattern text;
  new_pattern text;
begin
  for row_data in select * from (values
    ('learner_lesson_states','lesson_key','^deutsch-trainer-release-course-v1-L(19|2[0-4])-vocabulary$'),
    ('learner_practice_sessions','bank_key','^a13-release-l(19|2[0-4])-vocabulary$')
  ) as t(tbl,col,pattern) loop
    select pg_get_expr(conbin,conrelid) into strict body from pg_constraint
    where conrelid=('public.'||row_data.tbl)::regclass and conname=row_data.tbl||'_'||row_data.col||'_check';
    if position(row_data.pattern in body)=0 then
      execute format('alter table public.%I drop constraint %I, add constraint %I check ((%s) or %I ~ %L)',
        row_data.tbl,row_data.tbl||'_'||row_data.col||'_check',row_data.tbl||'_'||row_data.col||'_check',body,row_data.col,row_data.pattern);
    end if;
  end loop;
  for row_data in select * from (values
    ('validate_release_course_state()','L'),
    ('validate_release_practice_session()','l'),
    ('validate_release_practice_progression()','l'),
    ('sync_practice_session(text,jsonb)','l')
  ) as t(signature,prefix) loop
    body:=pg_get_functiondef(('public.'||row_data.signature)::regprocedure);
    old_pattern:=row_data.prefix||'1[5-8]-(vocabulary|grammar|phrases)$';
    new_pattern:=row_data.prefix||'(1[5-8]-(vocabulary|grammar|phrases)|(19|2[0-4])-vocabulary)$';
    if position(new_pattern in body)>0 then continue; end if;
    if position(old_pattern in body)=0 then raise exception 'Check validator %',row_data.signature; end if;
    execute replace(body,old_pattern,new_pattern);
  end loop;
end $migration$;
-- Keep the existing A1.3 release audit scoped to its original lessons.
create or replace function public.release_course_readiness() returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
 'courses',(select count(distinct(lesson_id,skill)) from public.release_course_cards where lesson_id ~ '^L1[5-8]$'),
 'cards',(select count(*) from public.release_course_cards where lesson_id ~ '^L1[5-8]$'),
 'tasks',(select count(*) from public.release_course_tasks t left join public.release_practice_metadata m using(lesson_id,skill,task_id) where t.lesson_id ~ '^L1[5-8]$' and t.definition is not null and not coalesce(m.is_extension,false)),
 'extensionTasks',(select count(*) from public.release_course_tasks t join public.release_practice_metadata m using(lesson_id,skill,task_id) where t.lesson_id ~ '^L1[5-8]$' and t.definition is not null and m.is_extension),
 'phraseTasks',(select count(*) from public.phrase_practice_questions where id ~ '^L1[5-8]-D[0-9]{2}-[AB]-try-v1$'),
 'practiceSyncReady',position('a13-release' in pg_get_functiondef('public.sync_practice_session(text,jsonb)'::regprocedure))>0,
 'practiceVersion',2,
 'contextCatalogReady',((select count(*)=372 from public.release_practice_metadata where lesson_id ~ '^L1[5-8]$' and not is_extension) and not exists(select 1 from public.release_course_tasks t where not exists(select 1 from public.release_practice_metadata m where m.lesson_id=t.lesson_id and m.skill=t.skill and m.task_id=t.task_id)))
 );
$$;
commit;
