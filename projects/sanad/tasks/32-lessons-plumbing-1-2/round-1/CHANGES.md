# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `e039071`

## Files changed by this task so far

```
 .../product/content/academy/lessons/plumbing/plumb-aerator-cleaning.ar.json |  179 +++++
 .../product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json |  179 +++++
 .../product/content/academy/lessons/plumbing/plumb-angle-valves.ar.json     |  179 +++++
 .../product/content/academy/lessons/plumbing/plumb-angle-valves.en.json     |  179 +++++
 .../product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json |  178 +++++
 .../product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json |  178 +++++
 .../content/academy/lessons/plumbing/plumb-bathtub-floor-traps.ar.json      |  179 +++++
 .../content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json      |  179 +++++
 .../content/academy/lessons/plumbing/plumb-booster-pump-checks.ar.json      |  185 +++++
 .../content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json      |  185 +++++
 .../content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json       |  179 +++++
 .../content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json       |  179 +++++
 .../content/academy/lessons/plumbing/plumb-faucet-types-anatomy.ar.json     |  179 +++++
 .../content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json     |  179 +++++
 .../content/academy/lessons/plumbing/plumb-filter-pump-overview.ar.json     |  185 +++++
 .../content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json     |  185 +++++
 .../content/academy/lessons/plumbing/plumb-finding-hidden-leaks.ar.json     |  178 +++++
 .../content/academy/lessons/plumbing/plumb-finding-hidden-leaks.en.json     |  178 +++++
 .../content/academy/lessons/plumbing/plumb-fittings-threads-basics.ar.json  |  186 +++++
 .../content/academy/lessons/plumbing/plumb-fittings-threads-basics.en.json  |  186 +++++
 .../product/content/academy/lessons/plumbing/plumb-flexible-hoses.ar.json   |  197 +++++
 .../product/content/academy/lessons/plumbing/plumb-flexible-hoses.en.json   |  197 +++++
 .../content/academy/lessons/plumbing/plumb-gas-flue-ventilation.ar.json     |  183 +++++
 .../content/academy/lessons/plumbing/plumb-gas-flue-ventilation.en.json     |  183 +++++
 .../content/academy/lessons/plumbing/plumb-gas-heater-isolation.ar.json     |  178 +++++
 .../content/academy/lessons/plumbing/plumb-gas-heater-isolation.en.json     |  178 +++++
 .../content/academy/lessons/plumbing/plumb-gas-vs-electric-care.ar.json     |  197 +++++
 .../content/academy/lessons/plumbing/plumb-gas-vs-electric-care.en.json     |  197 +++++
 .../content/academy/lessons/plumbing/plumb-kitchen-drain-seals.ar.json      |  185 +++++
 .../content/academy/lessons/plumbing/plumb-kitchen-drain-seals.en.json      |  185 +++++
 .../product/content/academy/lessons/plumbing/plumb-mixer-cartridges.ar.json |  179 +++++
 .../product/content/academy/lessons/plumbing/plumb-mixer-cartridges.en.json |  179 +++++
 .../content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.ar.json  |  179 +++++
 .../content/academy/lessons/plumbing/plumb-pipe-insulation-sealing.en.json  |  179 +++++
 .../content/academy/lessons/plumbing/plumb-plunger-drain-clearing.ar.json   |  197 +++++
 .../content/academy/lessons/plumbing/plumb-plunger-drain-clearing.en.json   |  197 +++++
 .../product/content/academy/lessons/plumbing/plumb-roof-tank-float.ar.json  |  179 +++++
 .../product/content/academy/lessons/plumbing/plumb-roof-tank-float.en.json  |  179 +++++
 .../academy/lessons/plumbing/plumb-sediment-carbon-cartridges.ar.json       |  183 +++++
 .../academy/lessons/plumbing/plumb-sediment-carbon-cartridges.en.json       |  183 +++++
 .../content/academy/lessons/plumbing/plumb-showerhead-hose-care.ar.json     |  179 +++++
 .../content/academy/lessons/plumbing/plumb-showerhead-hose-care.en.json     |  179 +++++
 .../content/academy/lessons/plumbing/plumb-storage-tanks-basics.ar.json     |  186 +++++
 .../content/academy/lessons/plumbing/plumb-storage-tanks-basics.en.json     |  186 +++++
 .../content/academy/lessons/plumbing/plumb-toilet-anatomy-care.ar.json      |  185 +++++
 .../content/academy/lessons/plumbing/plumb-toilet-anatomy-care.en.json      |  185 +++++
 .../content/academy/lessons/plumbing/plumb-toilet-cistern-repair.ar.json    |  197 +++++
 .../content/academy/lessons/plumbing/plumb-toilet-cistern-repair.en.json    |  197 +++++
 .../content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.ar.json    |  185 +++++
 .../content/academy/lessons/plumbing/plumb-toilet-seat-seal-care.en.json    |  185 +++++
 .../content/academy/lessons/plumbing/plumb-water-heater-types.ar.json       |  185 +++++
 .../content/academy/lessons/plumbing/plumb-water-heater-types.en.json       |  185 +++++
 projects/sanad/product/content/academy/syllabus/plumbing.json               | 1502 +++++++++++++++++++++++++++++++++++
 53 files changed, 11064 insertions(+)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.ar.json
new file mode 100644
index 0000000..ef785ad
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.ar.json
@@ -0,0 +1,179 @@
+{
+  "minutes": 10,
+  "recap": "في الدرس السابق تعلّمت كيفية الإمساك بوصلات الكروم والنحاس بأمان باستخدام فكوك ملساء أو قطعة قماش واقية. وعرفت أيضًا لماذا تُحكم الحشيات المطاطية المسطحة لا شريط التفلون الوصلات الدوارة وأطراف الصنابير.",
+  "objectiveBlocks": [2, 5],
+  "intro": "عندما يضعف تدفق صنبور واحد في المطبخ أو الحمام فجأة أو يتشتت ماؤه جانبيًا بينما تعمل بقية صنابير المنزل بقوة طبيعية، نادرًا ما تكون المشكلة في الأنابيب داخل الجدار. في أغلب الحالات تكون التكلسات المعدنية أو قشور الصدأ أو الرمل الدقيق قد تجمعت خلف المصفاة الصغيرة المركّبة في فوهة الصنبور. تنظيف هذه المصفاة لا يستغرق سوى دقائق ويعيد تدفقًا ناعمًا ومنتظمًا.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "وظيفة مصفاة الصنبور وسبب انسدادها",
+      "body": "تُركّب المصفاة (مُهوّي الصنبور) مباشرة في فوهة معظم صنابير المطبخ والمغاسل الحديثة. ويوجد داخل طوقها المعدني أو البلاستيكي الصغير شبكة دقيقة أو أكثر، وقرص توزيع مثقّب، وحشية مطاطية رقيقة. وعند مرور الماء، تخلط الشبكة فقاعات هواء دقيقة مع التيار فتنتج تدفقًا ناعمًا وممتلئًا يقلل التناثر ويوفر الماء.\n\nوبما أن فتحات الشبكة أضيق من حبة الرمل، فإن المصفاة تعمل كآخر حاجز يلتقط الشوائب في خط التغذية. إذ تتراكم أملاح المياه العسرة ببطء حول الثقوب الخارجية، بينما تنحشر قشور صدأ الأنابيب القديمة أو خيوط التفلون المقطوعة أو الرمل القادم بعد انقطاع مياه الشبكة فوق الشبكة العلوية. ومقارنة تدفق البارد والساخن في الصنبور نفسه تؤكد السبب: فإذا ضعف الخطان معًا وتشتت الماء جانبيًا، فالمصفاة المشتركة شبه مؤكدة الانسداد."
+    },
+    {
+      "type": "text",
+      "heading": "تمييز الأطواق المسننة الظاهرة والمصفيات المخفية",
+      "body": "قبل الإمساك بفوهة الصنبور، لاحظ طريقة تركيب المصفاة. فالمصفيات التقليدية تجلس داخل طوق نحاسي مطلي بالكروم يظهر خارج الفوهة، ويكون إما محزّز الجوانب أو مزودًا بسطحين مستويين متقابلين يناسبان مفتاحًا رفيعًا. بعض الأطواق يلتف حول سن خارجي في الفوهة، بينما يركب بعضها الآخر داخل سن داخلي.\n\nأما العديد من الخلاطات الحديثة الأنيقة فتستخدم مصفاة غاطسة مخفية تمامًا داخل فوهة الصنبور دون طوق معدني بارز. وعند النظر من أسفل الفوهة سترى تجاويف بلاستيكية صغيرة حول الحافة. لا تُدخل أبدًا كماشة معدنية داخل فوهة غاطسة؛ بل استخدم مفتاح المصفيات البلاستيكي البسيط المطابق لتلك التجاويف أو قطعة مطاطية إذا كانت خفيفة الحركة."
+    },
+    {
+      "type": "order",
+      "heading": "فك مصفاة الصنبور وتنظيفها وإعادة تركيبها بأمان",
+      "items": [
+        "أغلق سدادة مصرف الحوض أو ضع قطعة قماش مطوية ونظيفة فوق المصرف حتى لا تسقط الشبكات الصغيرة أو الحشية في أنبوب الصرف.",
+        "أمسك طوق المصفاة باليد أولًا بلطف؛ وتذكر أن النظر من الأعلى يعكس اتجاه الدوران، فتكون حركة الفك باتجاه عقارب الساعة عند النظر من أعلى الصنبور (وعكسها عند النظر مباشرة من الأسفل).",
+        "إذا كان الطوق متصلبًا بسبب التكلس، فلفّه بشريط مطاطي أو قطعة قماش سميكة أو شريط ورقي قبل استخدام كماشة ذات فكوك ملساء أو مفتاح رفيع على السطحين المستويين.",
+        "أخرج الحشية المطاطية وطبقات الشبكة الداخلية ورتّب كل قطعة بالتسلسل نفسه فوق القماش، ثم اشطف الرواسب تحت الماء الجاري ونظفها برفق بفرشاة أسنان قديمة ناعمة.",
+        "إذا بقيت ترسبات كلسية بيضاء متماسكة على الشبكة، فانقع قلب المصفاة المفكوك فقط في خل أبيض منزلي مخفف حتى تلين الترسبات، ثم اشطفه جيدًا بالماء النظيف وأعد التجميع بالترتيب نفسه وشدّه يدويًا."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تنقع الأطواق المطلية بالكروم في مزيلات تكلس حمضية قوية أو مبيضات كاوية لأنها تقشّر الطلاء وتشوّه المعدن. اكتفِ بالخل المنزلي المخفف على القلب الداخلي فقط، وأبعد السوائل الحمضية عن أسطح الرخام والحجر، ولا تثقب الشبكة البلاستيكية الدقيقة بالإبر."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "إغلاق سدادة الحوض قبل لمس المصفاة لحماية القطع الصغيرة من الضياع.",
+        "ترتيب الحشية والشبكة وقرص التوزيع في صف مستقيم وفق ترتيب فكها.",
+        "فتح الصنبور قليلًا دون المصفاة لشطف أي رواسب سائبة قبل إعادة التركيب."
+      ],
+      "bad": [
+        "الإمساك بطوق الكروم مباشرة بكماشة مسننة وترك خدوش دائمة عليه.",
+        "إعادة الحشية المطاطية مائلة أو نسيانها مما يجعل الماء يرش جانبيًا من الوصلة.",
+        "لف شريط التفلون على مسننات المصفاة بدل تثبيت الحشية المطاطية باستقامة."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "ترتيب الأجزاء داخل مصفاة الصنبور القياسية",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "spout", "label": "فوهة الصنبور", "shape": "pipe", "note": "اشطفها قليلًا قبل التركيب" },
+          { "id": "washer", "label": "حشية مطاطية مسطحة", "shape": "seal", "note": "تحكم الإغلاق بين الطوق والفوهة" },
+          { "id": "screen", "label": "شبكة التقاط الشوائب العلوية", "shape": "ring", "note": "تحجز الرمل وقشور الصدأ" },
+          { "id": "diffuser", "label": "قرص توزيع ومزج الهواء", "shape": "plate", "note": "ينعم التيار ويقلل التناثر" },
+          { "id": "collar", "label": "الطوق المسنّن الخارجي", "shape": "cylinder", "note": "يُشد يدويًا باستقامة" }
+        ],
+        "notes": {
+          "washer": "يجب أن تستقر مستوية أعلى القلب الداخلي.",
+          "screen": "اشطفها من الجهة العكسية لطرد الشوائب.",
+          "collar": "لا حاجة لشريط التفلون في هذه الوصلة."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "التحقق من النتيجة ومعرفة متى يكون العطل أعمق",
+      "body": "قبل إعادة تركيب المصفاة النظيفة، افتح الصنبور بهدوء لثوانٍ وهو مكشوف الفوهة. هذا الشطف السريع يطرد أي ذرات سائبة عالقة فوق المسننات ويكشف لك فورًا ما إذا كان سبب الضعف هو المصفاة وحدها. فإذا اندفع الماء بقوة كاملة من الفوهة المفتوحة، فإن تنظيف المصفاة أو تبديلها يحل المشكلة تمامًا.\n\nأعد ربط الطوق باليد حتى تشعر باستقراره على الحشية المطاطية، ثم افتح الصنبور وراقب خط الالتقاء. إذا خرج رذاذ رفيع من جانب المسننات، فالحشية مفقودة أو مائلة أو متيبسة، ولا تحاول إيقاف هذا التسرب بالمفتاح. أما إذا بقي التدفق ضعيفًا حتى بعد نزع المصفاة، فالعائق موجود قبل الفوهة—مثل محبس زاوية شبه مغلق أو خرطوم ملتوي أو مصفاة قلب الخلاط المسدودة—وهو ما ستتعلم صيانته في الدروس التالية."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "مصفاة الصنبور",
+          "original": "Tap aerator",
+          "meaning": "فوهة مدمجة ذات شبكة وموزّع تخلط الهواء بالماء لتمنح تدفقًا ناعمًا دون تناثر."
+        },
+        {
+          "term": "المصفاة الغاطسة المخفية",
+          "original": "Cache aerator",
+          "meaning": "مصفاة تركّب بالكامل داخل فوهة الصنبور دون طوق بارز وتُفك بمفتاح بلاستيكي محزّز."
+        },
+        {
+          "term": "التكلس الكلسي",
+          "original": "Calcium mineral scale",
+          "meaning": "ترسبات معدنية بيضاء صلبة تتركها المياه العسرة على الشبكات والفوهات وأسطح التسخين."
+        },
+        {
+          "term": "محدّد التدفق",
+          "original": "Flow limiter",
+          "meaning": "حلقة مطاطية داخلية أو قطعة مصممة في بعض المصفيات للحفاظ على تدفق منتظم ومقتصد."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "ضعف التدفق أو تشتته في صنبور واحد فقط—للبارد والساخن معًا—يشير غالبًا إلى انسداد المصفاة.",
+    "أغلق سدادة الحوض دائمًا أولًا، واحمِ طوق الكروم بقطعة قماش أو مطاط قبل الفك.",
+    "حافظ على ترتيب الحشية والشبكات بدقة واشطف الفوهة المفتوحة للحظة قبل إعادة التركيب.",
+    "إذا بقي التدفق ضعيفًا دون المصفاة فافحص محبس الزاوية والخرطوم وقلب الخلاط لاحقًا."
+  ],
+  "exercise": {
+    "title": "فحص وتنظيف مصفاة صنبور منزلي",
+    "steps": [
+      "اختر صنبور مغسلة أو مطبخ واحد، وافتحه للحظة لملاحظة شكل التدفق الحالي، ثم أغلق سدادة مصرف الحوض.",
+      "حدّد إن كانت المصفاة بطوق مسنن ظاهر أم غاطسة بمفتاح خاص، وفكّها برفق باليد (أو بمفتاح مغطى بقماش عند اللزوم).",
+      "ضع الحشية والقلب الداخلي على منشفة نظيفة، واشطف الشوائب من الشبكة العلوية ونظف التكلس الخفيف بفرشاة أسنان قديمة.",
+      "اشطف الفوهة المفتوحة للحظة، ثم أعد تجميع الحشية والقلب بالترتيب الصحيح وشد الطوق يدويًا وتأكد من تدفق منتظم بلا تسرب."
+    ],
+    "doneWhen": "تكون قد فككت المصفاة ونظفتها وأعدت تركيبها بالشد اليدوي مع تدفق ناعم دون رش جانبي أو ترشح حول المسننات.",
+    "safety": [
+      "أبقِ سدادة الحوض مغلقة طوال العمل لمنع سقوط القطع الصغيرة في السيفون.",
+      "لا تجبر طوقًا نحاسيًا شديد التصلب بكماشة معدنية مكشوفة؛ توقف إذا استعصى حتى لا تلتوي فوهة الصنبور.",
+      "تجنب سكب الخل على أسطح الرخام الطبيعي واغسل يديك بعد تنظيف الرواسب."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "تباطأ تدفق الماء البارد والساخن معًا في مغسلة الحمام وأصبح يرش جانبيًا، بينما يعمل الدش والمطبخ بقوة طبيعية. ما أول ما تفحصه؟",
+      "options": [
+        "استبدال المحبس الرئيسي للمبنى",
+        "فك وتنظيف مصفاة صنبور المغسلة",
+        "استبدال سخان المياه المنزلي",
+        "فك سيفون الصرف أسفل المغسلة"
+      ],
+      "answer": 1,
+      "explanation": "الانسداد الذي يضعف البارد والساخن معًا في صنبور واحد فقط يكون عادةً في المصفاة المشتركة عند طرف الفوهة."
+    },
+    {
+      "id": "q2",
+      "question": "فككت المصفاة وفتحت الصنبور المكشوف، لكن الماء ما زال يخرج خيطًا ضعيفًا جدًا. ماذا يعني ذلك؟",
+      "options": [
+        "أن شبكة المصفاة مسدودة بشكل دائم",
+        "أنك نسيت لف شريط التفلون على الفوهة",
+        "أن العائق موجود قبل الفوهة مثل محبس زاوية شبه مغلق أو خرطوم ملتوي أو قلب خلاط مسدود",
+        "أن سيفون الحوض مسدود"
+      ],
+      "answer": 2,
+      "explanation": "اختبار الفوهة المكشوفة يفرّق بين انسداد المصفاة وبين العوائق السابقة لها في خط التغذية."
+    },
+    {
+      "id": "q3",
+      "question": "بعد إعادة تركيب المصفاة النظيفة، اندفع رذاذ ماء رفيع جانبيًا من خط التقاء الطوق بالفوهة. ما السبب الأرجح؟",
+      "options": [
+        "الحشية المطاطية المسطحة مفقودة أو مائلة أو تالفة",
+        "شبكة المصفاة أصبحت نظيفة أكثر من اللازم",
+        "سدادة الحوض بقيت مغلقة",
+        "حرارة سخان الماء منخفضة جدًا"
+      ],
+      "answer": 0,
+      "explanation": "الحشية المطاطية المسطحة هي التي تمنع تسرب الماء بين الفوهة والطوق، وغيابها أو انحرافها يسبب رشًا جانبيًا."
+    },
+    {
+      "id": "q4",
+      "question": "لماذا نغلق سدادة المغسلة أو نغطي المصرف بقطعة قماش قبل فك مصفاة الصنبور؟",
+      "options": [
+        "لمنع هبوط ضغط المياه في المنزل",
+        "لمنع صعود روائح الصرف إلى الغرفة",
+        "لتدفئة المسننات النحاسية",
+        "لالتقاط الحشية المطاطية أو الشبكة الصغيرة إذا سقطت فجأة"
+      ],
+      "answer": 3,
+      "explanation": "حشيات وشبكات المصفاة صغيرة جدًا وقد تنزلق من الأصابع المبللة مباشرة داخل المصرف المفتوح."
+    },
+    {
+      "id": "q5",
+      "question": "كيف تفك مصفاة غاطسة مخفية لا يظهر لها طوق معدني خارج فوهة الصنبور؟",
+      "options": [
+        "بالإمساك بجسم الفوهة بكماشة سباكة معدنية",
+        "باستخدام مفتاح المصفيات البلاستيكي المحزّز المطابق لتجاويفها الداخلية",
+        "برفعها بقوة باستخدام مفك معدني مسطح",
+        "بتسخين الفوهة بمجفف الشعر"
+      ],
+      "answer": 1,
+      "explanation": "تستخدم المصفيات الغاطسة مفتاحًا بلاستيكيًا مخصصًا يدخل في التجاويف لفكها دون خدش الفوهة."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json
new file mode 100644
index 0000000..7dfe1da
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-aerator-cleaning.en.json
@@ -0,0 +1,179 @@
+{
+  "minutes": 10,
+  "recap": "In the previous lesson you learned how to grip chrome and brass fittings safely with smooth jaws or a protective cloth. You also saw why flat rubber washers rather than thread tape seal swivel fittings and spout tips.",
+  "objectiveBlocks": [2, 5],
+  "intro": "When a single kitchen or bathroom tap suddenly slows to a weak, sideways, or sputtering stream while every other tap in the house runs strongly, the problem is rarely the pipes inside the wall. Almost always, mineral scale, rust flakes, or grit from street works has collected behind the tiny aerator screwed into the tip of the spout. Cleaning an aerator takes only a few minutes and restores smooth, splash-free flow.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "What an aerator does and why it clogs",
+      "body": "An aerator sits at the mouth of most modern kitchen and basin spouts. Inside its collar sit fine mesh screens, a perforated flow plate, and a thin rubber washer that mix tiny air bubbles into the water for a soft, splash-free jet.\n\nBecause those mesh openings are narrower than sand grains, hard-water limescale crusts over the outer holes while rust flakes, shredded thread tape, or street grit lodge on the top screen. If both hot and cold flow are equally weak and spraying sideways at one tap only, the shared aerator is almost certainly blocked."
+    },
+    {
+      "type": "text",
+      "heading": "Recognising threaded collars and hidden cache aerators",
+      "body": "Before gripping the spout tip, inspect how the aerator is mounted. Traditional aerators sit inside a visible chrome-plated brass collar with either knurled grip ridges or two narrow flat cutouts on opposite sides for a slim spanner. Some collars screw onto external spout threads (female aerator), while others screw inside the spout (male aerator).\n\nMany sleek modern mixers use a recessed or cache aerator tucked completely flush inside the spout mouth with no protruding metal rim. Looking up underneath the spout reveals notched plastic slots around the edge. Never jam steel pliers inside a recessed spout—use the inexpensive plastic aerator key matched to those notches, or a coin or rubber jar-grip pad if the housing turns lightly."
+    },
+    {
+      "type": "order",
+      "heading": "Removing, cleaning, and refitting a tap aerator safely",
+      "items": [
+        "Close the sink drain plug or drape a clean cloth across the basin so tiny screens and washers cannot bounce down the waste pipe.",
+        "Grip the aerator collar by hand first; remember that looking down from above reverses direction, so turn clockwise from above (anticlockwise from underneath).",
+        "If crust makes the collar stiff, wrap it with a rubber band or thick cloth before using smooth-jaw pliers or a slim spanner on the flats.",
+        "Lift out the rubber washer and inner screen stack in order on a towel, rinse grit under running water, and brush gently with an old toothbrush.",
+        "Soak chalky scale on the inner insert in plain white household vinegar until softened, rinse well, reassemble in exact order, and screw back hand-tight."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Do not soak plated brass collars in strong acidic descalers or harsh bleach, which strip chrome and pit the finish. Use plain diluted household vinegar only on the inner screen insert, keep acidic liquids away from marble or limestone countertops, and never poke needles through delicate plastic mesh."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Plug the basin drain before touching the aerator so small parts stay safe.",
+        "Lay each washer, screen, and diffuser disc in a straight line in the order removed.",
+        "Flush the open spout briefly into the sink before refitting the clean aerator to expel loose grit."
+      ],
+      "bad": [
+        "Gripping bare chrome directly with serrated pliers and gouging permanent tooth marks.",
+        "Dropping the flat rubber washer back in crooked or omitting it, causing water to spray sideways out of the joint.",
+        "Wrapping PTFE tape around aerator threads instead of seating the rubber washer squarely."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "Layer order inside a standard tap aerator",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "spout", "label": "Faucet spout mouth", "shape": "pipe", "note": "Flush briefly before reassembly" },
+          { "id": "washer", "label": "Flat rubber washer", "shape": "seal", "note": "Seals collar rim against spout" },
+          { "id": "screen", "label": "Top debris mesh screen", "shape": "ring", "note": "Catches grit and rust flakes" },
+          { "id": "diffuser", "label": "Perforated flow diffuser", "shape": "plate", "note": "Breaks stream and mixes air" },
+          { "id": "collar", "label": "Outer threaded collar", "shape": "cylinder", "note": "Hand-tighten cleanly onto spout" }
+        ],
+        "notes": {
+          "washer": "Must sit flat on top of the insert.",
+          "screen": "Rinse from the back to push grit out.",
+          "collar": "No thread tape is needed here."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Checking your work and knowing when to look deeper",
+      "body": "Before screwing the cleaned aerator back on, turn the tap on gently for a few seconds with the spout open. This brief flush washes out any loose particles resting just above the threads and immediately tells you whether the blockage was in the aerator. If strong, full water pours out of the bare spout, cleaning or replacing the aerator completely solves the problem.\n\nRefit the collar by hand until it feels snug against the rubber washer, then open the tap and check around the seam. If fine droplets mist out around the threads, the rubber washer is missing, pinched, or hardened—never try to stop that leak with a wrench. If flow remains weak even with the aerator removed, the restriction sits further upstream, such as a partly closed angle valve, a kinked flexible hose, or a clogged mixer cartridge inlet screen, which you will learn to service in later lessons."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Aerator",
+          "original": "Tap aerator",
+          "meaning": "A compact mesh-and-diffuser nozzle fitted to a spout tip that blends air into water for a smooth, splash-free stream."
+        },
+        {
+          "term": "Recessed aerator",
+          "original": "Cache aerator",
+          "meaning": "A flush-mounted aerator hidden inside the spout tip and removed with a notched plastic key."
+        },
+        {
+          "term": "Limescale",
+          "original": "Calcium mineral scale",
+          "meaning": "Hard white or chalky mineral deposits left behind by hard water on screens, nozzles, and heating surfaces."
+        },
+        {
+          "term": "Flow restrictor",
+          "original": "Flow limiter",
+          "meaning": "An internal rubber ring or shaped insert inside some aerators designed to keep tap flow steady and economical."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Weak, uneven, or sputtering flow at one tap only—on both hot and cold—almost always points to a clogged aerator.",
+    "Always close the sink plug first and protect chrome collars with a cloth or rubber grip before loosening.",
+    "Keep the rubber washer and screen stack in exact order and flush the bare spout briefly before refitting.",
+    "If flow is still poor with the aerator removed, check the under-sink angle valve, hose, or cartridge next."
+  ],
+  "exercise": {
+    "title": "Inspect and clean a household tap aerator",
+    "steps": [
+      "Choose a single basin or kitchen tap, run it briefly to observe the current stream pattern, and then close the sink drain plug.",
+      "Identify whether the aerator uses a visible threaded collar or a flush notched key style, and unscrew it gently by hand (or with a cloth-wrapped spanner if needed).",
+      "Lay the washer and insert on a clean towel, rinse trapped grit from the top mesh screen, and gently brush away light scale with an old toothbrush.",
+      "Flush the open spout for a moment, reassemble the washer and insert in exact order, hand-tighten the collar, and verify a smooth, leak-free stream."
+    ],
+    "doneWhen": "The aerator has been removed, cleaned, and refitted hand-tight with no sideways spraying or seepage around the spout threads.",
+    "safety": [
+      "Keep the drain plug closed throughout so small parts cannot fall into the trap.",
+      "Never force a heavily seized brass collar with bare metal pliers—stop if it refuses to budge so you do not twist the spout.",
+      "Avoid spilling vinegar onto natural stone vanity tops and wash hands after cleaning debris."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Both hot and cold water at your bathroom basin have slowed to a weak, sideways spray, while the shower and kitchen tap have normal flow. What should you check first?",
+      "options": [
+        "Replace the main building shut-off valve",
+        "Remove and clean the basin tap aerator",
+        "Replace the household water heater",
+        "Unscrew the sink P-trap underneath the basin"
+      ],
+      "answer": 1,
+      "explanation": "A blockage affecting both hot and cold streams at only one tap almost always sits in the shared aerator at the spout tip."
+    },
+    {
+      "id": "q2",
+      "question": "You unscrew the aerator and run the bare tap, but the water still barely trickles out. What does this tell you?",
+      "options": [
+        "The aerator mesh is permanently blocked",
+        "You forgot to wrap PTFE tape on the spout",
+        "The restriction lies upstream of the spout, such as a partly closed angle valve, kinked hose, or blocked cartridge",
+        "The sink drain trap is clogged"
+      ],
+      "answer": 2,
+      "explanation": "Testing the open spout separates an aerator clog from upstream supply restrictions."
+    },
+    {
+      "id": "q3",
+      "question": "After reassembling a cleaned aerator, fine jets of water squirt sideways out of the threaded seam above the collar. What is the most likely cause?",
+      "options": [
+        "The flat rubber sealing washer is missing, displaced, or damaged",
+        "The mesh screen is too clean",
+        "The sink plug was left closed",
+        "The water heater temperature is too low"
+      ],
+      "answer": 0,
+      "explanation": "The flat rubber washer seals the rim between the spout and the aerator collar; if missing or crooked, water escapes through the threads."
+    },
+    {
+      "id": "q4",
+      "question": "Why should you always close the basin plug or cover the drain with a cloth before unscrewing an aerator?",
+      "options": [
+        "To keep water pressure from dropping in the house",
+        "To prevent sewer odours from entering the room",
+        "To warm up the brass threads",
+        "To catch the small rubber washer or mesh screen if it drops out unexpectedly"
+      ],
+      "answer": 3,
+      "explanation": "Aerator washers and inserts are tiny and easily slip out of wet fingers straight down an open drain."
+    },
+    {
+      "id": "q5",
+      "question": "How should you remove a flush-mounted recessed (cache) aerator that has no protruding metal collar?",
+      "options": [
+        "Grip the chrome spout body with steel water-pump pliers",
+        "Use the matching notched plastic aerator key engaged in the recessed slots",
+        "Pry it out with a flat metal screwdriver",
+        "Heat the spout tip with a hairdryer"
+      ],
+      "answer": 1,
+      "explanation": "Recessed aerators use dedicated plastic notch keys so they unscrew cleanly without damaging the flush spout finish."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.ar.json
new file mode 100644
index 0000000..5593189
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.ar.json
@@ -0,0 +1,179 @@
+{
+  "minutes": 14,
+  "recap": "في المستوى الأول حدّدت مواقع محابس الزاوية الفرعية والمحبس الرئيسي للمبنى وتعلّمت عدم إجبار المحابس المتصلبة أبدًا. وتعلّمت أيضًا تمييز أنابيب PPR وPEX والنحاس والحديد المجلفن.",
+  "objectiveBlocks": [0, 2],
+  "intro": "تجلس محابس العزل الفرعية—المعروفة بمحابس الزاوية—بهدوء خلف كل مرحاض وأسفل كل حوض حتى يأتي اليوم الذي ينفجر فيه خرطوم أو يتلف فيه قلب خلاط. ومعرفة الفرق بين المحابس الكروية الحديثة ربع الدورة ومحابس الجلدة القديمة متعددة الدورات، والتخطيط لاستبدال نظيف بعد إغلاق المحبس الرئيسي، يوفّران ساعات من العناء عند الصيانة.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "المحابس الكروية ربع الدورة مقابل محابس الجلدة متعددة الدورات",
+      "body": "تنتشر عائلتان رئيسيتان من محابس العزل على مخارج الجدران المنزلية. فالمحابس التقليدية متعددة الدورات تستخدم مقبضًا بيضويًا يدور عدة دورات كاملة ليدفع جلدة مطاطية صغيرة نحو فتحة نحاسية داخلية. ولأنها تبقى بلا حركة لسنوات، تتراكم أملاح التكلس على عمودها المسنن الداخلي وتتيبس جلدتها؛ وحين تحتاج لإغلاقها في طارئ تجدها إما متصلبة تمامًا أو تقطّر من حول محورها أو تعجز عن الإغلاق التام.\n\nأما المحابس الكروية الحديثة ربع الدورة فتحل معظم هذه المشكلات. إذ تحتوي داخلها على كرة نحاسية ملساء مثقوبة تستقر داخل حلقتين منخفضتي الاحتكاك من التفلون. تدوير الذراع الصغير ربع دورة واحدة يحاذي الفتحة لتدفق كامل (موازيًا للخط) أو يغلقها فورًا (متعامدًا معه). وتقاوم المحابس الكروية التصلب والتكلس بصورة أفضل بكثير وتُظهر حالتها بنظرة واحدة وتدوم أطول، مما يجعلها الترقية المثالية عند تبديل أي محبس قديم."
+    },
+    {
+      "type": "text",
+      "heading": "كيف يتصل محبس الزاوية بالأنبوب الخارج من الجدار",
+      "body": "قبل التخطيط لتبديل محبس، تفحص طريقة ارتباط المحبس الحالي بالأنبوب الخارج من الجدار. في شبكات أنابيب PPR والمعدن المسنن، يمتلك معظم محابس الزاوية سنًا ذكريًا مخروطيًا يدخل مباشرة في كوع نحاسي أنثوي غاطس داخل الجدار المبلّط، وتغطيه وردة كروم تزيينية رقيقة. أما تركيبات أخرى—الشائعة مع أنابيب النحاس أو PEX—فتستخدم صامولة ضغط وزيتونة نحاسية تمسك بأنبوب أملس بارز من الجدار.\n\nلا تفترض أبدًا أنه يمكنك فك محبس جداري عشوائيًا دون التأكد مما يدعم الأنبوب خلف البلاط. ففي أكواع PPR النحاسية الثابتة أو الوصلات السليمة يكون الفك الحذر بعد إغلاق المحبس الرئيسي مباشرًا، بينما في وصلات الحديد المجلفن القديمة شديدة الصدأ داخل الجدار قد يؤدي ليّ محبس عنيد إلى كسر الأنبوب المتآكل داخل الجدار—وهنا يجب التوقف والاستعانة بسباك يمتلك أدوات استخراج داخلية."
+    },
+    {
+      "type": "order",
+      "heading": "التخطيط وتنفيذ استبدال نظيف لمحبس زاوية مسنّن",
+      "items": [
+        "أغلق المحبس الرئيسي للمبنى (ومحبس مخرج الخزان إن وجد)، ثم افتح الصنبور الذي يغذيه المحبس القديم—وصنبورًا أخفض في المنزل—لتفريغ الضغط والماء المتبقي بنظافة، وضع دلوًا ومناشف أسفل مخرج الجدار.",
+        "افصل الخرطوم المرن عن المحبس القديم باستخدام مفتاح تثبيت مقابل، وأزح وردة الكروم التزيينية برفق للأمام للتأكد من نوع التوصيل (كوع جداري مسنّن أم أنبوب أملس بضغط).",
+        "أدر المحبس المسنن القديم عكس عقارب الساعة بثبات بمفتاح ذي فكوك ملساء—وتوقف فورًا إذا شعرت بمقاومة عنيفة قد تلوي أو تكسر أنبوب حديد متآكل داخل الجدار.",
+        "نظّف بقايا شريط التفلون القديم أو الكتان أو الكلس من داخل كوع الجدار الأنثوي بقماش رطب، وأدخل وردة كروم جديدة على محبس الزاوية الكروي الجديد، ثم لفّ شريط تفلون نظيفًا باتجاه عقارب الساعة على السن الذكري المخروطي المتجه للجدار (مع ترك أول سن مكشوفًا).",
+        "ابدأ ربط المحبس الجديد يدويًا لعدة دورات سلسة، ثم شدّه بالمفتاح باعتدال حتى يستقر متجهًا بنظافة نحو اتجاه الخرطوم—دون إرجاعه للخلف أبدًا بعد الشد—ثم اربط الخرطوم وأعد فتح المحبس الرئيسي ببطء وامسح وصلة الجدار بمنديل ورقي جاف."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تُرجع أبدًا محبسًا مخروطيًا ملفوفًا بالتفلون عكس عقارب الساعة بعد شدّه لمجرد تعديل اتجاه مخرجه؛ فالتراجع يكسر عزل السن ويُحدث تسربًا بطيئًا داخل الجدار. وإذا تجاوزت الاتجاه المطلوب قليلًا، ففكّه بالكامل ونظّف الشريط القديم ولف شريطًا جديدًا ثم أعد الشد."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "استبدال محابس الجلدة التالفة بمحابس كروية نحاسية ربع دورة بمقاس مسننات مطابق.",
+        "تحريك محابس العزل الحديثة السليمة برفق مرتين سنويًا (إغلاق ثم فتح) لمنع تكلسها وتصلبها.",
+        "التحقق من أن المحبس الرئيسي يوقف الماء تمامًا قبل لمس أي محبس زاوية جداري."
+      ],
+      "bad": [
+        "محاولة فك محبس زاوية جداري دون إغلاق المحبس الرئيسي وتفريغ الخط أولًا.",
+        "إجبار محبس صدئ جدًا على الخروج من كوع حديد مجلفن قديم حتى ينكسر السن داخل الجدار.",
+        "لف شريط التفلون على مخرج المحبس المتجه للخرطوم حيث تُحكم الحشية المطاطية للخرطوم."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "تركيب محبس زاوية كروي ربع دورة على كوع جداري",
+      "spec": {
+        "type": "assembly",
+        "axis": "horizontal",
+        "parts": [
+          { "id": "wall_elbow", "label": "كوع نحاسي غاطس بالجدار", "shape": "pipe", "note": "نظّف السن الأنثوي من البقايا" },
+          { "id": "rosette", "label": "وردة الكروم التزيينية", "shape": "plate", "note": "تغطي فتحة البلاط بأناقة" },
+          { "id": "inlet", "label": "سن ذكري مخروطي للجدار", "shape": "bolt", "note": "يُعزل بتفلون باتجاه عقارب الساعة" },
+          { "id": "ball", "label": "جسم المحبس الكروي", "shape": "cylinder", "note": "الذراع يوضح الفتح والإغلاق فورًا" },
+          { "id": "outlet", "label": "مخرج متوازٍ للخرطوم", "shape": "seal", "note": "بلا تفلون—حشية الخرطوم تحكمه" }
+        ],
+        "notes": {
+          "inlet": "لا تُدره للخلف أبدًا بعد الشد.",
+          "ball": "يقاوم التكلس والتصلب بكفاءة أعلى.",
+          "outlet": "ثبّت الجسم بمفتاح عند ربط الخرطوم."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "معالجة رشح محور المحبس ومعرفة حدود الاستعانة بالمختص",
+      "body": "أحيانًا يغلق محبس الجلدة القديم الماء جيدًا، لكنه يبدأ بإخراج قطرات صغيرة من حول محوره خلف المقبض البيضوي بعد تحريكه. أسفل ذلك المقبض توجد صامولة سداسية صغيرة تُسمى صامولة الحشوة تضغط حلقة مطاطية أو حشوة حول العمود. تحريك تلك الصامولة جزءًا بسيطًا باتجاه عقارب الساعة بمفتاح أملس—مع تثبيت جسم المحبس بمفتاح ثانٍ—يوقف رشح المحور فورًا غالبًا دون تبديل المحبس كاملًا.\n\nأما إذا كان المحبس ملحومًا على أنبوب نحاسي أو محصورًا في تجويف ضيق أو يسرّب خلف البلاط أو مربوطًا بأنابيب حديد مجلفن متآكلة، فلا تخاطر بتسرب مخفي داخل الجدار. التقط صورة واضحة للمخرج وتأكد من عمل المحبس الرئيسي واستعن بسباك مرخّص لتركيب محبس عزل جديد بأمان."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "المحبس الكروي ربع الدورة",
+          "original": "Quarter-turn angle valve",
+          "meaning": "محبس عزل يعتمد على كرة داخلية مثقوبة تفتح وتغلق بربع دورة واحدة مع مقاومة عالية للتكلس."
+        },
+        {
+          "term": "محبس الجلدة متعدد الدورات",
+          "original": "Compression angle stop",
+          "meaning": "محبس قديم بمقبض دائري أو بيضوي يغلق بعدة دورات عبر ضغط جلدة مطاطية على فتحة نحاسية."
+        },
+        {
+          "term": "صامولة حشوة المحور",
+          "original": "Valve stem gland nut",
+          "meaning": "صامولة سداسية صغيرة خلف مقبض المحبس متعدد الدورات تضغط حشوة العزل حول العمود لمنع الرشح."
+        },
+        {
+          "term": "وردة الجدار التزيينية",
+          "original": "Escutcheon / cover flange",
+          "meaning": "الحلقة المعدنية الرفيعة التي تخفي الفتحة حول الأنبوب أو محبس الزاوية الخارج من البلاط."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "المحابس الكروية ربع الدورة تقاوم التكلس والتصلب أفضل من محابس الجلدة وتوضح حالة الفتح والإغلاق بنظرة واحدة.",
+    "اعزل المحبس الرئيسي دائمًا وفرّغ الماء من صنبور منخفض قبل فك أي محبس زاوية جداري.",
+    "ضع شريط التفلون باتجاه عقارب الساعة على السن المخروطي الداخل في الجدار فقط ولا تُرجع المحبس للخلف بعد شدّه.",
+    "توقف واستعن بسباك إذا كان المحبس القديم متآكلًا داخل أنابيب حديد قديمة أو محصورًا خلف بلاط هش."
+  ],
+  "exercise": {
+    "title": "حصر أنواع محابس الزاوية ومساحة الوصول في منزلك",
+    "steps": [
+      "تفحص بمصباح قوي كل محبس عزل فرعي أسفل الأحواض وخلف المراحيض وبجانب الغسالات.",
+      "صنّف كل محبس كمحبس كروي حديث ربع دورة أم محبس جلدة قديم متعدد الدورات، وسجّل هل يركب في كوع جداري خلف وردة أم على أنبوب أملس بارز.",
+      "اختبر برفق محبسًا كرويًا حديثًا ونظيفًا بإغلاقه بسلاسة والتحقق من توقف الماء عند التركيبة ثم إعادة فتحه ومسح محوره بمنديل جاف.",
+      "سجّل أي محبس متصلب أو صدئ أو راشح أو مفقود في خطة سباكة منزلك لتبديله لاحقًا بمحبس كروي نحاسي ربع دورة."
+    ],
+    "doneWhen": "تكون قد وثّقت نوع كل محبس فرعي وطريقة اتصاله بالجدار وحالته وتأكدت من سلاسة عمل محبس حديث نظيف.",
+    "safety": [
+      "لا تجبر أبدًا مقبض محبس قديم متصلب أو صدئ أو مغطى بالدهان، فالقوة قد تكسر محوره وتسبب تدفقًا لا يتوقف.",
+      "تحقق من قدرتك على الوصول إلى المحبس الرئيسي وإغلاقه قبل لمس أي محبس فرعي.",
+      "احتفظ بمناشف جافة قريبة وابتعد عن أي مقابس كهربائية أسفل خزائن المطبخ."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا تُفضّل المحابس الكروية النحاسية ربع الدورة عمومًا على محابس الجلدة القديمة متعددة الدورات عند تبديل محبس أسفل الحوض؟",
+      "options": [
+        "لأن المحابس الكروية لا تحتاج إغلاق المحبس الرئيسي عند تركيبها",
+        "لأنها تقاوم التكلس والتصلب بكفاءة أعلى، وتغلق بسلاسة بربع دورة، وتُظهر حالة الفتح والإغلاق بنظرة واحدة",
+        "لأن المحابس متعددة الدورات لا تعمل على خطوط الماء البارد",
+        "لأن المحابس الكروية تنقّي مياه الشرب تلقائيًا"
+      ],
+      "answer": 1,
+      "explanation": "الكرة الملساء داخل مقاعد التفلون تتجنب مشاكل تكلس المسننات الداخلية وتلف الجلد المطاطية الشائعة في المحابس القديمة."
+    },
+    {
+      "id": "q2",
+      "question": "أثناء شد محبس زاوية جديد ملفوف بشريط التفلون داخل كوع الجدار، تجاوزت الوضع المستقيم قليلًا فأصبح المخرج مائلًا بشكل غير مناسب. ما الحل الصحيح؟",
+      "options": [
+        "إدارة المحبس للخلف عكس عقارب الساعة حتى يستقيم وتركه",
+        "ثني الأنبوب داخل الجدار قليلًا ليتوافق معه",
+        "فك المحبس بالكامل وتنظيف التفلون المستعمل ولف شريط جديد باتجاه عقارب الساعة ثم إعادة الشد حتى الاتجاه الصحيح",
+        "تركه يرشح ببطء خلف الوردة التزيينية"
+      ],
+      "answer": 2,
+      "explanation": "إرجاع السن المخروطي للخلف يفك إحكام التفلون ويسبب تسربًا مخفيًا داخل الجدار؛ يجب دائمًا إعادة اللف والشد للأمام."
+    },
+    {
+      "id": "q3",
+      "question": "قبل فك محبس زاوية جداري لاستبداله، لماذا لا يكفي إغلاق المحبس الرئيسي للمبنى وحده؟",
+      "options": [
+        "لأنه يجب أيضًا فتح صنبور التركيبة—ويُفضّل فتح صنبور أخفض—لتفريغ الضغط والماء المحبوس قبل فتح كوع الجدار",
+        "لأنه يجب إطفاء إنارة المطبخ أولًا",
+        "لأنه يجب فك سيفون الحوض أولًا",
+        "لأنه يجب لف شريط حول عداد المياه"
+      ],
+      "answer": 0,
+      "explanation": "حتى بعد إغلاق المحبس الرئيسي تبقى الأنابيب مليئة بماء مضغوط أو ماء جاذبية من الطوابق العليا إلى أن يُفرّغ عبر الصنابير."
+    },
+    {
+      "id": "q4",
+      "question": "يغلق محبس قديم متعدد الدورات أسفل المغسلة الماء جيدًا، لكنه بدأ يرشح قطرات صغيرة حول محوره خلف المقبض بعد تحريكه. ما الإجراء البسيط الذي يوقف هذا الرشح غالبًا؟",
+      "options": [
+        "طرق المقبض للداخل بمطرقة",
+        "لف شريط تفلون حول المقبض الخارجي",
+        "تبديل المغسلة بالكامل",
+        "تثبيت جسم المحبس وتدوير صامولة حشوة المحور السداسية الصغيرة خلف المقبض قليلًا باتجاه عقارب الساعة بمفتاح أملس"
+      ],
+      "answer": 3,
+      "explanation": "شد صامولة الحشوة قليلًا يضغط العازل حول العمود فيوقف رشح المحور دون الحاجة لتبديل المحبس."
+    },
+    {
+      "id": "q5",
+      "question": "في محبس زاوية مسنّن يربط بين كوع جداري أنثوي وخرطوم تغذية مرن مجدول، أي سن يُلف عليه شريط التفلون؟",
+      "options": [
+        "كل من السن الداخل في الجدار وسن مخرج الخرطوم",
+        "السن الذكري المخروطي الداخل في كوع الجدار فقط؛ أما مخرج الخرطوم فتُحكمه الحشية المطاطية المسطحة داخل صامولة الخرطوم",
+        "سن مخرج الخرطوم فقط",
+        "لا يحتاج أي من السنين إلى عزل"
+      ],
+      "answer": 1,
+      "explanation": "تُعزل المسننات الجدارية المخروطية بالتفلون، بينما تُعزل وصلة الخرطوم الدوارة المتوازية بحشيتها المطاطية."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.en.json
new file mode 100644
index 0000000..eaacc9f
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-angle-valves.en.json
@@ -0,0 +1,179 @@
+{
+  "minutes": 14,
+  "recap": "In Level 1 you located local fixture angle valves and the main building shut-off valve, and learned never to force a seized valve stem. You also learned to recognise PPR, PEX, copper, and galvanised steel supply pipes.",
+  "objectiveBlocks": [0, 2],
+  "intro": "Fixture shut-off valves—commonly called angle valves or stop valves—sit quietly behind every toilet and beneath every sink until the day a hose bursts or a mixer cartridge fails. Knowing the difference between modern quarter-turn ball valves and older multi-turn washer valves, and planning a clean replacement after isolating the main supply, saves hours of frustration during future repairs.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Quarter-turn ball valves versus multi-turn washer stop valves",
+      "body": "Two main families of shut-off valves appear on household wall outlets. Traditional multi-turn stop valves (compression stopcocks) use an oval wheel handle that turns several full revolutions to drive a small rubber seat washer down against a brass opening. Because they sit untouched for years, hard-water scale crusts onto their internal threaded brass stem and rubber washer; when you finally need to shut them off in an emergency, they either seize solid, drip around the stem packing nut, or fail to close completely.\n\nModern quarter-turn angle ball valves solve most of those headaches. Inside sits a smooth chrome-plated brass ball with a central bore seated inside low-friction PTFE rings. Rotating the compact lever or wing handle a single quarter-turn aligns the bore for full flow (parallel to the outlet) or swings the solid face across to stop flow instantly (perpendicular). Ball valves resist scale seizure far better, give instant visual open-or-closed confirmation, and last longer—making them the smart upgrade whenever an old multi-turn valve is replaced."
+    },
+    {
+      "type": "text",
+      "heading": "How angle valves connect to the wall pipe",
+      "body": "Before planning a valve swap, examine how the existing valve attaches to the pipe emerging from the wall. In PPR and threaded-metal systems, most angle valves have a tapered male thread screwed directly into a recessed female brass-insert elbow set inside the tiled wall, hidden behind a thin decorative chrome rosette (escutcheon). Other installations—common with copper or PEX stubs—use a brass compression nut and olive gripping a smooth pipe protruding from the wall, or a push-fit collar.\n\nNever assume you can unscrew a wall valve blindly without checking what supports the pipe behind the tile. On solid PPR brass-insert elbows or firm threaded fittings, careful unscrewing with the main supply off is straightforward. On old, deeply rusted galvanised steel nipples buried inside plaster, twisting a stubborn valve can snap the corroded pipe flush inside the wall—a warning sign to stop and bring in a plumber with internal extractor tools."
+    },
+    {
+      "type": "order",
+      "heading": "Planning and executing a clean threaded angle-valve replacement",
+      "items": [
+        "Shut off the main building valve (and tank outlet valve if fitted), open the fixture tap plus a lower tap to bleed pressure and drain water, and set a bucket beneath the wall stub.",
+        "Disconnect the flexible hose using a back-up spanner, slide the chrome rosette forward, and confirm whether the valve threads into a wall elbow or grips a smooth pipe.",
+        "Turn the old threaded valve anticlockwise steadily with a smooth spanner—stopping immediately if extreme stiffness threatens to snap corroded steel inside the wall.",
+        "Clean old tape and grit from the female wall elbow, slide a fresh rosette onto the new quarter-turn brass ball valve, and wrap PTFE tape clockwise onto the tapered male inlet thread (leaving the tip thread bare).",
+        "Start the new valve smoothly by hand, snug it forward to the needed angle without ever turning backwards, reconnect the hose, reopen the main valve slowly, and dry-wipe the wall joint."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never back a tapered PTFE-taped valve anticlockwise after tightening it just to make the outlet point upward—reversing direction breaks the thread seal and creates a slow leak inside the wall cavity. If you pass the ideal orientation slightly, unscrew it fully, clean off the old tape, re-wrap fresh tape, and tighten again."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Upgrade worn multi-turn washer valves to quality brass quarter-turn ball valves with matching thread sizes.",
+        "Exercise accessible modern shut-off valves gently twice a year (close and reopen once) so scale cannot lock them.",
+        "Confirm the main building valve stops water completely BEFORE touching a wall angle valve."
+      ],
+      "bad": [
+        "Trying to unscrew a wall angle valve without shutting off the main supply and draining the line first.",
+        "Forcing a heavily corroded valve out of an old galvanised wall elbow until the steel thread snaps off inside the plaster.",
+        "Wrapping PTFE tape on the hose outlet thread of the valve where a rubber washer seals the flexible connector."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "Threaded quarter-turn angle valve wall connection",
+      "spec": {
+        "type": "assembly",
+        "axis": "horizontal",
+        "parts": [
+          { "id": "wall_elbow", "label": "Recessed wall brass elbow", "shape": "pipe", "note": "Clean old tape from female thread" },
+          { "id": "rosette", "label": "Chrome wall rosette", "shape": "plate", "note": "Covers tile cutout neatly" },
+          { "id": "inlet", "label": "Tapered male inlet thread", "shape": "bolt", "note": "Seal with clockwise PTFE tape" },
+          { "id": "ball", "label": "Quarter-turn ball body", "shape": "cylinder", "note": "Lever shows open or closed clearly" },
+          { "id": "outlet", "label": "Parallel hose outlet", "shape": "seal", "note": "No tape—hose washer seals here" }
+        ],
+        "notes": {
+          "inlet": "Never turn backwards after snugging.",
+          "ball": "Resists mineral seizure far better.",
+          "outlet": "Hold body steady when fitting hose."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Checking weeping packing nuts and recognising professional limits",
+      "body": "Sometimes an older multi-turn stop valve still shuts water off fine, yet starts weeping tiny drops from around the turning shaft right behind the oval wheel handle after you operate it. Beneath that wheel sits a small hexagonal packing nut compressing a rubber ring or graphite gland around the shaft. Gently nudging that packing nut a tiny fraction of a turn clockwise with a smooth spanner often stops a shaft weep immediately without replacing the valve—just brace the valve body with a second spanner while doing so.\n\nIf a valve is fused onto copper by solder, buried in a cramped tiled recess, leaking behind the tile face, or screwed into crumbling galvanised iron pipework, do not gamble with a concealed flood inside the wall. Photograph the stub clearly, confirm your main shut-off works, and call a licensed plumber to fit a fresh isolation valve safely."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Quarter-turn ball valve",
+          "original": "Quarter-turn angle valve",
+          "meaning": "A shut-off valve using a drilled internal sphere that opens or closes cleanly in one quarter-turn with minimal scale seizure."
+        },
+        {
+          "term": "Multi-turn stop valve",
+          "original": "Compression angle stop",
+          "meaning": "An older wheel-handle shut-off valve that closes over several turns by pressing a rubber seat washer onto a brass orifice."
+        },
+        {
+          "term": "Packing nut",
+          "original": "Valve stem gland nut",
+          "meaning": "The small hex nut around the shaft of a multi-turn valve that compresses stem packing to prevent water weeping out behind the handle."
+        },
+        {
+          "term": "Wall rosette",
+          "original": "Escutcheon / cover flange",
+          "meaning": "The thin decorative chrome ring that covers the tiled gap around a pipe or angle valve emerging from the wall."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Quarter-turn ball valves resist limescale seizure better than multi-turn washer valves and show open or closed position at a glance.",
+    "Always isolate the main supply and drain a lower tap completely before replacing any wall angle valve.",
+    "Use clockwise PTFE tape on the tapered wall-side thread only—leave the parallel hose outlet bare for the hose rubber washer—and never back a tightened tapered valve backwards.",
+    "Stop and call a plumber if an old valve is corroded into ageing steel pipework or sits behind fragile concealed tiling."
+  ],
+  "exercise": {
+    "title": "Audit every fixture shut-off valve type and access space",
+    "steps": [
+      "Inspect every local shut-off valve under sinks, behind toilets, and beside laundry appliances with a bright torch.",
+      "Classify each valve as a modern quarter-turn ball valve or an older multi-turn compression valve, and note whether it attaches via a threaded wall elbow behind a rosette or a protruding smooth pipe.",
+      "Gently exercise one clean modern quarter-turn valve by closing it smoothly, confirming flow stops at the fixture, reopening it, and checking the stem with dry tissue paper.",
+      "Flag any stiff, heavily corroded, weeping, or missing fixture valves in your home plumbing plan so they can be upgraded cleanly to quarter-turn brass ball valves."
+    ],
+    "doneWhen": "You have logged the valve style, wall connection type, and condition of every fixture shut-off valve in your home and confirmed smooth operation on a clean valve.",
+    "safety": [
+      "Never force a stiff, rusted, or painted-over multi-turn valve handle—forcing can snap the stem and cause an uncontrolled leak.",
+      "Confirm you can reach and close your main building shut-off valve before touching any fixture valve.",
+      "Keep dry towels nearby and stay clear of any electrical sockets underneath kitchen cabinets."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why are quarter-turn brass ball valves generally preferred over older multi-turn washer stop valves when replacing an under-sink shut-off?",
+      "options": [
+        "Ball valves never need a main shut-off during installation",
+        "Ball valves resist limescale seizure far better, shut off crisply in one quarter-turn, and show open or closed status at a glance",
+        "Multi-turn valves cannot be used on cold water lines",
+        "Ball valves automatically filter sediment from drinking water"
+      ],
+      "answer": 1,
+      "explanation": "A smooth ball rotating inside PTFE seats avoids the scaled brass stem threads and decaying seat washers that plague old multi-turn stop valves."
+    },
+    {
+      "id": "q2",
+      "question": "While tightening a new PTFE-taped threaded angle valve into a wall elbow, you accidentally turn it slightly past upright so the outlet points awkwardly to the side. What is the right fix?",
+      "options": [
+        "Turn the valve backwards anticlockwise until it points upright and leave it",
+        "Bend the wall pipe slightly to match",
+        "Unscrew the valve fully, clean off the used tape, wrap fresh PTFE tape clockwise, and tighten smoothly up to the right orientation",
+        "Leave it leaking slowly inside the rosette"
+      ],
+      "answer": 2,
+      "explanation": "Backing off a tightened tapered thread breaks the PTFE seal and invites hidden leaks inside the wall cavity; always re-tape and retighten forward."
+    },
+    {
+      "id": "q3",
+      "question": "Before unscrewing a wall angle valve to replace it, why is closing the main building shut-off valve alone not quite enough?",
+      "options": [
+        "You must also open the fixture tap—and ideally a lower tap—to relieve trapped line pressure and drain standing water before opening the wall elbow",
+        "You must turn off the kitchen lights first",
+        "You must remove the sink P-trap first",
+        "You must wrap tape around the water meter"
+      ],
+      "answer": 0,
+      "explanation": "Even with the main valve closed, pipes remain full of pressurised water (and upstairs gravity water) until bled through open taps."
+    },
+    {
+      "id": "q4",
+      "question": "An older multi-turn wheel valve under the basin shuts water off properly, but starts weeping tiny drops from around its turning shaft behind the handle after being closed and reopened. What simple adjustment often fixes this?",
+      "options": [
+        "Hammering the handle inward",
+        "Wrapping PTFE tape around the outside of the wheel",
+        "Replacing the entire bathroom basin",
+        "Bracing the valve body and nudging the small hex packing nut behind the handle slightly clockwise with a smooth spanner"
+      ],
+      "answer": 3,
+      "explanation": "Slightly tightening the stem packing nut compresses the internal gland around the shaft and stops minor stem weeping."
+    },
+    {
+      "id": "q5",
+      "question": "On a threaded angle valve installed between a female wall elbow and a braided flexible hose, which thread receives PTFE tape?",
+      "options": [
+        "Both the wall inlet thread and the hose outlet thread",
+        "Only the tapered male inlet thread screwing into the wall elbow—the hose outlet seals via the flat rubber washer inside the hose nut",
+        "Only the hose outlet thread",
+        "Neither thread needs any seal"
+      ],
+      "answer": 1,
+      "explanation": "Tapered metal wall threads seal with PTFE tape; parallel swivel hose outlets seal with their flat rubber washer."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json
new file mode 100644
index 0000000..6d47972
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.ar.json
@@ -0,0 +1,178 @@
+{
+  "minutes": 12,
+  "recap": "في الدرس السابق تتبعت مسار وصول المياه النظيفة المضغوطة إلى التركيبات وخروج مياه الصرف بالجاذبية. وتعلمت أيضًا كيفية إيجاد محابس الإغلاق الفرعية والرئيسية وفحصها قبل بدء أي عمل.",
+  "objectiveBlocks": [0, 1],
+  "intro": "معظم الأضرار التي يقع فيها المبتدئون في السباكة لا تنتج عن قطع تالفة، بل عن استخدام مفتاح غير مناسب يخدش طلاء الكروم أو لف شريط تفلون على وصلة تعتمد أصلًا على حشية مطاطية. مجموعة صغيرة ومختارة بعناية من الأدوات اليدوية ومواد العزل تكفي لتنفيذ أغلب أعمال الصيانة المنزلية بنظافة. معرفة الأداة التي تمسك دون إتلاف وطريقة الإحكام الصحيحة لكل وصلة تحمي التركيبات والجدران معًا.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "اختيار المفاتيح والكماشات التي تحمي الوصلات",
+      "body": "الصواميل السداسية المصنوعة من النحاس أو المطلية بالكروم في الخلاطات والخراطيم ومحابس الزاوية تكون ألين من فكوك الأدوات الفولاذية. لذلك فإن المفتاح الإنجليزي القابل للضبط ذو الفكوك الملساء المتوازية أو المفتاح الثابت المناسب يوزّع القوة بالتساوي على الأسطح المستوية للصامولة دون تآكل زواياها. اضبط الفك المتحرك بإحكام على الصامولة قبل الشد حتى لا ينزلق ويشوّه أضلاعها.\n\nأما كماشة السباكة المسنّنة فصُممت للإمساك بالأنابيب الدائرية والوصلات الحديدية العالقة، لا لقطع الكروم الظاهرة. وإذا اضطررت لاستخدام كماشة على صامولة كروم مكشوفة أو طوق دش، فلفّها أولًا بقطعة قماش نظيفة أو شريط ورقي سميك، أو استخدم كماشة ذات فكوك ملساء. واحتفظ دائمًا بمفتاح ثانٍ لتثبيت جسم المحبس أو الوصلة المقابلة حتى لا يؤدي شد الصامولة إلى ليّ الأنبوب داخل الجدار."
+    },
+    {
+      "type": "text",
+      "heading": "شريط التفلون مقابل الحشيات المطاطية والحلقات",
+      "body": "يظن كثير من المبتدئين أن كل وصلة مسننة في السباكة تحتاج إلى شريط التفلون الأبيض. وفي الحقيقة، تُحكم وصلات السباكة بطريقتين مختلفتين. فالمسننات المعدنية المخروطية—مثل محبس الزاوية الذي يُركّب داخل كوع الجدار—تُحكم عبر انحشار الأسنان معًا، وهنا يملأ شريط التفلون أو الكتان مع المعجون الفراغ الدقيق بين الأسنان.\n\nفي المقابل، تستخدم الصواميل الدوارة في الخراطيم المجدولة وخراطيم الدش ومصفيات الصنابير وسيفونات الأحواض البلاستيكية مسننات متوازية وظيفتها فقط سحب سطحين مستويين ليضغطا على حشية مطاطية أو ليفية أو حلقة مطاطية. الحشية هي التي تمنع التسرب بالكامل. أما لف شريط التفلون على مسننات الوصلات ذات الحشية فيضيف سماكة قد تمنع الصامولة من الوصول التام إلى الحشية، فيستمر التنقيط بدل أن يتوقف."
+    },
+    {
+      "type": "order",
+      "heading": "لف شريط التفلون بنظافة على سن ذكري مخروطي",
+      "items": [
+        "أغلق محبس المياه وفرّغ الضغط من أقرب صنبور، ثم نظف السن الذكري والأنثوي وجففهما تمامًا بقطعة قماش.",
+        "تفحص الأسنان للتأكد من خلوها من الخدوش أو بقايا التفلون القديم أو أي شقوق في النحاس قبل لف شريط جديد.",
+        "وجّه طرف الوصلة نحوك وضع بداية الشريط متأخرًا قليلًا عن أول سن في المقدمة حتى لا تنقطع خيوط سائبة وتسد قلب الخلاط.",
+        "لفّ الشريط مشدودًا باتجاه عقارب الساعة—وهو نفس اتجاه دوران الوصلة الأنثوية أثناء التركيب—كي يزيد الشد من ثبات الشريط بدل تجمعه للخلف.",
+        "اضغط طرف الشريط بنعومة داخل الأخاديد وشد الوصلة بثبات بالمفتاح حتى تستقر، مع الرجوع لإرشادات المصنّع وتجنب الشد المفرط."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تستخدم مفاتيح المواسير الطويلة أو أذرع الإطالة على محابس الزاوية النحاسية أو صواميل السيفون البلاستيكية أو وصلات ما تحت المجلى. القوة الزائدة تشق جسم النحاس وتكسر الصواميل البلاستيكية وتحوّل تسربًا بسيطًا إلى غرق في الخزانة."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "استخدام مفتاحين معًا: أحدهما يثبّت جسم المحبس والآخر يدير صامولة الخرطوم.",
+        "فحص الحشيات المطاطية واستبدال أي حشية مسطحة أو متشققة أو متصلبة كلما فككت خرطومًا أو سيفونًا.",
+        "لف شريط التفلون باتجاه عقارب الساعة على المسننات المعدنية المخروطية النظيفة فقط مع إبقاء أول سن مكشوفًا."
+      ],
+      "bad": [
+        "الإمساك بصواميل الخلاط المطلية بالكروم بكماشة مسننة وترك خدوش عميقة عليها.",
+        "تكديس شريط التفلون على مسننات سيفون بلاستيكي أو صامولة خرطوم تعتمد على حشية مطاطية.",
+        "إعادة تركيب حشية متيبسة ومحاولة إيقاف التسرب بشد الصامولة بقوة أكبر."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "آلية إحكام وصلة دوارة بحشية مطاطية",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "valve", "label": "مخرج المحبس المسنّن", "shape": "pipe", "note": "حافته المستوية تضغط على الحشية" },
+          { "id": "washer", "label": "حشية مطاطية مسطحة", "shape": "seal", "note": "تشكّل الحاجز المانع للتسرب" },
+          { "id": "hose_lip", "label": "شفة مقعد الخرطوم", "shape": "ring", "note": "تستقر باستقامة داخل الصامولة" },
+          { "id": "swivel_nut", "label": "صامولة سداسية دوارة", "shape": "bolt", "note": "تجمع السطحين دون تفلون" }
+        ],
+        "notes": {
+          "valve": "تحقق من خلو الحافة من الخدوش قبل التركيب.",
+          "washer": "استبدلها إذا كانت مسطحة أو مشقوقة أو يابسة.",
+          "swivel_nut": "تُشد برفق بمفتاح ذي فكوك ملساء."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "تجهيز حقيبة سباكة منزلية مدمجة للمبتدئين",
+      "body": "لا تحتاج إلى صندوق أدوات ثقيل للقيام بالصيانة اليومية بأمان. ابدأ بمفتاح إنجليزي ذي فكوك ملساء، وكماشة سباكة قابلة للضبط، ومفكات عادية ومصلبة، وطقم مفاتيح سداسية صغيرة (ألين) لبراغي مقابض الخلاطات، وبكرة شريط تفلون، وتشكيلة صغيرة من الحشيات والحلقات المطاطية، ودلو نظيف ومناشف قديمة ومصباح يدوي قوي.\n\nقبل فك أي صامولة، تحسس موضعها وتأكد من المكان الذي ستضع فيه مفتاح التثبيت المقابل. وإذا احتاجت صامولة لقوة كبيرة، فتوقف وتأكد من اتجاه الدوران، لأن العمل مقلوبًا أسفل المجلى يربك اتجاه عقارب الساعة بسهولة. وعند إعادة التركيب، شد الوصلة باعتدال ثم افتح الماء تدريجيًا وجفف الوصلة تمامًا بمنديل ورقي لمراقبة أي ترشح؛ فزيادة شد خفيفة توقف الرشح دون سحق الحشية."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "شريط التفلون",
+          "original": "PTFE / Teflon tape",
+          "meaning": "شريط رقيق من البولي تترافلوروإيثيلين يُلف حول المسننات المخروطية الذكرية لإغلاق الفراغات الدقيقة."
+        },
+        {
+          "term": "الحشية المطاطية المسطحة",
+          "original": "Flat gasket / washer",
+          "meaning": "حلقة مرنة من المطاط أو الألياف تُضغط بين سطحين مستويين داخل الوصلات الدوارة لمنع التسرب."
+        },
+        {
+          "term": "مفتاح التثبيت المقابل",
+          "original": "Counter-hold spanner",
+          "meaning": "مفتاح ثانٍ يُستخدم لتثبيت جسم المحبس أو الوصلة دون حركة أثناء شد أو فك صامولة متصلة به."
+        },
+        {
+          "term": "المفتاح القابل للضبط",
+          "original": "Adjustable wrench",
+          "meaning": "مفتاح ذو فكوك ملساء يمكن توسيع فتحته لتناسب الصواميل السداسية بمختلف مقاساتها المترية أو البوصية."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "استخدم مفاتيح ذات فكوك ملساء للصواميل السداسية، واحمِ أسطح الكروم بقماش أو شريط عند الحاجة للكماشة.",
+    "ثبّت الوصلة المقابلة دائمًا بمفتاح ثانٍ حتى لا يؤدي شد الصامولة إلى تدوير الأنبوب داخل الجدار.",
+    "يُحكم شريط التفلون المسننات المعدنية المخروطية، بينما تُحكم الحشيات والحلقات المطاطية الوصلات الدوارة والسيفونات.",
+    "لا تعوّض تلف الحشية بالشد المفرط؛ بل افحص الحشية واستبدلها بقطعة مطابقة."
+  ],
+  "exercise": {
+    "title": "مراجعة أدوات السباكة المنزلية والوصلات الظاهرة",
+    "steps": [
+      "اجمع الأدوات اليدوية المتوفرة لديك (مفتاح إنجليزي، كماشة، مفكات، مفاتيح سداسية، مصباح، دلو) وتأكد أن فكوك المفتاح ملساء وتغلق بثبات.",
+      "انظر أسفل مجلى المطبخ أو المغسلة بالمصباح—دون فك أي قطعة—وحدّد صامولة سداسية دوارة على خرطوم مرن وصامولة بلاستيكية عريضة على السيفون.",
+      "دوّن أيًّا من تلك الوصلات يعتمد على حشية مطاطية داخل الصامولة وأيًّا منها يمثل وصلة محبس مسننة مخروطية داخلة في الجدار.",
+      "تدرّب على ضبط فكوك المفتاح الإنجليزي بإحكام على صامولة أو برغي مفكوك فوق طاولة لتشعر بالفرق بين الإطباق الصحيح والإطباق المرتخي الذي يفسد الزوايا."
+    ],
+    "doneWhen": "تكون قد أعددت قائمة بالأدوات المتوفرة والناقصة لديك، وميّزت بدقة وصلة واحدة على الأقل ذات حشية مطاطية وأخرى مسننة مخروطية في منزلك.",
+    "safety": [
+      "لا تفك أي وصلة مياه مضغوطة أثناء تمرين المعاينة هذا.",
+      "أبعد أصابعك عن مفصل كماشة السباكة القابلة للضبط حتى لا تنحصر أثناء تعديل الفتحة.",
+      "جفف أي ماء على الأرضية فورًا لتجنب الانزلاق."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا ينبغي تجنب لف شريط التفلون على مسننات سيفون بلاستيكي أو صامولة خرطوم تغذية مرن؟",
+      "options": [
+        "لأن شريط التفلون يذوب فورًا في الماء البارد",
+        "لأن هذه الوصلات تعتمد على حشية مطاطية للإحكام، ولف الشريط قد يمنع الصامولة من الضغط باستقامة على الحشية",
+        "لأن شريط التفلون يُستخدم لأنابيب الصرف فقط",
+        "لأن الصواميل الدوارة ذات مسننات عكسية تمزق الشريط"
+      ],
+      "answer": 1,
+      "explanation": "تعمل المسننات المتوازية في الخراطيم والسيفونات على ضغط الحشية المطاطية فقط، وإضافة الشريط قد تعيق الإطباق السليم وتسبب تسربًا."
+    },
+    {
+      "id": "q2",
+      "question": "بأي اتجاه يُلف شريط التفلون على سن ذكري مخروطي عندما تنظر مباشرة إلى طرف الوصلة؟",
+      "options": [
+        "عكس عقارب الساعة حتى ينفك أثناء الشد",
+        "بشكل متقاطع ذهابًا وإيابًا",
+        "باتجاه عقارب الساعة حتى يسحبه دوران الوصلة الأنثوية بسلاسة داخل الأسنان",
+        "الاتجاه غير مهم ما دام الشريط يغطي المقدمة"
+      ],
+      "answer": 2,
+      "explanation": "اللف باتجاه عقارب الساعة يطابق اتجاه شد الوصلة القياسية فيثبت الشريط في الأخاديد ولا يتجمع للخلف."
+    },
+    {
+      "id": "q3",
+      "question": "عند شد خرطوم تغذية مجدول على محبس زاوية جداري، لماذا نثبت جسم المحبس بمفتاح ثانٍ؟",
+      "options": [
+        "لمنع دوران المحبس وإجهاد أو فك وصلة الأنبوب المخفية داخل الجدار",
+        "لمضاعفة ضغط المياه داخل الشبكة",
+        "لتسخين الأسنان النحاسية حتى تتمدد",
+        "للاستغناء عن الحشية المطاطية داخل صامولة الخرطوم"
+      ],
+      "answer": 0,
+      "explanation": "مفتاح التثبيت المقابل يحصر قوة الدوران في الصامولة فقط فلا يدور المحبس ولا ينكسر الأنبوب داخل الجدار."
+    },
+    {
+      "id": "q4",
+      "question": "ما زالت صامولة خرطوم مرن تقطّر قليلًا بعد شدها باعتدال، واكتشفت أن الحشية المطاطية داخلها متصلبة ومشقوقة. ما الحل الأفضل؟",
+      "options": [
+        "استخدام مفتاح أطول لشد الصامولة بقوة أكبر بكثير",
+        "لف شريط لاصق حول الصامولة من الخارج",
+        "تغطية الجديلة المعدنية بالسيليكون من الخارج",
+        "إغلاق المحبس واستبدال الحشية التالفة بأخرى مطابقة ثم إعادة الشد برفق"
+      ],
+      "answer": 3,
+      "explanation": "الحشية المتصلبة أو المشقوقة لا يمكنها الإحكام مهما زدت الشد، واستبدالها بحشية جديدة يحل التسرب بأمان دون كسر النحاس."
+    },
+    {
+      "id": "q5",
+      "question": "لماذا نبدأ لف شريط التفلون متأخرين قليلًا عن أول سن في طرف الوصلة؟",
+      "options": [
+        "لتسهيل دهان الوصلة لاحقًا",
+        "حتى لا تنقطع شرائط زائدة داخل الأنبوب وتسد قلب الخلاط أو المصفاة",
+        "لأن السن الأول يكون عكسي الاتجاه",
+        "للسماح بخروج الهواء من خط المياه"
+      ],
+      "answer": 1,
+      "explanation": "الخيوط الزائدة المتدلية أمام فتحة الأنبوب قد تنفصل مع جريان الماء وتعلق داخل قلوب الخلاطات السيراميكية أو مصافي الصنابير."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json
new file mode 100644
index 0000000..011813a
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-basic-hand-tools.en.json
@@ -0,0 +1,178 @@
+{
+  "minutes": 12,
+  "recap": "In the previous lesson you traced how pressurised clean water reaches fixtures and how unpressurised drainage leaves by gravity. You also learned how to locate and test local and main shut-off valves before starting any repair.",
+  "objectiveBlocks": [0, 1],
+  "intro": "Most beginner plumbing damage happens not from faulty parts, but from using the wrong jaw on chrome plating or wrapping tape on a joint that relies on a rubber washer. A small, well-chosen kit of hand tools and seals handles almost every routine household repair cleanly. Learning which tool grips without scarring and which seal belongs on each joint protects both your fittings and your walls.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Choosing spanners and pliers that protect fittings",
+      "body": "Hexagonal brass and chrome nuts on taps, flexible hoses, and angle valves are softer than steel tool jaws. An adjustable spanner with smooth parallel jaws or a matching open-ended spanner spreads force evenly across the flat faces of the nut without chewing the corners. Always adjust the movable jaw snugly against the flats before pulling so it cannot slip and round off the hex.\n\nWater-pump pliers (often called tongue-and-groove pliers) have serrated teeth designed for gripping round pipes or stuck steel couplings—not decorative chrome. If you must use adjustable pliers on a visible chrome nut or shower collar, wrap the nut first with a clean rag or thick masking tape, or choose smooth-jaw pliers wrench tools. Keep a second spanner on hand to hold the mating valve or fitting body steady so twisting one nut never strains the pipe inside the wall."
+    },
+    {
+      "type": "text",
+      "heading": "Thread tape versus rubber washers and O-rings",
+      "body": "Beginners often assume every threaded plumbing joint needs white PTFE thread-seal tape. In reality, plumbing fittings seal in two distinct ways. Tapered metal-to-metal pipe threads (such as an angle valve screwing into a wall elbow) tighten by wedging the threads together; PTFE tape or plumbing hemp with paste fills the microscopic spiral gap between those tapered threads.\n\nBy contrast, swivel nuts on flexible braided hoses, shower hoses, tap aerators, and plastic sink traps use parallel threads solely to pull two flat faces together against a rubber washer, fibre gasket, or O-ring. The washer does all the sealing. Wrapping PTFE tape onto parallel washer-sealed threads adds bulk that can prevent the nut from seating fully against the rubber ring, causing the very drip you were trying to stop."
+    },
+    {
+      "type": "order",
+      "heading": "Applying PTFE thread tape cleanly to a tapered male thread",
+      "items": [
+        "Shut off the water supply, release pressure at the nearest tap, and wipe both male and female threads clean and completely dry with a cloth.",
+        "Check the thread faces for burrs, old dried tape, or cracked brass before wrapping anything new.",
+        "Hold the fitting facing you and lay the tape end slightly back from the very first tip thread so loose shreds cannot break off and clog a tap cartridge.",
+        "Wrap the tape tightly in the clockwise direction—the same direction the female fitting will turn onto it—so tightening pulls the tape smoother rather than bunching it up.",
+        "Press the tail smoothly into the thread grooves and tighten the fitting steadily with a spanner until snug, checking the manufacturer instructions rather than over-cranking."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never use long pipe wrenches or extension bars on household brass angle valves, plastic trap nuts, or under-sink compression joints. Excessive leverage cracks cast brass bodies and splits thin plastic collars, turning a small leak into a flooded cupboard."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Use two spanners together—one holding the valve body still while the other turns the hose nut.",
+        "Inspect and replace flattened, cracked, or hardened rubber washers whenever you open a hose or trap.",
+        "Wrap PTFE tape clockwise on clean tapered metal threads only, keeping the leading thread clear."
+      ],
+      "bad": [
+        "Biting directly into chrome tap nuts with serrated pipe pliers and leaving deep scratch marks.",
+        "Piling thick PTFE tape onto plastic P-trap threads or braided hose swivel nuts that rely on rubber washers.",
+        "Reusing a brittle, squashed washer and trying to stop the drip by cranking the nut harder."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "How a washer-sealed swivel joint works",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "valve", "label": "Threaded valve outlet", "shape": "pipe", "note": "Flat end face presses on washer" },
+          { "id": "washer", "label": "Flat rubber washer", "shape": "seal", "note": "Creates the watertight barrier" },
+          { "id": "hose_lip", "label": "Hose flange seat", "shape": "ring", "note": "Held squarely by the nut" },
+          { "id": "swivel_nut", "label": "Hex swivel nut", "shape": "bolt", "note": "Pulls faces together without tape" }
+        ],
+        "notes": {
+          "valve": "Check the rim for nicks before fitting.",
+          "washer": "Replace if flattened, split, or brittle.",
+          "swivel_nut": "Tighten gently with a smooth-jaw spanner."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Building a compact beginner plumbing kit",
+      "body": "You do not need a heavy contractor toolbox to handle everyday maintenance safely. Start with an adjustable spanner with smooth jaws, a pair of water-pump pliers, a basic screwdriver set (flat and cross-head), a small set of hex keys (Allen keys) for mixer handle grub screws, a roll of PTFE thread tape, a small assortment of flat rubber washers and O-rings, a clean bucket, old towels, and a bright torch.\n\nBefore loosening any nut, check how it feels by hand and check where the back-up spanner should sit. If a nut requires heavy force, pause and check whether you are turning it the right way—looking upside down inside a sink cabinet easily reverses clockwise and anticlockwise in your head. When in doubt about tightness, tighten gently, restore water slowly, dry the joint completely with tissue paper, and watch for weeping; a tiny extra nudge stops a weep without crushing the seal."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "PTFE thread tape",
+          "original": "PTFE / Teflon tape",
+          "meaning": "Thin polytetrafluoroethylene ribbon wrapped around tapered male pipe threads to seal microscopic gaps."
+        },
+        {
+          "term": "Flat rubber washer",
+          "original": "Flat gasket / washer",
+          "meaning": "A soft rubber or fibre ring compressed between two flat surfaces inside a swivel or union joint to prevent leaks."
+        },
+        {
+          "term": "Back-up spanner",
+          "original": "Counter-hold spanner",
+          "meaning": "A second spanner used to hold a valve or pipe fitting motionless while tightening or loosening a connected nut."
+        },
+        {
+          "term": "Adjustable spanner",
+          "original": "Adjustable wrench",
+          "meaning": "A smooth-jaw spanner whose opening slides to match hexagonal nuts of various metric or imperial sizes."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Match smooth-jaw spanners to hex nuts and protect chrome surfaces with cloth or tape when pliers are needed.",
+    "Always hold the stationary fitting with a second spanner so turning a nut never twists the supply pipe.",
+    "PTFE tape seals tapered metal threads; rubber washers and O-rings seal parallel swivel and trap joints.",
+    "Never overtighten to compensate for a worn washer—inspect and replace the seal instead."
+  ],
+  "exercise": {
+    "title": "Audit your household plumbing tools and visible seals",
+    "steps": [
+      "Gather the basic hand tools you already own (adjustable spanner, pliers, screwdrivers, hex keys, torch, bucket) and check whether your spanner jaws are smooth and snug.",
+      "Look underneath a kitchen or bathroom basin with a torch—without loosening anything—and identify one hexagonal swivel nut on a flexible hose and one large ribbed plastic nut on the P-trap.",
+      "Note down which of those visible joints relies on a rubber washer inside the nut versus any tapered threaded wall valve entering the wall.",
+      "Practice adjusting your spanner jaws snugly onto an unconnected nut or bolt on a table so you feel the difference between a tight fit and a sloppy fit that rounds corners."
+    ],
+    "doneWhen": "You have listed which essential tools you already have, which ones are missing, and correctly identified at least one washer-sealed joint and one tapered wall connection in your home.",
+    "safety": [
+      "Do not loosen any pressurised water joint during this observation exercise.",
+      "Keep fingers clear of the pivot pinch point when adjusting tongue-and-groove pliers.",
+      "Wipe any damp floor area dry immediately to prevent slipping."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why should you avoid wrapping PTFE thread tape onto the threads of a plastic under-sink P-trap or a braided hose swivel nut?",
+      "options": [
+        "PTFE tape dissolves instantly in cold tap water",
+        "Those joints rely on a rubber washer to seal, and tape on the threads can keep the nut from tightening squarely onto the washer",
+        "PTFE tape can only be used on drainage pipes",
+        "Swivel nuts have reverse threads that shred tape"
+      ],
+      "answer": 1,
+      "explanation": "Parallel swivel and slip-joint threads exist only to compress a rubber seal; extra tape adds drag and can prevent proper compression."
+    },
+    {
+      "id": "q2",
+      "question": "Which direction should PTFE thread tape be wrapped onto a tapered male pipe thread when looking straight at the end of the fitting?",
+      "options": [
+        "Anticlockwise so it unwinds as you tighten",
+        "Back and forth in criss-cross layers",
+        "Clockwise so screwing the mating fitting on smooths the tape tightly into the threads",
+        "Direction does not matter as long as the tape covers the tip"
+      ],
+      "answer": 2,
+      "explanation": "Wrapping clockwise matches the tightening rotation of a standard right-hand female fitting, preventing the tape from peeling back or bunching."
+    },
+    {
+      "id": "q3",
+      "question": "When tightening a braided supply hose onto a wall angle valve, why should you hold the valve body with a second spanner?",
+      "options": [
+        "To prevent twisting the valve and straining or loosening the pipe connection inside the wall",
+        "To double the pressure inside the water supply line",
+        "To heat the brass threads so they expand",
+        "To avoid needing a rubber washer inside the hose nut"
+      ],
+      "answer": 0,
+      "explanation": "A counter-hold spanner isolates the turning force to the nut alone so the wall valve and hidden pipework do not rotate or break."
+    },
+    {
+      "id": "q4",
+      "question": "A flexible hose nut still drips slightly after being tightened snugly, and you discover the rubber washer inside is hard and cracked. What is the best fix?",
+      "options": [
+        "Use a longer wrench to force the nut much tighter",
+        "Wrap adhesive tape around the outside of the nut",
+        "Coat the outside of the hose braid in sealant",
+        "Shut off the valve, replace the worn rubber washer with a matching new one, and retighten gently"
+      ],
+      "answer": 3,
+      "explanation": "A hardened or split washer cannot seal reliably; replacing the inexpensive seal fixes the leak without risking cracked brass."
+    },
+    {
+      "id": "q5",
+      "question": "Why should PTFE tape start slightly back from the very first tip thread of a male fitting?",
+      "options": [
+        "To make the fitting easier to paint later",
+        "So overhanging strips of tape cannot tear off inside the pipe and jam tap cartridges or aerators",
+        "Because the tip thread is left-handed",
+        "To let air escape from the water line"
+      ],
+      "answer": 1,
+      "explanation": "Loose shreds of tape overhanging the pipe opening can break away under water flow and lodge inside fine mixer screens or ceramic cartridges."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.ar.json
new file mode 100644
index 0000000..a4f35f5
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.ar.json
@@ -0,0 +1,179 @@
+{
+  "minutes": 14,
+  "recap": "في المستوى الأول تعلّمت كيف تحافظ سيفونات الأحواض على حاجز مائي يمنع غازات الصرف وتدرّبت على تسليك المصارف بنظافة بالشفاطة والمصافي. وعرفت أيضًا لماذا تتلف المواد الكيميائية الكاوية الحشيات والسيفونات البلاستيكية.",
+  "objectiveBlocks": [0, 2, 6],
+  "intro": "بخلاف مجلى المطبخ الذي تحته خزانة واسعة، تخفي أحواض الاستحمام وقواعد الدش والمصارف الأرضية سيفواناتها أسفل بلاط الأرضية. ومع ذلك فإن معظم حالات بطء الدش أو روائح الحمام المفاجئة تأتي من مصافي الشعر القابلة للرفع من الأعلى أو حواجز السيفون غير المستقرة أو المصارف الأرضية الجافة التي يمكنك فحصها وإصلاحها بنظافة من الأعلى.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "مصارف الدش القابلة للفك من الأعلى ومصارف الأرضيات وحوض الاستحمام",
+      "body": "صُممت قواعد الدش الحديثة والمصارف الخطية المبلّطة خصيصًا لكي ينظفها صاحب المنزل من الأعلى دون تكسير البلاط. فعند رفع الغطاء الكرومي أو الشبكة المثقبة يظهر كوب داخلي قابل للرفع أو حاجز أسطواني غاطس يجلس داخل حوض السيفون. هذا الكوب ليس مجرد سلة لالتقاط الشعر، بل يشكّل الجدار الغاطس الذي ينغمس في الماء الراكد ليصنع الحاجز المائي المانع للروائح.\n\nوتعمل المصارف الأرضية في الحمامات بالمبدأ نفسه، وغالبًا ما تستقبل أيضًا صرف المغسلة المجاورة أو مياه شطف الأرضية. وتحت الشبكة الفولاذية المثقبة يوجد إما كوب قابل للرفع أو جرس سيفون منحنٍ أو بوابة إغلاق جافة تفتح عند جريان الماء وتغلق تلقائيًا لمنع الروائح. أما أحواض الاستحمام فتخفي سيفونها أسفل الحوض ويُصل إليه عبر لوحة خدمة جانبية قابلة للفك أو عبر تنظيف سدادة المصرف العلوية."
+    },
+    {
+      "type": "text",
+      "heading": "لماذا يسبب غياب الحاجز أو جفاف المصرف الأرضي روائح كريهة",
+      "body": "هناك خطآن شائعان جدًا يملآن حمامًا نظيفًا برائحة الصرف بين ليلة وضحاها. الأول أنه بعد رفع كوب الدش الداخلي الممتلئ بالشعر لتنظيفه، ينسى الشخص إعادته أو يضعه مائلًا فلا تطبق حلقته المطاطية بإحكام. ودون ذلك الحاجز الغاطس الذي يفصل هواء الغرفة عن أنبوب الصرف، تتصاعد غازات الصرف مباشرة إلى الحمام.\n\nأما السبب الثاني فيحدث في حمامات الضيوف والمصارف الأرضية قليلة الاستخدام؛ إذ يتبخر مع مرور الأسابيع—خصوصًا في الأجواء الحارة والجافة أو الغرف ذات التدفئة الأرضية—القليل من الماء الراكد داخل السيفون الأرضي. وبمجرد انخفاض الماء أسفل حافة الحاجز الغاطس، تنتشر الرائحة بحرية في الممر. سكب إبريقين من الماء النظيف ببطء في المصارف غير المستخدمة كل عدة أسابيع يعيد الحاجز المائي فورًا."
+    },
+    {
+      "type": "order",
+      "heading": "تنظيف مصرف دش علوي أو مصرف أرضي بنظافة",
+      "items": [
+        "ارتدِ قفازات مطاطية منزلية وارفع الشبكة العلوية أو الغطاء الكرومي مستقيمًا—باستخدام أداة بلاستيكية أو خطاف مخصص برفق عند اللزوم دون الضغط بعنف على البلاط.",
+        "تأمل بدقة كيفية جلوس الكوب الغاطس أو سلة الشعر أو جرس السيفون قبل رفعه، والتقط صورة سريعة بهاتفك لتعيده بالاتجاه نفسه تمامًا.",
+        "اسحب القطعة القابلة للرفع مستقيمة للأعلى، وألقِ كتل الشعر ورواسب الصابون مباشرة في سلة المهملات (ولا تشطف الشعر داخل المصرف المفتوح!)، ثم اغسل الكوب وحلقته المطاطية بماء دافئ وصابون وفرشاة قديمة.",
+        "تفقد حوض السيفون المفتوح بالمصباح بحثًا عن خصلات شعر سائبة أو أغطية بلاستيكية صغيرة قرب المخرج، وأخرج ما يمكن الوصول إليه بحذر بأصابعك المحمية بالقفاز أو بشريط بلاستيكي مسنن لالتقاط الشعر.",
+        "أجلس الكوب الغاطس النظيف باستقامة في مجراه حتى تطبق حلقته المطاطية تمامًا، ثم اسكب ماءً نظيفًا بهدوء لإعادة ملء الحاجز المائي، وأعد الشبكة مستوية واختبر تدفق الدش الكامل."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تُدخل مفكًا أو خطافًا معدنيًا بعنف داخل سيفون دش مخفي أسفل البلاط، ولا تفك أبدًا براغي حلقة المصرف الكرومية المثبتة في قاعدة الدش من الأعلى ما لم تستطع الوصول أسفل القاعدة. ففك تلك الحلقة دون سند من الأسفل يُسقط السيفون المخفي بعيدًا عن القاعدة ويسبب تسربًا خطيرًا نحو السقف السفلي."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "إعادة الكوب الغاطس القابل للرفع باستقامة ومع حلقته المطاطية سليمة بعد كل تنظيف.",
+        "سكب ماء نظيف دوريًا في مصارف حمامات الضيوف والمصارف الأرضية قليلة الاستخدام لحفظ الحاجز المائي.",
+        "استخدام أشرطة بلاستيكية مرنة مسننة لسحب الشعر العالق برفق من مصارف أحواض الاستحمام."
+      ],
+      "bad": [
+        "رمي الكوب البلاستيكي الداخلي لمصرف الدش أو تركه خارجًا بدعوى تسريع التصريف، مما يدخل غازات الصرف.",
+        "فك حلقة المصرف المثبتة بالبراغي في قاعدة دش مبلّطة من الأعلى دون إمكانية الوصول للأسفل.",
+        "سكب حبيبات تسليك كيميائية كاوية في قاعدة دش بطيئة مما قد يذيب الوصلات البلاستيكية المخفية."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "آلية حجب الروائح في مصرف دش علوي ذي كوب غاطس",
+      "spec": {
+        "type": "section",
+        "direction": "top_to_bottom",
+        "layers": [
+          { "id": "grate", "label": "الغطاء أو الشبكة العلوية", "thickness": "thin" },
+          { "id": "basket", "label": "سلة الشعر والحلقة المطاطية", "thickness": "medium" },
+          { "id": "dip", "label": "جدار الحاجز الغاطس في الماء", "thickness": "medium" },
+          { "id": "seal_water", "label": "الماء الراكد المانع للروائح", "thickness": "thick" },
+          { "id": "outlet", "label": "أنبوب الصرف أسفل البلاط", "thickness": "thin" }
+        ],
+        "notes": {
+          "basket": "تُرفع مستقيمة للأعلى لتنظيف الشعر بانتظام.",
+          "dip": "يجب أن يبقى مستقرًا ليفصل الغرفة عن الصرف.",
+          "seal_water": "أعد ملأه بماء نظيف إذا جف المصرف."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "تمييز تسربات ما تحت البلاط التي تستدعي سباكًا مختصًا",
+      "body": "يحل التنظيف العلوي وإزالة الشعر بالأشرطة المرنة الغالبية العظمى من بطء الدش وحوض الاستحمام والمصارف الأرضية. كما تتيح أحواض الاستحمام المزودة بلوحة خدمة جانبية إجراء فحص بصري هادئ بالمصباح أسفل الحوض للتأكد من جفاف الأرضية وخلو السيفون ووصلة الفائض من التقطير دون فك أي قطعة بلا داعٍ.\n\nتوقف واستدعِ سباكًا مرخّصًا فورًا إذا لاحظت بقع رطوبة صفراء أو تقشر دهان في السقف الواقع مباشرة أسفل الدش أو حوض الاستحمام، أو بلاطات أرضية تخلخلت وترشح ماءً حول حافة المصرف الأرضي، أو رائحة صرف مستمرة رغم امتلاء السيفون وسلامة الكوب، أو ارتداد ماء من المصرف الأرضي عند استخدام حوض أو مرحاض مجاور. فتشققات السيفونات والأنابيب المخفية أسفل البلاط تحتاج فتحًا مختصًا وإعادة عزل مائي سليمة."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "الكوب الغاطس المانع للروائح",
+          "original": "Top-access trap dip cup",
+          "meaning": "الكوب الداخلي القابل للرفع داخل مصرف الدش أو الأرضية الذي يغطس جداره في الماء ليشكّل الحاجز المائي."
+        },
+        {
+          "term": "المصرف الأرضي",
+          "original": "Bathroom floor drain",
+          "meaning": "فتحة تصريف في أرضية الحمام المبلّطة مزودة بشبكة وحاجز مائي أو بوابة لمنع الروائح."
+        },
+        {
+          "term": "بوابة الإغلاق الجافة",
+          "original": "Anti-odour floor drain flap",
+          "meaning": "صمام أحادي الاتجاه بمفصلة أو سيليكون داخل المصرف الأرضي يغلق تلقائيًا إذا تبخر الماء."
+        },
+        {
+          "term": "شريط التقاط الشعر البلاستيكي",
+          "original": "Plastic barbed drain strip",
+          "meaning": "شريط بلاستيكي مرن ذو نتوءات صغيرة يسحب خصلات الشعر العالقة في مصارف الدش والبانيو دون خدش الأنابيب."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "تُنظف معظم مصارف الدش والأرضيات الحديثة من الأعلى مباشرة عبر رفع سلة الشعر والكوب الغاطس.",
+    "لا تتخلص من الكوب الداخلي ولا تتركه مائلًا، لأن جداره الغاطس وحلقته المطاطية هما الحاجز المانع لغازات الصرف.",
+    "اسكب ماءً نظيفًا دوريًا في مصارف حمامات الضيوف والمصارف غير المستخدمة حتى لا يكسر التبخر الحاجز المائي.",
+    "لا تفك حلقة مصرف قاعدة الدش المثبتة بالبراغي من الأعلى دون وصول سفلي، واستعن بسباك عند ظهور بقع في السقف السفلي."
+  ],
+  "exercise": {
+    "title": "فحص وتنظيف مصرف دش علوي أو مصرف أرضي في الحمام",
+    "steps": [
+      "ارتدِ قفازات مطاطية منزلية وارفع الشبكة التزيينية أو غطاء أحد مصارف الدش أو المصارف الأرضية برفق دون فك براغي الحلقة الخارجية الثابتة.",
+      "صوّر الترتيب الداخلي أولًا، ثم ارفع سلة الشعر أو الكوب الغاطس ولاحظ كيف تجلس حلقته المطاطية وحاجزه داخل الحوض.",
+      "أفرغ الشعر ورواسب الصابون في سلة المهملات واغسل القطعة القابلة للرفع بماء دافئ وصابون، وتفقد حوض المصرف بالمصباح.",
+      "أعد إجلاس الكوب الغاطس باستقامة في مجراه، واملأ السيفون بهدوء بماء نظيف، وأعد الشبكة مستوية وتأكد من تصريف سريع بلا رائحة."
+    ],
+    "doneWhen": "تكون قد نظّفت قلب مصرف دش أو مصرف أرضي بنظافة، وثبّت حاجز الروائح باستقامة، وملأت الحاجز المائي، وتأكدت من انسياب التصريف.",
+    "safety": [
+      "ارتدِ قفازات مطاطية واغسل يديك وأدواتك جيدًا بعد التعامل مع مصارف الحمام.",
+      "لا تفك براغي حلقة المصرف الخارجية المثبتة في قاعدة الدش ما لم يكن لديك وصول واضح أسفل القاعدة.",
+      "لا تمد يدًا عارية داخل تجويف مصرف غير مرئي لاحتمال وجود شفرات أو زجاج مكسور؛ أضئ بالمصباح أولًا."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "نظّف صاحب منزل الشعر من مصرف دش حديث وترك الكوب البلاستيكي الداخلي على الرف لأن الماء يتصرف أسرع بدونه. وفي الصباح التالي امتلأ الحمام برائحة صرف قوية. لماذا؟",
+      "options": [
+        "لأن قلب خلاط الدش تعطل خلال الليل",
+        "لأن ذلك الكوب البلاستيكي الغاطس هو الحاجز الذي يصنع العزل المائي المانع لتصاعد غازات الصرف",
+        "لأن سخان الماء الساخن مطفأ",
+        "لأن مروحة شفط الحمام تدور بالعكس"
+      ],
+      "answer": 1,
+      "explanation": "نزع الكوب الغاطس في مصرف الدش العلوي يلغي الحاجز المائي تمامًا فيفتح مسارًا مباشرًا لروائح الصرف."
+    },
+    {
+      "id": "q2",
+      "question": "بدأ حمام ضيوف لم يُستخدم منذ ستة أسابيع يُصدر رائحة صرف قوية رغم عدم وجود أي تسرب وسلامة قطع المصرف الأرضي. ما أول خطوة بسيطة تجربها؟",
+      "options": [
+        "تكسير البلاط حول المصرف الأرضي",
+        "سكب مادة تسليك كيميائية كاوية في المصرف",
+        "سكب ماء نظيف ببطء في المصرف الأرضي والدش والمغسلة لتعويض الحواجز المائية التي تبخرت",
+        "إغلاق المحبس الرئيسي للمبنى"
+      ],
+      "answer": 2,
+      "explanation": "يتبخر الماء الراكد داخل السيفونات في الغرف غير المستخدمة، وسكب ماء نظيف يعيد الحاجز المانع للروائح فورًا."
+    },
+    {
+      "id": "q3",
+      "question": "لماذا يُمنع فك براغي حلقة المصرف الكرومية الثابتة في قاعدة دش مبنية من الأعلى عندما لا يمكنك الوصول أسفل القاعدة؟",
+      "options": [
+        "لأن جسم السيفون البلاستيكي المخفي أسفل القاعدة قد يسقط بعيدًا عن متناول اليد فينكسر عزله ويحدث تسربًا خفيًا نحو السقف السفلي",
+        "لأن براغي الكروم تحمل تيارًا كهربائيًا",
+        "لأن فك الحلقة يغلق خط الماء البارد",
+        "لأنه يجعل ماء الدش باردًا"
+      ],
+      "answer": 0,
+      "explanation": "تثبّت تلك البراغي جسم السيفون المخفي ضد الحشية المطاطية من الأسفل، وفكها دون إسناد سفلي يُسقط السيفون داخل الأرضية."
+    },
+    {
+      "id": "q4",
+      "question": "لاحظت بقعة رطوبة بنية تتوسع على سقف الطابق الأرضي مباشرة أسفل قاعدة دش الطابق العلوي رغم جفاف أرضية الحمام في الأعلى تمامًا. ما التصرف السليم؟",
+      "options": [
+        "دهان بقعة السقف بدهان مقاوم للماء",
+        "تشغيل الماء الساخن في الدش لفترة أطول لتجفيف الأنبوب",
+        "سكب ماء مغلي في مصرف الدش",
+        "إيقاف استخدام ذلك الدش واستدعاء سباك لفحص السيفون المخفي ووصلة الصرف وعزل القاعدة أسفل البلاط"
+      ],
+      "answer": 3,
+      "explanation": "بقعة السقف أسفل حمام جاف تشير إلى تسرب مخفي في السيفون أو أنبوب الصرف أو عزل القاعدة ويحتاج معالجة مختصة."
+    },
+    {
+      "id": "q5",
+      "question": "عند إزالة الشعر ورواسب الصابون من سلة مصرف الدش، ماذا تفعل بتلك المخلفات؟",
+      "options": [
+        "دفعها مباشرة داخل فتحة أنبوب الصرف المفتوح بالأسفل",
+        "إلقاؤها مباشرة في سلة المهملات وشطف السلة النظيفة في دلو أو حوض غسيل",
+        "رميها في المرحاض مع قرص مبيض",
+        "تركها داخل تجويف المصرف الأرضي"
+      ],
+      "answer": 1,
+      "explanation": "دفع الشعر نحو الفتحة المفتوحة ينقل الانسداد أعمق داخل الأنابيب المخفية الصعبة الوصول."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json
new file mode 100644
index 0000000..973c09b
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-bathtub-floor-traps.en.json
@@ -0,0 +1,179 @@
+{
+  "minutes": 14,
+  "recap": "In Level 1 you learned how sink P-traps maintain a standing water seal to block sewer gas and practised clearing drains cleanly with plungers and strainers. You also learned why harsh caustic drain chemicals damage seals and plastic traps.",
+  "objectiveBlocks": [0, 2, 6],
+  "intro": "Unlike kitchen sinks with wide cupboards underneath, shower trays, built-in bathtubs, and tiled bathroom floor drains hide their traps underneath the floor slab. Yet most slow showers and sudden bathroom drain smells come from accessible top-entry hair baskets, removable trap baffles, or dried-out floor gullies that you can inspect and restore cleanly from above.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Top-access shower traps, tub outlets, and bathroom floor gullies",
+      "body": "Modern low-profile shower trays and linear tiled floor channels are deliberately engineered so homeowners can clean them from above without breaking tiles. Lifting the chrome dome cap or perforated grate reveals a removable inner cup or cylindrical dip-tube baffle sitting inside a compact trap well. That removable cup is not just a hair basket—it forms the downward dip wall that dips into standing water to create the odour-blocking water seal.\n\nBathroom floor drains (floor gullies) work on a similar principle, often receiving waste water from a nearby basin or washing machine as well as floor mopping. Under the slotted stainless grille sits either a removable cup insert, a curved bell trap, or a spring-loaded dry-seal flap designed to open when water flows and snap shut to block smells. Bathtubs usually hide their P-trap beneath the tub floor, accessible only through a removable side bath panel or via a lift-out hair stopper at the waste flange."
+    },
+    {
+      "type": "text",
+      "heading": "Why missing baffles and dried-out floor traps cause foul odours",
+      "body": "Two very common mistakes turn a clean bathroom smelly overnight. First, after lifting out a hair-clogged shower dip cup to rinse it, someone forgets to put the cup back—or pushes it back crooked so its thin rubber rim O-ring does not seat squarely. Without that submerged baffle dividing the inlet side from the outlet pipe, sewer air flows straight out of the shower drain into the room.\n\nSecond, spare bathroom floor drains and guest showers rarely receive water. Over weeks—especially in warm, dry climates or rooms with underfloor heating—the small pocket of standing water inside the floor trap slowly evaporates. Once the water level drops below the bottom of the dip wall, sewer odour drifts freely into the hallway. Pouring a couple of jugs of clean water slowly down unused floor drains every few weeks restores the water seal immediately."
+    },
+    {
+      "type": "order",
+      "heading": "Cleaning a top-access shower trap or bathroom floor gully cleanly",
+      "items": [
+        "Put on household rubber gloves and lift the top grate or chrome mushroom cover straight off—prying gently with a plastic tool or hooked key if seated snugly, never forcing brittle chrome against tiles.",
+        "Look closely at how the inner dip cup, hair basket, or bell baffle sits before lifting it out, and take a quick phone photo so you can refit it in the exact same orientation.",
+        "Pull the removable insert straight upward, discard matted hair and soap scum directly into a lined bin (never rinse hair back into the open drain!), and scrub the cup and its rubber rim seal in warm soapy water with an old brush.",
+        "Check the open trap well beneath with a torch for loose hair strands or stray plastic caps resting near the outlet port, removing reachable debris carefully with gloved fingers or a small plastic hair-grabber strip.",
+        "Seat the cleaned dip baffle squarely back into its groove until its rubber O-ring sits flush, pour clean water gently to refill the trap seal, replace the grate evenly, and test full shower flow."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never force a screwdriver or metal hook into a concealed sub-floor shower trap or unscrew the chrome waste flange ring of a shower tray from above unless you can reach underneath the tray. Loosening a top waste flange when the trap body below is unsupported drops the concealed trap off the underside of the tray, causing hidden flooding into the ceiling below."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Keep the removable dip-tube cup seated squarely with its rubber seal intact every time you finish cleaning.",
+        "Pour clean water into guest-bathroom and utility floor drains periodically to keep their odour seal full.",
+        "Use simple flexible barbed plastic hair strips to lift hair clogs gently from bathtub pop-up stoppers."
+      ],
+      "bad": [
+        "Throwing away or leaving out the inner plastic cup of a shower trap to make the drain run faster—letting sewer gas pour in.",
+        "Unscrewing the bolted chrome waste ring of a tiled shower tray from above without bottom access to hold the trap body.",
+        "Pouring harsh caustic drain granules into a slow shower tray, which can melt thin concealed plastic fittings."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "How a top-access shower dip-cup trap blocks odours",
+      "spec": {
+        "type": "section",
+        "direction": "top_to_bottom",
+        "layers": [
+          { "id": "grate", "label": "Removable chrome cover grate", "thickness": "thin" },
+          { "id": "basket", "label": "Hair basket and rim O-ring", "thickness": "medium" },
+          { "id": "dip", "label": "Submerged baffle dip wall", "thickness": "medium" },
+          { "id": "seal_water", "label": "Standing odour-seal water", "thickness": "thick" },
+          { "id": "outlet", "label": "Sub-floor drain pipe", "thickness": "thin" }
+        ],
+        "notes": {
+          "basket": "Lift straight up to clean hair regularly.",
+          "dip": "Must stay seated to divide room air from sewer.",
+          "seal_water": "Refill with clean water if drain dries out."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Recognising concealed sub-floor trap leaks that need a plumber",
+      "body": "Top-access cleaning and gentle hair-strip clearing solve the vast majority of slow showers, tubs, and floor gullies. Bathtubs with a removable front access panel also allow a calm visual torch inspection underneath for dry dust versus active drips at the hidden P-trap or overflow joint—without unbolting anything unnecessarily.\n\nStop and call a licensed plumber promptly if you spot yellow water stains or bubbling paint on the ceiling directly underneath a shower or bathtub, loose hollow-sounding floor tiles weeping water around a gully edge, a foul smell that persists even with a freshly filled intact water seal, or water backing up out of a floor drain whenever a nearby sink or toilet empties. Concealed sub-floor trap splits and cracked floor-slab drain pipes require specialist access and proper waterproofing restoration."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Dip-tube baffle",
+          "original": "Top-access trap dip cup",
+          "meaning": "The removable inner cup inside a shower or floor trap that extends below the water surface to form an odour seal."
+        },
+        {
+          "term": "Floor gully",
+          "original": "Bathroom floor drain",
+          "meaning": "A tiled-floor drainage outlet fitted with a grating and shallow water trap or flap seal for wet-room drainage."
+        },
+        {
+          "term": "Dry-seal flap",
+          "original": "Anti-odour floor drain flap",
+          "meaning": "A counterweighted or silicone one-way valve insert inside a floor drain that closes automatically if water evaporates."
+        },
+        {
+          "term": "Hair-grabber strip",
+          "original": "Plastic barbed drain strip",
+          "meaning": "A soft, flexible notched plastic wand designed to pull trapped hair out of tub and shower stoppers safely without scratching pipes."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Most modern showers and floor drains clean directly from above via a lift-out hair basket and dip-cup baffle.",
+    "Never discard or misseat the inner dip cup—its submerged wall and O-ring form the barrier against sewer gas.",
+    "Refill rarely used guest-bathroom and utility floor drains periodically with clean water so evaporation does not break the seal.",
+    "Never unscrew a shower waste flange from above without bottom access, and call a plumber for ceiling stains or sub-floor leaks."
+  ],
+  "exercise": {
+    "title": "Inspect and clean a top-access shower or bathroom floor drain",
+    "steps": [
+      "Put on household rubber gloves and lift the decorative grate or cover off one shower drain or bathroom floor gully gently without unscrewing the fixed outer waste flange.",
+      "Photograph the internal layout first, then lift out the removable hair basket or dip cup and note how its rubber rim seal or baffle sits inside the well.",
+      "Empty hair and soap buildup into a rubbish bin, wash the removable insert in warm soapy water, and check the trap well visually with a torch.",
+      "Re-seat the dip cup squarely into its groove, refill the trap gently with clean water, refit the grate flush, and verify brisk, odour-free drainage."
+    ],
+    "doneWhen": "You have cleaned a top-access shower or floor drain insert cleanly, seated the odour-seal baffle squarely, refilled the water seal, and confirmed smooth drainage.",
+    "safety": [
+      "Wear rubber gloves and wash hands and tools thoroughly after handling bathroom drain traps.",
+      "Do not unscrew the bolted outer waste ring mounted through a shower tray unless you have clear access beneath the tray.",
+      "Never reach bare-handed into an unseen drain well where sharp razor debris or broken glass could sit; shine a torch first."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "A homeowner cleans hair out of their modern shower drain and leaves the inner plastic cup out on the shelf because the water drains slightly faster without it. The next morning the bathroom smells strongly of sewer gas. Why?",
+      "options": [
+        "The shower mixer cartridge failed overnight",
+        "That inner plastic dip cup forms the submerged baffle wall that creates the water seal blocking sewer gases",
+        "The hot water heater is turned off",
+        "The bathroom fan is running backwards"
+      ],
+      "answer": 1,
+      "explanation": "In a top-access shower trap, removing the dip-tube cup removes the water-seal barrier completely, opening a direct path to the drain pipe."
+    },
+    {
+      "id": "q2",
+      "question": "A guest bathroom that nobody has used for six weeks begins smelling strongly of drains even though no pipes are leaking and the floor drain insert is intact. What simple step should you try first?",
+      "options": [
+        "Smash the tiles around the floor drain",
+        "Pour caustic chemical drain opener down the gully",
+        "Pour clean water slowly into the floor drain, shower, and basin to replenish water seals that have evaporated",
+        "Shut off the main building water supply"
+      ],
+      "answer": 2,
+      "explanation": "Standing trap water evaporates slowly in unused rooms; topping up every trap restores the odour barrier immediately."
+    },
+    {
+      "id": "q3",
+      "question": "Why should you NEVER unscrew the fixed chrome waste flange screws of a built-in shower tray from above when you cannot reach underneath the tray?",
+      "options": [
+        "The concealed plastic trap body sitting beneath the tray can drop loose out of reach, breaking its seal and causing hidden flooding into the floor below",
+        "The chrome screws carry mains electricity",
+        "Unscrewing the flange shuts off the cold water supply",
+        "It makes the shower water run cold"
+      ],
+      "answer": 0,
+      "explanation": "Those flange screws clamp the hidden under-tray trap tight against the rubber gasket; loosening them without bottom access lets the trap fall away."
+    },
+    {
+      "id": "q4",
+      "question": "You spot a growing brownish damp ring on the ceiling of the downstairs hallway directly beneath the upstairs shower tray, even though the bathroom floor above looks completely dry. What is the right action?",
+      "options": [
+        "Paint over the ceiling stain with waterproof paint",
+        "Run hot water in the shower longer to dry the pipe out",
+        "Pour boiling water down the shower drain",
+        "Stop using that shower and call a plumber to inspect the concealed sub-floor trap, waste joint, and tray seal"
+      ],
+      "answer": 3,
+      "explanation": "A downstairs ceiling stain below a dry bathroom floor points to a concealed sub-floor trap, drain pipe, or grout/silicone leak needing proper access and repair."
+    },
+    {
+      "id": "q5",
+      "question": "When removing hair and soap sludge from a shower trap basket, what should you do with the collected debris?",
+      "options": [
+        "Push it straight down into the open drain pipe below",
+        "Discard it directly into a lined rubbish bin and rinse the cleaned insert in a bucket or utility sink",
+        "Flush it down the toilet with a bleach tablet",
+        "Leave it sitting inside the floor gully"
+      ],
+      "answer": 1,
+      "explanation": "Dropping removed hair back into the open drain well simply pushes the blockage deeper into the inaccessible sub-floor pipe."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.ar.json
new file mode 100644
index 0000000..260e4ca
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.ar.json
@@ -0,0 +1,185 @@
+{
+  "minutes": 16,
+  "recap": "في المستوى الأول تعلّمت سبب استخدام المنازل المزودة بخزانات لمضخات التقوية المنزلية ووثّقت محابس العزل ونقاط فصل الكهرباء حولها. وتعلّمت أيضًا كيف تغذي الخزانات العلوية والأرضية خط سحب المضخة.",
+  "objectiveBlocks": [0, 1, 6],
+  "intro": "تعمل مضخة التقوية المنزلية المصانة جيدًا بهدوء لسنوات طويلة، لكن علامات صغيرة—مثل طقطقة متتابعة، أو اهتزاز إبرة مقياس الضغط، أو اتساخ مصفاة السحب، أو إضاءة مؤشر التشغيل الجاف—تنذر بمشكلات بسيطة قبل احتراق المحرك بوقت طويل. تعلّم تنفيذ الفحوصات الخارجية الهادئة دون فتح أي أغطية كهربائية حية يحمي مضختك ويساعدك على استدعاء الفني المناسب في الوقت الصحيح.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "قراءة سلوك المضخة السليمة وأصواتها ومقياس الضغط",
+      "body": "أذناك وعيناك هما أفضل أدوات التشخيص حول مضخة التقوية المنزلية. عند فتح صنبور، ينبغي للمضخة السليمة أن تعمل فورًا بطنين كهربائي ناعم ومنتظم، وأن تثبت إبرة مقياس الضغط باستقرار أثناء التدفق. وعند إغلاق جميع الصنابير، ترتفع الإبرة بسلاسة إلى مستوى الإيقاف المحدد في كتيّب المصنّع، وتتوقف المضخة بنظافة وتبقى صامتة تمامًا حتى يفتح أحدهم صنبورًا آخر.\n\nانتبه لثلاثة سلوكيات غير طبيعية تستدعي المتابعة فورًا: التشغيل والإيقاف المتقطع السريع أثناء تدفق ضعيف—أو التشغيل القصير كل بضع دقائق مع إغلاق كل الصنابير—يشير غالبًا إلى تسرب صامت في مرحاض أو تسرب صمام عدم رجوع أو تلف خزان التمدد. أما الصوت الخشن أو المتذبذب فيشير لدخول هواء في خط السحب أو قرب فراغ الخزان. وأخيرًا، فإن أزيز المحرك وسخونته دون ضخ أي ماء يدل على انحشار المروحة أو عطل المكثف—وهنا يجب فصل الكهرباء فورًا من القاطع."
+    },
+    {
+      "type": "text",
+      "heading": "فحص وصلات السحب والمصفاة الأولية ومؤشرات التشغيل الجاف بأمان",
+      "body": "تعتمد كل مضخة تقوية على خط سحب نظيف ومحكم الهواء قادم من خزان المياه. فأي ترشح صغير في شدّة السحب أو انسداد جزئي في مصفاة الشوائب يخنق المروحة ويدخل فقاعات هواء إلى المضخة. ومع إطفاء المضخة وجفافها، تفحص شدّة السحب وسهم اتجاه صمام عدم الرجوع ووعاء الفلتر الأولي الشفاف أو المصفاة النحاسية بحثًا عن تراكم الرمل أو الصدأ.\n\nوفي المضخات المزودة بمتحكم ضغط إلكتروني، راقب مصابيح المؤشرات الصغيرة على الواجهة الأمامية (التي تُسمى عادةً: الطاقة، والتشغيل، والعطل أو التشغيل الجاف). إذا أضاء مؤشر العطل بعد انقطاع مياه الشبكة وفراغ الخزان، فتحقق أولًا من عودة الماء فعليًا إلى الخزان وفتح محبس مخرج الخزان بالكامل قبل الضغط على زر إعادة الضبط الخارجي وفق التسلسل الوارد في كتيّب المتحكم. ولا تضغط أبدًا زر إعادة الضبط بشكل متكرر بينما المضخة فارغة من الماء."
+    },
+    {
+      "type": "order",
+      "heading": "إجراء فحص خارجي شهري لمضخة التقوية المنزلية",
+      "items": [
+        "تجوّل حول غطاء المضخة على أرضية جافة وتفحص الجسم ومسامير القاعدة والشدّات والأرضية أسفلها بحثًا عن قطرات ماء أو آثار صدأ أو أسلاك رطبة—دون لمس أي جزء كهربائي مبلل أثناء وصل الكهرباء.",
+        "تحقق من وجود ماء في الخزان ومن فتح محبس السحب قبل المضخة ومحبس الخروج بعدها بالكامل.",
+        "راقب إبرة مقياس الضغط ومصابيح المؤشرات مع إغلاق جميع صنابير المنزل: يجب أن تثبت الإبرة تمامًا وتبقى المضخة صامتة.",
+        "اطلب من شخص آخر فتح صنبور واحد داخل المنزل بثبات بينما تستمع من مسافة آمنة لبداية تشغيل سلسة وطنين منتظم وتوقف نظيف فور إغلاق الصنبور.",
+        "إذا بدت مصفاة السحب الأولية مسدودة بالرواسب، فافصل الكهرباء أولًا من المفتاح أو القاطع المخصص، وأغلق محبس خروج الخزان، وفرّغ الضغط من صنبور، ثم نظّف الشبكة وأعد الحلقة المطاطية باستقامة وافتح المحبس ببطء وتحقق من الجفاف قبل إعادة الكهرباء."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تفتح أبدًا علبة التوصيلات الكهربائية لمضخة التقوية ولا تضبط صواميل نوابض مفتاح الضغط أثناء وجود الكهرباء، ولا تلمس جسم مضخة أو سلكًا مبللًا وهي متصلة بالتيار. فإصلاح المحركات الكهربائية وتبديل المكثفات وتوصيل مفاتيح الضغط من اختصاص كهربائي أو فني مضخات مؤهل."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "تركيب مصفاة سحب أو فلتر أولي نظيف قبل المضخة حتى لا يستهلك الرمل الحشية الميكانيكية للمحور.",
+        "التأكد من امتلاء خزان المياه فعليًا قبل الضغط على زر إعادة ضبط التشغيل الجاف الإلكتروني.",
+        "تسجيل القراءات المعتادة لمقياس الضغط عند السكون والتشغيل في دفترك لملاحظة أي انحراف فورًا."
+      ],
+      "bad": [
+        "الضغط المستمر على زر إعادة الضبط بينما الخزان فارغ مما يحرق حشية المحور الميكانيكية.",
+        "تعديل صواميل مفتاح الضغط عشوائيًا لزيادة قوة الدش دون مراجعة حدود الأنابيب وكتيّب المضخة.",
+        "تجاهل ترشح الماء من الفجوة السفلية بين رأس المضخة المعدني وجسم المحرك الكهربائي."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "نقاط الفحص الخارجي الآمن في منظومة مضخة التقوية",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "tank_val", "label": "محبس مخرج الخزان", "kind": "control" },
+          { "id": "strainer", "label": "مصفاة وشدّة خط السحب", "kind": "part" },
+          { "id": "pump_head", "label": "رأس المضخة ومقياس الضغط", "kind": "sensor" },
+          { "id": "ctrl", "label": "مؤشرات متحكم التشغيل الجاف", "kind": "control" },
+          { "id": "house", "label": "محبس التغذية نحو المنزل", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "tank_val", "to": "strainer", "kind": "water" },
+          { "from": "strainer", "to": "pump_head", "kind": "water" },
+          { "from": "pump_head", "to": "ctrl", "kind": "water" },
+          { "from": "ctrl", "to": "house", "kind": "water" }
+        ],
+        "notes": {
+          "strainer": "افصل الكهرباء والماء قبل تنظيف الشبكة.",
+          "pump_head": "افحص أسفل المحور بحثًا عن ترشح ماء.",
+          "ctrl": "راقب المؤشرات دون فتح الغطاء الحي."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "الفصل بين مشكلات الماء البسيطة والأعطال الكهربائية أو الميكانيكية",
+      "body": "عندما تضطرب مضخة التقوية، يمنع الاستبعاد الهادئ تكاليف إصلاح غير ضرورية. فإذا توقفت المضخة بمؤشر تشغيل جاف، افحص منسوب الخزان ومحبس مخرجه ومصفاة السحب أولًا—فغالبًا ما يكون خزان فارغ أو محبس مغلق هو السبب الوحيد. وإذا اشتغلت المضخة لثوانٍ كل بضع دقائق دون فتح أي صنبور، أغلق محبس العزل الخارج من المضخة نحو المنزل: فإذا توقف التشغيل المتقطع فورًا فالمضخة سليمة والسبب هو تسرب صامت داخل المنزل كصندوق طرد مرحاض.\n\nأما في المقابل، فاستدعِ فني مضخات مختصًا فورًا إذا فصل القاطع الكهربائي أو قاطع التسريب الأرضي عند محاولة التشغيل، أو إذا أصدر المحرك أزيزًا قويًا دون دوران أو ارتفعت حرارته بشكل ملحوظ، أو إذا قطّر الماء من الفجوة الصغيرة بين رأس المروحة وجسم المحرك (مما يشير لتلف الحشية الميكانيكية للمحور)، أو إذا احتاج مفتاح الضغط أو خزان التمدد إلى معايرة وفق كتيّب المصنّع."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "التشغيل المتقطع السريع",
+          "original": "Rapid pump cycling",
+          "meaning": "تشغيل وإيقاف متكرر وسريع لمضخة التقوية ناتج عن تسرب صامت أو صمام عدم رجوع راشح أو تلف خزان التمدد."
+        },
+        {
+          "term": "الحشية الميكانيكية للمحور",
+          "original": "Pump shaft seal",
+          "meaning": "عازل داخلي دقيق يفصل الماء المضغوط في رأس المضخة عن محور دوران المحرك الكهربائي."
+        },
+        {
+          "term": "مصفاة خط السحب",
+          "original": "Inline Y-strainer",
+          "meaning": "مصفاة شبكية مائلة من النحاس أو البوليمر تُركّب على خط سحب المضخة لالتقاط الرمل قبل وصوله إلى المروحة."
+        },
+        {
+          "term": "متحكم الضغط الإلكتروني",
+          "original": "Automatic flow-pressure controller",
+          "meaning": "وحدة تحكم إلكترونية أعلى المضخة تستشعر التدفق وتحافظ على الضغط وتفصل المضخة عند انقطاع الماء."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "تعرّف إلى الصوت الطبيعي وإضاءة المؤشرات وموضع إبرة مقياس الضغط لمضختك وهي تعمل بصورة سليمة.",
+    "افحص منسوب الخزان والمحابس ومصفاة السحب واحتمال وجود تسرب صامت داخل المنزل قبل لوم محرك المضخة.",
+    "افصل الكهرباء وأغلق محابس الماء معًا قبل فتح وتنظيف مصفاة السحب الأولية.",
+    "افصل القاطع واستدعِ فنيًا مختصًا عند فصل القاطع أو سخونة المحرك وأزيزه أو ترشح حشية المحور أو أي عمل كهربائي."
+  ],
+  "exercise": {
+    "title": "إجراء فحص مرجعي خارجي لمضخة التقوية المنزلية",
+    "steps": [
+      "إذا كان لمنزلك مضخة تقوية في موضع آمن الوصول، تحقق من جفاف الأرضية حولها وحدّد مفتاح أو قاطع فصل الكهرباء ومحابس الماء قبلها وبعدها.",
+      "مع إغلاق جميع صنابير المنزل، راقب وسجّل موضع إبرة مقياس الضغط ومصابيح المتحكم وتأكد أن المضخة تبقى صامتة تمامًا لدقيقتين.",
+      "اطلب من مساعد فتح صنبور بارد واحد بسلاسة ثم إغلاقه؛ استمع من مكان جاف لتأكيد بداية تشغيل ناعمة وطنين منتظم وتوقف نظيف دون تقطيع سريع.",
+      "تفحص بصريًا الأرضية أسفل محور المضخة وشدّة السحب وأي وعاء فلتر أولي بحثًا عن تنقيط أو رواسب كثيفة، وسجّل ملاحظاتك المرجعية وصورة لوحة البيانات."
+    ],
+    "doneWhen": "تكون قد وثّقت القراءة المرجعية لمقياس الضغط وصوت المضخة وحالة مؤشرات التشغيل الجاف ومواقع المحابس وجفاف المنطقة دون فتح أي غطاء كهربائي.",
+    "safety": [
+      "لا تلمس أبدًا جسم مضخة مبللًا أو قابسًا رطبًا أو علبة توصيل كهربائية أثناء اتصال التيار.",
+      "لا تفتح غطاء المتحكم ولا تعدّل براغي نوابض مفتاح الضغط.",
+      "إذا شعرت بحرارة غير معتادة في المحرك أو رائحة احتراق أو فصل القاطع، فافصل القاطع الكهربائي بأمان واتصل بفني مختص."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "تعمل مضخة التقوية المنزلية لثانيتين كل خمس دقائق رغم إغلاق كل صنابير المنزل. أغلقت محبس العزل بين المضخة والمنزل فتوقف التشغيل المتقطع تمامًا. ماذا يثبت ذلك؟",
+      "options": [
+        "أن محرك المضخة قد احترق",
+        "أن المضخة نفسها تحافظ على الضغط جيدًا، وأن هناك تسربًا صامتًا داخل المنزل (كصندوق طرد مرحاض) يخفض الضغط",
+        "أن خزان السطح فارغ تمامًا",
+        "أن مصفاة السحب مسدودة بالرمل"
+      ],
+      "answer": 1,
+      "explanation": "إغلاق محبس الخروج يعزل المضخة عن أنابيب المنزل؛ وتوقف التقطيع يثبت أن الفاقد المائي داخل المنزل لا في المضخة."
+    },
+    {
+      "id": "q2",
+      "question": "أضاء مؤشر العطل الأحمر (التشغيل الجاف) على متحكم المضخة بعد انقطاع مياه الحي. ما الذي يجب التأكد منه قبل الضغط على زر إعادة الضبط الخارجي؟",
+      "options": [
+        "إغلاق جميع نوافذ الحمام",
+        "رفع حرارة سخان الماء الكهربائي",
+        "عودة الماء فعليًا إلى خزان التخزين وفتح محبس مخرج الخزان بالكامل حتى لا تدور المضخة جافة",
+        "فك غطاء مفتاح الضغط"
+      ],
+      "answer": 2,
+      "explanation": "إعادة تشغيل المضخة بينما الخزان لا يزال فارغًا تجبرها على الدوران جافة وتتلف الحشية الميكانيكية."
+    },
+    {
+      "id": "q3",
+      "question": "لاحظت ماءً يقطّر باستمرار من الفجوة السفلية الصغيرة بين رأس المضخة المعدني وجسم المحرك الكهربائي بينما شدّتا الأنابيب جافتان تمامًا. ما القطعة التالفة على الأرجح؟",
+      "options": [
+        "الحشية الميكانيكية الداخلية للمحور التي تفصل الماء عن محور المحرك، ويجب فصل الكهرباء واستدعاء فني مختص",
+        "مصفاة صنبور المطبخ",
+        "زجاج مقياس الضغط",
+        "ذراع عوامة المرحاض"
+      ],
+      "answer": 0,
+      "explanation": "الترشح بين بيت المروحة والمحرك علامة مباشرة على تآكل حشية المحور وقد يدخل الماء إلى ملفات المحرك."
+    },
+    {
+      "id": "q4",
+      "question": "قبل فتح مصفاة خط السحب أو وعاء الفلتر الأولي قبل المضخة لشطف الرمل، ما التسلسل الآمن الصحيح؟",
+      "options": [
+        "ترك المضخة متصلة بالكهرباء لتشطف نفسها تلقائيًا",
+        "فك وعاء الفلتر بسرعة بمفتاح مواسير والماء مفتوح",
+        "إغلاق صنبور المطبخ فقط",
+        "فصل الكهرباء من المفتاح أو القاطع المخصص، ثم إغلاق محبس مخرج الخزان، ثم تفريغ الضغط من صنبور أولًا"
+      ],
+      "answer": 3,
+      "explanation": "عزل الكهرباء والماء وتفريغ الضغط معًا يمنع خطر الصعق واندفاع الماء."
+    },
+    {
+      "id": "q5",
+      "question": "عند فتح صنبور، أصدر محرك مضخة التقوية أزيزًا منخفضًا عاليًا دون أن يضخ ماءً وبدأ يسخن بوضوح. ما الإجراء الفوري الصحيح؟",
+      "options": [
+        "الطرق على العلبة الكهربائية الحية بمفتاح معدني",
+        "فصل الكهرباء فورًا من القاطع المخصص وترتيب فحص لدى فني مختص لاحتمال انحشار المروحة أو عطل المكثف",
+        "تركه يصدر الأزيز لساعة على أمل أن يتحرر وحده",
+        "سكب ماء بارد مباشرة فوق جسم المحرك المتصل بالكهرباء"
+      ],
+      "answer": 1,
+      "explanation": "المحرك المحشور يسخن بسرعة ويعرض الملفات للاحتراق وخطر الحريق؛ فصل القاطع فورًا يحمي الجميع."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json
new file mode 100644
index 0000000..8bc0cb0
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-booster-pump-checks.en.json
@@ -0,0 +1,185 @@
+{
+  "minutes": 16,
+  "recap": "In Level 1 you learned why homes with storage tanks use domestic booster pumps and mapped the isolation valves and dry power disconnects around them. You also learned how elevated and ground tanks feed the suction side of a pump.",
+  "objectiveBlocks": [0, 1, 6],
+  "intro": "A well-maintained domestic booster pump runs quietly in the background for years, yet tiny clues—a chattering relay, a twitching pressure needle, a gritty suction strainer, or a red dry-run failure light—announce small problems long before the motor burns out. Learning how to perform calm, external routine checks without opening live electrical enclosures helps you protect your pump and call the right technician when needed.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Reading healthy pump behaviour, sounds, and pressure gauges",
+      "body": "Your ears and eyes are your best diagnostic tools around a domestic booster pump. When a tap opens, a healthy pump should start promptly with a smooth, steady electric hum and hold the pressure gauge needle rock-steady while water flows. When every tap closes, the needle should climb smoothly to the shut-off level set in the manufacturer manual, and the pump should stop cleanly and stay silent until someone opens another tap.\n\nNotice three abnormal behaviours that merit attention immediately. Rapid on-off clicking (short-cycling) while a tap runs slowly—or clicking on briefly every few minutes when every tap is closed—usually points to a silent toilet leak, a weeping check valve, or a waterlogged pressure vessel. A loud, raspy rattling or surging hum suggests air has entered the suction pipe or the storage tank is running empty. Finally, a humming motor that gets hot without moving any water signals a seized impeller or capacitor fault—switch power off at the breaker immediately."
+    },
+    {
+      "type": "text",
+      "heading": "Checking suction unions, inline strainers, and dry-run indicators safely",
+      "body": "Every booster pump depends on a clean, airtight suction line from the water storage tank. Even a tiny weep at the suction union or a partly blocked Y-strainer screen starves the impeller and draws air bubbles into the volute. With the pump switched off and dry, inspect the suction-side union, check valve arrow direction, and transparent pre-filter or brass Y-strainer for accumulated sand or rust flakes.\n\nOn pumps fitted with an electronic automatic press-control unit, inspect the small indicator LEDs on the front face (typically labelled Power, Pump On, and Failure or Dry-Run). If the Failure light glows after a municipal outage emptied the storage tank, confirm first that the tank has actually refilled and that the tank outlet valve is fully open before pressing the external manual Reset button—following the exact sequence in the controller manual. Never repeatedly hold down a reset button while the pump runs dry."
+    },
+    {
+      "type": "order",
+      "heading": "Performing a monthly external routine check on a domestic booster pump",
+      "items": [
+        "Walk around the pump shelter on dry ground and check the casing, unions, and floor for drips, rust trails, or damp cords—never touching wet energised parts.",
+        "Confirm the storage tank holds water and both suction and discharge isolation valves are wide open.",
+        "Watch the gauge needle and LEDs with all household taps closed; the needle must stay steady and the motor silent.",
+        "Have a helper open and close one indoor tap while you listen from dry ground for smooth starting, even humming, and a clean stop.",
+        "Before rinsing a clogged suction screen, switch off electrical power at the breaker, close the tank valve, bleed tap pressure, rinse cleanly, reseat the O-ring, reopen slowly, verify zero drips, and restore power."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never open a booster pump electrical terminal box, adjust internal pressure-switch spring nuts while live, or touch a wet pump casing or cord with mains power connected. Electrical motor repairs, capacitor swaps, and pressure-switch wiring require a qualified electrician or pump technician."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Keep a clean suction strainer or pre-filter ahead of the pump so sand does not wear out the mechanical shaft seal.",
+        "Verify the storage tank has actually refilled before pressing an electronic dry-run reset button.",
+        "Record your normal gauge resting and running needle positions in your log so future drift stands out at once."
+      ],
+      "bad": [
+        "Holding down the dry-run reset button repeatedly while the storage tank is empty, destroying the shaft seal.",
+        "Adjusting pressure-switch nuts blindly to chase higher shower flow without checking pipe limits and the pump manual.",
+        "Ignoring water weeping from the underside shaft seal between the wet pump head and electric motor."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "Safe external inspection zones on a booster pump setup",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "tank_val", "label": "Tank outlet valve", "kind": "control" },
+          { "id": "strainer", "label": "Suction strainer and union", "kind": "part" },
+          { "id": "pump_head", "label": "Pump head and gauge", "kind": "sensor" },
+          { "id": "ctrl", "label": "Dry-run control lights", "kind": "control" },
+          { "id": "house", "label": "Discharge valve to home", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "tank_val", "to": "strainer", "kind": "water" },
+          { "from": "strainer", "to": "pump_head", "kind": "water" },
+          { "from": "pump_head", "to": "ctrl", "kind": "water" },
+          { "from": "ctrl", "to": "house", "kind": "water" }
+        ],
+        "notes": {
+          "strainer": "Isolate power and water before rinsing screen.",
+          "pump_head": "Check shaft underside for weeping drips.",
+          "ctrl": "Observe LEDs without opening live cover."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Separating simple water-side causes from electrical or mechanical faults",
+      "body": "When a booster pump misbehaves, calm elimination prevents unnecessary repair bills. If the pump trips into Dry-Run Failure, check the storage tank level, tank outlet valve, and suction strainer first—often a closed valve or empty tank is the entire cause. If the pump clicks on briefly every several minutes while nobody uses water, close the downstream discharge isolation valve leading into the house: if clicking stops immediately, the pump is fine and an indoor toilet cistern or weeping tap is causing the pressure drop!\n\nOn the other hand, call a qualified pump technician promptly if the circuit breaker or residual-current device trips when the pump tries to start, if the motor hums loudly without spinning or feels unusually hot, if water drips out of the small weep gap between the wet impeller housing and the electric motor body (indicating a failed mechanical shaft seal), or if the pressure switch or expansion vessel needs calibration against the manufacturer manual."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Short-cycling",
+          "original": "Rapid pump cycling",
+          "meaning": "Frequent rapid on-off switching of a booster pump caused by a silent leak, weeping check valve, or waterlogged pressure vessel."
+        },
+        {
+          "term": "Mechanical shaft seal",
+          "original": "Pump shaft seal",
+          "meaning": "The precision internal seal separating pressurised water in the pump head from the spinning electric motor shaft."
+        },
+        {
+          "term": "Y-strainer",
+          "original": "Inline Y-strainer",
+          "meaning": "An angled brass or polymer mesh screen fitted on the pump suction pipe to catch grit before it reaches the impeller."
+        },
+        {
+          "term": "Electronic press-control",
+          "original": "Automatic flow-pressure controller",
+          "meaning": "A top-mounted electronic pump switch that detects flow, holds steady pressure, and shuts off on dry-run faults."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Learn the normal sound, indicator lights, and steady pressure-gauge reading of your booster pump while everything works well.",
+    "Check tank water level, open valves, suction unions, and indoor silent leaks before blaming the pump motor.",
+    "Always isolate electrical power AND close water valves before cleaning an inline suction strainer.",
+    "Shut off power at the breaker and call a qualified technician for tripped breakers, humming hot motors, shaft-seal leaks, or live electrical controls."
+  ],
+  "exercise": {
+    "title": "Conduct an external baseline check of a domestic booster pump",
+    "steps": [
+      "If your home has a safely accessible booster pump, verify dry ground around it and locate its electrical disconnect switch/breaker plus its upstream and downstream water valves.",
+      "With all indoor taps closed, observe and record the pressure-gauge needle position, controller indicator lights, and whether the pump stays completely quiet for two minutes.",
+      "Have a helper open one cold tap smoothly and then close it; listen from a dry standing spot to confirm smooth start-up, steady hum, and a clean stop with zero rapid cycling.",
+      "Inspect the floor beneath the pump shaft, the suction union, and any clear pre-filter bowl visually for drips or heavy silt, recording your baseline notes and rating-plate photo."
+    ],
+    "doneWhen": "You have logged your pump's normal gauge position, sound, dry-run LED state, valve locations, and external dry-check status without opening any electrical cover.",
+    "safety": [
+      "Never touch a wet pump casing, wet plug, or electrical junction box while mains power is connected.",
+      "Do not open the controller cover or adjust pressure-switch spring screws.",
+      "If the motor feels hot, smells burnt, or trips a circuit breaker, switch off the supply breaker safely and contact a qualified technician."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Your domestic booster pump clicks on for two seconds every five minutes even though every tap in the house is closed. You shut the discharge isolation valve between the pump and the house, and the clicking stops completely. What does this prove?",
+      "options": [
+        "The pump motor has burnt out",
+        "The pump itself is holding pressure fine, and a silent leak inside the home (such as a toilet cistern) is letting pressure drop",
+        "The roof storage tank is completely empty",
+        "The suction strainer is blocked with sand"
+      ],
+      "answer": 1,
+      "explanation": "Closing the house-side discharge valve isolates the pump from indoor pipes; if the pump stops cycling, the water loss is inside the home."
+    },
+    {
+      "id": "q2",
+      "question": "The red Dry-Run Failure light glows on your booster pump controller after a neighbourhood water outage. What should you verify BEFORE pressing the external Reset button?",
+      "options": [
+        "That every bathroom window is closed",
+        "That the electric water heater is turned up",
+        "That water has actually returned to the storage tank and the tank outlet valve is wide open so the pump will not run dry",
+        "That the pressure-switch cover has been unscrewed"
+      ],
+      "answer": 2,
+      "explanation": "Resetting a dry-run lockout while the tank is still empty forces the pump to spin dry and damages the shaft seal."
+    },
+    {
+      "id": "q3",
+      "question": "You spot water dripping steadily from the small underside gap right between the metal pump head and the electric motor casing while the unions on both pipes are bone dry. What has likely failed?",
+      "options": [
+        "The internal mechanical shaft seal separating water from the motor shaft—power should be isolated and a technician called",
+        "The kitchen sink aerator",
+        "The pressure gauge glass cover",
+        "The toilet float arm"
+      ],
+      "answer": 0,
+      "explanation": "Drips emerging between the wet impeller housing and motor body signal a worn mechanical shaft seal that can allow water into the motor bearings and windings."
+    },
+    {
+      "id": "q4",
+      "question": "Before opening a brass Y-strainer or clear pre-filter bowl on the suction side of a booster pump to rinse out sand, what is the correct safety sequence?",
+      "options": [
+        "Leave the pump plugged in so it flushes itself automatically",
+        "Unscrew the filter bowl rapidly with a pipe wrench while water is live",
+        "Close only the kitchen tap",
+        "Switch off electrical power at the dedicated switch or breaker, close the tank outlet valve, and relieve water pressure at a tap first"
+      ],
+      "answer": 3,
+      "explanation": "Isolating both electricity and water plus bleeding pressure prevents both electrical shock and spraying water."
+    },
+    {
+      "id": "q5",
+      "question": "When a tap opens, your booster pump motor makes a loud low humming noise, fails to pump any water, and begins feeling noticeably warm. What should you do immediately?",
+      "options": [
+        "Tap the live electrical box with a metal spanner",
+        "Switch off electrical power at the dedicated breaker or disconnect immediately and arrange a qualified technician to inspect the seized impeller or capacitor",
+        "Leave it humming for an hour to see if it frees itself",
+        "Pour cold water directly over the live motor casing"
+      ],
+      "answer": 1,
+      "explanation": "A stalled humming motor overheats rapidly and risks fire or winding burnout; isolating power immediately protects both equipment and safety."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json
new file mode 100644
index 0000000..3af02f2
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.ar.json
@@ -0,0 +1,179 @@
+{
+  "minutes": 14,
+  "recap": "في الدرس الأول تعلّمت أن أنابيب الصرف المنزلي تصرّف المياه المستعملة بالجاذبية عبر أنابيب أعرض وغير مضغوطة. وعرفت أيضًا أن السيفون المنحني أسفل كل حوض يحتفظ بحاجز مائي يمنع دخول روائح الصرف إلى الغرف.",
+  "objectiveBlocks": [2, 1],
+  "intro": "عندما يتباطأ تصريف مجلى المطبخ أو مغسلة الحمام، فإن الشعر وبقايا الصابون وتفل القهوة أو الدهون المتجمدة تتجمع عادةً داخل السيفون القابل للفك أسفل الحوض مباشرة. فك هذا السيفون وشطفه باليد عملية نظيفة وسريعة تحل معظم حالات بطء التصريف في الحوض الواحد دون سكب مواد كيميائية كاوية في الأنابيب.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "كيف تترابط أجزاء سيفون الحوض القابل للفك",
+      "body": "انظر داخل الخزانة أسفل المغسلة أو مجلى المطبخ. ستجد أنبوبًا رأسيًا قصيرًا ينزل مباشرة من مخرج الحوض إلى سيفون منحنٍ على شكل حرف U أو سيفون كأسي أسطواني، ثم يمتد منه أنبوب أفقي يدخل في فتحة الصرف الجدارية. وتجمع هذه القطع صواميل بلاستيكية عريضة محزّزة تضغط كل منها حشية مخروطية لينة من المطاط أو النايلون حول جدار الأنبوب الأملس.\n\nولأن خطوط الصرف غير مضغوطة، صُممت هذه الصواميل البلاستيكية لتُفك وتُشد باليد. لاحظ أيضًا أن الانحناء السفلي للسيفون يبقى ممتلئًا بالماء طوال الوقت؛ ولهذا يجب وضع دلو أسفله مباشرة قبل فك أي صامولة—وللسبب نفسه قد تجد الخواتم أو القطع الصغيرة التي سقطت في الحوض مستقرة بأمان داخل هذا الانحناء."
+    },
+    {
+      "type": "text",
+      "heading": "لماذا تسبب المواد الكيميائية الكاوية مشكلات أكبر مما تحل",
+      "body": "تعد عبوات تسليك المجاري الكيميائية بحل سريع دون مجهود، لكن السباكين ينصحون بشدة بتجنب الاعتماد عليها. فالسوائل القلوية أو الحمضية القوية تولّد حرارة شديدة عند تفاعلها مع الماء الراكد. وفي السيفونات البلاستيكية الحديثة من PVC أو البولي بروبلين، يمكن لتلك الحرارة أن تُليّن الأنابيب وتشوّه الحشيات المطاطية وترخي الوصلات فتبدأ الخزانة بالتنقيط لاحقًا.\n\nوالأخطر من ذلك أنه إذا كان الانسداد كتلة متماسكة من الشعر أو الدهون الصلبة، يفشل السائل الكاوي غالبًا في فتحه، فيترك الحوض ممتلئًا بسائل حارق فوق السيفون الذي ستضطر الآن إلى فكه. وقد يسبب تطاير هذا السائل على الجلد أو العينين حروقًا شديدة. التنظيف اليدوي باستخدام دلو وقفازات وماء دافئ وصابون أكثر أمانًا وأقل تكلفة وأكثر فاعلية."
+    },
+    {
+      "type": "order",
+      "heading": "فك السيفون وتنظيفه وإعادة تركيبه بنظافة",
+      "items": [
+        "أفرغ الخزانة أسفل الحوض، وارتدِ قفازات مطاطية منزلية ونظارة واقية، وضع دلوًا متينًا ومنشفة قديمة أسفل السيفون مباشرة.",
+        "تأكد من أن أحدًا لم يسكب مادة تسليك كيميائية كاوية في الحوض مؤخرًا؛ وإذا استُخدمت مواد كيميائية فاشطف جيدًا أو استعن بمختص قبل فتح السيفون.",
+        "فك الصامولتين البلاستيكيتين الكبيرتين على انحناء السيفون باليد (أو برفق بكماشة مغطاة بقماش إن كانتا متصلبتين)، واترك الماء الراكد يفرغ في الدلو، ولاحظ بدقة موقع كل حشية واتجاه حافتها المخروطية.",
+        "اغسل السيفون وداخل الأنبوب الرأسي والحشيات في دلو منفصل أو حوض آخر بماء دافئ وصابون وفرشاة تنظيف، وامسح الشعر والرواسب من فوهة الصرف الجدارية برفق بقطعة قماش تُرمى بعد الاستخدام.",
+        "أعد كل حشية بحيث يتجه طرفها المخروطي داخل التجويف المقابل، وثبّت السيفون باستقامة دون شد زائد على الأنبوب، وشد الصواميل البلاستيكية بثبات باليد، ثم املأ جزءًا من الحوض وأطلق الماء وافحص كل وصلة بمنديل ورقي جاف."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تفتح أبدًا سيفون حوض سُكبت فيه مادة تسليك كيميائية كاوية دون حذر شديد؛ فقد يسبب الرذاذ حروقًا خطيرة للجلد والعينين. وإذا تركت السيفون مفكوكًا لأكثر من دقائق، فضع قطعة قماش نظيفة بخفة في فتحة الصرف الجدارية لمنع صعود روائح الصرف، وتذكر إزالتها قبل إعادة التركيب."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "وضع دلو مباشرة أسفل السيفون وارتداء القفازات المطاطية قبل فك أول صامولة.",
+        "فحص الحشيات المخروطية والحفاظ على اتجاه طرفها المائل نحو تجويف الوصلة عند التركيب.",
+        "اختبار السيفون بعد إعادة التركيب بملء جزء من الحوض وإطلاق السدادة لتدفق قوي يكشف أي ترشح."
+      ],
+      "bad": [
+        "سكب مواد تسليك كاوية في حوض مسدود ثم محاولة فك السيفون بيدين عاريتين.",
+        "شد الصواميل البلاستيكية بقوة بكماشة حديدية حتى تتشقق أو يتلف سنّها.",
+        "سكب مياه تنظيف السيفون والرواسب داخل الحوض نفسه بينما السيفون أسفله ما زال مفكوكًا."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "أجزاء السيفون القابل للفك ووصلاته الانزلاقية",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "tailpiece", "label": "أنبوب نزول الحوض", "shape": "pipe", "note": "ينزل رأسيًا من مصفاة الحوض" },
+          { "id": "top_nut", "label": "الصامولة والحشية العلوية", "shape": "seal", "note": "الحافة المخروطية نحو تجويف السيفون" },
+          { "id": "bend", "label": "انحناء السيفون القابل للفك", "shape": "cylinder", "note": "يحتفظ بالحاجز المائي المانع للروائح" },
+          { "id": "wall_nut", "label": "صامولة وحشية المخرج", "shape": "seal", "note": "تُحكم على ذراع الصرف الجداري" },
+          { "id": "wall_arm", "label": "ذراع الصرف الجداري", "shape": "pipe", "note": "يميل برفق نحو العمود الرئيسي" }
+        ],
+        "notes": {
+          "bend": "أفرغه مباشرة داخل الدلو أسفل الحوض.",
+          "top_nut": "تُشد باليد باستقامة دون شريط تفلون.",
+          "wall_arm": "تأكد من خلوه من أي قماش قبل التركيب."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "التعامل مع السيفون الكأسي والانسدادات الأعمق",
+      "body": "تستخدم كثير من مغاسل الحمام الحديثة سيفونًا كأسيًا أسطوانيًا أنيقًا بدل السيفون المنحني. يحتوي هذا السيفون في أسفله على كوب مسنّن يُفك نحو الأسفل مباشرة فوق الدلو، مما يتيح تنظيف الشعر ورواسب الصابون دون فك الأنابيب الجانبية. وقبل إعادة ربط الكوب السفلي، تأكد أن الحلقة المطاطية الدائرية جالسة بنظافة داخل مجراها، لأن انحراف هذه الحلقة هو السبب الأول للتنقيط أسفل السيفون الكأسي.\n\nوإذا نظّفت السيفون بالكامل وبقي الماء يرتد فور إطلاق الحوض، فهذا يعني أن الانسداد يقع أعمق داخل خط الصرف الجداري. عندئذٍ لا تُدخل أسلاك تعليق ملابس أو قضبانًا معدنية بعنف داخل الأكواع البلاستيكية الرقيقة، بل انتقل إلى الشفاطة الصحيحة أو السلك الحلزوني اليدوي، أو اتصل بسباك إذا ارتد الماء في عدة مصارف بالمنزل معًا."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "السيفون المنحني",
+          "original": "P-trap",
+          "meaning": "انحناء صرف على شكل حرف U متصل بذراع جداري أفقي يحتفظ بحاجز مائي يمنع روائح الصرف."
+        },
+        {
+          "term": "السيفون الكأسي",
+          "original": "Bottle trap",
+          "meaning": "سيفون أسطواني مدمج مزوّد بكوب سفلي قابل للفك لتسهيل التنظيف أسفل المغاسل المكشوفة."
+        },
+        {
+          "term": "صامولة الوصل الانزلاقي",
+          "original": "Slip-joint coupling nut",
+          "meaning": "صامولة محزّزة تُشد باليد لضغط حشية مخروطية حول أنبوب صرف أملس."
+        },
+        {
+          "term": "أنبوب النزول",
+          "original": "Sink tailpiece",
+          "meaning": "الأنبوب الرأسي القصير الذي يربط مخرج مصفاة الحوض بأعلى السيفون."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "معظم حالات بطء تصريف الحوض الواحد سببها تجمع الشعر أو الصابون أو الدهون داخل السيفون القابل للفك أسفل الحوض.",
+    "تجنب المواد الكيميائية الكاوية التي تشوّه الأنابيب البلاستيكية وتُتلف الحشيات وتترك سائلًا خطيرًا عند فشلها.",
+    "ضع دلوًا أسفل السيفون دائمًا وحافظ على اتجاه الحشيات وشد الصواميل البلاستيكية بثبات باليد.",
+    "اختبر السيفون بعد إعادة التركيب بإطلاق كمية ماء من الحوض ومسح كل وصلة بمنديل ورقي جاف."
+  ],
+  "exercise": {
+    "title": "فحص سيفون الحوض والتدرب على التحقق الجاف",
+    "steps": [
+      "افتح الخزانة أسفل مجلى المطبخ أو مغسلة الحمام بمصباح وحدّد إن كان السيفون منحنيًا أم كأسيًا أسطوانيًا.",
+      "حدّد أنبوب النزول الرأسي وصواميل الوصل الانزلاقي (أو الكوب السفلي) وذراع الصرف الجداري وأي وصلة تصريف غسالة إن وجدت.",
+      "ضع دلوًا أسفل السيفون وافتح الصنبور لنصف دقيقة، ثم مرّر منديلًا ورقيًا جافًا حول كل وصلة للتأكد من خلوها من أي ترشح خفي.",
+      "إذا كان تصريف الحوض بطيئًا ولم تُستخدم مواد كيميائية، فاتبع الخطوات المرتبة بالقفازات والدلو لفك السيفون وشطفه وإعادة تركيبه واختباره."
+    ],
+    "doneWhen": "تكون قد تعرفت إلى نوع السيفون ومواضع جميع وصلاته وتأكدت من خلوه من الترشح، أو نظّفته وأعدت تركيبه واختبرته بأمان إن كان بطيئًا.",
+    "safety": [
+      "لا تفتح السيفون أبدًا إذا سُكب فيه مسلّك كيميائي كاوٍ مؤخرًا.",
+      "ارتدِ قفازات مطاطية منزلية ونظارة واقية عند تنظيف رواسب الصرف.",
+      "أبعد المقابس والوصلات الكهربائية أسفل المجلى عن الدلو ومنطقة العمل."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا يجب وضع دلو أسفل سيفون الحوض قبل فك صواميله حتى لو بدا الحوض فوقه فارغًا تمامًا؟",
+      "options": [
+        "لأن أنبوب التغذية النظيفة يدخل مباشرة في السيفون",
+        "لأن الانحناء السفلي للسيفون يحتفظ دائمًا بكمية ماء راكدة تعمل كحاجز للروائح",
+        "لأن أنبوب الصرف الجداري يعمل تحت ضغط عالٍ",
+        "لأن الصواميل البلاستيكية تتكسر إذا كانت جافة"
+      ],
+      "answer": 1,
+      "explanation": "السيفون السليم يحتفظ دائمًا بالماء داخل انحنائه السفلي لمنع روائح الصرف، وينزل هذا الماء فور فك الوصلة."
+    },
+    {
+      "id": "q2",
+      "question": "ما أبرز خطر لسكب مسلّك مجارٍ كيميائي كاوٍ في مصرف بلاستيكي مسدود تمامًا؟",
+      "options": [
+        "تجميد الماء داخل السيفون",
+        "تحويل الأنابيب البلاستيكية إلى نحاس",
+        "توليد حرارة ومواد قاسية قد تشوّه الأنابيب والحشيات وتترك سائلًا كاويًا خطرًا محبوسًا إذا لم يُفتح الانسداد",
+        "رفع ضغط الماء في الصنبور البارد"
+      ],
+      "answer": 2,
+      "explanation": "تولّد المسلّكات الكاوية حرارة تضر بالبلاستيك والحشيات، وإذا بقي الانسداد يصبح فك السيفون خطيرًا بسبب السائل الكاوي."
+    },
+    {
+      "id": "q3",
+      "question": "ما درجة الشد المناسبة لصواميل الوصل الانزلاقي البلاستيكية في سيفون الحوض؟",
+      "options": [
+        "شد ثابت باليد يكفي لضغط الحشية المخروطية بنظافة دون شق المسننات البلاستيكية",
+        "شد بأقصى قوة باستخدام مفتاح مواسير حديدي طويل",
+        "لف طبقات سميكة من شريط التفلون وترك الصامولة مرتخية",
+        "لصقها نهائيًا بغراء أنابيب PVC"
+      ],
+      "answer": 0,
+      "explanation": "صُممت الصواميل البلاستيكية لتُحكم بالشد اليدوي الثابت؛ والمفاتيح الثقيلة تشققها وتتلف أسنانها."
+    },
+    {
+      "id": "q4",
+      "question": "ما أفضل طريقة لاختبار إحكام جميع وصلات السيفون بعد تنظيفه وإعادة تركيبه؟",
+      "options": [
+        "تقطير نقطة ماء واحدة من الصنبور ثم المغادرة",
+        "الاستماع إلى الأنبوب الجداري والصنبور مغلق",
+        "لف قطعة قماش مبللة حول السيفون طوال الليل",
+        "ملء جزء من الحوض وإطلاق السدادة لتدفق قوي، ثم مسح كل وصلة بمنديل ورقي جاف"
+      ],
+      "answer": 3,
+      "explanation": "التدفق القوي يملأ مقطع السيفون بالكامل ويكشف أي ترشح بسيط فورًا على المنديل الورقي الجاف."
+    },
+    {
+      "id": "q5",
+      "question": "فككت السيفون ونظفته بالكامل فوجدته نظيفًا تقريبًا، ومع ذلك ما زال الماء يرتد سريعًا عند تفريغ الحوض. أين يقع الانسداد على الأرجح؟",
+      "options": [
+        "داخل مصفاة الصنبور",
+        "في مسافة أبعد داخل خط الصرف الفرعي في الجدار",
+        "داخل محبس الزاوية أسفل الحوض",
+        "داخل خزان المياه العلوي"
+      ],
+      "answer": 1,
+      "explanation": "إذا كان السيفون نفسه سالكًا وما زال الماء يرتد، فالعائق موجود بعد السيفون داخل خط الصرف الجداري."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json
new file mode 100644
index 0000000..fb6e8d6
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-clearing-sink-trap.en.json
@@ -0,0 +1,179 @@
+{
+  "minutes": 14,
+  "recap": "In the first lesson you learned that household drains carry waste water out by gravity through wider, unpressurised pipes. You also saw how the curved water trap beneath every sink holds a small seal of water that keeps sewer odours out of your rooms.",
+  "objectiveBlocks": [2, 1],
+  "intro": "A kitchen or bathroom sink that drains slowly usually traps hair, soap residue, coffee grounds, or hardened cooking grease right inside the removable curved trap beneath the bowl. Opening and rinsing that trap by hand is clean, quick, and solves most single-sink slowdowns without pouring harsh chemicals down your pipes.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "How a removable sink trap sits together",
+      "body": "Look inside the cupboard under your basin or kitchen sink. A short vertical tailpiece drops straight from the sink waste outlet into either a U-shaped P-trap or a cylindrical bottle trap, which then runs horizontally into the wall drain stub. Large ribbed plastic slip-joint nuts hold the sections together, each compressing a soft bevelled rubber or nylon washer against the smooth pipe wall.\n\nBecause drainage lines are not pressurised, those large plastic nuts are designed to be loosened and tightened by hand. Notice also that the bottom curve of the trap stays full of water at all times. That trapped water is why you must always set a bucket directly underneath before touching any nut—and why small rings or earrings dropped down a sink often sit waiting safely inside that very bend."
+    },
+    {
+      "type": "text",
+      "heading": "Why caustic chemical drain cleaners cause more trouble than they solve",
+      "body": "Bottled chemical drain openers promise an effortless fix, yet plumbers strongly discourage relying on them. Strong alkaline or acid drain liquids generate intense heat as they react inside standing water. In modern thin-walled PVC or polypropylene traps, that heat can soften plastic pipes, warp rubber slip-joint washers, and loosen joints so the cabinet begins dripping later.\n\nWorse still, if the blockage is a solid wad of hair or a dense grease plug, the caustic liquid often fails to clear it—leaving a sink full of burning chemical soup sitting right over the trap you now have to unscrew. Splashing caustic drain fluid onto skin or eyes causes severe chemical burns. Simple mechanical removal with a bucket, gloves, and warm soapy water is safer, cheaper, and far more thorough."
+    },
+    {
+      "type": "order",
+      "heading": "Removing, cleaning, and refitting a P-trap cleanly",
+      "items": [
+        "Clear the cabinet beneath the sink, put on household rubber gloves and eye protection, and place a sturdy bucket and old towel directly under the trap.",
+        "Confirm nobody has recently poured chemical drain cleaner into the sink; if chemicals were used, flush thoroughly or wait for professional help before opening the trap.",
+        "Unscrew the two large slip-joint nuts on the curved trap bend by hand (or gently with a cloth-wrapped wrench only if stiff), let the standing water empty into the bucket, and note the exact position and bevel direction of every washer.",
+        "Wash the trap, tailpiece interior, and washers in a separate bucket or utility tub with warm soapy water and a bottle brush, wiping hair and sludge from the wall stub gently with a disposable cloth.",
+        "Refit each washer with its tapered edge facing into the mating socket, align the trap squarely without stressing the pipe, tighten the plastic nuts firmly by hand, and run a full basin of water while checking every joint with dry tissue paper."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never open a sink trap after someone has poured caustic chemical drain cleaner into a blocked basin without extreme caution—splashes can burn skin and eyes severely. Also stuff a clean rag lightly into the open wall drain stub if you leave the trap off for more than a few minutes so sewer gas stays out of the room, and remember to remove the rag before reassembly."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Set a bucket directly beneath the trap and wear rubber gloves before loosening the first nut.",
+        "Inspect bevelled slip-joint washers and keep their tapered nose facing the joint socket during reassembly.",
+        "Test the reassembled trap by filling the basin partially and releasing the plug so a full surge tests every seal."
+      ],
+      "bad": [
+        "Pouring caustic drain chemicals into a standing blockage and then opening the trap bare-handed.",
+        "Cranking plastic slip-joint nuts with heavy steel pliers until the threads crack or strip.",
+        "Dumping greasy trap sludge back into the same basin while the trap underneath is disconnected."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "Removable P-trap and slip-joint assembly",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "tailpiece", "label": "Sink waste tailpiece", "shape": "pipe", "note": "Vertical drop from sink strainer" },
+          { "id": "top_nut", "label": "Upper slip nut and washer", "shape": "seal", "note": "Bevel faces down into trap" },
+          { "id": "bend", "label": "Removable U-bend trap", "shape": "cylinder", "note": "Holds standing odour-seal water" },
+          { "id": "wall_nut", "label": "Outlet slip nut and washer", "shape": "seal", "note": "Seals onto horizontal wall arm" },
+          { "id": "wall_arm", "label": "Wall drain branch stub", "shape": "pipe", "note": "Slopes gently toward main stack" }
+        ],
+        "notes": {
+          "bend": "Empty directly into a bucket underneath.",
+          "top_nut": "Hand-tighten squarely without tape.",
+          "wall_arm": "Keep clear of rags before refitting."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Troubleshooting bottle traps and stubborn slowdowns",
+      "body": "Many modern bathroom basins use a sleek vertical bottle trap instead of a U-shaped P-trap. A bottle trap has a threaded cup at the very bottom that unscrews downward directly into your bucket, letting you rinse away hair and soap sludge without unbolting the side pipes. Inside the cup, check that the thin rubber O-ring sits cleanly in its groove before screwing the bottom cup back on—a pinched O-ring is the top cause of drips under a bottle trap.\n\nIf you clean the trap completely and water still backs up as soon as you release a basinful, the blockage sits further down the wall branch pipe rather than in the trap itself. At that point, do not poke stiff coat hangers or metal rods blindly into thin plastic wall elbows; move on to safe plunging methods or hand drain augers, or call a plumber if several fixtures in the home back up together."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "P-trap",
+          "original": "P-trap",
+          "meaning": "A U-shaped drain bend joined to a horizontal wall arm that holds a standing water seal to block sewer gas."
+        },
+        {
+          "term": "Bottle trap",
+          "original": "Bottle trap",
+          "meaning": "A compact cylindrical sink trap with a screw-off bottom cup for quick cleaning under exposed basins."
+        },
+        {
+          "term": "Slip-joint nut",
+          "original": "Slip-joint coupling nut",
+          "meaning": "A ribbed hand-tightened ring nut that compresses a bevelled washer around a smooth drain tube."
+        },
+        {
+          "term": "Tailpiece",
+          "original": "Sink tailpiece",
+          "meaning": "The short vertical drain tube connecting the sink strainer outlet down into the trap."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Most single-sink slow drains are caused by hair, soap, or grease inside the removable trap directly under the bowl.",
+    "Avoid caustic chemical drain cleaners, which can warp plastic pipes, ruin seals, and leave hazardous standing fluid.",
+    "Always place a bucket underneath, keep washers in exact orientation, and tighten plastic slip-joint nuts firmly by hand.",
+    "Verify the refitted trap with a full basin release and a dry tissue wipe around every joint."
+  ],
+  "exercise": {
+    "title": "Inspect your sink trap and practise a safe dry check",
+    "steps": [
+      "Open the cabinet under your kitchen or bathroom sink with a torch and identify whether it uses a U-shaped P-trap or a cylindrical bottle trap.",
+      "Locate the vertical tailpiece, the slip-joint nuts (or bottle-trap bottom cup), the horizontal wall drain arm, and any appliance hose spigot.",
+      "Place a bucket beneath the trap, run the tap for half a minute, then wipe dry tissue paper slowly around every joint to verify there are no slow hidden drips.",
+      "If your sink is currently draining slowly and no drain chemicals have been used, follow the ordered steps with gloves and a bucket to unscrew, rinse, refit, and leak-test the trap."
+    ],
+    "doneWhen": "You have identified your trap type and every slip-joint location, confirmed whether any joint weeps under flow, and (if needed) safely cleaned and leak-tested the trap.",
+    "safety": [
+      "Never open a trap if caustic drain cleaner was recently poured into the sink.",
+      "Wear household rubber gloves and eye protection when rinsing drain sludge.",
+      "Keep electrical plugs or under-sink power adapters well clear of your bucket and work area."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why must you always place a bucket directly beneath a sink P-trap before loosening its nuts—even when the sink bowl above looks empty?",
+      "options": [
+        "Because the clean water supply pipe feeds directly into the trap",
+        "Because the curved bend of the trap permanently holds a pocket of standing water as an odour seal",
+        "Because the wall drain pipe is kept under high pressure",
+        "Because plastic slip-joint nuts shatter when dry"
+      ],
+      "answer": 1,
+      "explanation": "A working trap always retains water inside its lower bend to block sewer gases, and that water empties immediately when the bend is loosened."
+    },
+    {
+      "id": "q2",
+      "question": "What is a major risk of pouring caustic chemical drain opener into a completely blocked plastic sink drain?",
+      "options": [
+        "It freezes the water inside the trap",
+        "It turns plastic drain pipes into copper",
+        "Heat and harsh chemicals can warp plastic pipes or seals and leave hazardous caustic fluid trapped if the clog does not clear",
+        "It raises water pressure in the cold tap"
+      ],
+      "answer": 2,
+      "explanation": "Caustic cleaners generate heat that damages plastic traps and seals, and if the blockage remains you are left with dangerous chemical liquid above the trap."
+    },
+    {
+      "id": "q3",
+      "question": "How tightly should plastic slip-joint nuts on a household P-trap normally be tightened?",
+      "options": [
+        "Firmly by hand so the bevelled washer seals cleanly without cracking the plastic threads",
+        "As hard as possible with a long steel pipe wrench",
+        "Wrapped in thick layers of PTFE thread tape and left finger-loose",
+        "Glued permanently with PVC solvent cement"
+      ],
+      "answer": 0,
+      "explanation": "Plastic slip-joint nuts are designed to seal firmly by hand; heavy wrenches crack collars and strip plastic threads."
+    },
+    {
+      "id": "q4",
+      "question": "After cleaning and refitting a P-trap, what is the best way to test that every joint is truly watertight?",
+      "options": [
+        "Drip a single drop of water from the tap and walk away",
+        "Listen closely to the wall pipe with the tap turned off",
+        "Wrap a damp cloth around the trap overnight",
+        "Fill the basin partway, pull the plug to send a full surge through the trap, and wipe every seam with dry tissue paper"
+      ],
+      "answer": 3,
+      "explanation": "A full basin surge fills the entire trap bore and immediately reveals any weep on dry tissue paper."
+    },
+    {
+      "id": "q5",
+      "question": "You unscrew and clean the entire sink trap, finding it almost clear, yet water still backs up quickly when you drain the basin. Where is the blockage most likely located?",
+      "options": [
+        "Inside the tap aerator",
+        "Further downstream inside the horizontal wall branch drain pipe",
+        "Inside the under-sink angle valve",
+        "Inside the roof water tank"
+      ],
+      "answer": 1,
+      "explanation": "When the trap itself is clear yet drainage still backs up, the obstruction sits downstream beyond the trap in the wall branch line."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.ar.json
new file mode 100644
index 0000000..3ac180c
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.ar.json
@@ -0,0 +1,179 @@
+{
+  "minutes": 13,
+  "recap": "في دروس سابقة تتبعت وصول خطي الماء البارد والساخن منفصلين إلى التركيبات وتعلّمت تنظيف مصفاة فوهة الصنبور المسدودة. وتعرف أيضًا ضرورة إغلاق محابس العزل قبل فك أي جزء من الخلاط.",
+  "objectiveBlocks": [0, 1, 6],
+  "intro": "تبدو الصنابير والخلاطات متشابهة من بعيد، لكن الآلية الموجودة أسفل المقبض تختلف اختلافًا كبيرًا. فالصنبور التقليدي يغلق بجلدة مطاطية لينة، والخلاط الحديث ذو الذراع الواحد يعتمد على قرصين سيراميكيين دقيقين، بينما يوازن الخلاط الترموستاتي حرارة الدش تلقائيًا. معرفة نوع الآلية لديك تمكّنك من تشخيص التسرب بدقة قبل فك أي برغي.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "التمييز بين الصنبور التقليدي وصنبور ربع الدورة والخلاط السيراميكي",
+      "body": "يمكنك تمييز معظم الصنابير بمجرد ملاحظة حركة المقبض. فالصنبور التقليدي ذو الجلدة يحتوي على مقبض منفصل للبارد أو الساخن يدور عدة دورات كاملة للفتح والإغلاق؛ ومع إحكام إغلاقه تشعر بضغط الجلدة المطاطية على مقعد نحاسي داخلي، ومع الوقت تتسطح الجلدة وتحتاج شدًا أقوى لإيقاف التنقيط.\n\nأما الصنبور المزدوج ربع الدورة فيشبهه من الخارج، لكن كل مقبض يدور بسلاسة ربع دورة فقط من الإغلاق التام إلى الفتح التام حتى يقف عند مصد ميكانيكي واضح، إذ يحتوي داخله على قلب سيراميكي صغير بدل الجلدة المطاطية. بينما يجمع الخلاط ذو الذراع الواحد التحكم بالتدفق والحرارة في مقبض واحد—فالرفع يفتح الماء والتحريك يمينًا ويسارًا يمزج البارد بالساخن—ويتحكم به قلب سيراميكي أسطواني محكم أسفل الذراع مباشرة."
+    },
+    {
+      "type": "text",
+      "heading": "قراءة موضع التسرب لتحديد القطعة الداخلية التالفة",
+      "body": "يدل موضع خروج الماء على الخلاط بسرعة على الحشية أو القطعة المتآكلة داخله. فالتنقيط المستمر من فوهة الصنبور بينما المقبض مغلق تمامًا يشير إلى فشل سطح الإغلاق الرئيسي: جلدة مطاطية تالفة (أو مقعد نحاسي متآكل) في الصنبور التقليدي، أو خدش في قرصي السيراميك داخل قلب ربع الدورة أو قلب الخلاط.\n\nأما ترشح الماء حول قاعدة المقبض أو أسفل الطوق اللامع أثناء فتح الصنبور فيشير غالبًا إلى تآكل حلقات العمود المطاطية أو ارتخاء صامولة تثبيت القلب لا إلى سطح الإغلاق الرئيسي. وفي خلاطات المطبخ ذات العنق الدوار الطويل، فإن تسرب الماء حول مفصل دوران العنق ينتج شبه دائمًا عن تيبس الحلقات المطاطية داخل محور الدوران. وأخيرًا، فإن التنقيط أسفل سطح المجلى يشير إلى وصلات الخراطيم المرنة أو حشية التثبيت لا إلى قلب الخلاط."
+    },
+    {
+      "type": "order",
+      "heading": "فحص خلاط غير مألوف قبل شراء أي قطعة غيار",
+      "items": [
+        "جفّف جسم الخلاط بالكامل بقطعة قماش نظيفة وراقبه عن قرب والمقبض مغلق ثم وهو مفتوح لتحديد مصدر التسرب بدقة.",
+        "حرّك المقبض برفق لتصنيف الآلية: مقبض متعدد الدورات، أم مقبضان بربع دورة واضحة، أم ذراع واحد سيراميكي، أم خلاط دش ترموستاتي بمقبضين.",
+        "ابحث عن شعار أو اسم الشركة المصنّعة المحفور على واجهة الخلاط أو جانبه والتقط صورة واضحة للخلاط كاملًا.",
+        "تحقق من وجود غطاء بلاستيكي صغير أحمر وأزرق على عنق الذراع (يخفي برغي تثبيت سداسيًا) أو زر تزييني أعلى المقبض لتعرف طريقة فكه لاحقًا.",
+        "راجع كتيّب الخلاط أو خطط لإغلاق المحابس وأخذ القلب أو الجلدة القديمة إلى المتجر بدل التخمين من الشكل الخارجي فقط."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "لا تحاول أبدًا إجبار ذراع خلاط سيراميكي أو مقبض ربع دورة على الدوران بعد مصدّه الميكانيكي الواضح؛ فالقوة الزائدة لن توقف تنقيط القرص السيراميكي بل قد تكسر ساق القلب البلاستيكية أو تتلف مسننات النحاس."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "تجفيف الخلاط تمامًا أولًا للتمييز بين تنقيط الفوهة وترشح قاعدة المقبض أو عنق الدوران.",
+        "الاعتماد على حركة المقبض (دورات متعددة مقابل ربع دورة مقابل رفع وتحريك) لتحديد عائلة الصمام الداخلي.",
+        "تسجيل اسم الشركة المصنّعة وأخذ القطعة الداخلية القديمة إلى المورّد عند طلب البديل."
+      ],
+      "bad": [
+        "شد صنبور الجلدة المقطّر بقوة متزايدة حتى يتلف العمود النحاسي أو المقعد الداخلي.",
+        "شراء قلب سيراميكي عشوائي دون مطابقة القطر وشكل القاعدة ومواقع دبابيس التثبيت.",
+        "الخلط بين تسرب خرطوم مرن أسفل المغسلة وبين عطل في قلب الخلاط بالأعلى."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "الأجزاء الرئيسية داخل خلاط سيراميكي بذراع واحد",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "lever", "label": "مقبض الذراع الواحد", "shape": "box", "note": "مثبت ببرغي سداسي صغير مخفي" },
+          { "id": "dome", "label": "غطاء الكروم التزييني", "shape": "ring", "note": "يُفك بلطف باليد" },
+          { "id": "retainer", "label": "صامولة التثبيت النحاسية", "shape": "bolt", "note": "تثبّت القلب بإحكام داخل الجسم" },
+          { "id": "cartridge", "label": "القلب السيراميكي للخلاط", "shape": "cylinder", "note": "يتحكم بالتدفق والخلط معًا" },
+          { "id": "body", "label": "جسم الخلاط وحشيات القاعدة", "shape": "pipe", "note": "يوجّه خطي البارد والساخن" }
+        ],
+        "notes": {
+          "lever": "ابحث عن زر صغير يغطي البرغي.",
+          "cartridge": "يضم قرصين سيراميكيين منزلقين بدقة.",
+          "body": "طابق دائمًا دبابيس المحاذاة السفلية."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "كيف يحمي خلاط الدش الترموستاتي من الحرق المفاجئ",
+      "body": "تستخدم كثير من الحمامات الحديثة خلاط دش ترموستاتيًا—ظاهرًا أو مخفيًا—بمفتاحين مستقلين: أحدهما يتحكم بقوة التدفق، والآخر يثبت درجة حرارة مريحة مع زر أمان يمنع رفع الحرارة عن طريق الخطأ. ويوجد داخل طرف الحرارة عنصر شمعي حساس للحرارة متصل بصمام منزلق.\n\nإذا سحب أحدهم طرد المرحاض في الطابق السفلي وانخفض ضغط الماء البارد فجأة، يشعر العنصر الشمعي بارتفاع الحرارة خلال لحظة فيحرّك الصمام لتقليل دخول الماء الساخن، فتبقى حرارة الدش ثابتة ومريحة. وتعتمد الخلاطات الترموستاتية أيضًا على صمامات عدم رجوع ومصافي شبكية دقيقة عند مدخلي البارد والساخن لمنع اختلاط الخطين. ولأن التكلس قد يعيق حركة العنصر الشمعي مع الوقت، فإن معرفتك بكون الخلاط ترموستاتيًا تجعلك تتبع إرشادات المعايرة في كتيّبه بدل التعامل معه كخلاط عادي."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "الصنبور التقليدي بالجلدة",
+          "original": "Compression faucet",
+          "meaning": "صنبور يدور عدة دورات ويوقف الماء بضغط حشية مطاطية لينة على مقعد معدني داخلي."
+        },
+        {
+          "term": "القلب السيراميكي للخلاط",
+          "original": "Ceramic disc cartridge",
+          "meaning": "وحدة مغلقة قابلة للاستبدال تحتوي على قرصين سيراميكيين مصقولين يتحكمان بالتدفق والخلط."
+        },
+        {
+          "term": "برغي التثبيت المخفي",
+          "original": "Hex set screw",
+          "meaning": "برغي صغير بلا رأس خلف الغطاء الأحمر والأزرق يثبّت ذراع الخلاط على عمود القلب."
+        },
+        {
+          "term": "الخلاط الترموستاتي",
+          "original": "Thermostatic mixing valve",
+          "meaning": "خلاط دش مزوّد بعنصر شمعي حساس للحرارة يحافظ تلقائيًا على ثبات حرارة الماء الخارج."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "حركة المقبض تحدد عائلة الصمام: الدورات المتعددة تعني جلدة مطاطية، وربع الدورة الواضحة تعني قلبًا سيراميكيًا ثنائيًا، والذراع الواحد يعني قلب خلاط سيراميكي.",
+    "موضع التسرب يحصر العطل: تنقيط الفوهة يشير إلى سطح الإغلاق الرئيسي، بينما ترشح قاعدة المقبض أو عنق الدوران يشير إلى الحلقات المطاطية.",
+    "لا تجبر مقبض خلاط سيراميكي على تجاوز مصدّه الميكانيكي لأن القوة الزائدة تكسر الأجزاء الداخلية.",
+    "تستخدم خلاطات الدش الترموستاتية عنصرًا شمعيًا وصمامات عدم رجوع لتثبيت الحرارة عند تغيّر ضغط الشبكة."
+  ],
+  "exercise": {
+    "title": "تصنيف جميع الصنابير وخلاطات الدش في منزلك",
+    "steps": [
+      "تجول في المطبخ والحمامات واختبر حركة مقبض كل صنبور برفق دون فك أي قطعة.",
+      "صنّف كل تركيبة كصنبور تقليدي متعدد الدورات، أو صنبور مزدوج ربع دورة، أو خلاط سيراميكي بذراع واحد، أو خلاط دش ترموستاتي.",
+      "تفحص أحد الخلاطات ذات الذراع الواحد عن قرب لتحديد مكان الزر الصغير الأحمر والأزرق (أو الفتحة السفلية) حيث يختبئ برغي التثبيت، وسجل اسم العلامة التجارية إن ظهر.",
+      "جفّف جسم كل خلاط وراقب ما إذا كانت أي فوهة تقطّر عند الإغلاق أو أي عنق دوار يرشح أثناء التشغيل."
+    ],
+    "doneWhen": "يكون لديك جدول بسيط يوثق عائلة الصمام واسم العلامة التجارية (إن وُجد) وحالة التسرب لكل صنبور وخلاط دش في منزلك.",
+    "safety": [
+      "أبقِ هذا التمرين بصريًا وغير جراحي؛ لا تنزع الأزرار ولا تفك صواميل التثبيت ما دامت محابس التغذية مفتوحة.",
+      "افتح صنابير الماء الساخن بحذر لتجنب الحرق أثناء مراقبة حشيات العنق الدوار أو المقبض.",
+      "جفّف أرضية الحمام فورًا بعد فحص خلاطات الدش منعًا للانزلاق."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "يبقى خلاط مطبخ بذراع واحد جافًا تمامًا عند فوهته حين يكون مغلقًا، لكن الماء يرشح حول حلقة دوران العنق الطويل كلما فُتح الصنبور. أي جزء هو الأرجح تلفه؟",
+      "options": [
+        "حشية السيفون أسفل المجلى",
+        "الحلقات المطاطية (O-rings) التي تعزل محور دوران عنق الخلاط",
+        "صمام عوامة خزان السطح",
+        "المحبس الرئيسي للمبنى"
+      ],
+      "answer": 1,
+      "explanation": "الرشح المحصور حول مفصل دوران العنق أثناء التشغيل فقط يدل مباشرة على تآكل حلقات عنق الدوران لا على سطح الإغلاق."
+    },
+    {
+      "id": "q2",
+      "question": "كيف تميّز الصنبور التقليدي بالجلدة عن صنبور ربع الدورة السيراميكي قبل فك أي مقبض؟",
+      "options": [
+        "الصنابير التقليدية مصنوعة من البلاستيك دائمًا",
+        "صنابير ربع الدورة لا تتصل بالماء الساخن",
+        "الصنبور التقليدي يدور عدة دورات كاملة حتى توقف لين، بينما يتوقف صنبور ربع الدورة بوضوح عند مصد محدد بعد ربع دورة",
+        "الصنابير التقليدية لا تحتوي على مصفيات فوهة"
+      ],
+      "answer": 2,
+      "explanation": "طول حركة المقبض وإحساس التوقف يميزان بوضوح بين عمود الجلدة متعدد الدورات وقلب القرص السيراميكي ربع الدورة."
+    },
+    {
+      "id": "q3",
+      "question": "ما الوظيفة الأساسية للعنصر الشمعي الحساس داخل خلاط الدش الترموستاتي؟",
+      "options": [
+        "ضبط مزيج الماء الساخن والبارد تلقائيًا للحفاظ على ثبات حرارة الدش عند تغيّر ضغط المياه في المنزل",
+        "تسخين الماء البارد كهربائيًا داخل جسم الخلاط",
+        "تشحيم مسننات خرطوم الدش",
+        "رفع ضغط المياه العام في المنزل"
+      ],
+      "answer": 0,
+      "explanation": "يتمدد العنصر الشمعي أو ينكمش بسرعة استجابة لتغير الحرارة فيحرك الصمام الداخلي لمنع الحرق المفاجئ أو البرودة المفاجئة."
+    },
+    {
+      "id": "q4",
+      "question": "استمر خلاط سيراميكي بذراع واحد في التنقيط من الفوهة رغم إنزال الذراع بالكامل. ما التصرف الذي يجب تجنبه؟",
+      "options": [
+        "إغلاق محابس الزاوية أسفل المغسلة",
+        "البحث عن اسم العلامة التجارية والتخطيط لفحص القلب السيراميكي أو تبديله",
+        "وضع وعاء صغير أسفل الفوهة مؤقتًا ريثما تتوفر القطعة البديلة",
+        "الضغط على الذراع بقوة أكبر لتجاوز مصدّه الميكانيكي بغرض إيقاف التنقيط"
+      ],
+      "answer": 3,
+      "explanation": "القرصان السيراميكيان يُحكمان بالاستواء لا بالقوة الزائدة، والضغط العنيف قد يكسر ساق القلب دون إيقاف التسرب."
+    },
+    {
+      "id": "q5",
+      "question": "أين يختبئ عادةً البرغي السداسي الصغير الذي يثبّت مقبض الخلاط ذي الذراع الواحد على عمود القلب؟",
+      "options": [
+        "داخل شبكة مصفاة الفوهة",
+        "خلف زر بلاستيكي صغير أحمر وأزرق على واجهة عنق المقبض أو أسفله",
+        "داخل سيفون الصرف أسفل الحوض",
+        "في أسفل خرطوم التغذية المجدول"
+      ],
+      "answer": 1,
+      "explanation": "تخفي معظم مقابض الذراع الواحد برغي التثبيت خلف غطاء صغير ملوّن يوضح اتجاه البارد والساخن."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json
new file mode 100644
index 0000000..c6d8232
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-faucet-types-anatomy.en.json
@@ -0,0 +1,179 @@
+{
+  "minutes": 13,
+  "recap": "In earlier lessons you traced how separate cold and hot supply lines reach household fixtures and how to clean a clogged spout aerator. You also know to isolate supply valves before dismantling any tap component.",
+  "objectiveBlocks": [0, 1, 6],
+  "intro": "Taps and mixers look deceptively similar from across a room, yet what sits underneath the handle varies enormously. A traditional screw-down tap seals with a soft rubber washer, a modern single-lever mixer uses precision ceramic plates, and a thermostatic shower valve balances temperatures automatically. Knowing which mechanism you have lets you diagnose leaks accurately before loosening a single screw.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Telling compression, quarter-turn, and ceramic mixer taps apart",
+      "body": "You can identify most taps simply by how the handle moves. A traditional compression tap has a separate hot or cold knob that rotates several full turns to open and close; as you twist it shut, you feel a soft rubber seat washer pressing steadily against a brass ring inside the body. Over time that rubber flattens and requires harder turning to stop dripping.\n\nA dual-handle quarter-turn tap looks similar from a distance, but each handle turns crisply through just a quarter-turn from fully closed to fully open against a firm mechanical stop. Inside sits a compact ceramic-disc headwork valve instead of a rubber seat washer. A single-lever mixer combines both flow and temperature in one handle—lifting opens flow and swinging left or right mixes hot and cold—controlled by a sealed cylindrical ceramic cartridge sitting directly beneath the lever."
+    },
+    {
+      "type": "text",
+      "heading": "Reading leak locations to pinpoint the worn internal part",
+      "body": "Where water escapes on a tap tells you almost immediately which internal seal has failed. A steady drip directly from the spout tip while the handle is fully closed points to the main shut-off seal: a worn rubber seat washer (or pitted brass valve seat) in a compression tap, or scratched ceramic discs inside a quarter-turn headwork or mixer cartridge.\n\nBy contrast, water weeping around the handle base or beneath the chrome trim collar while the tap is running usually signals worn stem O-rings or a loose cartridge retaining nut rather than the main shut-off face. On kitchen mixers with a tall swivelling spout, water oozing around the swivel joint where the spout meets the base almost always comes from hardened rubber O-rings tucked around the swivel barrel. Finally, water dripping underneath the sink counter points to the flexible supply hose seals or the mounting gasket rather than the internal valve."
+    },
+    {
+      "type": "order",
+      "heading": "Inspecting an unfamiliar tap before buying any spare part",
+      "items": [
+        "Wipe the entire tap dry with a clean cloth and watch closely both with the handle closed and with the handle open to locate the exact origin of the leak.",
+        "Operate the handle gently to classify the mechanism: multi-turn compression knob, crisp quarter-turn twin handle, single-lever mixer, or dual-dial thermostatic shower bar.",
+        "Look for a manufacturer brand logo laser-etched on the front or side of the body and photograph the whole tap clearly.",
+        "Check for a tiny plastic red-and-blue cap on the lever neck (hiding a hex grub screw) or a decorative button on top of a twin-handle knob so you know how the handle comes off later.",
+        "Consult the tap manual or plan to isolate the valves and carry the worn cartridge or washer to the supplier rather than guessing from exterior photos alone."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Never try to force a single-lever mixer or quarter-turn tap handle past its crisp built-in stop—cranking harder will not stop a ceramic disc drip and can snap the plastic cartridge stem or shear the brass splines."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Dry the tap completely first so you can tell a spout drip from a handle-collar weep or spout-swivel O-ring leak.",
+        "Use the handle motion (multi-turn versus quarter-turn versus lift-and-turn) to identify the internal valve family.",
+        "Record the brand logo and take the old internal part to the plumbing counter when ordering replacements."
+      ],
+      "bad": [
+        "Cranking a dripping compression tap harder and harder until the brass spindle or internal seat is damaged.",
+        "Buying a generic ceramic cartridge without verifying diameter, leg pattern, and locating-pin spacing.",
+        "Mistaking a dripping flexible supply hose beneath the sink for a faulty mixer cartridge above."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "Main parts inside a single-lever ceramic mixer",
+      "spec": {
+        "type": "assembly",
+        "axis": "vertical",
+        "parts": [
+          { "id": "lever", "label": "Single-lever handle", "shape": "box", "note": "Held by tiny hidden grub screw" },
+          { "id": "dome", "label": "Decorative chrome dome", "shape": "ring", "note": "Unscrews gently by hand" },
+          { "id": "retainer", "label": "Brass retaining nut", "shape": "bolt", "note": "Holds cartridge firmly in body" },
+          { "id": "cartridge", "label": "Ceramic mixer cartridge", "shape": "cylinder", "note": "Controls both flow and mix" },
+          { "id": "body", "label": "Tap body and base seals", "shape": "pipe", "note": "Channels hot and cold feeds" }
+        ],
+        "notes": {
+          "lever": "Look for a small cap covering the screw.",
+          "cartridge": "Contains smooth sliding ceramic plates.",
+          "body": "Always match cartridge locating pins."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "How thermostatic shower mixers protect against sudden scalds",
+      "body": "Many modern showers use a thermostatic bar or concealed mixer with two separate controls: one dial adjusts water flow, while the other sets a steady target temperature—often with an override safety button that prevents accidental scalding. Inside the temperature end sits a heat-sensitive wax element connected to a sliding spool.\n\nIf someone flushes a toilet downstairs and cold pressure drops suddenly, the wax element senses the hotter water within a moment and shifts the spool to throttle back the hot inlet, keeping shower temperature comfortable and steady. Thermostatic mixers also rely on tiny built-in non-return check valves and mesh filters at their hot and cold inlets so hot water cannot push backward into the cold pipe. Because hard-water scale can gum up that delicate wax capsule over time, knowing whether your shower is thermostatic helps you follow the manufacturer calibration guidance rather than treating it like a plain mixer."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Compression tap",
+          "original": "Compression faucet",
+          "meaning": "A traditional multi-turn tap that stops water by screwing a soft rubber seat washer down onto a metal seat."
+        },
+        {
+          "term": "Ceramic mixer cartridge",
+          "original": "Ceramic disc cartridge",
+          "meaning": "A sealed replaceable module with precision-lapped ceramic plates that slide across each other to control flow and mix."
+        },
+        {
+          "term": "Grub screw",
+          "original": "Hex set screw",
+          "meaning": "A tiny headless socket screw tucked behind a red-and-blue cap that locks a mixer lever onto the cartridge stem."
+        },
+        {
+          "term": "Thermostatic valve",
+          "original": "Thermostatic mixing valve",
+          "meaning": "A shower mixer containing a temperature-sensitive wax element that automatically holds outlet water temperature steady."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Handle motion identifies the valve family: multi-turn equals rubber washer, crisp quarter-turn equals ceramic headwork, lift-and-swing equals ceramic cartridge.",
+    "Leak location narrows the fault: spout drips indicate main shut-off seals, while handle-base or swivel-spout weeps point to O-rings.",
+    "Never force a dripping ceramic tap handle past its stop—excess force snaps internal stems.",
+    "Thermostatic shower valves use a wax element and inlet check valves to keep temperature steady when pressure shifts."
+  ],
+  "exercise": {
+    "title": "Classify every tap and shower mixer in your home",
+    "steps": [
+      "Walk through your kitchen, bathrooms, and utility areas and test how each tap handle moves without taking anything apart.",
+      "Classify each fixture as a multi-turn compression tap, a dual-handle quarter-turn tap, a single-lever ceramic mixer, or a thermostatic shower valve.",
+      "Inspect one single-lever mixer closely to spot the small red-and-blue index cap (or concealed hole) where the handle retaining screw sits, and note any etched brand name.",
+      "Dry the body of each tap and check whether any spout drips when closed or any swivel joint weeps while running."
+    ],
+    "doneWhen": "You have a simple inventory listing the valve family, brand marking (if visible), and leak status of every tap and shower mixer in your home.",
+    "safety": [
+      "Keep this exercise non-invasive; do not pry off index caps or loosen retaining nuts while water supply valves remain open.",
+      "Run hot taps cautiously so you do not scald your hand while observing swivel-spout or handle seals.",
+      "Wipe wet bathroom floors promptly after inspecting shower mixers."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "A kitchen single-lever mixer stays completely dry at the spout tip when closed, but water oozes around the ring where the tall spout swivels whenever the tap is running. Which component is most likely worn?",
+      "options": [
+        "The under-sink P-trap washer",
+        "The rubber O-rings sealing the swivelling spout barrel",
+        "The roof storage tank float valve",
+        "The main building shut-off valve"
+      ],
+      "answer": 1,
+      "explanation": "A leak only at the swivelling collar while running points directly to worn swivel-spout O-rings rather than the shut-off seal."
+    },
+    {
+      "id": "q2",
+      "question": "How can you tell a traditional compression tap apart from a ceramic quarter-turn tap before taking either handle off?",
+      "options": [
+        "Compression taps are always made of plastic",
+        "Quarter-turn taps have no hot-water connection",
+        "A compression tap turns multiple full rotations to a soft rubber stop, whereas a ceramic quarter-turn tap stops crisply after a quarter-turn",
+        "Compression taps never have aerators"
+      ],
+      "answer": 2,
+      "explanation": "Handle travel and feel distinguish multi-turn rubber-washer spindles from crisp quarter-turn ceramic-disc headworks."
+    },
+    {
+      "id": "q3",
+      "question": "What is the main purpose of the wax sensing element inside a thermostatic shower mixer?",
+      "options": [
+        "To adjust the mix of hot and cold water automatically so shower temperature stays steady if household pressure changes",
+        "To heat cold water electrically inside the shower bar",
+        "To lubricate the shower hose threads",
+        "To increase overall water pressure in the house"
+      ],
+      "answer": 0,
+      "explanation": "The thermal wax element expands or contracts rapidly with water temperature, shifting an internal spool to prevent sudden scalds or cold blasts."
+    },
+    {
+      "id": "q4",
+      "question": "A single-lever ceramic mixer continues to drip steadily from the spout even when pushed firmly all the way down. What should you NOT do?",
+      "options": [
+        "Turn off the local angle valves beneath the sink",
+        "Check for a brand logo and plan to inspect or replace the cartridge",
+        "Place a small bowl underneath temporarily while sourcing a spare part",
+        "Force the lever down harder past its built-in mechanical stop to stop the drip"
+      ],
+      "answer": 3,
+      "explanation": "Ceramic plates seal by flatness, not crushing force; leaning hard on the lever can snap the cartridge stem without stopping the drip."
+    },
+    {
+      "id": "q5",
+      "question": "Where is the tiny hex grub screw that holds a single-lever mixer handle onto the cartridge stem usually concealed?",
+      "options": [
+        "Inside the spout aerator screen",
+        "Behind a small pop-out red-and-blue temperature cap on the front or underside of the handle",
+        "Inside the under-sink P-trap",
+        "At the bottom of the braided supply hose"
+      ],
+      "answer": 1,
+      "explanation": "Most single-lever handles hide their retaining grub screw behind a small colour-coded hot/cold button on the handle neck."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.ar.json
new file mode 100644
index 0000000..a0026bf
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.ar.json
@@ -0,0 +1,185 @@
+{
+  "minutes": 13,
+  "recap": "في الدرس السابق تعلّمت كيف تولّد خزانات السطح ضغطًا بالجاذبية بينما تعتمد الخزانات الأرضية على مضخة لرفع الماء إلى الطوابق العليا. وحدّدت أيضًا فتحات الدخول والخروج والفائض والتفريغ على الخزان المنزلي.",
+  "objectiveBlocks": [0, 1, 6],
+  "intro": "تضيف كثير من المنازل عنصرين مهمين إلى شبكة التغذية: مضخة تقوية منزلية لتعزيز تدفق الجاذبية أو ضعف الشبكة، وفلاتر مياه لالتقاط الرمال وطعم الكلور والأملاح الزائدة. معرفة وظيفة كل جهاز—ومواقع محابس عزله ونقاط فصل الكهرباء عنه—تتيح لك مراقبتهما بأمان وتخطيط صيانة الفلاتر بثقة.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "لماذا تستخدم المنازل مضخات التقوية المنزلية",
+      "body": "عندما يقع الحمام أسفل خزان السطح مباشرة، أو عندما يغذي خزان أرضي طابقًا علويًا، لا تكفي الجاذبية وحدها عادةً لتوفير ضغط مناسب لدش مريح أو لتشغيل مفتاح تدفق سخان فوري أو صمام دخول غسالة. لذلك تُركّب مضخة التقوية المنزلية على خط خروج الخزان لتدير مروحة داخلية ترفع ضغط الخط بسلاسة كلما فُتح صنبور.\n\nوتقترن معظم المضخات المنزلية الحديثة بوحدة تحكم تلقائية: إما متحكم تدفق وضغط إلكتروني يستشعر حركة الماء ويضم حماية من التشغيل الجاف إذا فرغ الخزان، وإما مفتاح ضغط تقليدي متصل بخزان تمدد أسطواني صغير. يحتفظ خزان التمدد هذا بكمية صغيرة من الماء المضغوط خلف بالون مطاطي داخلي حتى لا تعمل المضخة وتتوقف بسرعة مع كل استخدام قصير."
+    },
+    {
+      "type": "text",
+      "heading": "فلتر الرواسب المركزي مقابل فلتر مياه الشرب أسفل المجلى",
+      "body": "تؤدي فلاتر المياه المنزلية وظيفتين مختلفتين بحسب موقع تركيبها. فالفلتر المركزي الأولي للرواسب يُركّب على خط التغذية الرئيسي الداخل للمنزل (أو بعد خزان المياه مباشرة) داخل وعاء متين شفاف أو معتم، وتلتقط شمعته الخشنة الرمل وقشور الصدأ والطمي قبل أن تخدش قلوب الخلاطات السيراميكية أو تسد رؤوس الدش أو تعيق صمامات المراحيض.\n\nأما فلتر مياه الشرب عند نقطة الاستخدام فيركّب مباشرة أسفل مجلى المطبخ ويغذي صنبور شرب نحيفًا مخصصًا على السطح. وتجمع الوحدات البسيطة ذات المرحلتين أو الثلاث مراحل بين شمعة قطنية دقيقة للرواسب وشمعات كربون نشط تقلل طعم ورائحة الكلور. بينما تضيف وحدات التناضح العكسي (RO) الأعمق غشاءً شبه نفاذ وخزانًا صغيرًا مضغوطًا وأنبوب تصريف رفيعًا متصلًا بسيفون المجلى لطرد الأملاح المرفوضة."
+    },
+    {
+      "type": "order",
+      "heading": "توثيق المحابس ونقاط فصل الكهرباء حول المضخات والفلاتر",
+      "items": [
+        "تتبع خط الخروج من خزان المياه أو مدخل الشبكة لتحديد موقع أي مضخة تقوية أو وعاء فلتر مركزي أو وحدة تنقية شرب أسفل المجلى.",
+        "حدّد محابس العزل قبل وبعد المضخة أو الفلتر المركزي (وأي خط التفاف إن وجد) حتى يمكن إغلاق الماء بنظافة عند الصيانة المستقبلية.",
+        "حدّد القابس الكهربائي المخصص أو مفتاح العزل أو القاطع المسمّى الذي يغذي المضخة—أو مضخة فلتر التناضح العكسي أسفل المجلى—وتأكد من وجوده في موضع جاف وبعيد عن الرذاذ.",
+        "لاحظ إن كان هناك مقياس ضغط على متحكم المضخة أو الخط، واقرأ موضع إبرته الساكنة مع إغلاق كل الصنابير دون العبث بأي برغي ضبط.",
+        "صوّر لوحة بيانات المضخة وملصق مقاس الشمعات على كل وعاء فلتر لتتوفر لديك المراجع الدقيقة عند طلب حشيات أو شمعات بديلة."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "تجمع مضخات التقوية المنزلية بين كهرباء الشبكة والماء المضغوط. لا تلمس أبدًا جسم مضخة مبللًا أو سلكًا رطبًا أو علبة توصيل كهربائية أثناء اتصال الكهرباء، ولا تركّب مضخة سحب مباشرة على خط الشارع العام في المناطق التي تمنع فيها أنظمة المياه ذلك."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "تركيب محابس عزل وشدّات وصلية قابلة للفك على جانبي مضخة التقوية والفلتر المركزي.",
+        "وضع ملصق تاريخ واضح على كل وعاء فلتر يبيّن موعد آخر تبديل للشمعة.",
+        "حماية المضخات الخارجية من المطر المباشر والشمس الحارقة بغطاء مهوّى مقاوم للرذاذ."
+      ],
+      "bad": [
+        "تشغيل مضخة تقوية جافة بعد فراغ الخزان دون حماية تشغيل جاف مما يحرق الحشية الميكانيكية.",
+        "ترك شمعات فلتر الشرب دون تبديل حتى يكاد التدفق يتوقف أو يتغير الطعم والرائحة.",
+        "ترك وعاء فلتر أو شدّة مضخة يقطّر فوق مقبس كهربائي أو وصلة كهرباء أسفل المجلى."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "ترابط الخزان والفلتر الأولي والمضخة وفلتر الشرب",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "tank", "label": "خزان تخزين المياه", "kind": "source" },
+          { "id": "prefilter", "label": "فلتر الرواسب المركزي", "kind": "part" },
+          { "id": "pump", "label": "مضخة التقوية والمتحكم", "kind": "control" },
+          { "id": "home", "label": "الدش والصنابير", "kind": "outlet" },
+          { "id": "sinkfilter", "label": "وحدة تنقية أسفل المجلى", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "tank", "to": "prefilter", "kind": "water" },
+          { "from": "prefilter", "to": "pump", "kind": "water" },
+          { "from": "pump", "to": "home", "kind": "water" },
+          { "from": "pump", "to": "sinkfilter", "kind": "water" }
+        ],
+        "notes": {
+          "prefilter": "يحجز الرمال قبل وصولها إلى حشيات المضخة.",
+          "pump": "يرفع الضغط تلقائيًا عند فتح أي صنبور.",
+          "sinkfilter": "ينقّي مياه الشرب عند صنبور المطبخ."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "التمييز بين العناية البسيطة وأعمال الفني المختص",
+      "body": "في المستويين المبتدئ والمتوسط، يتمثل دورك الأساسي حول المضخات والفلاتر في العزل النظيف والمراقبة البصرية وتبديل الشمعات في موعدها. فالاستماع لصوت مضخة سليمة—طنين منتظم أثناء فتح الصنبور وتوقف هادئ بعد إغلاقه—يجعل ملاحظة أي خلل لاحق أمرًا سهلًا، مثل التشغيل المتقطع السريع كل بضع ثوانٍ أو صوت الخشونة الناتج عن هواء محبوس.\n\nومتابعة الفلاتر بالوضوح نفسه: تتيح أوعية الرواسب الشفافة رؤية تحوّل الشمعة البيضاء إلى اللون البني بالرواسب، بينما تتبع شمعات مياه الشرب أسفل المجلى الفترة الزمنية الموصى بها في كتيّب المصنّع (لا التخمين بالنظر وحده). أما التمديدات الكهربائية الثابتة للمضخة وتبديل المكثفات وإصلاح المحرك وضبط مفاتيح الضغط عالية الخطورة فتُترك لفني مختص يلتزم بمواصفات الكتيّب."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "مضخة التقوية",
+          "original": "Domestic pressure booster pump",
+          "meaning": "مضخة مياه كهربائية تُركّب بعد الخزان لرفع ضغط الصنابير والدش في المنزل تلقائيًا."
+        },
+        {
+          "term": "فلتر الرواسب المركزي",
+          "original": "Whole-house sediment filter",
+          "meaning": "فلتر بوعاء على خط التغذية الرئيسي يحجز الرمل والصدأ قبل وصولها إلى تركيبات المنزل."
+        },
+        {
+          "term": "شمعة الكربون النشط",
+          "original": "Carbon filter cartridge",
+          "meaning": "شمعة فحمية مسامية في فلاتر الشرب تمتص طعم ورائحة الكلور والشوائب العضوية الدقيقة."
+        },
+        {
+          "term": "حماية التشغيل الجاف",
+          "original": "Dry-run cut-off",
+          "meaning": "ميزة أمان في متحكمات المضخات الحديثة توقف المحرك تلقائيًا إذا فرغ خزان التغذية من الماء."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "تعزز مضخات التقوية تدفق الخزانات والجاذبية لتوفير ضغط منتظم وتعمل تلقائيًا عبر متحكم تدفق أو مفتاح ضغط.",
+    "تحمي فلاتر الرواسب المركزية الخلاطات والأجهزة وحشيات المضخة من الرمل، بينما تنقّي وحدات ما تحت المجلى مياه الشرب.",
+    "وثّق دائمًا مواقع محابس العزل والشدّات الوصلية ونقاط فصل الكهرباء الجافة قبل أي صيانة.",
+    "حافظ على جفاف المقابس الكهربائية واحترم لوائح شبكات المياه المحلية واترك كهرباء المحرك لفني مختص."
+  ],
+  "exercise": {
+    "title": "توثيق منظومة المضخة وفلاتر المياه في منزلك",
+    "steps": [
+      "تحقق مما إذا كان منزلك يضم مضخة تقوية (قرب الخزان أو غرفة الخدمات) أو وعاء فلتر رواسب مركزيًا أو وحدة فلتر شرب أسفل المجلى.",
+      "تتبع وسجّل الموقع الدقيق لكل محبس عزل ولكل قابس كهربائي أو قاطع مرتبط بهذه الأجهزة دون فتح أي وعاء فلتر أو غطاء كهربائي.",
+      "انظر إلى أي وعاء رواسب شفاف أو ملصق تاريخ لمعرفة حالة الشمعة أو موعد آخر تبديل، وصوّر لوحة بيانات المضخة أو طراز الفلتر.",
+      "تفحص الخزائن المحيطة أو الأغطية الخارجية بحثًا عن أي رطوبة أو أسلاك مكشوفة قرب قطرات ماء أو تعرض مباشر للشمس يحتاج ملاحظة وقائية."
+    ],
+    "doneWhen": "تكون قد وثّقت أنواع المضخات والفلاتر في منزلك، وسجّلت نقاط عزل الماء والكهرباء لها، وصوّرت ملصقات الطراز الظاهرة.",
+    "safety": [
+      "أبعد يديك تمامًا عن الأسلاك المبللة وعلب التوصيل الكهربائية للمضخات والمقابس أسفل المجلى.",
+      "لا تفك أوعية الفلاتر المضغوطة ولا تدِر براغي مفتاح الضغط أثناء تمرين التوثيق هذا.",
+      "لا تصعد أبدًا إلى حافة سطح غير آمن لمعاينة مضخة مركّبة في الأعلى."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "لماذا يُركّب فلتر الرواسب المركزي غالبًا على خط التغذية الرئيسي قبل الصنابير والمراحيض ومضخات التقوية؟",
+      "options": [
+        "لتدفئة الماء البارد الداخل قليلًا",
+        "لالتقاط الرمل وقشور الصدأ والطمي قبل أن تخدش قلوب الخلاطات أو تسد المصفيات أو تتلف حشيات المضخة",
+        "للاستغناء عن محابس العزل داخل المنزل",
+        "لرفع ضغط مياه الشارع دون كهرباء"
+      ],
+      "answer": 1,
+      "explanation": "حجز الرواسب عند المدخل يحمي الأقراص السيراميكية وصمامات الأجهزة والحشيات الميكانيكية للمضخة في كامل المبنى."
+    },
+    {
+      "id": "q2",
+      "question": "ما الوظيفة الأساسية لميزة الحماية من التشغيل الجاف في متحكم مضخة التقوية الحديثة؟",
+      "options": [
+        "تجفيف أرضية الحمام تلقائيًا",
+        "زيادة سرعة دوران المضخة أثناء الاستحمام",
+        "إيقاف محرك المضخة تلقائيًا إذا فرغ خزان المياه لمنع تلف الحشية والمحرك بسبب الدوران دون ماء",
+        "تبديل شمعة فلتر الرواسب تلقائيًا"
+      ],
+      "answer": 2,
+      "explanation": "يعمل الماء على تبريد وتشحيم حشية محور المضخة، وتشغيلها جافة يرفع حرارتها سريعًا ويتلف الحشية والمروحة."
+    },
+    {
+      "id": "q3",
+      "question": "كيف يختلف فلتر مياه الشرب أسفل المجلى عن فلتر الرواسب المركزي للمنزل؟",
+      "options": [
+        "يعالج فلتر ما تحت المجلى صنبور الشرب فقط بمراحل أدق كالكربون أو غشاء التناضح العكسي، بينما يحجز الفلتر المركزي الرواسب الخشنة لكامل المنزل",
+        "يتصل فلتر ما تحت المجلى بسيفون الصرف بدل خط التغذية البارد",
+        "يعمل الفلتر المركزي للماء الساخن فقط",
+        "فلاتر ما تحت المجلى لا تحتاج أبدًا إلى تبديل الشمعات"
+      ],
+      "answer": 0,
+      "explanation": "يحمي الفلتر المركزي شبكة السباكة من الشوائب الخشنة، بينما تركز وحدة المطبخ التنقية الدقيقة على مياه الشرب والطبخ."
+    },
+    {
+      "id": "q4",
+      "question": "لماذا تضم تركيبات المضخات الجيدة خزان تمدد صغيرًا مزوّدًا ببالون داخلي بجانب مفتاح الضغط؟",
+      "options": [
+        "لغلي الماء قبل وصوله إلى الصنابير",
+        "لإزالة طعم الكلور من مياه الشرب",
+        "لتخزين مياه صرف الغسالة",
+        "للاحتفاظ بكمية ماء مضغوطة تمنع تشغيل وإيقاف محرك المضخة بسرعة متكررة عند كل استخدام بسيط"
+      ],
+      "answer": 3,
+      "explanation": "يعمل خزان التمدد كوسادة ضغط تمنع التقطيع السريع الذي يرفع حرارة محرك المضخة ونقاط التلامس."
+    },
+    {
+      "id": "q5",
+      "question": "ما قاعدة السلامة الحاسمة إذا لاحظت ماءً يقطّر على وصلة كهرباء لفلتر أسفل المجلى أو علبة توصيل مضخة تقوية؟",
+      "options": [
+        "مسح المقبس الكهربائي بسرعة بقطعة قماش رطبة",
+        "فصل الكهرباء بأمان من القاطع الرئيسي قبل لمس أي جزء مبلل، ثم معالجة التسرب وتعديل موقع المقبس",
+        "لف غلاف بلاستيكي فوق القابس وهو متصل بالكهرباء",
+        "فتح علبة محرك المضخة أثناء تشغيلها للبحث عن شرارات"
+      ],
+      "answer": 1,
+      "explanation": "الماء مع كهرباء الشبكة خطر صعق شديد؛ اعزل القاطع الكهربائي أولًا وأبقِ المقابس جافة ومرتفعة عن الأرضية."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json
new file mode 100644
index 0000000..d29037c
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-filter-pump-overview.en.json
@@ -0,0 +1,185 @@
+{
+  "minutes": 13,
+  "recap": "In the previous lesson you learned how roof storage tanks create gravity head while ground tanks rely on pumps to lift water upstairs. You also mapped the inlet, outlet, overflow, and washout ports on a domestic storage tank.",
+  "objectiveBlocks": [0, 1, 6],
+  "intro": "Many homes add two quiet workhorses to their supply network: a domestic booster pump to strengthen weak gravity or street flow, and water filters to trap grit, chlorine taste, or dissolved minerals. Knowing what each device does—and where its isolation valves and power disconnect sit—lets you monitor them safely and plan routine filter care with confidence.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "Why homes use domestic booster pumps",
+      "body": "When a bathroom sits just below a roof storage tank—or when a ground tank feeds an upper storey—gravity alone rarely delivers enough pressure for a brisk shower, an instantaneous heater flow switch, or a washing machine inlet valve. A domestic booster pump sits on the outlet pipe after the storage tank and spins an internal impeller to raise line pressure smoothly whenever a tap opens.\n\nMost modern household pumps pair the pump body with an automatic controller: either an electronic flow-and-pressure controller (which senses water movement and includes dry-run shut-off if the tank empties) or a traditional pressure switch paired with a small cylindrical pressure expansion vessel. That small vessel stores a cushion of pressurised water behind an internal rubber bladder so the pump does not slam on and off every time you rinse a single glass."
+    },
+    {
+      "type": "text",
+      "heading": "Whole-house pre-filters versus under-sink drinking-water filters",
+      "body": "Household water filters serve two distinct jobs depending on where they are mounted. A whole-house sediment pre-filter sits on the main supply line entering the home (or right after a storage tank) inside a heavy clear or opaque canister. Its coarse woven or pleated cartridge traps sand, rust flakes, and silt before they can scratch ceramic tap cartridges, clog showerheads, or jam toilet fill valves.\n\nA point-of-use drinking-water filter sits directly beneath the kitchen sink, feeding a dedicated slim drinking tap on the counter. Simple two- or three-stage units pair a fine spun polypropylene sediment cartridge with activated carbon blocks that reduce chlorine taste and odour. More complex reverse osmosis (RO) units add a fine semi-permeable membrane, a small pressurised storage tank, and a thin drain tube connected to the sink trap to flush away rejected minerals."
+    },
+    {
+      "type": "order",
+      "heading": "Mapping the valves and power disconnects around pumps and filters",
+      "items": [
+        "Follow the outlet pipe from your storage tank or main entry to locate any booster pump, whole-house filter canister, or under-sink drinking-water unit.",
+        "Identify the upstream and downstream isolation valves (and any bypass loop) installed around the pump or whole-house filter so water can be shut off cleanly for future maintenance.",
+        "Locate the dedicated electrical plug, fused spur switch, or labelled circuit breaker serving the booster pump—or any powered RO booster pump under the sink—and confirm it sits in a dry, splash-free spot.",
+        "Note whether a pressure gauge is fitted on the pump controller or manifold, and read its resting needle position while all taps are closed without turning any adjustment screw.",
+        "Photograph the rating plate on the pump and the cartridge size label on each filter housing so you have exact model details ready when ordering replacement seals or cartridges."
+      ]
+    },
+    {
+      "type": "warning",
+      "body": "Domestic booster pumps combine mains electricity with pressurised water. Never touch a wet pump casing, wet power cord, or electrical terminal box while power is connected, and never install a booster pump directly on a municipal street pipe where local water utility rules forbid suction from the public main."
+    },
+    {
+      "type": "compare",
+      "good": [
+        "Fit isolation valves and removable unions on both sides of a booster pump and a whole-house filter.",
+        "Keep a clear written date sticker on each filter canister showing when the cartridge was last changed.",
+        "Protect outdoor booster pumps from direct rain and harsh sun with a ventilated, splash-proof shelter."
+      ],
+      "bad": [
+        "Running a booster pump dry after the storage tank empties without dry-run protection, which burns out shaft seals.",
+        "Leaving drinking-water filter cartridges unchanged until flow nearly stops or foul tastes develop.",
+        "Allowing a dripping filter housing or pump union to drip onto an under-sink power socket or extension strip."
+      ]
+    },
+    {
+      "type": "diagram",
+      "heading": "How a tank, pre-filter, booster pump, and kitchen filter connect",
+      "spec": {
+        "type": "flow",
+        "direction": "horizontal",
+        "nodes": [
+          { "id": "tank", "label": "Water storage tank", "kind": "source" },
+          { "id": "prefilter", "label": "Whole-house pre-filter", "kind": "part" },
+          { "id": "pump", "label": "Booster pump and control", "kind": "control" },
+          { "id": "home", "label": "Showers and taps", "kind": "outlet" },
+          { "id": "sinkfilter", "label": "Under-sink drinking unit", "kind": "outlet" }
+        ],
+        "edges": [
+          { "from": "tank", "to": "prefilter", "kind": "water" },
+          { "from": "prefilter", "to": "pump", "kind": "water" },
+          { "from": "pump", "to": "home", "kind": "water" },
+          { "from": "pump", "to": "sinkfilter", "kind": "water" }
+        ],
+        "notes": {
+          "prefilter": "Traps grit before it reaches pump seals.",
+          "pump": "Raises pressure automatically on demand.",
+          "sinkfilter": "Polishes drinking water at the kitchen tap."
+        }
+      }
+    },
+    {
+      "type": "text",
+      "heading": "Knowing what is simple upkeep versus qualified technician work",
+      "body": "At beginner and intermediate level, your main job around pumps and filters is clean isolation, visual monitoring, and timely cartridge changes. Listening to how a healthy booster pump sounds—a steady hum when a tap runs and a clean stop shortly after the tap closes—makes it obvious if something later changes, such as rapid clicking every few seconds or a loud grinding noise from trapped air.\n\nChecking filter canisters is just as clear: transparent whole-house sediment bowls let you see when a white cartridge turns rust-brown with grit, while under-sink drinking cartridges follow the calendar interval in the manufacturer guide (never guessed by eye alone). Leave all fixed pump wiring, capacitor replacements, motor overhauls, and high-pressure controller adjustments to a qualified technician who checks the exact manual specifications."
+    },
+    {
+      "type": "terms",
+      "items": [
+        {
+          "term": "Booster pump",
+          "original": "Domestic pressure booster pump",
+          "meaning": "An electric water pump installed after a storage tank to increase household tap and shower pressure automatically."
+        },
+        {
+          "term": "Sediment pre-filter",
+          "original": "Whole-house sediment filter",
+          "meaning": "A coarse canister filter on the main supply line that catches sand, grit, and rust before they reach home fixtures."
+        },
+        {
+          "term": "Activated carbon block",
+          "original": "Carbon filter cartridge",
+          "meaning": "A porous charcoal-based cartridge in drinking-water filters that absorbs chlorine taste, odours, and fine organics."
+        },
+        {
+          "term": "Dry-run protection",
+          "original": "Dry-run cut-off",
+          "meaning": "A safety feature in modern pump controllers that stops the motor automatically if the supply tank runs empty."
+        }
+      ]
+    }
+  ],
+  "keyPoints": [
+    "Booster pumps lift weak tank or gravity flow to steady household pressure and switch automatically via a flow controller or pressure switch.",
+    "Whole-house sediment pre-filters protect taps, appliances, and pump seals from grit; under-sink units polish drinking water at the kitchen tap.",
+    "Always map isolation valves, removable unions, and dry electrical disconnect points before any service.",
+    "Keep power sockets dry, respect local utility rules against pumping directly from street mains, and leave motor wiring to qualified technicians."
+  ],
+  "exercise": {
+    "title": "Document your home pump and water filter setup",
+    "steps": [
+      "Check whether your home has a booster pump (near the tank or utility area), a whole-house sediment canister, or an under-sink drinking-water filter.",
+      "Trace and write down the exact location of every isolation valve and every electrical plug or circuit breaker linked to those devices without opening any housing or electrical cover.",
+      "Look at any clear sediment bowl or date sticker to see whether cartridge status or last-change date is visible, and photograph the pump rating plate or filter model label.",
+      "Inspect surrounding cabinetry or outdoor shelters for damp spots, exposed cords near water drips, or sun exposure that needs a simple protective note."
+    ],
+    "doneWhen": "You have logged your household pump and filter types, recorded their water and electrical isolation points, and photographed any visible model labels.",
+    "safety": [
+      "Keep hands completely away from wet power cords, pump electrical boxes, and under-sink sockets.",
+      "Do not unscrew pressurised filter canisters or turn pressure-switch screws during this mapping exercise.",
+      "Never climb onto an unsafe roof edge to view a roof-mounted pump."
+    ]
+  },
+  "quiz": [
+    {
+      "id": "q1",
+      "question": "Why is a whole-house sediment pre-filter often installed on the main supply line before taps, toilets, and booster pumps?",
+      "options": [
+        "To heat incoming cold water slightly",
+        "To trap sand, rust flakes, and silt before they scratch ceramic cartridges, block aerators, or wear out pump seals",
+        "To remove the need for shut-off valves inside the home",
+        "To boost street water pressure without electricity"
+      ],
+      "answer": 1,
+      "explanation": "Stopping grit at the entry protects delicate ceramic discs, solenoid valves, and mechanical pump shaft seals throughout the building."
+    },
+    {
+      "id": "q2",
+      "question": "What is the main purpose of dry-run protection on a modern domestic booster pump controller?",
+      "options": [
+        "To dry wet bathroom floors automatically",
+        "To make the pump spin faster during a shower",
+        "To switch the pump motor off automatically if the storage tank runs empty, preventing seal and motor damage from running without water",
+        "To replace the sediment filter cartridge"
+      ],
+      "answer": 2,
+      "explanation": "Water cools and lubricates the pump shaft seal; running dry quickly overheats and destroys the seal and impeller."
+    },
+    {
+      "id": "q3",
+      "question": "How does a point-of-use under-sink drinking-water filter differ from a whole-house sediment pre-filter?",
+      "options": [
+        "An under-sink unit treats only the drinking tap using finer stages such as carbon or an RO membrane, whereas a whole-house pre-filter catches coarse grit for the entire home",
+        "An under-sink filter connects to the sink drain trap instead of the cold supply",
+        "A whole-house pre-filter is only for hot shower water",
+        "Under-sink filters never need cartridge replacement"
+      ],
+      "answer": 0,
+      "explanation": "Whole-house pre-filters protect plumbing hardware from coarse particles, while point-of-use kitchen filters focus finer purification on drinking and cooking water."
+    },
+    {
+      "id": "q4",
+      "question": "Why do quality pump installations include a small pressure expansion vessel (bladder tank) alongside a pressure switch?",
+      "options": [
+        "To boil water before it reaches the taps",
+        "To filter chlorine taste out of drinking water",
+        "To store waste water from the washing machine",
+        "To hold a small cushion of pressurised water so tiny draws do not force the pump motor to click on and off rapidly"
+      ],
+      "answer": 3,
+      "explanation": "An expansion cushion smooths pressure and prevents rapid short-cycling that overheats pump motors and contacts."
+    },
+    {
+      "id": "q5",
+      "question": "What critical safety rule applies whenever you notice moisture dripping onto an under-sink filter power strip or a booster pump terminal box?",
+      "options": [
+        "Wipe the live socket quickly with a damp cloth",
+        "Switch off electrical power safely at the upstream breaker before touching anything wet, and correct the leak or socket location",
+        "Wrap plastic cling film over the live plug",
+        "Open the pump motor box while it is running to check for sparks"
+      ],
+      "answer": 1,
+      "explanation": "Water and mains electricity are a severe shock hazard—always isolate power at the breaker first and keep electrical outlets dry and elevated."
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.ar.json
new file mode 100644
index 0000000..d95fa7e
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-finding-hidden-leaks.ar.json
@@ -0,0 +1,178 @@
+{
+  "minutes": 12,
+  "recap": "في الدرس الأول تتبعت مسار المياه النظيفة المضغوطة من عداد الشارع والخزان إلى جميع الصنابير والأجهزة. وعرفت أيضًا مواقع المحابس الفرعية والمحبس الرئيسي للمنزل.",
+  "objectiveBlocks": [0, 1],
+  "intro": "لا يعلن كل تسرب عن نفسه ببركة ماء على أرضية الحمام. فجلدة طرد متآكلة في المرحاض، أو خرطوم مرن يرشح خلف خزانة المطبخ، أو خزان علوي يفيض بهدوء، قد تهدر كميات كبيرة من المياه لأشهر وترفع الفاتورة وتتلف الأخشاب دون أن تلاحظها. تعلّم قراءة عداد المياه وإجراء فحوصات منزلية بسيطة بلا أدوات يمكّنك من كشف التسربات الخفية مبكرًا.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "قراءة مؤشر التسرب في عداد المياه",
+      "body": "تعرض معظم عدادات المياه الحديثة أمرين مفيدين تحت غطائها الزجاجي: أرقام الاستهلاك الرئيسية، ومؤشرًا صغيرًا للتدفق المنخفض يكون غالبًا على شكل نجمة أو مثلث أو ترس أحمر صغير. يدور هذا المؤشر الدقيق حتى عند مرور خيط رفيع جدًا من الماء، قبل أن تتغير الأرقام الرئيسية بشكل ملحوظ بوقت طويل.\n\nولفحص المنزل بأكمله خلال دقائق، تأكد من إغلاق جميع الصنابير والدش والغسالة وغسالة الصحون وخرطوم الحديقة وفلتر المياه تمامًا. انتظر حتى ينتهي أي صندوق طرد أو خزان مياه من الامتلاء ويعم السكون، ثم راقب مؤشر التسرب الصغير بثبات لدقيقتين. إذا زحف المؤشر أو دار بينما لا يستهلك أي جهاز ماءً، فهناك تسرب حقيقي في مكان ما بعد العداد."
+    },
+    {
````

Cut off after 3000 of 11382 lines. See the rest with: git show e039071
