# What git recorded, round 4

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `0ac50df`

## Files changed by this task so far

```
 projects/sanad/product/content/categories.json           | 1194 ++++++++++++++++++++++++++++++++++++++++++++++++++++++
 projects/sanad/product/content/manufacturer-domains.json |   51 +++
 projects/sanad/product/db/migrations/0001_extensions.sql |    1 +
 projects/sanad/product/db/migrations/0002_core.sql       |  194 +++++++++
 projects/sanad/product/db/migrations/0003_projects.sql   |  139 +++++++
 projects/sanad/product/db/migrations/0004_documents.sql  |  172 ++++++++
 projects/sanad/product/db/migrations/0005_learning.sql   |  148 +++++++
 projects/sanad/product/db/migrations/0006_community.sql  |  109 +++++
 projects/sanad/product/next.config.ts                    |    4 +
 projects/sanad/product/scripts/make-admin.ts             |  165 ++++++++
 projects/sanad/product/scripts/migrate.ts                |   34 ++
 projects/sanad/product/src/db/client.ts                  |  126 ++++++
 projects/sanad/product/src/db/lock.ts                    |  141 +++++++
 projects/sanad/product/src/db/migrate.ts                 |  199 +++++++++
 projects/sanad/product/src/db/schema/accounts.ts         |  129 ++++++
 projects/sanad/product/src/db/schema/community.ts        |  235 +++++++++++
 projects/sanad/product/src/db/schema/documents.ts        |  338 ++++++++++++++++
 projects/sanad/product/src/db/schema/index.ts            |  115 ++++++
 projects/sanad/product/src/db/schema/learning.ts         |  293 ++++++++++++++
 projects/sanad/product/src/db/schema/projects.ts         |  276 +++++++++++++
 projects/sanad/product/src/db/schema/shared.ts           |  220 ++++++++++
 projects/sanad/product/src/db/schema/types.ts            |   32 ++
 projects/sanad/product/src/db/seed.ts                    |  180 ++++++++
 projects/sanad/product/src/db/text.ts                    |   29 ++
 projects/sanad/product/src/lib/env.ts                    |    7 +-
 projects/sanad/product/tests/unit/db/categories.test.ts  |  163 ++++++++
 projects/sanad/product/tests/unit/db/lock.test.ts        |  118 ++++++
 projects/sanad/product/tests/unit/db/migrations.test.ts  |  117 ++++++
 projects/sanad/product/tests/unit/db/schema.test.ts      |  280 +++++++++++++
 projects/sanad/product/tests/unit/db/search.test.ts      |  156 +++++++
 projects/sanad/product/tests/unit/env.test.ts            |   13 +
 31 files changed, 5377 insertions(+), 1 deletion(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/categories.json b/projects/sanad/product/content/categories.json
new file mode 100644
index 0000000..4dd2697
--- /dev/null
+++ b/projects/sanad/product/content/categories.json
@@ -0,0 +1,1194 @@
+[
+  {
+    "slug": "automotive",
+    "parentSlug": null,
+    "icon": "car",
+    "name": { "en": "Automotive", "ar": "السيارات" },
+    "description": {
+      "en": "Diagnose, service, and repair passenger vehicles and light trucks safely.",
+      "ar": "تشخيص وصيانة وإصلاح السيارات والمركبات الخفيفة بأمان."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "automotive-engine",
+    "parentSlug": "automotive",
+    "icon": "cog",
+    "name": { "en": "Engine", "ar": "المحرك" },
+    "description": {
+      "en": "Inspect and service ignition, fuel, intake, belts, and engine seals.",
+      "ar": "فحص وصيانة الإشعال والوقود والسحب والسيور وحشيات المحرك."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "automotive-transmission",
+    "parentSlug": "automotive",
+    "icon": "settings",
+    "name": { "en": "Transmission", "ar": "ناقل الحركة" },
+    "description": {
+      "en": "Maintain clutches, gearboxes, fluids, and drivetrain linkages.",
+      "ar": "صيانة القابض وصندوق التروس والزيوت ووصلات نقل الحركة."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "automotive-brakes",
+    "parentSlug": "automotive",
+    "icon": "disc",
+    "name": { "en": "Brakes", "ar": "المكابح" },
+    "description": {
+      "en": "Replace brake pads, rotors, and fluid while checking hydraulic lines.",
+      "ar": "تبديل تيل وأقراص المكابح والزيت مع فحص الأنابيب الهيدروليكية."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "automotive-electrical",
+    "parentSlug": "automotive",
+    "icon": "battery",
+    "name": { "en": "Vehicle Electrical", "ar": "كهرباء السيارة" },
+    "description": {
+      "en": "Test batteries, alternators, starters, fuses, sensors, and lighting.",
+      "ar": "فحص البطاريات والمولد وبادئ التشغيل والفيوزات والحساسات والإنارة."
+    },
+    "sort": 4
+  },
+  {
+    "slug": "automotive-cooling",
+    "parentSlug": "automotive",
+    "icon": "thermometer",
+    "name": { "en": "Cooling System", "ar": "نظام التبريد" },
+    "description": {
+      "en": "Service radiators, thermostats, hoses, coolant, and cooling fans.",
+      "ar": "صيانة المبرد والثرموستات والخراطيم وسائل التبريد ومراوح التبريد."
+    },
+    "sort": 5
+  },
+  {
+    "slug": "automotive-suspension",
+    "parentSlug": "automotive",
+    "icon": "wrench",
+    "name": { "en": "Suspension & Steering", "ar": "التعليق والتوجيه" },
+    "description": {
+      "en": "Inspect shock absorbers, bushings, ball joints, and steering components.",
+      "ar": "فحص ممتصات الصدمات والجلب والمفاصل الكروية ومكونات التوجيه."
+    },
+    "sort": 6
+  },
+  {
+    "slug": "automotive-tyres",
+    "parentSlug": "automotive",
+    "icon": "circle-dot",
+    "name": { "en": "Tyres & Wheels", "ar": "الإطارات والعجلات" },
+    "description": {
+      "en": "Check tyre wear, pressure, rotation, spare changes, and lug torque.",
+      "ar": "فحص تآكل الإطارات وضغطها وتبديلها وتغيير الإطار الاحتياطي وعزم البراغي."
+    },
+    "sort": 7
+  },
+  {
+    "slug": "automotive-maintenance",
+    "parentSlug": "automotive",
+    "icon": "clipboard-check",
+    "name": { "en": "Routine Maintenance", "ar": "الصيانة الدورية" },
+    "description": {
+      "en": "Carry out oil changes, filter swaps, wiper replacements, and scheduled checks.",
+      "ar": "تنفيذ تغيير الزيت والفلاتر ومساحات الزجاج والفحوصات الدورية."
+    },
+    "sort": 8
+  },
+
+  {
+    "slug": "appliances",
+    "parentSlug": null,
+    "icon": "washing-machine",
+    "name": { "en": "Home Appliances", "ar": "الأجهزة المنزلية" },
+    "description": {
+      "en": "Troubleshoot, clean, and repair major and small household appliances.",
+      "ar": "تشخيص وتنظيف وإصلاح الأجهزة المنزلية الكبيرة والصغيرة."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "appliances-laundry",
+    "parentSlug": "appliances",
+    "icon": "washing-machine",
+    "name": { "en": "Washers & Dryers", "ar": "الغسالات والنشافات" },
+    "description": {
+      "en": "Fix drain pumps, door seals, inlet valves, belts, and spin issues.",
+      "ar": "إصلاح مضخات التصريف وجلد الأبواب وصمامات المياه والسيور ومشاكل العصر."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "appliances-refrigeration",
+    "parentSlug": "appliances",
+    "icon": "refrigerator",
+    "name": { "en": "Refrigerators & Freezers", "ar": "الثلاجات والمجمدات" },
+    "description": {
+      "en": "Maintain door gaskets, condenser coils, defrost drains, and thermostats.",
+      "ar": "صيانة جلد الأبواب وملفات المكثف ومصارف إذابة الثلج والثرموستات."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "appliances-kitchen-major",
+    "parentSlug": "appliances",
+    "icon": "flame",
+    "name": { "en": "Ovens, Stoves & Dishwashers", "ar": "الأفران والمواقد وغسالات الصحون" },
+    "description": {
+      "en": "Maintain heating elements, spray arms, filters, and safe appliance controls.",
+      "ar": "صيانة عناصر التسخين وأذرع الرش والفلاتر وعناصر التحكم الآمنة."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "appliances-small",
+    "parentSlug": "appliances",
+    "icon": "coffee",
+    "name": { "en": "Small Kitchen Appliances", "ar": "أجهزة المطبخ الصغيرة" },
+    "description": {
+      "en": "Descale, clean, and repair kettles, blenders, mixers, and coffee makers.",
+      "ar": "إزالة الترسبات وتنظيف وإصلاح الغلايات والخلاطات والعجانات وصانعات القهوة."
+    },
+    "sort": 4
+  },
+  {
+    "slug": "appliances-hvac",
+    "parentSlug": "appliances",
+    "icon": "snowflake",
+    "name": { "en": "Air Conditioners & Heaters", "ar": "المكيفات والمدافئ" },
+    "description": {
+      "en": "Clean filters, clear condensate drains, and check airflow and controls.",
+      "ar": "تنظيف الفلاتر وتسليك مصارف التكثيف وفحص تدفق الهواء وأدوات التحكم."
+    },
+    "sort": 5
+  },
+  {
+    "slug": "appliances-vacuum",
+    "parentSlug": "appliances",
+    "icon": "wind",
+    "name": { "en": "Vacuums & Air Purifiers", "ar": "المكانس ومنقيات الهواء" },
+    "description": {
+      "en": "Clear blockages, replace belts and brushes, and service filters.",
+      "ar": "إزالة الانسدادات وتبديل السيور والفرش وصيانة الفلاتر."
+    },
+    "sort": 6
+  },
+
+  {
+    "slug": "plumbing",
+    "parentSlug": null,
+    "icon": "droplets",
+    "name": { "en": "Plumbing", "ar": "السباكة" },
+    "description": {
+      "en": "Install and repair domestic water supply, fixtures, drains, and water heaters.",
+      "ar": "تركيب وإصلاح شبكات المياه المنزلية والخلاطات والمصارف وسخانات المياه."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "plumbing-faucets",
+    "parentSlug": "plumbing",
+    "icon": "droplet",
+    "name": { "en": "Faucets & Mixers", "ar": "الحنفيات والخلاطات" },
+    "description": {
+      "en": "Replace cartridges, washers, aerators, and leaking supply hoses.",
+      "ar": "تبديل القلوب والجوانات والمصفيات وخراطيم التغذية المتسربة."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "plumbing-toilets",
+    "parentSlug": "plumbing",
+    "icon": "wrench",
+    "name": { "en": "Toilets & Cisterns", "ar": "المراحيض وصناديق الطرد" },
+    "description": {
+      "en": "Fix running cisterns, fill valves, flush seals, and loose seats.",
+      "ar": "إصلاح تسرب صناديق الطرد وصمامات التعبئة وجوانات الطرد وتثبيت المقاعد."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "plumbing-drains",
+    "parentSlug": "plumbing",
+    "icon": "waves",
+    "name": { "en": "Drains & Traps", "ar": "المصارف والسيفونات" },
+    "description": {
+      "en": "Unclog sinks and floor drains and replace P-traps and seals.",
+      "ar": "تسليك الأحواض والمصارف الأرضية وتبديل السيفونات والحشيات."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "plumbing-pipes",
+    "parentSlug": "plumbing",
+    "icon": "settings",
+    "name": { "en": "Pipes & Valves", "ar": "الأنابيب والمحابس" },
+    "description": {
+      "en": "Join PPR, PEX, PVC, or threaded pipes and service shut-off valves.",
+      "ar": "توصيل أنابيب البلاستيك والحراري والمعدني وصيانة محابس الإغلاق."
+    },
+    "sort": 4
+  },
+  {
+    "slug": "plumbing-water-heaters",
+    "parentSlug": "plumbing",
+    "icon": "thermometer",
+    "name": { "en": "Water Heaters & Tanks", "ar": "سخانات المياه والخزانات" },
+    "description": {
+      "en": "Flush tanks, inspect anode rods, float valves, and pressure relief valves.",
+      "ar": "تنظيف الخزانات وفحص قضبان المغنيسيوم والعوامات وصمامات الأمان."
+    },
+    "sort": 5
+  },
+  {
+    "slug": "plumbing-pumps",
+    "parentSlug": "plumbing",
+    "icon": "gauge",
+    "name": { "en": "Booster Pumps & Filters", "ar": "مضخات الضغط والفلاتر" },
+    "description": {
+      "en": "Set up household pressure pumps, expansion tanks, and drinking-water filters.",
+      "ar": "تركيب وضبط مضخات الضغط المنزلية وخزانات التمدد وفلاتر مياه الشرب."
+    },
+    "sort": 6
+  },
+
+  {
+    "slug": "electrical",
+    "parentSlug": null,
+    "icon": "zap",
+    "name": { "en": "Electrical", "ar": "الكهرباء المنزلية" },
+    "description": {
+      "en": "Handle safe domestic lighting, outlets, switches, and electrical fault checks.",
+      "ar": "تنفيذ أعمال الإنارة والمقابس والمفاتيح وفحص الأعطال الكهربائية بأمان."
+    },
+    "sort": 4
+  },
+  {
+    "slug": "electrical-lighting",
+    "parentSlug": "electrical",
+    "icon": "lightbulb",
+    "name": { "en": "Lighting & Fixtures", "ar": "الإنارة والمصابيح" },
+    "description": {
+      "en": "Mount ceiling lights, LED strips, outdoor fixtures, and motion sensors.",
+      "ar": "تركيب مصابيح السقف وشرائط الليد والإنارة الخارجية وحساسات الحركة."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "electrical-switches-outlets",
+    "parentSlug": "electrical",
+    "icon": "plug",
+    "name": { "en": "Switches & Outlets", "ar": "المفاتيح والمقابس" },
+    "description": {
+      "en": "Replace damaged wall switches, dimmers, and grounded sockets safely.",
+      "ar": "تبديل مفاتيح الحائط ومخفتات الإضاءة والمقابس المؤرضة بأمان."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "electrical-testing",
+    "parentSlug": "electrical",
+    "icon": "gauge",
+    "name": { "en": "Testing & Safety", "ar": "القياس والسلامة الكهربائية" },
+    "description": {
+      "en": "Use multimeters, voltage testers, and RCD checks to confirm safe isolation.",
+      "ar": "استخدام جهاز القياس وفاحص الجهد واختبار قاطع التسريب لضمان العزل الآمن."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "electrical-fans-ventilation",
+    "parentSlug": "electrical",
+    "icon": "fan",
+    "name": { "en": "Fans & Exhaust", "ar": "المراوح والشفاطات" },
+    "description": {
+      "en": "Install and service ceiling fans, bathroom exhausts, and speed regulators.",
+      "ar": "تركيب وصيانة مراوح السقف وشفاطات الحمام والمطبخ ومنظمات السرعة."
+    },
+    "sort": 4
+  },
+  {
+    "slug": "electrical-low-voltage",
+    "parentSlug": "electrical",
+    "icon": "cable",
+    "name": { "en": "Doorbells, Intercoms & Cabling", "ar": "الأجراس والإنتركوم والكابلات" },
+    "description": {
+      "en": "Wire low-voltage doorbells, intercoms, thermostats, and network cables.",
+      "ar": "تمديد أجراس الأبواب والإنتركوم والمنظمات وكابلات الشبكة منخفضة الجهد."
+    },
+    "sort": 5
+  },
+
+  {
+    "slug": "carpentry",
+    "parentSlug": null,
+    "icon": "hammer",
+    "name": { "en": "Carpentry & Woodworking", "ar": "النجارة والأخشاب" },
+    "description": {
+      "en": "Measure, cut, join, build, and restore wooden furniture and fixtures.",
+      "ar": "القياس والقص والتجميع وبناء وإصلاح الأثاث والتجهيزات الخشبية."
+    },
+    "sort": 5
+  },
+  {
+    "slug": "carpentry-furniture",
+    "parentSlug": "carpentry",
+    "icon": "layers",
+    "name": { "en": "Furniture Building & Repair", "ar": "بناء وإصلاح الأثاث" },
+    "description": {
+      "en": "Build tables, benches, and frames and strengthen loose wooden joints.",
+      "ar": "تصنيع الطاولات والمقاعد والإطارات وتقوية الوصلات الخشبية المفكوكة."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "carpentry-cabinets-shelving",
+    "parentSlug": "carpentry",
+    "icon": "package",
+    "name": { "en": "Cabinets & Shelving", "ar": "الخزائن والأرفف" },
+    "description": {
+      "en": "Mount wall shelves, align cabinet hinges, and repair drawer slides.",
+      "ar": "تركيب الأرفف الجدارية وضبط مفصلات الخزائن وإصلاح مجاري الأدراج."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "carpentry-doors-trim",
+    "parentSlug": "carpentry",
+    "icon": "ruler",
+    "name": { "en": "Doors, Frames & Trim", "ar": "الأبواب والحلوق والبراويز" },
+    "description": {
+      "en": "Plane sticking doors, fit hinges and locks, and install skirting boards.",
+      "ar": "تعديل الأبواب العالقة وتركيب المفصلات والأقفال والنعلة الخشبية."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "carpentry-finishing",
+    "parentSlug": "carpentry",
+    "icon": "paint-roller",
+    "name": { "en": "Sanding & Wood Finishing", "ar": "الصنفرة وتشطيب الخشب" },
+    "description": {
+      "en": "Prepare wood surfaces and apply stains, oils, varnishes, and paints.",
+      "ar": "تحضير الأسطح الخشبية وتطبيق الصبغات والزيوت والورنيش والدهانات."
+    },
+    "sort": 4
+  },
+  {
+    "slug": "carpentry-outdoor-wood",
+    "parentSlug": "carpentry",
+    "icon": "trees",
+    "name": { "en": "Pergolas, Decks & Planters", "ar": "البرجولات والأسطح والأحواض الخشبية" },
+    "description": {
+      "en": "Construct weather-resistant garden structures, trellises, and raised boxes.",
+      "ar": "بناء الهياكل الخشبية المقاومة للطقس والتكعيبات وأحواض الزراعة."
+    },
+    "sort": 5
+  },
+
+  {
+    "slug": "metalwork",
+    "parentSlug": null,
+    "icon": "wrench",
+    "name": { "en": "Metalwork & Welding", "ar": "الحدادة واللحام" },
+    "description": {
+      "en": "Cut, drill, fasten, weld, and protect steel and aluminium fabrications.",
+      "ar": "قص وثقب وتثبيت ولحام وحماية المشغولات الحديدية والألمنيوم."
+    },
+    "sort": 6
+  },
+  {
+    "slug": "metalwork-cutting-grinding",
+    "parentSlug": "metalwork",
+    "icon": "disc",
+    "name": { "en": "Cutting, Drilling & Grinding", "ar": "القص والثقب والجلخ" },
+    "description": {
+      "en": "Mark, cut, drill, tap, and deburr metal profiles accurately and safely.",
+      "ar": "تخطيط وقص وثقب وتسنين وتنظيف القطاعات المعدنية بدقة وأمان."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "metalwork-welding",
+    "parentSlug": "metalwork",
+    "icon": "flame",
+    "name": { "en": "Arc & MIG Welding", "ar": "اللحام الكهربائي ولحام الغاز" },
+    "description": {
+      "en": "Set up welding equipment, prepare joints, and run clean structural beads.",
+      "ar": "تجهيز معدات اللحام وتحضير الوصلات وتنفيذ خطوط لحام متينة ونظيفة."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "metalwork-gates-frames",
+    "parentSlug": "metalwork",
+    "icon": "shield",
+    "name": { "en": "Gates, Railings & Frames", "ar": "البوابات والدرابزين والهياكل" },
+    "description": {
+      "en": "Fabricate and repair steel gates, brackets, shelving racks, and handrails.",
+      "ar": "تصنيع وإصلاح البوابات الحديدية والحوامل والأرفف المعدنية والدرابزين."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "metalwork-rust-protection",
+    "parentSlug": "metalwork",
+    "icon": "paint-roller",
+    "name": { "en": "Rust Removal & Coating", "ar": "إزالة الصدأ والطلاء" },
+    "description": {
+      "en": "Clean corrosion, prime bare metal, and apply durable protective paints.",
+      "ar": "تنظيف التآكل وتأسيس المعدن وتطبيق دهانات الحماية المتينة."
+    },
+    "sort": 4
+  },
+
+  {
+    "slug": "construction",
+    "parentSlug": null,
+    "icon": "hard-hat",
+    "name": { "en": "Construction & Masonry", "ar": "البناء والعمارة" },
+    "description": {
+      "en": "Carry out masonry, plastering, tiling, waterproofing, and concrete tasks.",
+      "ar": "تنفيذ أعمال البناء والقصارة والبلاط والعزل والخرسانة."
+    },
+    "sort": 7
+  },
+  {
+    "slug": "construction-concrete",
+    "parentSlug": "construction",
+    "icon": "brick-wall",
+    "name": { "en": "Concrete & Foundations", "ar": "الخرسانة والأساسات" },
+    "description": {
+      "en": "Mix, pour, level, and cure concrete pads, steps, and small footings.",
+      "ar": "خلط وصب وتسوية ومعالجة البلاطات والدرجات والقواعد الخرسانية الصغيرة."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "construction-masonry",
+    "parentSlug": "construction",
+    "icon": "brick-wall",
+    "name": { "en": "Blockwork & Brickwork", "ar": "البناء بالطوب والحجر" },
+    "description": {
+      "en": "Lay blocks and bricks straight and plumb with proper mortar joints.",
+      "ar": "بناء الطوب والبلوك باستقامة وميزان مع فواصل مونة سليمة."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "construction-plastering",
+    "parentSlug": "construction",
+    "icon": "layers",
+    "name": { "en": "Plastering & Drywall", "ar": "القصارة والجبس بورد" },
+    "description": {
+      "en": "Patch walls, apply cement or gypsum plaster, and finish drywall joints.",
+      "ar": "ترميم الجدران وتنفيذ القصارة الإسمنتية والجبسية وإنهاء فواصل الجبس بورد."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "construction-tiling",
+    "parentSlug": "construction",
+    "icon": "grid-2x2",
+    "name": { "en": "Tiling & Grouting", "ar": "البلاط والروبة" },
+    "description": {
+      "en": "Plan layouts, cut ceramic or porcelain tiles, set adhesive, and grout.",
+      "ar": "تخطيط التوزيع وقص السيراميك والبورسلان وتركيب اللاصق والروبة."
+    },
+    "sort": 4
+  },
+  {
+    "slug": "construction-waterproofing",
+    "parentSlug": "construction",
+    "icon": "shield",
+    "name": { "en": "Waterproofing & Insulation", "ar": "العزل المائي والحراري" },
+    "description": {
+      "en": "Seal roofs, wet rooms, and wall joints against leaks and heat loss.",
+      "ar": "عزل الأسطح والحمامات وفواصل الجدران لمنع التسرب وفقدان الحرارة."
+    },
+    "sort": 5
+  },
+
+  {
+    "slug": "agriculture",
+    "parentSlug": null,
+    "icon": "tractor",
+    "name": { "en": "Agriculture & Farming", "ar": "الزراعة وإدارة المزارع" },
+    "description": {
+      "en": "Plan, build, irrigate, maintain, and operate productive farms and livestock.",
+      "ar": "تخطيط وبناء وري وصيانة وتشغيل المزارع الإنتاجية والثروة الحيوانية."
+    },
+    "sort": 8
+  },
+  {
+    "slug": "agriculture-crops",
+    "parentSlug": "agriculture",
+    "icon": "wheat",
+    "name": { "en": "Field & Vegetable Crops", "ar": "المحاصيل الحقلية والخضار" },
+    "description": {
+      "en": "Select varieties, plant, schedule crop care, and harvest field and vegetable crops.",
+      "ar": "اختيار الأصناف والزراعة وجدولة خدمة المحاصيل الحقلية والخضار وحصادها."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "agriculture-soil",
+    "parentSlug": "agriculture",
+    "icon": "layers",
+    "name": { "en": "Soil & Fertility", "ar": "التربة والخصوبة" },
+    "description": {
+      "en": "Test soil texture, salinity, and pH, and build organic matter and nutrition.",
+      "ar": "فحص قوام التربة وملوحتها وحموضتها وتحسين المادة العضوية والتسميد."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "agriculture-irrigation",
+    "parentSlug": "agriculture",
+    "icon": "droplets",
+    "name": { "en": "Irrigation Systems", "ar": "أنظمة الري" },
+    "description": {
+      "en": "Design, install, and schedule drip, sprinkler, and micro-irrigation networks.",
+      "ar": "تصميم وتركيب وجدولة شبكات الري بالتنقيط والرش والري الموضعي."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "agriculture-water-infrastructure",
+    "parentSlug": "agriculture",
+    "icon": "waves",
+    "name": { "en": "Water Infrastructure", "ar": "البنية التحتية للمياه" },
+    "description": {
+      "en": "Build mainlines, manifolds, valves, air vents, and conveyance channels.",
+      "ar": "إنشاء الخطوط الرئيسية والمشعبات والمحابس وهوايات الهواء وقنوات النقل."
+    },
+    "sort": 4
+  },
+  {
+    "slug": "agriculture-greenhouses",
+    "parentSlug": "agriculture",
+    "icon": "warehouse",
+    "name": { "en": "Greenhouses & Tunnels", "ar": "البيوت البلاستيكية والمحمية" },
+    "description": {
+      "en": "Erect frames, install cladding and shade nets, and manage greenhouse climate.",
+      "ar": "تشييد الهياكل وتركيب الأغطية وشباك التظليل وإدارة مناخ البيوت المحمية."
+    },
+    "sort": 5
+  },
+  {
+    "slug": "agriculture-machinery",
+    "parentSlug": "agriculture",
+    "icon": "tractor",
+    "name": { "en": "Farm Machinery", "ar": "الآلات والمعدات الزراعية" },
+    "description": {
+      "en": "Operate, calibrate, and service tractors, tillers, sprayers, and mowers.",
+      "ar": "تشغيل ومعايرة وصيانة الجرارات والعزاقات والرشاشات وجزازات الأعشاب."
+    },
+    "sort": 6
+  },
+  {
+    "slug": "agriculture-pumps",
+    "parentSlug": "agriculture",
+    "icon": "gauge",
+    "name": { "en": "Agricultural Pumps", "ar": "المضخات الزراعية" },
+    "description": {
+      "en": "Size, install, prime, and troubleshoot centrifugal, submersible, and solar pumps.",
+      "ar": "اختيار وتركيب وتحضير وإصلاح المضخات الطاردة والغاطسة ومضخات الطاقة الشمسية."
+    },
+    "sort": 7
+  },
+  {
+    "slug": "agriculture-water-storage",
+    "parentSlug": "agriculture",
+    "icon": "droplet",
+    "name": { "en": "Water Storage & Harvesting", "ar": "تخزين وحصاد المياه" },
+    "description": {
+      "en": "Plan and maintain farm ponds, geomembrane liners, cisterns, and rainwater tanks.",
+      "ar": "تخطيط وصيانة البرك الزراعية والعوازل البلاستيكية والآبار وخزانات مياه الأمطار."
+    },
+    "sort": 8
+  },
+  {
+    "slug": "agriculture-filtration",
+    "parentSlug": "agriculture",
+    "icon": "funnel",
+    "name": { "en": "Water Filtration", "ar": "فلاتر وتنقية مياه الري" },
+    "description": {
+      "en": "Select, install, and backwash sand, disc, screen, and hydrocyclone filters.",
+      "ar": "اختيار وتركيب وغسل الفلاتر الرملية والقرصية والشبكية وفواصل الرمل."
+    },
+    "sort": 9
+  },
+  {
+    "slug": "agriculture-fertigation",
+    "parentSlug": "agriculture",
+    "icon": "flask-conical",
+    "name": { "en": "Fertigation", "ar": "التسميد عبر الري" },
+    "description": {
+      "en": "Install Venturi or dosing injectors and mix balanced soluble nutrient tanks.",
+      "ar": "تركيب حاقنات الفنتوري والمضخات وتحضير محاليل الأسمدة الذائبة المتوازنة."
+    },
+    "sort": 10
+  },
+  {
+    "slug": "agriculture-drainage",
+    "parentSlug": "agriculture",
+    "icon": "cloud-rain",
+    "name": { "en": "Farm Drainage", "ar": "الصرف الزراعي" },
+    "description": {
+      "en": "Prevent waterlogging and salt buildup with surface channels and subsurface drains.",
+      "ar": "منع تغدق التربة وتراكم الأملاح عبر قنوات الصرف السطحي وتحت السطحي."
+    },
+    "sort": 11
+  },
+  {
+    "slug": "agriculture-livestock",
+    "parentSlug": "agriculture",
+    "icon": "shield",
+    "name": { "en": "Livestock Care", "ar": "تربية المواشي" },
+    "description": {
+      "en": "Manage housing, fencing, feeding, watering, and hygiene for sheep, goats, and cattle.",
+      "ar": "إدارة الحظائر والسياج والتغذية والسقاية والنظافة للأغنام والماعز والأبقار."
+    },
+    "sort": 12
+  },
+  {
+    "slug": "agriculture-poultry",
+    "parentSlug": "agriculture",
+    "icon": "bird",
+    "name": { "en": "Poultry Farming", "ar": "تربية الدواجن" },
+    "description": {
+      "en": "Build coops and manage brooding, ventilation, feeders, drinkers, and biosecurity.",
+      "ar": "تجهيز الحظائر وإدارة التدفئة والتهوية والمعالف والمشارب والأمن الحيوي."
+    },
+    "sort": 13
+  },
+  {
+    "slug": "agriculture-orchards",
+    "parentSlug": "agriculture",
+    "icon": "apple",
+    "name": { "en": "Orchards & Fruit Trees", "ar": "البساتين والأشجار المثمرة" },
+    "description": {
+      "en": "Plant, prune, graft, irrigate, and care for olive, citrus, stone, and fruit trees.",
+      "ar": "غرس وتقليم وتطعيم وري ورعاية أشجار الزيتون والحمضيات والأشجار المثمرة."
+    },
+    "sort": 14
+  },
+  {
+    "slug": "agriculture-greenhouse-automation",
+    "parentSlug": "agriculture",
+    "icon": "sliders-horizontal",
+    "name": { "en": "Greenhouse Automation", "ar": "أتمتة البيوت المحمية" },
+    "description": {
+      "en": "Wire irrigation timers, solenoid valves, climate sensors, and automated vents.",
+      "ar": "توصيل مؤقتات الري والصمامات الكهربائية وحساسات المناخ والتهوية الآلية."
+    },
+    "sort": 15
+  },
+  {
+    "slug": "agriculture-hydroponics",
+    "parentSlug": "agriculture",
+    "icon": "pipette",
+    "name": { "en": "Hydroponics & Soilless", "ar": "الزراعة المائية" },
+    "description": {
+      "en": "Build NFT, Dutch bucket, or media beds and monitor EC and pH levels.",
+      "ar": "إنشاء أنظمة الزراعة المائية والأنابيب ومراقبة الملوحة الكهربائية والحموضة."
+    },
+    "sort": 16
+  },
+  {
+    "slug": "agriculture-pests-diseases",
+    "parentSlug": "agriculture",
+    "icon": "bug",
+    "name": { "en": "Pests & Plant Diseases", "ar": "الآفات وأمراض النبات" },
+    "description": {
+      "en": "Identify plant symptoms and apply integrated pest management safely.",
+      "ar": "تحديد أعراض الإصابات النباتية وتطبيق المكافحة المتكاملة للآفات بأمان."
+    },
+    "sort": 17
+  },
+  {
+    "slug": "agriculture-farm-planning",
+    "parentSlug": "agriculture",
+    "icon": "map",
+    "name": { "en": "Farm Planning & Layout", "ar": "تخطيط وتصميم المزرعة" },
+    "description": {
+      "en": "Map plots, water sources, access paths, windbreaks, and seasonal rotations.",
+      "ar": "رسم مخططات القطع ومصادر المياه والطرق ومصدات الرياح والدورات الزراعية."
+    },
+    "sort": 18
+  },
+  {
+    "slug": "agriculture-farm-economics",
+    "parentSlug": "agriculture",
+    "icon": "trending-up",
+    "name": { "en": "Farm Economics & Records", "ar": "اقتصاديات المزرعة والسجلات" },
+    "description": {
+      "en": "Estimate input costs, water budgets, yields, storage losses, and margins.",
+      "ar": "تقدير تكاليف المدخلات وميزانيات المياه والإنتاجية والفاقد وهوامش الربح."
+    },
+    "sort": 19
+  },
+
+  {
+    "slug": "gardening",
+    "parentSlug": null,
+    "icon": "sprout",
+    "name": { "en": "Home Gardening", "ar": "الحدائق المنزلية" },
+    "description": {
+      "en": "Grow vegetables, herbs, container plants, and compost at home.",
+      "ar": "زراعة الخضار والأعشاب ونباتات الأصص وإنتاج السماد العضوي في المنزل."
+    },
+    "sort": 9
+  },
+  {
+    "slug": "gardening-vegetables-herbs",
+    "parentSlug": "gardening",
+    "icon": "leaf",
+    "name": { "en": "Kitchen Gardens & Herbs", "ar": "خضار وأعشاب المطبخ" },
+    "description": {
+      "en": "Grow seasonal greens, tomatoes, and culinary herbs in beds or pots.",
+      "ar": "زراعة الورقيات والطماطم والأعشاب العطرية في الأحواض أو الأصص."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "gardening-containers",
+    "parentSlug": "gardening",
+    "icon": "flower-2",
+    "name": { "en": "Balcony & Container Plants", "ar": "نباتات الشرفات والأصص" },
+    "description": {
+      "en": "Choose potting mixes, drainage, containers, and watering routines for small spaces.",
+      "ar": "اختيار خلطات التربة والتصريف والأصص وجداول الري للمساحات الصغيرة."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "gardening-composting",
+    "parentSlug": "gardening",
+    "icon": "sprout",
+    "name": { "en": "Composting & Soil Mixes", "ar": "الكمبوست وخلطات التربة" },
+    "description": {
+      "en": "Turn kitchen and garden scraps into rich compost and balanced potting soil.",
+      "ar": "تحويل مخلفات المطبخ والحديقة إلى كمبوست غني وتربة زراعة متوازنة."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "gardening-propagation",
+    "parentSlug": "gardening",
+    "icon": "leaf",
+    "name": { "en": "Seeds, Cuttings & Pruning", "ar": "البذور والعقل والتقليم" },
+    "description": {
+      "en": "Start seedlings, root cuttings, and prune garden shrubs for healthy growth.",
+      "ar": "إنبات البذور وتجذير العقل وتقليم الشجيرات المنزلية لنمو صحي."
+    },
+    "sort": 4
+  },
+
+  {
+    "slug": "solar",
+    "parentSlug": null,
+    "icon": "sun",
+    "name": { "en": "Solar & Off-Grid Energy", "ar": "الطاقة الشمسية" },
+    "description": {
+      "en": "Size, inspect, and maintain solar panels, batteries, inverters, and solar water heating.",
+      "ar": "حساب وفحص وصيانة الألواح الشمسية والبطاريات والإنفرتر والسخانات الشمسية."
+    },
+    "sort": 10
+  },
+  {
+    "slug": "solar-panels-mounting",
+    "parentSlug": "solar",
+    "icon": "sun",
+    "name": { "en": "Panels & Mounting", "ar": "الألواح والهياكل" },
+    "description": {
+      "en": "Calculate tilt and shading, clean panels safely, and check mounting hardware.",
+      "ar": "حساب زاوية الميل والظل وتنظيف الألواح بأمان وفحص قواعد التثبيت."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "solar-batteries-inverters",
+    "parentSlug": "solar",
+    "icon": "battery",
+    "name": { "en": "Batteries, Controllers & Inverters", "ar": "البطاريات ومنظمات الشحن والإنفرتر" },
+    "description": {
+      "en": "Size energy storage, configure charge settings, and monitor inverter alarms.",
+      "ar": "تحديد سعة البطاريات وضبط إعدادات الشحن ومتابعة تنبيهات الإنفرتر."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "solar-water-heating",
+    "parentSlug": "solar",
+    "icon": "thermometer",
+    "name": { "en": "Solar Water Heaters", "ar": "السخانات الشمسية" },
+    "description": {
+      "en": "Maintain vacuum tubes, flat collectors, insulated tanks, and circulation pipes.",
+      "ar": "صيانة الأنابيب المفرغة والمجمعات المسطحة والخزانات المعزولة وأنابيب التدوير."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "solar-pumping",
+    "parentSlug": "solar",
+    "icon": "droplets",
+    "name": { "en": "Solar Water Pumping", "ar": "مضخات المياه الشمسية" },
+    "description": {
+      "en": "Match PV arrays, pump controllers, and float switches for reliable water delivery.",
+      "ar": "مواءمة الألواح الشمسية ومتحكمات المضخة والعوامات لضخ المياه بكفاءة."
+    },
+    "sort": 4
+  },
+
+  {
+    "slug": "electronics",
+    "parentSlug": null,
+    "icon": "cpu",
+    "name": { "en": "Electronics & Devices", "ar": "الإلكترونيات والأجهزة" },
+    "description": {
+      "en": "Repair everyday electronics, networking gear, cables, and microcontroller projects.",
+      "ar": "إصلاح الإلكترونيات اليومية ومعدات الشبكات والكابلات ومشاريع المتحكمات."
+    },
+    "sort": 11
+  },
+  {
+    "slug": "electronics-computers-phones",
+    "parentSlug": "electronics",
+    "icon": "smartphone",
+    "name": { "en": "Computers & Mobile Devices", "ar": "الحواسيب والهواتف" },
+    "description": {
+      "en": "Clean cooling fans, upgrade drives and memory, and replace worn device batteries.",
+      "ar": "تنظيف مراوح التبريد وترقية الأقراص والذاكرة وتبديل البطاريات المستهلكة."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "electronics-networking",
+    "parentSlug": "electronics",
+    "icon": "wifi",
+    "name": { "en": "Wi-Fi & Home Networks", "ar": "الشبكات والواي فاي" },
+    "description": {
+      "en": "Crimp Ethernet cables, position routers, and diagnose home connectivity issues.",
+      "ar": "كبس كابلات الشبكة وتوزيع أجهزة التوجيه وتشخيص مشاكل الاتصال المنزلي."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "electronics-soldering",
+    "parentSlug": "electronics",
+    "icon": "cpu",
+    "name": { "en": "Soldering & Board Basics", "ar": "اللحام الإلكتروني واللوحات" },
+    "description": {
+      "en": "Solder connectors, test continuity, and replace blown fuses or bulging capacitors.",
+      "ar": "لحام الموصلات وفحص التوصيلية وتبديل الفيوزات والمكثفات التالفة."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "electronics-audio-display",
+    "parentSlug": "electronics",
+    "icon": "speaker",
+    "name": { "en": "Audio, TVs & Peripherals", "ar": "الصوتيات والشاشات والملحقات" },
+    "description": {
+      "en": "Mount displays, trace signal cables, and maintain speakers and printers.",
+      "ar": "تثبيت الشاشات وتتبع كابلات الإشارة وصيانة السماعات والطابعات."
+    },
+    "sort": 4
+  },
+  {
+    "slug": "electronics-sensors-diy",
+    "parentSlug": "electronics",
+    "icon": "sliders-horizontal",
+    "name": { "en": "Sensors & Smart Controls", "ar": "الحساسات والتحكم الذكي" },
+    "description": {
+      "en": "Connect smart plugs, relays, temperature loggers, and beginner microcontroller kits.",
+      "ar": "توصيل المقابس الذكية والمرحلات ومسجلات الحرارة ومشاريع المتحكمات للمبتدئين."
+    },
+    "sort": 5
+  },
+
+  {
+    "slug": "workshop-business",
+    "parentSlug": null,
+    "icon": "briefcase",
+    "name": { "en": "Workshop & Trade Business", "ar": "إدارة الورشة والعمل الحر" },
+    "description": {
+      "en": "Organise a workshop, estimate jobs fairly, manage tools, and run a small trade.",
+      "ar": "تنظيم الورشة وتسعير الأعمال بدقة وإدارة العدد وتشغيل عمل مهني صغير."
+    },
+    "sort": 12
+  },
+  {
+    "slug": "workshop-business-setup",
+    "parentSlug": "workshop-business",
+    "icon": "wrench",
+    "name": { "en": "Workshop Layout & Tool Care", "ar": "تجهيز الورشة والعناية بالعدد" },
+    "description": {
+      "en": "Plan workbenches, lighting, dust control, storage, and power tool upkeep.",
+      "ar": "تخطيط طاولات العمل والإنارة وسحب الغبار والتخزين وصيانة العدد الكهربائية."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "workshop-business-estimating",
+    "parentSlug": "workshop-business",
+    "icon": "calculator",
+    "name": { "en": "Estimating & Pricing", "ar": "التسعير وتقدير التكاليف" },
+    "description": {
+      "en": "Calculate materials, labour hours, overhead, and clear written quotes.",
+      "ar": "حساب المواد وساعات العمل والمصاريف وإعداد عروض أسعار واضحة ومكتوبة."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "workshop-business-safety",
+    "parentSlug": "workshop-business",
+    "icon": "shield",
+    "name": { "en": "Workshop Safety & PPE", "ar": "سلامة الورشة ومعدات الوقاية" },
+    "description": {
+      "en": "Set up eye, hearing, respiratory, fire, and first-aid readiness for practical work.",
+      "ar": "تجهيز حماية العين والسمع والتنفس والإطفاء والإسعافات الأولية للعمل المهني."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "workshop-business-clients",
+    "parentSlug": "workshop-business",
+    "icon": "file-text",
+    "name": { "en": "Job Records & Client Handover", "ar": "سجلات العمل وتسليم العملاء" },
+    "description": {
+      "en": "Document inspections, warranties, invoices, and maintenance advice for clients.",
+      "ar": "توثيق الفحوصات والكفالات والفواتير وإرشادات الصيانة للعملاء."
+    },
+    "sort": 4
+  },
+
+  {
+    "slug": "sewing",
+    "parentSlug": null,
+    "icon": "scissors",
+    "name": { "en": "Sewing & Textiles", "ar": "الخياطة والمنسوجات" },
+    "description": {
+      "en": "Mend garments, alter fits, sew home textiles, and maintain sewing machines.",
+      "ar": "إصلاح الملابس وتعديل المقاسات وخياطة مفروشات المنزل وصيانة ماكينات الخياطة."
+    },
+    "sort": 13
+  },
+  {
+    "slug": "sewing-mending",
+    "parentSlug": "sewing",
+    "icon": "scissors",
+    "name": { "en": "Mending & Alterations", "ar": "الترقيع وتعديل الملابس" },
+    "description": {
+      "en": "Replace zippers, hem trousers, patch tears, and sew secure buttons.",
+      "ar": "تبديل السحابات وتقصير البناطيل وإصلاح التمزقات وتثبيت الأزرار بإحكام."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "sewing-garments",
+    "parentSlug": "sewing",
+    "icon": "shirt",
+    "name": { "en": "Garment Making", "ar": "تفصيل وخياطة الملابس" },
+    "description": {
+      "en": "Take measurements, cut patterns, finish seams, and construct simple garments.",
+      "ar": "أخذ المقاسات وقص الباترون وتشطيب الدرزات وخياطة قطع ملابس متقنة."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "sewing-home-textiles",
+    "parentSlug": "sewing",
+    "icon": "layers",
+    "name": { "en": "Curtains, Cushions & Upholstery", "ar": "الستائر والوسائد والتنجيد" },
+    "description": {
+      "en": "Sew lined curtains, cushion covers, and re-cover simple dining chair seats.",
+      "ar": "خياطة الستائر المبطنة وأغطية الوسائد وتجديد تنجيد مقاعد الكراسي."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "sewing-machines",
+    "parentSlug": "sewing",
+    "icon": "cog",
+    "name": { "en": "Sewing Machine Care", "ar": "صيانة ماكينات الخياطة" },
+    "description": {
+      "en": "Thread, set tension, clean lint, oil moving parts, and choose the right needles.",
+      "ar": "لضم الخيوط وضبط الشد وتنظيف الوبر وتزييت الأجزاء واختيار الإبر المناسبة."
+    },
+    "sort": 4
+  },
+
+  {
+    "slug": "food",
+    "parentSlug": null,
+    "icon": "utensils",
+    "name": { "en": "Food Preservation & Craft", "ar": "حفظ الأغذية والتصنيع الغذائي" },
+    "description": {
+      "en": "Preserve harvests, ferment, bake, and process household foods hygienically.",
+      "ar": "حفظ المحاصيل والتخمير والخبز وتصنيع الأغذية المنزلية بمعايير صحية."
+    },
+    "sort": 14
+  },
+  {
+    "slug": "food-preserving",
+    "parentSlug": "food",
+    "icon": "cooking-pot",
+    "name": { "en": "Pickling, Jams & Bottling", "ar": "التخليل والمربيات والتعليب" },
+    "description": {
+      "en": "Sterilise jars and prepare pickles, jams, tomato paste, and preserved olives safely.",
+      "ar": "تعقيم المرطبانات وتحضير المخللات والمربيات وصلصة البندورة والزيتون بأمان."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "food-drying",
+    "parentSlug": "food",
+    "icon": "sun",
+    "name": { "en": "Drying & Dehydration", "ar": "التجفيف وحفظ الأعشاب" },
+    "description": {
+      "en": "Dry herbs, figs, tomatoes, and spices cleanly for long-term storage.",
+      "ar": "تجفيف الأعشاب والتين والبندورة والبهارات بنظافة للتخزين طويل الأمد."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "food-dairy-fermentation",
+    "parentSlug": "food",
+    "icon": "flask-conical",
+    "name": { "en": "Dairy & Fermentation", "ar": "الألبان والتخمير" },
+    "description": {
+      "en": "Make yoghurt, labneh, white cheese, and fermented foods with clean temperature control.",
+      "ar": "صناعة اللبن واللبنة والجبن الأبيض والأغذية المخمرة بضبط دقيق للحرارة والنظافة."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "food-baking",
+    "parentSlug": "food",
+    "icon": "utensils",
+    "name": { "en": "Bread & Baking", "ar": "الخبز والمعجنات" },
+    "description": {
+      "en": "Measure hydration, knead, ferment dough, and bake consistent flatbreads and loaves.",
+      "ar": "ضبط نسب الماء والعجن والتخمير وخبز الأرغفة والمعجنات بنتائج ثابتة."
+    },
+    "sort": 4
+  },
+
+  {
+    "slug": "landscaping",
+    "parentSlug": null,
+    "icon": "trees",
+    "name": { "en": "Landscaping & Outdoors", "ar": "تنسيق الحدائق والمساحات الخارجية" },
+    "description": {
+      "en": "Design and build paths, borders, shade, lawns, and outdoor water features.",
+      "ar": "تصميم وبناء الممرات والأحواض والتظليل والمسطحات الخضراء الخارجية."
+    },
+    "sort": 15
+  },
+  {
+    "slug": "landscaping-hardscape",
+    "parentSlug": "landscaping",
+    "icon": "brick-wall",
+    "name": { "en": "Pathways, Paving & Edging", "ar": "الممرات والرصف والحواف" },
+    "description": {
+      "en": "Compact bases and lay pavers, gravel paths, and stone garden borders.",
+      "ar": "دك القواعد وتركيب البلاط الخارجي وممرات الحصى وحواف الحجارة."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "landscaping-lawns-planting",
+    "parentSlug": "landscaping",
+    "icon": "trees",
+    "name": { "en": "Lawns, Trees & Hedges", "ar": "العشب والأشجار والأسوار النباتية" },
+    "description": {
+      "en": "Establish drought-tolerant groundcovers, ornamental trees, and tidy hedges.",
+      "ar": "زراعة الغطاء النباتي المقاوم للجفاف وأشجار الزينة والأسوار النباتية."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "landscaping-fencing-shade",
+    "parentSlug": "landscaping",
+    "icon": "shield",
+    "name": { "en": "Fences, Walls & Shade", "ar": "الأسوار والجدران والتظليل" },
+    "description": {
+      "en": "Set fence posts, build low retaining edges, and anchor shade sails securely.",
+      "ar": "تثبيت أعمدة السياج وبناء الحواف الاستنادية وشد أشرعة التظليل بأمان."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "landscaping-outdoor-drainage",
+    "parentSlug": "landscaping",
+    "icon": "cloud-rain",
+    "name": { "en": "Yard Drainage & Lighting", "ar": "تصريف الساحات والإنارة الخارجية" },
+    "description": {
+      "en": "Grade runoff away from walls and install low-voltage garden pathway lights.",
+      "ar": "توجيه مياه الأمطار بعيداً عن الجدران وتركيب إنارة الممرات منخفضة الجهد."
+    },
+    "sort": 4
+  },
+
+  {
+    "slug": "home-maintenance",
+    "parentSlug": null,
+    "icon": "house",
+    "name": { "en": "Home Maintenance", "ar": "الصيانة المنزلية العامة" },
+    "description": {
+      "en": "Handle everyday painting, wall mounting, sealing, locks, and window repairs.",
+      "ar": "تنفيذ أعمال الدهان والتعليق على الجدران والعزل والأقفال وإصلاح النوافذ."
+    },
+    "sort": 16
+  },
+  {
+    "slug": "home-maintenance-painting",
+    "parentSlug": "home-maintenance",
+    "icon": "paint-roller",
+    "name": { "en": "Interior & Exterior Painting", "ar": "الدهان الداخلي والخارجي" },
+    "description": {
+      "en": "Fill cracks, prime surfaces, cut clean edges, and roll even paint coats.",
+      "ar": "معالجة التشققات وتأسيس الجدران وتحديد الحواف وطلاء طبقات متجانسة."
+    },
+    "sort": 1
+  },
+  {
+    "slug": "home-maintenance-mounting",
+    "parentSlug": "home-maintenance",
+    "icon": "hammer",
+    "name": { "en": "Wall Mounting & Anchors", "ar": "التعليق والتثبيت على الجدران" },
+    "description": {
+      "en": "Choose the right plugs and anchors for masonry, plaster, or hollow walls.",
+      "ar": "اختيار المسامير والخوابير المناسبة للجدران الخرسانية والجبسية والمفرغة."
+    },
+    "sort": 2
+  },
+  {
+    "slug": "home-maintenance-sealing",
+    "parentSlug": "home-maintenance",
+    "icon": "droplet",
+    "name": { "en": "Caulking, Sealing & Drafts", "ar": "السيليكون والعزل وسد الفراغات" },
+    "description": {
+      "en": "Replace bathroom silicone, fit weatherstripping, and seal window frames.",
+      "ar": "تبديل سيليكون الحمامات وتركيب عوازل الهواء وسد فراغات النوافذ والأبواب."
+    },
+    "sort": 3
+  },
+  {
+    "slug": "home-maintenance-locks-hardware",
+    "parentSlug": "home-maintenance",
+    "icon": "lock",
+    "name": { "en": "Locks, Handles & Windows", "ar": "الأقفال والمقابض والنوافذ" },
+    "description": {
+      "en": "Replace door cylinders, tighten handles, and service sliding window rollers.",
+      "ar": "تبديل أسطوانات الأقفال وتثبيت المقابض وصيانة عجلات النوافذ المنزلقة."
+    },
+    "sort": 4
+  }
+]
diff --git a/projects/sanad/product/content/manufacturer-domains.json b/projects/sanad/product/content/manufacturer-domains.json
new file mode 100644
index 0000000..68344b3
--- /dev/null
+++ b/projects/sanad/product/content/manufacturer-domains.json
@@ -0,0 +1,51 @@
+[
+  { "domain": "bosch-home.com", "manufacturer": "Bosch Home Appliances" },
+  { "domain": "boschtools.com", "manufacturer": "Bosch Power Tools" },
+  { "domain": "lg.com", "manufacturer": "LG Electronics" },
+  { "domain": "samsung.com", "manufacturer": "Samsung Electronics" },
+  { "domain": "whirlpool.com", "manufacturer": "Whirlpool" },
+  { "domain": "electrolux.com", "manufacturer": "Electrolux" },
+  { "domain": "miele.com", "manufacturer": "Miele" },
+  { "domain": "beko.com", "manufacturer": "Beko" },
+  { "domain": "haier.com", "manufacturer": "Haier" },
+  { "domain": "panasonic.com", "manufacturer": "Panasonic" },
+  { "domain": "philips.com", "manufacturer": "Philips" },
+  { "domain": "sony.com", "manufacturer": "Sony" },
+  { "domain": "daikin.com", "manufacturer": "Daikin" },
+  { "domain": "carrier.com", "manufacturer": "Carrier" },
+  { "domain": "trane.com", "manufacturer": "Trane" },
+  { "domain": "mitsubishielectric.com", "manufacturer": "Mitsubishi Electric" },
+  { "domain": "toyota.com", "manufacturer": "Toyota" },
+  { "domain": "honda.com", "manufacturer": "Honda" },
+  { "domain": "ford.com", "manufacturer": "Ford" },
+  { "domain": "hyundai.com", "manufacturer": "Hyundai" },
+  { "domain": "kia.com", "manufacturer": "Kia" },
+  { "domain": "volkswagen.com", "manufacturer": "Volkswagen" },
+  { "domain": "bmw.com", "manufacturer": "BMW" },
+  { "domain": "mercedes-benz.com", "manufacturer": "Mercedes-Benz" },
+  { "domain": "mazda.com", "manufacturer": "Mazda" },
+  { "domain": "subaru.com", "manufacturer": "Subaru" },
+  { "domain": "grundfos.com", "manufacturer": "Grundfos" },
+  { "domain": "netafim.com", "manufacturer": "Netafim" },
+  { "domain": "rainbird.com", "manufacturer": "Rain Bird" },
+  { "domain": "hunterindustries.com", "manufacturer": "Hunter Industries" },
+  { "domain": "toro.com", "manufacturer": "Toro" },
+  { "domain": "deere.com", "manufacturer": "John Deere" },
+  { "domain": "kubota.com", "manufacturer": "Kubota" },
+  { "domain": "stihl.com", "manufacturer": "STIHL" },
+  { "domain": "husqvarna.com", "manufacturer": "Husqvarna" },
+  { "domain": "makita.com", "manufacturer": "Makita" },
+  { "domain": "dewalt.com", "manufacturer": "DEWALT" },
+  { "domain": "milwaukeetool.com", "manufacturer": "Milwaukee Tool" },
+  { "domain": "hilti.com", "manufacturer": "Hilti" },
+  { "domain": "grohe.com", "manufacturer": "GROHE" },
+  { "domain": "kohler.com", "manufacturer": "Kohler" },
+  { "domain": "schneider-electric.com", "manufacturer": "Schneider Electric" },
+  { "domain": "siemens.com", "manufacturer": "Siemens" },
+  { "domain": "abb.com", "manufacturer": "ABB" },
+  { "domain": "victronenergy.com", "manufacturer": "Victron Energy" },
+  { "domain": "fronius.com", "manufacturer": "Fronius" },
+  { "domain": "sma.de", "manufacturer": "SMA Solar Technology" },
+  { "domain": "brother.com", "manufacturer": "Brother" },
+  { "domain": "singer.com", "manufacturer": "Singer" }
+]
diff --git a/projects/sanad/product/db/migrations/0001_extensions.sql b/projects/sanad/product/db/migrations/0001_extensions.sql
new file mode 100644
index 0000000..0aa0fc2
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0001_extensions.sql
@@ -0,0 +1 @@
+CREATE EXTENSION IF NOT EXISTS vector;
diff --git a/projects/sanad/product/db/migrations/0002_core.sql b/projects/sanad/product/db/migrations/0002_core.sql
new file mode 100644
index 0000000..ff3c249
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0002_core.sql
@@ -0,0 +1,194 @@
+-- Core tables: plans, Better Auth accounts, user profiles, categories, shared infrastructure, usage counters, and audit log.
+
+CREATE TABLE plans (
+  id text PRIMARY KEY,
+  name jsonb NOT NULL,
+  limits jsonb NOT NULL DEFAULT '{}'::jsonb,
+  sort integer NOT NULL DEFAULT 0,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE TABLE "user" (
+  id text PRIMARY KEY,
+  name text NOT NULL,
+  email text NOT NULL UNIQUE,
+  email_verified boolean NOT NULL DEFAULT false,
+  image text,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE TABLE session (
+  id text PRIMARY KEY,
+  expires_at timestamptz NOT NULL,
+  token text NOT NULL UNIQUE,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now(),
+  ip_address text,
+  user_agent text,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE
+);
+
+CREATE INDEX session_user_id_idx ON session(user_id);
+
+CREATE TABLE account (
+  id text PRIMARY KEY,
+  account_id text NOT NULL,
+  provider_id text NOT NULL,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  access_token text,
+  refresh_token text,
+  id_token text,
+  access_token_expires_at timestamptz,
+  refresh_token_expires_at timestamptz,
+  scope text,
+  password text,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX account_user_id_idx ON account(user_id);
+
+CREATE TABLE verification (
+  id text PRIMARY KEY,
+  identifier text NOT NULL,
+  value text NOT NULL,
+  expires_at timestamptz NOT NULL,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX verification_identifier_idx ON verification(identifier);
+
+CREATE TABLE user_profiles (
+  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
+  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'reviewer', 'admin')),
+  country text,
+  city text,
+  locale text NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
+  units text NOT NULL DEFAULT 'metric' CHECK (units IN ('metric', 'imperial')),
+  currency text NOT NULL DEFAULT 'USD',
+  experience text NOT NULL DEFAULT 'beginner' CHECK (experience IN ('beginner', 'intermediate', 'advanced')),
+  adult_confirmed_at timestamptz,
+  onboarded_at timestamptz,
+  plan_id text DEFAULT 'free' REFERENCES plans(id) ON DELETE SET NULL,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX user_profiles_plan_id_idx ON user_profiles(plan_id);
+
+CREATE TABLE categories (
+  slug text PRIMARY KEY,
+  parent_slug text REFERENCES categories(slug) ON DELETE SET NULL,
+  icon text NOT NULL,
+  name jsonb NOT NULL,
+  description jsonb NOT NULL,
+  sort integer NOT NULL DEFAULT 0,
+  active boolean NOT NULL DEFAULT true,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX categories_parent_slug_idx ON categories(parent_slug);
+
+CREATE TABLE uploads (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  kind text NOT NULL CHECK (kind IN ('image', 'document', 'audio', 'video')),
+  mime text NOT NULL,
+  size integer NOT NULL,
+  storage_key text NOT NULL,
+  thumb_key text,
+  original_name text NOT NULL,
+  width integer,
+  height integer,
+  duration_s integer,
+  sha256 text NOT NULL,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX uploads_user_id_idx ON uploads(user_id);
+
+CREATE TABLE jobs (
+  id text PRIMARY KEY,
+  type text NOT NULL,
+  user_id text REFERENCES "user"(id) ON DELETE CASCADE,
+  project_id text,
+  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
+  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'done', 'failed')),
+  progress integer NOT NULL DEFAULT 0,
+  stage_key text,
+  result jsonb,
+  error_code text,
+  dedupe_key text,
+  attempts integer NOT NULL DEFAULT 0,
+  locked_at timestamptz,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX jobs_user_id_idx ON jobs(user_id);
+CREATE INDEX jobs_project_id_idx ON jobs(project_id);
+CREATE INDEX jobs_status_created_at_idx ON jobs(status, created_at);
+CREATE UNIQUE INDEX jobs_dedupe_key_active_uidx
+  ON jobs(dedupe_key)
+  WHERE status IN ('queued', 'running') AND dedupe_key IS NOT NULL;
+
+CREATE TABLE ai_calls (
+  id text PRIMARY KEY,
+  user_id text REFERENCES "user"(id) ON DELETE SET NULL,
+  project_id text,
+  purpose text NOT NULL,
+  model text NOT NULL,
+  input_tokens integer NOT NULL DEFAULT 0,
+  output_tokens integer NOT NULL DEFAULT 0,
+  images integer NOT NULL DEFAULT 0,
+  searches integer NOT NULL DEFAULT 0,
+  cost_micros integer NOT NULL DEFAULT 0,
+  ok boolean NOT NULL DEFAULT true,
+  error text,
+  ms integer NOT NULL DEFAULT 0,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX ai_calls_user_id_idx ON ai_calls(user_id);
+CREATE INDEX ai_calls_project_id_idx ON ai_calls(project_id);
+CREATE INDEX ai_calls_created_at_idx ON ai_calls(created_at);
+
+CREATE TABLE rate_limits (
+  key text NOT NULL,
+  window_start timestamptz NOT NULL,
+  count integer NOT NULL DEFAULT 0,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now(),
+  PRIMARY KEY (key, window_start)
+);
+
+CREATE TABLE usage_counters (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  metric text NOT NULL,
+  period text NOT NULL,
+  used integer NOT NULL DEFAULT 0,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX usage_counters_user_id_idx ON usage_counters(user_id);
+CREATE UNIQUE INDEX usage_counters_user_metric_period_uidx
+  ON usage_counters(user_id, metric, period);
+
+CREATE TABLE audit_log (
+  id text PRIMARY KEY,
+  actor_id text REFERENCES "user"(id) ON DELETE SET NULL,
+  action text NOT NULL,
+  target text NOT NULL,
+  data jsonb NOT NULL DEFAULT '{}'::jsonb,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX audit_log_actor_id_idx ON audit_log(actor_id);
+CREATE INDEX audit_log_created_at_idx ON audit_log(created_at);
diff --git a/projects/sanad/product/db/migrations/0003_projects.sql b/projects/sanad/product/db/migrations/0003_projects.sql
new file mode 100644
index 0000000..c5b91f3
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0003_projects.sql
@@ -0,0 +1,139 @@
+-- Projects, project attachments/events, conversations/messages, identifications/measurements, project records, and farm designs.
+
+CREATE TABLE projects (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  category_slug text REFERENCES categories(slug) ON DELETE SET NULL,
+  title text NOT NULL,
+  goal text,
+  kind text NOT NULL DEFAULT 'repair' CHECK (kind IN ('repair', 'build', 'install', 'maintain', 'grow', 'create')),
+  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'identifying', 'ready', 'active', 'paused', 'completed', 'abandoned')),
+  outcome text,
+  outcome_notes text,
+  rating integer CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
+  current_step text,
+  confirmed_identification_id text,
+  active_guide_id text,
+  completed_at timestamptz,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX projects_user_id_updated_at_idx ON projects(user_id, updated_at DESC);
+CREATE INDEX projects_category_slug_idx ON projects(category_slug);
+CREATE INDEX projects_confirmed_identification_id_idx ON projects(confirmed_identification_id);
+CREATE INDEX projects_active_guide_id_idx ON projects(active_guide_id);
+
+ALTER TABLE jobs
+  ADD CONSTRAINT jobs_project_id_fkey
+  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE;
+
+ALTER TABLE ai_calls
+  ADD CONSTRAINT ai_calls_project_id_fkey
+  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;
+
+CREATE TABLE project_uploads (
+  id text PRIMARY KEY,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  upload_id text NOT NULL REFERENCES uploads(id) ON DELETE CASCADE,
+  role text,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX project_uploads_project_id_idx ON project_uploads(project_id);
+CREATE INDEX project_uploads_upload_id_idx ON project_uploads(upload_id);
+CREATE UNIQUE INDEX project_uploads_project_upload_uidx
+  ON project_uploads(project_id, upload_id);
+
+CREATE TABLE project_events (
+  id text PRIMARY KEY,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  type text NOT NULL,
+  data jsonb NOT NULL DEFAULT '{}'::jsonb,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX project_events_project_id_idx ON project_events(project_id);
+
+CREATE TABLE conversations (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  project_id text REFERENCES projects(id) ON DELETE CASCADE,
+  title text,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX conversations_user_id_idx ON conversations(user_id);
+CREATE INDEX conversations_project_id_idx ON conversations(project_id);
+
+CREATE TABLE messages (
+  id text PRIMARY KEY,
+  conversation_id text NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
+  role text NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
+  content jsonb NOT NULL,
+  upload_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
+  step_key text,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX messages_conversation_id_created_at_idx
+  ON messages(conversation_id, created_at);
+
+CREATE TABLE identifications (
+  id text PRIMARY KEY,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  version integer NOT NULL DEFAULT 1,
+  result jsonb NOT NULL,
+  status text NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'confirmed', 'rejected')),
+  confirmed_by_user_at timestamptz,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX identifications_project_id_idx ON identifications(project_id);
+
+ALTER TABLE projects
+  ADD CONSTRAINT projects_confirmed_identification_id_fkey
+  FOREIGN KEY (confirmed_identification_id) REFERENCES identifications(id) ON DELETE SET NULL;
+
+CREATE TABLE measurements (
+  id text PRIMARY KEY,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  name text NOT NULL,
+  value double precision NOT NULL,
+  unit text NOT NULL,
+  source text NOT NULL DEFAULT 'user' CHECK (source IN ('user', 'photo')),
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX measurements_project_id_idx ON measurements(project_id);
+
+CREATE TABLE project_records (
+  id text PRIMARY KEY,
+  project_id text NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  summary jsonb NOT NULL,
+  embedding vector(768),
+  search tsvector,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX project_records_user_id_idx ON project_records(user_id);
+CREATE INDEX project_records_search_gin_idx ON project_records USING gin (search);
+CREATE INDEX project_records_embedding_hnsw_idx
+  ON project_records USING hnsw (embedding vector_cosine_ops);
+
+CREATE TABLE farm_designs (
+  id text PRIMARY KEY,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  inputs jsonb NOT NULL,
+  result jsonb NOT NULL,
+  version integer NOT NULL DEFAULT 1,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX farm_designs_project_id_idx ON farm_designs(project_id);
diff --git a/projects/sanad/product/db/migrations/0004_documents.sql b/projects/sanad/product/db/migrations/0004_documents.sql
new file mode 100644
index 0000000..7ff1afa
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0004_documents.sql
@@ -0,0 +1,172 @@
+-- Documents, manual searches, verified facts, guides, guide progress, checklists, and visuals.
+
+CREATE TABLE manufacturer_domains (
+  domain text PRIMARY KEY,
+  manufacturer text NOT NULL,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE TABLE documents (
+  id text PRIMARY KEY,
+  owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  title text NOT NULL,
+  publisher text,
+  source_type text NOT NULL DEFAULT 'user' CHECK (source_type IN ('manufacturer', 'standard', 'professional', 'user')),
+  source_url text,
+  upload_id text REFERENCES uploads(id) ON DELETE SET NULL,
+  models jsonb NOT NULL DEFAULT '[]'::jsonb,
+  language text,
+  pages integer NOT NULL DEFAULT 0,
+  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'ready', 'failed')),
+  error_code text,
+  verified_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX documents_owner_id_idx ON documents(owner_id);
+CREATE INDEX documents_upload_id_idx ON documents(upload_id);
+CREATE INDEX documents_verified_by_idx ON documents(verified_by);
+
+CREATE TABLE document_pages (
+  id text PRIMARY KEY,
+  document_id text NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
+  page integer NOT NULL,
+  text text NOT NULL,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX document_pages_document_id_idx ON document_pages(document_id);
+CREATE UNIQUE INDEX document_pages_document_page_uidx
+  ON document_pages(document_id, page);
+
+CREATE TABLE document_chunks (
+  id text PRIMARY KEY,
+  document_id text NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
+  page_from integer NOT NULL,
+  page_to integer NOT NULL,
+  section text,
+  text text NOT NULL,
+  search tsvector,
+  embedding vector(768),
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX document_chunks_document_id_idx ON document_chunks(document_id);
+CREATE INDEX document_chunks_search_gin_idx ON document_chunks USING gin (search);
+CREATE INDEX document_chunks_embedding_hnsw_idx
+  ON document_chunks USING hnsw (embedding vector_cosine_ops);
+
+CREATE TABLE project_documents (
+  id text PRIMARY KEY,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  document_id text NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX project_documents_project_id_idx ON project_documents(project_id);
+CREATE INDEX project_documents_document_id_idx ON project_documents(document_id);
+CREATE UNIQUE INDEX project_documents_project_document_uidx
+  ON project_documents(project_id, document_id);
+
+CREATE TABLE manual_searches (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  query text NOT NULL,
+  answer jsonb NOT NULL,
+  expires_at timestamptz NOT NULL,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX manual_searches_user_id_idx ON manual_searches(user_id);
+CREATE INDEX manual_searches_project_id_idx ON manual_searches(project_id);
+
+CREATE TABLE facts (
+  id text PRIMARY KEY,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  document_id text REFERENCES documents(id) ON DELETE SET NULL,
+  page integer,
+  name text NOT NULL,
+  value text NOT NULL,
+  unit text NOT NULL DEFAULT '',
+  quote text NOT NULL,
+  trust text NOT NULL CHECK (trust IN ('manufacturer', 'standard', 'expert', 'user_document', 'calculated', 'general_ai', 'community')),
+  verified boolean NOT NULL DEFAULT false,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX facts_project_id_idx ON facts(project_id);
+CREATE INDEX facts_document_id_idx ON facts(document_id);
+
+CREATE TABLE guides (
+  id text PRIMARY KEY,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  version integer NOT NULL DEFAULT 1,
+  locale text NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
+  content jsonb NOT NULL,
+  risk_level text NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'caution', 'high', 'professional_only')),
+  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'ready', 'failed')),
+  trust text NOT NULL DEFAULT 'general_ai' CHECK (trust IN ('manufacturer', 'standard', 'expert', 'user_document', 'calculated', 'general_ai', 'community')),
+  checks jsonb NOT NULL DEFAULT '{}'::jsonb,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX guides_project_id_idx ON guides(project_id);
+
+ALTER TABLE projects
+  ADD CONSTRAINT projects_active_guide_id_fkey
+  FOREIGN KEY (active_guide_id) REFERENCES guides(id) ON DELETE SET NULL;
+
+CREATE TABLE guide_progress (
+  id text PRIMARY KEY,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  guide_id text NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
+  step_key text NOT NULL,
+  status text NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'doing', 'done', 'skipped')),
+  note text,
+  completed_at timestamptz,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX guide_progress_project_id_idx ON guide_progress(project_id);
+CREATE INDEX guide_progress_guide_id_idx ON guide_progress(guide_id);
+CREATE UNIQUE INDEX guide_progress_guide_step_uidx
+  ON guide_progress(guide_id, step_key);
+
+CREATE TABLE checklist_items (
+  id text PRIMARY KEY,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  guide_id text NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
+  kind text NOT NULL CHECK (kind IN ('tool', 'material', 'safety', 'inspection')),
+  item_key text NOT NULL,
+  checked boolean NOT NULL DEFAULT false,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX checklist_items_project_id_idx ON checklist_items(project_id);
+CREATE INDEX checklist_items_guide_id_idx ON checklist_items(guide_id);
+CREATE UNIQUE INDEX checklist_items_guide_kind_key_uidx
+  ON checklist_items(guide_id, kind, item_key);
+
+CREATE TABLE visuals (
+  id text PRIMARY KEY,
+  project_id text NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
+  guide_id text REFERENCES guides(id) ON DELETE CASCADE,
+  step_key text,
+  kind text NOT NULL CHECK (kind IN ('annotated_photo', 'diagram', 'illustration', 'manual_page')),
+  upload_id text REFERENCES uploads(id) ON DELETE SET NULL,
+  spec jsonb NOT NULL DEFAULT '{}'::jsonb,
+  label text,
+  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready', 'failed')),
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX visuals_project_id_idx ON visuals(project_id);
+CREATE INDEX visuals_guide_id_idx ON visuals(guide_id);
+CREATE INDEX visuals_upload_id_idx ON visuals(upload_id);
diff --git a/projects/sanad/product/db/migrations/0005_learning.sql b/projects/sanad/product/db/migrations/0005_learning.sql
new file mode 100644
index 0000000..1f966e7
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0005_learning.sql
@@ -0,0 +1,148 @@
+-- Academy (courses, lessons, quizzes, practical assessments, achievements) and regional data (suppliers, price notes).
+
+CREATE TABLE courses (
+  id text PRIMARY KEY,
+  category_slug text NOT NULL REFERENCES categories(slug) ON DELETE RESTRICT,
+  level integer NOT NULL CHECK (level BETWEEN 1 AND 4),
+  slug text NOT NULL UNIQUE,
+  title jsonb NOT NULL,
+  summary jsonb NOT NULL,
+  sort integer NOT NULL DEFAULT 0,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX courses_category_slug_idx ON courses(category_slug);
+
+CREATE TABLE lessons (
+  id text PRIMARY KEY,
+  course_id text NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
+  slug text NOT NULL UNIQUE,
+  sort integer NOT NULL DEFAULT 0,
+  title jsonb NOT NULL,
+  objectives jsonb NOT NULL DEFAULT '[]'::jsonb,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX lessons_course_id_idx ON lessons(course_id);
+
+CREATE TABLE lesson_contents (
+  id text PRIMARY KEY,
+  lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
+  locale text NOT NULL CHECK (locale IN ('en', 'ar')),
+  version integer NOT NULL DEFAULT 1,
+  content jsonb NOT NULL,
+  trust text NOT NULL DEFAULT 'general_ai' CHECK (trust IN ('manufacturer', 'standard', 'expert', 'user_document', 'calculated', 'general_ai', 'community')),
+  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'rejected')),
+  reviewed_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX lesson_contents_lesson_id_idx ON lesson_contents(lesson_id);
+CREATE INDEX lesson_contents_reviewed_by_idx ON lesson_contents(reviewed_by);
+CREATE UNIQUE INDEX lesson_contents_lesson_locale_version_uidx
+  ON lesson_contents(lesson_id, locale, version);
+
+CREATE TABLE lesson_progress (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
+  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('not_started', 'in_progress', 'completed')),
+  completed_at timestamptz,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX lesson_progress_user_id_idx ON lesson_progress(user_id);
+CREATE INDEX lesson_progress_lesson_id_idx ON lesson_progress(lesson_id);
+CREATE UNIQUE INDEX lesson_progress_user_lesson_uidx
+  ON lesson_progress(user_id, lesson_id);
+
+CREATE TABLE quiz_attempts (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  lesson_id text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
+  score integer NOT NULL,
+  passed boolean NOT NULL DEFAULT false,
+  answers jsonb NOT NULL,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX quiz_attempts_user_id_idx ON quiz_attempts(user_id);
+CREATE INDEX quiz_attempts_lesson_id_idx ON quiz_attempts(lesson_id);
+
+CREATE TABLE practical_tasks (
+  id text PRIMARY KEY,
+  course_id text NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
+  title jsonb NOT NULL,
+  instructions jsonb NOT NULL,
+  rubric jsonb NOT NULL DEFAULT '[]'::jsonb,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX practical_tasks_course_id_idx ON practical_tasks(course_id);
+
+CREATE TABLE practical_submissions (
+  id text PRIMARY KEY,
+  task_id text NOT NULL REFERENCES practical_tasks(id) ON DELETE CASCADE,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  upload_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
+  notes text,
+  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'approved', 'returned')),
+  reviewer_id text REFERENCES "user"(id) ON DELETE SET NULL,
+  feedback text,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX practical_submissions_task_id_idx ON practical_submissions(task_id);
+CREATE INDEX practical_submissions_user_id_idx ON practical_submissions(user_id);
+CREATE INDEX practical_submissions_reviewer_id_idx ON practical_submissions(reviewer_id);
+
+CREATE TABLE achievements (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  kind text NOT NULL CHECK (kind IN ('lesson', 'course', 'practical', 'skill', 'certificate')),
+  ref_id text NOT NULL,
+  public_code text UNIQUE,
+  data jsonb NOT NULL DEFAULT '{}'::jsonb,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX achievements_user_id_idx ON achievements(user_id);
+
+CREATE TABLE suppliers (
+  id text PRIMARY KEY,
+  country text NOT NULL,
+  city text,
+  name text NOT NULL,
+  categories jsonb NOT NULL DEFAULT '[]'::jsonb,
+  url text,
+  phone text,
+  added_by text REFERENCES "user"(id) ON DELETE SET NULL,
+  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX suppliers_added_by_idx ON suppliers(added_by);
+CREATE INDEX suppliers_country_idx ON suppliers(country);
+
+CREATE TABLE price_notes (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  country text NOT NULL,
+  item text NOT NULL,
+  amount integer NOT NULL,
+  currency text NOT NULL,
+  source text,
+  noted_on timestamptz NOT NULL DEFAULT now(),
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX price_notes_user_id_idx ON price_notes(user_id);
+CREATE INDEX price_notes_country_idx ON price_notes(country);
diff --git a/projects/sanad/product/db/migrations/0006_community.sql b/projects/sanad/product/db/migrations/0006_community.sql
new file mode 100644
index 0000000..1276d42
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0006_community.sql
@@ -0,0 +1,109 @@
+-- Community profiles, posts, comments, reactions, bookmarks, follows, reports, and moderation decisions.
+
+CREATE TABLE community_profiles (
+  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
+  handle text NOT NULL UNIQUE,
+  display_name text NOT NULL,
+  bio text,
+  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'public')),
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE TABLE posts (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  project_id text REFERENCES projects(id) ON DELETE SET NULL,
+  kind text NOT NULL DEFAULT 'project' CHECK (kind IN ('project', 'tip', 'video', 'question')),
+  title text NOT NULL,
+  body text NOT NULL,
+  category_slug text REFERENCES categories(slug) ON DELETE SET NULL,
+  locale text NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
+  media jsonb NOT NULL DEFAULT '[]'::jsonb,
+  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'limited', 'rejected', 'removed')),
+  trust text NOT NULL DEFAULT 'community' CHECK (trust IN ('manufacturer', 'standard', 'expert', 'user_document', 'calculated', 'general_ai', 'community')),
+  published_at timestamptz,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX posts_user_id_idx ON posts(user_id);
+CREATE INDEX posts_project_id_idx ON posts(project_id);
+CREATE INDEX posts_category_slug_idx ON posts(category_slug);
+CREATE INDEX posts_status_published_at_idx ON posts(status, published_at DESC);
+
+CREATE TABLE comments (
+  id text PRIMARY KEY,
+  post_id text NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  body text NOT NULL,
+  status text NOT NULL DEFAULT 'published' CHECK (status IN ('pending', 'published', 'hidden', 'removed')),
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX comments_post_id_idx ON comments(post_id);
+CREATE INDEX comments_user_id_idx ON comments(user_id);
+
+CREATE TABLE reactions (
+  id text PRIMARY KEY,
+  post_id text NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  kind text NOT NULL DEFAULT 'helpful' CHECK (kind IN ('helpful', 'thanks', 'save')),
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX reactions_post_id_idx ON reactions(post_id);
+CREATE INDEX reactions_user_id_idx ON reactions(user_id);
+CREATE UNIQUE INDEX reactions_post_user_uidx ON reactions(post_id, user_id);
+
+CREATE TABLE bookmarks (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  target_type text NOT NULL CHECK (target_type IN ('post', 'project', 'document', 'lesson', 'course')),
+  target_id text NOT NULL,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX bookmarks_user_id_idx ON bookmarks(user_id);
+CREATE UNIQUE INDEX bookmarks_user_target_uidx
+  ON bookmarks(user_id, target_type, target_id);
+
+CREATE TABLE follows (
+  id text PRIMARY KEY,
+  follower_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  followed_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  created_at timestamptz NOT NULL DEFAULT now(),
+  CHECK (follower_id <> followed_id)
+);
+
+CREATE INDEX follows_follower_id_idx ON follows(follower_id);
+CREATE INDEX follows_followed_id_idx ON follows(followed_id);
+CREATE UNIQUE INDEX follows_follower_followed_uidx
+  ON follows(follower_id, followed_id);
+
+CREATE TABLE reports (
+  id text PRIMARY KEY,
+  reporter_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  target_type text NOT NULL CHECK (target_type IN ('post', 'comment', 'profile')),
+  target_id text NOT NULL,
+  reason text NOT NULL,
+  details text,
+  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewing', 'resolved', 'dismissed')),
+  created_at timestamptz NOT NULL DEFAULT now(),
+  updated_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX reports_reporter_id_idx ON reports(reporter_id);
+
+CREATE TABLE moderation_decisions (
+  id text PRIMARY KEY,
+  target text NOT NULL,
+  source text NOT NULL CHECK (source IN ('ai', 'human')),
+  decision text NOT NULL CHECK (decision IN ('approve', 'limit', 'reject', 'remove')),
+  reasons jsonb NOT NULL DEFAULT '[]'::jsonb,
+  reviewer_id text REFERENCES "user"(id) ON DELETE SET NULL,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX moderation_decisions_reviewer_id_idx ON moderation_decisions(reviewer_id);
diff --git a/projects/sanad/product/next.config.ts b/projects/sanad/product/next.config.ts
index dfbd22c..93c1536 100644
--- a/projects/sanad/product/next.config.ts
+++ b/projects/sanad/product/next.config.ts
@@ -5,6 +5,10 @@ const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');
 
 const nextConfig: NextConfig = {
   poweredByHeader: false,
+  agentRules: false,
+  experimental: {
+    agentUpgrade: false,
+  },
   serverExternalPackages: [
     '@electric-sql/pglite',
     '@electric-sql/pglite-pgvector',
diff --git a/projects/sanad/product/scripts/make-admin.ts b/projects/sanad/product/scripts/make-admin.ts
new file mode 100644
index 0000000..3b07984
--- /dev/null
+++ b/projects/sanad/product/scripts/make-admin.ts
@@ -0,0 +1,165 @@
+import crypto from 'node:crypto';
+import fs from 'node:fs';
+import path from 'node:path';
+import { fileURLToPath } from 'node:url';
+import { eq, sql } from 'drizzle-orm';
+import { closeDb, getDb, type Db } from '../src/db/client';
+import {
+  auditLog,
+  user,
+  userProfiles,
+  type UserRole,
+} from '../src/db/schema';
+
+const VALID_ROLES = new Set<UserRole>(['user', 'reviewer', 'admin']);
+
+export type SetUserRoleResult =
+  | {
+      ok: true;
+      userId: string;
+      email: string;
+      previousRole: UserRole | null;
+      role: UserRole;
+    }
+  | {
+      ok: false;
+      reason: 'user_not_found';
+      email: string;
+    };
+
+export function isValidRole(value: string): value is UserRole {
+  return VALID_ROLES.has(value as UserRole);
+}
+
+export async function setUserRoleByEmail(
+  db: Db,
+  rawEmail: string,
+  role: UserRole,
+): Promise<SetUserRoleResult> {
+  const normalizedEmail = rawEmail.trim().toLowerCase();
+
+  const [foundUser] = await db
+    .select({ id: user.id, email: user.email })
+    .from(user)
+    .where(sql`lower(${user.email}) = ${normalizedEmail}`)
+    .limit(1);
+
+  if (!foundUser) {
+    return { ok: false, reason: 'user_not_found', email: rawEmail.trim() };
+  }
+
+  let previousRole: UserRole | null = null;
+  const now = new Date();
+
+  await db.transaction(async (tx) => {
+    const [existingProfile] = await tx
+      .select({ role: userProfiles.role })
+      .from(userProfiles)
+      .where(eq(userProfiles.userId, foundUser.id))
+      .limit(1);
+
+    previousRole = existingProfile?.role ?? null;
+
+    await tx
+      .insert(userProfiles)
+      .values({
+        userId: foundUser.id,
+        role,
+        updatedAt: now,
+      })
+      .onConflictDoUpdate({
+        target: userProfiles.userId,
+        set: {
+          role,
+          updatedAt: now,
+        },
+      });
+
+    await tx.insert(auditLog).values({
+      id: crypto.randomUUID(),
+      actorId: null,
+      action: 'user.role_updated',
+      target: foundUser.id,
+      data: {
+        email: foundUser.email,
+        previousRole,
+        role,
+        source: 'cli:make-admin',
+      },
+    });
+  });
+
+  return {
+    ok: true,
+    userId: foundUser.id,
+    email: foundUser.email,
+    previousRole,
+    role,
+  };
+}
+
+function loadLocalEnv(): void {
+  const envPath = path.join(process.cwd(), '.env');
+  if (fs.existsSync(envPath)) {
+    process.loadEnvFile(envPath);
+  }
+}
+
+async function main(): Promise<void> {
+  loadLocalEnv();
+
+  const [, , emailArg, roleArg = 'admin'] = process.argv;
+  if (!emailArg || emailArg.trim().length === 0) {
+    console.error(
+      'Usage: npx tsx scripts/make-admin.ts <email> [admin|reviewer|user]',
+    );
+    process.exitCode = 1;
+    return;
+  }
+
+  if (!isValidRole(roleArg)) {
+    console.error(
+      `Invalid role "${roleArg}". Expected one of: admin, reviewer, user.`,
+    );
+    process.exitCode = 1;
+    return;
+  }
+
+  try {
+    const db = await getDb();
+    const result = await setUserRoleByEmail(db, emailArg, roleArg);
+    if (!result.ok) {
+      console.error(
+        `No user found with email "${result.email}". Create the account first, then run this command again.`,
+      );
+      process.exitCode = 1;
+      return;
+    }
+
+    console.log(
+      `Updated role for ${result.email} (${result.userId}) from ${result.previousRole ?? 'none'} to ${result.role}.`,
+    );
+  } finally {
+    await closeDb();
+  }
+}
+
+function isDirectExecution(): boolean {
+  if (process.argv[1] === undefined) {
+    return false;
+  }
+  const entryPath = path.resolve(process.argv[1]);
+  const selfPath = path.resolve(fileURLToPath(import.meta.url));
+  if (process.platform === 'win32') {
+    return entryPath.toLowerCase() === selfPath.toLowerCase();
+  }
+  return entryPath === selfPath;
+}
+
+if (isDirectExecution()) {
+  main().catch((error: unknown) => {
+    const message = error instanceof Error ? error.message : String(error);
+    console.error(`Failed to update user role: ${message}`);
+    process.exitCode = 1;
+  });
+}
diff --git a/projects/sanad/product/scripts/migrate.ts b/projects/sanad/product/scripts/migrate.ts
new file mode 100644
index 0000000..de4a2d1
--- /dev/null
+++ b/projects/sanad/product/scripts/migrate.ts
@@ -0,0 +1,34 @@
+import fs from 'node:fs';
+import path from 'node:path';
+import { closeDb, getDb } from '../src/db/client';
+import { getEnv } from '../src/lib/env';
+
+function loadLocalEnv(): void {
+  const envPath = path.join(process.cwd(), '.env');
+  if (fs.existsSync(envPath)) {
+    process.loadEnvFile(envPath);
+  }
+}
+
+async function main(): Promise<void> {
+  loadLocalEnv();
+  const env = getEnv();
+
+  try {
+    await getDb();
+    if (env.DATABASE_URL) {
+      console.log('Database migrated and seeded using DATABASE_URL.');
+    } else {
+      const dbDir = path.join(path.resolve(env.DATA_DIR), 'db');
+      console.log(`Database migrated and seeded at "${dbDir}".`);
+    }
+  } finally {
+    await closeDb();
+  }
+}
+
+main().catch((error: unknown) => {
+  const message = error instanceof Error ? error.message : String(error);
+  console.error(`Migration failed: ${message}`);
+  process.exitCode = 1;
+});
diff --git a/projects/sanad/product/src/db/client.ts b/projects/sanad/product/src/db/client.ts
new file mode 100644
index 0000000..fcb291c
--- /dev/null
+++ b/projects/sanad/product/src/db/client.ts
@@ -0,0 +1,126 @@
+// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
+import fs from 'node:fs';
+import path from 'node:path';
+import { PGlite } from '@electric-sql/pglite';
+import { vector } from '@electric-sql/pglite-pgvector';
+import { drizzle as drizzleNodePg } from 'drizzle-orm/node-postgres';
+import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
+import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
+import { Pool } from 'pg';
+import { getEnv } from '../lib/env';
+import { acquireDbLock } from './lock';
+import { runMigrations } from './migrate';
+import * as schema from './schema';
+import { seedDatabase } from './seed';
+
+export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;
+
+type ManagedConnection = {
+  db: Db;
+  close: () => Promise<void>;
+};
+
+const GLOBAL_DB_KEY = '__sanadDbConnectionPromise__' as const;
+
+type GlobalWithDb = typeof globalThis & {
+  [GLOBAL_DB_KEY]?: Promise<ManagedConnection>;
+};
+
+async function openManagedConnection(): Promise<ManagedConnection> {
+  const env = getEnv();
+
+  if (env.DATABASE_URL) {
+    const pool = new Pool({ connectionString: env.DATABASE_URL });
+    try {
+      await runMigrations({ kind: 'pg', pool });
+      const db = drizzleNodePg({ client: pool, schema }) as unknown as Db;
+      await seedDatabase(db);
+      return {
+        db,
+        close: async () => {
+          await pool.end();
+        },
+      };
+    } catch (error) {
+      await pool.end().catch(() => {});
+      throw error;
+    }
+  }
+
+  const dataDir = path.resolve(env.DATA_DIR);
+  const dbDir = path.join(dataDir, 'db');
+  fs.mkdirSync(dbDir, { recursive: true });
+
+  const lock = acquireDbLock(dataDir);
+  let pglite: PGlite | null = null;
+  try {
+    pglite = new PGlite({
+      dataDir: dbDir,
+      extensions: { vector },
+    });
+    await pglite.waitReady;
+    await runMigrations({ kind: 'pglite', client: pglite });
+    const db = drizzlePglite({ client: pglite, schema }) as unknown as Db;
+    await seedDatabase(db);
+    const activePglite = pglite;
+    return {
+      db,
+      close: async () => {
+        try {
+          await activePglite.close();
+        } finally {
+          lock.release();
+        }
+      },
+    };
+  } catch (error) {
+    if (pglite) {
+      await pglite.close().catch(() => {});
+    }
+    lock.release();
+    throw error;
+  }
+}
+
+export async function getDb(): Promise<Db> {
+  const globalStore = globalThis as GlobalWithDb;
+  if (!globalStore[GLOBAL_DB_KEY]) {
+    const promise = openManagedConnection().catch((error) => {
+      if (globalStore[GLOBAL_DB_KEY] === promise) {
+        delete globalStore[GLOBAL_DB_KEY];
+      }
+      throw error;
+    });
+    globalStore[GLOBAL_DB_KEY] = promise;
+  }
+
+  const connection = await globalStore[GLOBAL_DB_KEY];
+  return connection.db;
+}
+
+export async function closeDb(): Promise<void> {
+  const globalStore = globalThis as GlobalWithDb;
+  const promise = globalStore[GLOBAL_DB_KEY];
+  if (!promise) {
+    return;
+  }
+  delete globalStore[GLOBAL_DB_KEY];
+
+  try {
+    const connection = await promise;
+    await connection.close();
+  } catch {
+    // Opening failed; openManagedConnection already cleaned up resources and lock.
+  }
+}
+
+export async function createTestDb(): Promise<Db> {
+  const pglite = new PGlite({
+    extensions: { vector },
+  });
+  await pglite.waitReady;
+  await runMigrations({ kind: 'pglite', client: pglite });
+  const db = drizzlePglite({ client: pglite, schema }) as unknown as Db;
+  await seedDatabase(db);
+  return db;
+}
diff --git a/projects/sanad/product/src/db/lock.ts b/projects/sanad/product/src/db/lock.ts
new file mode 100644
index 0000000..9aabeb3
--- /dev/null
+++ b/projects/sanad/product/src/db/lock.ts
@@ -0,0 +1,141 @@
+// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
+import fs from 'node:fs';
+import path from 'node:path';
+
+export type DbLock = {
+  lockPath: string;
+  release: () => void;
+};
+
+const MAX_ACQUIRE_ATTEMPTS = 5;
+const activeReleases = new Set<() => void>();
+let signalHandlersInstalled = false;
+
+export function isProcessAlive(pid: number): boolean {
+  if (!Number.isInteger(pid) || pid <= 0) {
+    return false;
+  }
+  try {
+    process.kill(pid, 0);
+    return true;
+  } catch (error) {
+    const code = (error as NodeJS.ErrnoException).code;
+    return code === 'EPERM';
+  }
+}
+
+function releaseAllLocks(): void {
+  for (const release of Array.from(activeReleases)) {
+    release();
+  }
+}
+
+function onExit(): void {
+  releaseAllLocks();
+}
+
+function onSigInt(): void {
+  releaseAllLocks();
+  uninstallHandlersIfIdle();
+  process.exit(130);
+}
+
+function onSigTerm(): void {
+  releaseAllLocks();
+  uninstallHandlersIfIdle();
+  process.exit(143);
+}
+
+function installHandlers(): void {
+  if (signalHandlersInstalled) {
+    return;
+  }
+  signalHandlersInstalled = true;
+  process.on('exit', onExit);
+  process.on('SIGINT', onSigInt);
+  process.on('SIGTERM', onSigTerm);
+}
+
+function uninstallHandlersIfIdle(): void {
+  if (!signalHandlersInstalled || activeReleases.size > 0) {
+    return;
+  }
+  signalHandlersInstalled = false;
+  process.off('exit', onExit);
+  process.off('SIGINT', onSigInt);
+  process.off('SIGTERM', onSigTerm);
+}
+
+function readLockPid(lockPath: string): number | null {
+  try {
+    const content = fs.readFileSync(lockPath, 'utf8').trim();
+    if (!/^\d+$/.test(content)) {
+      return null;
+    }
+    const parsed = Number.parseInt(content, 10);
+    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
+  } catch (error) {
+    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
+      return null;
+    }
+    throw error;
+  }
+}
+
+export function acquireDbLock(dataDir: string): DbLock {
+  const resolvedDir = path.resolve(dataDir);
+  fs.mkdirSync(resolvedDir, { recursive: true });
+  const lockPath = path.join(resolvedDir, 'db.lock');
+  const myPid = String(process.pid);
+
+  for (let attempt = 0; attempt < MAX_ACQUIRE_ATTEMPTS; attempt += 1) {
+    try {
+      fs.writeFileSync(lockPath, `${myPid}\n`, { flag: 'wx', encoding: 'utf8' });
+
+      let released = false;
+      const release = (): void => {
+        if (released) {
+          return;
+        }
+        released = true;
+        activeReleases.delete(release);
+        try {
+          const current = fs.readFileSync(lockPath, 'utf8').trim();
+          if (current === myPid) {
+            fs.rmSync(lockPath, { force: true });
+          }
+        } catch (error) {
+          if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
+            throw error;
+          }
+        } finally {
+          uninstallHandlersIfIdle();
+        }
+      };
+
+      activeReleases.add(release);
+      installHandlers();
+      return { lockPath, release };
+    } catch (error) {
+      const code = (error as NodeJS.ErrnoException).code;
+      if (code !== 'EEXIST') {
+        throw error;
+      }
+
+      const holderPid = readLockPid(lockPath);
+      if (holderPid !== null && isProcessAlive(holderPid)) {
+        throw new Error(
+          `Sanad or one of its tools is already running (PID ${holderPid}) using "${resolvedDir}". ` +
+            `Close the other process before starting again.`,
+        );
+      }
+
+      // The lock is stale (process no longer exists or file is malformed); take over.
+      fs.rmSync(lockPath, { force: true });
+    }
+  }
+
+  throw new Error(
+    `Could not acquire database lock at "${lockPath}" after ${MAX_ACQUIRE_ATTEMPTS} attempts.`,
+  );
+}
diff --git a/projects/sanad/product/src/db/migrate.ts b/projects/sanad/product/src/db/migrate.ts
new file mode 100644
index 0000000..9e420a6
--- /dev/null
+++ b/projects/sanad/product/src/db/migrate.ts
@@ -0,0 +1,199 @@
+// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
+import crypto from 'node:crypto';
+import fs from 'node:fs';
+import path from 'node:path';
+import { fileURLToPath } from 'node:url';
+import type { PGlite } from '@electric-sql/pglite';
+import type { Pool, PoolClient } from 'pg';
+
+const MIGRATION_ADVISORY_LOCK_ID = 847291034;
+
+const CREATE_MIGRATIONS_TABLE_SQL = `
+CREATE TABLE IF NOT EXISTS _migrations (
+  name text PRIMARY KEY,
+  sha256 text NOT NULL,
+  applied_at timestamptz NOT NULL DEFAULT now()
+);
+`;
+
+export type MigrationTarget =
+  | { kind: 'pglite'; client: PGlite }
+  | { kind: 'pg'; pool: Pool };
+
+export type MigrationResult = {
+  applied: string[];
+  skipped: string[];
+};
+
+export type MigrationOptions = {
+  migrationsDir?: string;
+};
+
+type MigrationRow = {
+  name: string;
+  sha256: string;
+};
+
+export function resolveProductPath(...segments: string[]): string {
+  const fromCwd = path.join(process.cwd(), ...segments);
+  if (fs.existsSync(fromCwd)) {
+    return fromCwd;
+  }
+
+  const moduleDir =
+    typeof import.meta.dirname === 'string'
+      ? import.meta.dirname
+      : path.dirname(fileURLToPath(import.meta.url));
+  const fromModule = path.resolve(moduleDir, '../..', ...segments);
+  if (fs.existsSync(fromModule)) {
+    return fromModule;
+  }
+
+  throw new Error(
+    `Could not locate "${segments.join('/')}" (checked "${fromCwd}" and "${fromModule}").`,
+  );
+}
+
+function readMigrationFiles(
+  migrationsDir: string,
+): { name: string; sql: string; sha256: string }[] {
+  const entries = fs
+    .readdirSync(migrationsDir, { withFileTypes: true })
+    .filter((entry) => entry.isFile() && entry.name.endsWith('.sql'))
+    .map((entry) => entry.name)
+    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
+
+  return entries.map((name) => {
+    const raw = fs.readFileSync(path.join(migrationsDir, name), 'utf8');
+    const normalized = raw.replace(/\r\n/g, '\n');
+    const sha256 = crypto
+      .createHash('sha256')
+      .update(normalized, 'utf8')
+      .digest('hex');
+    return { name, sql: normalized, sha256 };
+  });
+}
+
+async function applyWithPglite(
+  client: PGlite,
+  files: { name: string; sql: string; sha256: string }[],
+): Promise<MigrationResult> {
+  await client.exec(CREATE_MIGRATIONS_TABLE_SQL);
+
+  const existingResult = await client.query<MigrationRow>(
+    'SELECT name, sha256 FROM _migrations ORDER BY name ASC',
+  );
+  const existingMap = new Map<string, string>(
+    existingResult.rows.map((row) => [row.name, row.sha256]),
+  );
+
+  const applied: string[] = [];
+  const skipped: string[] = [];
+
+  for (const file of files) {
+    const existingHash = existingMap.get(file.name);
+    if (existingHash !== undefined) {
+      if (existingHash !== file.sha256) {
+        throw new Error(
+          `Migration "${file.name}" has been modified after it was applied ` +
+            `(expected sha256 ${existingHash}, got ${file.sha256}). Refusing to continue.`,
+        );
+      }
+      skipped.push(file.name);
+      continue;
+    }
+
+    await client.exec('BEGIN');
+    try {
+      await client.exec(file.sql);
+      await client.query(
+        'INSERT INTO _migrations (name, sha256) VALUES ($1, $2)',
+        [file.name, file.sha256],
+      );
+      await client.exec('COMMIT');
+      applied.push(file.name);
+    } catch (error) {
+      await client.exec('ROLLBACK').catch(() => {});
+      throw error;
+    }
+  }
+
+  return { applied, skipped };
+}
+
+async function applyWithPgClient(
+  client: PoolClient,
+  files: { name: string; sql: string; sha256: string }[],
+): Promise<MigrationResult> {
+  await client.query('SELECT pg_advisory_lock($1)', [
+    MIGRATION_ADVISORY_LOCK_ID,
+  ]);
+  try {
+    await client.query(CREATE_MIGRATIONS_TABLE_SQL);
+
+    const existingResult = await client.query<MigrationRow>(
+      'SELECT name, sha256 FROM _migrations ORDER BY name ASC',
+    );
+    const existingMap = new Map<string, string>(
+      existingResult.rows.map((row) => [row.name, row.sha256]),
+    );
+
+    const applied: string[] = [];
+    const skipped: string[] = [];
+
+    for (const file of files) {
+      const existingHash = existingMap.get(file.name);
+      if (existingHash !== undefined) {
+        if (existingHash !== file.sha256) {
+          throw new Error(
+            `Migration "${file.name}" has been modified after it was applied ` +
+              `(expected sha256 ${existingHash}, got ${file.sha256}). Refusing to continue.`,
+          );
+        }
+        skipped.push(file.name);
+        continue;
+      }
+
+      await client.query('BEGIN');
+      try {
+        // Send the entire file via PostgreSQL's simple query protocol without splitting on semicolons.
+        await client.query(file.sql);
+        await client.query(
+          'INSERT INTO _migrations (name, sha256) VALUES ($1, $2)',
+          [file.name, file.sha256],
+        );
+        await client.query('COMMIT');
+        applied.push(file.name);
+      } catch (error) {
+        await client.query('ROLLBACK').catch(() => {});
+        throw error;
+      }
+    }
+
+    return { applied, skipped };
+  } finally {
+    await client
+      .query('SELECT pg_advisory_unlock($1)', [MIGRATION_ADVISORY_LOCK_ID])
+      .catch(() => {});
+  }
+}
+
+export async function runMigrations(
+  target: MigrationTarget,
+  options: MigrationOptions = {},
+): Promise<MigrationResult> {
+  const migrationsDir =
+    options.migrationsDir ?? resolveProductPath('db', 'migrations');
+  const files = readMigrationFiles(migrationsDir);
+
+  if (target.kind === 'pglite') {
+    return applyWithPglite(target.client, files);
+  }
+
+  const client = await target.pool.connect();
+  try {
+    return await applyWithPgClient(client, files);
+  } finally {
+    client.release();
+  }
+}
diff --git a/projects/sanad/product/src/db/schema/accounts.ts b/projects/sanad/product/src/db/schema/accounts.ts
new file mode 100644
index 0000000..e234b09
--- /dev/null
+++ b/projects/sanad/product/src/db/schema/accounts.ts
@@ -0,0 +1,129 @@
+// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
+import {
+  boolean,
+  index,
+  pgTable,
+  text,
+  timestamp,
+  type AnyPgColumn,
+} from 'drizzle-orm/pg-core';
+import { plans } from './shared';
+import type {
+  ExperienceLevel,
+  LocaleCode,
+  UnitsSystem,
+  UserRole,
+} from './types';
+
+export const user = pgTable('user', {
+  id: text('id').primaryKey(),
+  name: text('name').notNull(),
+  email: text('email').notNull().unique(),
+  emailVerified: boolean('email_verified').notNull().default(false),
+  image: text('image'),
+  createdAt: timestamp('created_at', { withTimezone: true })
+    .notNull()
+    .defaultNow(),
+  updatedAt: timestamp('updated_at', { withTimezone: true })
+    .notNull()
+    .defaultNow(),
+});
+
+export const session = pgTable(
+  'session',
+  {
+    id: text('id').primaryKey(),
+    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
+    token: text('token').notNull().unique(),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+    updatedAt: timestamp('updated_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+    ipAddress: text('ip_address'),
+    userAgent: text('user_agent'),
+    userId: text('user_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+  },
+  (t) => [index('session_user_id_idx').on(t.userId)],
+);
+
+export const account = pgTable(
+  'account',
+  {
+    id: text('id').primaryKey(),
+    accountId: text('account_id').notNull(),
+    providerId: text('provider_id').notNull(),
+    userId: text('user_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    accessToken: text('access_token'),
+    refreshToken: text('refresh_token'),
+    idToken: text('id_token'),
+    accessTokenExpiresAt: timestamp('access_token_expires_at', {
+      withTimezone: true,
+    }),
+    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', {
+      withTimezone: true,
+    }),
+    scope: text('scope'),
+    password: text('password'),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+    updatedAt: timestamp('updated_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [index('account_user_id_idx').on(t.userId)],
+);
+
+export const verification = pgTable(
+  'verification',
+  {
+    id: text('id').primaryKey(),
+    identifier: text('identifier').notNull(),
+    value: text('value').notNull(),
+    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+    updatedAt: timestamp('updated_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [index('verification_identifier_idx').on(t.identifier)],
+);
+
+export const userProfiles = pgTable(
+  'user_profiles',
+  {
+    userId: text('user_id')
+      .primaryKey()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    role: text('role').$type<UserRole>().notNull().default('user'),
+    country: text('country'),
+    city: text('city'),
+    locale: text('locale').$type<LocaleCode>().notNull().default('en'),
+    units: text('units').$type<UnitsSystem>().notNull().default('metric'),
+    currency: text('currency').notNull().default('USD'),
+    experience: text('experience')
+      .$type<ExperienceLevel>()
+      .notNull()
+      .default('beginner'),
+    adultConfirmedAt: timestamp('adult_confirmed_at', { withTimezone: true }),
+    onboardedAt: timestamp('onboarded_at', { withTimezone: true }),
+    planId: text('plan_id')
+      .default('free')
+      .references((): AnyPgColumn => plans.id, { onDelete: 'set null' }),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+    updatedAt: timestamp('updated_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [index('user_profiles_plan_id_idx').on(t.planId)],
+);
diff --git a/projects/sanad/product/src/db/schema/community.ts b/projects/sanad/product/src/db/schema/community.ts
new file mode 100644
index 0000000..5c4b3d2
--- /dev/null
+++ b/projects/sanad/product/src/db/schema/community.ts
@@ -0,0 +1,235 @@
+// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
+import {
+  index,
+  jsonb,
+  pgTable,
+  text,
+  timestamp,
+  uniqueIndex,
+} from 'drizzle-orm/pg-core';
+import { user } from './accounts';
+import { projects } from './projects';
+import { categories } from './shared';
+import type { LocaleCode, TrustLevel } from './types';
+
+export type ProfileVisibility = 'private' | 'public';
+
+export const communityProfiles = pgTable('community_profiles', {
+  userId: text('user_id')
+    .primaryKey()
+    .references(() => user.id, { onDelete: 'cascade' }),
+  handle: text('handle').notNull().unique(),
+  displayName: text('display_name').notNull(),
+  bio: text('bio'),
+  visibility: text('visibility')
+    .$type<ProfileVisibility>()
+    .notNull()
+    .default('private'),
+  createdAt: timestamp('created_at', { withTimezone: true })
+    .notNull()
+    .defaultNow(),
+  updatedAt: timestamp('updated_at', { withTimezone: true })
+    .notNull()
+    .defaultNow(),
+});
+
+export type PostKind = 'project' | 'tip' | 'video' | 'question';
+
+export type PostStatus =
+  | 'pending'
+  | 'published'
+  | 'limited'
+  | 'rejected'
+  | 'removed';
+
+export const posts = pgTable(
+  'posts',
+  {
+    id: text('id').primaryKey(),
+    userId: text('user_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    projectId: text('project_id').references(() => projects.id, {
+      onDelete: 'set null',
+    }),
+    kind: text('kind').$type<PostKind>().notNull().default('project'),
+    title: text('title').notNull(),
+    body: text('body').notNull(),
+    categorySlug: text('category_slug').references(() => categories.slug, {
+      onDelete: 'set null',
+    }),
+    locale: text('locale').$type<LocaleCode>().notNull().default('en'),
+    media: jsonb('media').$type<unknown[]>().notNull().default([]),
+    status: text('status').$type<PostStatus>().notNull().default('pending'),
+    trust: text('trust').$type<TrustLevel>().notNull().default('community'),
+    publishedAt: timestamp('published_at', { withTimezone: true }),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+    updatedAt: timestamp('updated_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [
+    index('posts_user_id_idx').on(t.userId),
+    index('posts_project_id_idx').on(t.projectId),
+    index('posts_category_slug_idx').on(t.categorySlug),
+    index('posts_status_published_at_idx').on(t.status, t.publishedAt.desc()),
+  ],
+);
+
+export type CommentStatus = 'pending' | 'published' | 'hidden' | 'removed';
+
+export const comments = pgTable(
+  'comments',
+  {
+    id: text('id').primaryKey(),
+    postId: text('post_id')
+      .notNull()
+      .references(() => posts.id, { onDelete: 'cascade' }),
+    userId: text('user_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    body: text('body').notNull(),
````
