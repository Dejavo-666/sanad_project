# Automatic checks, round 1

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: passed
- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
  }

 ❯ tests/unit/senior/18-records-memory/completion.edge.test.ts:349:6
    347|     await expect(
    348|       updateRecord(userId, projectId, { outcome: 'solved' }, { db }),
    349|     ).rejects.toMatchObject({
       |      ^
    350|       status: 409,
    351|       details: expect.objectContaining({ code: 'failed_final_test' }),

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/10]⎯

 FAIL  tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > leaves the project unchanged when a completion carries an invalid maintenance date
AssertionError: expected 'completed' not to be 'completed' // Object.is equality
 ❯ tests/unit/senior/18-records-memory/completion.edge.test.ts:381:32
    379|
    380|     const project = await getProject(userId, projectId, { db });
    381|     expect(project.status).not.toBe('completed');
       |                                ^
    382|     expect(project.outcome).toBeNull();
    383|     expect(await getRecord(userId, projectId, { db })).toBeNull();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/10]⎯

 FAIL  tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > removes a cleared maintenance reminder from the saved record summary
AssertionError: expected [ { …(3) } ] to deeply equal []

- Expected
+ Received

- []
+ [
+   {
+     "dueDate": "2026-01-15",
+     "itemKey": "maintenance-0",
+     "text": "Clean the filter every two months.",
+   },
+ ]

 ❯ tests/unit/senior/18-records-memory/completion.edge.test.ts:745:7
    743|     expect(
    744|       (await getRecord(userId, projectId, { db }))?.summary.maintenanc…
    745|     ).toEqual([]);
       |       ^
    746|   });
    747| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/10]⎯

 FAIL  tests/unit/senior/18-records-memory/similarity.edge.test.ts > senior records similarity edge cases > does not suggest a different fault on the same washing machine model
AssertionError: expected [ Array(1) ] to not include 'c373577d-6f6e-44a2-9719-601ffb0e9bd3'
 ❯ tests/unit/senior/18-records-memory/similarity.edge.test.ts:193:60
    191|     );
    192|
    193|     expect(result.own.map((match) => match.projectId)).not.toContain(d…
       |                                                            ^
    194|   });
    195|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/10]⎯

 FAIL  tests/unit/senior/18-records-memory/summary-job.edge.test.ts > senior record summary job edge cases > does not accept an invented torque value from the AI summary
AssertionError: expected 'Tighten the filter cap to 12 Nm. The …' not to contain '12 Nm'

Expected: "12 Nm"
Received: "Tighten the filter cap to 12 Nm. The machine drains correctly."

 ❯ tests/unit/senior/18-records-memory/summary-job.edge.test.ts:228:53
    226|     await runPendingJobsForTests({ db });
    227|     const record = await getRecord(userId, projectId, { db });
    228|     expect(record!.summary.sentences.join(' ')).not.toContain('12 Nm');
       |                                                     ^
    229|   });
    230|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/10]⎯

 FAIL  tests/unit/senior/18-records-memory/summary-job.edge.test.ts > senior record summary job edge cases > does not store an AI refusal as the record summary
AssertionError: expected 'I am sorry, but I cannot help with th…' not to match /sorry|cannot|can't/i

- Expected:
/sorry|cannot|can't/i

+ Received:
"I am sorry, but I cannot help with that. Cleaned the drain filter."

 ❯ tests/unit/senior/18-records-memory/summary-job.edge.test.ts:243:22
    241|     const record = await getRecord(userId, projectId, { db });
    242|     const text = record!.summary.sentences.join(' ');
    243|     expect(text).not.toMatch(/sorry|cannot|can't/i);
       |                      ^
    244|     expect(text).toContain('Drain filter repair');
    245|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/10]⎯

 FAIL  tests/unit/senior/18-records-memory/summary-job.edge.test.ts > senior record summary job edge cases > does not store an English AI summary for an Arabic record
AssertionError: expected 'The washing machine drain was fixed. …' not to contain 'The washing machine drain was fixed'

Expected: "The washing machine drain was fixed"
Received: "The washing machine drain was fixed. No more water remains in the drum."

 ❯ tests/unit/senior/18-records-memory/summary-job.edge.test.ts:266:22
    264|     const record = await getRecord(userId, projectId, { db });
    265|     const text = record!.summary.sentences.join(' ');
    266|     expect(text).not.toContain('The washing machine drain was fixed');
       |                      ^
    267|     expect(text).toMatch(/[/u0600-/u06FF]/);
    268|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/10]⎯

 FAIL  tests/unit/senior/62-lesson-media/starter-lessons.test.ts > senior starter lesson picture slots > has 2 to 4 picture slots in every starter lesson file
