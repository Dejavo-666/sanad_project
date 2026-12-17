# Automatic checks, round 3

Run by the workflow before the review, on a GitHub Linux machine. Passing here is not an approval.

- `npm run typecheck`: FAILED (exit code 2). End of its output:

````

> sanad@0.1.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully
src/modules/academy/components/LessonBody.tsx(32,3): error TS2322: Type '{ id: string; label: string; note: unknown; }[]' is not assignable to type 'DiagramListItem[]'.
  Type '{ id: string; label: string; note: unknown; }' is not assignable to type 'DiagramListItem'.
    Types of property 'note' are incompatible.
      Type 'unknown' is not assignable to type 'string | undefined'.
````

- `npm run lint`: passed
- `npm run test`: FAILED (exit code 1). End of its output:

````
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-3-2-2/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-0-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-0-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-0/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-0-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-0-3/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-2/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-1-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-0-3/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-1-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-0/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-1-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-2/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-2/" and /"fixture-solar-4-2-0/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-2/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-2/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-1-2/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-1-2/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-2-0/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-2-0/" and /"fixture-solar-4-2-1/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-2-0/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-2-0/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-4-2-1/" and /"fixture-solar-4-2-2/".",
+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-4-2-1/" and /"fixture-solar-4-2-2/".",
+ ]

 ❯ tests/unit/academy/content.test.ts:106:80
    104|       writeJson(path.join(dir, 'syllabus', 'solar.json'), { version: 2…
    105|       const accepted = checkAcademyContent(dir, { field: 'solar' });
    106|       expect(accepted.issues.map((issue) => `${issue.file}: ${issue.re…
       |                                                                                ^
    107|       expect(accepted.notWrittenYet.count).toBe(40);
    108|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 23 passed (24)
      Tests  1 failed | 133 passed (134)
   Start at  23:11:14
   Duration  150.58s (tests 92%, import 7%, transform 1%)


::error file=projects/sanad/product/tests/unit/academy/content.test.ts,title=tests/unit/academy/content.test.ts > academy content checks > allows a new category-listed syllabus field and rejects one absent from categories,line=106,column=80::AssertionError: expected [ …(1560) ] to deeply equal []%0A%0A- Expected%0A+ Received%0A%0A- []%0A+ [%0A+   "syllabus/solar.json: Nearly duplicate en titles (1.00 Jaccard): /"fixture-solar-1-0-0/" and /"fixture-solar-1-0-1/".",%0A+   "syllabus/solar.json: Nearly duplicate ar titles (1.00 Jaccard): /"fixture-solar-1-0-0/" and /"fixture-solar-1-0-1/".",%0A+  
````

- `npm run build`: FAILED (exit code 1). End of its output:

````

> sanad@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 86ms
⚠ No build cache found. Please configure build caching for faster rebuilds. Read more: https://nextjs.org/docs/messages/no-cache
- Experiments (use with caution):
  ⨯ agentUpgrade

  Creating an optimized production build ...
✓ Compiled successfully in 14.7s
  Running TypeScript ...
src/modules/academy/components/LessonBody.tsx(32,3): error TS2322: Type '{ id: string; label: string; note: unknown; }[]' is not assignable to type 'DiagramListItem[]'.
  Type '{ id: string; label: string; note: unknown; }' is not assignable to type 'DiagramListItem'.
    Types of property 'note' are incompatible.
      Type 'unknown' is not assignable to type 'string | undefined'.
Failed to type check.

Turbopack build encountered 2 warnings:
./src/db/migrate.ts:38:19
Warning: Dynamic filesystem access causes tracing of the whole project
  36 |
  37 | export function resolveProductPath(...segments: string[]): string {
> 38 |   const fromCwd = path.join(process.cwd(), ...segments);
     |                   ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  39 |   if (fs.existsSync(fromCwd)) {
  40 |     return fromCwd;
  41 |   }

Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
This can slow down deployments or lead to failures when size limits are exceeded.
To resolve this, you can
- make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
- only use them in development, or
- opt out by adding an ignore comment to the highlighted call: path.join(/*turbopackIgnore: true*/ ...), or
- remove them.

Import traces:
  #1 [App Route]:
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/app/api/auth/[...all]/route.ts

  #2 [Server Component]:
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/server/auth.ts
    ./src/app/[locale]/(public)/sign-up/page.tsx

  #3 [App Route]:
    ./src/db/migrate.ts
    ./src/server/ai/scripted.ts
    ./src/server/ai/index.ts
    ./src/modules/uploads/http.ts
    ./src/app/api/uploads/[id]/thumb/route.ts

  #4 [Instrumentation]:
    ./src/db/migrate.ts
    ./src/db/client.ts
    ./src/server/jobs.ts
    ./src/server/jobs-runner.ts
    ./src/instrumentation.ts


./src/server/ai/scripted.ts:107:15
Warning: Dynamic filesystem access causes tracing of the whole project
  105 |     return { found: false };
  106 |   }
> 107 |   const dir = path.resolve(getFixturesDir());
      |               ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  108 |   const filePath = path.resolve(dir, `${purpose}.json`);
  109 |   if (!filePath.startsWith(`${dir}${path.sep}`)) {
  110 |     return { found: false };

Static analysis determined that this filesystem access causes the whole project to be traced and included in the output.
This is usually unintentional and leads to all source files (including the public folder) to be deployed as part of the server code.
This can slow down deployments or lead to failures when size limits are exceeded.
To resolve this, you can
- make sure the path is statically scoped to some subfolder, for example path.join(process.cwd(), 'data', bar), or
- only use them in development, or
- opt out by adding an ignore comment to the highlighted call: path.resolve(/*turbopackIgnore: true*/ ...), or
- remove them.

Import traces:
  #1 [App Route]:
    ./src/server/ai/scripted.ts
    ./src/server/storage.ts
    ./src/modules/uploads/http.ts
    ./src/app/api/uploads/route.ts

  #2 [App Route]:
    ./src/server/ai/scripted.ts
    ./src/server/ai/index.ts
    ./src/modules/uploads/http.ts
    ./src/app/api/uploads/[id]/thumb/route.ts


````


RESULT: FAILED
