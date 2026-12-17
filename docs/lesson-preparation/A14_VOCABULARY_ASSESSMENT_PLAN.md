# A1.4 vocabulary assessment plan: L19–L24

Updated 17 December 2026. Six vocabulary lessons use the 144 stable target IDs in `a14-vocabulary-inventory.tsv`. Both catalog migrations are applied. The level is enabled by default with the release courses.

## Scope and source

The six lessons follow the same Momente A1.2 course book used for L13–L18. The publisher glossary and page ranges are recorded in `a14-vocabulary-sources.json`. The inventory selects 24 central words or expressions for each lesson and authors Thai meanings by topic. It does not represent every entry in the book's glossary. The inventory stays outside learner-facing UI until images, audio, tasks, account evidence and route checks are complete.

## Target and subskill mapping

Each row has one stable target ID. That ID is the learned prerequisite for its own tasks. The rows are the explicit mapping for meaning and, where applicable, noun Artikel and spelling. Contextual-use tasks require a sentence-specific meaning and must be authored separately. `—` in the plural column means no ordinary plural is taught for that target or the row is not a noun; it must never be graded as a plural answer.

| Target scope | Learn content | Scored response planned | Difficulty and help | Distinguishable evidence |
| --- | --- | --- | --- | --- |
| All L19-V001–L24-V024 | German headword, Thai meaning, accurate scene, audio | Three-way Thai meaning choice | Supported recognition with one unambiguous image; Thai alternatives from the lesson | Meaning only; viewing or matching does not prove spelling |
| Rows with `kind=noun` | Visible Artikel and noun together | Independent Artikel selection and noun-only spelling as separate responses | Artikel answer hidden for an Artikel task; spelling shows supplied Artikel | Artikel versus spelling remain separate |
| Verbs, adjectives, adverbs, chunks | Image, German headword and optional cue | Spelling from Thai meaning | Assistance is meaning/context or a model sentence; record whether used | Spelling versus contextual use remain separate |

No target can enter Practice before its Learn exposure has been saved for the authenticated learner. A correct recognition answer in one context cannot promote a target to productive use. Existing L01–L18 IDs and account answers must remain untouched.

## Planned progression by evidence

| Subskill | Initial state | Supported task | Next task after independent evidence | Review |
| --- | --- | --- | --- | --- |
| Meaning | Unknown | Clear picture and plausible taught distractors | New context without the original picture | Revisit incorrect or old evidence, without relabeling it as spelling ability |
| Artikel | Unknown for nouns | Noun meaning supplied; Artikel answer neutral until checked | Different noun context without color cue | Revisit only Artikel difficulty; preserve correct meaning evidence |
| Spelling | Unknown | Supplied Artikel and an image/context | Less-supported spelling in another context | Misspelling selects supported spelling, not another easy picture match |
| Contextual use | Unknown | Sentence with a bounded choice | New sentence with fewer cues | Missing or wrong contextual evidence remains separate from meaning |

The table describes longer-term progression. Only stage 0 is available. Context transfer and independent production are unassessed.

## Learn → evidence → next task trace

| Link | Local implementation |
| --- | --- |
| Learn | Successful image match → release state learned array keyed by account, lesson and skill. |
| Response | Target ID plus -word_meaning, -noun_article for 79 nouns, or -word_spelling. Version 1 uses the shared grader. |
| Storage | The generated catalog binds 367 tasks to prerequisites. Session sync persists drafts, first responses and assistance. |
| Selection | Shared release selector uses learned IDs and first attempts per target and subskill, including assistance and review timing. Each task has one lexical context. |
| Verification | tests/a14-vocabulary.ts checks eligibility and grading. tests/a14-database.mjs checks local registration, draft recovery, scoring and RLS. Hosted transaction checks passed for all six lessons with temporary account data rolled back. |

## Visual and content gate

The A1.4 illustrations use the detailed anime style and warm lighting established in Lesson 1. The artwork revision uses the existing learning targets, assessment bindings, and account state.

Every target needs an original or approved project image. Use clear raster pictures with the complete subject visible in the shared 3:2 frame. Do not use a generic icon, copied book page, Thai answer label, or image implying facts absent from the prompt. Abstract words may need a short context sentence alongside the picture so the answer does not require guessing. Standalone nouns always display their Artikel with the shared gender color system. The source metadata above is internal only.

## Local review

Run from the repository root with the prepared media in place. Rebuild the JSON before the SQL catalog if the inventory changes. Keep published question versions immutable.

```sh
node scripts/build-a14.mjs
node_modules/.bin/tsx scripts/build-a14-catalog.ts
NEXT_PUBLIC_A14_VOCABULARY=true node_modules/.bin/tsx tests/a14-vocabulary.ts
node tests/a14-database.mjs
NEXT_PUBLIC_A14_VOCABULARY=true TEST_WORKSPACE_PORT=3004 TEST_WORKSPACE_API_PORT=54331 TEST_WORKSPACE_WEBPACK=1 bash scripts/start-test-workspace.sh
```

Run `node tests/a14-browser.mjs` with Node 20.20 or later and Chrome on macOS. The mobile test uses simulated ordinary authentication in the local workspace, matches the first card in each lesson, verifies reload and requests its audio. Use the other test login for manual review. The workspace has separate recovery data. Apply both dated migrations before rollout. NEXT_PUBLIC_A14_VOCABULARY=false hides the level.
