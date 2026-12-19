begin;
do $migration$
declare
  rule text;
  definition text;
  old_pattern constant text := 'L(1[5-8]-(vocabulary|grammar|phrases)|(19|2[0-4])-vocabulary)$';
  new_pattern constant text := 'L(1[5-8]-(vocabulary|grammar|phrases)|(19|2[0-4])-(vocabulary|grammar))$';
  grammar_key constant text := '^deutsch-trainer-release-course-v1-L(19|2[0-4])-grammar$';
begin
  select pg_get_expr(conbin, conrelid) into strict rule from pg_constraint
    where conrelid = 'public.learner_lesson_states'::regclass and conname = 'learner_lesson_states_lesson_key_check';
  if position(grammar_key in rule) = 0 then
    execute format('alter table public.learner_lesson_states drop constraint learner_lesson_states_lesson_key_check, add constraint learner_lesson_states_lesson_key_check check ((%s) or lesson_key ~ %L)', rule, grammar_key);
  end if;
  definition := pg_get_functiondef('public.validate_release_course_state()'::regprocedure);
  if position(new_pattern in definition) = 0 then
    if position(old_pattern in definition) = 0 then raise exception 'Unexpected release state validator'; end if;
    execute replace(definition, old_pattern, new_pattern);
  end if;
