# AI expert conversation

Depends on: 07-projects-home

## Goal
A conversation screen where a beginner can type, speak, or send photos, documents and video, and gets a clear, checked answer that asks for missing evidence instead of guessing.

## Files
`src/modules/expert/{service,types,prompts,jobs,user-data}.ts`, `src/modules/expert/components/{ConversationList,MessageList,AnswerCard,Composer,VoiceButton,SpeakButton}.tsx`, `src/modules/claims/{scan,units}.ts`, `src/app/api/conversations/**`, `src/app/api/voice/{transcribe,speak}/route.ts`, pages `(app)/expert` and `(app)/expert/[id]`, `messages/{en,ar}/{expert,claims}.json`, expert line in `nav.ts`, `tests/fixtures/ai/expert.answer.json`, `tests/unit/{expert,claims}/*`, `tests/e2e/expert.spec.ts`.

## Approach
1. Sending a message stores it, then starts job `expert.answer` (dedupe key = message id). One unfinished answer per conversation; a second message meanwhile is `conflict`. Limit: 30 messages per hour per user. Text up to 4,000 characters, up to 6 files.
2. Answer schema (`types.ts`):
```ts
{ answer: string,                       // RichText
  nextStep: string,                     // the single most useful thing to do now
  identified: { name: string, confidence: number, basis: string }[],   // max 3
  askFor: { what: string, why: string, how: 'photo'|'measurement'|'text' }[],   // max 2
  safety: { level: RiskLevel, message: string, stopNow: boolean },
  suggestProject: { title: string, kind: ProjectKind, categorySlug: string } | null,
  followUps: string[] }                 // max 3
```
3. Prompt (`prompts.ts`) starts with the shared lines and adds: you help a beginner in {country, city}, units {units}, experience {level}; identify before instructing; if the exact product matters and is not known, ask for at most two things, the most useful first; give no product-specific numbers; explain how to find the right value in the manual or on the label; for danger (smell of gas, sparks, hot or swollen battery, raised vehicle, water near electricity, carbon monoxide signs) put the stop instruction first and set `stopNow`.
4. Context sent: the project summary if linked (title, goal, status), the last 12 messages (older ones shortened to a stored summary created by the lite model once there are more than 20), and files of the last 3 user messages. Earlier files are only named.
5. `scanClaims` (signature in the plan). It finds a number next to a critical unit, or a critical pattern, in both languages and with Arabic-Indic digits:
   - units by kind: torque (Nm, N·m, kgf·m, ft-lb, in-lb, نيوتن متر), pressure (bar, psi, kPa, MPa, بار), electrical (V, A, mA, W, kW, Ω, Ah, mm² and cable gauge, فولت, أمبير, واط), dimension of threads and fasteners (M8, M10x1.25, 1/2" BSP, NPT, spanner or socket size), clearance and wear (0.x mm; a mm value near "gap", "clearance", "thickness"), pipe size (DN, PN, inch pipe), fluid amount (litres or ml near oil, coolant, refrigerant, fluid; grams near refrigerant), chemical dose (per litre, per hectare, per dunum), temperature (°C, °F). A temperature in food or plant care is also critical.
   - not critical: time, money, counts, percentages of confidence, ages, distances over 1 metre, step numbers.
   - `units.ts`: unit aliases, conversion, and `sameValue(a, b)` with a 1% tolerance after conversion. A number in `allowed` with an equal value is not a hit. A range needs both ends allowed.
   `maskClaims` replaces each hit's number and unit with `{{check}}`, which `RichText` shows as a small marker, "check the manual", with an explanation.
6. After the AI answers: `allowed` = numbers the user typed in this conversation. Scan `answer`, `nextStep` and `followUps`. With hits: one rewrite request naming them; hits that remain are masked. Store `checks: { hits, rewritten, masked }` with the message.
7. Every answer shows the `general_ai` trust label. `AnswerCard` order: stop or safety notice, next step (action colour), answer, identified with `Confidence`, "Send me" buttons that open the camera or a measurement field, follow-up buttons that send themselves, "Make this a project" (creates the project and links this conversation and its photos), read aloud.
8. Voice in: `MediaRecorder` (choose the first supported of webm/opus, mp4, ogg), up to 120 seconds, level indicator, then upload and `POST voice/transcribe { uploadId }`; the text appears in the box to be checked before sending. The recording is deleted after transcription. No microphone permission: explain how to allow it.
9. Voice out: the browser's `speechSynthesis` when it has a voice for the language, otherwise `POST voice/speak` (text up to 1,500 characters, result kept by hash of text and language in storage for that user). Play, pause, stop. `{{check}}` is read as "check the manual".
10. Waiting shows stages (looking at your photos, thinking, checking the answer). A failed answer keeps the message and offers "Try again". Without AI, the composer is replaced by the reason from `aiStatus`.

## How you work in this round

You cannot run any command, not even `git status`, `npm` or a test. Trying one ends your run at once and loses your work. Read files, write files, and finish by writing both hand-off files. The supervisor runs every check afterwards and gives you the exact errors.

## Interfaces
Provides `scanClaims`, `maskClaims`, `sameValue`, `convert`, `getConversationContext(userId, conversationId)`, `AnswerCard`, `Composer`, `VoiceButton`, `SpeakButton` for the live assistant (task 17).

## Done when
- The standard check and `npm run e2e` pass.
- `scanClaims` tests: at least 60 sentences, half Arabic, including "شد البرغي بعزم ٢٥ نيوتن متر", "M8 bolt at 25 Nm", "25 N·m (18 ft-lb)", "wait 10 minutes", "2 people", "use a 13 mm socket", "230 V", "step 3", "20 m of pipe", "PN16 DN25", "0.7 mm gap". The non-critical ones give no hit, and allowed values in other units are accepted.
- Tests prove: an invented torque in a scripted answer is rewritten or masked, never shown; instructions inside a user's document do not appear in the system part of the request; user B cannot read or write user A's conversation; only one answer at a time; the recording is deleted.
- Browser test in both languages: ask with a photo, receive the answer, reload during the wait and still receive it, turn it into a project.
- Live check if `.env` has a key (at most $0.10): one question with a photo in Arabic. The answer is in Arabic, sensible, and asks for evidence when the model is unclear.

## Out of scope
Formal identification with confirmation (10), manuals (11, 12), step-aware help (17).
