# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `f08c31c`

## Files changed by this task so far

```
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json |   5 +
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json |   5 +
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json |   5 +
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json |   5 +
 .../product/content/academy/lessons/appliances/appl-rating-plate.ar.json    |   5 +
 .../product/content/academy/lessons/appliances/appl-rating-plate.en.json    |   5 +
 .../product/content/academy/lessons/appliances/appl-safe-isolation.ar.json  |   5 +
 .../product/content/academy/lessons/appliances/appl-safe-isolation.en.json  |   5 +
 .../product/content/academy/lessons/automotive/auto-main-car-parts.ar.json  |   5 +
 .../product/content/academy/lessons/automotive/auto-main-car-parts.en.json  |   5 +
 .../product/content/academy/lessons/automotive/auto-workshop-safety.ar.json |  18 ++
 .../product/content/academy/lessons/automotive/auto-workshop-safety.en.json |  18 ++
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json    |   5 +
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.en.json    |   5 +
 .../content/academy/lessons/electrical/elec-hazards-and-limits.ar.json      |  18 ++
 .../content/academy/lessons/electrical/elec-hazards-and-limits.en.json      |  18 ++
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json  |   5 +
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json  |   5 +
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json   |  18 ++
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json   |  18 ++
 projects/sanad/product/messages/ar/academy.json                             |   7 +
 projects/sanad/product/messages/en/academy.json                             |   7 +
 .../sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx     |   2 +-
 projects/sanad/product/src/modules/academy/components/LessonBody.tsx        | 135 ++++++---
 projects/sanad/product/src/modules/academy/components/LessonPicture.tsx     | 155 +++++++++++
 projects/sanad/product/src/modules/academy/components/LessonReader.tsx      |   9 +-
 projects/sanad/product/src/modules/academy/content-checks.ts                | 174 +++++++++++-
 projects/sanad/product/src/modules/academy/media.ts                         |  92 ++++++
 projects/sanad/product/src/modules/academy/types.ts                         |  58 ++++
 projects/sanad/product/src/modules/uploads/service.ts                       |  18 +-
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json  |   4 +
 .../fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json  |   4 +
 projects/sanad/product/tests/unit/academy/kit.test.ts                       | 164 +++++++++++
 projects/sanad/product/tests/unit/academy/media.test.ts                     | 396 ++++++++++++++++++++++++++
 .../product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts   | 539 ++++++++++++++++++++++++++++++++++++
 .../product/tests/unit/senior/62-lesson-media/media-access.edge.test.ts     | 444 +++++++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/62-lesson-media/rendering.edge.test.ts  | 414 +++++++++++++++++++++++++++
 .../sanad/product/tests/unit/senior/62-lesson-media/starter-lessons.test.ts |  95 +++++++
 38 files changed, 2858 insertions(+), 37 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
index 8d28215..d4af886 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
@@ -56,6 +56,11 @@
         "ركّب الفلتر الشبكي أو القرصي بعده مباشرة ليحمي منظم الضغط والمحابس وجميع النقاطات من الشوائب.",
         "ضع منظم الضغط بعد الفلتر كلما كان ضغط الصنبور أو المضخة أعلى من حاجة أنابيب التنقيط.",
         "أوصل الخط الرئيسي بالمشعب، ثم مدّد الخطوط الفرعية على امتداد الصفوف وأغلق نهاية كل خط بسدّاد قابل للفك للغسل."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة قريبة ليد تدير محبس إغلاق ربع دورة على صنبور ماء حديقة بجانب صمام منع ارتداد، والأرض جافة حول وحدة التحكم، ودلو قريب.", "alt": "يد تدير محبس الإغلاق في وحدة تحكم ري حديقة." } },
+        { "step": 1, "picture": { "brief": "لقطة قريبة لفلتر شبكي أسطواني مثبت عموديًا على خط ري بالتنقيط، ويد تشير إلى وعاء الفلتر النظيف، والوصلات جافة وخالية من التسرب.", "alt": "فلتر شبكي مثبت على خط وحدة تحكم الري بالتنقيط." } },
+        { "step": 3, "picture": { "brief": "منظر متوسط على امتداد صف في الحديقة لخطوط تنقيط سوداء متصلة بمشعب، ونقاطات صغيرة بجانب النباتات، وسدّاد نهاية قابل للفك مغلق عند الطرف البعيد، والتربة جافة بين الصفوف.", "alt": "خطوط تنقيط سوداء بنقاطات على امتداد صف حديقة تنتهي بسدّاد للغسل." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json
index 16eded6..7357111 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json
@@ -56,6 +56,11 @@
         "Install the screen or disc filter next so every downstream regulator, valve, and emitter stays protected from grit.",
         "Fit the pressure regulator downstream of the filter whenever your water source runs at household tap or pump pressure.",
         "Connect the mainline to the manifold, attach the drip laterals for each row, and seal each lateral end with a removable flush cap."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Close view of a hand turning a quarter-turn shut-off valve on a garden water tap beside a backflow preventer, dry ground around the headworks, bucket nearby.", "alt": "Hand turning the shut-off valve on a garden drip headworks." } },
+        { "step": 1, "picture": { "brief": "Close view of a cylindrical mesh screen filter installed upright on a drip irrigation line, a hand pointing to the clean filter housing, fittings dry and free of leaks.", "alt": "Mesh screen filter installed on a drip irrigation headworks line." } },
+        { "step": 3, "picture": { "brief": "Medium view along a garden row of black drip laterals connected to a manifold, small emitters beside plants, a removable end cap closed at the far end, dry soil between rows.", "alt": "Black drip laterals with emitters along a garden row ending in a flush cap." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
index 501eb36..ee58862 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json
@@ -17,6 +17,11 @@
         "أضف قطرات من الماء النظيف تدريجيًا مع عجن التربة في راحة يدك حتى تصبح طرية كالمعجون المبلل دون أن يسيل منها الطين.",
         "اعصر التربة الرطبة لتشكيل كرة: إذا تفتتت فورًا وأحسست بخشونة واضحة فتربتك رملية في الغالب.",
         "إذا تماسكت الكرة، ادفع التربة برفق للأعلى بين الإبهام والسبابة لتكوين شريط رفيع مسطح. الشريط القصير الذي ينقطع سريعًا يدل على تربة رملية مزيجة، والشريط المتوسط الناعم أو قليل الخشونة يدل على تربة مزيجة، أما الشريط الطويل اللامع والمرن الذي يتماسك بقوة فيشير إلى تربة طينية."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة قريبة ليدين نظيفتين ترفعان حفنة صغيرة من التربة الداكنة من أسفل السطح في حوض حديقة، والحجارة والأوراق الجافة موضوعة جانبًا على قطعة قماش، وقفازات رقيقة قريبة.", "alt": "يدان ترفعان عينة تربة صغيرة من حوض حديقة تحت السطح." } },
+        { "step": 1, "picture": { "brief": "منظر من الأعلى ليدين تعجنان تربة بنية رطبة في راحة اليد بينما تتساقط قطرات ماء من أصابع اليد الأخرى، والتربة تشكل كرة طرية لا تسيل.", "alt": "يدان تعجنان تربة رطبة لتشكيل كرة طرية بقطرات ماء." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة لإبهام وسبابة يضغطان شريطًا رفيعًا من التربة الرطبة فوق راحة اليد، وإضاءة جانبية تُظهر طول الشريط وسطحه الناعم، واليدان نظيفتان.", "alt": "إبهام وسبابة يضغطان شريطًا رفيعًا من التربة الرطبة فوق راحة اليد." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
index ee5587f..80d9499 100644
--- a/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json
@@ -17,6 +17,11 @@
         "Add drops of clean water gradually while kneading the soil in your palm until it feels like moist modelling clay—wet enough to shape, not dripping mud.",
         "Squeeze the moist soil into a ball: if it crumbles immediately and feels sharply gritty, your soil is mostly sand.",
         "If it holds a ball, gently push the soil upward between your thumb and forefinger to press out a thin flat ribbon. A short ribbon that breaks almost at once points to sandy loam; a medium ribbon that feels smooth or slightly gritty points to loam; a long, glossy, flexible ribbon that holds together strongly points to clay."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Close view of two clean hands lifting a small handful of dark soil from just below the surface in a garden bed, stones and dry leaves set aside on a cloth, thin gloves nearby.", "alt": "Hands lifting a small soil sample from a garden bed below the surface." } },
+        { "step": 1, "picture": { "brief": "Top-down view of two hands kneading moist brown soil in a palm while water drops fall from fingers of the other hand, soil forming a soft ball that does not drip.", "alt": "Hands kneading moist soil into a soft ball with water drops." } },
+        { "step": 3, "picture": { "brief": "Close view of a thumb and forefinger pressing a thin ribbon of moist soil outward above a palm, side light showing ribbon length and smooth surface, clean hands.", "alt": "Thumb and forefinger pressing a thin ribbon of moist soil above a palm." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json
index 3b62e96..bfc67ce 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.ar.json
@@ -27,6 +27,11 @@
         "امسح الغبار أو الدهون برفق بقطعة قماش جافة حتى تصبح الكتابة على الملصق الفضي واضحة تمامًا.",
         "التقط صورة واضحة بإضاءة جيدة وبزاوية مستقيمة دون انعكاس الفلاش، ثم كبّر الصورة للتحقق من كل حرف ورقم خصوصًا التفريق بين الصفر وحرف O وبين الرقم واحد وحرف I.",
         "احفظ الصورة في سجل مشروعك أو دوّن رقم الطراز ورمز الإصدار والرقم التسلسلي بدقة قبل البحث عن الكتيّب أو قطع الغيار."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "منظر متوسط لباب غسالة تحميل أمامي مفتوح، ويد جافة تستند إلى إطار الباب، والجهاز مطفأ وقابسه ظاهر على الأرضية الجافة قريبًا منه.", "alt": "باب غسالة مفتوح ويد جافة وسلك طاقة مفصول على الأرضية." } },
+        { "step": 1, "picture": { "brief": "لقطة قريبة داخل إطار باب الغسالة، وقطعة قماش جافة تمسح الغبار برفق عن لوحة فضية صغيرة، والكاميرا مستقيمة والإضاءة ناعمة دون انعكاس.", "alt": "قطعة قماش جافة تمسح الغبار عن لوحة فضية داخل إطار الباب." } },
+        { "step": 2, "picture": { "brief": "لقطة قريبة ليدين تمسكان هاتفًا أمام إطار الباب الداخلي للجهاز بشكل مستقيم، مع توسيط اللوحة الفضية في الكادر وإطفاء الفلاش واليدان جافتان.", "alt": "يدان تصوران لوحة الجهاز بهاتف من زاوية مستقيمة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json
index a307fec..a1c4c9d 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-rating-plate.en.json
@@ -27,6 +27,11 @@
         "Wipe away dust or grease gently with a dry cloth so shiny silver labels stay legible.",
         "Take a sharp, well-lit photo straight-on without flash glare, and zoom in to verify every letter and digit (watch out for zero versus the letter O, and one versus I).",
         "Save the photo in your project record or write the model, revision code, and serial number neatly before searching for manuals or spare parts."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Medium view of a front-loading washing machine door open with a dry hand resting on the door frame, the appliance switched off and its plug visible on the dry floor nearby.", "alt": "Open washing machine door with a dry hand and unplugged cord on the floor." } },
+        { "step": 1, "picture": { "brief": "Close view inside a washing machine door frame, a dry cloth gently wiping dust from a small silver plate, camera straight on, soft even light without glare.", "alt": "Dry cloth wiping dust from the small silver plate inside a door frame." } },
+        { "step": 2, "picture": { "brief": "Close view of two hands holding a phone straight in front of the inner door frame of an appliance, keeping the silver plate centered in the frame, flash off, dry hands.", "alt": "Hands photographing an appliance plate straight on with a phone." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
index d2863ac..5c2de8e 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.ar.json
@@ -18,6 +18,11 @@
         "انتظر حتى تبرد الأجزاء الساخنة تمامًا مثل عناصر التسخين والمحركات، وتأكد من توقف الأحواض والمراوح عن الدوران كليًا.",
         "تحقّق من انقطاع التيار الكهربائي بالضغط على زر التشغيل مرة واحدة والقابس مفصول؛ يجب ألا يضيء أي مؤشر أو يصدر أي صوت.",
         "تأكد من جفاف يديك والأرضية، وارتدِ قفازات مناسبة عند الاقتراب من الحواف المعدنية الحادة، وتأكد من عدم تمكن أحد من إعادة توصيل القابس أثناء انشغالك."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة قريبة ليد جافة تمسك جسم قابس صلب وتسحبه مباشرة من المقبس الجداري، دون لمس الأرجل المعدنية، والسلك مرتخٍ في الأسفل.", "alt": "يد جافة تمسك جسم القابس وتسحبه من المقبس الجداري." } },
+        { "step": 1, "picture": { "brief": "لقطة قريبة لمحبس ماء غسالة أُغلق بيد جافة، مع صينية ضحلة ومنشفة مطوية أسفل باب المصفاة مباشرة، والخراطيم بعيدة عن الماء.", "alt": "يد تغلق محبس الماء فوق صينية ضحلة أسفل الغسالة." } },
+        { "step": 3, "picture": { "brief": "منظر بمستوى العين لقابس مفصول موضوع أمام النظر بجانب جهاز صغير، وإصبع جاف يضغط زر التشغيل، والشاشة مطفأة ولا أجزاء متحركة.", "alt": "قابس مفصول بجانب جهاز وإصبع يضغط زر التشغيل." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json
index dc05959..2ea62e0 100644
--- a/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json
+++ b/projects/sanad/product/content/academy/lessons/appliances/appl-safe-isolation.en.json
@@ -18,6 +18,11 @@
         "Wait for hot parts (oven elements, iron plates, kettle bases, pump motors) to cool fully and for spinning drums or fans to stop completely.",
         "Confirm that mains power is disconnected by pressing the power button once while unplugged; no lights or beeps should respond.",
         "Inspect the work area: keep your hands dry, wear snug gloves around sharp metal cabinet edges, and make sure nobody else can plug the cord back in while you step away."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Close view of a dry hand gripping the solid body of a plug and pulling it straight out of a wall socket, no fingers touching the pins, cord relaxed below.", "alt": "Dry hand gripping a plug body to pull it from a wall socket." } },
+        { "step": 1, "picture": { "brief": "Close view of a washing machine water valve turned closed by a dry hand, a shallow tray and folded towel placed directly under the filter door, hoses clear.", "alt": "Hand closing the water valve above a shallow tray under a washing machine." } },
+        { "step": 3, "picture": { "brief": "Eye-level view of a disconnected plug resting in plain sight beside a small appliance while a dry finger presses the power button, dark display and no moving parts.", "alt": "Disconnected plug beside an appliance while a finger presses the power button." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
index 43c3a42..e7c700b 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.ar.json
@@ -58,6 +58,11 @@
         "حدّد الكتلة الأكبر في المنتصف وهي المحرك، ثم تتبع الخرطوم الأسود العريض المتجه إلى علبة فلتر الهواء المستطيلة.",
         "اعثر على البطارية، وهي عادة صندوق داكن متصل بكابلين سميكين مع غطاء أحمر على القطب الموجب، وتفقد علبة الفيوزات القريبة منها.",
         "تعرّف على الخزانات البلاستيكية شبه الشفافة ذات الرموز الواضحة: سائل التبريد، وماء مساحات الزجاج، وخزان سائل المكابح قرب جهة السائق."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "منظر متوسط من داخل السيارة ليد جافة تحرر قفل الغطاء الداخلي، والمحرك مطفأ وبارد، ونظارات واقية موضوعة قريبًا، ولا شيء متدلٍ قرب الدواسات.", "alt": "يد جافة تحرر قفل غطاء المحرك الداخلي في سيارة متوقفة." } },
+        { "step": 1, "picture": { "brief": "منظر من زاوية مرتفعة أسفل غطاء محرك بارد مفتوح، وشخص يرتدي نظارات واقية محكمة يشير إلى المحرك المركزي والخرطوم الأسود العريض المتجه إلى علبة فلتر الهواء المستطيلة.", "alt": "حجرة محرك باردة مفتوحة تُظهر المحرك المركزي وعلبة فلتر الهواء المستطيلة." } },
+        { "step": 2, "picture": { "brief": "لقطة قريبة لبطارية سيارة مع غطاء أحمر واقٍ على أحد القطبين وكابلين سميكين، وإلى جانبها علبة فيوزات، ويد بقفازات محكمة تشير من مسافة آمنة، دون أدوات معدنية فوقها.", "alt": "بطارية سيارة بغطاء أحمر للقطب وكابلين سميكين وعلبة فيوزات قريبة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
index 90a85d4..8a6e41d 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-main-car-parts.en.json
@@ -58,6 +58,11 @@
         "Spot the largest central block—that is the engine—and trace the wide black duct leading to the rectangular air filter housing.",
         "Find the battery (usually a dark rectangular box with two heavy cables and a red protective cover on the positive post) and the nearby fuse box.",
         "Locate the translucent plastic reservoirs marked with icons: coolant, windscreen washer fluid, and brake fluid near the driver side of the bulkhead."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Medium view from inside a car of a dry hand releasing the interior bonnet latch, engine off and cool, safety glasses resting nearby, nothing hanging near pedals.", "alt": "Dry hand releasing the interior bonnet latch of a parked car." } },
+        { "step": 1, "picture": { "brief": "High-angle view under a cold open bonnet of a car, a person wearing wrap-around safety glasses pointing to the central engine and the wide black air duct leading to a rectangular air filter box.", "alt": "Open cold engine bay showing the central engine and rectangular air filter box." } },
+        { "step": 2, "picture": { "brief": "Close view of a car battery with a red protective cover on one post and two heavy cables, a fuse box beside it, a hand in snug gloves pointing from a safe distance, no metal tools on top.", "alt": "Car battery with a red post cover, heavy cables and a nearby fuse box." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
index e17c4c8..7aa714e 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.ar.json
@@ -92,6 +92,24 @@
           "meaning": "غاز سام عديم اللون والرائحة يوجد في دخان عادم السيارات."
         }
       ]
+    },
+    {
+      "type": "image",
+      "heading": "مصدات العجلات على أرض مستوية",
+      "picture": {
+        "brief": "لقطة قريبة لمصدين مطاطيين صلبين ملتصقين بإحكام بإطارات سيارة متوقفة على خرسانة مستوية، ومكبح اليد مشدود، ولا أدوات أسفل السيارة، ونظارات واقية على صينية قريبة.",
+        "alt": "مصدان صلبان ملتصقان بإطارات سيارة متوقفة على خرسانة مستوية."
+      },
+      "caption": "ثبّت العجلات التي ستبقى على الأرض قبل الرفع."
+    },
+    {
+      "type": "image",
+      "heading": "حامل المحور أسفل العتبة المقوّاة",
+      "picture": {
+        "brief": "منظر من زاوية منخفضة أسفل سيارة مرفوعة يُظهر حامل محور صلبًا موضوعًا أسفل نقطة عتبة مقوّاة، والرافعة منزلة وبعيدة، وشخص بنظارات واقية وحذاء مغلق يقف بجانب السيارة على خرسانة جافة ومستوية.",
+        "alt": "حامل محور يدعم سيارة مرفوعة عند عتبة مقوّاة والرافعة منزلة."
+      },
+      "caption": "الرافعة ترفع فقط، وحامل المحور المعتمد يحمل السيارة."
     }
   ],
   "keyPoints": [
diff --git a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
index d3287b1..fdcb51f 100644
--- a/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
+++ b/projects/sanad/product/content/academy/lessons/automotive/auto-workshop-safety.en.json
@@ -92,6 +92,24 @@
           "meaning": "An invisible, odourless poisonous gas found in vehicle exhaust fumes."
         }
       ]
+    },
+    {
+      "type": "image",
+      "heading": "Wheel chocks on level ground",
+      "picture": {
+        "brief": "Close view of two solid rubber wheel chocks wedged snugly against the tyres of a parked car on level concrete, parking brake engaged, no tools under the vehicle, safety glasses on a nearby tray.",
+        "alt": "Solid chocks wedged against the tyres of a parked car on level concrete."
+      },
+      "caption": "Chock the wheels that stay on the ground before lifting."
+    },
+    {
+      "type": "image",
+      "heading": "Axle stand under the reinforced sill",
+      "picture": {
+        "brief": "Low-angle view under a raised car showing a rigid axle stand placed under a reinforced sill point, the jack lowered clear, a person in safety glasses and closed shoes standing beside the car, dry level concrete.",
+        "alt": "Axle stand supporting a raised car at a reinforced sill point with the jack lowered."
+      },
+      "caption": "A jack lifts; a rated axle stand holds the car."
     }
   ],
   "keyPoints": [
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
index 0483e89..1e18a8d 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json
@@ -26,6 +26,11 @@
         "افصل أو أطفئ الأجهزة التي شغّلتها حديثًا أو ذات الاستهلاك العالي على الدائرة المتأثرة مثل الغلاية أو المدفأة أو المكواة أو الوصلة المشبوهة.",
         "قف على أرضية جافة وبيدين جافتين، وافتح الباب الخارجي المفصلي فقط (دون فك أي براغٍ)، ولاحظ أي مفتاح نزل إلى وضع الإطفاء أو المنتصف.",
         "أعد رفع القاطع المفصول مرة واحدة بثبات—وإذا كان في موضع وسطي فاضغطه للأسفل تمامًا أولاً ثم ارفعه. إذا عاد وفصل فورًا أو بعد قليل، اتركه مطفأً واتصل بكهربائي مرخّص."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "لقطة قريبة ليد جافة تطفئ مقبسًا جداريًا بجانب غلاية وتسحب وصلة تمديد ثقيلة بعيدًا، ممسكةً بجسم القابس دون أدوات قرب المقبس.", "alt": "يد جافة تفصل وصلة تمديد من مقبس جداري بجانب غلاية." } },
+        { "step": 2, "picture": { "brief": "منظر بمستوى العين للوحة قواطع مغلقة على جدار جاف، ويد جافة تفتح الباب الخارجي المفصلي فقط، والأرضية جافة وخالية تحتها، دون أدوات أو فك أي غطاء.", "alt": "يد جافة تفتح الباب الخارجي المفصلي للوحة القواطع." } },
+        { "step": 3, "picture": { "brief": "لقطة قريبة لإصبع جاف يضغط مقبض قاطع واحد بثبات إلى وضع الإطفاء داخل الباب الخارجي للوحة، وبقية المفاتيح دون لمس، دون فتح الغطاء الداخلي.", "alt": "إصبع جاف ينزل مقبض قاطع واحد من خارج اللوحة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
index 93cb979..716d778 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-breaker-panel-basics.en.json
@@ -26,6 +26,11 @@
         "Unplug or switch off recently started or heavy appliances on the affected circuit (such as a kettle, portable heater, iron, or faulty extension lead).",
         "Stand on a dry floor with dry hands, open only the outer hinged door (never unscrew any cover), and note which switch moved to the off or middle tripped position.",
         "Reset the tripped switch firmly once—if a handle sits in a middle position, push it fully off before switching it back on. If it trips again straight away or soon after, leave it off and call a licensed electrician."
+      ],
+      "pictures": [
+        { "step": 1, "picture": { "brief": "Close view of a dry hand switching off a wall socket beside a kettle and pulling a bulky extension lead away, cord held by the plug body, no tools near the socket.", "alt": "Dry hand unplugging an extension lead near a kettle in a wall socket." } },
+        { "step": 2, "picture": { "brief": "Eye-level view of a closed breaker panel on a dry wall, a dry hand opening only the outer hinged door, clear dry floor below, no tools or cover removal.", "alt": "Dry hand opening the outer hinged door of a breaker panel." } },
+        { "step": 3, "picture": { "brief": "Close view of a dry finger pushing one breaker handle firmly to the off position inside the outer panel door, other switches untouched, no inner cover opened, dry floor.", "alt": "Dry finger moving one breaker handle to the off position from outside." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
index accf9d8..7996997 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.ar.json
@@ -87,6 +87,24 @@
           "meaning": "فني مدرّب ومعتمد رسميًا لفحص وتركيب وإصلاح التمديدات الكهربائية الثابتة بأمان."
         }
       ]
+    },
+    {
+      "type": "image",
+      "heading": "علامات تحذير على مقبس جداري",
+      "picture": {
+        "brief": "لقطة قريبة لمقبس جداري يظهر عليه أثر احتراق بني وشق رفيع في غطائه البلاستيكي، والكاميرا مستقيمة من مسافة آمنة، دون يد أو أداة قرب المقبس، والجدار المحيط جاف.",
+        "alt": "مقبس جداري عليه أثر احتراق وشق في غطائه البلاستيكي."
+      },
+      "caption": "آثار الحرارة والشقوق والأزيز علامات توقف."
+    },
+    {
+      "type": "image",
+      "heading": "أبقِ الماء بعيدًا عن المقابس",
+      "picture": {
+        "brief": "منظر متوسط لمقبس جداري في الحمام بجانب حوض معدني، مع قطرات ماء على الأرضية المبلطة أسفله، ويد جافة تستند إلى حامل منشفة بعيدًا عن المقبس، دون سلك في المنطقة المبللة.",
+        "alt": "مقبس جداري بجانب حوض معدني وقطرات ماء على الأرضية."
+      },
+      "caption": "الأرضية المبللة والحوض المعدني يضاعفان خطر الصدمة."
     }
   ],
   "keyPoints": [
diff --git a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json
index a744c0d..9768186 100644
--- a/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json
+++ b/projects/sanad/product/content/academy/lessons/electrical/elec-hazards-and-limits.en.json
@@ -87,6 +87,24 @@
           "meaning": "A formally trained and authorised tradesperson qualified to test, install, and repair fixed electrical systems safely."
         }
       ]
+    },
+    {
+      "type": "image",
+      "heading": "Warning signs on a wall outlet",
+      "picture": {
+        "brief": "Close view of a wall socket with a brown scorch mark and a fine crack in its plastic cover, camera straight on from a safe distance, no hand or tool near the outlet, dry wall around.",
+        "alt": "Wall socket with a brown scorch mark and a crack in its plastic cover."
+      },
+      "caption": "Heat marks, cracks and buzzing are stop signs."
+    },
+    {
+      "type": "image",
+      "heading": "Keep water away from sockets",
+      "picture": {
+        "brief": "Medium view of a bathroom wall socket beside a metal sink, water droplets on the tiled floor below, a dry hand resting on a towel rack far from the socket, no cord in the wet area.",
+        "alt": "Wall socket beside a metal sink with water droplets on the floor."
+      },
+      "caption": "Wet floors and metal sinks make shock far more dangerous."
     }
   ],
   "keyPoints": [
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json
index 2d2af6c..01e10bb 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json
@@ -22,6 +22,11 @@
         "حدّد موقع المحبس الرئيسي قرب عداد المياه أو مدخل المنزل أو مخرج خزان المياه؛ فهذا المحبس يقطع المياه عن المنزل كله في الطوارئ.",
         "تعرّف على نوع المقبض: في المحبس الكروي ربع الدورة يكون المحبس مفتوحًا حين يوازي المقبض الأنبوب ومغلقًا حين يتعامد معه، أما المقبض الدائري فيُغلق بتدويره باتجاه عقارب الساعة.",
         "بعد إغلاق أي محبس، افتح الصنبور الأقرب للحظات لتفريغ الضغط المتبقي والتأكد من توقف تدفق المياه تمامًا."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة قريبة أسفل مغسلة الحمام تُظهر يدًا تدير محبس زاوية صغيرًا من الكروم قرب الجدار، ودلوًا موضوعًا أسفله، واليدان جافتان.", "alt": "يد تغلق محبس الزاوية أسفل مغسلة الحمام فوق دلو." } },
+        { "step": 2, "picture": { "brief": "لقطة قريبة لمحبس كروي نحاسي ربع الدورة على أنبوب نحاسي، ويد تمسك الذراع متعامدًا مع الأنبوب لإظهار وضع الإغلاق، واليد جافة.", "alt": "يد تدير ذراع محبس نحاسي بشكل متعامد مع الأنبوب." } },
+        { "step": 3, "picture": { "brief": "منظر بمستوى العين لصنبور مطبخ مفتوح دون تدفق ماء، ويد تنتظر بجانبه، ومنشفة قديمة ودلو ضحل أسفل سيفون المجلى.", "alt": "صنبور مفتوح دون تدفق ماء بعد إغلاق محبس العزل." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json
index 6043435..c48aa75 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json
@@ -22,6 +22,11 @@
         "Locate the main shut-off valve near the water meter, property entrance, or storage tank outlet; this stops water to the entire house in an emergency.",
         "Check the handle style: a lever handle on a quarter-turn ball valve is open when parallel to the pipe and closed when turned across the pipe. A round wheel handle closes clockwise.",
         "After closing a valve, open the nearest tap briefly to release leftover pressure and confirm the flow stops completely."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Close view under a bathroom sink showing a hand turning a small chrome angle valve beside the wall, bucket placed below, dry hands.", "alt": "Hand closing the angle valve under a bathroom sink above a bucket." } },
+        { "step": 2, "picture": { "brief": "Close view of a brass quarter-turn ball valve on a copper pipe, hand holding the lever crosswise to the pipe to show the closed position, dry hands.", "alt": "Hand turning a lever valve crosswise on a copper pipe." } },
+        { "step": 3, "picture": { "brief": "Eye-level view of an open kitchen tap with no water flowing, a hand waiting beside it, old towel and shallow bucket under the sink trap.", "alt": "Open tap with no water flowing after the shut-off valve is closed." } }
       ]
     },
     {
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
index 3a8c6f2..9294349 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json
@@ -90,6 +90,24 @@
           "meaning": "أنبوب فولاذي مطلي بالزنك ومسنّن يوجد في المباني القديمة ويتآكل تدريجيًا من الداخل."
         }
       ]
+    },
+    {
+      "type": "image",
+      "heading": "وصلة PPR ملحومة حراريًا",
+      "picture": {
+        "brief": "لقطة قريبة لأنبوب تغذية بلاستيكي أخضر صلب مع طوق لحام حراري ناعم عند الكوع، موضوع إلى جانب أنبوب نحاسي ووصلة فولاذية مسننة، بخلفية بسيطة وإضاءة متساوية.",
+        "alt": "أنبوب بلاستيكي أخضر بطوق لحام ناعم عند الكوع إلى جانب أنابيب نحاسية وفولاذية."
+      },
+      "caption": "قارن طوق اللحام الناعم بالوصلات المعدنية."
+    },
+    {
+      "type": "image",
+      "heading": "خط تغذية PEX مرن",
+      "picture": {
+        "brief": "لقطة قريبة لأنبوب تغذية بلاستيكي أحمر مرن ينحني برفق بين وصلات كبس نحاسية تحت خزانة مجلى نظيفة، ويد تشير إلى الانحناء الناعم، والزاوية من الأعلى قليلاً.",
+        "alt": "أنبوب أحمر مرن ينحني بين وصلات نحاسية أسفل المجلى."
+      },
+      "caption": "الأنابيب المرنة تلتف حول الزوايا دون لحام حراري."
     }
   ],
   "keyPoints": [
diff --git a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
index e625d65..4dfa303 100644
--- a/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
+++ b/projects/sanad/product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json
@@ -90,6 +90,24 @@
           "meaning": "Zinc-coated threaded steel pipe found in older buildings that gradually corrodes internally."
         }
       ]
+    },
+    {
+      "type": "image",
+      "heading": "A heat-fused PPR joint",
+      "picture": {
+        "brief": "Close view of a green rigid plastic supply pipe with a smooth heat-fused collar at an elbow, held beside a copper pipe and a threaded steel coupling, plain background, even light.",
+        "alt": "Green plastic pipe with a smooth fused elbow beside copper and steel pipes."
+      },
+      "caption": "Compare the smooth fused collar with metal joints."
+    },
+    {
+      "type": "image",
+      "heading": "A flexible PEX supply line",
+      "picture": {
+        "brief": "Close view of a red flexible plastic supply tube curving gently between brass crimp fittings under a clean sink cabinet, a hand pointing to the smooth bend, camera slightly above.",
+        "alt": "Red flexible tube curving between brass fittings under a sink."
+      },
+      "caption": "Flexible tubing bends around corners without heat fusion."
     }
   ],
   "keyPoints": [
diff --git a/projects/sanad/product/messages/ar/academy.json b/projects/sanad/product/messages/ar/academy.json
index 8dedb8e..ad0708d 100644
--- a/projects/sanad/product/messages/ar/academy.json
+++ b/projects/sanad/product/messages/ar/academy.json
@@ -95,6 +95,13 @@
     "compareBad": "تجنّب هذا",
     "termsHeading": "مصطلحات أساسية",
     "videoUnavailable": "مقطع فيديو ({caption})",
+    "pictureWanted": "صورة مطلوبة",
+    "pictureCreditAi": "رسم توضيحي بالذكاء الاصطناعي",
+    "pictureCreditPhoto": "صورة",
+    "pictureCreditDrawing": "رسم",
+    "pictureOpen": "فتح الصورة بحجم أكبر",
+    "pictureDialogLabel": "معاينة الصورة",
+    "pictureClose": "إغلاق",
     "keyPointsHeading": "نقاط أساسية للتذكّر",
     "exerciseHeading": "التمرين العملي",
     "exerciseSafetyHeading": "السلامة أولاً",
diff --git a/projects/sanad/product/messages/en/academy.json b/projects/sanad/product/messages/en/academy.json
index b674fe8..6def6b1 100644
--- a/projects/sanad/product/messages/en/academy.json
+++ b/projects/sanad/product/messages/en/academy.json
@@ -95,6 +95,13 @@
     "compareBad": "Avoid this",
     "termsHeading": "Key terms",
     "videoUnavailable": "Video clip ({caption})",
+    "pictureWanted": "Picture wanted",
+    "pictureCreditAi": "AI illustration",
+    "pictureCreditPhoto": "Photo",
+    "pictureCreditDrawing": "Drawing",
+    "pictureOpen": "Open larger picture",
+    "pictureDialogLabel": "Picture preview",
+    "pictureClose": "Close",
     "keyPointsHeading": "Key points to remember",
     "exerciseHeading": "Practical exercise",
     "exerciseSafetyHeading": "Safety first",
diff --git a/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx
index fe1a5ce..4d67203 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx
@@ -47,7 +47,7 @@ export default async function AcademyLessonPage({ params }: LessonPageProps) {
       />
 
       {lesson.hasContent && lesson.content ? (
-        <LessonReader lesson={lesson} locale={locale} />
+        <LessonReader lesson={lesson} locale={locale} isAdmin={user.role === 'admin'} />
       ) : (
         <EmptyState
           icon={<BookOpen className="h-6 w-6" />}
diff --git a/projects/sanad/product/src/modules/academy/components/LessonBody.tsx b/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
index dd87de7..dd732a9 100644
--- a/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
+++ b/projects/sanad/product/src/modules/academy/components/LessonBody.tsx
@@ -1,6 +1,6 @@
 'use client';
 
-import { useEffect, useRef, type ReactNode } from 'react';
+import { useEffect, useRef, useState, type ReactNode } from 'react';
 import {
   Check,
   CircleCheck,
@@ -12,22 +12,65 @@ import {
 import { useTranslations } from 'next-intl';
 import { Card, Notice, RichText, Tech, Term } from '@/components/ui';
 import { cn } from '@/lib/cn';
-import type { DiagramSpec, LessonContentPublic } from '../types';
+import {
+  getUploadThumbUrl,
+  getUploadUrl,
+} from '@/modules/uploads/types';
+import type { DiagramSpec, LessonContentPublic, VideoBlock } from '../types';
 import { diagramList } from '../diagram-list';
+import { LessonPicture } from './LessonPicture';
 
 export type LessonBodyProps = {
   content: LessonContentPublic;
   renderDiagram?: (spec: DiagramSpec, heading: string) => ReactNode;
   reachedBlocks?: readonly number[];
   onReachBlock?: (blockIndex: number) => void;
+  isAdmin?: boolean;
   className?: string;
 };
 
+function LessonVideo({ block }: { block: VideoBlock }) {
+  const t = useTranslations('academy.lesson');
+  const [unavailable, setUnavailable] = useState(false);
+
+  if (unavailable || !block.uploadId) {
+    return (
+      <Card padding="md" className="flex items-center gap-3 bg-page">
+        <span
+          aria-hidden="true"
+          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
+        >
+          <Film className="h-5 w-5" />
+        </span>
+        <figcaption className="text-sm text-muted">
+          {t('videoUnavailable', { caption: block.caption })}
+        </figcaption>
+      </Card>
+    );
+  }
+
+  return (
+    <Card padding="md" className="flex flex-col gap-3">
+      <video
+        data-testid="lesson-video"
+        controls
+        preload="metadata"
+        poster={getUploadThumbUrl(block.uploadId)}
+        src={getUploadUrl(block.uploadId)}
+        onError={() => setUnavailable(true)}
+        className="aspect-video w-full rounded-card bg-black"
+      />
+      <figcaption className="text-sm text-muted">{block.caption}</figcaption>
+    </Card>
+  );
+}
+
 export function LessonBody({
   content,
   renderDiagram,
   reachedBlocks,
   onReachBlock,
+  isAdmin = false,
   className,
 }: LessonBodyProps) {
   const t = useTranslations('academy.lesson');
@@ -131,7 +174,13 @@ export function LessonBody({
             );
 
           case 'steps':
-          case 'order':
+          case 'order': {
+            const picturesByStep = new Map(
+              (block.pictures ?? []).map((stepPicture) => [
+                stepPicture.step,
+                stepPicture.picture,
+              ]),
+            );
             return (
               <section
                 key={blockId}
@@ -145,26 +194,61 @@ export function LessonBody({
                 </h2>
                 <Card padding="md">
                   <ol className="flex flex-col gap-3">
-                    {block.items.map((stepText, stepIdx) => (
-                      <li
-                        key={`${blockId}-step-${stepIdx}`}
-                        className="flex items-start gap-3"
-                      >
-                        <span
-                          aria-hidden="true"
-                          className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
+                    {block.items.map((stepText, stepIdx) => {
+                      const stepPicture = picturesByStep.get(stepIdx);
+                      return (
+                        <li
+                          key={`${blockId}-step-${stepIdx}`}
+                          className="flex items-start gap-3"
                         >
-                          <Tech>{stepIdx + 1}</Tech>
-                        </span>
-                        <div className="min-w-0 flex-1">
-                          <RichText text={stepText} />
-                        </div>
-                      </li>
-                    ))}
+                          <span
+                            aria-hidden="true"
+                            className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary"
+                          >
+                            <Tech>{stepIdx + 1}</Tech>
+                          </span>
+                          <div className="min-w-0 flex-1">
+                            <RichText text={stepText} />
+                            {stepPicture ? (
+                              <LessonPicture
+                                picture={stepPicture}
+                                isAdmin={isAdmin}
+                                className="mt-3 max-w-md"
+                              />
+                            ) : null}
+                          </div>
+                        </li>
+                      );
+                    })}
                   </ol>
                 </Card>
               </section>
             );
+          }
+
+          case 'image': {
+            if (!block.picture.uploadId && !isAdmin) {
+              return null;
+            }
+            return (
+              <section
+                key={blockId}
+                id={blockId}
+                data-block-index={index}
+                data-testid="lesson-image"
+                className="flex flex-col gap-3 scroll-mt-20"
+              >
+                <h2 className="text-xl font-semibold text-ink">
+                  {block.heading}
+                </h2>
+                <LessonPicture
+                  picture={block.picture}
+                  caption={block.caption}
+                  isAdmin={isAdmin}
+                />
+              </section>
+            );
+          }
 
           case 'warning':
             return (
@@ -330,20 +414,7 @@ export function LessonBody({
                 data-block-index={index}
                 className="scroll-mt-20"
               >
-                <Card
-                  padding="md"
-                  className="flex items-center gap-3 bg-page"
-                >
-                  <span
-                    aria-hidden="true"
-                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
-                  >
-                    <Film className="h-5 w-5" />
-                  </span>
-                  <figcaption className="text-sm text-muted">
-                    {t('videoUnavailable', { caption: block.caption })}
-                  </figcaption>
-                </Card>
+                <LessonVideo block={block} />
               </figure>
             );
         }
diff --git a/projects/sanad/product/src/modules/academy/components/LessonPicture.tsx b/projects/sanad/product/src/modules/academy/components/LessonPicture.tsx
new file mode 100644
index 0000000..2f12f40
--- /dev/null
+++ b/projects/sanad/product/src/modules/academy/components/LessonPicture.tsx
@@ -0,0 +1,155 @@
+'use client';
+
+/* eslint-disable @next/next/no-img-element */
+// Lesson pictures are served from the authenticated /api/uploads routes.
+
+import { useEffect, useId, useState } from 'react';
+import { X } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { IconButton } from '@/components/ui';
+import { cn } from '@/lib/cn';
+import { getUploadThumbUrl, getUploadUrl } from '@/modules/uploads/types';
+import type { Picture, PictureCredit } from '../types';
+
+export type LessonPictureProps = {
+  picture: Picture;
+  caption?: string;
+  isAdmin?: boolean;
+  className?: string;
+};
+
+const CREDIT_KEYS: Record<
+  PictureCredit,
+  'pictureCreditAi' | 'pictureCreditPhoto' | 'pictureCreditDrawing'
+> = {
+  ai_illustration: 'pictureCreditAi',
+  photo: 'pictureCreditPhoto',
+  drawing: 'pictureCreditDrawing',
+};
+
+export function LessonPicture({
+  picture,
+  caption,
+  isAdmin = false,
+  className,
+}: LessonPictureProps) {
+  const t = useTranslations('academy.lesson');
+  const [open, setOpen] = useState(false);
+  const titleId = useId();
+
+  useEffect(() => {
+    if (!open) {
+      return;
+    }
+    const handleKeyDown = (event: KeyboardEvent) => {
+      if (event.key === 'Escape') {
+        event.preventDefault();
+        setOpen(false);
+      }
+    };
+    window.addEventListener('keydown', handleKeyDown);
+    return () => {
+      window.removeEventListener('keydown', handleKeyDown);
+    };
+  }, [open]);
+
+  if (!picture.uploadId) {
+    if (!isAdmin) {
+      return null;
+    }
+    return (
+      <div
+        data-testid="lesson-picture-wanted"
+        className={cn(
+          'flex flex-col gap-2 rounded-card border border-dashed border-line bg-page p-4 text-start',
+          className,
+        )}
+      >
+        <p className="text-sm font-semibold text-ink">{t('pictureWanted')}</p>
+        <p className="text-sm text-muted">{picture.brief}</p>
+      </div>
+    );
+  }
+
+  const uploadId = picture.uploadId;
+  const thumbUrl = getUploadThumbUrl(uploadId);
+  const fullUrl = getUploadUrl(uploadId);
+  const creditLabel = picture.credit ? t(CREDIT_KEYS[picture.credit]) : null;
+  const hasCaption = Boolean(caption && caption.trim().length > 0);
+
+  return (
+    <figure
+      data-testid="lesson-picture"
+      className={cn('flex flex-col gap-2', className)}
+    >
+      <button
+        type="button"
+        aria-label={t('pictureOpen')}
+        onClick={() => setOpen(true)}
+        className="group block w-full overflow-hidden rounded-card border border-line bg-page text-start focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary"
+      >
+        <span className="block aspect-[4/3] w-full overflow-hidden">
+          <img
+            src={thumbUrl}
+            alt={picture.alt}
+            loading="lazy"
+            className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-[1.01]"
+          />
+        </span>
+      </button>
+
+      {hasCaption ? (
+        <figcaption className="text-sm text-muted">{caption}</figcaption>
+      ) : null}
+      {creditLabel ? (
+        <span
+          data-testid="lesson-picture-credit"
+          className="text-xs font-medium text-muted"
+        >
+          {creditLabel}
+        </span>
+      ) : null}
+
+      {open ? (
+        <div
+          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
+          onClick={(event) => {
+            if (event.target === event.currentTarget) {
+              setOpen(false);
+            }
+          }}
+        >
+          <div
+            role="dialog"
+            aria-modal="true"
+            aria-labelledby={titleId}
+            className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-card border border-line bg-card p-0 text-start text-ink shadow-[var(--shadow-float)]"
+          >
+            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
+              <h2
+                id={titleId}
+                className="min-w-0 flex-1 truncate text-base font-semibold text-ink"
+              >
+                {hasCaption ? caption : t('pictureDialogLabel')}
+              </h2>
+              <IconButton
+                label={t('pictureClose')}
+                variant="quiet"
+                onClick={() => setOpen(false)}
+              >
+                <X className="h-5 w-5" />
+              </IconButton>
+            </div>
+            <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-page p-3">
+              <img
+                src={fullUrl}
+                alt={picture.alt}
+                className="block max-h-[75dvh] max-w-full object-contain"
+              />
+            </div>
+          </div>
+        </div>
+      ) : null}
+    </figure>
+  );
+}
diff --git a/projects/sanad/product/src/modules/academy/components/LessonReader.tsx b/projects/sanad/product/src/modules/academy/components/LessonReader.tsx
index 2fcfba4..fe22591 100644
--- a/projects/sanad/product/src/modules/academy/components/LessonReader.tsx
+++ b/projects/sanad/product/src/modules/academy/components/LessonReader.tsx
@@ -29,6 +29,7 @@ import { Quiz } from './Quiz';
 export type LessonReaderProps = {
   lesson: LessonViewData;
   locale: LocaleCode;
+  isAdmin?: boolean;
 };
 
 function getBlockLabel(
@@ -39,6 +40,7 @@ function getBlockLabel(
     case 'text':
     case 'steps':
     case 'order':
+    case 'image':
       return block.heading;
     case 'warning':
       return labels.warning;
@@ -53,7 +55,11 @@ function getBlockLabel(
   }
 }
 
-export function LessonReader({ lesson, locale }: LessonReaderProps) {
+export function LessonReader({
+  lesson,
+  locale,
+  isAdmin = false,
+}: LessonReaderProps) {
   const t = useTranslations('academy.lesson');
   const router = useRouter();
 
@@ -249,6 +255,7 @@ export function LessonReader({ lesson, locale }: LessonReaderProps) {
             onReachBlock={(index) => {
               void handleReachBlock(index);
             }}
+            isAdmin={isAdmin}
           />
 
           {lesson.quizState.hasQuiz ? (
diff --git a/projects/sanad/product/src/modules/academy/content-checks.ts b/projects/sanad/product/src/modules/academy/content-checks.ts
index acd927f..c1166db 100644
--- a/projects/sanad/product/src/modules/academy/content-checks.ts
+++ b/projects/sanad/product/src/modules/academy/content-checks.ts
@@ -11,11 +11,13 @@ import {
   type CoursesCategoryOutline,
   type CoursesFile,
   type LessonContent,
+  type Picture,
 } from './types';
 
 export type AcademyCheckOptions = {
   field?: string;
   levels?: number[];
+  allowUploads?: boolean;
 };
 
 export type AcademyContentIssue = {
@@ -121,6 +123,15 @@ function error(
   issues.push({ file, reason, severity: 'error', ...extra });
 }
 
+function warning(
+  issues: AcademyContentIssue[],
+  file: string,
+  reason: string,
+  extra: Partial<AcademyContentIssue> = {},
+): void {
+  issues.push({ file, reason, severity: 'warning', ...extra });
+}
+
 function schemaErrors(
   issues: AcademyContentIssue[],
   file: string,
@@ -433,12 +444,87 @@ function hasDimension(spec: DiagramSpec): boolean {
   return spec.type === 'dimension' || (spec.type === 'compare' && (hasDimension(spec.right) || hasDimension(spec.wrong)));
 }
 
+function containsForbiddenPictureWord(text: string): string | null {
+  const englishWords = ['text', 'label', 'logo', 'brand', 'number'];
+  for (const word of englishWords) {
+    if (new RegExp(`(?<![a-z0-9])${word}(?:s|es|ed|d|ing|led|ling)?(?![a-z0-9])`, 'i').test(text)) {
+      return word;
+    }
+  }
+  const arabicWords = [
+    'نص',
+    'نصا',
+    'نصي',
+    'نصوص',
+    'شعار',
+    'شعارا',
+    'شعاري',
+    'شعارات',
+    'علامة تجارية',
+    'علامات تجارية',
+    'رقم',
+    'رقما',
+    'رقمي',
+    'أرقام',
+    'ارقام',
+    'أرقاما',
+    'ارقاما',
+  ];
+  for (const word of arabicWords) {
+    if (containsPhrase(text, word)) {
+      return word;
+    }
+  }
+  return null;
+}
+
+function collectLessonPictureEntries(content: LessonContent): Array<{
+  picture: Picture;
+  path: string;
+  caption?: string;
+  blockIndex: number;
+}> {
+  const entries: Array<{
+    picture: Picture;
+    path: string;
+    caption?: string;
+    blockIndex: number;
+  }> = [];
+  content.blocks.forEach((block, blockIndex) => {
+    if (block.type === 'image') {
+      entries.push({
+        picture: block.picture,
+        path: `blocks[${blockIndex}].picture`,
+        caption: block.caption,
+        blockIndex,
+      });
+    } else if (block.type === 'steps' || block.type === 'order') {
+      (block.pictures ?? []).forEach((stepPicture, pictureIndex) => {
+        entries.push({
+          picture: stepPicture.picture,
+          path: `blocks[${blockIndex}].pictures[${pictureIndex}].picture`,
+          blockIndex,
+        });
+      });
+    }
+  });
+  return entries;
+}
+
+function pictureStepKey(block: Extract<LessonContent['blocks'][number], { type: 'steps' | 'order' }>): string {
+  return (block.pictures ?? [])
+    .map((stepPicture) => stepPicture.step)
+    .sort((a, b) => a - b)
+    .join(',');
+}
+
 function checkLessonContent(
   content: LessonContent,
   file: string,
   locale: 'en' | 'ar',
   location: LessonLocation,
   danger: DangerConfig,
+  allowUploads: boolean,
   issues: AcademyContentIssue[],
 ): void {
   const extra = { field: location.field, slug: location.outline.slug, level: location.level };
@@ -471,6 +557,63 @@ function checkLessonContent(
     if (new Set(normalized).size !== normalized.length) error(issues, file, `Quiz question "${question.id}" has duplicate options.`, extra);
   }
   if (content.quiz.length > 0 && new Set(content.quiz.map((question) => question.answer)).size === 1) error(issues, file, 'Quiz answer positions must not all be the same.', extra);
+
+  const pictureEntries = collectLessonPictureEntries(content);
+  if (pictureEntries.length < 2 || pictureEntries.length > 6) {
+    error(issues, file, `Lesson must contain 2-6 pictures in all (found ${pictureEntries.length}).`, extra);
+  }
+  for (const entry of pictureEntries) {
+    const briefLength = entry.picture.brief.trim().length;
+    if (briefLength < 20 || briefLength > 300) {
+      error(issues, file, `Picture brief at ${entry.path} must contain 20-300 characters (found ${briefLength}).`, extra);
+    }
+    const altLength = entry.picture.alt.trim().length;
+    if (altLength < 5 || altLength > 150) {
+      error(issues, file, `Picture alt text at ${entry.path} must contain 5-150 characters (found ${altLength}).`, extra);
+    }
+    if (entry.caption !== undefined) {
+      const captionLength = entry.caption.trim().length;
+      if (captionLength > 200) {
+        error(issues, file, `Image caption at blocks[${entry.blockIndex}] must contain 0-200 characters (found ${captionLength}).`, extra);
+      }
+    }
+    if (!allowUploads) {
+      if (entry.picture.uploadId !== undefined) {
+        error(issues, file, `Lesson file must not contain uploadId at ${entry.path}.`, extra);
+      }
+      if (entry.picture.credit !== undefined) {
+        error(issues, file, `Lesson file must not contain credit at ${entry.path}.`, extra);
+      }
+    } else if (entry.picture.uploadId !== undefined && !entry.picture.credit) {
+      error(issues, file, `Picture with uploadId must include credit at ${entry.path}.`, extra);
+    }
+    const forbidden = containsForbiddenPictureWord(entry.picture.brief);
+    if (forbidden) {
+      warning(issues, file, `Picture brief at ${entry.path} should not ask for text, numbers, brands or logos (found "${forbidden}").`, extra);
+    }
+  }
+  content.blocks.forEach((block, blockIndex) => {
+    if (block.type !== 'steps' && block.type !== 'order') {
+      return;
+    }
+    const pictures = block.pictures ?? [];
+    const seenSteps = new Set<number>();
+    for (const stepPicture of pictures) {
+      if (!Number.isInteger(stepPicture.step)) {
+        error(issues, file, `Picture step at blocks[${blockIndex}] must be a whole number.`, extra);
+      } else if (stepPicture.step < 0 || stepPicture.step >= block.items.length) {
+        error(issues, file, `Picture step ${stepPicture.step} at blocks[${blockIndex}] points to a missing item (block has ${block.items.length} items).`, extra);
+      }
+      if (seenSteps.has(stepPicture.step)) {
+        error(issues, file, `At most one picture is allowed per step at blocks[${blockIndex}] step ${stepPicture.step}.`, extra);
+      }
+      seenSteps.add(stepPicture.step);
+    }
+    if (block.items.length >= 3 && pictures.length === 0) {
+      warning(issues, file, `Steps or order block at blocks[${blockIndex}] with ${block.items.length} items should include at least one step picture.`, extra);
+    }
+  });
+
   checkClaims(content, file, issues, extra);
   const dangerVerbs = dangerForLesson(danger, location);
   if (dangerVerbs.length > 0) {
@@ -488,7 +631,26 @@ function checkLanguagePair(pair: LessonPair, file: string, issues: AcademyConten
   if (en.objectiveBlocks.join(',') !== ar.objectiveBlocks.join(',')) error(issues, file, 'English and Arabic objectiveBlocks differ.', extra);
   if (en.blocks.length !== ar.blocks.length) error(issues, file, 'English and Arabic block counts differ.', extra);
   for (let index = 0; index < Math.min(en.blocks.length, ar.blocks.length); index += 1) {
-    if (en.blocks[index]?.type !== ar.blocks[index]?.type) error(issues, file, `English and Arabic block type differs at index ${index}.`, extra);
+    const enBlock = en.blocks[index];
+    const arBlock = ar.blocks[index];
+    if (enBlock?.type !== arBlock?.type) error(issues, file, `English and Arabic block type differs at index ${index}.`, extra);
+    if (
+      enBlock &&
+      arBlock &&
+      (enBlock.type === 'steps' || enBlock.type === 'order') &&
+      (arBlock.type === 'steps' || arBlock.type === 'order')
+    ) {
+      const enSteps = pictureStepKey(enBlock);
+      const arSteps = pictureStepKey(arBlock);
+      if (enSteps !== arSteps) {
+        error(
+          issues,
+          file,
+          `English and Arabic picture places differ at block ${index} (step pictures: ${enSteps || 'none'} vs ${arSteps || 'none'}); pictures must be in the same places.`,
+          extra,
+        );
+      }
+    }
   }
   if (en.quiz.length !== ar.quiz.length) error(issues, file, 'English and Arabic quiz question counts differ.', extra);
   for (let index = 0; index < Math.min(en.quiz.length, ar.quiz.length); index += 1) {
@@ -641,7 +803,15 @@ export function checkAcademyContent(dir: string, options: AcademyCheckOptions =
       if (!parsed.success) schemaErrors(issues, relative, parsed, { field: location.field, slug, level: location.level });
       else {
         pair[locale] = parsed.data;
-        checkLessonContent(parsed.data, relative, locale, location, danger, issues);
+        checkLessonContent(
+          parsed.data,
+          relative,
+          locale,
+          location,
+          danger,
+          options.allowUploads === true,
+          issues,
+        );
       }
     } catch (cause) {
       error(issues, relative, `Invalid JSON: ${cause instanceof Error ? cause.message : String(cause)}`, { field: location.field, slug });
diff --git a/projects/sanad/product/src/modules/academy/media.ts b/projects/sanad/product/src/modules/academy/media.ts
new file mode 100644
index 0000000..d5a6d0f
--- /dev/null
+++ b/projects/sanad/product/src/modules/academy/media.ts
@@ -0,0 +1,92 @@
+import 'server-only';
+import { and, eq, or, sql } from 'drizzle-orm';
+import type { Db } from '@/db/client';
+import { lessonContents } from '@/db/schema';
+import type { LessonContent } from './types';
+
+/**
+ * All upload ids referenced by a lesson's image blocks, step pictures and
+ * video blocks, without duplicates and in reading order.
+ */
+export function collectLessonUploadIds(content: LessonContent): string[] {
+  const ids: string[] = [];
+  const add = (value: unknown): void => {
+    if (typeof value === 'string' && value.trim().length > 0 && !ids.includes(value)) {
+      ids.push(value);
+    }
+  };
+
+  const blocks: unknown = content?.blocks;
+  if (!Array.isArray(blocks)) {
+    return ids;
+  }
+
+  for (const rawBlock of blocks) {
+    if (!rawBlock || typeof rawBlock !== 'object') {
+      continue;
+    }
+    const block = rawBlock as {
+      type?: unknown;
+      uploadId?: unknown;
+      picture?: { uploadId?: unknown };
+      pictures?: unknown;
+    };
+    if (block.type === 'video') {
+      add(block.uploadId);
+    } else if (block.type === 'image') {
+      add(block.picture?.uploadId);
+    } else if (block.type === 'steps' || block.type === 'order') {
+      if (!Array.isArray(block.pictures)) {
+        continue;
+      }
+      for (const rawPicture of block.pictures) {
+        if (!rawPicture || typeof rawPicture !== 'object') {
+          continue;
+        }
+        add((rawPicture as { picture?: { uploadId?: unknown } }).picture?.uploadId);
+      }
+    }
+  }
+
+  return ids;
+}
+
+/**
+ * True when the upload id appears in an image block, step picture or video
+ * block of at least one published lesson_contents row. Uses one query.
+ */
+export async function isLessonMediaUpload(
+  db: Db,
+  uploadId: string,
+): Promise<boolean> {
+  if (typeof uploadId !== 'string' || uploadId.trim().length === 0) {
+    return false;
+  }
+
+  const videoContainment = JSON.stringify({
+    blocks: [{ type: 'video', uploadId }],
+  });
+  const imageContainment = JSON.stringify({
+    blocks: [{ type: 'image', picture: { uploadId } }],
+  });
+  const stepContainment = JSON.stringify({
+    blocks: [{ pictures: [{ picture: { uploadId } }] }],
+  });
+
+  const [row] = await db
+    .select({ id: lessonContents.id })
+    .from(lessonContents)
+    .where(
+      and(
+        eq(lessonContents.status, 'published'),
+        or(
+          sql`${lessonContents.content} @> ${videoContainment}::jsonb`,
+          sql`${lessonContents.content} @> ${imageContainment}::jsonb`,
+          sql`${lessonContents.content} @> ${stepContainment}::jsonb`,
+        ),
+      ),
+    )
+    .limit(1);
+
+  return Boolean(row);
+}
diff --git a/projects/sanad/product/src/modules/academy/types.ts b/projects/sanad/product/src/modules/academy/types.ts
index 9721dde..84cd28c 100644
--- a/projects/sanad/product/src/modules/academy/types.ts
+++ b/projects/sanad/product/src/modules/academy/types.ts
@@ -12,6 +12,27 @@ export type { DiagramSpec } from '@/lib/diagram-spec';
 
 export type AcademyLevelNumber = 1 | 2 | 3 | 4;
 
+export type PictureCredit = 'ai_illustration' | 'photo' | 'drawing';
+
+export type Picture = {
+  brief: string;
+  alt: string;
+  uploadId?: string;
+  credit?: PictureCredit;
+};
+
+export type ImageBlock = {
+  type: 'image';
+  heading: string;
+  picture: Picture;
+  caption: string;
+};
+
+export type StepPicture = {
+  step: number;
+  picture: Picture;
+};
+
 export type TextBlock = {
   type: 'text';
   heading: string;
@@ -22,12 +43,14 @@ export type StepsBlock = {
   type: 'steps';
   heading: string;
   items: string[];
+  pictures?: StepPicture[];
 };
 
 export type OrderBlock = {
   type: 'order';
   heading: string;
   items: string[];
+  pictures?: StepPicture[];
 };
 
 export type WarningBlock = {
@@ -68,6 +91,7 @@ export type Block =
   | TextBlock
   | StepsBlock
   | OrderBlock
+  | ImageBlock
   | WarningBlock
   | CompareBlock
   | TermsBlock
@@ -129,11 +153,34 @@ const textBlockSchema = z
   })
   .strict();
 
+export const pictureCreditSchema = z.enum([
+  'ai_illustration',
+  'photo',
+  'drawing',
+]);
+
+export const pictureSchema = z
+  .object({
+    brief: nonEmptyString,
+    alt: nonEmptyString,
+    uploadId: nonEmptyString.optional(),
+    credit: pictureCreditSchema.optional(),
+  })
+  .strict();
+
+export const stepPictureSchema = z
+  .object({
+    step: z.number().int().min(0),
+    picture: pictureSchema,
+  })
+  .strict();
+
 const stepsBlockSchema = z
   .object({
     type: z.literal('steps'),
     heading: nonEmptyString,
     items: z.array(nonEmptyString).min(1),
+    pictures: z.array(stepPictureSchema).optional(),
   })
   .strict();
 
@@ -142,6 +189,16 @@ const orderBlockSchema = z
     type: z.literal('order'),
     heading: nonEmptyString,
     items: z.array(nonEmptyString).min(1),
+    pictures: z.array(stepPictureSchema).optional(),
+  })
+  .strict();
+
+const imageBlockSchema = z
+  .object({
+    type: z.literal('image'),
+    heading: nonEmptyString,
+    picture: pictureSchema,
+    caption: z.string(),
   })
   .strict();
 
@@ -197,6 +254,7 @@ const rawBlockSchema = z.discriminatedUnion('type', [
   textBlockSchema,
   stepsBlockSchema,
   orderBlockSchema,
+  imageBlockSchema,
   warningBlockSchema,
   compareBlockSchema,
   termsBlockSchema,
diff --git a/projects/sanad/product/src/modules/uploads/service.ts b/projects/sanad/product/src/modules/uploads/service.ts
index 044a1c4..7821c6f 100644
--- a/projects/sanad/product/src/modules/uploads/service.ts
+++ b/projects/sanad/product/src/modules/uploads/service.ts
@@ -6,6 +6,7 @@ import { getDocumentProxy } from 'unpdf';
 import arUploads from '../../../messages/ar/uploads.json';
 import enUploads from '../../../messages/en/uploads.json';
 import { getDb, type Db } from '@/db/client';
+import { isLessonMediaUpload } from '@/modules/academy/media';
 import {
   documents,
   messages,
@@ -52,7 +53,22 @@ export type UploadAccessRule = (
 export const ownerUploadAccessRule: UploadAccessRule = (user, upload) =>
   upload.userId === user.id;
 
-export const uploadAccessRules: UploadAccessRule[] = [ownerUploadAccessRule];
+export const lessonMediaUploadAccessRule: UploadAccessRule = async (user, upload) => {
+  if (!user.id) {
+    return false;
+  }
+  try {
+    const db = await getDb();
+    return await isLessonMediaUpload(db, upload.id);
+  } catch {
+    return false;
+  }
+};
+
+export const uploadAccessRules: UploadAccessRule[] = [
+  ownerUploadAccessRule,
+  lessonMediaUploadAccessRule,
+];
 
 export async function canReadUpload(
   user: UploadAccessUser,
diff --git a/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json b/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json
index 6d4b0c2..d415bc2 100644
--- a/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json
+++ b/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.ar.json
@@ -38,6 +38,10 @@
         "راقب المنطقة كاملة قبل الاقتراب من التفاصيل.",
         "سجل الوصلات والعلامات الظاهرة دون تحريكها.",
         "راجع ملاحظاتك وقارنها بالتشغيل الطبيعي."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "لقطة قريبة أسفل مجلى المطبخ تُظهر يدًا تتتبع أنبوب تغذية ظاهرًا نحو محبس عزل، واليدان جافتان، والخزانة خالية.", "alt": "يد تتتبع أنبوب تغذية ظاهرًا نحو محبس عزل أسفل المجلى." } },
+        { "step": 2, "picture": { "brief": "منظر بمستوى العين لرسم يدوي بسيط على ورقة يوضح مسار المياه ونقطة العزل، ممسوك بجانب تركيبة، واليدان جافتان.", "alt": "رسم يدوي بسيط لمسار مياه بجانب تركيبة." } }
       ]
     },
     {
diff --git a/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json b/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json
index 03ce92d..f1daa50 100644
--- a/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json
+++ b/projects/sanad/product/tests/fixtures/academy/good/lessons/plumbing/fixture-water-awareness.en.json
@@ -41,6 +41,10 @@
         "Observe the whole area and note ordinary conditions before focusing on a symptom.",
         "Trace and record visible routes, labels, joints, and isolation points without moving them.",
         "Compare later observations from the same positions and review unresolved questions safely."
+      ],
+      "pictures": [
+        { "step": 0, "picture": { "brief": "Close view under a kitchen sink showing a hand tracing a visible supply pipe toward an isolation valve, dry hands, cabinet clear.", "alt": "Hand tracing a visible supply pipe toward a valve under a sink." } },
+        { "step": 2, "picture": { "brief": "Eye-level view of a simple hand-drawn floor sketch showing a water route and an isolation point, held beside a fixture, dry hands.", "alt": "Simple floor sketch of a water route held beside a fixture." } }
       ]
     },
     {
diff --git a/projects/sanad/product/tests/unit/academy/kit.test.ts b/projects/sanad/product/tests/unit/academy/kit.test.ts
index 6dbfcd2..3c87b5c 100644
--- a/projects/sanad/product/tests/unit/academy/kit.test.ts
+++ b/projects/sanad/product/tests/unit/academy/kit.test.ts
@@ -378,3 +378,167 @@ describe('syllabus-aware academy loader', () => {
     }
   });
 });
+
+describe('lesson picture slots and media checks', () => {
+  function editFixtureLesson(
+    dir: string,
+    locale: 'en' | 'ar',
+    edit: (lesson: LessonContent) => void,
+  ): void {
+    const file = lessonFiles(dir)[locale === 'en' ? 0 : 1]!;
+    const lesson = JSON.parse(fs.readFileSync(file, 'utf8')) as LessonContent;
+    edit(lesson);
+    fs.writeFileSync(file, `${JSON.stringify(lesson, null, 2)}\n`);
+  }
+
+  function orderBlock(lesson: LessonContent) {
+    const block = lesson.blocks.find(
+      (item): item is Extract<LessonContent['blocks'][number], { type: 'order' }> =>
+        item.type === 'order',
+    );
+    if (!block) throw new Error('Fixture order block is missing.');
+    return block;
+  }
+
+  function extraImageBlock() {
+    return {
+      type: 'image' as const,
+      heading: 'Extra picture',
+      picture: {
+        brief: 'A simple view of a pipe joint with two hands working.',
+        alt: 'Pipe joint with hands.',
+      },
+      caption: '',
+    };
+  }
+
+  it('rejects uploadId and credit in lesson files but allows them with credit when allowUploads is set', () => {
+    const dir = temporaryFixture('academy-media-upload-');
+    try {
+      editFixtureLesson(dir, 'ar', (lesson) => {
+        orderBlock(lesson).pictures![0]!.picture.credit = 'photo';
+      });
+      const creditOnly = checkAcademyContent(dir);
+      expect(creditOnly.ok).toBe(false);
+      expect(creditOnly.issues.some((issue) => /credit/i.test(issue.reason))).toBe(true);
+
+      editFixtureLesson(dir, 'en', (lesson) => {
+        orderBlock(lesson).pictures![0]!.picture.uploadId = '00000000-0000-4000-8000-000000000001';
+      });
+      const uploadWithoutCredit = checkAcademyContent(dir);
+      expect(uploadWithoutCredit.ok).toBe(false);
+      expect(uploadWithoutCredit.issues.some((issue) => /uploadId/i.test(issue.reason))).toBe(true);
+
+      const allowedWithoutCredit = checkAcademyContent(dir, { allowUploads: true });
+      expect(allowedWithoutCredit.ok).toBe(false);
+      expect(allowedWithoutCredit.issues.some((issue) => /must include credit/i.test(issue.reason))).toBe(true);
+
+      editFixtureLesson(dir, 'en', (lesson) => {
+        orderBlock(lesson).pictures![0]!.picture.credit = 'photo';
+      });
+      const allowed = checkAcademyContent(dir, { allowUploads: true });
+      expect(allowed.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
+      expect(allowed.ok).toBe(true);
+    } finally {
+      fs.rmSync(dir, { recursive: true, force: true });
+    }
+  });
+
+  it('requires 2 to 6 pictures in all, rejecting one or seven', () => {
+    const dirOne = temporaryFixture('academy-media-one-');
+    try {
+      for (const locale of ['en', 'ar'] as const) {
+        editFixtureLesson(dirOne, locale, (lesson) => {
+          const block = orderBlock(lesson);
+          block.pictures = block.pictures!.slice(0, 1);
+        });
+      }
+      const result = checkAcademyContent(dirOne);
+      expect(result.ok).toBe(false);
+      expect(result.issues.some((issue) => /2-6 pictures.*found 1/i.test(issue.reason))).toBe(true);
+    } finally {
+      fs.rmSync(dirOne, { recursive: true, force: true });
+    }
+
+    const dirSeven = temporaryFixture('academy-media-seven-');
+    try {
+      for (const locale of ['en', 'ar'] as const) {
+        editFixtureLesson(dirSeven, locale, (lesson) => {
+          for (let index = 0; index < 5; index += 1) {
+            lesson.blocks.push(extraImageBlock());
+          }
+        });
+      }
+      const result = checkAcademyContent(dirSeven);
+      expect(result.ok).toBe(false);
+      expect(result.issues.some((issue) => /2-6 pictures.*found 7/i.test(issue.reason))).toBe(true);
+    } finally {
+      fs.rmSync(dirSeven, { recursive: true, force: true });
+    }
+  });
+
+  it('rejects missing steps, duplicate steps and different English/Arabic picture places', () => {
+    const dirMissing = temporaryFixture('academy-media-step-');
+    try {
+      for (const locale of ['en', 'ar'] as const) {
+        editFixtureLesson(dirMissing, locale, (lesson) => {
+          orderBlock(lesson).pictures![0]!.step = 99;
+        });
+      }
+      const missing = checkAcademyContent(dirMissing);
+      expect(missing.ok).toBe(false);
+      expect(missing.issues.some((issue) => /points to a missing item/i.test(issue.reason))).toBe(true);
+    } finally {
+      fs.rmSync(dirMissing, { recursive: true, force: true });
+    }
+
+    const dirDuplicate = temporaryFixture('academy-media-duplicate-');
+    try {
+      for (const locale of ['en', 'ar'] as const) {
+        editFixtureLesson(dirDuplicate, locale, (lesson) => {
+          orderBlock(lesson).pictures![1]!.step = 0;
+        });
+      }
+      const duplicate = checkAcademyContent(dirDuplicate);
+      expect(duplicate.ok).toBe(false);
+      expect(duplicate.issues.some((issue) => /at most one picture/i.test(issue.reason))).toBe(true);
+    } finally {
+      fs.rmSync(dirDuplicate, { recursive: true, force: true });
+    }
+
+    const dirPlaces = temporaryFixture('academy-media-places-');
+    try {
+      editFixtureLesson(dirPlaces, 'ar', (lesson) => {
+        orderBlock(lesson).pictures![1]!.step = 1;
+      });
+      const places = checkAcademyContent(dirPlaces);
+      expect(places.ok).toBe(false);
+      expect(places.issues.some((issue) => /picture places differ/i.test(issue.reason))).toBe(true);
+    } finally {
+      fs.rmSync(dirPlaces, { recursive: true, force: true });
+    }
+  });
+
+  it('warns about requested text in briefs and about long step lists without pictures', () => {
+    const dir = temporaryFixture('academy-media-warnings-');
+    try {
+      for (const locale of ['en', 'ar'] as const) {
+        editFixtureLesson(dir, locale, (lesson) => {
+          orderBlock(lesson).pictures![0]!.picture.brief =
+            'Close view of a valve with a printed label and text beside the pipe.';
+          lesson.blocks.push({
+            type: 'steps',
+            heading: 'Extra steps',
+            items: ['First item', 'Second item', 'Third item'],
+          });
+        });
+      }
+      const result = checkAcademyContent(dir);
+      expect(result.ok).toBe(true);
+      expect(result.issues.some((issue) => issue.severity === 'warning' && /should not ask for text/i.test(issue.reason))).toBe(true);
+      expect(result.issues.some((issue) => issue.severity === 'warning' && /should include at least one step picture/i.test(issue.reason))).toBe(true);
+    } finally {
+      fs.rmSync(dir, { recursive: true, force: true });
+    }
+  });
+});
diff --git a/projects/sanad/product/tests/unit/academy/media.test.ts b/projects/sanad/product/tests/unit/academy/media.test.ts
new file mode 100644
index 0000000..3f86de2
--- /dev/null
+++ b/projects/sanad/product/tests/unit/academy/media.test.ts
@@ -0,0 +1,396 @@
+import crypto from 'node:crypto';
+import fs from 'node:fs/promises';
+import os from 'node:os';
+import path from 'node:path';
+import { createElement } from 'react';
+import { renderToStaticMarkup } from 'react-dom/server';
+import { eq } from 'drizzle-orm';
+import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import * as schema from '@/db/schema';
+import { LessonBody } from '@/modules/academy/components/LessonBody';
+import {
+  collectLessonUploadIds,
+  isLessonMediaUpload,
+} from '@/modules/academy/media';
+import type { LessonContent, LessonContentPublic } from '@/modules/academy/types';
+import {
+  canReadUpload,
+  createUpload,
+  deleteUpload,
+  getUpload,
+  getUploadRecordForAccess,
+} from '@/modules/uploads/service';
+import { LocalStorage } from '@/server/storage';
+import { createSmallJpeg } from '../../fixtures/uploads';
+
+const dbRef = vi.hoisted(() => ({ current: null as unknown }));
+
+vi.mock('@/db/client', async (importOriginal) => {
+  const actual = await importOriginal<typeof import('@/db/client')>();
+  return {
+    ...actual,
+    getDb: async () => {
+      if (!dbRef.current) throw new Error('Test database is not ready.');
+      return dbRef.current;
+    },
+  };
+});
+
+const testMessages: Record<string, string> = {
+  pictureWanted: 'Picture wanted',
+  pictureCreditAi: 'AI illustration',
+  pictureCreditPhoto: 'Photo',
+  pictureCreditDrawing: 'Drawing',
+  pictureOpen: 'Open larger picture',
+  pictureDialogLabel: 'Picture preview',
+  pictureClose: 'Close',
+  videoUnavailable: 'Video clip ({caption})',
+  keyPointsHeading: 'Key points',
+  exerciseHeading: 'Practical exercise',
+  exerciseSafetyHeading: 'Safety first',
+  exerciseStepsHeading: 'Steps',
+  exerciseDoneWhenHeading: 'Done when',
+  warningHeading: 'Safety note',
+  compareHeading: 'Good practice vs avoid',
+  compareGood: 'Do this',
+  compareBad: 'Avoid this',
+  termsHeading: 'Key terms',
+  diagramItemsLabel: 'Diagram items',
+  diagramRight: 'Right way',
+  diagramWrong: 'Wrong way',
+  diagramReason: 'Why:',
+};
+
+vi.mock('next-intl', () => ({
+  useTranslations: () => (key: string, values?: Record<string, string | number>) => {
+    let text = testMessages[key] ?? key;
+    if (values) {
+      for (const [name, value] of Object.entries(values)) {
+        text = text.replace(`{${name}}`, String(value));
+      }
+    }
+    return text;
+  },
+}));
+
+const sampleBrief = 'Close view of a hand turning a small valve beside a pipe.';
+const sampleAlt = 'Hand turning a small valve.';
+
+function picture(extra: Record<string, unknown> = {}) {
+  return {
+    brief: sampleBrief,
+    alt: sampleAlt,
+    ...extra,
+  };
+}
+
+function sampleContent(
+  blocks: LessonContent['blocks'],
+): LessonContent {
+  return {
+    minutes: 10,
+    recap: '',
+    objectiveBlocks: [],
+    intro: 'Intro',
+    blocks,
+    keyPoints: ['Remember this.'],
+    exercise: {
+      title: 'Exercise',
+      steps: ['Do the exercise.'],
+      doneWhen: 'The exercise is complete.',
+      safety: [],
+    },
+    quiz: [],
+  };
+}
+
+async function makeUser(db: Db, suffix: string): Promise<string> {
+  const id = crypto.randomUUID();
+  await db.insert(schema.user).values({
+    id,
+    name: `Media user ${suffix}`,
+    email: `media-${suffix}-${id.slice(0, 8)}@example.com`,
+  });
+  return id;
+}
+
+async function insertLessonContent(
+  db: Db,
+  content: LessonContent | Record<string, unknown>,
+  status: 'draft' | 'published' | 'rejected' = 'published',
+): Promise<string> {
+  const suffix = crypto.randomUUID();
+  const categorySlug = `media-cat-${suffix}`;
+  await db.insert(schema.categories).values({
+    slug: categorySlug,
+    icon: 'wrench',
+    name: { en: 'Media test', ar: 'اختبار' },
+    description: { en: 'Media test category', ar: 'فئة اختبار' },
+  });
+  const courseId = crypto.randomUUID();
+  await db.insert(schema.courses).values({
+    id: courseId,
+    categorySlug,
+    level: 1,
+    slug: `media-course-${suffix}`,
+    title: { en: 'Media course', ar: 'دورة' },
+    summary: { en: 'Media course summary', ar: 'ملخص' },
+    sort: 1,
+  });
+  const lessonId = crypto.randomUUID();
+  await db.insert(schema.lessons).values({
+    id: lessonId,
+    courseId,
+    slug: `media-lesson-${suffix}`,
+    sort: 1,
+    title: { en: 'Media lesson', ar: 'درس' },
+    objectives: [],
+    requires: [],
+    minutes: 10,
+  });
+  const contentId = crypto.randomUUID();
+  await db.insert(schema.lessonContents).values({
+    id: contentId,
+    lessonId,
+    locale: 'en',
+    version: 1,
+    content: { ...content } as Record<string, unknown>,
+    trust: 'general_ai',
+    status,
+  });
+  return contentId;
+}
+
+describe('lesson media upload collection and access', () => {
+  let db: Db;
+  let storageDir: string;
+  let storage: LocalStorage;
+
+  beforeEach(async () => {
+    db = await createTestDb();
+    dbRef.current = db;
+    storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-lesson-media-'));
+    storage = new LocalStorage(storageDir);
+  });
+
+  afterEach(async () => {
+    dbRef.current = null;
+    await fs.rm(storageDir, { recursive: true, force: true });
+  });
+
+  it('collects unique upload ids from image blocks, step pictures and video blocks in order', () => {
+    const content = sampleContent([
+      {
+        type: 'image',
+        heading: 'Image block',
+        picture: picture({ uploadId: 'image-1', credit: 'photo' }),
+        caption: 'Caption',
+      },
+      {
+        type: 'steps',
+        heading: 'Steps',
+        items: ['First', 'Second'],
+        pictures: [
+          { step: 0, picture: picture({ uploadId: 'step-1' }) },
+          { step: 1, picture: picture({ uploadId: 'image-1' }) },
+        ],
+      },
+      {
+        type: 'order',
+        heading: 'Order',
+        items: ['First'],
+        pictures: [
+          { step: 0, picture: picture() },
+          { step: 0, picture: picture({ uploadId: 'step-2' }) },
+        ],
+      },
+      { type: 'video', uploadId: 'video-1', caption: 'Video' },
+    ]);
+
+    expect(collectLessonUploadIds(content)).toEqual([
+      'image-1',
+      'step-1',
+      'step-2',
+      'video-1',
+    ]);
+    expect(collectLessonUploadIds(sampleContent([]))).toEqual([]);
+  });
+
+  it('finds uploads only in published lesson content and in media places', async () => {
+    await insertLessonContent(
+      db,
+      sampleContent([
+        {
+          type: 'image',
+          heading: 'Published image',
+          picture: picture({ uploadId: 'pub-image', credit: 'photo' }),
+          caption: '',
+        },
+        {
+          type: 'steps',
+          heading: 'Published step',
+          items: ['One'],
+          pictures: [{ step: 0, picture: picture({ uploadId: 'pub-step' }) }],
+        },
+        { type: 'video', uploadId: 'pub-video', caption: 'Video' },
+      ]),
+      'published',
+    );
+    await insertLessonContent(
+      db,
+      sampleContent([
+        {
+          type: 'image',
+          heading: 'Draft image',
+          picture: picture({ uploadId: 'draft-image', credit: 'photo' }),
+          caption: '',
+        },
+        { type: 'video', uploadId: 'draft-video', caption: 'Video' },
+      ]),
+      'draft',
+    );
+    await insertLessonContent(
+      db,
+      sampleContent([{ type: 'video', uploadId: 'rejected-video', caption: 'Video' }]),
+      'rejected',
+    );
+    await insertLessonContent(
+      db,
+      sampleContent([
+        {
+          type: 'text',
+          heading: 'Mentions an id only in text',
+          body: 'A random text value pub-video copied into prose.',
+        },
+      ]),
+      'published',
+    );
+
+    expect(await isLessonMediaUpload(db, 'pub-image')).toBe(true);
+    expect(await isLessonMediaUpload(db, 'pub-step')).toBe(true);
+    expect(await isLessonMediaUpload(db, 'pub-video')).toBe(true);
+    expect(await isLessonMediaUpload(db, 'draft-image')).toBe(false);
+    expect(await isLessonMediaUpload(db, 'draft-video')).toBe(false);
+    expect(await isLessonMediaUpload(db, 'rejected-video')).toBe(false);
+    expect(await isLessonMediaUpload(db, 'not-an-upload')).toBe(false);
+    expect(await isLessonMediaUpload(db, '')).toBe(false);
+  });
+
+  it('lets another signed-in user read a published lesson upload but not a draft one, and never lets them delete it', async () => {
+    const ownerId = await makeUser(db, 'owner');
+    const readerId = await makeUser(db, 'reader');
+    const upload = await createUpload(
+      {
+        userId: ownerId,
+        data: await createSmallJpeg(),
+        originalName: 'lesson-picture.jpg',
+      },
+      { db, storage },
+    );
+    const imageBlock: LessonContent['blocks'][number] = {
+      type: 'image',
+      heading: 'Picture',
+      picture: picture({ uploadId: upload.id, credit: 'photo' }),
+      caption: '',
+    };
+    const contentId = await insertLessonContent(
+      db,
+      sampleContent([imageBlock]),
+      'draft',
+    );
+
+    expect(await canReadUpload({ id: readerId, role: 'user' }, upload)).toBe(false);
+    await expect(
+      getUploadRecordForAccess({ id: readerId, role: 'user' }, upload.id, {
+        db,
+        storage,
+      }),
+    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
+
+    await db
+      .update(schema.lessonContents)
+      .set({ status: 'published' })
+      .where(eq(schema.lessonContents.id, contentId));
+
+    expect(await canReadUpload({ id: readerId, role: 'user' }, upload)).toBe(true);
+    const record = await getUploadRecordForAccess(
+      { id: readerId, role: 'user' },
+      upload.id,
+      { db, storage },
+    );
+    expect(record.id).toBe(upload.id);
+
+    await expect(
+      deleteUpload(readerId, upload.id, { db, storage }),
+    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
+    expect((await getUpload(ownerId, upload.id, { db })).id).toBe(upload.id);
+    expect(await isLessonMediaUpload(db, upload.id)).toBe(true);
+  });
+
+  it('renders step pictures, admin placeholders and video elements', () => {
+    const content: LessonContentPublic = sampleContent([
+      {
+        type: 'steps',
+        heading: 'Steps with pictures',
+        items: ['First step', 'Second step'],
+        pictures: [
+          {
+            step: 0,
+            picture: picture({
+              uploadId: 'picture-1',
+              credit: 'ai_illustration',
+            }),
+          },
+          { step: 1, picture: picture() },
+        ],
+      },
+      {
+        type: 'image',
+        heading: 'Hidden image block',
+        picture: picture(),
+        caption: 'Hidden caption',
+      },
+      {
+        type: 'image',
+        heading: 'Visible image block',
+        picture: picture({ uploadId: 'picture-2', credit: 'drawing' }),
+        caption: 'Visible caption',
+      },
+      { type: 'video', uploadId: 'video-1', caption: 'Playing video caption' },
+    ]);
+
+    const learnerHtml = renderToStaticMarkup(
+      createElement(LessonBody, { content }),
+    );
+    expect(learnerHtml).toContain(
+      'src="/api/uploads/picture-1/thumb"',
+    );
+    expect(learnerHtml).toContain('alt="Hand turning a small valve."');
+    expect(learnerHtml).toContain('loading="lazy"');
+    expect(learnerHtml).toContain('AI illustration');
+    expect(learnerHtml).toContain('Drawing');
+    expect(learnerHtml).toContain('Visible caption');
+
+    expect(learnerHtml).not.toContain('lesson-picture-wanted');
+    expect(learnerHtml).not.toContain('Picture wanted');
+    expect(learnerHtml).not.toContain(sampleBrief);
+    expect(learnerHtml).not.toContain('Hidden image block');
+    expect(learnerHtml).not.toContain('Hidden caption');
+
+    expect(learnerHtml).toContain('<video');
+    expect(learnerHtml).toMatch(/<video[^>]*\bcontrols\b/);
+    expect(learnerHtml).toContain('preload="metadata"');
+    expect(learnerHtml).toContain('poster="/api/uploads/video-1/thumb"');
+    expect(learnerHtml).toContain('src="/api/uploads/video-1"');
+    expect(learnerHtml).toContain('Playing video caption');
+
+    const adminHtml = renderToStaticMarkup(
+      createElement(LessonBody, { content, isAdmin: true }),
+    );
+    expect(adminHtml).toContain('data-testid="lesson-picture-wanted"');
+    expect(adminHtml).toContain('Picture wanted');
+    expect(adminHtml).toContain(sampleBrief);
+    expect(adminHtml).toContain('Hidden image block');
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts b/projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts
new file mode 100644
index 0000000..ba0a779
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/62-lesson-media/content-checks.edge.test.ts
@@ -0,0 +1,539 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { afterEach, describe, expect, it } from 'vitest';
+import {
+  checkAcademyContent,
+  countLessonWords,
+} from '@/modules/academy/content-checks';
+import type { LessonContent, Picture } from '@/modules/academy/types';
+
+const fixtureRoot = path.join(process.cwd(), 'tests', 'fixtures', 'academy', 'good');
+const fixtureDirs: string[] = [];
+
+type StepsOrOrderBlock = Extract<
+  LessonContent['blocks'][number],
+  { type: 'steps' | 'order' }
+>;
+type ImageBlock = Extract<LessonContent['blocks'][number], { type: 'image' }>;
+
+afterEach(() => {
+  for (const dir of fixtureDirs.splice(0)) {
+    fs.rmSync(dir, { recursive: true, force: true });
+  }
+});
+
+function temporaryFixture(prefix: string): string {
+  fs.mkdirSync(path.join(process.cwd(), '.data'), { recursive: true });
+  const dir = fs.mkdtempSync(path.join(process.cwd(), '.data', prefix));
+  fs.cpSync(fixtureRoot, dir, { recursive: true });
+  fixtureDirs.push(dir);
+  return dir;
+}
+
+function lessonFile(dir: string, locale: 'en' | 'ar'): string {
+  return path.join(
+    dir,
+    'lessons',
+    'plumbing',
+    `fixture-water-awareness.${locale}.json`,
+  );
+}
+
+function readLesson(dir: string, locale: 'en' | 'ar'): LessonContent {
+  return JSON.parse(fs.readFileSync(lessonFile(dir, locale), 'utf8')) as LessonContent;
+}
+
+function writeLesson(
+  dir: string,
+  locale: 'en' | 'ar',
+  lesson: LessonContent,
+): void {
+  fs.writeFileSync(
+    lessonFile(dir, locale),
+    `${JSON.stringify(lesson, null, 2)}\n`,
+  );
+}
+
+function editLesson(
+  dir: string,
+  locale: 'en' | 'ar',
+  edit: (lesson: LessonContent) => void,
+): void {
+  const lesson = readLesson(dir, locale);
+  edit(lesson);
+  writeLesson(dir, locale, lesson);
+}
+
+function editBoth(
+  dir: string,
+  edit: (lesson: LessonContent, locale: 'en' | 'ar') => void,
+): void {
+  for (const locale of ['en', 'ar'] as const) {
+    editLesson(dir, locale, (lesson) => edit(lesson, locale));
+  }
+}
+
+function orderBlock(lesson: LessonContent): StepsOrOrderBlock {
+  const block = lesson.blocks.find(
+    (item): item is StepsOrOrderBlock =>
+      item.type === 'order' || item.type === 'steps',
+  );
+  if (!block) throw new Error('Fixture order block is missing.');
+  return block;
+}
+
+function imageBlock(lesson: LessonContent): ImageBlock {
+  const block = lesson.blocks.find(
+    (item): item is ImageBlock => item.type === 'image',
+  );
+  if (!block) throw new Error('Fixture image block is missing.');
+  return block;
+}
+
+function extraImageBlock(
+  picture: Partial<Picture> = {},
+  caption = '',
+): ImageBlock {
+  return {
+    type: 'image',
+    heading: 'Extra picture',
+    picture: {
+      brief: 'Close view of a hand turning a small valve beside a pipe.',
+      alt: 'Hand turning a small valve.',
+      ...picture,
+    },
+    caption,
+  };
+}
+
+describe('senior lesson media content checks', () => {
+  it('rejects an uploadId on an image block in a lesson file, requires credit with allowUploads, and allows it with credit', () => {
+    const dir = temporaryFixture('senior62-image-upload-');
+    editBoth(dir, (lesson) => {
+      lesson.blocks.push(extraImageBlock({ uploadId: 'lesson-image-upload' }));
+    });
+
+    const lessonFileResult = checkAcademyContent(dir);
+    expect(lessonFileResult.ok).toBe(false);
+    expect(
+      lessonFileResult.issues.some(
+        (issue) =>
+          issue.severity === 'error' &&
+          /uploadId/i.test(issue.reason) &&
+          /blocks\[/.test(issue.reason),
+      ),
+    ).toBe(true);
+
+    const withoutCredit = checkAcademyContent(dir, { allowUploads: true });
+    expect(withoutCredit.ok).toBe(false);
+    expect(
+      withoutCredit.issues.some(
+        (issue) =>
+          issue.severity === 'error' && /must include credit/i.test(issue.reason),
+      ),
+    ).toBe(true);
+
+    editBoth(dir, (lesson) => {
+      imageBlock(lesson).picture.credit = 'photo';
+    });
+    const allowed = checkAcademyContent(dir, { allowUploads: true });
+    expect(allowed.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
+    expect(allowed.ok).toBe(true);
+  });
+
+  it('accepts exactly two or six pictures in all', () => {
+    const two = temporaryFixture('senior62-pictures-two-');
+    expect(checkAcademyContent(two).issues).toEqual([]);
+
+    const six = temporaryFixture('senior62-pictures-six-');
+    editBoth(six, (lesson) => {
+      for (let index = 0; index < 4; index += 1) {
+        lesson.blocks.push(extraImageBlock());
+      }
+    });
+    const result = checkAcademyContent(six);
+    expect(result.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
+    expect(result.ok).toBe(true);
+  });
+
+  it('rejects one picture or seven pictures in a lesson', () => {
+    const one = temporaryFixture('senior62-pictures-one-');
+    editBoth(one, (lesson) => {
+      orderBlock(lesson).pictures = [orderBlock(lesson).pictures![0]!];
+    });
+    const oneResult = checkAcademyContent(one);
+    expect(oneResult.ok).toBe(false);
+    expect(
+      oneResult.issues.some(
+        (issue) => /2-6 pictures.*found 1/i.test(issue.reason),
+      ),
+    ).toBe(true);
+
+    const seven = temporaryFixture('senior62-pictures-seven-');
+    editBoth(seven, (lesson) => {
+      for (let index = 0; index < 5; index += 1) {
+        lesson.blocks.push(extraImageBlock());
+      }
+    });
+    const sevenResult = checkAcademyContent(seven);
+    expect(sevenResult.ok).toBe(false);
+    expect(
+      sevenResult.issues.some(
+        (issue) => /2-6 pictures.*found 7/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('rejects a picture slot on the item after the last step but accepts a picture on the last item', () => {
+    const dir = temporaryFixture('senior62-step-boundary-');
+    const baseline = checkAcademyContent(dir);
+    expect(baseline.ok).toBe(true);
+
+    editBoth(dir, (lesson) => {
+      const block = orderBlock(lesson);
+      const picture = block.pictures![1]!;
+      picture.step = block.items.length - 1;
+    });
+    const atLastItem = checkAcademyContent(dir);
+    expect(atLastItem.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
+    expect(atLastItem.ok).toBe(true);
+
+    editBoth(dir, (lesson) => {
+      const block = orderBlock(lesson);
+      block.pictures![1]!.step = block.items.length;
+    });
+    const pastLastItem = checkAcademyContent(dir);
+    expect(pastLastItem.ok).toBe(false);
+    expect(
+      pastLastItem.issues.some((issue) => /points to a missing item/i.test(issue.reason)),
+    ).toBe(true);
+  });
+
+  it('rejects a fractional or negative picture step', () => {
+    const fractional = temporaryFixture('senior62-step-fraction-');
+    editBoth(fractional, (lesson) => {
+      orderBlock(lesson).pictures![0]!.step = 1.5;
+    });
+    expect(checkAcademyContent(fractional).ok).toBe(false);
+
+    const negative = temporaryFixture('senior62-step-negative-');
+    editBoth(negative, (lesson) => {
+      orderBlock(lesson).pictures![0]!.step = -1;
+    });
+    expect(checkAcademyContent(negative).ok).toBe(false);
+  });
+
+  it('rejects two pictures on the same step', () => {
+    const dir = temporaryFixture('senior62-step-duplicate-');
+    editBoth(dir, (lesson) => {
+      orderBlock(lesson).pictures![1]!.step = 0;
+    });
+    const result = checkAcademyContent(dir);
+    expect(result.ok).toBe(false);
+    expect(
+      result.issues.some((issue) => /at most one picture/i.test(issue.reason)),
+    ).toBe(true);
+  });
+
+  it('rejects different step picture places in English and Arabic but accepts the same places in another order', () => {
+    const different = temporaryFixture('senior62-places-different-');
+    editLesson(different, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![1]!.step = 1;
+    });
+    const differentResult = checkAcademyContent(different);
+    expect(differentResult.ok).toBe(false);
+    expect(
+      differentResult.issues.some((issue) => /picture places differ/i.test(issue.reason)),
+    ).toBe(true);
+
+    const reordered = temporaryFixture('senior62-places-reordered-');
+    editLesson(reordered, 'ar', (lesson) => {
+      const block = orderBlock(lesson);
+      block.pictures = [...block.pictures!].reverse();
+    });
+    const reorderedResult = checkAcademyContent(reordered);
+    expect(
+      reorderedResult.issues.map((issue) => `${issue.file}: ${issue.reason}`),
+    ).toEqual([]);
+    expect(reorderedResult.ok).toBe(true);
+  });
+
+  it('enforces a 20-300 character brief', () => {
+    const dir = temporaryFixture('senior62-brief-length-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief = 'x'.repeat(19);
+    });
+    expect(
+      checkAcademyContent(dir).issues.some(
+        (issue) => /Picture brief.*20-300/i.test(issue.reason),
+      ),
+    ).toBe(true);
+
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief = 'x'.repeat(301);
+    });
+    expect(
+      checkAcademyContent(dir).issues.some(
+        (issue) => /Picture brief.*20-300/i.test(issue.reason),
+      ),
+    ).toBe(true);
+
+    for (const length of [20, 300]) {
+      editLesson(dir, 'en', (lesson) => {
+        orderBlock(lesson).pictures![0]!.picture.brief = 'x'.repeat(length);
+      });
+      const valid = checkAcademyContent(dir);
+      expect(valid.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
+      expect(valid.ok).toBe(true);
+    }
+  });
+
+  it('enforces a 5-150 character alt text', () => {
+    const dir = temporaryFixture('senior62-alt-length-');
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.alt = 'x'.repeat(4);
+    });
+    expect(
+      checkAcademyContent(dir).issues.some(
+        (issue) => /Picture alt text.*5-150/i.test(issue.reason),
+      ),
+    ).toBe(true);
+
+    editLesson(dir, 'en', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.alt = 'x'.repeat(151);
+    });
+    expect(
+      checkAcademyContent(dir).issues.some(
+        (issue) => /Picture alt text.*5-150/i.test(issue.reason),
+      ),
+    ).toBe(true);
+
+    for (const length of [5, 150]) {
+      editLesson(dir, 'en', (lesson) => {
+        orderBlock(lesson).pictures![0]!.picture.alt = 'x'.repeat(length);
+      });
+      const valid = checkAcademyContent(dir);
+      expect(valid.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
+      expect(valid.ok).toBe(true);
+    }
+  });
+
+  it('enforces a 0-200 character image caption', () => {
+    const dir = temporaryFixture('senior62-caption-length-');
+    editBoth(dir, (lesson) => {
+      lesson.blocks.push(extraImageBlock({}, 'x'.repeat(201)));
+    });
+    expect(
+      checkAcademyContent(dir).issues.some(
+        (issue) => /Image caption.*0-200/i.test(issue.reason),
+      ),
+    ).toBe(true);
+
+    editBoth(dir, (lesson) => {
+      imageBlock(lesson).caption = 'x'.repeat(200);
+    });
+    const valid = checkAcademyContent(dir);
+    expect(valid.issues.map((issue) => `${issue.file}: ${issue.reason}`)).toEqual([]);
+    expect(valid.ok).toBe(true);
+  });
+
+  it.each(['text', 'label', 'logo', 'brand', 'number'])(
+    'warns when an English brief asks for %s',
+    (word) => {
+      const dir = temporaryFixture(`senior62-forbidden-en-${word}-`);
+      editLesson(dir, 'en', (lesson) => {
+        orderBlock(lesson).pictures![0]!.picture.brief =
+          `Close view of a dry hand beside a pipe with ${word} clearly visible on the nearby surface.`;
+      });
+      const result = checkAcademyContent(dir);
+      expect(result.ok).toBe(true);
+      expect(
+        result.issues.some(
+          (issue) =>
+            issue.severity === 'warning' &&
+            new RegExp(`should not ask.*"${word}"`, 'i').test(issue.reason),
+        ),
+      ).toBe(true);
+    },
+  );
+
+  it.each(['شعار', 'علامة تجارية', 'رقم'])(
+    'warns when an Arabic brief asks for %s',
+    (word) => {
+      const dir = temporaryFixture(`senior62-forbidden-ar-${word}-`);
+      editLesson(dir, 'ar', (lesson) => {
+        orderBlock(lesson).pictures![0]!.picture.brief =
+          `لقطة قريبة لمحبس نحاسي على أنبوب مع ${word} واضح على المقبض، واليدان جافتان وإضاءة متساوية.`;
+      });
+      const result = checkAcademyContent(dir);
+      expect(result.ok).toBe(true);
+      expect(
+        result.issues.some(
+          (issue) =>
+            issue.severity === 'warning' &&
+            /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+        ),
+      ).toBe(true);
+    },
+  );
+
+  it('warns when an Arabic brief asks for the text with the definite article', () => {
+    const dir = temporaryFixture('senior62-forbidden-ar-definite-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة للوحة معدنية يظهر عليها النص المحفور بوضوح مع إضاءة جانبية هادئة.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should not ask for text, numbers, brands or logos/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('warns for a steps block with three items and no picture, but not for two items or when a picture is present', () => {
+    const two = temporaryFixture('senior62-steps-two-');
+    editBoth(two, (lesson) => {
+      lesson.blocks.push({
+        type: 'steps',
+        heading: 'Two steps',
+        items: ['First item', 'Second item'],
+      });
+    });
+    const twoResult = checkAcademyContent(two);
+    expect(twoResult.ok).toBe(true);
+    expect(
+      twoResult.issues.some((issue) => /should include at least one step picture/i.test(issue.reason)),
+    ).toBe(false);
+
+    const three = temporaryFixture('senior62-steps-three-');
+    editBoth(three, (lesson) => {
+      lesson.blocks.push({
+        type: 'steps',
+        heading: 'Three steps',
+        items: ['First item', 'Second item', 'Third item'],
+      });
+    });
+    const threeResult = checkAcademyContent(three);
+    expect(threeResult.ok).toBe(true);
+    expect(
+      threeResult.issues.some(
+        (issue) =>
+          issue.severity === 'warning' &&
+          /should include at least one step picture/i.test(issue.reason),
+      ),
+    ).toBe(true);
+
+    const withPicture = temporaryFixture('senior62-steps-pictured-');
+    editBoth(withPicture, (lesson) => {
+      lesson.blocks.push({
+        type: 'steps',
+        heading: 'Pictured steps',
+        items: ['First item', 'Second item', 'Third item'],
+        pictures: [
+          {
+            step: 0,
+            picture: {
+              brief: 'Close view of a dry hand pointing at the first visible step beside a pipe.',
+              alt: 'Hand pointing at the first step.',
+            },
+          },
+        ],
+      });
+    });
+    const withPictureResult = checkAcademyContent(withPicture);
+    expect(withPictureResult.ok).toBe(true);
+    expect(
+      withPictureResult.issues.some((issue) => /should include at least one step picture/i.test(issue.reason)),
+    ).toBe(false);
+  });
+
+  it.each(['brief', 'alt', 'caption'] as const)(
+    'runs the claim scan on picture %s',
+    (field) => {
+      const dir = temporaryFixture(`senior62-claim-${field}-`);
+      if (field === 'brief') {
+        editLesson(dir, 'en', (lesson) => {
+          orderBlock(lesson).pictures![0]!.picture.brief =
+            'Close view of a valve tightened to 45 Nm with a dry hand beside the pipe.';
+        });
+      } else if (field === 'alt') {
+        editLesson(dir, 'en', (lesson) => {
+          orderBlock(lesson).pictures![0]!.picture.alt = 'Valve tightened to 45 Nm.';
+        });
+      } else {
+        editBoth(dir, (lesson) => {
+          lesson.blocks.push(
+            extraImageBlock({}, 'Valve tightened to 45 Nm.'),
+          );
+        });
+      }
+      const result = checkAcademyContent(dir);
+      expect(result.ok).toBe(false);
+      expect(
+        result.issues.some(
+          (issue) =>
+            issue.severity === 'error' &&
+            /Unsupported numeric claim/.test(issue.reason) &&
+            /45 Nm/.test(issue.reason) &&
+            new RegExp(field).test(issue.reason),
+        ),
+      ).toBe(true);
+    },
+  );
+
+  it('runs the claim scan on an Arabic brief with Arabic-Indic digits', () => {
+    const dir = temporaryFixture('senior62-claim-ar-brief-');
+    editLesson(dir, 'ar', (lesson) => {
+      orderBlock(lesson).pictures![0]!.picture.brief =
+        'لقطة قريبة لصمام مضبوط على ٤٥ نيوتن متر مع يد جافة بجانب الأنبوب.';
+    });
+    const result = checkAcademyContent(dir);
+    expect(result.ok).toBe(false);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'error' &&
+          /Unsupported numeric claim/.test(issue.reason) &&
+          /brief/.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('rejects a video block uploadId in a lesson file', () => {
+    const dir = temporaryFixture('senior62-video-upload-');
+    editBoth(dir, (lesson) => {
+      lesson.blocks.push({
+        type: 'video',
+        uploadId: 'lesson-video-upload',
+        caption: 'Watch the valve check.',
+      });
+    });
+    const result = checkAcademyContent(dir);
+    expect(
+      result.issues.some(
+        (issue) =>
+          issue.severity === 'error' &&
+          /uploadId/i.test(issue.reason) &&
+          /video/i.test(issue.reason),
+      ),
+    ).toBe(true);
+  });
+
+  it('does not count a picture brief as learner-visible lesson words', () => {
+    const lesson = readLesson(fixtureRoot, 'en');
+    const before = countLessonWords(lesson);
+    orderBlock(lesson).pictures![0]!.picture.brief +=
+      ` ${'extra '.repeat(15).trim()}`;
+    expect(countLessonWords(lesson)).toBe(before);
+  });
+
+  it('does not count a picture credit as a lesson word', () => {
+    const lesson = readLesson(fixtureRoot, 'en');
+    const before = countLessonWords(lesson);
+    orderBlock(lesson).pictures![0]!.picture.credit = 'photo';
+    expect(countLessonWords(lesson)).toBe(before);
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/62-lesson-media/media-access.edge.test.ts b/projects/sanad/product/tests/unit/senior/62-lesson-media/media-access.edge.test.ts
new file mode 100644
index 0000000..c61d97e
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/62-lesson-media/media-access.edge.test.ts
@@ -0,0 +1,444 @@
+import crypto from 'node:crypto';
+import fs from 'node:fs/promises';
+import os from 'node:os';
+import path from 'node:path';
+import { eq } from 'drizzle-orm';
+import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
+import { createTestDb, type Db } from '@/db/client';
+import * as schema from '@/db/schema';
+import {
+  collectLessonUploadIds,
+  isLessonMediaUpload,
+} from '@/modules/academy/media';
+import type { LessonContent } from '@/modules/academy/types';
+import {
+  canReadUpload,
+  createUpload,
+  deleteUpload,
+  getUpload,
+  getUploadRecordForAccess,
+} from '@/modules/uploads/service';
+import { LocalStorage } from '@/server/storage';
+import { createSmallJpeg } from '../../../fixtures/uploads';
+
+const dbRef = vi.hoisted(() => ({ current: null as unknown }));
+
+vi.mock('@/db/client', async (importOriginal) => {
+  const actual = await importOriginal<typeof import('@/db/client')>();
+  return {
+    ...actual,
+    getDb: async () => {
+      if (!dbRef.current) throw new Error('Test database is not ready.');
+      return dbRef.current;
+    },
+  };
+});
+
+const sampleBrief = 'Close view of a hand turning a small valve beside a pipe.';
+const sampleAlt = 'Hand turning a small valve.';
+
+function picture(extra: Record<string, unknown> = {}) {
+  return {
+    brief: sampleBrief,
+    alt: sampleAlt,
+    ...extra,
+  };
+}
+
+function sampleContent(blocks: LessonContent['blocks']): LessonContent {
+  return {
+    minutes: 10,
+    recap: '',
+    objectiveBlocks: [],
+    intro: 'Intro',
+    blocks,
+    keyPoints: ['Remember this.'],
+    exercise: {
+      title: 'Exercise',
+      steps: ['Do the exercise.'],
+      doneWhen: 'The exercise is complete.',
+      safety: [],
+    },
+    quiz: [],
+  };
+}
+
+async function makeUser(db: Db, suffix: string): Promise<string> {
+  const id = crypto.randomUUID();
+  await db.insert(schema.user).values({
+    id,
+    name: `Media edge user ${suffix}`,
+    email: `media-edge-${suffix}-${id.slice(0, 8)}@example.com`,
+  });
+  return id;
+}
+
+async function insertLessonContent(
+  db: Db,
+  content: LessonContent | Record<string, unknown>,
+  status: 'draft' | 'published' | 'rejected' = 'published',
+): Promise<string> {
+  const suffix = crypto.randomUUID();
+  const categorySlug = `media-edge-cat-${suffix}`;
+  await db.insert(schema.categories).values({
+    slug: categorySlug,
+    icon: 'wrench',
+    name: { en: 'Media edge test', ar: 'اختبار' },
+    description: { en: 'Media edge test category', ar: 'فئة اختبار' },
+  });
+  const courseId = crypto.randomUUID();
+  await db.insert(schema.courses).values({
+    id: courseId,
+    categorySlug,
+    level: 1,
+    slug: `media-edge-course-${suffix}`,
+    title: { en: 'Media course', ar: 'دورة' },
+    summary: { en: 'Media course summary', ar: 'ملخص' },
+    sort: 1,
+  });
+  const lessonId = crypto.randomUUID();
+  await db.insert(schema.lessons).values({
+    id: lessonId,
+    courseId,
+    slug: `media-edge-lesson-${suffix}`,
+    sort: 1,
+    title: { en: 'Media lesson', ar: 'درس' },
+    objectives: [],
+    requires: [],
+    minutes: 10,
+  });
+  const contentId = crypto.randomUUID();
+  await db.insert(schema.lessonContents).values({
+    id: contentId,
+    lessonId,
+    locale: 'en',
+    version: 1,
+    content: { ...content } as Record<string, unknown>,
+    trust: 'general_ai',
+    status,
+  });
+  return contentId;
+}
+
+describe('senior lesson media collection and access', () => {
+  let db: Db;
+  let storageDir: string;
+  let storage: LocalStorage;
+
+  beforeEach(async () => {
+    db = await createTestDb();
+    dbRef.current = db;
+    storageDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-senior62-media-'));
+    storage = new LocalStorage(storageDir);
+  });
+
+  afterEach(async () => {
+    dbRef.current = null;
+    await fs.rm(storageDir, { recursive: true, force: true });
+  });
+
+  it('collects unique upload ids in reading order from image, steps, order and video blocks', () => {
+    const content = sampleContent([
+      {
+        type: 'image',
+        heading: 'Image block',
+        picture: picture({ uploadId: 'image-one', credit: 'photo' }),
+        caption: '',
+      },
+      {
+        type: 'steps',
+        heading: 'Steps',
+        items: ['First step'],
+        pictures: [
+          { step: 0, picture: picture({ uploadId: 'steps-picture' }) },
+        ],
+      },
+      {
+        type: 'order',
+        heading: 'Order',
+        items: ['First item'],
+        pictures: [
+          { step: 0, picture: picture({ uploadId: 'image-one' }) },
+          { step: 0, picture: picture({ uploadId: 'order-picture' }) },
+        ],
+      },
+      { type: 'video', uploadId: 'video-one', caption: 'Video' },
+    ]);
+
+    expect(collectLessonUploadIds(content)).toEqual([
+      'image-one',
+      'steps-picture',
+      'order-picture',
+      'video-one',
+    ]);
+  });
+
+  it('ignores blocks without uploads, blank upload ids and malformed content', () => {
+    const content = sampleContent([
+      { type: 'text', heading: 'Text', body: 'No uploads here.' },
+      {
+        type: 'image',
+        heading: 'Empty picture',
+        picture: picture(),
+        caption: '',
+      },
+      {
+        type: 'steps',
+        heading: 'Blank upload',
+        items: ['First step'],
+        pictures: [
+          { step: 0, picture: picture({ uploadId: '   ' }) },
+        ],
+      },
+      { type: 'video', uploadId: '', caption: 'Empty video' },
+    ]);
+
+    expect(collectLessonUploadIds(content)).toEqual([]);
+    expect(collectLessonUploadIds(sampleContent([]))).toEqual([]);
+    expect(
+      collectLessonUploadIds(
+        { blocks: null } as unknown as LessonContent,
+      ),
+    ).toEqual([]);
+  });
+
+  it('finds uploads in published order-block step pictures but not in draft or rejected rows', async () => {
+    await insertLessonContent(
+      db,
+      sampleContent([
+        {
+          type: 'order',
+          heading: 'Published order',
+          items: ['First item', 'Second item'],
+          pictures: [
+            {
+              step: 1,
+              picture: picture({ uploadId: 'published-order-picture' }),
+            },
+          ],
+        },
+      ]),
+      'published',
+    );
+    await insertLessonContent(
+      db,
+      sampleContent([
+        {
+          type: 'order',
+          heading: 'Draft order',
+          items: ['First item'],
+          pictures: [
+            { step: 0, picture: picture({ uploadId: 'draft-order-picture' }) },
+          ],
+        },
+      ]),
+      'draft',
+    );
+    await insertLessonContent(
+      db,
+      sampleContent([
+        {
+          type: 'order',
+          heading: 'Rejected order',
+          items: ['First item'],
+          pictures: [
+            {
+              step: 0,
+              picture: picture({ uploadId: 'rejected-order-picture' }),
+            },
+          ],
+        },
+      ]),
+      'rejected',
+    );
+
+    expect(await isLessonMediaUpload(db, 'published-order-picture')).toBe(true);
+    expect(await isLessonMediaUpload(db, 'draft-order-picture')).toBe(false);
+    expect(await isLessonMediaUpload(db, 'rejected-order-picture')).toBe(false);
+    expect(await isLessonMediaUpload(db, 'order-picture-unknown')).toBe(false);
+  });
+
+  it('does not match an upload id that appears only in prose, alt text or a picture brief', async () => {
+    const proseId = 'prose-only-id';
+    await insertLessonContent(
+      db,
+      sampleContent([
+        { type: 'text', heading: 'Prose', body: `See ${proseId} in the text.` },
+        {
+          type: 'image',
+          heading: 'No upload',
+          picture: picture({
+            brief: `A close view of a valve beside a pipe mentioning ${proseId} clearly.`,
+            alt: `Valve beside a pipe with ${proseId}.`,
+          }),
+          caption: `Caption mentioning ${proseId}`,
+        },
+        {
+          type: 'steps',
+          heading: 'No step upload',
+          items: ['First step'],
+          pictures: [
+            {
+              step: 0,
+              picture: picture({
+                brief: `Close view of a pipe with ${proseId} written beside it.`,
+                alt: `Pipe beside ${proseId}.`,
+              }),
+            },
+          ],
+        },
+      ]),
+      'published',
+    );
+
+    expect(await isLessonMediaUpload(db, proseId)).toBe(false);
+  });
+
+  it('does not treat an upload id in a non-media block shape as lesson media', async () => {
+    await insertLessonContent(
+      db,
+      {
+        ...sampleContent([]),
+        blocks: [
+          {
+            type: 'text',
+            heading: 'Text with extra fields',
+            body: 'No real media here.',
+            uploadId: 'flat-upload-id',
+            picture: { uploadId: 'text-picture-upload-id' },
+          },
+          {
+            type: 'image',
+            heading: 'Wrong image shape',
+            uploadId: 'image-flat-upload-id',
+            picture: picture(),
+            caption: '',
+          },
+          {
+            type: 'video',
+            heading: 'Wrong video shape',
+            picture: { uploadId: 'video-picture-upload-id' },
+            caption: 'No upload id',
+          },
+        ],
+      },
+      'published',
+    );
+
+    expect(await isLessonMediaUpload(db, 'flat-upload-id')).toBe(false);
+    expect(await isLessonMediaUpload(db, 'text-picture-upload-id')).toBe(false);
+    expect(await isLessonMediaUpload(db, 'image-flat-upload-id')).toBe(false);
+    expect(await isLessonMediaUpload(db, 'video-picture-upload-id')).toBe(false);
+  });
+
+  it('lets another signed-in user read a published order step upload but not a draft one, and never lets them delete it', async () => {
+    const ownerId = await makeUser(db, 'owner');
+    const readerId = await makeUser(db, 'reader');
+    const upload = await createUpload(
+      {
+        userId: ownerId,
+        data: await createSmallJpeg(),
+        originalName: 'lesson-order-picture.jpg',
+      },
+      { db, storage },
+    );
+    const contentId = await insertLessonContent(
+      db,
+      sampleContent([
+        {
+          type: 'order',
+          heading: 'Order with picture',
+          items: ['First item'],
+          pictures: [
+            { step: 0, picture: picture({ uploadId: upload.id, credit: 'photo' }) },
+          ],
+        },
+      ]),
+      'draft',
+    );
+
+    const reader = { id: readerId, role: 'user' as const };
+    expect(await canReadUpload(reader, upload)).toBe(false);
+    await expect(
+      getUploadRecordForAccess(reader, upload.id, { db, storage }),
+    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
+
+    await db
+      .update(schema.lessonContents)
+      .set({ status: 'published' })
+      .where(eq(schema.lessonContents.id, contentId));
+
+    expect(await canReadUpload(reader, upload)).toBe(true);
+    const record = await getUploadRecordForAccess(reader, upload.id, {
+      db,
+      storage,
+    });
+    expect(record.id).toBe(upload.id);
+    expect(record.thumbKey).toBeTruthy();
+
+    await expect(deleteUpload(readerId, upload.id, { db, storage })).rejects.toMatchObject({
+      code: 'not_found',
+      status: 404,
+    });
+    await expect(getUpload(readerId, upload.id, { db })).rejects.toMatchObject({
+      code: 'not_found',
+      status: 404,
+    });
+    expect((await getUpload(ownerId, upload.id, { db })).id).toBe(upload.id);
+  });
+
+  it('allows signed-in users of any role to read published lesson media but denies an empty user id', async () => {
+    const ownerId = await makeUser(db, 'publisher');
+    const reviewerId = await makeUser(db, 'reviewer');
+    const upload = await createUpload(
+      {
+        userId: ownerId,
+        data: await createSmallJpeg(),
+        originalName: 'lesson-video-poster.jpg',
+      },
+      { db, storage },
+    );
+    await insertLessonContent(
+      db,
+      sampleContent([
+        { type: 'video', uploadId: upload.id, caption: 'Lesson clip' },
+      ]),
+      'published',
+    );
+
+    expect(await canReadUpload({ id: reviewerId, role: 'reviewer' }, upload)).toBe(true);
+    expect(await canReadUpload({ id: '', role: 'user' }, upload)).toBe(false);
+  });
+
+  it('stops granting read access after a published lesson row goes back to draft', async () => {
+    const ownerId = await makeUser(db, 'status-owner');
+    const readerId = await makeUser(db, 'status-reader');
+    const upload = await createUpload(
+      {
+        userId: ownerId,
+        data: await createSmallJpeg(),
+        originalName: 'lesson-status.jpg',
+      },
+      { db, storage },
+    );
+    const contentId = await insertLessonContent(
+      db,
+      sampleContent([
+        {
+          type: 'image',
+          heading: 'Image',
+          picture: picture({ uploadId: upload.id, credit: 'drawing' }),
+          caption: '',
+        },
+      ]),
+      'published',
+    );
+
+    expect(await canReadUpload({ id: readerId, role: 'user' }, upload)).toBe(true);
+    await db
+      .update(schema.lessonContents)
+      .set({ status: 'draft' })
+      .where(eq(schema.lessonContents.id, contentId));
+    expect(await canReadUpload({ id: readerId, role: 'user' }, upload)).toBe(false);
+  });
+});
diff --git a/projects/sanad/product/tests/unit/senior/62-lesson-media/rendering.edge.test.ts b/projects/sanad/product/tests/unit/senior/62-lesson-media/rendering.edge.test.ts
new file mode 100644
index 0000000..65b3c7f
--- /dev/null
+++ b/projects/sanad/product/tests/unit/senior/62-lesson-media/rendering.edge.test.ts
@@ -0,0 +1,414 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { createElement } from 'react';
+import { renderToStaticMarkup } from 'react-dom/server';
+import { describe, expect, it, vi } from 'vitest';
+import { LessonBody } from '@/modules/academy/components/LessonBody';
+import { LessonPicture } from '@/modules/academy/components/LessonPicture';
+import { LessonReader } from '@/modules/academy/components/LessonReader';
+import type {
+  LessonContent,
+  LessonContentPublic,
+  LessonViewData,
+  Picture,
+  PictureCredit,
+} from '@/modules/academy/types';
+
+const testMessages = vi.hoisted(
+  (): Record<string, string> => ({
+    pictureWanted: 'Picture wanted',
+    pictureCreditAi: 'AI illustration',
+    pictureCreditPhoto: 'Photo',
+    pictureCreditDrawing: 'Drawing',
+    pictureOpen: 'Open larger picture',
+    pictureDialogLabel: 'Picture preview',
+    pictureClose: 'Close',
+    videoUnavailable: 'Video clip ({caption})',
+    keyPointsHeading: 'Key points',
+    exerciseHeading: 'Practical exercise',
+    exerciseSafetyHeading: 'Safety first',
+    exerciseStepsHeading: 'Steps',
+    exerciseDoneWhenHeading: 'Done when',
+    warningHeading: 'Safety note',
+    compareHeading: 'Good practice vs avoid',
+    compareGood: 'Do this',
+    compareBad: 'Avoid this',
+    termsHeading: 'Key terms',
+    diagramItemsLabel: 'Diagram items',
+    diagramRight: 'Right way',
+    diagramWrong: 'Wrong way',
+    diagramReason: 'Why:',
+    recapHeading: 'You should know',
+    contentsTitle: 'In this lesson',
+    contentsIntro: 'Introduction',
+    contentsKeyPoints: 'Key points',
+    contentsExercise: 'Practical exercise',
+    contentsQuiz: 'Knowledge check',
+    readingProgressLabel: 'Sections reached',
+    readingProgressSummary: '{reached} of {total} sections reached',
+    minutesLabel: '{minutes} min read',
+    finishedBadge: 'Finished',
+    inProgressBadge: 'In progress',
+    aiNotice: 'AI lesson',
+    lessonNavigation: 'Lesson navigation',
+    previousLesson: 'Previous lesson',
+    nextLesson: 'Next lesson',
+    backToModule: 'Back to {module}',
+    backToField: 'Field map',
+    nextNotWritten: 'Next lesson is not written yet',
+    markFinishedButton: 'Mark as finished',
+    markFinishedSaving: 'Saving...',
+    finishedMessage: 'You have finished this lesson.',
+    finishByQuizHint: 'Pass the quiz to finish.',
+    progressError: 'Could not save.',
+    languageEn: 'English',
+    languageAr: 'Arabic',
+  }),
+);
+
+vi.mock('next-intl', () => ({
+  useTranslations: () => (key: string, values?: Record<string, string | number>) => {
+    let text = testMessages[key] ?? key;
+    if (values) {
+      for (const [name, value] of Object.entries(values)) {
````

Cut off after 3000 of 3442 lines. See the rest with: git show f08c31c