end $migration$;
insert into public.release_course_cards(lesson_id,skill,card_id) values
('L19','grammar','L19-G01'),
('L19','grammar','L19-G02'),
('L19','grammar','L19-G03'),
('L19','grammar','L19-G04'),
('L20','grammar','L20-G01'),
('L20','grammar','L20-G02'),
('L20','grammar','L20-G03'),
('L20','grammar','L20-G04'),
('L21','grammar','L21-G01'),
('L21','grammar','L21-G02'),
('L21','grammar','L21-G03'),
('L21','grammar','L21-G04'),
('L22','grammar','L22-G01'),
('L22','grammar','L22-G02'),
('L22','grammar','L22-G03'),
('L22','grammar','L22-G04'),
('L22','grammar','L22-G05'),
('L23','grammar','L23-G01'),
('L23','grammar','L23-G02'),
('L23','grammar','L23-G03'),
('L23','grammar','L23-G04'),
('L23','grammar','L23-G05'),
('L24','grammar','L24-G01'),
('L24','grammar','L24-G02'),
('L24','grammar','L24-G03'),
('L24','grammar','L24-G04'),
('L24','grammar','L24-G05')
on conflict do nothing;
insert into public.release_course_tasks(lesson_id,skill,task_id,version,accepted_answers,required_card_ids,case_sensitive) values
('L19','grammar','L19-G01-A-v1-check-r1',1,'["Mach"]'::jsonb,'["L19-G01"]'::jsonb,false),
('L19','grammar','L19-G01-B-v1-check-r1',1,'["Sei"]'::jsonb,'["L19-G01"]'::jsonb,false),
('L19','grammar','L19-G02-A-v1-check-r1',1,'["Macht"]'::jsonb,'["L19-G02"]'::jsonb,false),
('L19','grammar','L19-G02-B-v1-check-r1',1,'["Seid"]'::jsonb,'["L19-G02"]'::jsonb,false),
('L19','grammar','L19-G03-A-v1-check-r1',1,'["euch"]'::jsonb,'["L19-G03"]'::jsonb,false),
('L19','grammar','L19-G03-B-v1-check-r1',1,'["uns"]'::jsonb,'["L19-G03"]'::jsonb,false),
('L19','grammar','L19-G04-A-v1-check-r1',1,'["sie"]'::jsonb,'["L19-G04"]'::jsonb,false),
('L19','grammar','L19-G04-B-v1-check-r1',1,'["es"]'::jsonb,'["L19-G04"]'::jsonb,false),
('L20','grammar','L20-G01-A-v1-check-r1',1,'["erzählt"]'::jsonb,'["L20-G01"]'::jsonb,false),
('L20','grammar','L20-G01-B-v1-check-r1',1,'["besucht"]'::jsonb,'["L20-G01"]'::jsonb,false),
('L20','grammar','L20-G02-A-v1-check-r1',1,'["vergessen"]'::jsonb,'["L20-G02"]'::jsonb,false),
('L20','grammar','L20-G02-B-v1-check-r1',1,'["gefallen"]'::jsonb,'["L20-G02"]'::jsonb,false),
('L20','grammar','L20-G03-A-v1-check-r1',1,'["hat Ben"]'::jsonb,'["L20-G03"]'::jsonb,false),
('L20','grammar','L20-G03-B-v1-check-r1',1,'["hat Mia"]'::jsonb,'["L20-G03"]'::jsonb,false),
('L20','grammar','L20-G04-A-v1-check-r1',1,'["unsympathisch"]'::jsonb,'["L20-G04"]'::jsonb,false),
('L20','grammar','L20-G04-B-v1-check-r1',1,'["uninteressant"]'::jsonb,'["L20-G04"]'::jsonb,false),
('L21','grammar','L21-G01-A-v1-check-r1',1,'["darf"]'::jsonb,'["L21-G01"]'::jsonb,false),
('L21','grammar','L21-G01-B-v1-check-r1',1,'["muss"]'::jsonb,'["L21-G01"]'::jsonb,false),
('L21','grammar','L21-G02-A-v1-check-r1',1,'["darfst"]'::jsonb,'["L21-G02"]'::jsonb,false),
('L21','grammar','L21-G02-B-v1-check-r1',1,'["musst"]'::jsonb,'["L21-G02"]'::jsonb,false),
('L21','grammar','L21-G03-A-v1-check-r1',1,'["dürft"]'::jsonb,'["L21-G03"]'::jsonb,false),
('L21','grammar','L21-G03-B-v1-check-r1',1,'["müssen"]'::jsonb,'["L21-G03"]'::jsonb,false),
('L21','grammar','L21-G04-A-v1-check-r1',1,'["Darf ich"]'::jsonb,'["L21-G04"]'::jsonb,false),
('L21','grammar','L21-G04-B-v1-check-r1',1,'["dürfen wir"]'::jsonb,'["L21-G04"]'::jsonb,false),
('L22','grammar','L22-G01-A-v1-check-r1',1,'["Welches"]'::jsonb,'["L22-G01"]'::jsonb,false),
('L22','grammar','L22-G01-B-v1-check-r1',1,'["Welche"]'::jsonb,'["L22-G01"]'::jsonb,false),
('L22','grammar','L22-G02-A-v1-check-r1',1,'["Den"]'::jsonb,'["L22-G02"]'::jsonb,false),
('L22','grammar','L22-G02-B-v1-check-r1',1,'["Diesen"]'::jsonb,'["L22-G02"]'::jsonb,false),
('L22','grammar','L22-G03-A-v1-check-r1',1,'["wie"]'::jsonb,'["L22-G03"]'::jsonb,false),
('L22','grammar','L22-G03-B-v1-check-r1',1,'["als"]'::jsonb,'["L22-G03"]'::jsonb,false),
('L22','grammar','L22-G04-A-v1-check-r1',1,'["teurer"]'::jsonb,'["L22-G04"]'::jsonb,false),
('L22','grammar','L22-G04-B-v1-check-r1',1,'["besser"]'::jsonb,'["L22-G04"]'::jsonb,false),
('L22','grammar','L22-G05-A-v1-check-r1',1,'["am besten"]'::jsonb,'["L22-G05"]'::jsonb,false),
('L22','grammar','L22-G05-B-v1-check-r1',1,'["am liebsten"]'::jsonb,'["L22-G05"]'::jsonb,false),
('L23','grammar','L23-G01-A-v1-check-r1',1,'["an den"]'::jsonb,'["L23-G01"]'::jsonb,false),
('L23','grammar','L23-G01-B-v1-check-r1',1,'["am"]'::jsonb,'["L23-G01"]'::jsonb,false),
('L23','grammar','L23-G02-A-v1-check-r1',1,'["Ins"]'::jsonb,'["L23-G02"]'::jsonb,false),
('L23','grammar','L23-G02-B-v1-check-r1',1,'["Im"]'::jsonb,'["L23-G02"]'::jsonb,false),
('L23','grammar','L23-G03-A-v1-check-r1',1,'["nach"]'::jsonb,'["L23-G03"]'::jsonb,false),
('L23','grammar','L23-G03-B-v1-check-r1',1,'["in"]'::jsonb,'["L23-G03"]'::jsonb,false),
('L23','grammar','L23-G04-A-v1-check-r1',1,'["es hagelt"]'::jsonb,'["L23-G04"]'::jsonb,false),
('L23','grammar','L23-G04-B-v1-check-r1',1,'["es schneit"]'::jsonb,'["L23-G04"]'::jsonb,false),
('L23','grammar','L23-G05-A-v1-check-r1',1,'["windlos"]'::jsonb,'["L23-G05"]'::jsonb,false),
('L23','grammar','L23-G05-B-v1-check-r1',1,'["wolkenlos"]'::jsonb,'["L23-G05"]'::jsonb,false),
('L24','grammar','L24-G01-A-v1-check-r1',1,'["zwanzigste"]'::jsonb,'["L24-G01"]'::jsonb,false),
('L24','grammar','L24-G01-B-v1-check-r1',1,'["siebte","siebente"]'::jsonb,'["L24-G01"]'::jsonb,false),
('L24','grammar','L24-G02-A-v1-check-r1',1,'["ersten"]'::jsonb,'["L24-G02"]'::jsonb,false),
('L24','grammar','L24-G02-B-v1-check-r1',1,'["zwanzigsten"]'::jsonb,'["L24-G02"]'::jsonb,false),
('L24','grammar','L24-G03-A-v1-check-r1',1,'["Vom"]'::jsonb,'["L24-G03"]'::jsonb,false),
('L24','grammar','L24-G03-B-v1-check-r1',1,'["elften"]'::jsonb,'["L24-G03"]'::jsonb,false),
('L24','grammar','L24-G04-A-v1-check-r1',1,'["würdet"]'::jsonb,'["L24-G04"]'::jsonb,false),
('L24','grammar','L24-G04-B-v1-check-r1',1,'["würden"]'::jsonb,'["L24-G04"]'::jsonb,false),
('L24','grammar','L24-G05-A-v1-check-r1',1,'["mitmachen"]'::jsonb,'["L24-G05"]'::jsonb,false),
('L24','grammar','L24-G05-B-v1-check-r1',1,'["morgen mitmachen"]'::jsonb,'["L24-G05"]'::jsonb,false)
on conflict do nothing;
create or replace function public.validate_a14_grammar_learn() returns trigger
language plpgsql set search_path = '' as $$
declare
  lesson text := split_part(new.lesson_key, '-', 6);
  checkpoint record;
  target_card text;
  attempt jsonb;
  seen_tasks text[] := array[]::text[];
