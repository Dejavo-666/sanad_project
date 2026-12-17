# Review: 08-ai-expert, round 1

## Result in one sentence

The back end, claim scanner, voice parts and unit tests are solid and the standard check passes, but `npm run e2e` fails 7 tests. Both expert browser tests fail in every viewport and language. The academy test now fails because of a new message key. Once the expert test gets past its race, it also finds a contrast failure in the answer card. The claim scanner also misses common temperature forms, which the brief marks as critical for food and plant care.

## Checks I ran

All commands were run in `projects/sanad/product` with Node 24 after `npm ci --ignore-scripts`. Browser tests ran in **Chromium** (`/opt/pw-browsers/chromium`) through a temporary copy of `playwright.config.ts`, with only `channel: 'msedge'` removed and `launchOptions.executablePath` added, plus `--trace off`. I deleted that file afterwards.

| Check | Command | Result |
|---|---|---|
| Standard check (typecheck, lint, unit tests) | `npm run check` | Passed. 31 files, 265 tests. Lint: 0 errors, 10 warnings, all in files this task did not change. |
| Browser tests | `npx playwright test -c <temp chromium config> --trace off` | **Failed: 7 failed, 61 passed, 10 skipped.** The 4 expert runs (English and Arabic, phone and desktop) time out waiting for `expert-waiting`. The 3 Arabic academy runs (phone, tablet, desktop) fail the `"explanation":` leak check. |
| Is the academy failure caused by this task? | Same academy spec, same Chromium config, on base commit 2153fa5 in a temporary worktree (since removed) | Passed 9/9 on the base. This task causes the failure (see required change 1). |
| Does the expert test pass if the race is removed? | Temporary edit to `expert.spec.ts`, reverted afterwards: create the conversation first, then open `/expert/<id>` | The waiting state then shows. Arabic passed on phone and desktop. English then fails axe on a serious colour-contrast problem (see required change 3). |
| Extra probe of `scanClaims` | 50+ extra sentences in a temporary vitest file, deleted afterwards | Most units are caught in both languages. Temperature gaps are listed below. |
| `scanClaims` corpus (60+ sentences, half Arabic, all brief examples) | part of `npm run check` | Passed. 68 sentences (34 English, 34 Arabic), including every sentence the brief names. |
| Invented torque rewritten or masked; document text kept out of `system`; user B gets 404; one answer at a time; recording deleted | part of `npm run check` (`tests/unit/expert/*.test.ts`) | Passed. I read each test, and each one checks real stored rows or captured requests. |
| Live Gemini check | not run | No `.env` or key on this machine, so this check is not tested. It still needs a run where a key exists. |

LOGBOOK.md against CHANGES.md: all 36 files in the commit are in the log book. Nothing is missing. There was no earlier review.

## Reviewer fixes

None. Required change 4 concerns a safety rule (the claim checker), so it is not a small fix. Under the role rules I therefore fixed nothing and am sending all problems back together.

## Required changes

1. **`messages/en/expert.json` line 41 and `messages/ar/expert.json` line 41: the unused key `answer.explanation` breaks the academy browser test.**
   - What is wrong: the layout sends every message catalogue to the browser through `NextIntlClientProvider`. The new key `"explanation": "Explanation"` / `"الشرح"` therefore appears in the HTML of every page. `tests/e2e/academy.spec.ts:90` checks that lesson HTML contains no `"explanation":`, so quiz explanations cannot leak.
   - What happens: the Arabic academy flow now fails on phone, tablet and desktop. The same test passes on the base commit.
   - How to fix: delete the `explanation` entry from `answer` in both files. No code uses it (`grep -rn explanation src/modules/expert` finds nothing). Do not change the academy test.

