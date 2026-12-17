# Task 08-ai-expert Report

## Summary
Built the complete AI expert conversation feature (claims scanner and unit conversion, expert conversation service and background answer job, voice input transcription and voice output speech synthesis with per-user caching, bilingual English/Arabic UI and API routes, navigation enablement, and full unit and E2E test suites). Every AI answer is checked against user-supplied numbers, rewritten once if unverified specifications appear, and masked with `{{check}}` markers if any remain, while showing the `general_ai` trust label and clear safety notices. Because shell commands are disabled in this worker run, all verification commands are listed under **Checks not run** for the supervisor to execute.

## Steps carried out

1. **Claims unit conversion and bilingual claim scanner (`src/modules/claims/{units,scan}.ts`)**
   - Built pure, browser-and-server-safe unit normalization, conversion (`convert`), and 1% tolerance comparison (`sameValue`) covering torque, pressure, electrical (V, A, mA, W, kW, Ω, Ah, mm², AWG), fastener/thread sizes (`M8`, `M10x1.25`, `BSP`, `NPT`, socket/spanner sizes), clearance/wear (`0.x mm` and context-based `mm`/`µm`/`mil`), pipe sizes (`DN`, `PN`, inch/mm pipe), fluid/refrigerant quantities, chemical doses (per litre, per hectare, per dunum, per m², ppm), and temperature (`°C`, `°F`, `K`).
   - Implemented `scanClaims`, `maskClaims`, and `extractAllowedNumbers` supporting both English and Arabic (including Arabic-Indic digits `٠-٩`, Arabic decimal separator `٫`, Arabic diacritics/prefixes, ranges requiring both ends allowed, skipping `{{fact:...}}` and `{{check}}` tokens, and ignoring non-critical numbers such as time, money, counts, confidence percentages, ages, step numbers, and distances over 1 metre).

2. **Expert types, prompts, service, jobs, HTTP handlers, and user-data lifecycle (`src/modules/expert/{types,prompts,service,jobs,http,user-data}.ts`)**
   - Defined `expertAnswerSchema` and all API/job Zod schemas in `types.ts` with limits (4,000 chars, 6 files, 30 messages/hour, 1,500 chars for speech synthesis).
   - Built `prompts.ts` starting from `buildSharedSystemPrompt`, adding user location/units/experience, identify-before-instructing, asking for at most 2 missing evidence items, forbidding unverified numbers, and prioritizing immediate danger stop instructions (`stopNow`). All user text, filenames, project summaries, and uploaded documents are passed strictly in `parts`, never in `system`.
   - Implemented `service.ts` with:
     - Conversation CRUD with strict `userId` ownership filtering (404 for other users).
     - `sendMessage` and `retryMessage` enforcing AI availability (`aiStatus`), single unfinished answer per conversation (`conflict` 409), 30 messages/hour rate limit, file ownership checks, and `expert.answer` job enqueueing with `dedupeKey = messageId`.
     - `getConversationContext(userId, conversationId)` (exported for task 17) returning linked project summary, stored summary of older messages (generated via `tier: 'lite'` once there are more than 20 messages and saved as a `role: 'system'` message), last 12 messages, files of the last 3 user messages (with earlier files named only), and allowed numbers typed by the user.
     - `runExpertAnswerJob` reporting progress stages (`lookingAtFiles`/`readingHistory`, `thinking`, `checkingAnswer`, `done`), running `scanClaims` on `answer`, `nextStep`, and `followUps`, attempting one rewrite (`expert.rewrite`) on hits, masking any remaining hits with `{{check}}`, and storing `trust: 'general_ai'` and `checks: { hits, rewritten, masked }`.
     - `promoteConversationToProject` creating a project via `projects/service.ts`, attaching all conversation uploads, and linking `conversations.projectId`.
     - `transcribeVoiceUpload` transcribing an audio upload and always deleting the temporary recording from both DB and storage in a `finally` block.
     - `synthesizeSpeech` replacing `{{check}}` with the localized `"check the manual"` phrase and caching audio by SHA-256 hash of language + text in per-user storage tracked by a manifest so account deletion removes all cached speech files.
   - Replaced stubs in `jobs.ts` (registering `expert.answer`) and `user-data.ts` (registering conversation export and cached TTS + rate-limit cleanup on account deletion).

3. **API routes (`src/app/api/conversations/**`, `src/app/api/voice/{transcribe,speak}/route.ts`)**
   - Added `GET`/`POST /api/conversations`, `GET`/`PATCH`/`DELETE /api/conversations/[id]`, `POST /api/conversations/[id]/messages`, `POST /api/conversations/[id]/retry`, `POST /api/conversations/[id]/project`, `POST /api/voice/transcribe`, and `POST /api/voice/speak`, all wrapped with `apiRoute`.

