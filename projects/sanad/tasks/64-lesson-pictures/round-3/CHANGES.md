# What git recorded, round 3

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `a7c39f2`

## Files changed by this task so far

```
 projects/sanad/product/.gitignore                                           |   1 +
 projects/sanad/product/content/academy/pictures/README.md                   |  43 +++
 projects/sanad/product/content/academy/pictures/REDO.json                   |   1 +
 projects/sanad/product/db/migrations/0065_lesson_pictures.sql               |  14 +
 projects/sanad/product/messages/ar/lessonEditor.json                        |  28 ++
 projects/sanad/product/messages/en/lessonEditor.json                        |  28 ++
 projects/sanad/product/playwright.config.ts                                 |   1 +
 projects/sanad/product/scripts/academy/check.ts                             | 113 ++++++--
 projects/sanad/product/scripts/academy/import-pictures.ts                   | 152 ++++++++++
 projects/sanad/product/scripts/academy/picture-queue.ts                     | 326 +++++++++++++++++++++
 projects/sanad/product/scripts/academy/picture-sheets.ts                    | 371 ++++++++++++++++++++++++
 .../sanad/product/src/app/[locale]/(app)/admin/lesson-pictures/page.tsx     |  28 +-
 projects/sanad/product/src/app/api/admin/lesson-pictures/import/route.ts    |  22 ++
 projects/sanad/product/src/db/schema/index.ts                               |   1 +
 projects/sanad/product/src/db/schema/learning.ts                            |  16 +-
 projects/sanad/product/src/modules/academy/components/LessonPicture.tsx     | 150 ++++++----
 projects/sanad/product/src/modules/academy/jobs.ts                          | 203 ++++++++++++-
 projects/sanad/product/src/modules/academy/lesson-picture-viewer.ts         |  21 ++
 projects/sanad/product/src/modules/academy/loader.ts                        |  10 +-
 projects/sanad/product/src/modules/academy/picture-import.ts                | 367 +++++++++++++++++++++++
 projects/sanad/product/src/modules/academy/picture-merge.ts                 |  92 ++++++
 projects/sanad/product/src/modules/academy/picture-safety.ts                | 250 ++++++++++++++++
 projects/sanad/product/src/modules/academy/pictures.ts                      | 388 +++++++++++++++++++++++++
 .../product/src/modules/lesson-editor/components/PicturesImportPanel.tsx    | 348 ++++++++++++++++++++++
 .../product/src/modules/lesson-editor/components/PicturesWantedClient.tsx   |  37 +--
 projects/sanad/product/tests/e2e/lesson-pictures-import.spec.ts             | 479 ++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/academy/lesson-picture-viewer.test.ts     |  63 ++++
 projects/sanad/product/tests/unit/academy/picture-import.test.ts            | 469 ++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/academy/pictures.test.ts                  | 476 ++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 .../product/tests/unit/senior/22-skills/profile-achievements.edge.test.ts   |   2 +-
 projects/sanad/product/tests/unit/senior/64-lesson-pictures/fix-a2.test.ts  | 226 +++++++++++++++
 .../product/tests/unit/senior/64-lesson-pictures/picture-import.test.ts     | 350 ++++++++++++++++++++++
 .../product/tests/unit/senior/64-lesson-pictures/pictures-rules.test.ts     | 560 ++++++++++++++++++++++++++++++++++++
 .../product/tests/unit/senior/64-lesson-pictures/pictures-safety.test.ts    | 144 ++++++++++
 .../product/tests/unit/senior/64-lesson-pictures/viewer-and-scripts.test.ts | 325 +++++++++++++++++++++
 37 files changed, 5996 insertions(+), 112 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-ac-refrigerant-rules.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-ac-refrigerant-rules.ar.json
new file mode 100644
index 0000000..6e809e4
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-ac-refrigerant-rules.ar.json
@@ -0,0 +1,225 @@
+{
+  "minutes": 15,
+  "recap": "في درس فلاتر الهواء والمقصورة تعلّمت كيف يخنق فلتر المقصورة المسدود تدفق الهواء فيجعل التكييف السليم يبدو ضعيفًا. كما رأيت في المستوى الأول أن أنابيب غاز التبريد المضغوطة تحمل قواعد منع عبث صارمة. والآن ستفهم سبب منع تفريغ غاز التبريد في الهواء وتفصل بين فحص فلتر المقصورة وتدفق الهواء وبين خدمة سحب وتعبئة الغاز المرخّصة.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "عندما يخرج هواء دافئ من فتحات المقصورة في الصيف، يغري البعض شراء عبوة تعبئة منزلية أو الضغط على صمام معدني للتحقق من وجود الغاز. غير أن كلا التصرفين يسبّب ضررًا حقيقيًا: فتحرير الغاز المضغوط يسبب حروق تجمد فورية للجلد والعين ويضر الغلاف الجوي بشدة ويخالف القوانين البيئية في معظم الدول ويترك التسرب دون إصلاح. إن معرفة حدود عناية المالك تحمي صحتك ومالك من الغرامات.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "فهم سبب منع تفريغ دوائر غاز التبريد المضغوطة في الهواء",
+      "body": "تعمل أنظمة تكييف السيارات كدوائر مغلقة مملوءة بغاز تبريد كيميائي مضغوط مع كمية دقيقة من زيت ضاغط متخصص. ويؤدي الضغط على صمام الخدمة أو فك وصلة ألمنيوم أو قطع أنبوب متضرر إلى انطلاق الغاز البارد فورًا؛ فتهبط حرارته تحت التجمد في ثوانٍ مسببًا حروق برودة قاسية للأصابع أو العينين، ويزيح الأكسجين داخل الأماكن المغلقة.\n\nوبالأهمية نفسها تُعد غازات التكييف غازات دفيئة قوية وقد تحمل بعض أجيالها الحديثة قابلية اشتعال خفيفة وفق الجيل المطبوع على ملصق المواصفات أسفل الغطاء. لا تفرّغ الغاز أبدًا في الهواء الطلق ولا تخلط أنواع غاز غير متوافقة في دائرة واحدة. وتفرض القوانين البيئية على الفنيين المعتمدين استرجاع كل غرام داخل أسطوانات مغلقة لتنقيته وإعادة استخدامه بأمان."
+    },
+    {
+      "type": "text",
+      "heading": "الفصل بين فحص فلتر المقصورة وتدفق الهواء وخدمة سحب الغاز المرخّصة",
+      "body": "قبل اتهام نقص الغاز بضعف التبريد، يستطيع المالك إجراء أربعة فحوصات آمنة تمامًا خارج دائرة الغاز. أولًا، تحقق هل انسد فلتر المقصورة بالغبار والأوراق فضعف تدفق الهواء رغم سلامة التكييف. ثانيًا، وعلى محرك بارد متوقف انظر من الشبك الأمامي لترى هل تسد أوراق أو أكياس أو زعانف مثنية مكثف التكييف المثبّت أمام المبرد.\n\nثالثًا، لاحظ بهدوء من الخارج هل يشغّل التكييف مروحة المبرد ويغيّر الخمول بسلاسة، وهل يقطّر أنبوب التصريف ماءً صافيًا أسفل السيارة بعد التشغيل الرطب. رابعًا، لاحظ هل يبرد جانب واحد ويدفأ الآخر (غالبًا بوابة خلط الهواء داخل الطبلون لا نقص الغاز). أما أي عمل يمس صمامات الخدمة أو المقاييس أو الزيت أو التسربات أو الخراطيم أو ضاغط الهجين الكهربائي فيتطلب فنيًا مرخّصًا."
+    },
+    {
+      "type": "diagram",
+      "heading": "فحوصات تدفق الهواء للمالك مقابل منطقة سحب الغاز المرخّصة",
+      "spec": {
+        "type": "compare",
+        "right": {
+          "type": "sequence",
+          "boxes": [
+            {
+              "id": "r1",
+              "label": "افحص تدفق فلتر المقصورة"
+            },
+            {
+              "id": "r2",
+              "label": "راقب نظافة شبك المكثف الأمامي"
+            },
+            {
+              "id": "r3",
+              "label": "احجز خدمة استرجاع غاز مرخّصة"
+            }
+          ]
+        },
+        "wrong": {
+          "type": "sequence",
+          "boxes": [
+            {
+              "id": "w1",
+              "label": "ضغط صمام التكييف لفحص الغاز"
+            },
+            {
+              "id": "w2",
+              "label": "تفريغ الدائرة داخل مرآب مغلق"
+            },
+            {
+              "id": "w3",
+              "label": "خلط عبوات تعبئة منزلية مجهولة"
+            }
+          ]
+        },
+        "reason": "يسبّب تفريغ الغاز حروق تجمد واختناقًا ومخالفة قانونية وخطر اشتعال بالأجيال الحديثة؛ التزم بفحوصات الهواء والخدمة المرخّصة."
+      }
+    },
+    {
+      "type": "order",
+      "heading": "تسلسل فرز آمن للمالك عند ضعف تبريد المقصورة",
+      "items": [
+        "ارفع سرعة مروحة المقصورة لأقصاها وتحقق هل المشكلة في ضعف تدفق الهواء نفسه بسبب اتساخ وانسداد فلتر المقصورة.",
+        "راقب هل يبرد جانب واحد فقط بينما يبقى الآخر دافئًا، مما يوجه الشك إلى بوابة خلط الحرارة الداخلية لا إلى نقص الغاز.",
+        "على سيارة باردة متوقفة، انظر من الخارج عبر الشبك الأمامي بحثًا عن أوراق أو حشرات أو طين يغطي زعانف المكثف الألمنيوم.",
+        "اقرأ ملصق مواصفات التكييف أسفل غطاء المحرك بعينيك دون لمس أي صمام أو غطاء لتعرف جيل الغاز المعتمد عند حجز الخدمة.",
+        "أحل ضعف التبريد أو البقع الزيتية على الأنابيب الألمنيوم أو أصوات الهسهسة أو أعطال تكييف الهجين مباشرةً لورشة مرخّصة لاسترجاع الغاز."
+      ],
+      "pictures": [
+        {
+          "step": 2,
+          "picture": {
+            "brief": "لقطة قريبة في ضوء النهار عبر شبك الصدام الأمامي السفلي لسيارة متوقفة تُظهر أوراقًا جافة وأليافًا متراكمة على زعانف مكثف التكييف الألمنيوم، أرضية جافة دون أيدٍ أو أدوات.",
+            "alt": "زعانف مكثف التكييف الأمامي مسدودة جزئيًا بأوراق جافة."
+          }
+        },
+        {
+          "step": 4,
+          "picture": {
+            "brief": "لقطة متوسطة داخل ورشة تُظهر فنيًا مرخّصًا يرتدي نظارات واقية وقفازات يقف بجانب جهاز استرجاع غاز تبريد حديث مغلق بجوار سيارة غطاء محركها مغلق، أرضية نظيفة مضاءة.",
+            "alt": "فني مرخّص بجانب جهاز استرجاع غاز التبريد المغلق."
+          }
+        }
+      ]
+    },
+    {
+      "type": "image",
+      "heading": "رصد آثار الزيت الدالة على التسرب فوق الأنابيب المغلقة",
+      "picture": {
+        "brief": "لقطة قريبة في ضوء النهار داخل حجرة محرك بارد تُظهر وصلة أنبوب تكييف ألمنيوم صلب يجمع حولها غبارًا زيتيًا داكنًا بجانب محيط جاف نظيف دون أيدٍ تلمس الأنبوب.",
+        "alt": "وصلة أنبوب تكييف ألمنيوم يظهر حولها تجمع زيت وغبار."
+      },
+      "caption": "يتبخر غاز التبريد دون أثر، لكنه يترك خلفه الزيت الدائر ممزوجًا بالغبار، فيدلّ الورش المرخّصة مباشرةً على موضع التسرب."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "فحص تدفق فلتر المقصورة ونظافة المكثف الأمامي أولًا قبل افتراض نقص الغاز.",
+        "تسجيل دفء جهة واحدة كاحتمال عطل بوابة داخلية لا نقص غاز التبريد.",
+        "قراءة ملصق مواصفات التكييف أسفل الغطاء كي تجهز الورشة المرخّصة الغاز المطابق.",
+        "التوجه للورش المعتمدة المزوّدة بأجهزة استرجاع مغلقة وكشف تسرب متخصص."
+      ],
+      "bad": [
+        "الضغط بمفتاح على صمام خدمة الألمنيوم لسماع ما إذا كان هناك ضغط متبقٍ.",
+        "إضافة عبوات تعبئة منزلية تحتوي مواد سد تسرب تتلف أجهزة الاسترجاع.",
+        "تفريغ الغاز المتبقي في الهواء الطلق قبل تبديل خرطوم أو مكثف متضرر.",
+        "تجاهل تحذيرات ضاغط التكييف الكهربائي بالسيارات الهجينة ذي الجهد العالي."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "يسبّب غاز التبريد المضغوط حروق تجمد شديدة فور ملامسته للجلد والعين، ويزيح الأكسجين في الأماكن المغلقة، وقد تكون الأجيال الحديثة قابلة للاشتعال الخفيف—لا تفرّغ أو تفك أو تثقب أنابيب التكييف أبدًا. وتعمل ضواغط التكييف في السيارات الهجينة والكهربائية بجهد عالٍ قاتل وتحتاج زيوتًا عازلة مخصصة؛ فاترك التعامل مع الغاز للفنيين المرخّصين فقط."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "مكثّف التكييف (Condenser)",
+          "original": "A/C radiator condenser",
+          "meaning": "مبادل حراري رقيق من الألمنيوم يثبّت أمام مبرد المحرك مباشرةً لتشتيت حرارة المقصورة نحو تيار الهواء الداخل."
+        },
+        {
+          "term": "جهاز استرجاع الغاز",
+          "original": "Licensed refrigerant recovery station",
+          "meaning": "جهاز ورشة مغلق يسحب غاز التبريد وينقّيه ويزنه ويخزّنه قانونيًا دون إطلاقه في الهواء."
+        },
+        {
+          "term": "مشغّل بوابة الخلط",
+          "original": "HVAC temperature-flap motor",
+          "meaning": "محرك صغير داخل الطبلون يتحكم ببوابة مزج الهواء البارد والدافئ، وهو منفصل تمامًا عن دائرة الغاز."
+        },
+        {
+          "term": "خطر حروق التجمد",
+          "original": "Cryogenic refrigerant burn",
+          "meaning": "إصابة تجميد سريعة للجلد أو العين نتيجة غليان غاز التبريد السائل المتسرب فور انخفاض ضغطه بالهواء."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "لا تضغط الصمامات ولا ترخِ الوصلات ولا تفرّغ الغاز أبدًا تفاديًا لحروق التجمد والاختناق والأضرار البيئية والمخالفات القانونية.",
+    "تشمل فحوصات المالك الآمنة فلتر المقصورة ونظافة المكثف الأمامي وقطرات ماء التصريف وملاحظة دفء جهة واحدة.",
+    "تساعد البقع الزيتية المغبرة على الوصلات المغلقة الورش المرخّصة في تحديد التسرب بدقة دون تخمين.",
+    "تعمل ضواغط التكييف الهجينة والكهربائية بجهد عالٍ قاتل وتحتاج خدمة مرخّصة متخصصة."
+  ],
+  "exercise": {
+    "title": "إعداد قائمة فحص تبريد المقصورة خارج دائرة الغاز",
+    "steps": [
+      "راجع كتيّب سيارتك على المكتب ودوّن موقع فلتر هواء المقصورة والفاصل الزمني الموصى به للعناية بتدفق الهواء.",
+      "أعدّ جدولًا من عمودين بعنوان «فحوصات تدفق هواء آمنة للمالك» و«أعمال استرجاع الغاز المرخّصة فقط» مع أربعة بنود واضحة في كل عمود.",
+      "انظر من مسافة وقوف عبر شبك الصدام الأمامي والسيارة باردة ومتوقفة لملاحظة هل تعيق أوراق أو أوساخ زعانف المكثف الظاهرة.",
+      "اشرح بصوتك في ثلاث جمل لماذا يضرّ تفريغ الغاز أو استعمال عبوات مانعة للتسرب بالسلامة وبأجهزة الورش المعتمدة."
+    ],
+    "doneWhen": "تكتمل ملاحظات الكتيّب والجدول ذو العمودين وملاحظة نظافة الشبك وشرح السلامة الصوتي.",
+    "safety": [
+      "أبقِ هذا التمرين بالكامل خارج دوائر غاز التبريد المختومة وابتعد عن صمامات الخدمة وأنابيب الألمنيوم والمراوح المتحركة.",
+      "اترك دائمًا استرجاع الغاز وفحص التسربات وأعمال ضواغط الهجين الكهربائية للفنيين المرخّصين فقط."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "ما الخطر الجسدي الفوري عند ضغط صمام خدمة تكييف السيارة بمفتاح للتحقق من بقاء الغاز؟",
+      "options": [
+        "السائل الهارب يتجمد فورًا ويسبب حروق برد شديدة",
+        "لا يحدث شيء ما دام المحرك والتكييف مطفأين",
+        "تخرج نفخة هواء بارد غير ضارة من الصمام فقط",
+        "يتسرب الغاز ببطء فلا تكلفة سوى إعادة التعبئة"
+      ],
+      "answer": 0,
+      "explanation": "يغلي السائل المضغوط فور خروجه فتهبط حرارته تحت التجمد مسببًا حروقًا خطيرة للعين والجلد."
+    },
+    {
+      "id": "q2",
+      "question": "أي مؤشر آمن يرجّح أن ضعف التبريد ناتج عن تدفق الهواء أو بوابة داخلية لا عن نقص الغاز؟",
+      "options": [
+        "تهب كل الفتحات هواءً فاترًا متساويًا بكل السرعات",
+        "هواء بارد باليسار ودافئ باليمين في المقصورة",
+        "فحيح قصير خلف التابلوه بعد إطفاء التكييف مباشرة",
+        "يضعف التبريد فقط بعد قيادة طويلة على الطريق السريع"
+      ],
+      "answer": 1,
+      "explanation": "يشير اختلاف الحرارة بين الجانبين في التكييف المزدوج غالبًا إلى محرك بوابة خلط داخلية لا إلى فراغ دائرة الغاز."
+    },
+    {
+      "id": "q3",
+      "question": "لماذا تحذّر الورش من استعمال عبوات تعبئة منزلية تحوي إضافات سد التسرب داخل دائرة التكييف؟",
+      "options": [
+        "العبوات تحوي غازًا قليلًا لا يكفي لتبريد المقصورة",
+        "الورش تريد فقط الاحتفاظ بأعمال إعادة التعبئة",
+        "تسد الصمامات وتتلف أجهزة الاسترجاع في الورش",
+        "الإضافات لا تعمل إلا مع أحدث أنواع غاز التبريد"
+      ],
+      "answer": 2,
+      "explanation": "تتصلّب مواد سد التسرب عند ملامسة الرطوبة فتسد الصمامات والمكثف وتتلف أجهزة استرجاع الغاز المكلفة بالورش."
+    },
+    {
+      "id": "q4",
+      "question": "أي علامة بصرية على وصلة أنبوب تكييف ألمنيوم مغلق تساعد الورشة المرخّصة على تحديد تسرب بطيء؟",
+      "options": [
+        "صقيع أبيض يتكوّن على الأنبوب أثناء الوقوف ليلًا",
+        "ماء يقطر أسفل السيارة بعد تشغيل التكييف",
+        "رائحة حلوة خفيفة تخرج من فتحات المقصورة",
+        "غبار زيتي داكن متجمع حول حافة إحدى الوصلات"
+      ],
+      "answer": 3,
+      "explanation": "لا يترك الغاز بقعة عند خروجه، لكن زيت الضاغط الذي يحمله يترك أثرًا زيتيًا داكنًا يجذب الغبار حول موضع التسرب."
+    },
+    {
+      "id": "q5",
+      "question": "لماذا تفرض ضواغط التكييف الكهربائية في السيارات الهجينة والكهربائية شرط سلامة إضافيًا صارمًا؟",
+      "options": [
+        "تعمل بجهد عالٍ قاتل وتحتاج زيوتًا عازلة خاصة",
+        "تدور أسرع فتنقطع سيورها في وقت أبكر",
+        "تحمل غاز تبريد أكثر بكثير من سيارات البنزين",
+        "تستخدم الماء بدل غاز التبريد في التبريد"
+      ],
+      "answer": 0,
+      "explanation": "تعتمد ضواغط الهجين والكهرباء على جهد الدفع العالي وزيوت غير موصلة، وأي خدمة خاطئة تُضعف العزل الكهربائي."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-ac-refrigerant-rules.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-ac-refrigerant-rules.en.json
new file mode 100644
index 0000000..20d5735
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-ac-refrigerant-rules.en.json
@@ -0,0 +1,225 @@
+{
+  "minutes": 15,
+  "recap": "In the air and cabin filters lesson, you learned how a clogged pollen filter strangles airflow and makes healthy cabin air conditioning feel weak. You also saw in level one that pressurised A/C refrigerant pipes carry strict no-touch rules. Now you will understand why refrigerant must never be vented to the air and separate safe cabin-airflow checks from licensed refrigerant recovery service.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "When summer cabin vents blow warm air, it is tempting to grab a disposable top-up canister or crack open a metal valve to check for gas. Both shortcuts cause real harm: releasing pressurised refrigerant injures skin and eyes with instant frostbite, harms the atmosphere severely, breaks environmental law in most countries, and leaves underlying leaks unfixed. Knowing where owner airflow care stops saves health, money, and legal penalties.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Why pressurised refrigerant circuits must never be vented to the atmosphere",
+      "body": "Automotive air-conditioning systems operate as sealed loops filled with pressurised chemical refrigerant plus a precise volume of specialised compressor oil. Cracking a Schrader service valve, loosening an aluminium hose joint, or cutting a damaged line vents cold liquid refrigerant instantaneously. Expanding gas drops below freezing in seconds—causing severe frostbite burns to exposed fingers or eyes—and displaces oxygen inside closed workshops.\n\nJust as importantly, automotive refrigerants act as potent greenhouse gases or carry mild flammability ratings depending on the exact generation stamped on the under-bonnet specification sticker. Never vent gas into open air to 'empty the pipe' or mix incompatible refrigerant types inside one loop. Environmental regulations require certified technicians to capture every gram safely into sealed recovery cylinders so it can be cleaned and reused properly."
+    },
+    {
+      "type": "text",
+      "heading": "Separating safe cabin-filter and airflow checks from licensed A/C recovery service",
+      "body": "Before blaming low refrigerant for weak cooling, owners can run four completely safe non-refrigerant checks. First, check whether the cabin pollen filter is packed with dust or leaves, starving vent airflow even while the system works fine. Second, on a cold switched-off engine, look through the front grille to see whether leaves, plastic bags, or bent fins block the A/C condenser sitting ahead of the radiator.\n\nThird, listen and watch gently from outside the cabin: does switching A/C on trigger the radiator fan and alter idle feel smoothly, and is the condensation drain tube dripping clean clear water beneath the car after humid running? Fourth, note whether air blows cold on one side and warm on the other (often a blend-door actuator flap, not refrigerant). Anything touching service ports, pressure gauges, oil injection, leaks, hoses, compressors, or high-voltage electric A/C units on hybrids requires a licensed A/C technician."
+    },
+    {
+      "type": "diagram",
+      "heading": "Owner airflow checks versus licensed refrigerant recovery zone",
+      "spec": {
+        "type": "compare",
+        "right": {
+          "type": "sequence",
+          "boxes": [
+            {
+              "id": "r1",
+              "label": "Inspect cabin filter airflow"
+            },
+            {
+              "id": "r2",
+              "label": "Check condenser grille debris"
+            },
+            {
+              "id": "r3",
+              "label": "Book licensed recovery service"
+            }
+          ]
+        },
+        "wrong": {
+          "type": "sequence",
+          "boxes": [
+            {
+              "id": "w1",
+              "label": "Press A/C valve to check gas"
+            },
+            {
+              "id": "w2",
+              "label": "Vent circuit into open garage"
+            },
+            {
+              "id": "w3",
+              "label": "Mix unknown DIY top-up cans"
+            }
+          ]
+        },
+        "reason": "Venting refrigerant risks frostbite, suffocation, fire on newer gases, and legal breaches; stick to airflow checks and licensed recovery."
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Safe owner triage sequence for weak cabin cooling",
+      "items": [
+        "Set the cabin blower to maximum and verify whether weak cooling is actually weak airflow caused by a dusty clogged cabin pollen filter.",
+        "Confirm whether temperature stays unevenly warm on one vent side only—pointing toward a stuck cabin blend-door flap rather than refrigerant loss.",
+        "On a cool parked vehicle, look through the front grille from outside for leaves, insects, or packed mud coating the aluminium condenser fins.",
+        "Check your under-bonnet A/C specification decal visually without touching valves or caps so you know the exact approved system generation when booking service.",
+        "Refer poor cooling, oily stains along aluminium pipes, hissing sounds, or electric hybrid A/C issues directly to a licensed A/C recovery workshop."
+      ],
+      "pictures": [
+        {
+          "step": 2,
+          "picture": {
+            "brief": "Close daylight view through a parked car's lower front bumper grille showing dry leaves and fluff clinging across clean aluminium condenser fins, dry exterior tarmac, no hands or tools.",
+            "alt": "Front condenser fins partly obstructed by dry leaves inside the bumper grille."
+          }
+        },
+        {
+          "step": 4,
+          "picture": {
+            "brief": "Medium workshop bay view showing a certified technician wearing safety glasses and protective gloves standing beside a modern sealed refrigerant recovery cart parked next to a car with closed bonnet, clean bright floor.",
+            "alt": "Licensed technician with a sealed A/C refrigerant recovery machine."
+          }
+        }
+      ]
+    },
+    {
+      "type": "image",
+      "heading": "Spotting oily leak clues along closed A/C lines",
+      "picture": {
+        "brief": "Close daylight view inside a cool engine bay showing a rigid aluminium air-conditioning pipe flange collecting dark dusty oil grit around its bolted joint, dry surroundings nearby, no hands touching the pipe.",
+        "alt": "Rigid aluminium A/C line joint showing dark oily dust seepage."
+      },
+      "caption": "Refrigerant evaporates invisibly, leaving behind its circulating lubricant oil mixed with grit—pointing licensed workshops directly to the leak."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Checking cabin filter airflow and front condenser cleanliness first before assuming low gas.",
+        "Noting one-sided warm vents as a possible cabin flap issue rather than refrigerant loss.",
+        "Reading the under-bonnet A/C specification sticker so a licensed shop prepares matched gas.",
+        "Using certified workshops equipped with sealed recovery machines and UV leak detection."
+      ],
+      "bad": [
+        "Depressing an aluminium A/C service valve briefly with a key to hear whether pressure remains.",
+        "Adding generic disposable top-up cans containing stop-leak sealant that ruins recovery gear.",
+        "Venting residual gas outdoors before swapping an A/C hose or damaged front condenser.",
+        "Ignoring hybrid electric A/C compressor warnings that involve lethal high-voltage oil limits."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Pressurised refrigerant causes severe frostbite burns on contact, displaces oxygen in enclosed spaces, and newer generations may carry mild flammability ratings—NEVER vent, loosen, or pierce A/C pipes. Hybrid and electric cars also power A/C compressors at lethal high voltage requiring dedicated dielectric oils. Leave all refrigerant handling solely to licensed technicians."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Condenser",
+          "original": "A/C radiator condenser",
+          "meaning": "The thin aluminium heat exchanger mounted right in front of the engine radiator that releases cabin heat into incoming airflow."
+        },
+        {
+          "term": "Recovery machine",
+          "original": "Licensed refrigerant recovery station",
+          "meaning": "A sealed workshop machine that captures, filters, weighs, and stores automotive refrigerant legally without venting it to air."
+        },
+        {
+          "term": "Blend-door actuator",
+          "original": "HVAC temperature-flap motor",
+          "meaning": "A small electric flap motor inside the dashboard controlling warm-versus-cool airflow mix, separate from the refrigerant loop."
+        },
+        {
+          "term": "Frostbite hazard",
+          "original": "Cryogenic refrigerant burn",
+          "meaning": "Rapid freezing injury to skin or eyes caused by escaping liquid refrigerant boiling instantaneously at atmospheric pressure."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Never depress valves, loosen fittings, or vent refrigerant—it risks frostbite burns, oxygen displacement, environmental harm, and legal penalties.",
+    "Safe owner checks cover cabin filter airflow, front condenser debris, clear drain drips, and noticing one-sided warm vents (blend doors).",
+    "Oily gritty patches on closed aluminium A/C joints help licensed shops locate leaks cleanly without DIY guessing.",
+    "Hybrid and electric A/C compressors run at lethal high voltage and require licensed specialist service."
+  ],
+  "exercise": {
+    "title": "Plan a non-refrigerant cabin-cooling checklist",
+    "steps": [
+      "Sit at a desk with your vehicle handbook and note the cabin pollen-filter location alongside the maker's recommended airflow-care interval.",
+      "Build a two-column chart titled Safe Owner Airflow Checks versus Licensed Recovery Workshops Only, placing four clear items in each column.",
+      "Look through your front bumper grille from a standing distance while parked cold to note whether leaves or road debris obstruct the visible condenser fins.",
+      "Explain aloud in three sentences why releasing refrigerant or using stop-leak top-up cans damages both safety and certified workshop equipment."
+    ],
+    "doneWhen": "Your handbook notes, two-column chart, grille debris observation, and spoken safety explanation are complete.",
+    "safety": [
+      "Keep this entire exercise strictly outside sealed refrigerant loops—stand clear of pressure valves, aluminium A/C hoses, and moving fans.",
+      "Always leave A/C gas recovery, leak checks, and hybrid electric compressor work solely to licensed technicians."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "What immediate physical hazard occurs if someone depresses an automotive A/C service valve with a key to see if gas remains?",
+      "options": [
+        "Escaping liquid flashes freezing cold, causing frostbite",
+        "Nothing happens while the engine and A/C are off",
+        "Only a harmless puff of cool air leaves the valve",
+        "Gas seeps out slowly, so the only cost is a recharge"
+      ],
+      "answer": 0,
+      "explanation": "Liquid refrigerant under pressure boils rapidly upon release, plunging below freezing and causing severe eye or skin burns."
+    },
+    {
+      "id": "q2",
+      "question": "Which completely safe clue suggests a cabin cooling complaint may come from an airflow or flap fault rather than lost refrigerant?",
+      "options": [
+        "Every vent blows equally mild air on all fan speeds",
+        "Cold air on left vents while right vents blow warm",
+        "A brief hiss under the dash right after switching off",
+        "Cooling fades only after a long motorway drive"
+      ],
+      "answer": 1,
+      "explanation": "Split left-right temperatures on dual-zone systems often point to an interior blend-door actuator flap rather than an empty sealed gas loop."
+    },
+    {
+      "id": "q3",
+      "question": "Why do workshops warn owners against pouring disposable top-up cans containing stop-leak additives into an A/C loop?",
+      "options": [
+        "Cans hold too little gas to cool a cabin properly",
+        "Workshops only want to keep the recharge business",
+        "Stop-leak clogs valves and harms recovery machines",
+        "The additives work only with the newest gas types"
+      ],
+      "answer": 2,
+      "explanation": "Moisture-activated stop-leak hardens inside expansion valves, condensers, and expensive professional recovery machines."
+    },
+    {
+      "id": "q4",
+      "question": "Which visual clue on a closed aluminium A/C pipe joint helps a licensed workshop pinpoint a slow leak cleanly?",
+      "options": [
+        "White frost forming on the pipe while parked overnight",
+        "Water dripping under the car after the A/C has run",
+        "A faint sweet smell coming out of the cabin vents",
+        "Oily gritty residue collected around a pipe seam"
+      ],
+      "answer": 3,
+      "explanation": "Refrigerant gas leaves no puddle when escaping, but the circulating compressor oil carried along with it leaves dark oily grit at the leak."
+    },
+    {
+      "id": "q5",
+      "question": "Why do electric A/C compressors on hybrid and electric cars carry an extra severe safety requirement?",
+      "options": [
+        "They run at lethal high voltage with special oil",
+        "They spin faster, so their drive belts snap sooner",
+        "They hold far more refrigerant than petrol cars do",
+        "They use water instead of refrigerant to cool"
+      ],
+      "answer": 0,
+      "explanation": "Hybrid and EV compressors use high-voltage propulsion electricity and dedicated non-conductive oils; wrong service contaminates isolation."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-adas-calibration-awareness.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-adas-calibration-awareness.ar.json
new file mode 100644
index 0000000..299d9bd
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-adas-calibration-awareness.ar.json
@@ -0,0 +1,223 @@
+{
+  "minutes": 16,
+  "recap": "في درسي ميزان العجلات وكتيّبات الصيانة المصنعية تعلّمت لماذا يجب إصلاح التعليق قبل الميزان ولماذا تحمل تعديلات الشاصيه الحديثة حواشي معايرة إلكترونية. وتعتمد سيارات اليوم على كاميرات بصرية ورادارات وحساسات فوق صوتية متصلة مباشرةً بأنظمة التوجيه والكبح المساعدة. والآن ستحدد مواقع تلك الحساسات وتعرف أي إصلاحات في الزجاج أو الهيكل أو التعليق تتطلب معايرة مختصة بعد الإصلاح.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "يبدو خدش بسيط في الصدام أو ضربة حصاة بالزجاج الأمامي أمرًا شكليًا—إلى أن يتأخر نظام الحفاظ على المسار قليلًا أو يطلق الكبح الطارئ تحذيرًا خاطئًا. وتعتمد أنظمة مساعدة السائق المتقدمة (ADAS) على زوايا توجيه دقيقة للغاية عبر زجاج نظيف وصدام مستقيم وتعليق متوازن. ومعرفة مواقع تلك الحساسات تمنع إفساد معايرتها وتوضّح سبب حماية المعايرة المختصة للأرواح بعد الإصلاحات اليومية.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "تحديد مواقع كاميرات الزجاج ورادارات الشبكة وحساسات الصدامات",
+      "body": "تغذي ثلاث عائلات من الحساسات أنظمة التوجيه والكبح المساعدة. أولًا، تجلس الكاميرات البصرية الأمامية خلف إطار داكن شبه منحرف أعلى وسط الزجاج الأمامي قرب المرآة الداخلية لمراقبة خطوط المسار واللوحات والمشاة. وقد يفسد الزجاج التجاري الرديء أو الزينة المتدلية أو الضبابية أو انزياح القاعدة دقة الرؤية.\n\nثانيًا، تختبئ وحدات الرادار خلف الشعارات الأمامية الملساء أو ألواح الصدام السفلي لقياس السرعة والمسافة لمثبت السرعة التكيفي والكبح الطارئ. وتحرف طبقات الطلاء السميكة أو الأغلفة المعدنية أو الدعامات الإضافية أو التواء القاعدة موجات الرادار بصمت. ثالثًا، تنتشر أقراص الحساسات فوق الصوتية الصغيرة على الصدامين للمساعدة بالاصطفاف وتختبئ وحدات رادار النقطة العمياء خلف زوايا الصدام الخلفي."
+    },
+    {
+      "type": "text",
+      "heading": "الإصلاحات التي تتطلب معايرة مختصة قبل إعادة السيارة إلى الطريق",
+      "body": "لا تعامل حساسات أنظمة المساعدة كديكور عادي. إذ تفرض كتيّبات المصنع معايرة ثابتة بألواح الأهداف أو معايرة ديناميكية أثناء القيادة أو كلتيهما فور تنفيذ إصلاحات رئيسية: تبديل الزجاج الأمامي الحامل للكاميرا، أو صدمات الصدام والشبك الخفيفة قرب قواعد الرادار، أو ميزان العجلات وتعديل ارتفاع التعليق المؤثرين على محور السيارة، أو أعمال الوسائد الهوائية أو حساس زاوية المقود، أو إصلاحات زوايا الصدام الخلفي قرب رادار النقطة العمياء.\n\nحتى الانحراف الزاوي الضئيل يبتعد أمتارًا عن هدفه على الطريق السريع فيجعل الكبح أو التوجيه يتأخر أو يخطئ. تحقّق دائمًا من استلام تقرير معايرة موثق من ورشة مجهزة بأرضية مستوية وألواح أهداف مصنعية، وأبقِ مناطق الحساسات خالية من الملصقات والطين والجليد والطلاء السميك."
+    },
+    {
+      "type": "diagram",
+      "heading": "مواقع حساسات أنظمة المساعدة الرئيسية ودواعي المعايرة",
+      "spec": {
+        "type": "assembly",
+        "axis": "horizontal",
+        "parts": [
+          {
+            "id": "cam",
+            "label": "كاميرا الزجاج الأمامي البصرية",
+            "shape": "box",
+            "note": "تبديل الزجاج أو تغير الميل يتطلب معايرة"
+          },
+          {
+            "id": "rad",
+            "label": "رادار الشعار أو الصدام الأمامي",
+            "shape": "plate",
+            "note": "ضربة الشبك أو الطلاء السميك يحرفان التوجيه"
+          },
+          {
+            "id": "us",
+            "label": "حساسات الصدام فوق الصوتية",
+            "shape": "ring",
+            "note": "أبقها خالية من الطين والجليد والمعجون السميك"
+          },
+          {
+            "id": "bsm",
+            "label": "رادار النقطة العمياء الخلفي",
+            "shape": "box",
+            "note": "إصلاح الصدام الخلفي يستوجب إعادة التوجيه"
+          }
+        ],
+        "notes": {
+          "cam": "حافظ على نظافة الزجاج داخلًا وخارجًا أمام العدسة.",
+          "rad": "لا تركّب لوحات أو حواجز معدنية أمام الرادار.",
+          "us": "أقراص قصيرة المدى ترشد مسافات الاصطفاف البطيء.",
+          "bsm": "مخبأ خلف بلاستيك مطلي دون رقع معدنية."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "فحوصات المالك الآمنة وأسئلة المعايرة بعد الإصلاح",
+      "items": [
+        "حدّد مواقع الكاميرات ولوحة الرادار الأمامية وأقراص الاصطفاف ووحدات النقطة العمياء بالرجوع إلى فصل مساعدة السائق في كتيّب المالك.",
+        "حافظ على نظافة مجال الكاميرا بالزجاج ولوحة الرادار الملساء وأقراص الصدام من الطين والصقيع والحشرات والملصقات والشمع السميك.",
+        "قبل اعتماد أي تبديل للزجاج الأمامي أو طلاء صدام أو إصلاح تعليق أو ميزان عجلات، اسأل إن كانت إجراءات المصنع تتطلب معايرة ADAS.",
+        "لا تعلّق زينة ثقيلة أمام الكاميرا ولا تضع ملصقات تجليد أو لوحات أو طلاءً سميكًا فوق لوحة الرادار أو زوايا النقطة العمياء.",
+        "تأكد من استلام ورقة إتمام معايرة مطبوعة قبل القيادة بسرعات عالية، وتوقف للفحص المختص إذا ظهر أي تحذير يخص أنظمة المساعدة."
+      ],
+      "pictures": [
+        {
+          "step": 0,
+          "picture": {
+            "brief": "لقطة خارجية قريبة في ضوء النهار لأعلى وسط الزجاج الأمامي لسيارة حديثة تُظهر نافذة حساس داكنة شبه منحرفة نظيفة خلف الزجاج أمام قاعدة المرآة الداخلية، زجاج نقي دون أيدٍ أو انعكاسات.",
+            "alt": "نافذة كاميرا أنظمة المساعدة أعلى الزجاج الأمامي من الخارج."
+          }
+        },
+        {
+          "step": 2,
+          "picture": {
+            "brief": "لقطة داخلية واسعة لورشة تُظهر سيارة حديثة متوقفة أمام لوح أهداف معايرة هندسي أبيض وأسود مثبّت عموديًا على حامل فوق أرضية مستوية تمامًا، بإضاءة متوازنة.",
+            "alt": "سيارة متوقفة أمام لوح أهداف هندسي لمعايرة أنظمة المساعدة."
+          }
+        }
+      ]
+    },
+    {
+      "type": "image",
+      "heading": "تمييز ألواح غطاء الرادار الأمامي الملساء",
+      "picture": {
+        "brief": "لقطة قريبة في ضوء النهار لوسط الشبك الأمامي لسيارة حديثة متوقفة تُظهر لوحة غطاء بيضوية ملساء لامعة ومغلقة مع أقراص حساسات اصطفاف صغيرة نظيفة أسفلها، تصميم سادة غير موسوم دون أيدٍ.",
+        "alt": "لوحة غطاء رادار أمامي ملساء لامعة وحساسات الصدام السفلي."
+      },
+      "caption": "تخفي الشعارات الأمامية المسطحة المغلقة غالبًا وحدات رادار دقيقة؛ وقد يحرف الملصق أو التجليد أو صدمة اصطفاف خفيفة توجيهها عن المحور."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "السؤال عن اشتراط المعايرة قبل اعتماد أعمال الزجاج أو الصدام أو الميزان.",
+        "إبقاء الزجاج وألواح الرادار الملساء وأقراص الصدام نظيفة وخالية من الملصقات.",
+        "طلب تقرير تحقق المعايرة المطبوع من الورشة المختصة بعد إصلاحات الهيكل أو الزجاج.",
+        "التعامل مع تنبيهات المسار أو الرادار المتقطعة كحالات فحص مختص عاجلة."
+      ],
+      "bad": [
+        "وضع تجليد فينيل داكن أو طلاء سميك أو ملحقات أمام لوحات الرادار الملساء.",
+        "تخطي المعايرة بعد تبديل الزجاج الأمامي لتوفير تكلفة الإصلاح فقط.",
+        "تجاهل صدمات الاصطفاف الخفيفة في زوايا الصدام الخلفي الحاملة لرادار النقطة العمياء.",
+        "افتراض أن ميزان العجلات العادي يعاير الكاميرات وحساس زاوية المقود آليًا."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "قد تطلق الكاميرات أو الرادارات غير المعايَرة كبحًا مفاجئًا وهميًا أو تغفل عوائق متوقفة أو تنحرف بالسيارة عن المسار—خصوصًا بعد إصلاحات الزجاج أو التعليق أو الصدام. حافظ دائمًا على خلوّ الحساسات واطلب توثيق معايرة من ورشة مجهزة قبل الاعتماد على أنظمة المسار أو الكبح المساعدة."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "أنظمة مساعدة السائق (ADAS)",
+          "original": "Advanced Driver-Assistance Systems",
+          "meaning": "كاميرات ورادارات وحساسات فوق صوتية تساعد في الكبح الطارئ وحفظ المسار وتثبيت السرعة التكيفي والنقطة العمياء."
+        },
+        {
+          "term": "المعايرة الثابتة",
+          "original": "Target-board workshop calibration",
+          "meaning": "ضبط توجيه ثابت على أرضية ورشة مستوية تمامًا باستخدام ألواح أهداف هندسية مصنعية وبرامج جهاز الفحص."
+        },
+        {
+          "term": "المعايرة الديناميكية",
+          "original": "Road-drive sensor calibration",
+          "meaning": "قيادة طريق منظّمة موجّهة بجهاز الفحص تتيح للكاميرات والرادارات التثبت على خطوط المسار ومعالم الطريق الحقيقية."
+        },
+        {
+          "term": "رادار النقطة العمياء",
+          "original": "Rear corner BSM radar pod",
+          "meaning": "رادار قصير المدى مخبأ خلف زوايا الصدام الخلفي البلاستيكية يرصد السيارات المتجاوزة ويتأثر بسماكة الطلاء والقواعد."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "تجلس الكاميرات أعلى وسط الزجاج الأمامي، والرادارات خلف الألواح الملساء الأمامية وزوايا الخلف، والأقراص فوق الصوتية على الصدامات.",
+    "تتطلب أعمال الزجاج الأمامي وصدمات الصدام وميزان العجلات وتعديل ارتفاع التعليق معايرة ثابتة أو ديناميكية.",
+    "أبقِ أسطح الحساسات خالية من الطين والجليد والملصقات والتجليد والطلاء السميك غير المصنعي.",
+    "لا تفترض تنفيذ المعايرة تلقائيًا—اطلب تأكيدًا مطبوعًا قبل الاعتماد على أنظمة التوجيه أو الكبح المساعدة."
+  ],
+  "exercise": {
+    "title": "تحديد حساسات أنظمة مساعدة السائق عبر كتيّب المالك",
+    "steps": [
+      "اقرأ قسم مساعدة السائق في كتيّب مالك سيارتك على المكتب ودوّن الأنظمة المتوفرة فيها (حفظ المسار، الكبح الطارئ، حساسات الاصطفاف، النقطة العمياء).",
+      "علّم موضع كل حساس مذكور على رسم علوي بسيط لسيارتك (أعلى الزجاج، الشبك الأمامي، الصدامان، الزاويتان الخلفيتان).",
+      "اكتب ثلاثة إصلاحات يومية (الزجاج الأمامي، ميزان العجلات، خدش صدام) بجانب أسئلة المعايرة التي ستطرحها على أي ورشة مسبقًا.",
+      "اشرح بصوتك في ثلاث جمل لماذا يصبح الخطأ الزاوي الضئيل في رادار الشبك أو الكاميرا خطيرًا على مسافات بعيدة في الطريق السريع."
+    ],
+    "doneWhen": "يكتمل جرد الحساسات والرسم العلوي وأسئلة المعايرة وشرحك الصوتي للهندسة الزاوية.",
+    "safety": [
+      "أنجز هذا التخطيط بالكامل بالكتيّب والورق على المكتب وابقَ بعيدًا عن قواعد الحساسات وأسلاكها وداخل الصدامات.",
+      "اترك دائمًا ضبط الكاميرات ومعايرة الرادارات وتحذيرات الأنظمة للورش المختصة المجهزة فقط."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "أي إصلاح يومي يتطلب عادةً إعادة معايرة الكاميرا البصرية الأمامية المثبتة خلف المرآة الداخلية؟",
+      "options": [
+        "استبدال الزجاج الأمامي الحامل لقاعدة الكاميرا",
+        "استبدال زجاج مرآة الرؤية الخلفية الداخلية",
+        "تركيب شفرات مساحات جديدة أمام منطقة الكاميرا",
+        "تنظيف الوجه الداخلي لزجاج الواجهة الأمامية"
+      ],
+      "answer": 0,
+      "explanation": "حتى التباين الطفيف في سماكة الزجاج أو موضع القاعدة يميل محور الكاميرا فيزيح حسابات المسار والكبح لمسافة بعيدة."
+    },
+    {
+      "id": "q2",
+      "question": "لماذا يُمنع وضع تجليد فينيل أو معجون سميك أو شعارات معدنية فوق لوحة رادار الشبك الأمامي الملساء؟",
+      "options": [
+        "الأغلفة تغيّر المظهر فقط وتلغي ضمان الطلاء",
+        "الطبقات تشتت موجات الرادار وتضلّل المسافة",
+        "الطبقات السميكة تجعل الرادار يسخن صيفًا",
+        "الشعارات اللاصقة تسقط على السرعات العالية"
+      ],
+      "answer": 1,
+      "explanation": "يجب أن تمر موجات الرادار بحرية عبر ألواح المصنع؛ وأي معدن أو طلاء سميك يحجب الإشارة أو يشوهها."
+    },
+    {
+      "id": "q3",
+      "question": "بعد احتكاك خفيف بزاوية الصدام الخلفي، أي وحدة مخفية لمساعدة السائق قد تحتاج فحصًا مختصًا رغم بساطة خدش الطلاء؟",
+      "options": [
+        "وحدة الرادار الأمامية خلف شعار الشبك",
+        "الكاميرا الأمامية خلف المرآة الداخلية",
+        "رادار النقطة العمياء خلف زاوية الصدام",
+        "حساس زاوية المقود داخل عمود التوجيه"
+      ],
+      "answer": 2,
+      "explanation": "تختبئ قواعد رادار النقطة العمياء خلف زوايا الصدام المرن؛ وقد تحنيها صدمة اصطفاف خفيفة دون أثر خارجي كبير."
+    },
+    {
+      "id": "q4",
+      "question": "ماذا يحدث على مسافة بعيدة في الطريق السريع إذا مالت زاوية الكاميرا الأمامية أو الرادار قليلًا فقط؟",
+      "options": [
+        "لا شيء على السرعة؛ الخطأ الصغير يهم عند الركن فقط",
+        "يصحّح النظام نفسه خلال بضعة كيلومترات",
+        "يتغير صوت التنبيه فقط ولا يتأثر الكبح",
+        "ينحرف التصويب أمتارًا عن الهدف فتخطئ الأنظمة التقدير"
+      ],
+      "answer": 3,
+      "explanation": "تتضخم الأخطاء الزاوية الصغيرة مع المسافة فتجعل أنظمة الكبح وحفظ المسار تخطئ تقدير مواقع السيارات."
+    },
+    {
+      "id": "q5",
+      "question": "ما الفرق بين المعايرة الثابتة والمعايرة الديناميكية لأنظمة مساعدة السائق في الورش؟",
+      "options": [
+        "الثابتة بألواح أهداف والديناميكية بقيادة",
+        "الثابتة تُجرى في البيت والديناميكية تحتاج ورشة",
+        "الثابتة للرادارات والديناميكية للكاميرات فقط",
+        "الثابتة فحص سريع والديناميكية هي الإصلاح الكامل"
+      ],
+      "answer": 0,
+      "explanation": "تشترط بعض الشركات ألواح أهداف ثابتة على أرضية مستوية وبعضها قيادة طريق منظّمة وكثير منها يتطلب الاثنتين معًا."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-adas-calibration-awareness.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-adas-calibration-awareness.en.json
new file mode 100644
index 0000000..5bb8f08
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-adas-calibration-awareness.en.json
@@ -0,0 +1,223 @@
+{
+  "minutes": 16,
+  "recap": "In the steering alignment and factory manuals lessons, you learned why suspension work must precede alignment and why modern chassis adjustments carry electronic calibration footnotes. Today's cars rely on optical cameras, radar units, and ultrasonic sensors wired directly into steering and braking aids. Now you will locate those driver-assistance sensors and know which glass, body, or alignment repairs require specialist post-repair calibration.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "A modern bumper scrape or windscreen stone chip looks purely cosmetic—until lane-keeping steers slightly late or emergency braking triggers false warnings. Advanced driver-assistance systems (ADAS) depend on tiny alignment tolerances aimed precisely through clean glass, straight bumpers, and level suspension. Knowing where those sensors live prevents accidental mis-aiming and explains why specialist calibration protects lives after everyday repairs.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Locating windscreen cameras, grille radars, and bumper ultrasonic sensors",
+      "body": "Three sensor families feed modern steering and braking aids. First, forward optical cameras sit inside dark trapezoidal brackets behind the top centre of the windscreen next to the interior mirror—watching painted lane lines, traffic signs, and pedestrians. Even cheap aftermarket glass distortion, dangling charms, dirty haze, or slight bracket shift spoils optical geometry.\n\nSecond, millimetre-wave radar modules hide behind glossy smooth front grille emblems or recessed lower bumper panels—measuring closing speed and distance for adaptive cruise control and automatic emergency braking. Thick paint layers, metallic wraps, bullbars, or twisted plastic brackets deflect radar beams invisibly. Third, small circular ultrasonic discs dot front and rear bumpers and outer arches for parking aids and blind-spot radar pods tucked behind rear bumper corners."
+    },
+    {
+      "type": "text",
+      "heading": "Which repairs require specialist ADAS calibration before returning to service",
+      "body": "Never treat ADAS sensors as plug-and-play trim. Manufacturer manuals mandate static target-board calibration, dynamic road-drive calibration, or both immediately after key repairs: replacing or disturbing a windscreen housing a camera, minor bumper/grille impacts near radar mounts, four-wheel alignments or ride-height changes affecting vehicle thrust line and pitch, airbag/steering-angle sensor work, and rear-quarter repairs near blind-spot radar pods.\n\nEven a tiny angular mis-aim projects metres off target further down a highway—making lane-keeping or emergency braking act early, late, or blind. Always verify calibration receipts from equipped specialist workshops using flat floors, exact lighting, and target boards, and keep sensor zones free of stickers, heavy mud, ice, or thick bumper coatings."
+    },
+    {
+      "type": "diagram",
+      "heading": "Main ADAS sensor locations and calibration triggers",
+      "spec": {
+        "type": "assembly",
+        "axis": "horizontal",
+        "parts": [
+          {
+            "id": "cam",
+            "label": "Windscreen optical camera",
+            "shape": "box",
+            "note": "Glass swap or pitch shift needs calibration"
+          },
+          {
+            "id": "rad",
+            "label": "Front emblem / bumper radar",
+            "shape": "plate",
+            "note": "Grille knock, thick paint, or wrap skews aim"
+          },
+          {
+            "id": "us",
+            "label": "Bumper ultrasonic sensors",
+            "shape": "ring",
+            "note": "Keep free of mud, ice, and thick body filler"
+          },
+          {
+            "id": "bsm",
+            "label": "Rear corner blind-spot radar",
+            "shape": "box",
+            "note": "Rear bumper repairs trigger radar aiming"
+          }
+        ],
+        "notes": {
+          "cam": "Keep glass clean inside and out ahead of lens.",
+          "rad": "Never mount metal plates or bars in front of radar.",
+          "us": "Short-range discs guide slow parking distances.",
+          "bsm": "Hidden behind painted plastic—no metal patches."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Safe owner checks and calibration questions after repair",
+      "items": [
+        "Locate your vehicle's cameras, front radar panel, parking discs, and rear blind-spot markers using the driver-assistance chapter of the owner handbook.",
+        "Keep the windscreen camera sweep, glossy front radar badge, and bumper discs cleanly wiped of mud, frost, insects, stickers, and thick wax.",
+        "Before approving any windscreen swap, bumper respray, suspension repair, or four-wheel alignment, ask whether factory procedures require ADAS calibration.",
+        "Do not hang heavy ornaments across the camera view or place wraps, plates, or thick touch-up paint over radar emblem panels or blind-spot corners.",
+        "Confirm you receive a printed post-repair calibration completion sheet before driving at highway speeds—stopping for specialist checks if any ADAS warning icon appears."
+      ],
+      "pictures": [
+        {
+          "step": 0,
+          "picture": {
+            "brief": "Close daylight exterior view of the upper centre of a modern car windscreen showing a clean trapezoidal dark sensor window behind the glass ahead of the interior mirror bracket, spotless glass, no hands or reflections.",
+            "alt": "Upper windscreen camera housing window viewed cleanly from outside."
+          }
+        },
+        {
+          "step": 2,
+          "picture": {
+            "brief": "Wide indoor workshop scene showing a modern parked passenger car facing a tall black-and-white geometric calibration target board mounted squarely on a tripod stand across a spotless level bay floor, even overhead light.",
+            "alt": "Vehicle lined up facing a geometric ADAS calibration target board."
+          }
+        }
+      ]
+    },
+    {
+      "type": "image",
+      "heading": "Recognising smooth front radar emblem panels",
+      "picture": {
+        "brief": "Close daylight view of the front centre grille of a modern parked car showing a smooth glossy sealed oval emblem panel with small clean bumper parking discs visible lower down, plain unmarked design, no hands.",
+        "alt": "Smooth glossy sealed front radar cover panel and bumper sensors."
+      },
+      "caption": "Flat sealed front emblems frequently conceal delicate radar units; stickers, wraps, or even a mild parking bump can skew distance sensing off-axis."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Checking calibration requirements BEFORE signing off windscreen, bumper, or alignment jobs.",
+        "Keeping windscreen glass, glossy radar panels, and bumper discs clean and sticker-free.",
+        "Asking for the printed specialist calibration verification sheet after major body or glass work.",
+        "Treating flickering lane-assist or radar warnings as immediate specialist inspection items."
+      ],
+      "bad": [
+        "Applying dark vinyl wraps, thick paint, or accessories across smooth radar grille panels.",
+        "Skipping calibration after a windscreen replacement solely to cut repair bills.",
+        "Ignoring mild parking bumps to rear bumper corners housing blind-spot radar pods.",
+        "Assuming ordinary wheel alignment automatically calibrates steering-angle and camera units."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Misaligned driver-assistance cameras or radars can apply sudden phantom braking, miss stopped hazards, or steer off lane lines unexpectedly—especially after glass, suspension, or bumper repairs. Always keep sensors unobstructed and require documented calibration from equipped specialists before relying on lane-keeping, cruise, or braking aids."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "ADAS",
+          "original": "Advanced Driver-Assistance Systems",
+          "meaning": "Cameras, radar, and ultrasonic aids assisting emergency braking, lane keeping, adaptive cruise, and blind-spot alerts."
+        },
+        {
+          "term": "Static calibration",
+          "original": "Target-board workshop calibration",
+          "meaning": "Stationary aiming performed on a precisely level bay floor using manufacturer geometric target boards and scan-tool routines."
+        },
+        {
+          "term": "Dynamic calibration",
+          "original": "Road-drive sensor calibration",
+          "meaning": "A prescribed scan-tool-guided road drive letting cameras and radars lock onto real lane markings and roadside references."
+        },
+        {
+          "term": "Blind-spot radar",
+          "original": "Rear corner BSM radar pod",
+          "meaning": "Short-range radar hidden behind rear bumper plastic corners that tracks overtaking traffic; sensitive to bumper thickness and brackets."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Cameras sit behind the top centre windscreen, radar hides behind glossy front panels or rear corners, and ultrasonic discs dot bumpers.",
+    "Windscreen swaps, bumper knocks, wheel alignments, and ride-height changes routinely require static or dynamic ADAS calibration.",
+    "Keep sensor surfaces free of mud, ice, stickers, wraps, and thick non-factory paint layers.",
+    "Never assume calibration happened—request printed confirmation before trusting braking or steering aids."
+  ],
+  "exercise": {
+    "title": "Walk around your vehicle handbook to map ADAS sensors",
+    "steps": [
+      "Sit at a desk with the Driver Assistance chapter of your owner handbook and list which aids your vehicle carries (lane assist, emergency braking, parking discs, blind-spot alerts).",
+      "Mark each listed sensor position on a simple top-down sketch of your car (windscreen top, front grille, front/rear bumpers, rear corners).",
+      "Write down three everyday repairs (windscreen, four-wheel alignment, bumper scrape) beside the calibration questions you would ask any workshop beforehand.",
+      "Explain aloud in three sentences why a tiny angle error on a grille radar or camera becomes dangerous further ahead on a highway."
+    ],
+    "doneWhen": "Your sensor inventory, top-down car map, calibration questions, and spoken geometry explanation are complete.",
+    "safety": [
+      "Complete this mapping strictly with the handbook and paper at a desk; stay clear of sensor brackets, wiring, and bumper interiors.",
+      "Always leave camera aiming, radar calibration, and warning alerts strictly to equipped specialist workshops."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Which everyday repair commonly requires recalibrating a forward-facing optical camera mounted behind the interior mirror?",
+      "options": [
+        "Replacing the windscreen holding the camera bracket",
+        "Replacing the interior rear-view mirror glass",
+        "Fitting new wiper blades across the camera area",
+        "Cleaning the inside face of the windscreen glass"
+      ],
+      "answer": 0,
+      "explanation": "Even slight glass thickness or bracket differences tilt the optical camera axis, throwing lane and braking geometry far off downrange."
+    },
+    {
+      "id": "q2",
+      "question": "Why should nobody apply vinyl wraps, thick body filler, or metallic emblems over a smooth front radar grille panel?",
+      "options": [
+        "Wraps only change the look and void paint warranty",
+        "Extra layers deflect radar beams and skew distance",
+        "Thick layers make the radar overheat in summer",
+        "Stuck-on emblems fall off at highway speeds"
+      ],
+      "answer": 1,
+      "explanation": "Millimetre-wave radar signals must pass cleanly through factory-spec panels; added metal or thick paint blocks or distorts detection."
+    },
+    {
+      "id": "q3",
+      "question": "After a minor bump to the rear bumper corner, which hidden driver-assistance unit may need specialist checking even if paint barely scuffed?",
+      "options": [
+        "The front radar module behind the grille emblem",
+        "The forward camera behind the interior mirror",
+        "The blind-spot radar pod behind rear bumper plastic",
+        "The steering-angle sensor inside the steering column"
+      ],
+      "answer": 2,
+      "explanation": "Blind-spot radar brackets hide behind flexible rear bumper corners; light parking impacts can bend the mount out of aim invisibly."
+    },
+    {
+      "id": "q4",
+      "question": "What happens further down a highway if a front camera or radar sits even slightly out of angular aim?",
+      "options": [
+        "Nothing at speed; small errors matter only when parking",
+        "The system corrects itself within a few kilometres",
+        "Only the warning chime changes; braking is unaffected",
+        "The aim lands metres off target, so aids misjudge"
+      ],
+      "answer": 3,
+      "explanation": "Small angular errors diverge rapidly over distance, causing braking or lane-keeping systems to misjudge vehicle position."
+    },
+    {
+      "id": "q5",
+      "question": "What distinguishes static ADAS calibration from dynamic calibration in workshop procedures?",
+      "options": [
+        "Static aims at target boards; dynamic needs a drive",
+        "Static is done at home; dynamic needs a workshop",
+        "Static is for radars; dynamic is only for cameras",
+        "Static is a quick check; dynamic is the full repair"
+      ],
+      "answer": 0,
+      "explanation": "Some makers require stationary geometric target boards on a level bay floor, others a prescribed road drive, and many require both."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-automatic-shift-symptoms.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-automatic-shift-symptoms.ar.json
new file mode 100644
index 0000000..f883876
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-automatic-shift-symptoms.ar.json
@@ -0,0 +1,219 @@
+{
+  "minutes": 18,
+  "recap": "في درسي العناية بالقابض وناقل الحركة وسياق رموز الأعطال تعلّمت التحقق مما إذا كان صندوق التروس يضم مقياس زيت أم يحتاج خدمة مغلقة، ولماذا لا يثبت رمز العطل وحده تلف وحدة ميكانيكية. والآن ستربط تأخر التعشيق وارتفاع الدوران بين التبديلات والاهتزاز بحالة الزيت أو الحساسات أو التآكل الداخلي، وتفهم أهمية مطابقة مواصفة الزيت وإجراء الحرارة.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "يخشى كثير من السائقين الأسوأ لحظة تأخر تبديل السرعات في القير الأوتوماتيكي أو تعثر تعشيق وضع القيادة أو ظهور رجّة خفيفة في الصعود. غير أن نواقل الحركة الأوتوماتيكية تعتمد بشدة على حالة الزيت الهيدروليكي ومستواه الدقيق عند حرارة محددة ونظافة إشارات الحساسات القادمة من المحرك. ويمكن لاكتشاف نقص الزيت أو خطأ مواصفته أو عطل حساس مبكرًا أن ينقذك من توضيب كامل للصندوق.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "ربط تأخر التعشيق وارتفاع الدوران بين التبديلات والاهتزاز بأسبابها الجذرية",
+      "body": "ترشد ثلاثة أعراض شائعة عملية التشخيص دون فتح الصندوق. أولًا، تأخر التعشيق—أي التوقف الملحوظ بعد النقل من التوقف إلى القيادة أو الرجوع خصوصًا على البارد—غالبًا ما يشير إلى نقص مستوى الزيت أو تيبّس الأختام مع العمر أو انسداد جزئي في الفلتر يضعف إمداد المضخة.\n\nثانيًا، ارتفاع الدوران بين التبديلات (Flare) يحدث عندما يقفز عداد دورات المحرك لحظة بين ترسين قبل أن يلتقط الترس التالي برجة خفيفة، وهو يلمّح إلى انزلاق مجموعات الكلتش الداخلية أو بطء صمامات مخ القير أو تدهور قدرة الزيت على الاحتكاك. ثالثًا، الرجّة الإيقاعية اللطيفة عند السير الثابت—التي تشبه القيادة فوق مطبات تحذيرية خفيفة—ترتبط غالبًا بقابض محول العزم بسبب قدم الزيت أو تقطيع خفيف في المحرك ينتقل عبر المحول المقفل.\n\nابدأ دائمًا بقراءة رموز وحدتي المحرك وناقل الحركة معًا، لأن خلل حساس الخانق أو تدفق الهواء أو سرعة العجلات يفرض تبديلات قاسية أو مرتبكة رغم سلامة التروس الداخلية."
+    },
+    {
+      "type": "text",
+      "heading": "أهمية مطابقة مواصفة زيت المصنع وإجراء فحص الحرارة الدقيق",
+      "body": "تعتمد النواقل الأوتوماتيكية الحديثة ونواقل القابض المزدوج (DCT) والتعشيق المستمر (CVT) على إضافات احتكاك كيميائية دقيقة للغاية. وصب زيت «عام متعدد الاستخدام» أو خلط زيت أوتوماتيكي عادي مع ناقل CVT يسبّب فورًا اهتزازًا أو انزلاقًا أو تلف صمامات التحكم.\n\nوبالأهمية نفسها يتمدد زيت القير بوضوح مع ارتفاع حرارته. وتلغي معظم الصناديق المغلقة الحديثة مقياس الزيت داخل حجرة المحرك، وتتطلب قراءة حرارة الزيت الحية بجهاز تشخيص قبل فتح سدادة الفائض على رافعة مستوية. فالتعبئة الزائدة تخفق الزيت إلى فقاعات هوائية تحرم المضخة وترفع الحرارة، والنقص يحرق الكلتشات. راجع الكتيّب للمواصفة الدقيقة، ولا توافق على غسيل قسري لصندوق مهمل ذي زيت محترق دون استشارة مختص."
+    },
+    {
+      "type": "diagram",
+      "heading": "فرز مؤشرات القير الأوتوماتيكي قبل الحكم بتلفه",
+      "spec": {
+        "type": "section",
+        "direction": "top_to_bottom",
+        "layers": [
+          {
+            "id": "delay",
+            "label": "تأخر تعشيق القيادة أو الرجوع",
+            "thickness": "medium"
+          },
+          {
+            "id": "flare",
+            "label": "قفز الدوران بين التبديلات",
+            "thickness": "medium"
+          },
+          {
+            "id": "shudder",
+            "label": "رجّة خفيفة أثناء السير الثابت",
+            "thickness": "medium"
+          },
+          {
+            "id": "rules",
+            "label": "زيت مطابق + فحص حرارة + قراءة رموز",
+            "thickness": "thick"
+          }
+        ],
+        "notes": {
+          "delay": "افحص المستوى والأختام الباردة والفلتر أولًا.",
+          "flare": "غالبًا تآكل كلتشات أو بطء صمامات أو ضعف الزيت.",
+          "shudder": "استبعد تقطيع المحرك قبل اتهام محول العزم.",
+          "rules": "افحص وحدتي المحرك والقير وطابق رمز زيت المصنع."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "تسلسل منظّم لفرز أعراض ناقل الحركة الأوتوماتيكي",
+      "items": [
+        "احفظ جميع رموز أعطال المحرك وناقل الحركة قبل مسح الذاكرة مع ملاحظة أي تقطيع أو خلل حساسات سرعة أو صمامات تبديل.",
+        "دوّن توقيت العرض بدقة في الدفتر: تأخر بارد فقط عند التعشيق، أو ارتفاع دوران بين ترسين محددين، أو رجّة لطيفة عند سرعة ثابتة.",
+        "انظر أسفل السيارة المتوقفة وهي باردة دون رفعها بحثًا عن بقع زيت حمراء أو بنية أو كهرمانية حول وجه الكارتير أو خطوط المبرد أو صوف العكوس.",
+        "راجع كتيّب المالك لتعرف هل يضم القير مقياسًا للمالك (مع اتباع شرط الحرارة والاستواء بدقة) أم أنه مغلق يتطلب فحصًا حراريًا بالورشة.",
+        "تحقق من رمز زيت المصنع الدقيق قبل أي خدمة؛ وإذا بدت رائحة الزيت محترقة أو ظهرت برادة لامعة فاستشر مختص نواقل حركة قبل أي غسيل."
+      ],
+      "pictures": [
+        {
+          "step": 2,
+          "picture": {
+            "brief": "لقطة نهارية منخفضة أسفل مقدمة سيارة متوقفة تُظهر أرضية خرسانية جافة نظيفة بجانب حافة كارتير قير أوتوماتيكي يظهر حولها رشح زيت كهرماني خفيف داكن، دون أيدٍ أو أدوات.",
+            "alt": "رشح زيت خفيف حول حافة كارتير ناقل الحركة."
+          }
+        },
+        {
+          "step": 4,
+          "picture": {
+            "brief": "مقارنة مقربة جانبية فوق مناديل ورقية بيضاء نظيفة تُظهر نقطتين صغيرتين من زيت قير أوتوماتيكي: واحدة شفافة حمراء ياقوتية نظيفة بجانب أخرى بنية داكنة عكرة محترقة، بإضاءة واضحة متوازنة.",
+            "alt": "مقارنة بين قطرة زيت قير أحمر نظيف وأخرى بنية محترقة."
+          }
+        }
+      ]
+    },
+    {
+      "type": "image",
+      "heading": "التمييز بين الصندوق المغلق والصندوق ذي المقياس",
+      "picture": {
+        "brief": "لقطة قريبة داخل حجرة محرك بارد مفتوح تُظهر يد فني بقفاز تشير إلى فتحة تعبئة قير مغلقة بغطاء مثبّت بجانب مقبض مقياس زيت المحرك الأحمر لإبراز الفرق، مع نظارات واقية والمحرك مطفأ.",
+        "alt": "مقارنة بين فتحة قير مغلقة ومقياس زيت المحرك العادي."
+      },
+      "caption": "لا تخلط بين مقياس زيت المحرك وغطاء تعبئة قير مغلق؛ فكثير من القير الحديث وCVT يتطلب فحصًا حراريًا بجهاز تشخيص على رافعة مستوية."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "فحص رموز وحدتي المحرك وناقل الحركة معًا لأن تقطيع المحرك يشبه رجّة القير.",
+        "استخدام رمز زيت المصنع المخصص تمامًا لناقلك الأوتوماتيكي أو DCT أو CVT.",
+        "قياس المستوى فقط على أرض مستوية ووفق إجراء الحرارة المحدد بالكتيّب.",
+        "استشارة مختص قبل تنفيذ غسيل قوي لصندوق يحتوي زيتًا داكنًا محترقًا."
+      ],
+      "bad": [
+        "سكب زيت عام «يصلح لكل السيارات» داخل ناقل CVT أو قابض مزدوج.",
+        "فحص قير أوتوماتيكي وهو بارد ومتوقف بينما يشترط الكتيّب الدفء والخمول.",
+        "تعبئة زيت زائد لتعويض تأخر التعشيق مما يخفق رغوة هوائية داخل المضخة.",
+        "تجاهل تنقيط خطوط مبرد القير حتى يحرق نقص الزيت الكلتشات الداخلية."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تمد يدك أبدًا داخل حجرة محرك يعمل قرب المراوح أو السيور عند فحص مقياس زيت القير، ولا تنزل أسفل سيارة مرفوعة بالرافعة لفحص سدادات الفائض المغلقة. وقد يشتعل زيت القير المتسرب قرب أنابيب العادم الحارقة مسببًا حريقًا أسفل السيارة؛ فعِالج التسربات فورًا في ورشة مؤهلة."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "قفز الدوران بين التبديلات",
+          "original": "Transmission shift flare",
+          "meaning": "ارتفاع وجيز غير مرغوب في دورات المحرك بين الغيارات بسبب تأخر تسليم الكلتش أو ضعف الضغط أو الانزلاق."
+        },
+        {
+          "term": "رجّة محول العزم",
+          "original": "Torque-converter clutch shudder",
+          "meaning": "اهتزاز خفيف يشبه السير فوق مطبات تنبيهية عند حمل خفيف ثابت بسبب انزلاق متكرر في كلتش القفل."
+        },
+        {
+          "term": "ناقل CVT / DCT",
+          "original": "Continuously variable / Dual-clutch transmission",
+          "meaning": "تصميمان متخصصان لنواقل الحركة يتطلبان زيوتًا بمواصفات احتكاك مخصصة لا تتوافق مع الزيوت التقليدية."
+        },
+        {
+          "term": "فحص أنبوب الفائض الحراري",
+          "original": "Temperature-controlled overflow check",
+          "meaning": "إجراء ضبط مستوى الصندوق المغلق على رافعة مستوية بعد تأكيد جهاز الفحص درجة حرارة الزيت المصنعية."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "تأخر تعشيق القيادة والرجوع يلمّح لنقص المستوى أو تيبّس الأختام، وقفز الدوران يدل على انزلاق، ورجّة السير الثابت قد تنبع من محول العزم أو تقطيع المحرك.",
+    "اقرأ دائمًا رموز وحدتي المحرك والقير معًا قبل الحكم بتلف الأجزاء الميكانيكية.",
+    "لا تخلط الزيوت أبدًا—تتطلب نواقل الأوتوماتيك وCVT وDCT مواصفات مصنعية دقيقة تُفحص عند الحرارة المحددة.",
+    "أوقف السيارة عند تسرب الزيت قرب العادم الساخن واستشر مختصًا قبل غسيل الزيت الداكن المحترق."
+  ],
+  "exercise": {
+    "title": "التحقق من نوع ناقل الحركة وقواعد زيته في سيارتك",
+    "steps": [
+      "اقرأ صفحتي المواصفات والصيانة في كتيّب المالك لتدوين نوع ناقل الحركة الدقيق (أوتوماتيكي تقليدي أم CVT أم DCT أم يدوي).",
+      "دوّن رمز مواصفة الزيت الدقيق وهل يذكر الكتيّب فحصًا بمقياس للمالك أم يحيل الفحص للورشة.",
+      "أعدّ ملاحظة من ثلاثة صفوف تطابق تأخر التعشيق وقفز الدوران ورجّة السير بفحوصات الزيت والحساسات المطلوبة قبل افتراض عطل داخلي.",
+      "اذكر خطرين للتعبئة الزائدة لزيت القير وسببًا واحدًا قد يجعل تقطيع المحرك يبدو كرجّة محول عزم."
+    ],
+    "doneWhen": "تكون قد وثّقت نوع الناقل ورمز الزيت وطريقة الفحص مع ملاحظات الأعراض الثلاثية.",
+    "safety": [
+      "نفّذ هذا التحقق عبر كتيّب المالك والدفتر فقط، وأبقِ يديك بعيدًا عن المراوح والسيور في أي محرك يعمل.",
+      "لا تنزل أسفل سيارة مرفوعة برافعة طريق لفحص سدادة فائض قير مغلق."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "أثناء التسارع الثابت قفز دوران المحرك للحظة بين الترس الثاني والثالث قبل أن يتعشق الثالث بضربة خفيفة. ما اسم هذا العرض؟",
+      "options": [
+        "قفز الدوران بسبب انزلاق أو بطء الضغط",
+        "تأخر التعشيق بسبب نقص السائل عند البرودة",
+        "رجفة محول العزم بسبب السائل القديم",
+        "نزول طبيعي لأن العلبة تختار غيارًا أدنى"
+      ],
+      "answer": 0,
+      "explanation": "يحدث قفز الدوران عندما يفلت الكلتش المغادر قبل أن يمسك القادم بقوة، ما يوجه الشك إلى الزيت أو الصمامات أو التآكل."
+    },
+    {
+      "id": "q2",
+      "question": "لماذا قد يتلف سكب زيت «عام متعدد» داخل ناقل CVT أو قابض مزدوج حديث فورًا؟",
+      "options": [
+        "الزيت العام أثقل فترتفع حرارة المضخة",
+        "كيمياء الاحتكاك الخطأ تتلف الكلتشات والصمامات",
+        "خلط الأنواع يغيّر لون السائل ويجعله يرغو",
+        "السائل العام يفتقر إلى الصبغة الحمراء التي تقرؤها الحساسات"
+      ],
+      "answer": 1,
+      "explanation": "تختلف إضافات الاحتكاك جذريًا بين الأوتوماتيك التقليدي والقابض المزدوج وأحزمة CVT؛ والزيت الخاطئ يفسد التماسك والصمامات."
+    },
+    {
+      "id": "q3",
+      "question": "لماذا تقرأ الورش حرارة زيت القير الحية بجهاز تشخيص قبل فتح سدادة الفائض في الصندوق المغلق؟",
+      "options": [
+        "السائل الساخن يُصرَّف أسرع فينتهي العمل بسرعة",
+        "حاسوب العلبة يقفل السدادة حتى تسخن",
+        "الزيت يتمدد بالحرارة فيختل المستوى الصحيح",
+        "السائل البارد ثقيل جدًا فلا يظهر له مستوى أبدًا"
+      ],
+      "answer": 2,
+      "explanation": "يتغير حجم الزيت بوضوح مع الحرارة؛ فالقياس في غير حرارته المقررة يترك الصندوق ناقصًا أو زائد التعبئة."
+    },
+    {
+      "id": "q4",
+      "question": "أي مشكلة خارج صندوق التروس نفسه قد تحاكي رجّة محول العزم أثناء السير الهادئ؟",
+      "options": [
+        "عدم اتزان العجلات الأمامية عند سرعة معينة",
+        "أقراص مكابح ملتوية تُحس عند الكبح فقط",
+        "قواعد محرك بالية تضرب عند الانطلاق",
+        "تقطيع خفيف بالمحرك ينتقل عبر القفل الكامل"
+      ],
+      "answer": 3,
+      "explanation": "عندما يقفل محول العزم ينقل دوران المحرك مباشرةً للعجلات، فيبدو التقطيع الخفيف شبيهًا تمامًا برجّة محول العزم."
+    },
+    {
+      "id": "q5",
+      "question": "ماذا يحدث داخل القير الأوتوماتيكي إذا عبّأ أحدهم زيتًا فوق الحد الأقصى المسموح به بوضوح؟",
+      "options": [
+        "الضغط الإضافي ينظّف الرواسب عن نوابض الصمامات",
+        "تخفق التروس رغوة هوائية تحرم المضخة والأختام",
+        "المستوى الأعلى يبرّد محول العزم في الصعود",
+        "التعبئة الزائدة تحمي الكلتشات القديمة من الانزلاق"
+      ],
+      "answer": 1,
+      "explanation": "تولّد التعبئة الزائدة فقاعات هوائية قابلة للانضغاط فتفقد الكلتشات إحكامها وترتفع الحرارة وتبدأ التسربات الرغوية."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-automatic-shift-symptoms.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-automatic-shift-symptoms.en.json
new file mode 100644
index 0000000..becf356
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-automatic-shift-symptoms.en.json
@@ -0,0 +1,219 @@
+{
+  "minutes": 18,
+  "recap": "In the clutch and transmission health lesson and the trouble-code context lesson, you learned to check whether a gearbox has an owner dipstick or requires sealed-unit servicing, and why fault codes never prove a bad mechanical unit on their own. Now you will connect automatic shift delays, flares, and shudder to fluid, sensor, or internal wear causes—and see why exact fluid specs and temperature checks are critical.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "Many drivers fear the worst the instant an automatic transmission shifts late, pauses into Drive, or shudders gently up a mild slope. Yet automatic gearboxes depend tightly on hydraulic fluid condition, exact fluid level at a specific temperature, and clean electronic sensor data from the engine. Catching wrong fluid, low level, or a faulty speed sensor early can save a complete transmission rebuild.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Connecting delayed engagement, shift flare, and shudder to root causes",
+      "body": "Three common shift symptoms guide diagnosis without opening the gearbox. First, delayed engagement—pausing noticeably after moving from Park into Drive or Reverse, especially when cold—often points to low fluid level, degraded seals hardening with age, or a partially clogged filter screen starving the hydraulic pump.\n\nSecond, shift flare happens when engine revs jump upwards briefly between gears before the next gear bites with a slight thump. Flare hints at slipping internal clutch packs, worn valve-body solenoids, or contaminated fluid losing friction grip. Third, gentle rhythmic shudder at steady cruising speed—feeling like driving over faint rumble strips—commonly signals torque-converter clutch (TCC) shudder from aged fluid or a misfiring engine transferring vibration through the locked converter.\n\nAlways scan both engine and transmission control modules first: an inaccurate throttle-position, mass-airflow, or wheel-speed signal frequently forces harsh or erratic shifts even when internal gears remain completely healthy."
+    },
+    {
+      "type": "text",
+      "heading": "Why exact fluid specifications and temperature procedures are mandatory",
+      "body": "Modern automatic, dual-clutch (DCT), and continuously variable (CVT) transmissions rely on tightly engineered chemical friction modifiers. Pouring in a generic 'universal' oil—or mixing conventional automatic fluid into a CVT belt drive—causes instant shudder, slipping clutches, or ruined valve solenoids.\n\nJust as crucial, transmission fluid expands noticeably as it heats up. Many modern sealed gearboxes eliminate the under-bonnet dipstick entirely and require a workshop technician to read live transmission-fluid temperature via a diagnostic scanner before inspecting a standpipe overflow plug on a level lift. Overfilling whips fluid into foamy bubbles that starve pumps and overheat seals; underfilling lets clutches burn dry. Check your manual for exact fluid codes, never power-flush a neglected dark-smelling unit blindly without specialist advice, and refer leaks or internal codes to an equipped transmission workshop."
+    },
+    {
+      "type": "diagram",
+      "heading": "Separating automatic shift clues before condemning the gearbox",
+      "spec": {
+        "type": "section",
+        "direction": "top_to_bottom",
+        "layers": [
+          {
+            "id": "delay",
+            "label": "Delayed Drive/Reverse engage",
+            "thickness": "medium"
+          },
+          {
+            "id": "flare",
+            "label": "Rev flare between gear shifts",
+            "thickness": "medium"
+          },
+          {
+            "id": "shudder",
+            "label": "Rumble-strip cruise shudder",
+            "thickness": "medium"
+          },
+          {
+            "id": "rules",
+            "label": "Exact spec fluid + temp check + scan",
+            "thickness": "thick"
+          }
+        ],
+        "notes": {
+          "delay": "Check level, cold seals, and filter restriction first.",
+          "flare": "Often worn packs, solenoid lag, or tired fluid grip.",
+          "shudder": "Rule out engine misfires before blaming torque converter.",
+          "rules": "Scan engine and gearbox modules; match factory fluid code."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Disciplined automatic-transmission triage sequence",
+      "items": [
+        "Save every engine and transmission trouble code before erasing memory, noting misfires, wheel-speed glitches, or shift-solenoid electrical faults.",
+        "Record exact symptom timing in a notebook: cold-only delay into Drive, flare between specific gears, or gentle shudder while cruising at steady light throttle.",
+        "Look underneath a parked cold vehicle without lifting for reddish, brown, or amber oily puddles around the transmission pan seam, cooler lines, or axle seals.",
+        "Consult your owner manual to verify whether your gearbox has a dipstick (checking warm/level rules exactly) or is sealed for workshop temperature-controlled level inspection.",
+        "Confirm the exact manufacturer fluid specification before any service; if fluid smells sharply burnt or dark glitter appears, consult a transmission specialist before requesting a flush."
+      ],
+      "pictures": [
+        {
+          "step": 2,
+          "picture": {
+            "brief": "Close low-angle daylight view under the front edge of a parked car showing a clean dry concrete floor beside a transmission sump pan seam with faint dark amber oil dampness along the gasket edge, no hands or tools.",
+            "alt": "Transmission sump pan seam showing faint oil dampness."
+          }
+        },
+        {
+          "step": 4,
+          "picture": {
+            "brief": "Close side-angle macro comparison on clean white lint-free paper towels showing two small drops of automatic transmission fluid: one translucent ruby-red clean drop beside one dark brown murky burnt drop, crisp even light.",
+            "alt": "Clean translucent red transmission fluid beside dark burnt brown fluid."
+          }
+        }
+      ]
+    },
+    {
+      "type": "image",
+      "heading": "Distinguishing sealed gearboxes from dipstick units",
+      "picture": {
+        "brief": "Close view inside a cool open engine bay showing a technician's gloved hand pointing at a locked capped transmission fill port beside a bright red engine oil dipstick handle to show the difference, safety glasses worn, engine off.",
+        "alt": "Capped transmission port compared with a standard engine oil dipstick."
+      },
+      "caption": "Never confuse an engine dipstick with a sealed gearbox fill cap; modern automatics and CVTs commonly require scanner-monitored temperature checks on a level lift."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Scanning engine and transmission modules together because engine misfires mimic gearbox shudder.",
+        "Using strictly the exact factory fluid code designed for your automatic, DCT, or CVT unit.",
+        "Checking fluid level only on flat ground at the exact temperature procedure in the manual.",
+        "Seeking specialist advice before performing aggressive flushes on severely dark burnt fluid."
+      ],
+      "bad": [
+        "Pouring universal 'one-fluid-fits-all' bottle oil into a CVT or dual-clutch transmission.",
+        "Checking a cold parked automatic when the manual requires warm engine-idling level checks.",
+        "Overfilling fluid to compensate for delayed shifting, whipping air foam inside the pump.",
+        "Ignoring small cooler-line drips until low fluid burns internal friction packs dry."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never reach into a running engine bay near cooling fans or belts when checking an idling transmission dipstick, and never crawl beneath a raised car on a jack to inspect sealed drain/overflow plugs. Automatic fluid leaks near scorching exhaust pipes can ignite an underbody fire—fix active leaks promptly at a qualified workshop."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Shift flare",
+          "original": "Transmission shift flare",
+          "meaning": "A brief unwanted jump in engine revs between gear changes caused by delayed clutch hand-off, low pressure, or slipping packs."
+        },
+        {
+          "term": "TCC shudder",
+          "original": "Torque-converter clutch shudder",
+          "meaning": "A gentle vibration like faint rumble strips at light cruising load when the converter lock-up clutch slips repeatedly."
+        },
+        {
+          "term": "CVT / DCT",
+          "original": "Continuously variable / Dual-clutch transmission",
+          "meaning": "Specialist automatic architectures needing dedicated friction-matched fluids incompatible with conventional automatic oils."
+        },
+        {
+          "term": "Standpipe check",
+          "original": "Temperature-controlled overflow check",
+          "meaning": "A sealed-gearbox level procedure done on a level workshop lift once a scanner confirms exact factory fluid temperature."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Delayed Drive/Reverse engagement hints at low level or ageing seals; shift flare signals slipping hand-off; cruise shudder often traces to converter lock-up or engine misfires.",
+    "Always scan both engine and transmission modules before condemning mechanical internals.",
+    "Never mix fluids—automatics, CVTs, and DCTs demand exact factory specifications checked at the prescribed temperature.",
+    "Stop for active leaks near hot exhausts and consult specialists before flushing dark burnt fluid."
+  ],
+  "exercise": {
+    "title": "Verify your vehicle's transmission type and fluid rules",
+    "steps": [
+      "Read your owner manual's Specifications and Maintenance pages to record your exact transmission type (conventional automatic, CVT, DCT, or manual).",
+      "Write down the exact fluid specification code and whether the handbook lists an owner dipstick check or directs servicing to a workshop.",
+      "Build a three-row note matching Delayed Engagement, Shift Flare, and Cruise Shudder to the fluid/sensor checks needed before assuming internal failure.",
+      "List two dangers of overfilling transmission fluid and one reason an engine misfire can masquerade as converter shudder."
+    ],
+    "doneWhen": "You have verified your exact transmission type, fluid code, and check method alongside the three-row symptom notes.",
+    "safety": [
+      "Complete this lookup strictly in the owner manual and notebook; keep hands clear of moving fans and belts on any running vehicle.",
+      "Never crawl beneath a jacked car to inspect a sealed gearbox overflow plug."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "While accelerating steadily, engine revs briefly jump upwards between second and third gear before the next gear engages with a slight thump. What is this symptom called?",
+      "options": [
+        "Shift flare from slipping hand-off or pressure lag",
+        "Delayed engagement from low fluid when cold",
+        "Torque-converter shudder from aged fluid",
+        "Normal kickdown as the gearbox picks a lower gear"
+      ],
+      "answer": 0,
+      "explanation": "Shift flare means the outgoing clutch released slightly before the incoming clutch grabbed firmly—pointing toward fluid, solenoid, or pack wear."
+    },
+    {
+      "id": "q2",
+      "question": "Why can pouring a 'universal' automatic transmission oil into a modern CVT or dual-clutch gearbox cause immediate damage?",
+      "options": [
+        "Universal oil is thicker, so the pump overheats",
+        "Wrong friction chemistry ruins clutches and valves",
+        "Mixing brands makes the fluid change colour and foam",
+        "Generic fluid lacks the red dye the sensors read"
+      ],
+      "answer": 1,
+      "explanation": "Friction modifiers differ sharply between conventional torque-converter units, wet dual clutches, and CVT steel push-belts; wrong fluid destroys grip and valves."
+    },
+    {
+      "id": "q3",
+      "question": "Why do workshops read live transmission-fluid temperature with a scan tool before opening a sealed gearbox overflow plug?",
+      "options": [
+        "Hot fluid drains faster, so the job finishes sooner",
+        "The gearbox computer locks the plug until it is hot",
+        "Fluid expands with heat, shifting true full level",
+        "Cold fluid is too thick to show any level at all"
+      ],
+      "answer": 2,
+      "explanation": "Automatic fluid changes volume noticeably across temperature; setting level too hot leaves it low when cold, and too cold causes overfilling."
+    },
+    {
+      "id": "q4",
+      "question": "Which problem outside the gearbox itself can closely mimic torque-converter shudder during gentle highway cruising?",
+      "options": [
+        "Front wheel imbalance at one highway speed",
+        "Warped brake discs felt only while braking",
+        "Worn engine mounts thumping when pulling away",
+        "Light engine misfire felt through locked drive"
+      ],
+      "answer": 3,
+      "explanation": "A locked converter couples engine torque directly to the wheels, letting mild ignition misfires feel almost identical to TCC shudder."
+    },
+    {
+      "id": "q5",
+      "question": "What happens inside an automatic transmission if someone overfills fluid well above its specified full level?",
+      "options": [
+        "Extra pressure cleans sludge from valve springs",
+        "Gears whip air foam, starving pumps and seals",
+        "Higher level keeps torque converters cooler uphill",
+        "Overfilling protects worn clutches from slipping"
+      ],
+      "answer": 1,
+      "explanation": "Aeration foams the hydraulic fluid so it compresses like air instead of clamping clutches smoothly, causing heat, slipping, and foaming leaks."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-hydraulics-overview.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-hydraulics-overview.ar.json
new file mode 100644
index 0000000..575f01d
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-hydraulics-overview.ar.json
@@ -0,0 +1,251 @@
+{
+  "minutes": 18,
+  "recap": "في درس فحص تآكل المكابح تعلّمت تمييز تآكل التيل وتخدد الأقراص وتشقق الخراطيم المرنة بصريًا، وعرفت لماذا تعني الدواسة الإسفنجية التوقف الفوري. كما أدركت أن الدوائر الهيدروليكية للمكابح أنظمة سلامة حرجة لا تحتمل الخطأ. والآن ستفهم لماذا يتدهور سائل المكابح بسبب الرطوبة بمرور الوقت، وكيف تمنع حساسات مانع الانغلاق انغلاق العجلات، ومتى تلزم إجراءات تنفيس متخصصة.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "توقف المكابح سيارة ثقيلة عبر تحويل قوة قدمك إلى ضغط هيدروليكي هائل—ومع ذلك يتعامل كثير من الملاك مع سائل المكابح كسائل يدوم مدى الحياة دون تبديل. كما يشعر سائقون كُثر بنبض سريع تحت الدواسة عند التوقف الطارئ فيرفعون أقدامهم ظنًا بأنه عطل بدل نظام مانع الانغلاق (ABS). إن فهم تكامل السائل والحساسات وصمامات مانع الانغلاق يحافظ على كل توقف آمنًا ومتوقعًا.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "لماذا يمتص سائل المكابح الرطوبة مع الوقت ويحتاج للتبديل الدوري",
+      "body": "تستخدم معظم سيارات الركاب سائل مكابح هيدروليكيًا ذا أساس جلايكولي يطابق التصنيف المطبوع على غطاء الأسطوانة الرئيسية وكتيّب المالك (مع منع خلط الأنواع غير المتوافقة). يتميز هذا السائل بخاصية امتصاص الرطوبة؛ فحتى داخل نظام مغلق تتسلل رطوبة مجهرية ببطء عبر الخراطيم المطاطية وفتحة تنفيس الغطاء عبر الأشهر والسنوات.\n\nيولّد الماء خطرين مخفيين. أولًا، عند الكبح القوي المتكرر أو المنحدرات الجبلية الطويلة قد تغلي الرطوبة الممتصة داخل الكاليبر وتتحول إلى فقاعات بخار. وبخلاف السائل، ينضغط البخار بسهولة فتصبح الدواسة إسفنجية فجأة أو تهبط إلى الأرض مع فقدان مخيف لقوة التوقف. ثانيًا، يصدّئ الماء المحبوس أنابيب المكابح الفولاذية ومكابس الكاليبر وصمامات وحدة مانع الانغلاق من الداخل.\n\nلهذا تنص جداول الصيانة على تبديل سائل المكابح دوريًا بناءً على الزمن بقدر المسافة، باستخدام سائل جديد من عبوة مغلقة. ولأن السائل يتلف الطلاء ويهيّج الجلد والعينين، أبقِ الغطاء محكم الإغلاق وراجع سجل الصيانة بدل فتح الأسطوانة الرئيسية أو التخمين داخلها."
+    },
+    {
+      "type": "text",
+      "heading": "كيف تعمل حساسات سرعة العجلات ومتى يلزم استخدام أدوات تنفيس متخصصة",
+      "body": "عند التوقف الطارئ على طريق مبلل أو حصوي، تنزلق الإطارات المقفلة وتفقد القدرة على التوجيه. يراقب مانع الانغلاق كل عجلة بحساس سرعة يقرأ حلقة مسنّنة أو ترميزًا مغناطيسيًا على محور العجلة. وعندما تتباطأ عجلة فجأة باتجاه الانغلاق، تنبض صمامات وحدة مانع الانغلاق بسرعة فائقة لتبقي الإطار عند حد التماسك الأقصى وتتيح لك الالتفاف حول العائق.\n\nوبسبب احتواء هذه الوحدة على ممرات وحجرات صمامات بالغة الدقة، لا يخرج الهواء المحبوس داخلها دائمًا عبر التنفيس اليدوي التقليدي بالدواسة. ويتطلب استبدال الوحدة أو الأسطوانة الرئيسية أو إفراغ الخزان جهاز تشخيص مصنعيًا يشغّل الصمامات والمضخة إلكترونيًا أثناء التنفيس، مع تحقق آمن بعد الخدمة.\n\nتندرج هيدروليك المكابح ضمن أعمال المختصين الحرجة للسلامة؛ فأي دواسة إسفنجية أو هبوط مفاجئ في السائل أو إضاءة لمبة المكابح الحمراء أو لمبة مانع الانغلاق الصفراء أو ترشّح خرطوم تستوجب التوقف الآمن وطلب ورشة مؤهلة."
+    },
+    {
+      "type": "diagram",
+      "heading": "تكامل عمل الضغط الهيدروليكي وحساسات مانع الانغلاق",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          {
+            "id": "pedal",
+            "label": "دواسة المكابح والمؤازر",
+            "kind": "source"
+          },
+          {
+            "id": "master",
+            "label": "الأسطوانة الرئيسية والسائل",
+            "kind": "part"
+          },
+          {
+            "id": "abs",
+            "label": "وحدة صمامات مانع الانغلاق",
+            "kind": "control"
+          },
+          {
+            "id": "caliper",
+            "label": "الكاليبرات والتيل والأقراص",
+            "kind": "outlet"
+          },
+          {
+            "id": "wss",
+            "label": "حساس سرعة العجلة",
+            "kind": "sensor"
+          }
+        ],
+        "edges": [
+          {
+            "from": "pedal",
+            "to": "master",
+            "label": "قوة القدم",
+            "kind": "mechanical"
+          },
+          {
+            "from": "master",
+            "to": "abs",
+            "label": "ضغط السائل",
+            "kind": "water"
+          },
+          {
+            "from": "abs",
+            "to": "caliper",
+            "label": "ضغط نبضي",
+            "kind": "water"
+          },
+          {
+            "from": "wss",
+            "to": "abs",
+            "label": "إشارة الانغلاق",
+            "kind": "signal"
+          }
+        ],
+        "notes": {
+          "pedal": "الدواسة الإسفنجية أو الغاطسة تستدعي التوقف الفوري.",
+          "master": "الخزان الشفاف يُظهر المستوى؛ لا تعبئه عشوائيًا.",
+          "abs": "قد تحتاج تشغيلًا بجهاز التشخيص إذا دخلها الهواء.",
+          "caliper": "غليان الرطوبة يُضعف قوة الكبح على المنحدرات.",
+          "wss": "تلف الحلقة أو السلك يضيء لمبة مانع الانغلاق الصفراء."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "روتين آمن للمالك لفحص سائل المكابح وإشارات التحذير",
+      "items": [
+        "أوقف السيارة وهي باردة على أرض مستوية وافتح غطاء المحرك، وحدّد موقع خزان سائل المكابح الشفاف أعلى جدار حجرة المحرك دون فك غطائه.",
+        "اقرأ علامتي الحد الأدنى والأقصى من خلال الجدار البلاستيكي، ودوّن مواصفة السائل المطبوعة على الغطاء مع تاريخ آخر تبديل في سجل الصيانة.",
+        "تذكّر أن الانخفاض البطيء التدريجي غالبًا يواكب تآكل التيل الطبيعي، أما الهبوط المفاجئ فيدل على تسرب خطير يستدعي سحب السيارة للورشة فورًا.",
+        "راقب لوحة العدادات عند التشغيل: التحذير الأحمر للمكابح أو نقص السائل يوجب التوقف فورًا، واللمبة الصفراء لمانع الانغلاق تعني عمل الكبح العادي دون منع الانغلاق وتستدعي تشخيصًا سريعًا.",
+        "اترك فتح أنابيب المكابح وتبديل السائل وتغيير الحساسات وتنفيس وحدة مانع الانغلاق بالكامل لفني مكابح مؤهل."
+      ],
+      "pictures": [
+        {
+          "step": 1,
+          "picture": {
+            "brief": "لقطة قريبة في ضوء النهار داخل حجرة محرك بارد تُظهر خزان سائل مكابح شفافًا نظيفًا مثبّتًا على الجدار الخلفي مع غطائه الأسود المغلق وسطحه المرئي بين علامتي المستوى، دون أيدٍ تلمس الغطاء.",
+            "alt": "خزان سائل مكابح شفاف مغلق يظهر فيه المستوى عبر الجدار."
+          }
+        },
+        {
+          "step": 4,
+          "picture": {
+            "brief": "لقطة متوسطة داخل ورشة خلف مجموعة مكابح أمامية لسيارة على رافعة تُظهر فنيًا يرتدي نظارات واقية يشير دون أدوات إلى سلك حساس سرعة العجلة الموجّه بانتظام بعيدًا عن القرص والخرطوم.",
+            "alt": "فني يشير إلى سلك حساس سرعة العجلة خلف حامل المحور."
+          }
+        }
+      ]
+    },
+    {
+      "type": "image",
+      "heading": "كيف تُضعف الرطوبة أجزاء المكابح من الداخل",
+      "picture": {
+        "brief": "مقارنة مقربة متجاورة على صينية ورشة رمادية محايدة تُظهر مكبس مكابح معدنيًا نظيفًا جافًا بحلقته المطاطية بجانب مكبس متآكل ومنقّر بالصدأ وبقايا بنية، بإضاءة متوازنة واضحة دون أيدٍ.",
+        "alt": "مكبس مكابح نظيف بجانب آخر متآكل ومصدأ."
+      },
+      "caption": "تُصدّئ الرطوبة الممتصة في سائل المكابح القديم الأنابيب الفولاذية ومكابس الكاليبر وصمامات مانع الانغلاق الدقيقة بصمت من الداخل."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "جدولة تبديل سائل المكابح حسب الزمن وفاصل الكتيّب بسائل جديد من عبوة مغلقة مطابقة.",
+        "فحص مستوى السائل من خلال جدار الخزان الشفاف قبل التفكير في أي إضافة.",
+        "إبقاء الضغط ثابتًا وقويًا عند نبض مانع الانغلاق في التوقف الطارئ مع مواصلة التوجيه.",
+        "الاتصال بورشة مؤهلة عند أي دواسة إسفنجية أو تسرب سائل أو لمبة ABS أو حاجة لتنفيس."
+      ],
+      "bad": [
+        "إضافة سائل مرارًا لخزان منخفض دون فحص تآكل التيل أو وجود تسرب.",
+        "تخزين عبوات سائل المكابح المفتوحة على رف رطب لسنوات لإعادة استخدامها.",
+        "ضخ دواسة المكابح بسرعة عند عمل مانع الانغلاق مما يفقده السيطرة الثابتة.",
+        "فتح صواميل تنفيس المكابح بنفسك في أنظمة مانع الانغلاق دون تدريب أو أجهزة."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "قد يسبب فشل المكابح الهيدروليكية حوادث قاتلة؛ لا تقد السيارة أبدًا بدواسة إسفنجية أو غاطسة أو لمبة مكابح حمراء أو تسرب سائل رطب حول عجلة أو أنبوب، بل توقف بأمان واطلب السحب. ولا تفك خراطيم المكابح أو تحاول تنفيس نظام مانع الانغلاق بنفسك، واترك جميع إصلاحات المكابح الهيدروليكية وتنفيسها الإلكتروني لمحترف مؤهل."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "سائل ماصّ للرطوبة",
+          "original": "Hygroscopic glycol brake fluid",
+          "meaning": "سائل يجذب بخار الماء من الهواء ويمتصه طبيعيًا مع الزمن مما يخفض نقطة غليانه ويحفّز الصدأ الداخلي."
+        },
+        {
+          "term": "غليان السائل (القفل البخاري)",
+          "original": "Brake fluid boiling / Vapour lock",
+          "meaning": "فقدان قساوة الدواسة عندما يغلي الماء الممتص متحولًا إلى فقاعات غاز قابلة للانضغاط داخل الكاليبر الساخن."
+        },
+        {
+          "term": "وحدة مانع الانغلاق (ABS)",
+          "original": "Anti-lock braking hydraulic unit",
+          "meaning": "كتلة إلكترونية من صمامات دقيقة ومضخة تنبض بسرعة لتعديل ضغط المكابح ومنع انغلاق العجلات."
+        },
+        {
+          "term": "الحلقة المسنّنة / المغناطيسية",
+          "original": "ABS reluctor / Magnetic encoder ring",
+          "meaning": "حلقة فولاذية مسنّنة أو ختم مغناطيسي يدور مع محور العجلة ليقرأه حساس السرعة ويكتشف التباطؤ المفاجئ."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "يمتص سائل المكابح الجلايكولي الرطوبة بمرور الزمن مما يهدد بفقاعات بخار قابلة للانضغاط عند الحرارة وبصدأ مخفي داخل الكاليبرات وصمامات ABS.",
+    "طابق دائمًا المواصفة المطبوعة على الغطاء واتبع جدول التبديل الزمني بعبوات جديدة محكمة الإغلاق.",
+    "ترصد حساسات سرعة العجلات انغلاق الإطارات فتنبض الصمامات آليًا؛ وغالبًا يتطلب إخراج الهواء داخل وحدة ABS جهاز تشخيص متخصصًا.",
+    "لا تقد مع تحذير مكابح أحمر أو هبوط سائل أو دواسة إسفنجية—توقف بأمان وسلّم أعمال المكابح الهيدروليكية لورشة مؤهلة."
+  ],
+  "exercise": {
+    "title": "مراجعة تاريخ سائل المكابح وشرح سلوك مانع الانغلاق",
+    "steps": [
+      "افتح سجل صيانة سيارتك وكتيّب المالك للتحقق من تصنيف سائل المكابح المعتمد والفاصل الزمني الموصى به للتجديد.",
+      "سجّل تاريخ آخر تجديد للسائل أو اكتب «غير معروف / يحتاج فحص ورشة» عند غياب الفاتورة.",
+      "انظر من مسافة وقوف آمنة داخل حجرة المحرك لتحديد موقع الخزان الشفاف وتأكيد وقوع مستوى السائل بين العلامتين دون لمس الغطاء أو فكه.",
+      "اشرح في أربع جمل لأحد أفراد أسرتك لماذا يتدهور سائل المكابح حتى مع قلة الكيلومترات، ولماذا يعني نبض الدواسة إبقاء الضغط ثابتًا مع التوجيه."
+    ],
+    "doneWhen": "تكون قد تحققت من مواصفة السائل وتاريخ آخر تجديد في السجل وشرحت بوضوح تدهور الرطوبة ونبض مانع الانغلاق.",
+    "safety": [
+      "يقتصر هذا التمرين على القراءة والمراقبة من الخارج والشرح فقط؛ لا تفك غطاء الخزان ولا براغي التنفيس ولا تعمل على أنابيب المكابح.",
+      "ابتعد عن أجزاء المحرك الساخنة، واتصل بورشة مؤهلة أو خدمة سحب فورًا إذا شعرت بدواسة إسفنجية أو بقيت لمبة المكابح الحمراء مضاءة."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا تجدول الشركات المصنّعة تبديل سائل المكابح حسب الزمن المنقضي حتى لو قطعت السيارة كيلومترات قليلة سنويًا؟",
+      "options": [
+        "يتبخر السائل ببطء من الخزان أثناء الوقوف",
+        "يثخن السائل مع العمر فتثقل الدواسة",
+        "تنفد إضافاته فتقل قبضة الفحمات مع الوقت",
+        "يمتص الرطوبة مع الوقت فتهبط نقطة غليانه"
+      ],
+      "answer": 3,
+      "explanation": "بفضل الخاصية الماصّة للرطوبة يتسرب الماء تدريجيًا حتى مع قلة الاستخدام، مما يرفع خطر القفل البخاري والصدأ الداخلي."
+    },
+    {
+      "id": "q2",
+      "question": "ماذا يحدث أثناء توقف طارئ إذا غلا الماء الممتص داخل كاليبر مكابح شديد السخونة؟",
+      "options": [
+        "تتصلب الدواسة كالحجر وتقفل العجلات",
+        "تضيء لمبة ABS لكن الكبح يبقى طبيعيًا",
+        "تنضغط فقاعات البخار فتلين الدواسة",
+        "يشتد الكبح لأن السائل الساخن يتمدد"
+      ],
+      "answer": 2,
+      "explanation": "السوائل لا تنضغط بينما تنضغط الغازات بسهولة، مما يسبب زيادة مخيفة في شوط الدواسة وفقدانًا خطيرًا لقوة التوقف."
+    },
+    {
+      "id": "q3",
+      "question": "أثناء توقف مفاجئ على طريق مبلل شعرت بنبض واهتزاز سريع في دواسة المكابح. كيف يتصرف السائق المتدرّب؟",
+      "options": [
+        "إبقاء الضغط ثابتًا وقويًا مع التوجيه حول العائق",
+        "ضخ الدواسة بسرعة لمساعدة صمامات الوحدة على الفتح",
+        "ترك الدواسة تمامًا وسحب مكبح اليد تدريجيًا",
+        "النقل للحياد لترك مقاومة المحرك توقف السيارة"
+      ],
+      "answer": 0,
+      "explanation": "يدل النبض على عمل مانع الانغلاق لمنع انزلاق العجلات؛ وإبقاء الضغط الثابت يتيح للوحدة تحقيق أفضل تماسك مع الحفاظ على التوجيه."
+    },
+    {
+      "id": "q4",
+      "question": "لماذا يعجز التنفيس اليدوي العادي بالدواسة غالبًا عن إخراج الهواء المحبوس داخل وحدة مانع الانغلاق؟",
+      "options": [
+        "وحدات ABS تستخدم سائلًا مختلفًا يقاوم التنفيس",
+        "لا يخرج الهواء إلا بعد قيادة السيارة مسافة طويلة",
+        "ضغطات الدواسة أبطأ من أن تحرك السائل في وحدات ABS",
+        "تحبس ممرات الصمامات الهواء حتى يشغّلها جهاز الفحص"
+      ],
+      "answer": 3,
+      "explanation": "تحوي وحدات مانع الانغلاق حجرات وقنوات مغلقة تحتاج تشغيل الصمامات والمضخة عبر جهاز الفحص لدفع الهواء المحبوس للخارج."
+    },
+    {
+      "id": "q5",
+      "question": "عند النظر عبر جدار خزان سائل المكابح المغلق لاحظت هبوط المستوى للنصف منذ العام الماضي دون تسرب رطب حول العجلات. ماذا يجب فحصه قبل الإضافة؟",
+      "options": [
+        "هل تبخر السائل في الطقس الحار",
+        "هل دفع تآكل التيل المكابس للخارج",
+        "هل انكمش مانع التسرب في غطاء الخزان",
+        "هل أصبح لون السائل أغمق مع العمر"
+      ],
+      "answer": 1,
+      "explanation": "كلما نحف تيل المكابح بقي مكبس الكاليبر ممتدًا أكثر فيحتجز سائلًا أكبر بالخطوط؛ والإضافة العشوائية تخفي التآكل وتفيض عند تبديل التيل."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-brake-hydraulics-overview.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-hydraulics-overview.en.json
new file mode 100644
index 0000000..45100b8
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-brake-hydraulics-overview.en.json
@@ -0,0 +1,251 @@
+{
+  "minutes": 18,
+  "recap": "In the brake wear inspection lesson, you learned to spot worn brake pads, scored discs, and cracked flexible brake hoses visually, and why a spongy pedal means stop immediately. You also saw that hydraulic brake circuits are critical safety systems with zero margin for error. Now you will understand why brake fluid degrades from moisture over time, how ABS wheel speed sensors prevent lock-up, and when specialist bleeding procedures are mandatory.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "Brakes stop a heavy moving vehicle by turning pedal effort into immense hydraulic pressure—yet many owners treat brake fluid as a lifetime liquid that never needs changing. Even more modern drivers feel rapid pulsing under the pedal during an emergency stop and release pressure in surprise, mistaking the anti-lock braking system (ABS) for a fault. Knowing how fluid, sensors, and ABS valves work together keeps every stop predictable and safe.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Why brake fluid absorbs moisture over time and needs periodic renewal",
+      "body": "Most passenger cars use glycol-based hydraulic brake fluid matching the exact rating printed on the master-cylinder cap and owner manual (never mix incompatible fluid types). That fluid is hygroscopic: even inside a sealed system, microscopic moisture creeps slowly through flexible rubber hoses and cap breathers over months and years.\n\nWater creates two hidden dangers. First, under repeated hard braking or long mountain descents, caliper heat can boil absorbed moisture into vapour bubbles. Unlike liquid, vapour compresses easily—turning the brake pedal suddenly spongy or sending it to the floor with frightening loss of stopping power. Second, trapped water corrodes expensive steel brake lines, caliper pistons, and ABS modulator valves from the inside out.\n\nThat is why vehicle schedules call for periodic brake-fluid flushing based on time as much as distance, using fresh sealed fluid from an unopened container. Because fluid also dissolves paint and irritates skin and eyes, keep the reservoir cap tightly closed and check your service history rather than opening or guessing inside the master cylinder."
+    },
+    {
+      "type": "text",
+      "heading": "How ABS wheel speed sensors work and when specialist bleeding is required",
+      "body": "During a panic stop on wet or gravelly roads, locked tyres skid and lose steering control. Anti-lock braking monitors each corner with a wheel speed sensor aimed at a toothed ring or magnetic encoder on the hub. When one wheel slows abruptly toward lock-up, the ABS control module pulses hydraulic valves inside its modulator block rapidly—keeping that tyre turning right on the grip limit so you can still steer around hazards.\n\nBecause those internal ABS valves contain tiny fluid passages and chambers, air trapped inside an ABS block cannot always escape through ordinary manual pedal bleeding. Replacing a modulator, master cylinder, or running the reservoir dry requires a factory-level diagnostic scan tool to cycle the internal valves and pump electronically—plus road-safe verification afterwards.\n\nBrake hydraulics are safety-critical professional territory. Any spongy pedal, sudden fluid drop, red brake warning lamp, amber ABS/stability lamp, or weeping caliper hose requires stopping safely and calling a qualified workshop."
+    },
+    {
+      "type": "diagram",
+      "heading": "How hydraulic brake force and ABS sensing work together",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          {
+            "id": "pedal",
+            "label": "Brake pedal & booster",
+            "kind": "source"
+          },
+          {
+            "id": "master",
+            "label": "Master cylinder & fluid",
+            "kind": "part"
+          },
+          {
+            "id": "abs",
+            "label": "ABS valve modulator",
+            "kind": "control"
+          },
+          {
+            "id": "caliper",
+            "label": "Calipers, pads, and discs",
+            "kind": "outlet"
+          },
+          {
+            "id": "wss",
+            "label": "Hub wheel speed sensor",
+            "kind": "sensor"
+          }
+        ],
+        "edges": [
+          {
+            "from": "pedal",
+            "to": "master",
+            "label": "Force",
+            "kind": "mechanical"
+          },
+          {
+            "from": "master",
+            "to": "abs",
+            "label": "Fluid pressure",
+            "kind": "water"
+          },
+          {
+            "from": "abs",
+            "to": "caliper",
+            "label": "Pulsed pressure",
+            "kind": "water"
+          },
+          {
+            "from": "wss",
+            "to": "abs",
+            "label": "Lock-up signal",
+            "kind": "signal"
+          }
+        ],
+        "notes": {
+          "pedal": "Spongy or sinking pedal means stop driving immediately.",
+          "master": "Translucent reservoir shows level; never top blindly.",
+          "abs": "May need diagnostic scan-tool cycling if air enters.",
+          "caliper": "Boiled moisture vapour kills stopping force on descents.",
+          "wss": "Damaged tone rings or dirty wiring trigger amber ABS lamp."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Safe owner-level brake-fluid and warning-light check routine",
+      "items": [
+        "Park a cool car on flat ground, open the bonnet, and locate the translucent brake-fluid reservoir above the driver-side bulkhead without unscrewing the cap.",
+        "Read the minimum and maximum level marks through the plastic wall and note the fluid specification stamped on the cap alongside the last flush date in your service log.",
+        "Remember that a gradual drop in fluid level often tracks normal brake-pad wear—whereas a sudden drop signals a dangerous leak needing immediate workshop recovery.",
+        "Check the dashboard on start-up: red brake or low-fluid warnings demand stopping immediately; an amber ABS lamp means normal braking works without anti-lock aid and needs prompt diagnosis.",
+        "Leave every brake-line opening, fluid flush, sensor replacement, and ABS scan-tool bleed strictly to a qualified brake technician."
+      ],
+      "pictures": [
+        {
+          "step": 1,
+          "picture": {
+            "brief": "Close daylight view inside a cool engine bay showing a clean translucent brake-fluid reservoir mounted on the bulkhead with its closed black cap and faint liquid meniscus visible between level lines, no hands touching the cap.",
+            "alt": "Closed translucent brake-fluid reservoir showing level through its wall."
+          }
+        },
+        {
+          "step": 4,
+          "picture": {
+            "brief": "Medium workshop view behind a passenger car's front brake assembly on a lift showing a technician wearing safety glasses pointing without tools at a wheel speed sensor cable routed cleanly clear of the brake disc and hose.",
+            "alt": "Technician pointing at a wheel speed sensor cable routed behind a brake hub."
+          }
+        }
+      ]
+    },
+    {
+      "type": "image",
+      "heading": "Where moisture weakens internal brake lines",
+      "picture": {
+        "brief": "Side-by-side macro comparison on a neutral grey workshop tray showing a clean dry metallic brake piston and rubber seal beside a pitted rust-stained piston coated in brownish residue, crisp even studio lighting, no hands.",
+        "alt": "Clean brake piston beside a corroded rust-pitted piston."
+      },
+      "caption": "Moisture absorbed by ageing brake fluid corrodes steel lines, caliper pistons, and tiny ABS valves invisibly from the inside."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Scheduling brake-fluid renewal by time and manual interval using sealed, matched-spec fluid.",
+        "Checking fluid level strictly through the translucent reservoir wall before topping up.",
+        "Keeping firm steady pedal pressure if ABS pulses during an emergency stop while steering.",
+        "Calling a qualified workshop for any spongy pedal, fluid leak, ABS fault, or scan-tool bleed."
+      ],
+      "bad": [
+        "Topping up a low reservoir repeatedly without checking whether pads are worn thin or leaking.",
+        "Storing opened glycol brake-fluid bottles on a damp shelf for years to reuse later.",
+        "Pumping the brake pedal rapidly when ABS pulses, losing steady anti-lock control.",
+        "Opening hydraulic brake bleed screws yourself on ABS systems without training or proper tools."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Hydraulic brake failure can cause fatal crashes—never drive a car with a spongy or sinking pedal, red brake warning light, or wet fluid leak around a wheel or line; stop safely and arrange towing. Do not loosen brake hoses or attempt ABS bleeding yourself; leave all hydraulic braking repairs, flushing, and electronic valve bleeding to a qualified professional."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Hygroscopic fluid",
+          "original": "Hygroscopic glycol brake fluid",
+          "meaning": "A fluid that naturally attracts and absorbs water vapour from the air over time, gradually lowering its boiling point and promoting rust."
+        },
+        {
+          "term": "Vapour lock",
+          "original": "Brake fluid boiling / Vapour lock",
+          "meaning": "Loss of firm pedal pressure when absorbed water boils into compressible gas bubbles inside hot brake calipers during heavy braking."
+        },
+        {
+          "term": "ABS modulator",
+          "original": "Anti-lock braking hydraulic unit",
+          "meaning": "An electronically controlled block of tiny solenoid valves and pump channels that rapidly modulates brake pressure to prevent wheel lock-up."
+        },
+        {
+          "term": "Tone ring",
+          "original": "ABS reluctor / Magnetic encoder ring",
+          "meaning": "A toothed steel ring or magnetic seal spinning with the wheel hub that a speed sensor reads to detect sudden wheel deceleration."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Glycol brake fluid absorbs moisture over time, risking compressible vapour bubbles under heat and hidden rust inside calipers and ABS valves.",
+    "Always match the exact fluid specification printed on the cap and follow the manual's time-based renewal schedule with fresh sealed bottles.",
+    "ABS wheel speed sensors detect locking tyres and pulse valves automatically; trapped air inside ABS blocks often requires diagnostic scan-tool bleeding.",
+    "Never drive with a red brake warning, fluid drop, or spongy pedal—stop safely and hand hydraulic brake work to a qualified workshop."
+  ],
+  "exercise": {
+    "title": "Audit your brake-fluid history and explain ABS behaviour",
+    "steps": [
+      "Sit with your vehicle's service log and owner manual, finding the exact brake-fluid rating listed and the time-based renewal interval recommended by the manufacturer.",
+      "Record the date when brake fluid was last renewed—or note 'unknown / due for workshop inspection' if no receipt exists.",
+      "Look through the engine bay from a safe standing distance to find the translucent reservoir and confirm visually whether the fluid sits between its marks without touching or removing the cap.",
+      "Explain in four sentences to a family member why brake fluid degrades even on a low-mileage parked car and why a pulsing ABS pedal means keep pressing firmly while steering."
+    ],
+    "doneWhen": "You have verified your fluid rating and last renewal date in the log and explained both moisture degradation and ABS pulsing clearly.",
+    "safety": [
+      "This exercise involves reading, observing from outside, and explaining only; never unscrew the reservoir cap, loosen bleed screws, or work on brake lines.",
+      "Keep clear of hot engine parts, and call a qualified workshop or towing service immediately if a pedal ever feels spongy or a red brake light stays lit."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why do manufacturers schedule brake-fluid replacement by elapsed time even when a car drives very few kilometres each year?",
+      "options": [
+        "Fluid slowly evaporates from the reservoir when parked",
+        "Fluid thickens with age and makes the pedal heavy",
+        "Its additives wear out, so pads grip less over time",
+        "The fluid absorbs moisture, lowering its boiling point"
+      ],
+      "answer": 3,
+      "explanation": "Because brake fluid is hygroscopic, moisture enters gradually even during light use, raising both vapour-lock and internal corrosion risks."
+    },
+    {
+      "id": "q2",
+      "question": "What happens during an emergency stop if absorbed water boils inside a very hot brake caliper?",
+      "options": [
+        "The pedal turns rock-hard and the wheels lock",
+        "The ABS light comes on but braking stays normal",
+        "Vapour compresses, so the pedal turns soft",
+        "Brakes grab harder because hot fluid expands"
+      ],
+      "answer": 2,
+      "explanation": "Liquids cannot compress, whereas gas bubbles compress readily—causing severe pedal travel and dangerous loss of stopping force."
+    },
+    {
+      "id": "q3",
+      "question": "During a sudden wet-road stop, you feel rapid pulsing and buzzing through the brake pedal. How should a trained driver respond?",
+      "options": [
+        "Hold firm steady pressure while steering around hazards",
+        "Pump the pedal rapidly to help hydraulic valves recover",
+        "Lift completely off the brake and pull the handbrake",
+        "Shift into neutral to let engine drag stop the wheels"
+      ],
+      "answer": 0,
+      "explanation": "Pulsing signals ABS preventing tyre lock-up; maintaining steady firm pressure lets the module keep braking near maximum grip while preserving steering."
+    },
+    {
+      "id": "q4",
+      "question": "Why can air trapped inside an ABS hydraulic modulator often defeat ordinary manual pedal bleeding?",
+      "options": [
+        "ABS units use a separate fluid that resists bleeding",
+        "Air only leaves after the car is driven a long way",
+        "Pedal pushes are too slow to move fluid in ABS units",
+        "Internal valves trap air until cycled by a scanner"
+      ],
+      "answer": 3,
+      "explanation": "Modern ABS blocks hold closed internal channels and chambers; factory diagnostic routines pulse the solenoids and pump to push trapped air out."
+    },
+    {
+      "id": "q5",
+      "question": "Looking through the closed brake-fluid reservoir wall, you notice the level dropped halfway since last year, with no wet leaks around any wheel. What should you check before topping up?",
+      "options": [
+        "Whether the fluid evaporated during hot weather",
+        "Whether worn pads pushed the pistons further out",
+        "Whether the reservoir cap seal has shrunk",
+        "Whether the fluid colour has darkened with age"
+      ],
+      "answer": 1,
+      "explanation": "As brake pads thin, caliper pistons stay further out and hold more fluid in the lines; topping up blindly hides wear and can overflow during pad service."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-can-bus-network-basics.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-can-bus-network-basics.ar.json
new file mode 100644
index 0000000..8c23822
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-can-bus-network-basics.ar.json
@@ -0,0 +1,251 @@
+{
+  "minutes": 20,
+  "recap": "في درسي سياق رموز الأعطال وقراءة المخططات الكهربائية تعلّمت رصد التفرعات والفيوزات ونقاط التأريض المشتركة قبل تبديل القطع وتجنّب إتلاف دبابيس المقابس. والآن ستفهم كيف تتواصل وحدات التحكم الحديثة عبر شبكة الاتصال CAN ذات الأسلاك المجدولة، وكيف تفسّر رموز فقدان الاتصال المتعددة بمنهجية.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "قد توصّل جهاز الفحص بسيارة حديثة تضرر فيها سلك واحد فتظهر عشرون رسالة مزعجة عن «فقدان الاتصال» بين المحرك والمكابح والقير والوسائد والعدادات. فيرتبك المبتدئ ويظن أن عدة كمبيوترات قد احترقت معًا. إن فهم شبكة الاتصال المجدولة المشتركة يحوّل تلك القائمة المربكة إلى خيط واحد واضح يشير إلى التغذية أو التأريض أو المقاومات الطرفية أو فيش متآكل.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "كيف تتيح أسلاك شبكة CAN المجدولة لوحدات التحكم تبادل بيانات الحساسات",
+      "body": "بدل تمديد أسلاك مستقلة من كل حساس إلى كل كمبيوتر، تربط السيارات الحديثة وحدات التحكم عبر مسارات بيانات مشتركة تُسمى شبكة CAN. يرسل حساس سرعة العجلة مثلًا قراءته إلى وحدة مانع الانغلاق، فتبثها عبر زوج من الأسلاك المجدولة بإحكام لتقرأها وحدات المحرك والقير والتوجيه والعدادات في اللحظة نفسها.\n\nولماذا يُجدل السلكان معًا؟ لأن الضوضاء الكهرومغناطيسية الصادرة عن البادئ والمولد وملفات الإشعال تصيب السلكين بالتساوي، مما يمكّن شرائح الاستقبال من إلغاء التشويش والحفاظ على نظافة الرسائل. وتوضع مقاومتان طرفيتان في نهايتي العمود الفقري للشبكة لمنع ارتداد الإشارات الرقمية كالصدى. ويمكن لفيش متضرر أو تفرّع متآكل أو فقدان تغذية أن يعطل الرسائل عبر المسار المشترك كله."
+    },
+    {
+      "type": "text",
+      "heading": "تفسير رموز فقدان الاتصال المتعددة بفحص التغذية والتأريض والوصلات أولًا",
+      "body": "نادرًا ما تعني رموز فقدان الاتصال (التي تبدأ عادةً بالحرف U) تلف خمسة كمبيوترات في يوم واحد. فعندما تبلّغ عدة وحدات عن فقدان الاتصال بوحدة واحدة بعينها—مثل وحدة مانع الانغلاق أو القير—ابدأ أولًا بفحص إمدادات البقاء الأساسية لتلك الوحدة الصامتة: التغذية الدائمة وتغذية الإشعال والفيوز والمرحّل وخط التأريض.\n\nوإذا خمدت شبكة كاملة أو ظهرت تنبيهات متقاطعة معًا، فافحص نقاط التوزيع المشتركة وفيش حيز القدمين المعرضة للرطوبة وأي أعمال زجاج أو هيكل حديثة أولًا، لأن التآكل أو الضغط على الضفيرة يعطّل الزوج المشترك للجميع. لا تقص أو توصل أسلاك الشبكة عشوائيًا ولا تفحص فروع الوسائد الصفراء أو الجهد العالي البرتقالية. واترك فحوصات راسم الإشارة والمقاومة وبرمجة الوحدات للفنيين المختصين."
+    },
+    {
+      "type": "diagram",
+      "heading": "العمود الفقري المجدول لشبكة CAN الذي يربط وحدات المركبة",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          {
+            "id": "res1",
+            "label": "الطرف أ + مقاومة إنهاء",
+            "kind": "control"
+          },
+          {
+            "id": "ecm",
+            "label": "وحدة التحكم بالمحرك",
+            "kind": "part"
+          },
+          {
+            "id": "abs",
+            "label": "وحدة مانع الانغلاق والثبات",
+            "kind": "part"
+          },
+          {
+            "id": "tcm",
+            "label": "وحدة ناقل الحركة",
+            "kind": "part"
+          },
+          {
+            "id": "res2",
+            "label": "الطرف ب + مقاومة إنهاء",
+            "kind": "control"
+          }
+        ],
+        "edges": [
+          {
+            "from": "res1",
+            "to": "ecm",
+            "label": "زوج CAN",
+            "kind": "signal"
+          },
+          {
+            "from": "ecm",
+            "to": "abs",
+            "label": "بيانات مشتركة",
+            "kind": "signal"
+          },
+          {
+            "from": "abs",
+            "to": "tcm",
+            "label": "بيانات مشتركة",
+            "kind": "signal"
+          },
+          {
+            "from": "tcm",
+            "to": "res2",
+            "label": "إنهاء صحيح",
+            "kind": "signal"
+          }
+        ],
+        "notes": {
+          "res1": "تمتص نبضات الإشارة لمنع الارتداد الرقمي.",
+          "ecm": "تقرأ سرعة العجلات وطلبات العزم عبر سلكين.",
+          "abs": "تبث سرعة العجلات للقير والعدادات والمحرك.",
+          "tcm": "صمت وحدة واحدة يطلق تنبيهات في كل المستمعين.",
+          "res2": "لا تغيّر جدل الأسلاك ولا تضف تفرعات عشوائية."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "تسلسل فرز منظّم لتنبيهات فقدان الاتصال الواسعة",
+      "items": [
+        "احفظ تقرير فحص طوبولوجيا شاملًا للمركبة يوضح أي وحدات استجابت وأيها بقيت صامتة تمامًا قبل مسح أي رمز.",
+        "حدّد القاسم المشترك: إذا اشتكت أربع وحدات من فقدان وحدة واحدة صامتة، فافحص فيوزات تلك الوحدة وتغذيتها وتأريضها أولًا على المخطط.",
+        "تحقق من صحة جهد البطارية وأي أعمال حديثة بالمسجل أو الكاميرات أو الزجاج الأمامي، وافحص سجاد حيز القدمين بحثًا عن رطوبة أو تآكل بالفيش.",
+        "عاين نقاط التوزيع المشتركة المتاحة بصريًا (مع إبقاء ضفائر الوسائد الصفراء والجهد العالي البرتقالية دون أي لمس) بحثًا عن أقفال مرتخية أو احتكاك.",
+        "أحل قياسات مقاومة الزوج المجدول وفحوصات راسم الإشارة وبرمجة أي وحدة بديلة مباشرةً إلى ورشة تشخيص مجهزة."
+      ],
+      "pictures": [
+        {
+          "step": 1,
+          "picture": {
+            "brief": "لقطة علوية لمكتب تُظهر مخطط كتل مطبوعًا نظيفًا لمربعات رمادية مترابطة بخطوط ملونة واضحة بجانب قلم رصاص وكتيّب مطوي، ضوء نهار واضح ومربعات سادة فارغة.",
+            "alt": "رسم طوبولوجيا شبكة الوحدات بجانب قلم رصاص على المكتب."
+          }
+        },
+        {
+          "step": 3,
+          "picture": {
+            "brief": "صورة مقربة في ضوء النهار على بساط محايد تُظهر زوجًا مجدولًا بإحكام من أسلاك بيانات سيارة رفيعة (أحدهما سادة والآخر مخطط) بجانب فيش توزيع محكم الإغلاق، دون أيدٍ.",
+            "alt": "زوج أسلاك بيانات CAN مجدول بإحكام بجانب فيش محكم."
+          }
+        }
+      ]
+    },
+    {
+      "type": "image",
+      "heading": "رصد تلف الرطوبة في نقاط توزيع حيز القدمين",
+      "picture": {
+        "brief": "لقطة قريبة في ضوء النهار داخل ورشة لنقطة توزيع ضفيرة بلاستيكية مفتوحة بحيز قدمين بجانب زاوية سجاد رطبة تُظهر تآكلًا مسحوقيًا أبيض مخضرًا على حافة فيش نحاسي متعدد الدبابيس تحت ضوء مصباح دون أيدٍ.",
+        "alt": "تآكل رطوبة مخضر على فيش نقطة توزيع كهربائية بحيز القدمين."
+      },
+      "caption": "انسداد مجاري فتحة السقف أو تسرب الزجاج الأمامي يغرق وصلات حيز القدمين بالماء فيتآكل التوصيل المشترك وتنهال رموز فقدان الاتصال."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "حفظ تقرير مسح الوحدات الكامل لمعرفة هل صمت وحدة واحدة يفسّر كل التنبيهات.",
+        "فحص جهد البطارية والفيوزات والتغذية ونقاط التأريض قبل اتهام أي كمبيوتر.",
+        "البحث عن رطوبة السجاد وانسداد مجاري السقف وأي إكسسوارات مضافة حديثًا.",
+        "الحفاظ على جدل أسلاك المصنع وإحالة فحص الموجات والبرمجة للمختصين."
+      ],
+      "bad": [
+        "طلب ثلاث وحدات تحكم جديدة لمجرد ظهور عدة رموز فقدان اتصال معًا.",
+        "توصيل أسلاك إصلاح مفردة غير مجدولة عشوائيًا داخل شبكة CAN مما يجلب التشويش.",
+        "مسح عشرين رمز شبكة فورًا قبل طباعة أو حفظ تقرير الطوبولوجيا الأول.",
+        "فحص أو تعديل فيش الوسائد الهوائية أو شبكة الجهد العالي الهجين بنفسك."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "قد تمس أعطال فقدان الاتصال ثبات المكابح والتوجيه المساعد والوسائد الهوائية ونظام الدفع الهجين في آن واحد—لا تقد مركبة تُظهر عدة تحذيرات مكابح أو توجيه أو اتصال معًا. لا تفحص أو تعدّل فروع الوسائد الصفراء أو الجهد العالي البرتقالية، واترك إعادة برمجة الوحدات للورش المعتمدة."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "شبكة CAN",
+          "original": "Controller Area Network",
+          "meaning": "مسار اتصال رقمي مشترك عالي الاعتمادية يتيح لوحدات السيارة تبادل بيانات الحساسات عبر سلكين مجدولين."
+        },
+        {
+          "term": "الزوج المجدول",
+          "original": "CAN High / CAN Low twisted wire pair",
+          "meaning": "خطّا بيانات مجدولان بإحكام يرفضان التشويش الكهرومغناطيسي بالتساوي لتبقى الإشارة نقية داخل السيارة."
+        },
+        {
+          "term": "المقاومة الطرفية",
+          "original": "Backbone network termination resistor",
+          "meaning": "مقاومتان دقيقتان في طرفي العمود الفقري للشبكة تمتصان النبضات لمنع الارتداد والتشويه الرقمي."
+        },
+        {
+          "term": "رمز U",
+          "original": "Network lost-communication DTC",
+          "meaning": "رمز عطل يبدأ بالحرف U يدل على توقف وحدة عن استقبال الرسائل المتوقعة من وحدة أخرى عبر الشبكة."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "تتبادل وحدات السيارة بيانات الحساسات عبر أسلاك شبكة CAN المجدولة المحمية من التشويش والمختومة بمقاومتين طرفيتين.",
+    "تعدد رموز U نادرًا ما يعني تعطل عدة كمبيوترات—افحص فيوزات الوحدة الصامتة وتغذيتها وتأريضها أولًا.",
+    "تسرب المياه لحيز القدمين وضعف البطارية والملحقات المضافة كثيرًا ما تطلق موجات متزامنة من أخطاء الشبكة.",
+    "حافظ على جدل الأسلاك واحفظ المسح الشامل قبل المسح وأحل فحوصات الإشارة والبرمجة للمختصين."
+  ],
+  "exercise": {
+    "title": "تحليل تقرير فقدان اتصال متعدد الوحدات افتراضي",
+    "steps": [
+      "ادرس هذه الحالة على مكتبك: وحدات المحرك والعدادات والتوجيه والقير جميعها تسجّل «فقدان اتصال بوحدة مانع الانغلاق»، بينما لا تستجيب وحدة مانع الانغلاق للجهاز.",
+      "ضع دائرة حول الوحدة الواحدة التي تستحق فحص الفيوز والتغذية والتأريض والفيش أولًا، واشرح لماذا يُعد شراء كمبيوتر جديد للمحرك أو العدادات هدرًا للمال.",
+      "ارسم خطًا أساسيًا بسيطًا من خمس خانات يربط مقاومة طرفية ثم المحرك ثم مانع الانغلاق ثم القير ثم مقاومة طرفية مع تظليل الزوج المجدول بينها.",
+      "اكتب سببين شائعين خارج الكمبيوتر (رطوبة فيش حيز القدمين وضعف البطارية وأعمال الملحقات المضافة) ستتحقق منهما مع المخطط."
+    ],
+    "doneWhen": "يحدد تحليلك الوحدة الصامتة ويشرح شكوى الوحدات الأخرى ويتضمن رسم العمود الفقري المنتهي بمقاومتين.",
+    "safety": [
+      "أبقِ هذا التمرين بالكامل على الورق بالمكتب، ولا تفحص أو تعدّل أبدًا فروع الوسائد الهوائية الصفراء أو الجهد العالي البرتقالية.",
+      "لا تقد سيارة تُظهر تحذيرات واسعة للمكابح أو التوجيه أو فقدان الاتصال."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا يُجدل سلكا CAN High وCAN Low بإحكام معًا طوال ضفيرة أسلاك السيارة؟",
+      "options": [
+        "يلغي السلكان التشويش بالتساوي",
+        "اللف يجعل الزوج أقوى ضد الانقطاع",
+        "اللف يجعل الزوج أقصر وأخف عند التمديد",
+        "اللف يدل الفنيين على أسلاك البيانات"
+      ],
+      "answer": 0,
+      "explanation": "يضمن الجدل تعرض السلكين لنفس الضوضاء مما يسمح لدوائر الاستقبال بإلغائها بدقة عند مقارنة الإشارتين."
+    },
+    {
+      "id": "q2",
+      "question": "أبلغت وحدات المحرك والعدادات والتوجيه والقير جميعها عن فقدان الاتصال بوحدة ABS التي لا تستجيب للجهاز. ماذا تفحص أولًا؟",
+      "options": [
+        "استبدال وحدة ABS لأنها لا ترد على الجهاز",
+        "فحص فيوزات ABS وتغذيتها وتأريضها وفيشها",
+        "استبدال وحدة المحرك لأنها أبلغت أولًا",
+        "مسح كل رموز U ومراقبة ما يعود منها"
+      ],
+      "answer": 1,
+      "explanation": "عندما تفقد كل الوحدات السامعة وحدة واحدة صامتة، غالبًا ما تفتقر تلك الوحدة للتغذية أو التأريض أو نظافة الفيش."
+    },
+    {
+      "id": "q3",
+      "question": "ما وظيفة المقاومتين الطرفيتين المثبّتتين في طرفي العمود الفقري لشبكة CAN؟",
+      "options": [
+        "تحد التيار كي لا يحرق القصر الأسلاك",
+        "تخفض الجهد لتناسب الوحدات الأقدم والأبطأ",
+        "تمتص النبضات لمنع ارتداد الإشارات وتشويشها",
+        "تعلّم طرفي الشبكة كي يجدها جهاز الفحص"
+      ],
+      "answer": 2,
+      "explanation": "يمنع الإنهاء الصحيح انعكاس الإشارات الرقمية عالية السرعة عبر الزوج المجدول مما يحمي سلامة الاتصال."
+    },
+    {
+      "id": "q4",
+      "question": "أي مشكلة بيئية مخفية داخل المقصورة تطلق غالبًا موجة مفاجئة من رموز الشبكة المتفرقة؟",
+      "options": [
+        "حرارة الشمس على سطح لوحة القيادة",
+        "الكهرباء الساكنة من قماش المقاعد في الأيام الجافة",
+        "إشارات الراديو القوية قرب أبراج البث العالية",
+        "تسرب الماء إلى فيش نقاط توزيع حيز القدمين"
+      ],
+      "answer": 3,
+      "explanation": "انسداد مجاري فتحة السقف أو تسرب الزجاج الأمامي يغرق وصلات حيز القدمين مسببًا تآكلًا يفسد دبابيس الشبكة."
+    },
+    {
+      "id": "q5",
+      "question": "لماذا يُعد حفظ مسح طوبولوجيا المركبة الكامل ضروريًا قبل مسح قائمة طويلة من رموز فقدان الاتصال؟",
+      "options": [
+        "ترفض الوحدات مسح الرموز قبل حفظه",
+        "يكشف أي وحدة منفردة انقطعت عن الشبكة",
+        "يثبت أن كل الوحدات تحتاج تحديث برمجيات",
+        "تحتاجه الورشة لطلب قطع الغيار البديلة"
+      ],
+      "answer": 1,
+      "explanation": "يكشف المسح الأصلي الوحدات المستجيبة والصامتة فيحوّل عشرين تنبيهًا إلى نقطة انطلاق واحدة واضحة."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-can-bus-network-basics.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-can-bus-network-basics.en.json
new file mode 100644
index 0000000..d8020ec
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-can-bus-network-basics.en.json
@@ -0,0 +1,251 @@
+{
+  "minutes": 20,
+  "recap": "In the trouble-code context and wiring-diagram lessons, you learned to spot shared splices, fuses, and earth points before swapping parts and to avoid forcing probes into delicate connector pins. Now you will understand how modern vehicle modules talk over Controller Area Network (CAN) twisted-pair lines—and how to interpret widespread lost-communication trouble codes cleanly.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "Plug a scanner into a modern car with one damaged wire and the screen can erupt with twenty alarming 'lost communication' alerts across engine, ABS, transmission, airbag, and dashboard modules. A beginner panics and pictures a whole shelf of dead computers. Understanding the shared twisted-pair network turns that wall of red codes into a single calm clue pointing to power, ground, termination, or one corroded connector.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "How twisted-pair CAN network lines let vehicle modules share sensor data",
+      "body": "Instead of running separate copper wires from every sensor to every computer, modern cars connect control modules onto shared data highways called Controller Area Network (CAN) buses. A single wheel-speed sensor talks to the ABS module, which broadcasts that speed across a pair of tightly twisted wires (CAN High and CAN Low) so engine, gearbox, steering, and instrument modules all read it simultaneously.\n\nWhy are the two wires twisted together like a braid? Electromagnetic noise from starter motors, alternators, and ignition coils strikes both twisted wires equally, allowing receiver chips to cancel interference cleanly and keep messages reliable. Two built-in terminating resistors sit at opposite ends of each high-speed backbone to stop digital signals bouncing back like echoes. One damaged connector, shorted splice, or missing power feed can interrupt messages across the whole shared highway."
+    },
+    {
+      "type": "text",
+      "heading": "Interpreting widespread lost-communication codes by checking power, grounds, and connectors first",
+      "body": "Lost-communication codes (commonly beginning with the letter U) rarely mean five computers broke on the same afternoon. When multiple modules report losing touch with one specific unit—say, the ABS or transmission controller—start at that silent unit's basic survival supplies: constant battery feed, ignition-switched feed, fuse, relay, and chassis ground return.\n\nIf an entire network bus goes quiet or throws cross-module alerts together, inspect shared junction blocks, water-prone footwell connectors, and recent body or windscreen repairs first—corrosion, crushed loom brackets, or an unplugged module disrupts the shared pair for everyone. Never cut, splice casually, or jam thick probes into twisted-pair network plugs, and never probe yellow SRS or orange hybrid HV network branches. Refer waveform checks, resistance verification against factory backbone specs, and module programming strictly to qualified diagnostic technicians."
+    },
+    {
+      "type": "diagram",
+      "heading": "Shared CAN-bus twisted-pair backbone linking vehicle modules",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          {
+            "id": "res1",
+            "label": "End A + terminator resistor",
+            "kind": "control"
+          },
+          {
+            "id": "ecm",
+            "label": "Engine control module",
+            "kind": "part"
+          },
+          {
+            "id": "abs",
+            "label": "ABS & traction module",
+            "kind": "part"
+          },
+          {
+            "id": "tcm",
+            "label": "Transmission module",
+            "kind": "part"
+          },
+          {
+            "id": "res2",
+            "label": "End B + terminator resistor",
+            "kind": "control"
+          }
+        ],
+        "edges": [
+          {
+            "from": "res1",
+            "to": "ecm",
+            "label": "CAN pair",
+            "kind": "signal"
+          },
+          {
+            "from": "ecm",
+            "to": "abs",
+            "label": "Shared data",
+            "kind": "signal"
+          },
+          {
+            "from": "abs",
+            "to": "tcm",
+            "label": "Shared data",
+            "kind": "signal"
+          },
+          {
+            "from": "tcm",
+            "to": "res2",
+            "label": "Terminated",
+            "kind": "signal"
+          }
+        ],
+        "notes": {
+          "res1": "Absorbs signal edges to stop digital reflections.",
+          "ecm": "Reads wheel speed and torque requests over two wires.",
+          "abs": "Shares wheel speed with gearbox, cluster, and dash.",
+          "tcm": "One dead module triggers alerts in every listener.",
+          "res2": "Never alter backbone twists or add random splices."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Structured triage for widespread lost-communication alerts",
+      "items": [
+        "Save a complete full-vehicle topology scan listing which modules responded and which stayed completely silent before clearing any codes.",
+        "Spot the common denominator: if four modules complain about losing ONE silent unit, check that unit's fuses, feeds, and earth points FIRST on the wiring diagram.",
+        "Check system battery voltage health, recent stereo/dashcam/windscreen work, and water-prone footwell carpets or boot corners for green connector corrosion.",
+        "Inspect accessible shared junction blocks visually (leaving yellow SRS and orange HV harnesses completely alone) for loose latches or rubbed wire sheathing.",
+        "Refer twisted-pair resistance checks, oscilloscope signal checks, and any replacement module coding straight to an equipped diagnostic workshop."
+      ],
+      "pictures": [
+        {
+          "step": 1,
+          "picture": {
+            "brief": "Overhead desk view showing a clean printed block-map sketch of interconnected grey squares linked by bold coloured lines beside a pencil and folded handbook, crisp daylight, blank unmarked squares.",
+            "alt": "Module network topology sketch laid beside a pencil on a desk."
+          }
+        },
+        {
+          "step": 3,
+          "picture": {
+            "brief": "Close macro daylight photo on a neutral mat showing a tightly twisted pair of thin insulated automotive data wires (one solid colour, one striped) lying beside a clean weather-sealed junction plug, no hands.",
+            "alt": "Tightly twisted automotive CAN-bus data wire pair beside a sealed plug."
+          }
+        }
+      ]
+    },
+    {
+      "type": "image",
+      "heading": "Spotting moisture damage in shared footwell junctions",
+      "picture": {
+        "brief": "Close daylight workshop view of a dry open plastic footwell harness junction beside a damp carpet corner showing powdery greenish-white corrosion gathered along one brass multi-pin plug edge, torch shining clearly, no hands.",
+        "alt": "Greenish moisture corrosion along a footwell wiring junction connector."
+      },
+      "caption": "Sunroof drains and leaking windscreen seals soak low footwell junctions, corroding shared network connectors and causing cascades of communication codes."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Saving the full-vehicle module scan to spot whether ONE silent module explains every alert.",
+        "Checking battery voltage, fuses, feeds, and chassis earths before blaming a computer.",
+        "Looking for damp carpets, blocked sunroof drains, or recent aftermarket wiring additions.",
+        "Preserving factory wire twists and referring oscilloscope/coding checks to specialists."
+      ],
+      "bad": [
+        "Ordering three replacement control modules because several lost-communication codes appeared.",
+        "Twisting random untwisted repair wires loosely into a CAN bus, inviting signal noise.",
+        "Clearing twenty network codes immediately without printing the full topology report first.",
+        "Probing or tampering with airbag or hybrid high-voltage network connectors yourself."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Lost-communication faults can affect braking stability, steering assist, airbags, and hybrid powertrains simultaneously—do not drive a vehicle showing multiple brake, steering, or warning-lamp losses. Never probe or modify SRS airbag or orange high-voltage network branches, and leave module reprogramming to certified workshops."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "CAN bus",
+          "original": "Controller Area Network",
+          "meaning": "A shared high-reliability digital communications highway letting vehicle control modules exchange sensor data over two twisted wires."
+        },
+        {
+          "term": "Twisted pair",
+          "original": "CAN High / CAN Low twisted wire pair",
+          "meaning": "Two closely twisted data lines that reject stray electrical interference equally so signals stay clean across the vehicle."
+        },
+        {
+          "term": "Terminating resistor",
+          "original": "Backbone network termination resistor",
+          "meaning": "Fixed precision resistors placed at opposite ends of a CAN backbone to absorb pulses and prevent echoing distortion."
+        },
+        {
+          "term": "U-code",
+          "original": "Network lost-communication DTC",
+          "meaning": "A trouble code starting with U indicating one module stopped receiving expected messages from another module on the bus."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "CAN networks share sensor data across modules over twisted-pair wires protected against electrical noise by twisting and end-of-line termination resistors.",
+    "Multiple U-codes rarely mean multiple broken computers—check the silent module's fuses, power feeds, and earth returns first.",
+    "Water leaks in footwells, low battery voltage, and disturbed aftermarket wiring commonly spark cascades of network errors.",
+    "Preserve wire twists, save the full module scan before clearing, and leave oscilloscope/coding work and safety networks to qualified specialists."
+  ],
+  "exercise": {
+    "title": "Read a mock multi-module lost-communication scan",
+    "steps": [
+      "Study this desk scenario: Engine, Cluster, Steering, and Transmission modules ALL store 'lost communication with ABS module', while ABS itself fails to reply to the scanner.",
+      "Circle which single module deserves power, fuse, earth, and connector inspection FIRST—and explain why swapping the Engine or Cluster computers would waste money.",
+      "Draw a simple five-box backbone line linking End Terminator, Engine, ABS, Transmission, and End Terminator, shading the single twisted pair between them.",
+      "Write two common non-computer causes (moisture in footwell plugs, low battery voltage, disturbed aftermarket gear) you would inspect against the circuit schematic."
+    ],
+    "doneWhen": "Your scenario analysis identifies the silent unit, explains why other modules complained, and includes the sketched terminated backbone.",
+    "safety": [
+      "Keep this entire network exercise on paper at a desk; never probe or splice SRS airbag or orange high-voltage network branches.",
+      "Do not drive a vehicle displaying widespread brake, steering, or communication warning alerts."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why are CAN High and CAN Low wires twisted tightly together throughout a vehicle wiring harness?",
+      "options": [
+        "Both wires cancel stray noise equally for clean data",
+        "Twisting makes the pair stronger against snapping",
+        "Twisting keeps the pair shorter and lighter to route",
+        "The twist shows technicians which wires carry data"
+      ],
+      "answer": 0,
+      "explanation": "Twisting ensures electromagnetic noise hits both wires identically, letting receiver circuits reject noise cleanly by comparing the pair."
+    },
+    {
+      "id": "q2",
+      "question": "Engine, cluster, steering, and gearbox modules ALL report losing communication with the ABS unit, and ABS does not reply to the scanner. What should be checked first?",
+      "options": [
+        "Replace the ABS module, since it does not reply",
+        "Check ABS fuses, power feeds, earths, and plug",
+        "Replace the engine module, which reported first",
+        "Clear all U-codes and watch which ones return"
+      ],
+      "answer": 1,
+      "explanation": "When every listener misses the same silent module, that single module almost always lacks power, earth, or a clean plug connection."
+    },
+    {
+      "id": "q3",
+      "question": "What role do the terminating resistors placed at opposite ends of a CAN-bus backbone perform?",
+      "options": [
+        "They limit current so a short cannot burn the wires",
+        "They lower the voltage for slower, older modules",
+        "They absorb pulses so digital echoes do not distort",
+        "They mark each end so scanners find the network"
+      ],
+      "answer": 2,
+      "explanation": "Proper termination prevents high-speed signals from reflecting back along the twisted pair and corrupting digital communication."
+    },
+    {
+      "id": "q4",
+      "question": "Which environmental issue hidden inside a car cabin frequently sparks a sudden wave of unrelated network codes?",
+      "options": [
+        "Sun heat building up on the dashboard top",
+        "Static from seat fabric on dry winter days",
+        "Strong radio signals near tall transmitter masts",
+        "Water soaking low footwell junction connectors"
+      ],
+      "answer": 3,
+      "explanation": "Blocked sunroof drains or leaking windscreen seals soak low footwell connectors, causing corrosion that corrupts shared bus pins."
+    },
+    {
+      "id": "q5",
+      "question": "What makes saving a full-vehicle topology scan essential BEFORE clearing a wall of lost-communication alerts?",
+      "options": [
+        "Modules refuse to clear codes until it is saved",
+        "It shows which single module dropped off the bus",
+        "It proves every module needs a software update",
+        "The workshop needs it to order replacement parts"
+      ],
+      "answer": 1,
+      "explanation": "Keeping the original map pinpoints which modules replied and which dropped offline—turning twenty alerts into one targeted starting point."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-driveline-vibrations-differentials.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-driveline-vibrations-differentials.ar.json
new file mode 100644
index 0000000..7d4fd42
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-driveline-vibrations-differentials.ar.json
@@ -0,0 +1,251 @@
+{
+  "minutes": 16,
+  "recap": "في درسي تدوير الإطارات وطنين الرولمانات تعلّمت مطابقة أنماط التدوير ورصد التآكل غير المتساوي والفصل بين طنين الرولمان وضجيج الإطارات وطقطقة العكوس. والآن ستوسّع نظرتك على طول منظومة الدفع—مقارنًا اهتزازات سرعة الطريق مقابل حمل التسارع للتمييز بين عدم ترصيص الإطارات وأعطال أعمدة الدوران والصليبات والدفرنس، ورصد تسرب الصوف أثناء الفحص الآمن.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "يدفع ارتجاج المقود على الطريق السريع معظم السائقين فورًا لترصيص الإطارات، غير أن الاهتزاز المحسوس عبر أرضية المقعد الذي يشتد عند التسارع ويختفي عند الانسياب يروي قصة مختلفة تمامًا. إن تتبع الاهتزاز حسب موضع الإحساس به والسرعة التي يظهر عندها وأثر حمل الدفع يفصل بدقة بين ترصيص بسيط وتآكل أعمدة الدوران أو الصليبات أو الدفرنس الخلفي.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "مقارنة أنماط الاهتزاز حسب سرعة الطريق والتسارع والانسياب",
+      "body": "هناك مؤشران بسيطان يفصلان بين عدم توازن العجلات واهتزازات منظومة الدفع. أولًا، لاحظ أين يشعر جسمك بالرجّة: فعدم ترصيص الإطارات الأمامية أو انحناء بسيط في جنط أمامي يرسل رجة واضحة عبر طارة المقود ضمن نطاق سرعة ضيق على الطريق السريع، وتهدأ أعلى ذلك النطاق أو أسفله. أما عدم ترصيص العجلات الخلفية أو تفلطح إطار خلفي فيظهر غالبًا كرجّة عبر المقعد والمرايا.\n\nثانيًا، راقب ما يحدث عند رفع القدم عن الوقود والانسياب بهدوء عند السرعة نفسها. يعتمد عدم ترصيص الإطارات على سرعة دوران العجلة وحدها فيستمر ثابتًا عند التسارع أو الانسياب. بالمقابل، تتأثر الصليبات المتآكلة أو رولمان الوسط المتعب أو العكوس الداخلية بشدة بحمل العزم، فتهتز بوضوح أثناء التسارع القوي وتهدأ عند الانسياب وتصدر غالبًا طقة معدنية واضحة عند النقل بين القيادة والرجوع."
+    },
+    {
+      "type": "text",
+      "heading": "رصد تسرب صوف الدفرنس والفضاوة في الصليبات أثناء الفحوصات المنهجية",
+      "body": "تضيف سيارات الدفع الخلفي والرباعي مكونات دوّارة أسفل الأرضية مثل أعمدة الدوران ورولمان الوسط والصليبات والدفرنسات. وعند فحص المركبة احترافيًا على رافعة ورشة مستوية (لا أسفل رافعة طريق)، يبحث الفنيون عن ثلاثة أعطال شائعة.\n\nأولًا، تترك صوف الدفرنس الأمامية أو الجانبية بللًا زيتيًا داكنًا يجمع الغبار حول عمود الدخل أو مخارج العكوس؛ ويسبّب نقص زيت التروس أزيزًا حادًا عند التسارع أو تلف التروس دائمًا. ثانيًا، تُظهر الصليبات المتآكلة مسحوق صدأ جافًا مائلًا للحمرة حول أغطية المحامل مع فضاوة دوران عند هزّها بأمان والعجلات مصدودة والناقل بالحياد. ثالثًا، يسمح تمزق مطاط رولمان الوسط بارتطام العمود بنفق الأرضية عند الانطلاق. أبلغ عن الضربات الشديدة أو الأزيز المرتفع أو فقدان أثقال موازنة عمود الكاردان فورًا."
+    },
+    {
+      "type": "diagram",
+      "heading": "التمييز بين عدم ترصيص الإطارات وأعطال العمود والدفرنس",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          {
+            "id": "feel",
+            "label": "ميّز المقعد مقابل المقود",
+            "kind": "sensor"
+          },
+          {
+            "id": "coast",
+            "label": "قارن التسارع بالانسياب",
+            "kind": "control"
+          },
+          {
+            "id": "tyre",
+            "label": "رجّة ثابتة: ترصيص عجلات",
+            "kind": "part"
+          },
+          {
+            "id": "shaft",
+            "label": "اهتزاز حمل: عمود/صليب",
+            "kind": "part"
+          },
+          {
+            "id": "diff",
+            "label": "أزيز أو تسرب: الدفرنس",
+            "kind": "outlet"
+          }
+        ],
+        "edges": [
+          {
+            "from": "feel",
+            "to": "coast",
+            "label": "السرعة نفسها",
+            "kind": "signal"
+          },
+          {
+            "from": "coast",
+            "to": "tyre",
+            "label": "بلا تغير",
+            "kind": "mechanical"
+          },
+          {
+            "from": "coast",
+            "to": "shaft",
+            "label": "يتغير بالحمل",
+            "kind": "mechanical"
+          },
+          {
+            "from": "shaft",
+            "to": "diff",
+            "label": "افحص الصوف",
+            "kind": "signal"
+          }
+        ],
+        "notes": {
+          "feel": "المقود يرجّح الأمام؛ والمقعد يرجّح الخلف أو العمود.",
+          "coast": "رفع القدم يخفف العزم مع بقاء سرعة الطريق متقاربة.",
+          "tyre": "افحص الطين المتجمع داخل الجنط أو الأثقال المفقودة.",
+          "shaft": "الصليبات التالفة تطقطق بين القيادة والرجوع.",
+          "diff": "القشرة الزيتية الداكنة تستدعي فحص مستوى الزيت."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "تسلسل فرز آمن لاهتزازات الطريق السريع وأصوات الدفع",
+      "items": [
+        "دوّن أثناء القيادة الاعتيادية هل تظهر الرجّة أساسًا في المقود (أمام) أم الأرضية والمقعد (خلف أو عمود)، وحدّد نطاق السرعة الثابت الذي يثيرها.",
+        "لاحظ بهدوء على طريق مستقيم مفتوح هل يغيّر رفع القدم عن الوقود شدة الاهتزاز؛ فالتأثر بالحمل يبعد الشك عن مجرد الترصيص.",
+        "تحقق من خارج سيارة باردة متوقفة من وجود طين جاف داخل الجنوط أو انتفاخات جانبية أو آثار أثقال ترصيص مفقودة أو ضربات رصيف.",
+        "دوّن أي طقة معدنية واضحة عند النقل بين القيادة والرجوع أو أزيز متصاعد عند التسارع خصوصًا في سيارات الدفع الخلفي والرباعي.",
+        "احجز فحصًا على رافعة الورشة للترصيص وفحص مستوى زيت الدفرنس وصوفه وفضاوة الصليبات ورولمان الوسط باليد."
+      ],
+      "pictures": [
+        {
+          "step": 2,
+          "picture": {
+            "brief": "لقطة قريبة في ضوء النهار داخل الحافة السفلية لجنط سيارة متوقفة تُظهر تكتل طين جاف سميك بجانب موضع نظيف سقط منه ثقل ترصيص لاصق، دون أيدٍ أو أدوات.",
+            "alt": "طين جاف وموضع ثقل ترصيص مفقود داخل جنط السيارة."
+          }
+        },
+        {
+          "step": 4,
+          "picture": {
+            "brief": "لقطة سفلية داخل ورشة أسفل مركبة مدعّمة بأمان على رافعة رباعية الأعمدة تُظهر جسم دفرنس خلفيًا مع رواسب زيت داكنة تجمع الغبار حول صوفة عمود الدخل الأمامية تحت ضوء المصباح دون أيدٍ.",
+            "alt": "تجمع زيت وغبار حول صوفة مدخل الدفرنس الخلفي."
+          }
+        }
+      ]
+    },
+    {
+      "type": "image",
+      "heading": "رصد غبار الصدأ الجاف على صليب تالف",
+      "picture": {
+        "brief": "صورة مقربة داخل ورشة لصليب عمود دوران معدني تُظهر مسحوق صدأ جافًا ناعمًا مائلًا للحمرة يخرج حول ختم أحد أغطية المحامل بجانب شوكة فولاذية نظيفة بإضاءة واضحة دون أيدٍ.",
+        "alt": "مسحوق صدأ جاف أحمر حول غطاء محمل صليب عمود الدوران."
+      },
+      "caption": "خروج المسحوق الأحمر البني الجاف حول غطاء الصليب يثبت احتكاك الإبر الداخلية جافةً حتى قبل بدء الطقطقة الشديدة."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "مقارنة اهتزاز المقود باهتزاز المقعد ومراقبة تغير الشدة عند الانسياب.",
+        "فحص الجنوط بصريًا أولًا بحثًا عن كتل الطين الجاف أو أثقال الترصيص المفقودة.",
+        "معالجة ترشّح صوف الدفرنس مبكرًا قبل أن يتلف نقص الزيت التروس الداخلية.",
+        "فحص الصليبات ورولمان الوسط بأمان على رافعة ورشة معتمدة."
+      ],
+      "bad": [
+        "تكرار دفع تكلفة الترصيص مع تجاهل رجّة قوية تظهر فقط عند التسارع.",
+        "تجاهل الطقة المعدنية الحادة بين القيادة والرجوع في سيارات الدفع الخلفي.",
+        "ترك الدفرنس يعمل بزيت ناقص بعد ملاحظة تنقيط زيت أسفل المحور الخلفي.",
+        "النزول أسفل سيارة مرفوعة برافعة طريق فقط لهز عمود الدوران وفحصه."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "قد يخترق صليب منكسر أو عمود دوران منفصل بسرعة عالية أرضية السيارة أو يسبّب فقدانًا مفاجئًا للسيطرة. لا تنزل أبدًا أسفل مركبة غير مدعّمة لفحص منظومة الدفع أو سدادات الدفرنس؛ وتوقف فورًا إذا ظهر خبط إيقاعي عنيف أو اهتزاز جديد شديد أسفل المقصورة واطلب سحب السيارة إلى الورشة."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "الصليب (المفصل المتقاطع)",
+          "original": "Driveshaft cross / Cardan joint",
+          "meaning": "مفصل متقاطع بإبر معدنية يربط مقاطع عمود الدوران لنقل القدرة بسلاسة مع حركة نظام التعليق."
+        },
+        {
+          "term": "الدفرنس (الترس التفاضلي)",
+          "original": "Axle differential unit",
+          "meaning": "مجموعة تروس تقسّم عزم المحرك بين العجلتين اليمنى واليسرى مع السماح بدورانهما بسرعتين مختلفتين في المنعطفات."
+        },
+        {
+          "term": "صوفة الدخل (البنيون)",
+          "original": "Differential input pinion oil seal",
+          "meaning": "ختم عمود الدخل عند اتصال عمود الدوران بالدفرنس؛ ويترك تسربه طبقة زيتية داكنة على المقدمة."
+        },
+        {
+          "term": "رولمان الوسط",
+          "original": "Prop-shaft carrier bearing",
+          "meaning": "محمل مثبّت بمطاط يدعم منتصف عمود الدوران الطويل ثنائي القطع أسفل أرضية المركبة."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "عدم ترصيص الإطارات يبقى ثابتًا في نطاق سرعة واحد تسارعًا وانسيابًا، أما أعطال العمود والصليبات فتشتد بالحمل وتطقطق عند تبديل وضع القير.",
+    "ارتجاج المقود يشير غالبًا للعجلات الأمامية؛ واهتزاز الأرضية والمقعد يشير للخلف أو الأعمدة أو القواعد.",
+    "راقب القشور الزيتية الداكنة حول صوف الدفرنس والمسحوق الأحمر الجاف على أغطية الصليبات عند الفحص على رافعة الورشة.",
+    "لا تتجاهل الخبط العنيف الجديد أسفل السيارة ولا تنزل أبدًا تحت مركبة مرفوعة بالرافعة وحدها."
+  ],
+  "exercise": {
+    "title": "إعداد مصفوفة قرار لتحديد مصدر الاهتزازات",
+    "steps": [
+      "ارسم مصفوفة من أربعة صفوف بعناوين: عدم ترصيص أمامي، وعدم ترصيص خلفي، وتآكل صليب أو عمود، وتلف أو تسرب دفرنس.",
+      "املأ ثلاثة أعمدة: موضع الإحساس أو السمع، وأثر الانسياب مقابل التسارع، ودليل الفحص البصري.",
+      "على سيارة باردة متوقفة، عاين الجنوط الأربع بصريًا عبر الأذرع دون رفع السيارة بحثًا عن طين متكتل أو آثار أثقال ترصيص مفقودة.",
+      "اكتب جملتين واضحتين تشرحان لماذا يستدعي ترشّح صوفة الدفرنس معالجة مبكرة حتى قبل سماع أي أزيز."
+    ],
+    "doneWhen": "تكتمل مصفوفتك الرباعية وتُسجّل ملاحظة فحص الجنوط الأربع وجملتا الوقاية من تسرب الدفرنس.",
+    "safety": [
+      "أبقِ الإطارات الأربع على أرض مستوية والمحرك مطفأ أثناء فحص الجنوط، ولا تنزل أسفل السيارة أو تحت رافعة طريق.",
+      "راقب أعراض الطريق فقط خلال القيادة العادية الهادئة ضمن حدود السرعة المقررة."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "يرتج المقود بثبات ضمن نطاق سرعة ضيق على الطريق السريع دون أي تغير بين التسارع ورفع القدم للانسياب. ما التفسير الأنسب؟",
+      "options": [
+        "عدم ترصيص أمامي أو انحناء خفيف بالجنط الأمامي",
+        "مفاصل كاردان بالية ترتجف تحت الحمل",
+        "محمل دعم أوسط متعب في عمود الكاردان",
+        "عدم اتزان العجلات الخلفية أو إطار خلفي مسطّح"
+      ],
+      "answer": 0,
+      "explanation": "يعتمد عدم ترصيص العجلات على سرعة الدوران وحدها لا على حمل المحرك، ويشير ارتجاج المقود نحو العجلات الأمامية."
+    },
+    {
+      "id": "q2",
+      "question": "ينبض اهتزاز قوي عبر الأرضية عند التسارع الحازم لكنه يختفي تقريبًا عند الانسياب بالسرعة نفسها. أي مصدر يستحق فحصًا أدق؟",
+      "options": [
+        "عدم اتزان الإطارات الأمامية عند تلك السرعة",
+        "صليبات أو رولمان وسط أو مفصل داخلي بالٍ",
+        "جنط خلفي ملتوٍ بسبب صدمة بالرصيف",
+        "علاقات عادم مرتخية تطرق أسفل الأرضية"
+      ],
+      "answer": 1,
+      "explanation": "الاهتزازات المرتبطة بالحمل التي تختفي بالانسياب تشير مباشرةً إلى مفاصل نقل العزم لا إلى مجرد ترصيص العجلات."
+    },
+    {
+      "id": "q3",
+      "question": "على سيارة دفع خلفي مرفوعة بأمان بالورشة، ماذا يكشف خروج مسحوق صدأ جاف أحمر بني حول غطاء محمل الصليب؟",
+      "options": [
+        "غبار طريق عادي استقر على طلاء الهيكل",
+        "صدأ سطحي بعد غسل أسفل السيارة",
+        "احتكاك إبر المحمل الداخلية جافةً دون تشحيم",
+        "غبار تليين طبيعي يظهر على المفاصل الجديدة"
+      ],
+      "answer": 2,
+      "explanation": "عندما تعمل إبر المحمل المغلق جافةً تطحن غبار حديد دقيقًا يتسرب من الختم منذرًا بقرب تلف الصليب وانكساره."
+    },
+    {
+      "id": "q4",
+      "question": "لماذا تجب معالجة الرواسب الزيتية الداكنة حول صوفة مدخل الدفرنس مبكرًا حتى لو كان المحور ما يزال هادئًا؟",
+      "options": [
+        "قطرات الزيت تلطخ الممر والإطارات فقط",
+        "الغبار في قشرة الزيت يسد فتحة تنفس المحور",
+        "التسرب يجعل الترس الفرقي أبرد وأهدأ",
+        "نقص زيت التروس يتلفها ويتلف الرولمانات"
+      ],
+      "answer": 3,
+      "explanation": "يحتوي الدفرنس على كمية محدودة من الزيت الثقيل؛ واستمرار الترشّح يخفض المستوى بصمت حتى يظهر الأزيز ويتلف التروس دائمًا."
+    },
+    {
+      "id": "q5",
+      "question": "شعرت بخبط إيقاعي مرتفع ومفاجئ أسفل نفق الأرضية عند الانطلاق بسيارة دفع خلفي. ما التصرف الأكثر أمانًا؟",
+      "options": [
+        "التسارع بسلاسة فوق تلك السرعة لتهدئتها",
+        "التوقف الآمن فورًا وطلب سحب السيارة",
+        "مواصلة القيادة ببطء إلى أقرب ورشة",
+        "فحص العمود من أسفل على رافعة جانب الطريق"
+      ],
+      "answer": 1,
+      "explanation": "قد يسبق الخبط العنيف أسفل السيارة انفصال عمود الدوران أو الصليب بما يهدد أرضية المقصورة والسيطرة، لذا أوقف السيارة واطلب السحب."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-driveline-vibrations-differentials.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-driveline-vibrations-differentials.en.json
new file mode 100644
index 0000000..da36c4f
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-driveline-vibrations-differentials.en.json
@@ -0,0 +1,251 @@
+{
+  "minutes": 16,
+  "recap": "In the tyre rotation and wheel-bearing lessons, you learned to match rotation patterns, spot uneven tread wear, and separate wheel-bearing hum from tyre roar and CV clicks. Now you will zoom out along the full driveline—comparing road-speed versus throttle-load vibrations to distinguish tyre imbalance from driveshaft, universal-joint, and differential faults, and recognising seal leaks during safe inspections.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "A shaking steering wheel at highway speed makes almost every driver book a tyre balance—yet vibration through the seat floor that flares on acceleration and vanishes when coasting tells a totally different story. Tracing vibrations by where you feel them, at what speed they appear, and whether throttle load changes them cleanly separates cheap tyre balancing from driveshaft, universal-joint, or rear differential wear.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Comparing vibration patterns by road speed, acceleration, and coasting",
+      "body": "Two simple clues separate wheel imbalance from driveline vibration. First, notice where your body feels the shake. Front tyre imbalance or a lightly bent front wheel transmits a distinct shimmy through the steering wheel rim within a narrow highway speed band, easing above or below that band. Rear wheel imbalance or a flat-spotted rear tyre tends to buzz through the seat cushion and mirrors.\n\nSecond, watch what happens when you lift off the throttle and coast gently at the exact same speed. Tyre imbalance depends purely on wheel rotation speed, so it continues steadily whether accelerating or coasting. By contrast, worn driveshaft universal joints (U-joints), fatigued centre support bearings, or inner CV joints respond sharply to torque load: they shudder noticeably during firm acceleration, smooth out when coasting, and often emit a sharp metallic clunk when shifting between Drive and Reverse."
+    },
+    {
+      "type": "text",
+      "heading": "Spotting differential seal leaks and universal-joint play during structured checks",
+      "body": "Rear-wheel-drive, all-wheel-drive, and four-wheel-drive vehicles add extra rotating components beneath the floor: prop-shafts, centre bearings, U-joints, and axle differentials. When inspecting a vehicle professionally on a level workshop lift (never beneath an unsupported jack), technicians look for three telltale failures.\n\nFirst, differential pinion and axle output seals leave dark oily wetness collecting thick gritty dust across the cast casing around the input shaft or axle exits; low gear oil whines sharply on acceleration or ruins ring-and-pinion gears permanently. Second, worn U-joints show dry rusty red-brown powder around bearing caps and crisp rotational play when rocked safely by hand with the wheels chocked and gearbox in neutral. Third, torn rubber centre-bearing collars let the heavy prop-shaft slap against the floor tunnel on take-off. Report heavy driveline thuds, high-pitched whines, or missing driveshaft balance weights immediately—a detached driveshaft at speed causes severe loss of control."
+    },
+    {
+      "type": "diagram",
+      "heading": "Separating tyre imbalance from driveline and differential faults",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          {
+            "id": "feel",
+            "label": "Feel seat vs steering rim",
+            "kind": "sensor"
+          },
+          {
+            "id": "coast",
+            "label": "Compare accel vs coasting",
+            "kind": "control"
+          },
+          {
+            "id": "tyre",
+            "label": "Steady shake: wheel balance",
+            "kind": "part"
+          },
+          {
+            "id": "shaft",
+            "label": "Load shudder: shaft / U-joint",
+            "kind": "part"
+          },
+          {
+            "id": "diff",
+            "label": "Whine or leak: differential",
+            "kind": "outlet"
+          }
+        ],
+        "edges": [
+          {
+            "from": "feel",
+            "to": "coast",
+            "label": "Same speed",
+            "kind": "signal"
+          },
+          {
+            "from": "coast",
+            "to": "tyre",
+            "label": "Unchanged",
+            "kind": "mechanical"
+          },
+          {
+            "from": "coast",
+            "to": "shaft",
+            "label": "Changes on load",
+            "kind": "mechanical"
+          },
+          {
+            "from": "shaft",
+            "to": "diff",
+            "label": "Check seals",
+            "kind": "signal"
+          }
+        ],
+        "notes": {
+          "feel": "Steering rim suggests front wheels; seat suggests rear or shaft.",
+          "coast": "Lifting off throttle keeps road speed similar while dropping torque.",
+          "tyre": "Also check mud packed inside rims or missing stick-on weights.",
+          "shaft": "Worn U-joints clunk sharply shifting Drive to Reverse.",
+          "diff": "Dark oily crust near pinion or axle seals needs level check."
+        }
+      }
+    },
+    {
+      "type": "order",
+      "heading": "Safe triage sequence for highway vibrations and driveline noises",
+      "items": [
+        "Note cleanly during normal driving whether the shake lives mainly in the steering wheel (front) or floor/seat (rear or shaft), and which steady speed band triggers it.",
+        "Test mentally or gently on a clear straight road whether lifting off the throttle changes the vibration intensity—load sensitivity points away from simple tyre balancing.",
+        "Check from outside a parked cold car for mud cakes inside wheel barrels, obvious sidewall bulges, missing balance weights, or recent kerb strikes.",
+        "Note any crisp metallic clunk when shifting between Drive and Reverse or any rising whine on acceleration, especially on rear- or all-wheel-drive cars.",
+        "Book a workshop lift check for wheel balancing, run-out checks, differential oil level and seals, and hand-play inspection of U-joints and centre bearings."
+      ],
+      "pictures": [
+        {
+          "step": 2,
+          "picture": {
+            "brief": "Close daylight view inside the lower edge of a parked car's alloy wheel barrel showing dried thick mud buildup beside an empty clean patch where an adhesive balance weight fell off, no hands or tools.",
+            "alt": "Dried mud buildup and missing balance weight mark inside a wheel rim."
+          }
+        },
+        {
+          "step": 4,
+          "picture": {
+            "brief": "Low workshop view underneath a vehicle securely supported on a four-post lift showing a rear differential cast housing with oily dark residue collecting dust around the front pinion shaft seal, bright torchlight, no hands.",
+            "alt": "Rear differential pinion seal showing oily dust buildup."
+          }
+        }
+      ]
+    },
+    {
+      "type": "image",
+      "heading": "Spotting dry rust dust on a failing universal joint",
+      "picture": {
+        "brief": "Close macro workshop view of a metal driveshaft universal joint spider showing fine reddish-brown dry rust powder escaping around one bearing cap seal, clean steel yoke beside it, crisp even lighting, no hands.",
+        "alt": "Universal joint bearing cap showing reddish-brown dry rust powder."
+      },
+      "caption": "Reddish-brown dry powder around a U-joint cap proves internal needle bearings are grinding dry even before severe clunking begins."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Comparing steering-wheel versus seat vibrations and checking load sensitivity when coasting.",
+        "Inspecting wheel rims visually for dried mud cakes or missing adhesive balance weights first.",
+        "Catching damp differential pinion or axle seals early before low gear oil burns gears.",
+        "Having U-joints and centre bearings inspected properly on a rated workshop lift."
+      ],
+      "bad": [
+        "Paying repeatedly for wheel balancing while ignoring heavy shudder under firm acceleration.",
+        "Ignoring sharp metallic clunks shifting Drive to Reverse on rear-wheel-drive vehicles.",
+        "Running a differential dry after noticing oily drips underneath the rear axle housing.",
+        "Crawling under a car supported only on a roadside jack to shake the driveshaft."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "A failed universal joint or detached driveshaft spinning at road speed can smash through floor panels or cause sudden loss of control. Never crawl under an unsupported vehicle to inspect drivelines or differential plugs; stop driving immediately if a heavy rhythmic banging or severe new shudder erupts beneath the cabin and call a workshop recovery truck."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Universal joint (U-joint)",
+          "original": "Driveshaft cross / Cardan joint",
+          "meaning": "A cross-shaped needle-bearing joint connecting rigid driveshaft sections so power passes smoothly as the suspension moves."
+        },
+        {
+          "term": "Differential",
+          "original": "Axle differential unit",
+          "meaning": "A gear housing splitting engine drive torque between left and right wheels while letting them rotate at different speeds during corners."
+        },
+        {
+          "term": "Pinion seal",
+          "original": "Differential input pinion oil seal",
+          "meaning": "The shaft lip seal where the driveshaft enters the differential housing; leaks leave dark oily crust on the front snout."
+        },
+        {
+          "term": "Centre support bearing",
+          "original": "Prop-shaft carrier bearing",
+          "meaning": "A rubber-mounted bearing supporting the middle of a long two-piece driveshaft beneath the vehicle floor."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Tyre imbalance stays steady at one speed band whether accelerating or coasting, while driveshaft and U-joint faults surge under throttle load and clunk on gear shifts.",
+    "Steering-wheel shimmy points toward front wheels; floor and seat vibration points toward rear wheels, shafts, or mounts.",
+    "Watch for dark oily crust around differential pinion or axle seals and reddish dry powder on U-joint caps during workshop lift checks.",
+    "Never ignore severe new underbody banging—a broken driveshaft is a major safety hazard—and never inspect beneath a car held only by a jack."
+  ],
+  "exercise": {
+    "title": "Create a vibration-source decision matrix",
+    "steps": [
+      "Draw a four-row matrix headed Front Tyre Imbalance, Rear Tyre Imbalance, Worn U-Joint / Shaft, and Differential Wear / Leak.",
+      "Fill three columns: Where You Feel/Hear It, Effect of Coasting vs Accelerating, and Visual Inspection Clue.",
+      "On a parked cold car, walk around all four rims and check visually through the spokes (without lifting) for obvious mud clumps or clean patches where stick-on weights fell off.",
+      "Write two plain sentences explaining why differential seal dampness deserves early attention even before a loud whine starts."
+    ],
+    "doneWhen": "Your four-row matrix is complete, all four visible wheel barrels are checked cleanly, and your leak-prevention note is written.",
+    "safety": [
+      "Keep all four tyres on flat ground with the engine off during rim checks—never crawl underneath the vehicle or climb under a jack.",
+      "Observe road symptoms strictly during calm normal driving inside posted speed limits."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "A steady shimmy shakes your steering wheel within one narrow highway speed band, staying identical whether accelerating or lifting off the throttle to coast. What fits best?",
+      "options": [
+        "Front tyre imbalance or a bent front wheel",
+        "Worn driveshaft U-joints shuddering under load",
+        "A tired propshaft centre support bearing",
+        "Rear wheel imbalance or a flat-spotted rear tyre"
+      ],
+      "answer": 0,
+      "explanation": "Wheel imbalance depends strictly on rotation speed rather than engine load, and steering-rim shimmy directs focus to the front wheels."
+    },
+    {
+      "id": "q2",
+      "question": "A heavy vibration pulses through the floor under firm acceleration yet vanishes almost instantly when coasting at the same road speed. Which source deserves closer workshop inspection?",
+      "options": [
+        "Front tyre imbalance at that road speed",
+        "Worn U-joints, centre bearing, or inner CV joints",
+        "A bent rear wheel rim from a kerb strike",
+        "Loose exhaust hangers knocking under the floor"
+      ],
+      "answer": 1,
+      "explanation": "Load-sensitive vibrations that disappear while coasting point squarely to torque-carrying drivetrain joints rather than ordinary wheel balance."
+    },
+    {
+      "id": "q3",
+      "question": "On a rear-wheel-drive vehicle raised safely on a workshop lift, what does fine reddish-brown dry rust powder escaping around a U-joint cap reveal?",
+      "options": [
+        "Ordinary road grit settling on fresh chassis paint",
+        "Surface rust left after washing the underside",
+        "Dry needle bearings grinding internally without grease",
+        "Normal break-in dust seen on new factory joints"
+      ],
+      "answer": 2,
+      "explanation": "Sealed needle bearings that run dry grind microscopic iron dust out past the cap seal, warning of imminent U-joint wear and failure."
+    },
+    {
+      "id": "q4",
+      "question": "Why should dark oily residue collecting around a differential pinion seal be addressed early even if the axle is still quiet?",
+      "options": [
+        "Oil drips only stain the driveway and tyres",
+        "Dust in the oily crust blocks the axle breather",
+        "Leaks make the differential run cooler and quieter",
+        "Low gear oil burns axle gears and bearings fast"
+      ],
+      "answer": 3,
+      "explanation": "Differentials hold relatively small volumes of heavy gear oil; a steady weep lowers level quietly until whining and permanent gear damage follow."
+    },
+    {
+      "id": "q5",
+      "question": "You feel sudden loud rhythmic banging beneath the floor tunnel while pulling away in a rear-wheel-drive car. What is the safest response?",
+      "options": [
+        "Accelerate smoothly past that speed to settle it",
+        "Stop safely at once and call for recovery",
+        "Keep driving slowly to the nearest garage",
+        "Inspect the shaft underneath on a roadside jack"
+      ],
+      "answer": 1,
+      "explanation": "Severe underbody banging can precede a driveshaft or joint failure that damages the floor and compromises control—stop and recover safely."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-engine-mechanical-health.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-engine-mechanical-health.ar.json
new file mode 100644
index 0000000..65951e9
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-engine-mechanical-health.ar.json
@@ -0,0 +1,251 @@
+{
+  "minutes": 18,
+  "recap": "في درسي تشخيص ارتفاع الحرارة ومبادئ تغيير الزيت تعلّمت تمييز أعطال التبريد ومؤشرات وجه الرأس وعادات فحص الزيت النظيفة. والآن ستفسّر ألوان دخان العادم ومؤشرات اختلاط الزيت بالسوائل وعدم انتظام صوت التدوير بأمان، وتعرف بالضبط متى تلزم فحوصات الضغط أو التسرب أو ضغط التبريد بالورشة قبل الإنفاق على الإصلاحات الكبرى.",
+  "objectiveBlocks": [
+    0,
+    1
+  ],
+  "intro": "قبل الإنفاق الكبير على الملفات أو البخاخات أو المبردات أو الحساسات الخارجية، يطرح الفني المتمرّس سؤالًا حاسمًا واحدًا: هل الحالة الميكانيكية الأساسية للمحرك سليمة في الداخل؟ فتآكل حلقات المكابس أو أختام الصمامات أو تلف وجه الرأس أو ضعف انضغاط أسطوانة واحدة يفسد كل صيانة تُبنى فوقه. ورصد المؤشرات الخارجية بأمان يجعلك تطلب دليلًا موضوعيًا بالورشة قبل فتح محفظتك.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "تفسير ألوان دخان العادم ومؤشرات اختلاط الزيت بالسوائل وعدم انتظام التدوير",
+      "body": "تكشف ثلاث ملاحظات بسيطة التآكل الداخلي الخطير مبكرًا. أولًا، راقب دخان العادم في الهواء الطلق فقط بعد وصول المحرك لحرارته الطبيعية: البخار الخفيف الذي يزول سريعًا صباحًا تكثف غير ضار، بينما يدل الدخان الأبيض الكثيف المستمر ذو الرائحة الحلوة على دخول سائل التبريد للاحتراق، ويشير الدخان الأزرق الممزوج برائحة زيت حادة إلى حرق الزيت عبر الحلقات أو أختام الصمامات، أما الدخان الأسود الكثيف الجاف فيدل على خليط وقود غني أو فلتر هواء مسدود أو بخاخ متسرب.\n\nثانيًا، افحص مقياس الزيت وغطاء التعبئة والمحرك بارد ومطفأ: المستحلب البيج الكثيف مع نقص التبريد ينذر باختلاط السائل بالزيت، أما رغوة طفيفة على الغطاء فقط بعد رحلات باردة قصيرة فقد تكون تكثفًا بسيطًا. ثالثًا، أنصت لإيقاع التدوير عند التشغيل: المحرك السليم يدور بإيقاع منتظم، بينما يُصدر ضعف انضغاط أسطوانة واحدة تسارعًا متقطعًا غير متساوٍ يمرّ سريعًا عبر الشوط الضعيف."
+    },
+    {
+      "type": "text",
+      "heading": "متى تلزم فحوصات الضغط أو التسرب أو ضغط التبريد بالورشة قبل الإنفاق",
+      "body": "تبرّر المؤشرات الحسية إجراء فحوصات أعمق، لكنها لا تغني أبدًا عن الأرقام الموضوعية قبل الموافقة على توضيب محرك. فعند استمرار الدخان الأزرق أو الأبيض الحلو أو التدوير غير المنتظم أو اختفاء السائل أو تقطيع أسطوانة واحدة رغم سلامة الإشعال والسحب، اطلب ثلاثة فحوصات بالورشة: اختبار ضغط نظام التبريد لكشف التسرب البارد، وفحص غازات الاحتراق الكيميائي داخل عنق التبريد، واختبار ضغط الأسطوانات أو التسرب.\n\nيقارن مقياس الانضغاط قوة جميع الأسطوانات مقارنةً بحدود التماثل المصنعية، بينما يضخ اختبار التسرب هواءً مضبوطًا عند النقطة الميتة العليا لتحديد هل يهرب الهواء عبر صمامات السحب أم العادم أم حلقات المكبس أم وجه الرأس—مما يمنع الهدر قبل فك أي رأس محرك."
+    },
+    {
+      "type": "diagram",
+      "heading": "ربط مؤشرات صحة المحرك الخارجية بإثبات الورشة الموضوعي",
+      "spec": {
+        "type": "flow",
+        "direction": "vertical",
+        "nodes": [
+          {
+            "id": "white",
+            "label": "دخان أبيض كثيف حلو مستمر",
+            "kind": "sensor"
+          },
+          {
+            "id": "blue",
+            "label": "دخان أزرق ونقص زيت مستمر",
+            "kind": "sensor"
+          },
+          {
+            "id": "cadence",
+            "label": "إيقاع تدوير غير منتظم متسارع",
+            "kind": "sensor"
+          },
+          {
+            "id": "black",
+            "label": "دخان أسود كثيف جاف",
+            "kind": "sensor"
+          },
+          {
+            "id": "tests",
+            "label": "انضغاط وتسرب وضغط تبريد",
+            "kind": "outlet"
+          }
+        ],
+        "edges": [
+          {
+            "from": "white",
+            "to": "tests",
+            "label": "فحص تبريد/غازات",
+            "kind": "water"
+          },
+          {
+            "from": "blue",
+            "to": "tests",
+            "label": "فحص حلقات/صمامات",
+            "kind": "signal"
+          },
+          {
+            "from": "cadence",
+            "to": "tests",
+            "label": "فحص انضغاط",
+            "kind": "mechanical"
+          },
+          {
+            "from": "black",
+            "to": "tests",
+            "label": "فحص وقود/هواء أولًا",
+            "kind": "fuel"
+          }
+        ],
+        "notes": {
+          "white": "استبعد تكثف بخار الصباح البارد الوجيز أولًا.",
+          "blue": "راقب مستوى الزيت بدقة بين الصيانات الدورية.",
+          "cadence": "يتسارع البادئ بوضوح فوق الأسطوانة الضعيفة.",
````

Cut off after 3000 of 45450 lines. See the rest with: git show a7c39f2