begin
  if new.lesson_key !~ '^deutsch-trainer-release-course-v1-L(19|2[0-4])-grammar$' then return new; end if;
  if jsonb_typeof(new.state->'a14Grammar') is distinct from 'object' then
    raise exception 'Invalid A1.4 grammar checkpoint';
  end if;
  for checkpoint in select * from jsonb_each(new.state->'a14Grammar') loop
    if not exists(select 1 from public.release_course_cards c where c.lesson_id = lesson and c.skill = 'grammar' and c.card_id = checkpoint.key)
      or jsonb_typeof(checkpoint.value->'seen') is distinct from 'array'
      or coalesce(checkpoint.value->>'page', '') !~ '^[0-5]$'
      or jsonb_typeof(checkpoint.value->'drafts') is distinct from 'array'
      or jsonb_array_length(checkpoint.value->'drafts') <> 2
    then raise exception 'Invalid A1.4 grammar checkpoint'; end if;
  end loop;
  for target_card in select jsonb_array_elements_text(new.state->'learned') loop
    if not coalesce(new.state->'a14Grammar'->target_card->'seen' @>
      jsonb_build_array(target_card || '-model-v1', target_card || '-context-v1'), false)
    then raise exception 'A1.4 grammar examples have not been seen'; end if;
  end loop;
  for attempt in select value from jsonb_array_elements(new.state->'attempts') loop
    target_card := split_part(attempt->>'taskId', '-', 1) || '-' || split_part(attempt->>'taskId', '-', 2);
    if attempt->>'taskId' = target_card || '-B-v1-check-r1' and not ((target_card || '-A-v1-check-r1') = any(seen_tasks))
    then raise exception 'Complete the first A1.4 grammar question'; end if;
    if exists (select 1 from public.release_course_cards prior where prior.lesson_id = lesson and prior.skill = 'grammar'
      and prior.card_id < target_card and not ((prior.card_id || '-B-v1-check-r1') = any(seen_tasks)))
    then raise exception 'Complete the previous A1.4 grammar card'; end if;
    seen_tasks := array_append(seen_tasks, attempt->>'taskId');
  end loop;
  return new;
end $$;
drop trigger if exists validate_a14_grammar_learn on public.learner_lesson_states;
create trigger validate_a14_grammar_learn before insert or update on public.learner_lesson_states
for each row execute function public.validate_a14_grammar_learn();
commit;