4. **Messages and navigation (`messages/{en,ar}/{claims,expert}.json`, `src/config/nav.ts`)**
   - Added matching English and Modern Standard Arabic message catalogues for `claims` and `expert` with identical keys and ICU placeholders.
   - Switched `expert` to `enabled: true` in `src/config/nav.ts`.

5. **Expert UI components and App Router pages (`src/modules/expert/components/*`, `src/app/[locale]/(app)/expert/**`)**
   - Built `AnswerCard` in the required order: `general_ai` trust badge + risk badge, stop/safety notice, action-coloured next step, `RichText` answer with interactive `{{check}}` ("check the manual") markers, identified items with `Confidence`, "Send me" buttons opening camera/photo picker, measurement panel, or text reply, self-sending follow-up buttons, "Make this a project" button (or link to linked project), and `SpeakButton`.
   - Built `VoiceButton` (`MediaRecorder` choosing the first supported of `audio/webm;codecs=opus`, `audio/mp4`, `audio/ogg`, 120s max timer, live Web Audio level meter, upload with `intent: 'audio'`, transcription into the composer box for review, and clear microphone-permission guidance).
   - Built `SpeakButton` (uses browser `speechSynthesis` when a voice exists for the locale, otherwise calls `POST /api/voice/speak`, with play, pause/resume, stop, and `{{check}}` spoken as `"check the manual"` / `"راجع الدليل"`).
   - Built `Composer` (replaces itself with the `aiStatus` reason when AI is unavailable, supports up to 6 files and 4,000 characters, inline measurement entry, photo trigger, and voice input), `MessageList`, `ConversationList`, `ExpertWorkspace` (with `useJob` polling, stage progress, reload persistence, and failed-job retry), and pages `(app)/expert` and `(app)/expert/[id]` with `export const dynamic = 'force-dynamic'`.

6. **Fixtures and tests (`tests/fixtures/ai/expert.answer.json`, `tests/unit/{claims,expert}/*`, `tests/unit/accounts/account-lifecycle.test.ts`, `tests/e2e/expert.spec.ts`)**
   - Added clean scripted fixture `tests/fixtures/ai/expert.answer.json`.
   - Added `tests/unit/claims/units.test.ts` and `tests/unit/claims/scan.test.ts` covering 68 sentences (34 English, 34 Arabic) including every sentence required by the brief, plus conversion tolerance, range rules, `{{fact:...}}` skipping, and `maskClaims`.
   - Added `tests/unit/expert/service.test.ts` and `tests/unit/expert/http.test.ts` proving torque rewrite/masking, prompt-injection isolation, user B 404 isolation, single unfinished answer conflict, rate/size limits, context windowing/summarization, recording deletion after transcription, speech caching, project promotion, and retry after failure.
   - Updated `tests/unit/accounts/account-lifecycle.test.ts` to seed and verify full deletion of expert conversations, messages, rate-limit keys, and cached TTS files.
   - Added `tests/e2e/expert.spec.ts` testing English and Arabic flows: ask with a photo, reload during the waiting stage and still receive the answer, verify trust label and AnswerCard sections, turn it into a project, and verify accessibility and zero horizontal overflow.

## Checks run
None — shell command execution is disallowed by this run's limits (`# LIMITS FOR THIS RUN`).

## Checks not run
Please run the following checks in `projects/sanad/product`:
1. `npm ci --ignore-scripts`
2. `npm run check` (`next typegen && tsc --noEmit`, `eslint .`, `vitest run` — includes `tests/unit/messages.test.ts`, `tests/unit/claims/*`, `tests/unit/expert/*`, `tests/unit/accounts/account-lifecycle.test.ts`)
3. `npm run build`
4. `npm run e2e` (includes `tests/e2e/expert.spec.ts` in English and Arabic)
5. Live AI check (if `product/.env` has `GEMINI_API_KEY`, budget at most $0.10): one Arabic question with a photo, confirming the answer is in Arabic, sensible, and asks for missing evidence when the model is unclear.

## Notes and choices
- **Conversation summary storage:** Stored the lite-model summary of older messages (created once a conversation exceeds 20 user/assistant messages) as a `role: 'system'` row inside `messages` (`content: { kind: 'summary', ... }`), requiring no schema migration and cascading cleanly on conversation or account deletion.
- **TTS cache cleanup on account deletion:** Because the `Storage` interface does not define a directory listing method, per-user TTS audio entries under `tts/<userId>/<locale>-<hash>.audio` are indexed in `tts/<userId>/manifest.json` so `deleteUserExpertData` removes every cached file and the manifest cleanly on account deletion.
- **Project promotion and retry endpoints:** Added `POST /api/conversations/[id]/project` (to atomically create the project, attach conversation photos, and link `conversations.projectId`) and `POST /api/conversations/[id]/retry` (to re-enqueue `expert.answer` for a failed user message) under `src/app/api/conversations/**`.
- **Voice upload sniffing:** `VoiceButton` sends `intent: 'audio'` in the multipart upload so WebM and MP4 browser recordings are classified as `kind: 'audio'` by `sniffFileType`.
