# L16 grammar five-card presentation and assessment plan

3 December 2026. This change splits the existing single temporal-prepositions teaching card into four focused examples and a combined summary. The internal source and authoring inventory remains `docs/lesson-preparation/l16-content.json`; no source label appears in learner UI. The existing scored bank and historical IDs are unchanged.

| Card | Taught idea | Existing target and evidence |
| --- | --- | --- |
| 1 | `in + duration`: forward from now | `L16-temporale-praepositionen`; viewing is presentation only |
| 2 | `vor + duration`: backward from now | Same target; viewing is presentation only |
| 3 | `vor + event`: before the named event | Same target; viewing is presentation only |
| 4 | `nach + event`: after the named event | Same target; viewing is presentation only |
| 5 | Compare all four uses and shared Dativ forms | Completing the summary records the existing learned ID `L16-temporale-praepositionen` |

The account checkpoint `deutsch-trainer-release-course-v1-L16-grammar` stores the contiguous completed-card prefix in `guidedL16`. The merge keeps the longer prefix across devices. Old checkpoints without this field start the new explanation sequence without deleting `learned`, an active draft, or past attempts. A previously learned umbrella target remains eligible for Practice; presentation does not revoke it.

The existing scored tasks remain bound to their current IDs, versions, target, subskills, difficulty rationale, assistance and accepted answers. `A13-L16-TEMPORALE-PRAEPOSITIONEN-001-PREP3` through `005-PREP3` distinguish temporal relation and declarative word order; `A13-L16-DATIV-PREP-001` and existing extension tasks distinguish temporal Dativ and bounded production where registered. Their `requiredCardIds` still point to the original umbrella ID. No card view is scored; the first actual Practice response flows through the existing `gradeReleaseTask` and account attempt history, then through the existing practice selector. This does not add an independent proficiency claim or change next-task policy.

Verification scope: five-card entry and sequential unlock, focused model and summary content, reload and account persistence, merge of concurrent progress, old learned status and pending answers, and unchanged Practice entry. Actual deployment must be reported separately from local verification.
