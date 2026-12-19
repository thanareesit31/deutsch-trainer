// Install the optional local test dependency as documented in docs/vertical-slice-01.md.
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
export const userId = "11111111-1111-4111-8111-111111111111";
export async function createDatabase() {
  const db = new PGlite();
  await db.exec(
    `create role authenticated; create role anon; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$; grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated; insert into auth.users values ('${userId}'),('22222222-2222-4222-8222-222222222222');`
  );
  for (const file of [
    "20261001000000_learner_data.sql",
    "20261002000000_learning_history.sql",
    "20261003000000_completed_attempts_no_response_time.sql",
    "20261003010000_content_catalog.sql",
    "20261005000000_l01_verb_introductions.sql",
    "20261005010000_l01_verb_principles.sql",
    "20261005020000_l01_verb_pronoun_translations.sql",
    "20261007000000_learner_lesson_states.sql",
    "20261007010000_l02_learning_content.sql",
    "20261008000000_l02_number_page_four.sql",
    "20261007020000_l02_lesson_states.sql",
    "20261009000000_l02_model_spelling.sql",
    "20261009010000_l02_status_phrases.sql",
    "20261012010000_l02_familienstand_learning.sql",
    "20261012030000_l02_familienstand_image_matching.sql",
    "20261009030000_a13_lessons.sql",
    "20261009040000_a13_lesson_outlines.sql",
    "20261010000000_l13_learning_content.sql",
    "20261010010000_l13_image_learning_state.sql",
    "20261010020000_l13_verb_adjective_grammar.sql",
    "20261010030000_l13_grammar_card_split.sql",
    "20261010040000_l13_verb_learning_state.sql",
    "20261011020000_l01_verb_learning_notes.sql",
    "20261011030000_l04_vocabulary_categories.sql",
    "20261012000000_l03_l12_vocabulary_image_states.sql",
    "20261012020000_l03_family_plural_learning.sql",
    "20261012040000_a13_l14_l15_content.sql",
    "20261012050000_a13_l14_l15_states.sql",
    "20261013010000_l10_transport_vocabulary.sql",
    "20261013020000_l10_vocabulary_groups.sql",
    "20261013030000_l10_fahrplaene_vocabulary.sql",
    "20261013040000_l10_archive_bahn.sql",
    "20261013050000_l10_ankunft_meaning.sql",
    "20261014010000_l05_materialien_farben.sql",
    "20261014090000_l14_place_matching.sql",
    "20261014100000_l14_visual_vocabulary.sql",
    "20261014110000_l05_visual_refresh.sql",
    "20261014120000_grammar_discovery_states.sql",
    "20261017000000_course_learning_state_keys.sql",
    "20261018000000_l14_phrase_learning_state.sql",
    "20261019000000_l14_position_quiz_state.sql",
    "20261019010000_l14_position_quiz_cat_state.sql",
    "20261022000000_practice_account_sessions.sql",
    "20261022010000_vocabulary_practice_banks.sql",
    "20261022020000_vocabulary_session_validation.sql",
    "20261022030000_phrase_practice.sql",
    "20261022040000_phrase_pathway.sql",
    "20261022050000_phrase_topic_sequence.sql",
    "20261024000000_l14_phrase_practice_state.sql",
    "20261024010000_l14_vocabulary_practice_state.sql",
    "20261024020000_l13_vocabulary_challenge_state.sql",
    "20261025000000_optional_practice_confidence.sql",
    "20261026000000_l14_phrase_sessions.sql",
    "20261028010000_l13_phrase_variants.sql",
    "20261028020000_l14_phrase_variants.sql",
    "20261029000000_grammar_practice_validation.sql",
    "20261030000000_a11_vocabulary_practice.sql",
    "20261030010000_a11_grammar_practice.sql",
    "20261030020000_a11_phrase_practice.sql",
    "20261031000000_repair_incomplete_practice_cursor.sql",
    "20261031010000_restore_lesson_state_keys.sql",
    "20261101000000_dual_vocabulary_meaning.sql",
    "20261109000000_release_course_lesson_states.sql",
    "20261109001000_a13_release_course_catalog.sql",
    "20261109002000_release_shared_practice.sql",
    "20261109003000_release_health.sql",
    "20261110000000_release_practice_progression.sql",
    "20261110001000_release_practice_extension_catalog.sql",
    "20261111000000_phrase_practice_progression.sql",
    "20261111001000_phrase_practice_extension_catalog.sql",
    "20261112000000_exercise_issue_reports.sql",
    "20261125000000_l15_grammar_learning_catalog.sql",
    "20261125001000_l15_grammar_learning_state.sql",
  ])
    await db.exec(
      await readFile(
        new URL("../supabase/migrations/" + file, import.meta.url),
        "utf8"
      )
    );
  // Additive migrations must be safe to re-run after partial SQL Editor runs.
  await db.exec(
    await readFile(
      new URL(
        "../supabase/migrations/20261025000000_optional_practice_confidence.sql",
        import.meta.url
      ),
      "utf8"
    )
  );
  await db.exec(
    await readFile(
      new URL(
        "../supabase/migrations/20261031000000_repair_incomplete_practice_cursor.sql",
        import.meta.url
      ),
      "utf8"
    )
  );
  // Legacy idempotence checks replace this RPC, so restore its newest overlay last.
  await db.exec(
    await readFile(
      new URL(
        "../supabase/migrations/20261109002000_release_shared_practice.sql",
        import.meta.url
      ),
      "utf8"
    )
  );
  await db.exec(await readFile(new URL("../supabase/migrations/20261111000000_phrase_practice_progression.sql", import.meta.url), "utf8"));
  if (process.env.NEXT_PUBLIC_A14_VOCABULARY === "true") {
    for (const file of ["20261217000000_a14_vocabulary.sql", "20261217001000_a14_catalog.sql", "20261219001000_a14_grammar_learn.sql"]) {
      await db.exec(await readFile(new URL("../supabase/migrations/" + file, import.meta.url), "utf8"));
    }
  }
  await db.exec(
    `set role authenticated; set request.jwt.claim.sub='${userId}';`
  );
  return db;
}
export async function action(db, action, payload) {
  await db.query("select public.learning_action($1,$2::jsonb)", [
    action,
    JSON.stringify(payload),
  ]);
}
if (process.argv[1]?.endsWith("learning-database.mjs")) {
  const db = await createDatabase();
  const sessionId = "33333333-3333-4333-8333-333333333333";
  const question = {
    item: { id: "noun" },
    answer: "der Tisch",
    mode: "typing",
  };
  await assert.rejects(
    action(db, "start", {
      sessionId,
      title: "test",
      origin: "/practice",
      questions: [question],
    })
  );
  assert.equal(
    (await db.query("select * from practice_sessions")).rows.length,
    0,
    "unseen start rolls back whole session"
  );
  await action(db, "expose", { itemId: "noun" });
  await action(db, "expose", { itemId: "noun" });
  assert.equal((await db.query("select * from item_exposures")).rows.length, 1);
  await action(db, "start", {
    sessionId,
    title: "test",
    origin: "/practice",
    questions: [question],
  });
  await assert.rejects(action(db, "advance", { sessionId, position: 0 }));
  const attempt = {
    sessionId,
    position: 0,
    input: "der Tisch",
    correct: true,
    evidence: [
      { dimension: "article", correct: true },
      { dimension: "spelling", correct: true },
    ],
  };
  await assert.rejects(
    action(db, "submit", {
      ...attempt,
      evidence: [{ dimension: "unsupported", correct: false }],
    })
  );
  assert.equal(
    (await db.query("select * from learning_attempts")).rows.length,
    0,
    "evidence failure rolls back attempt"
  );
  await action(db, "submit", attempt);
  await action(db, "submit", { ...attempt, correct: false });
  assert.equal(
    (await db.query("select * from learning_attempts")).rows.length,
    1,
    "duplicate submission is idempotent"
  );
  const pendingRow = (await db.query("select * from learning_attempts"))
    .rows[0];
  assert.equal(pendingRow.correct, true);
  assert.equal(pendingRow.confidence, null, "missing confidence remains unknown");
  assert.equal(pendingRow.response_ms, 0, "legacy field uses neutral default");
  let knowledge = (await db.query("select * from knowledge_state")).rows[0];
  assert.equal(
    knowledge.attempts,
    1,
    "checked answer counts without confidence"
  );
  assert.equal(knowledge.correct, 1, "checked correct counts immediately");
  await action(db, "advance", { sessionId, position: 0 });
  await action(db, "confidence", {
    sessionId,
    position: 0,
    confidence: "easy",
  });
  knowledge = (await db.query("select * from knowledge_state")).rows[0];
  assert.equal(knowledge.attempts, 1, "easy completes the attempt");
  assert.equal(knowledge.correct, 1);
  await action(db, "advance", { sessionId, position: 0 });
  await action(db, "advance", { sessionId, position: 0 });
  assert.equal(
    (await db.query("select * from practice_sessions")).rows[0].position,
    1
  );
  for (const [nextSession, confidence] of [
    ["44444444-4444-4444-8444-444444444444", "thought"],
    ["55555555-5555-4555-8555-555555555555", "guess"],
  ]) {
    await action(db, "start", {
      sessionId: nextSession,
      title: "confidence test",
      origin: "/practice",
      questions: [question],
    });
    await action(db, "submit", { ...attempt, sessionId: nextSession });
    assert.equal(
      (await db.query("select * from knowledge_state")).rows[0].attempts,
      2 + (confidence === "thought" ? 0 : 1),
      "checked answer counts before optional confidence"
    );
    await action(db, "confidence", {
      sessionId: nextSession,
      position: 0,
      confidence,
    });
    const saved = (
      await db.query(
        "select confidence from learning_attempts where session_id=$1",
        [nextSession]
      )
    ).rows[0];
    assert.equal(
      saved.confidence,
      confidence,
      `${confidence} completes attempt`
    );
    await action(db, "advance", { sessionId: nextSession, position: 0 });
  }
  const wrongSession = "66666666-6666-4666-8666-666666666666";
  await action(db, "start", {
    sessionId: wrongSession,
    title: "wrong answer test",
    origin: "/practice",
    questions: [question],
  });
  await action(db, "submit", {
    ...attempt,
    sessionId: wrongSession,
    correct: false,
    evidence: [
      { dimension: "article", correct: false },
      { dimension: "spelling", correct: false },
    ],
  });
  knowledge = (await db.query("select * from knowledge_state")).rows[0];
  assert.equal(knowledge.attempts, 4);
  assert.equal(knowledge.correct, 3);
  assert.equal(
    knowledge.errors,
    2,
    "wrong attempt evidence is counted immediately"
  );
  await action(db, "advance", { sessionId: wrongSession, position: 0 });
  assert.equal(
    (
      await db.query(
        "select confidence from learning_attempts where session_id=$1",
        [wrongSession]
      )
    ).rows[0].confidence,
    null,
    "wrong attempt completes without confidence"
  );
  await assert.rejects(db.query("delete from learning_attempts"));
  await db.exec(
    "set request.jwt.claim.sub='22222222-2222-4222-8222-222222222222'"
  );
  for (const table of [
    "item_exposures",
    "practice_sessions",
    "session_items",
    "learning_attempts",
    "attempt_evidence",
    "knowledge_state",
  ])
    assert.equal(
      (await db.query("select * from " + table)).rows.length,
      0,
      "RLS " + table
    );
  await assert.rejects(action(db, "submit", attempt));
  await db.close();
  console.log(
    "PASS: migration, learned boundary, atomicity, deduplication, pending/completed attempts, no response-time input, derived knowledge and RLS"
  );
}
