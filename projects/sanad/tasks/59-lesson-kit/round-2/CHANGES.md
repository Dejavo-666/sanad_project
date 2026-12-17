# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `563f92f`

## Files changed by this task so far

```
 projects/sanad/product/content/academy/dangerous-topics.json                |  99 +++++++
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json |  46 ++-
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json |  46 ++-
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json |  33 ++-
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json |  33 ++-
 .../product/content/academy/lessons/appliances/appl-rating-plate.ar.json    |  33 ++-
 .../product/content/academy/lessons/appliances/appl-rating-plate.en.json    |  33 ++-
 .../product/content/academy/lessons/appliances/appl-safe-isolation.ar.json  |  33 ++-
 .../product/content/academy/lessons/appliances/appl-safe-isolation.en.json  |  33 ++-
 .../product/content/academy/lessons/automotive/auto-main-car-parts.ar.json  |  42 ++-
 .../product/content/academy/lessons/automotive/auto-main-car-parts.en.json  |  42 ++-
 .../product/content/academy/lessons/automotive/auto-workshop-safety.ar.json |  31 ++
 .../product/content/academy/lessons/automotive/auto-workshop-safety.en.json |  31 ++
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json    |  51 +++-
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.en.json    |  51 +++-
 .../content/academy/lessons/electrical/elec-hazards-and-limits.ar.json      |  49 +++-
 .../content/academy/lessons/electrical/elec-hazards-and-limits.en.json      |  47 +++-
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json  |  35 ++-
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json  |  33 ++-
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json   |  31 ++
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json   |  31 ++
 projects/sanad/product/messages/ar/academy.json                             |   2 +
 projects/sanad/product/messages/en/academy.json                             |   2 +
 projects/sanad/product/scripts/academy/check.ts                             |  40 +++
 projects/sanad/product/src/lib/claims-lite.ts                               |  70 +++++
 projects/sanad/product/src/lib/diagram-spec.ts                              | 141 ++++++++++
 projects/sanad/product/src/modules/academy/components/LessonBody.tsx        |  30 +-
 projects/sanad/product/src/modules/academy/components/LessonReader.tsx      |   4 +-
 projects/sanad/product/src/modules/academy/content-checks.ts                | 543 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/academy/loader.ts                        | 103 ++++++-
 projects/sanad/product/src/modules/academy/quiz.ts                          |   2 +
 projects/sanad/product/src/modules/academy/sample.ts                        |  58 ++++
 projects/sanad/product/src/modules/academy/types.ts                         |  29 +-
 projects/sanad/product/tests/e2e/academy.spec.ts                            |  49 ++++
 projects/sanad/product/tests/fixtures/academy/good/courses.json             |  33 +++
 projects/sanad/product/tests/fixtures/academy/good/dangerous-topics.json    |   5 +
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json  | 107 +++++++
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json  | 115 ++++++++
 projects/sanad/product/tests/unit/academy/content.test.ts                   | 465 ++++++++++++------------------
 projects/sanad/product/tests/unit/academy/kit.test.ts                       | 156 +++++++++++
 40 files changed, 2423 insertions(+), 394 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/scripts/academy/update-starter.ts b/projects/sanad/product/scripts/academy/update-starter.ts
deleted file mode 100644
index 3733393..0000000
--- a/projects/sanad/product/scripts/academy/update-starter.ts
+++ /dev/null
@@ -1,2 +0,0 @@
-// One-off migration helper no longer needed after the starter files were updated.
-export {};
diff --git a/projects/sanad/product/src/modules/academy/quiz.ts b/projects/sanad/product/src/modules/academy/quiz.ts
index f69bc75..6d9e33a 100644
--- a/projects/sanad/product/src/modules/academy/quiz.ts
+++ b/projects/sanad/product/src/modules/academy/quiz.ts
@@ -93,6 +93,8 @@ export function stripLessonQuizSecrets(
 ): LessonContentPublic {
   return {
     minutes: content.minutes,
+    recap: content.recap,
+    objectiveBlocks: content.objectiveBlocks,
     intro: content.intro,
     blocks: content.blocks,
     keyPoints: content.keyPoints,
diff --git a/projects/sanad/product/tests/unit/academy/content.test.ts b/projects/sanad/product/tests/unit/academy/content.test.ts
index d19fdca..77d02bf 100644
--- a/projects/sanad/product/tests/unit/academy/content.test.ts
+++ b/projects/sanad/product/tests/unit/academy/content.test.ts
@@ -29,7 +29,10 @@ function editLesson(dir: string, locale: 'en' | 'ar', edit: (lesson: LessonConte
 
 function editCourses(dir: string, edit: (courses: CoursesFile) => void, syllabus = false): void {
   const file = path.join(dir, syllabus ? 'syllabus' : '', syllabus ? 'plumbing.json' : 'courses.json');
-  if (syllabus && !fs.existsSync(file)) fs.copyFileSync(path.join(dir, 'courses.json'), file);
+  if (syllabus && !fs.existsSync(file)) {
+    fs.mkdirSync(path.dirname(file), { recursive: true });
+    fs.copyFileSync(path.join(dir, 'courses.json'), file);
+  }
   const courses = readJson<CoursesFile>(file);
   edit(courses);
   writeJson(file, courses);
````
