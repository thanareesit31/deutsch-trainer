---
name: deutsch-trainer
description: Continue work on Deutsch mit Sun (deutsch-trainer-next) using the user's recorded lesson, UI, artwork, and rollout decisions. Use for lesson design, fixes, testing, release checks, and resuming work on lessons 15–24 from the project conversation.
---

# Deutsch mit Sun

Read [the conversation decisions](references/conversation-decisions.md) for the affected lesson and [the handoff](references/handoff.md) for the last known work and open checks. The decisions record paraphrases the conversation without copying account identifiers or credentials.

Use the repository's AGENTS.md and product standards for current requirements. Verify the current branch, routes, metadata and release state before treating a historical decision or screenshot as current behavior. Apply design-adaptive-learning for lesson revisions and the sentence and Practice standards when relevant.

When continuing work:

- Identify the learner's actual entry route and whether they are testing locally or using the hosted app. Follow the user's current release instruction for the specific change.
- Use the existing pattern from the approved lesson or screenshot. Preserve assessment and account history when editing presentation. For grammar lessons, use the [teaching sequence and page layout](references/conversation-decisions.md#รูปแบบหน้าสอนและลำดับการเรียนไวยากรณ์) when designing explanations, visuals, and navigation.
- Keep source records in project metadata. Use the approved artwork style and check that each picture fits its particular teaching context.
- Recheck the ordinary-account route and saved progress when confirming a release. Report implementation, local verification and hosted deployment separately.
- Follow the repository's Git-only production workflow. Vercel deploys the reviewed commit pushed to `origin/master` when release is authorized. Verify the deployed Git SHA.
- Record further durable decisions in the references and update the applicable product documentation when behavior changes.
