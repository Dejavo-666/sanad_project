# Guide engine: complete project plans

Depends on: 10-identification, 13-safety-claims

## Goal
Produce a complete, checked guide for the confirmed product: overview, tools, materials, preparation, steps, problems and final tests, with sources, and no unproven specification.

## Files
`src/modules/guides/{service,types,prompts,jobs,checks,compose,reuse,user-data}.ts`, `src/app/api/projects/[id]/guides/route.ts`, `tests/fixtures/ai/guide.*.json`, `tests/unit/guides/*`, `messages/{en,ar}/guides.json`. No screen except a plain result page at `(app)/projects/[id]/guide-preview`, available only in test mode (as `/design` is); task 15 builds the real one.

## Approach
1. `requestGuide(userId, projectId)` requires: a confirmed identification, or a project kind of build, grow or create with enough description; a risk assessment; `isSafetyConfirmed` for `high`. Otherwise `conflict` with a code saying which is missing. Job `guides.generate`, dedupe key = project id.
2. Documents: until task 12 is merged, use all linked, ready documents. Read them through one function in this module, `documentsForGuide(projectId)`, which uses `getUsableDocuments` from `@/modules/manual-search/service` if that file exists in your copy; otherwise leave a comment for task 15 to switch it.
3. Stages with progress: plan, facts, write, check, save.
   - **Plan** (`guide.plan`, main): list of steps (4-25) with title, goal, components touched; a list of `topics` whose values are needed (torque, sizes, capacities); tools by purpose. Input: product, project, measurements, risk, country, units, experience, and the 12 best passages.
   - **Facts**: `extractFacts(project, topics)`, then `listFacts` verified plus facts the user measured.
   - **Write** (`guide.write`, main): in up to 4 calls to stay within size and quality: (a) overview, preparation, emergency; (b) tools and materials; (c) steps, at most 8 in each call, with the plan and earlier step titles given; (d) troubleshooting and final check. Verified facts are given as `{{fact:ID}}` with name and value, and the model must write the token instead of the number.
   - **Check**: step 5 below. **Save**: new version, `ready`, set as `projects.active_guide_id`, log event.
4. Writing rules in the prompt: the reader has never done this; one action per instruction; say where the part is, how to recognise it, what to check first, which way to turn it and what it should feel or look like; no "remove the component" without how; every step names its tools by key, how to see that it is done, mistakes, what may go wrong and whether to stop; at least 6 troubleshooting entries, common ones first, at least 2 uncommon; explain each tool's use, why it is needed, alternatives and what to look for when buying; quantities in the materials with the calculation or reason; region and units respected; local names with the original in brackets. When a needed value has no verified fact, write what to look up and where.
5. `checks.ts`, plain code:
   - references: every `toolKeys`, `materialKeys` and `factIds` exists; every `{{fact:ID}}` is a verified fact of this project; every tool is used in a step or marked optional; step keys unique; at least 4 steps (not for `professional_only`).
   - `scanClaims` on every text field including tool sizes and material specifications, with `factsToAllowed`, measurements and the user's own numbers. Fields with hits are sent back once (`guide.repair`, only those fields); remaining hits are masked.
   - vague wording: instructions matching short patterns such as "remove the {x}." under 40 characters, or "connect the pipe", in both languages, are sent back once.
   - safety: for `caution` and above, a step that isolates energy or water must come before the first hands-on step whenever the risk rules require it; if missing, it is inserted from the rule's requirement text.
   - `professional_only`: steps may only have the kinds understand, make safe, prepare, ask; add an optional `kind` to the step type and check it. No disassembly, connection or adjustment.
   - result saved in `guides.checks`: counts, masked fields, missing values, documents used.
6. `trust` of the guide: `general_ai`, always, unless a reviewer approves it later. Single facts keep their own label. `sources` is built by code from facts and passages used, never by the AI.
7. A product confirmed with doubt gives a general guide: no facts from model-specific documents, and the first limitation says why.
8. If a call fails twice, the guide is `failed` with the stage named, and can be started again using the finished stages (keep intermediate results in the job payload or `checks`).
9. Places for the shared fix library (task 29 fills them; here they stay empty lists): `reuse.ts` exports `guideReuseProviders: ReuseProvider[]` and `guideReadyListeners: ((guideId: string) => Promise<void>)[]`.
   `ReuseProvider = { key: string; find(ctx, projectId): Promise<ReuseCandidate | null>; adapt(ctx, projectId, c: ReuseCandidate): Promise<GuideContent> }`, `ReuseCandidate = { fixId: string; score: number; label: 'same_model' | 'same_type' }`.
   In `guides.generate`, after the documents and before **Plan**: ask each provider's `find`; for the first candidate, run `adapt`, then the **Check** stage exactly as for a new guide (repair and masking included), then **Save** with `checks.reusedFrom = { fixId, label }`. If `adapt` throws, or checks still fail after the repair, write `checks.reuseFailed` and continue with the normal Plan and Write stages. `requestGuide(userId, projectId, { fresh?: boolean })`: `fresh` skips the providers ("Write a fresh guide instead"). After every save with status `ready`, call each listener; a listener error is logged and never fails the guide.
10. Language: the user's. `compose.ts` gives helpers for the screens: `resolveTokens(text, facts)` to parts (text, fact, check), `getActiveGuide(userId, projectId)`.

## Interfaces
Provides `GuideContent` exactly as in the plan (plus step `kind`), `guideReuseProviders`, `guideReadyListeners`, `ReuseProvider`, `requestGuide`, `getActiveGuide`, `resolveTokens`, `saveGuideVersion(projectId, content, reason)`.

## Done when
- The standard check passes.
- Tests prove with scripted answers: a full guide passes every check; a guide with an invented "45 Nm" comes out repaired or masked; a false fact id is caught; a gas job has no hands-on step even if the AI writes one; a missing isolation step is inserted; generation is refused before confirmation and before the safety boxes; a failure in stage (c) can be resumed without repeating (a) and (b); another user is refused.
- Tests also prove, with a fake provider registered in the test: a reused fix goes through the same checks (an invented value in it is masked) and is saved with `reusedFrom`; a provider whose `adapt` throws falls back to a new guide; `fresh` skips providers; a listener that throws does not fail the guide.
- Five full scripted fixtures, one per launch industry, in both languages where useful, are valid `GuideContent` (used by tasks 15-18).
- Live check if `.env` has a key (at most $0.50): "replace a leaking kitchen tap", general, English. The supervisor reads the whole guide for correctness, missing steps and vague wording, and reports time and cost.

## Out of scope
The real project screen, images, progress, translation.