2. **`tests/e2e/expert.spec.ts` lines 78–107: the "reload during the wait" step is a race, and the expert test fails in all 4 runs.**
   - What is wrong: the test starts on `/expert` with no conversation. When you send, `ExpertWorkspace.tsx:280` calls `router.push('/expert/<id>')`, which renders the page on the server again. The scripted AI finishes the job before that page renders, so `getConversation` returns `activeJob: null` and no waiting block is shown. The `page.route('**/api/jobs/*')` hold only affects the client's polling, so it cannot keep the waiting state on screen. The answer is already on the page (I saw it in the failure snapshot), but `expect(getByTestId('expert-waiting')).toBeVisible()` times out.
   - What happens: `npm run e2e` fails. The brief's browser check (ask with a photo, reload during the wait, receive the answer, make a project) is never proven.
   - How to fix: make the waiting state show reliably without weakening the test. One way that I tried: on `/expert`, check the heading and run axe, then create the conversation first. Either use the UI, or `page.request.post('/api/conversations', { data: {}, headers: { origin: 'http://localhost:3100' } })`. The origin header is needed because `assertSameOrigin` rejects requests without it. Then `page.goto('/<locale>/expert/<id>')`, attach the photo, keep the `/api/jobs/*` hold, send, expect `expert-waiting`, unroute, reload, and expect the answer card. With this change, Arabic passed fully. Keep every existing assertion, including the axe and overflow checks. Another way: add a test-only delay to the scripted provider, enabled by an env flag only in the e2e web server. A new-conversation flow that does not check the waiting state may stay as a separate test.

3. **`src/modules/expert/components/AnswerCard.tsx` line 160: the "Next step" label fails colour contrast (axe, serious).**
   - What is wrong: `text-action` (#c2410c) on `bg-action-soft` (#fdebe1) has a contrast of 4.47:1, below the 4.5:1 minimum for this small text. Axe reports it as `color-contrast`, impact serious.
   - What happens: once change 2 is made, the English expert flow fails `expectAccessibleAndNoOverflow` on phone and desktop. Readers with low vision also find the label harder to read.
   - How to fix: use `text-action-hover` (#9a340a), the colour `src/components/ui/badge.tsx:16` already uses on `bg-action-soft`.

4. **`src/modules/claims/scan.ts` lines 464–490 (temperature rule): common temperature forms are not treated as critical.** The brief says: "temperature (°C, °F). A temperature in food or plant care is also critical", in both languages.
   - What is wrong: the rule needs an explicit C/F word or symbol. My probe shows no hit for:
     - `اضبط الفرن على ١٨٠ درجة.` (the usual Arabic way to give an oven temperature)
     - `اخبز على حرارة 180°.`
     - `Bake at 180 degrees.`
     - `Set the iron to 350 C.`
   - What happens: an invented oven, food-safety, soldering or plant-care temperature written in these forms passes the check. It is not rewritten or masked, so it is shown to the user, which goes against the brief's main rule.
   - How to fix:
     - Treat a number followed by a bare `°` as a temperature.
     - Treat a number followed by `degrees`/`deg` or `درجة`/`درجات` as a temperature when a temperature word is near. Use a context list, like the other rules: oven, bake, cook, roast, heat, temperature, thermostat, soil, water, iron, solder, فرن, خبز, طهي, شوي, حرارة, درجة الحرارة, ترموستات, تربة, ماء.
     - Treat a number followed by a capital `C`/`F` as a temperature when a temperature word is near.
     - Leave angle phrases alone ("turn 90 degrees", "زاوية ٩٠ درجة").
     - Add these sentences, plus non-critical ones like the angle examples, to the `scan.test.ts` corpus.
     - Allowed values must still match after conversion. For example, if the user typed "180 درجة" in an oven context, then "356 °F" counts as allowed.

## Suggestions

- `scan.ts` torque and electrical rules: `110 N m` (space only, the SI style) and lowercase `12v`/`230v` give no hit. Both are common. Consider allowing a space-only `N m`, and a lowercase `v` after a number when an electrical word is near.
- `service.ts` `sendMessage` (lines 685–760): "one unfinished answer" is checked before the insert, so two requests sent at the same moment can both pass. A unique partial index, or a conversation-level lock, would close this gap. The single-click UI makes it unlikely.
- `service.ts` `retryMessage`: it does not check that the message has no answer yet, so a retry on an already-answered message adds a second answer. Consider refusing with `conflict` unless the last job for that message failed.
- `AnswerCard.tsx`: "Make this a project" appears only when the AI filled `suggestProject`. The service can already promote a conversation without a suggestion. Consider showing the button whenever the conversation has no linked project.
- `SpeakButton.tsx`: text longer than 1,500 characters is cut mid-sentence. Consider cutting at the last sentence end before the limit.
- Live check: once a key is available, run the Arabic photo question (at most $0.10) from the brief.

VERDICT: CHANGES REQUIRED