AssertionError: content/academy/lessons/automotive/auto-air-cabin-filters.ar.json: expected 0 to be greater than or equal to 2
 ❯ tests/unit/senior/62-lesson-media/starter-lessons.test.ts:52:57
     50|       const content = readLesson(file);
     51|       const count = pictureCount(content);
     52|       expect(count, path.relative(process.cwd(), file)).toBeGreaterTha…
       |                                                         ^
     53|       expect(count, path.relative(process.cwd(), file)).toBeLessThanOr…
     54|     }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/10]⎯


 Test Files  5 failed | 112 passed (117)
      Tests  10 failed | 1301 passed (1311)
   Start at  14:54:12
   Duration  458.44s (tests 94%, import 5%)


::error file=projects/sanad/product/tests/unit/academy/content.test.ts,title=tests/unit/academy/content.test.ts > academy content checks > checks every starter lesson and the starting outlines,line=65,column=76::AssertionError: expected [ …(112) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "lessons/automotive/auto-air-cabin-filters.ar.json: Lesson must contain 2-6 pictures in all (found 0).",%0A+   "lessons/automotive/auto-air-cabin-filters.ar.json: Steps or order block at blocks[3] with 5 items should include at least one step picture.",%0A+   "lessons/automotive/au

::error file=projects/sanad/product/tests/unit/senior/18-records-memory/completion.edge.test.ts,title=tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > does not treat a checklist item with status unanswered as answered for a high-risk solve,line=320,column=6::AssertionError: promise resolved "{ project: { …(15) }, …(2) }" instead of rejecting%0A%0A- Expected%0A+ Received%0A%0A- Error {%0A-   "message": "rejected promise",%0A+ {%0A+   "jobId": "59bd83f7-613e-49d8-8a7d-90ddc2851575",%0A+   "project": {%0A+     "category": {%0A+       "description

::error file=projects/sanad/product/tests/unit/senior/18-records-memory/completion.edge.test.ts,title=tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > does not allow editing outcome to solved after a final test failed,line=349,column=6::AssertionError: promise resolved "{ …(7) }" instead of rejecting%0A%0A- Expected%0A+ Received%0A%0A- Error {%0A-   "message": "rejected promise",%0A+ {%0A+   "createdAt": "2026-12-17T14:55:34.483Z",%0A+   "hidden": false,%0A+   "id": "d4b58ac0-015c-4d78-983a-ee56ed3ef3d8",%0A+   "projectId": "6a95fd57-7cc4-4647

::error file=projects/sanad/product/tests/unit/senior/18-records-memory/completion.edge.test.ts,title=tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > leaves the project unchanged when a completion carries an invalid maintenance date,line=381,column=32::AssertionError: expected 'completed' not to be 'completed' // Object.is equality%0A ❯ tests/unit/senior/18-records-memory/completion.edge.test.ts:381:32%0A%0A

::error file=projects/sanad/product/tests/unit/senior/18-records-memory/completion.edge.test.ts,title=tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > removes a cleared maintenance reminder from the saved record summary,line=745,column=7::AssertionError: expected [ { …(3) } ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   {%0A+     "dueDate": "2026-01-15",%0A+     "itemKey": "maintenance-0",%0A+     "text": "Clean the filter every two months.",%0A+   },%0A+ ]%0A%0A ❯ tests/unit/senior/18-records-memory/completion.edge.te

::error file=projects/sanad/product/tests/unit/senior/18-records-memory/similarity.edge.test.ts,title=tests/unit/senior/18-records-memory/similarity.edge.test.ts > senior records similarity edge cases > does not suggest a different fault on the same washing machine model,line=193,column=60::AssertionError: expected [ Array(1) ] to not include 'c373577d-6f6e-44a2-9719-601ffb0e9bd3'%0A ❯ tests/unit/senior/18-records-memory/similarity.edge.test.ts:193:60%0A%0A

::error file=projects/sanad/product/tests/unit/senior/18-records-memory/summary-job.edge.test.ts,title=tests/unit/senior/18-records-memory/summary-job.edge.test.ts > senior record summary job edge cases > does not accept an invented torque value from the AI summary,line=228,column=53::AssertionError: expected 'Tighten the filter cap to 12 Nm. The …' not to contain '12 Nm'%0A%0AExpected: "12 Nm"%0AReceived: "Tighten the filter cap to 12 Nm. The machine drains correctly."%0A%0A ❯ tests/unit/senior/18-records-memory/summary-job.edge.test.ts:228:53%0A%0A

::error file=projects/sanad/product/tests/unit/senior/18-records-memory/summary-job.edge.test.ts,title=tests/unit/senior/18-records-memory/summary-job.edge.test.ts > senior record summary job edge cases > does not store an AI refusal as the record summary,line=243,column=22::AssertionError: expected 'I am sorry, but I cannot help with th…' not to match /sorry|cannot|can't/i%0A%0A- Expected:%0A/sorry|cannot|can't/i%0A%0A+ Received:%0A"I am sorry, but I cannot help with that. Cleaned the drain filter."%0A%0A ❯ tests/unit/senior/18-records-memory/summary-job.edge.test.ts:243:22%0A%0A

::error file=projects/sanad/product/tests/unit/senior/18-records-memory/summary-job.edge.test.ts,title=tests/unit/senior/18-records-memory/summary-job.edge.test.ts > senior record summary job edge cases > does not store an English AI summary for an Arabic record,line=266,column=22::AssertionError: expected 'The washing machine drain was fixed. …' not to contain 'The washing machine drain was fixed'%0A%0AExpected: "The washing machine drain was fixed"%0AReceived: "The washing machine drain was fixed. No more water remains in the drum."%0A%0A ❯ tests/unit/senior/18-records-memory/summary-job.edg

::error file=projects/sanad/product/tests/unit/senior/62-lesson-media/starter-lessons.test.ts,title=tests/unit/senior/62-lesson-media/starter-lessons.test.ts > senior starter lesson picture slots > has 2 to 4 picture slots in every starter lesson file,line=52,column=57::AssertionError: content/academy/lessons/automotive/auto-air-cabin-filters.ar.json: expected 0 to be greater than or equal to 2%0A ❯ tests/unit/senior/62-lesson-media/starter-lessons.test.ts:52:57%0A%0A
````

- `npm run build`: passed

## Every failure, one per line

F1. test: tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > does not treat a checklist item with status unanswered as answered for a high-risk solve (at tests/unit/senior/18-records-memory/completion.edge.test.ts:320:6): AssertionError: promise resolved "{ project: { …(15) }, …(2) }" instead of rejecting
F2. test: tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > does not allow editing outcome to solved after a final test failed (at tests/unit/senior/18-records-memory/completion.edge.test.ts:349:6): AssertionError: promise resolved "{ …(7) }" instead of rejecting
F3. test: tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > leaves the project unchanged when a completion carries an invalid maintenance date (at tests/unit/senior/18-records-memory/completion.edge.test.ts:381:32): AssertionError: expected 'completed' not to be 'completed' // Object.is equality
F4. test: tests/unit/senior/18-records-memory/completion.edge.test.ts > senior record completion edge cases > removes a cleared maintenance reminder from the saved record summary (at tests/unit/senior/18-records-memory/completion.edge.test.ts:745:7): AssertionError: expected [ { …(3) } ] to deeply equal []
F5. test: tests/unit/senior/18-records-memory/similarity.edge.test.ts > senior records similarity edge cases > does not suggest a different fault on the same washing machine model (at tests/unit/senior/18-records-memory/similarity.edge.test.ts:193:60): AssertionError: expected [ Array(1) ] to not include 'c373577d-6f6e-44a2-9719-601ffb0e9bd3'
F6. test: tests/unit/senior/18-records-memory/summary-job.edge.test.ts > senior record summary job edge cases > does not accept an invented torque value from the AI summary (at tests/unit/senior/18-records-memory/summary-job.edge.test.ts:228:53): AssertionError: expected 'Tighten the filter cap to 12 Nm. The …' not to contain '12 Nm'
F7. test: tests/unit/senior/18-records-memory/summary-job.edge.test.ts > senior record summary job edge cases > does not store an AI refusal as the record summary (at tests/unit/senior/18-records-memory/summary-job.edge.test.ts:243:22): AssertionError: expected 'I am sorry, but I cannot help with th…' not to match /sorry|cannot|can't/i
F8. test: tests/unit/senior/18-records-memory/summary-job.edge.test.ts > senior record summary job edge cases > does not store an English AI summary for an Arabic record (at tests/unit/senior/18-records-memory/summary-job.edge.test.ts:266:22): AssertionError: expected 'The washing machine drain was fixed. …' not to contain 'The washing machine drain was fixed'

RESULT: FAILED

## Guard: changes that can make the checks prove less

Flagged for the review, not errors by themselves. For each one, the review must say why it is right or require it undone:

- Guard: 1 new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error) in projects/sanad/product/src/modules/projects/components/SimilarPanel.tsx
- Guard: 1 new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error) in projects/sanad/product/src/modules/records/components/FinishClient.tsx
- Guard: 1 new line(s) that skip a test or silence a check (.only, .skip, eslint-disable, @ts-ignore, @ts-nocheck, @ts-expect-error) in projects/sanad/product/src/modules/records/components/RecordClient.tsx
