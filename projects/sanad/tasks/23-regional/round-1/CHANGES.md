# What git recorded, round 1

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `221796d`

## Files changed by this task so far

```
 projects/sanad/product/content/regions/packs/generic.json                   |  78 ++++
 projects/sanad/product/content/regions/packs/jo.json                        | 329 +++++++++++++
 projects/sanad/product/db/migrations/0023_regional.sql                      |  32 ++
 projects/sanad/product/messages/ar/regions.json                             | 223 +++++++++
 projects/sanad/product/messages/en/regions.json                             | 223 +++++++++
 projects/sanad/product/src/app/[locale]/(app)/admin/regional/page.tsx       |  48 ++
 projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx  |  80 +++-
 .../sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx |   8 +-
 .../product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx  |   8 +-
 projects/sanad/product/src/app/[locale]/(app)/region/page.tsx               | 460 ++++++++++++++++++
 projects/sanad/product/src/app/api/admin/regional/route.ts                  |  23 +
 projects/sanad/product/src/app/api/prices/route.ts                          |  23 +
 projects/sanad/product/src/app/api/regions/[country]/route.ts               |  22 +
 projects/sanad/product/src/app/api/regions/report/route.ts                  |  11 +
 projects/sanad/product/src/app/api/suppliers/route.ts                       |  26 ++
 projects/sanad/product/src/app/api/suppliers/search/route.ts                |  32 ++
 projects/sanad/product/src/app/api/translate/guide/route.ts                 |  22 +
 projects/sanad/product/src/db/schema/index.ts                               |   3 +
 projects/sanad/product/src/db/schema/learning.ts                            |  48 ++
 projects/sanad/product/src/lib/units.ts                                     | 699 ++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/accounts/components/ProfileView.tsx      |  18 +
 projects/sanad/product/src/modules/assistant/prompts.ts                     |   3 +
 projects/sanad/product/src/modules/claims/components/FactChip.tsx           |  29 +-
 .../sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx     | 174 ++++++-
 projects/sanad/product/src/modules/guides/components/GuideSectionClient.tsx |  14 +-
 projects/sanad/product/src/modules/guides/components/GuideText.tsx          |  67 ++-
 projects/sanad/product/src/modules/guides/components/GuideToolsPanel.tsx    |  18 +-
 projects/sanad/product/src/modules/guides/components/StepWorkspace.tsx      |  24 +-
 projects/sanad/product/src/modules/guides/display.ts                        |  45 +-
 projects/sanad/product/src/modules/guides/progress.ts                       |  69 ++-
 projects/sanad/product/src/modules/guides/prompts.ts                        |   6 +-
 projects/sanad/product/src/modules/guides/service.ts                        |   2 +-
 projects/sanad/product/src/modules/identification/prompts.ts                |   6 +
 projects/sanad/product/src/modules/identification/service.ts                |  11 +
 .../product/src/modules/manual-search/components/ManualSearchResult.tsx     | 133 +-----
 .../sanad/product/src/modules/manual-search/components/SearchAnswerView.tsx | 152 ++++++
 .../sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx |   6 +-
 .../sanad/product/src/modules/projects/components/sections/GuideSection.tsx |   3 +
 .../sanad/product/src/modules/regions/components/AdminRegionalClient.tsx    | 220 +++++++++
 .../sanad/product/src/modules/regions/components/GuideLanguageSwitch.tsx    | 165 +++++++
 projects/sanad/product/src/modules/regions/components/PriceNotesPanel.tsx   | 271 +++++++++++
 projects/sanad/product/src/modules/regions/components/RegionReportForm.tsx  | 135 ++++++
 projects/sanad/product/src/modules/regions/components/SuppliersPanel.tsx    | 537 ++++++++++++++++++++++
 projects/sanad/product/src/modules/regions/data.ts                          | 696 ++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/regions/jobs.ts                          |  50 +-
 projects/sanad/product/src/modules/regions/packs.ts                         | 266 +++++++++++
 projects/sanad/product/src/modules/regions/prompts.ts                       |  58 +++
 projects/sanad/product/src/modules/regions/service.ts                       |   7 +
 projects/sanad/product/src/modules/regions/supplier-search.ts               | 381 +++++++++++++++
 projects/sanad/product/src/modules/regions/translate.ts                     | 895 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/regions/translation-checks.ts            | 561 ++++++++++++++++++++++
 projects/sanad/product/src/modules/regions/types.ts                         | 369 +++++++++++++++
 projects/sanad/product/src/modules/regions/user-data.ts                     |   8 +-
 projects/sanad/product/src/modules/safety/service.ts                        |  40 +-
 projects/sanad/product/src/server/ai/scripted.ts                            | 111 +++++
 projects/sanad/product/tests/e2e/regions.spec.ts                            | 278 +++++++++++
 projects/sanad/product/tests/fixtures/ai/regions.suppliers.json             |  23 +
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/db/schema.test.ts                         |   2 +-
 projects/sanad/product/tests/unit/regions/packs.test.ts                     | 170 +++++++
 projects/sanad/product/tests/unit/regions/regional-data.test.ts             | 329 +++++++++++++
 projects/sanad/product/tests/unit/regions/translation-checks.test.ts        | 143 ++++++
 projects/sanad/product/tests/unit/regions/translation-job.test.ts           | 327 +++++++++++++
 projects/sanad/product/tests/unit/regions/units.test.ts                     | 124 +++++
 projects/sanad/product/tests/unit/senior/23-regional/data-service.test.ts   | 463 +++++++++++++++++++
 projects/sanad/product/tests/unit/senior/23-regional/fix-a2.test.ts         |  28 ++
 projects/sanad/product/tests/unit/senior/23-regional/helpers.ts             | 263 +++++++++++
 .../product/tests/unit/senior/23-regional/packs-licensing-prompts.test.ts   | 520 +++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/23-regional/routes.test.ts         | 660 ++++++++++++++++++++++++++
 .../product/tests/unit/senior/23-regional/translation-checks.edge.test.ts   | 343 ++++++++++++++
 .../sanad/product/tests/unit/senior/23-regional/translation-service.test.ts | 425 +++++++++++++++++
 projects/sanad/product/tests/unit/senior/23-regional/ui-and-prices.test.ts  | 306 ++++++++++++
 projects/sanad/product/tests/unit/senior/23-regional/units.edge.test.ts     | 264 +++++++++++
 73 files changed, 12455 insertions(+), 162 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/regions/packs/generic.json b/projects/sanad/product/content/regions/packs/generic.json
new file mode 100644
index 0000000..0495ba8
--- /dev/null
+++ b/projects/sanad/product/content/regions/packs/generic.json
@@ -0,0 +1,78 @@
+{
+  "country": "generic",
+  "name": {
+    "en": "your country",
+    "ar": "بلدك"
+  },
+  "currency": "USD",
+  "languages": ["en", "ar"],
+  "units": "metric",
+  "electricity": {
+    "voltage": null,
+    "frequency": null,
+    "plugTypes": [],
+    "notes": "Mains voltage, frequency and plug types differ by country. Check the actual socket and ask a local electrician.",
+    "source": null,
+    "checkedOn": "2026-12-18",
+    "certainty": "general"
+  },
+  "emergency": null,
+  "climateNotes": [
+    {
+      "text": "Local climate varies by country and region; check the season and local conditions before outdoor work.",
+      "textAr": "يختلف المناخ المحلي بين البلدان والمناطق؛ تحقق من الموسم والظروف المحلية قبل العمل في الخارج.",
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    }
+  ],
+  "waterNotes": [
+    {
+      "text": "Water supply and rules vary by country; check the local supply before planning work that uses a lot of water.",
+      "textAr": "تختلف إمدادات المياه والقواعد بين البلدان؛ تحقق من التغذية المحلية قبل تخطيط الأعمال التي تستهلك ماءً كثيراً.",
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    }
+  ],
+  "buildingPractices": [
+    {
+      "text": "Pipe sizes and building practices differ by country; ask the local supplier or authority before buying or starting work.",
+      "textAr": "تختلف مقاسات الأنابيب وممارسات البناء بين البلدان؛ اسأل المورد أو الجهة المحلية قبل الشراء أو بدء العمل.",
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    }
+  ],
+  "agricultureNotes": [
+    {
+      "text": "Irrigation and farming practices depend on local water, soil and climate; ask a local adviser before planning.",
+      "textAr": "تعتمد ممارسات الري والزراعة على المياه والتربة والمناخ المحلي؛ اسأل مستشاراً محلياً قبل التخطيط.",
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    }
+  ],
+  "authorities": [],
+  "licensedWork": [
+    {
+      "work": "Electrical, gas, well and structural work",
+      "workAr": "الأعمال الكهربائية والغازية وأعمال الآبار والأعمال الإنشائية",
+      "rule": "Ask the local authority or a licensed professional before electrical, gas, well or structural work",
+      "ruleAr": "اسأل السلطة المحلية أو مختصاً مرخّصاً قبل الأعمال الكهربائية أو الغازية أو أعمال الآبار أو الأعمال الإنشائية",
+      "ruleIds": [
+        "gas_systems",
+        "electrical_panel_meter_supply",
+        "new_circuits_fixed_wiring",
+        "grid_connection",
+        "high_voltage_battery_solar_dc",
+        "structural_work",
+        "confined_spaces_wells_tanks"
+      ],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    }
+  ],
+  "localTerms": []
+}
diff --git a/projects/sanad/product/content/regions/packs/jo.json b/projects/sanad/product/content/regions/packs/jo.json
new file mode 100644
index 0000000..967d3be
--- /dev/null
+++ b/projects/sanad/product/content/regions/packs/jo.json
@@ -0,0 +1,329 @@
+{
+  "country": "JO",
+  "name": {
+    "en": "Jordan",
+    "ar": "الأردن"
+  },
+  "currency": "JOD",
+  "languages": ["ar", "en"],
+  "units": "metric",
+  "electricity": {
+    "voltage": 230,
+    "frequency": 50,
+    "plugTypes": ["C", "D", "F", "G", "J"],
+    "notes": "Sources differ: look at the actual socket before buying a plug or adapter.",
+    "source": {
+      "title": "CIA World Factbook: Jordan travel facts",
+      "url": "https://www.cia.gov/the-world-factbook/countries/jordan/travel-facts/"
+    },
+    "checkedOn": "2026-12-18",
+    "certainty": "reported"
+  },
+  "emergency": null,
+  "climateNotes": [
+    {
+      "text": "Summers are hot and dry in most of the country; plan heavy outdoor work for cooler hours.",
+      "textAr": "الصيف حار وجاف في معظم أنحاء البلد؛ خطط للأعمال الخارجية الشاقة في الساعات الأبرد.",
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "text": "Climate differs between the Jordan Valley, the highlands and the desert; check the season and location before planning outdoor work.",
+      "textAr": "يختلف المناخ بين وادي الأردن والمرتفعات والصحراء؛ تحقق من الموسم والموقع قبل تخطيط العمل في الخارج.",
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    }
+  ],
+  "waterNotes": [
+    {
+      "text": "Water is scarce; use it carefully and check the local supply before planning irrigation or work that uses a lot of water.",
+      "textAr": "المياه شحيحة؛ استخدمها بحذر وتحقّق من التغذية المحلية قبل تخطيط الري أو الأعمال التي تستهلك ماءً كثيراً.",
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    }
+  ],
+  "buildingPractices": [
+    {
+      "text": "Land is often measured in dunum (1,000 m²).",
+      "textAr": "تُقاس الأرض غالباً بالدونم (1,000 م²).",
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "text": "Buildings are commonly concrete and masonry, and materials are sold in metric sizes.",
+      "textAr": "المباني عادة من الخرسانة والبناء الحجري، وتُباع المواد بمقاسات مترية.",
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "text": "Ask the local supplier or authority about pipe and building practices before buying or starting work.",
+      "textAr": "اسأل المورد أو الجهة المحلية عن ممارسات الأنابيب والبناء قبل الشراء أو بدء العمل.",
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    }
+  ],
+  "agricultureNotes": [
+    {
+      "text": "Irrigation planning should account for scarce water, local soil and the climate differences between the Jordan Valley, the highlands and the desert.",
+      "textAr": "ينبغي أن يراعي تخطيط الري شح المياه والتربة المحلية وفروق المناخ بين وادي الأردن والمرتفعات والصحراء.",
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    }
+  ],
+  "authorities": [
+    {
+      "name": "Jordan Standards and Metrology Organization (JSMO)",
+      "role": "Standards, measurement and product conformity",
+      "roleAr": "المعايير والقياس ومطابقة المنتجات",
+      "url": null,
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "name": "Energy and Minerals Regulatory Commission (EMRC)",
+      "role": "Electricity, energy and mineral regulation",
+      "roleAr": "تنظيم الكهرباء والطاقة والثروة المعدنية",
+      "url": null,
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "name": "Jordan National Building Council",
+      "role": "Building regulations and construction guidance",
+      "roleAr": "أنظمة البناء وإرشادات التشييد",
+      "url": null,
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "name": "Ministry of Agriculture",
+      "role": "Agriculture and farming guidance",
+      "roleAr": "الإرشاد الزراعي والزراعة",
+      "url": null,
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "name": "Water Authority of Jordan",
+      "role": "Water supply and wastewater",
+      "roleAr": "إمدادات المياه والصرف الصحي",
+      "url": null,
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    }
+  ],
+  "licensedWork": [
+    {
+      "work": "Electrical, gas, well and structural work",
+      "workAr": "الأعمال الكهربائية والغازية وأعمال الآبار والأعمال الإنشائية",
+      "rule": "Ask the local authority or a licensed professional before electrical, gas, well or structural work",
+      "ruleAr": "اسأل السلطة المحلية أو مختصاً مرخّصاً قبل الأعمال الكهربائية أو الغازية أو أعمال الآبار أو الأعمال الإنشائية",
+      "ruleIds": [
+        "gas_systems",
+        "electrical_panel_meter_supply",
+        "new_circuits_fixed_wiring",
+        "grid_connection",
+        "high_voltage_battery_solar_dc",
+        "structural_work",
+        "confined_spaces_wells_tanks"
+      ],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    }
+  ],
+  "localTerms": [
+    {
+      "key": "tap",
+      "en": "tap",
+      "ar": "صنبور",
+      "local": ["حنفية"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "stop_valve",
+      "en": "stop valve",
+      "ar": "صمام",
+      "local": ["محبس"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "hose",
+      "en": "hose",
+      "ar": "خرطوم",
+      "local": ["بربيش"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "hammer",
+      "en": "hammer",
+      "ar": "مطرقة",
+      "local": ["شاكوش"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "screwdriver",
+      "en": "screwdriver",
+      "ar": "مفك براغي",
+      "local": ["مفك"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "pliers",
+      "en": "pliers",
+      "ar": "كماشة",
+      "local": ["زرادية"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "drill",
+      "en": "drill",
+      "ar": "مثقاب",
+      "local": ["دريل"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "angle_grinder",
+      "en": "angle grinder",
+      "ar": "جلاخة زاوية",
+      "local": ["صاروخ"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "socket_outlet",
+      "en": "socket outlet",
+      "ar": "مقبس",
+      "local": ["بريزة"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "plug",
+      "en": "plug",
+      "ar": "قابس",
+      "local": ["فيش"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "light_bulb",
+      "en": "light bulb",
+      "ar": "مصباح",
+      "local": ["لمبة"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "screw",
+      "en": "screw",
+      "ar": "برغي",
+      "local": ["سكرو"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "nut",
+      "en": "nut",
+      "ar": "صمولة",
+      "local": ["صامولة"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "rubber_washer",
+      "en": "rubber washer",
+      "ar": "حلقة مانعة للتسرب",
+      "local": ["جلدة"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "car_radiator",
+      "en": "car radiator",
+      "ar": "مشعاع",
+      "local": ["رديتر"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "spark_plugs",
+      "en": "spark plugs",
+      "ar": "شمعات الإشعال",
+      "local": ["بواجي"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "tyre",
+      "en": "tyre",
+      "ar": "إطار",
+      "local": ["كوشوك"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "concrete",
+      "en": "concrete",
+      "ar": "خرسانة",
+      "local": ["باطون"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "gravel",
+      "en": "gravel",
+      "ar": "حصى",
+      "local": ["حصمة"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    },
+    {
+      "key": "plaster",
+      "en": "plaster",
+      "ar": "لياسة",
+      "local": ["قصارة"],
+      "source": null,
+      "checkedOn": "2026-12-18",
+      "certainty": "general"
+    }
+  ]
+}
diff --git a/projects/sanad/product/db/migrations/0023_regional.sql b/projects/sanad/product/db/migrations/0023_regional.sql
new file mode 100644
index 0000000..e757fd5
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0023_regional.sql
@@ -0,0 +1,32 @@
+-- Task 23: regional knowledge, suppliers, prices and guide translation.
+
+-- Price notes need review status. The existing source column stores the shop name.
+ALTER TABLE price_notes
+  ADD COLUMN status text NOT NULL DEFAULT 'pending'
+  CHECK (status IN ('pending', 'approved', 'rejected'));
+
+CREATE TABLE supplier_searches (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  country text NOT NULL,
+  city text,
+  item text NOT NULL,
+  query text NOT NULL,
+  answer jsonb NOT NULL,
+  expires_at timestamptz NOT NULL,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX supplier_searches_user_id_idx ON supplier_searches(user_id);
+CREATE INDEX supplier_searches_expires_at_idx ON supplier_searches(expires_at);
+
+CREATE TABLE region_reports (
+  id text PRIMARY KEY,
+  user_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
+  country text NOT NULL,
+  statement_key text NOT NULL,
+  message text NOT NULL,
+  created_at timestamptz NOT NULL DEFAULT now()
+);
+
+CREATE INDEX region_reports_user_id_idx ON region_reports(user_id);
diff --git a/projects/sanad/product/messages/ar/regions.json b/projects/sanad/product/messages/ar/regions.json
new file mode 100644
index 0000000..d17b1f7
--- /dev/null
+++ b/projects/sanad/product/messages/ar/regions.json
@@ -0,0 +1,223 @@
+{
+  "profileLink": "ما نفترضه عن بلدك",
+  "page": {
+    "eyebrow": "الملف الشخصي",
+    "title": "ما نفترضه عن بلدك",
+    "description": "تعرض هذه الصفحة معلومات البلد التي يستخدمها التطبيق في الأدلة والأدوات والمواد، ومصدر كل معلومة.",
+    "backToProfile": "العودة إلى الملف الشخصي",
+    "notCheckedTitle": "لا يوجد ملف دولة موثّق",
+    "notChecked": "ليس لدينا ملف دولة موثّق لـ {country} بعد",
+    "countryLabel": "البلد",
+    "currencyLabel": "العملة",
+    "currencyExample": "مثال على المبلغ: {amount} {currency}",
+    "unitsLabel": "الوحدات",
+    "unitsMetric": "متري",
+    "unitsImperial": "إمبريالي",
+    "unknownCountryName": "بلدك"
+  },
+  "certainty": {
+    "official": "رسمي",
+    "reported": "منقول عن",
+    "general": "نصيحة عامة"
+  },
+  "statement": {
+    "sourceLink": "افتح المصدر",
+    "checkedOn": "تم التحقق في {date}",
+    "noSource": "نصيحة عامة بلا مصدر موثّق بعد"
+  },
+  "sections": {
+    "electricity": "الكهرباء",
+    "emergency": "رقم الطوارئ",
+    "climate": "ملاحظات المناخ",
+    "water": "ملاحظات المياه",
+    "building": "ممارسات الأنابيب والبناء",
+    "agriculture": "ملاحظات الزراعة",
+    "localTerms": "المصطلحات المحلية",
+    "licensedWork": "الأعمال التي تحتاج ترخيصاً",
+    "authorities": "الجهات المختصة",
+    "voltage": "الجهد",
+    "frequency": "التردد",
+    "plugTypes": "أنواع القوابس",
+    "voltageValue": "{value} فولت",
+    "frequencyValue": "{value} هرتز",
+    "plugTypesValue": "{types}",
+    "unknownValue": "غير مفحوص لهذا البلد",
+    "emergencyKnown": "رقم الطوارئ: {number}",
+    "emergencyAlternative": "رقم بديل: {alternative}",
+    "emergencyUnknown": "اتصل برقم الطوارئ المحلي",
+    "termEnglish": "الإنجليزية",
+    "termStandard": "الفصحى",
+    "termLocal": "الاسم المحلي",
+    "termKey": "المصطلح",
+    "authorityRole": "الدور",
+    "workLabel": "العمل",
+    "ruleLabel": "القاعدة المحلية",
+    "localNote": "تستخدم المحال الأسماء المحلية غالباً؛ استخدمها للاستدلال لا كقاعدة ثابتة."
+  },
+  "report": {
+    "button": "الإبلاغ عن خطأ",
+    "title": "الإبلاغ عن خطأ في هذه المعلومة",
+    "label": "ما الخطأ؟",
+    "placeholder": "أخبرنا بما هو خطأ في هذه المعلومة…",
+    "submit": "إرسال البلاغ",
+    "sending": "جارٍ الإرسال…",
+    "cancel": "إلغاء",
+    "thankYou": "شكراً لك، سنراجع ذلك",
+    "error": "تعذّر إرسال البلاغ. من فضلك حاول مرة أخرى.",
+    "required": "اكتب رسالة قصيرة أولاً."
+  },
+  "suppliers": {
+    "sectionTitle": "المحال المحلية",
+    "sectionDescription": "محال يضيفها مستخدمو سند. تظهر المحال الجديدة لك فوراً وللآخرين فقط بعد موافقة المسؤول.",
+    "empty": "لا توجد محال مضافة لمنطقتك بعد",
+    "searchButton": "ابحث عبر الإنترنت عن موردين",
+    "searching": "جارٍ البحث عبر الإنترنت عن موردين…",
+    "searchSectionTitle": "البحث عبر الإنترنت عن موردين",
+    "searchItem": "ما الذي تحتاجه؟",
+    "searchItemPlaceholder": "مثال: خرطوشة حنفية بديلة",
+    "searchCity": "المدينة",
+    "searchCached": "تُعرض نتيجة بحث محفوظة.",
+    "searchRateLimited": "استخدمت كل عمليات البحث الخمس عن موردين لهذا اليوم. حاول غداً.",
+    "searchAiUnavailable": "البحث عبر الإنترنت غير متاح الآن.",
+    "searchBudget": "انتهت ميزانية الذكاء الاصطناعي لهذا اليوم. حاول غداً.",
+    "searchFailed": "تعذّر إكمال البحث عبر الإنترنت عن موردين. من فضلك حاول مرة أخرى.",
+    "addTitle": "أضف محلاً",
+    "name": "اسم المحل",
+    "city": "المدينة",
+    "categories": "ماذا يبيع",
+    "categoriesHint": "افصل العناصر بفواصل.",
+    "website": "الموقع الإلكتروني",
+    "websiteHint": "يجب أن يبدأ بـ https://",
+    "phone": "الهاتف",
+    "phoneHint": "أرقام ومسافات و + و - فقط.",
+    "submit": "أضف المحل",
+    "adding": "جارٍ الإضافة…",
+    "waitingForApproval": "بانتظار الموافقة",
+    "approved": "موافق عليه",
+    "added": "أُضيف المحل. سيظهر للآخرين بعد موافقة المسؤول.",
+    "nameRequired": "أدخل اسم المحل.",
+    "invalidUrl": "أدخل عنوان موقع آمن يبدأ بـ https://.",
+    "invalidPhone": "استخدم أرقاماً ومسافات و + و - فقط في الهاتف.",
+    "error": "تعذّرت إضافة المحل. تحقق من الحقول وحاول مرة أخرى.",
+    "searchAnswerLabel": "جواب البحث",
+    "searchLinksTitle": "الروابط التي عُثر عليها",
+    "searchOurNote": "ملاحظتنا",
+    "searchLinkNote": "نتيجة بحث لمحل أو دليل — تحقق من المحل قبل الطلب",
+    "searchPdfNote": "ملف PDF",
+    "searchSuggestionsTitle": "اقتراحات البحث من Google",
+    "searchEmpty": "لم يُعثر على شيء عبر الإنترنت. يمكنك إضافة محل تعرفه.",
+    "searchNothingFound": "لم توجد نتائج موردين عبر الإنترنت.",
+    "searchNothingText": "جرّب مدينة أو عنصراً آخر، أو أضف محلاً تعرفه.",
+    "searchFor": "البحث عن {item} في {place}"
+  },
+  "prices": {
+    "sectionTitle": "أسعار دفعها الناس",
+    "sectionDescription": "أسعار يلاحظها مستخدمو سند. تظهر أسعارك لك فوراً وللآخرين فقط بعد موافقة المسؤول.",
+    "addTitle": "أضف سعراً دفعته",
+    "item": "العنصر",
+    "amount": "المبلغ",
+    "currency": "العملة",
+    "shop": "المحل",
+    "date": "التاريخ",
+    "submit": "احفظ السعر",
+    "saving": "جارٍ الحفظ…",
+    "saved": "حُفظ السعر. سيظهر للآخرين بعد موافقة المسؤول.",
+    "error": "تعذّر حفظ السعر. تحقق من المبلغ والحقول وحاول مرة أخرى.",
+    "empty": "لا توجد ملاحظات أسعار بعد.",
+    "yourNote": "ملاحظتك",
+    "fromOthers": "من مستخدمين آخرين",
+    "waitingForApproval": "بانتظار الموافقة",
+    "approved": "موافق عليه",
+    "noPrice": "لا سعر معروف",
+    "priceColumn": "السعر",
+    "total": "مجموع الأسعار التي تراها: {amount} {currency}",
+    "totalNote": "تُجمع الأسعار بعملة {currency} فقط كما هي مذكورة، دون ضربها في الكمية.",
+    "missingCount": "{count, plural, =0 {كل عنصر له سعر معروف} one {عنصر واحد لا سعر له} other {# عناصر لا سعر لها}}",
+    "otherCurrencyNote": "بعض الأسعار بعملة أخرى ولا تدخل في المجموع."
+  },
+  "languageSwitch": {
+    "toArabic": "اعرض هذا الدليل بالعربية",
+    "toEnglish": "اعرض هذا الدليل بالإنجليزية",
+    "switching": "جارٍ ترجمة الدليل…",
+    "failed": "تعذّرت ترجمة الدليل. من فضلك حاول مرة أخرى.",
+    "rateLimited": "استخدمت كل طلبات الترجمة لهذا اليوم. حاول غداً.",
+    "unavailable": "الترجمة غير متاحة الآن.",
+    "untranslatedTitle": "بعض الأجزاء بقيت باللغة الأصلية",
+    "untranslatedCount": "{count, plural, =0 {كل الأجزاء مترجمة} one {جزء واحد ما زال باللغة الأصلية} other {# أجزاء ما زالت باللغة الأصلية}}",
+    "untranslatedStepNotice": "بعض أجزاء هذه الخطوة لم تُترجم وتظهر باللغة الأصلية.",
+    "languageNames": {
+      "en": "English",
+      "ar": "العربية"
+    },
+    "versionLanguage": "{version} · {language}"
+  },
+  "units": {
+    "converted": "محوّلة",
+    "mm": "مم",
+    "cm": "سم",
+    "m": "م",
+    "km": "كم",
+    "in": "بوصة",
+    "ft": "قدم",
+    "yd": "ياردة",
+    "areaMm2": "مليمتر مربع",
+    "areaM2": "متر مربع",
+    "areaDunum": "دونم",
+    "areaAcre": "فدان",
+    "areaHa": "هكتار",
+    "areaFt2": "قدم مربع",
+    "volumeL": "لتر",
+    "volumeMl": "مل",
+    "volumeM3": "متر مكعب",
+    "volumeGal": "غالون",
+    "flowLmin": "لتر/دقيقة",
+    "flowLps": "لتر/ثانية",
+    "flowM3h": "متر مكعب/ساعة",
+    "flowGpm": "غالون/دقيقة",
+    "pressureBar": "بار",
+    "pressurePsi": "رطل/بوصة مربعة",
+    "pressureKpa": "كيلوباسكال",
+    "pressurePa": "باسكال",
+    "pressureMpa": "ميغاباسكال",
+    "torqueNm": "نيوتن·متر",
+    "torqueLbfft": "رطل·قدم",
+    "torqueLbfin": "رطل·بوصة",
+    "tempC": "درجة مئوية",
+    "tempF": "درجة فهرنهايت",
+    "powerW": "واط",
+    "powerKw": "كيلوواط",
+    "powerHp": "حصان",
+    "massG": "غرام",
+    "massKg": "كجم",
+    "massLb": "رطل",
+    "massOz": "أونصة"
+  },
+  "admin": {
+    "eyebrow": "الإدارة",
+    "title": "موافقات البيانات الإقليمية",
+    "description": "وافق على المحال وملاحظات الأسعار التي أضافها المستخدمون أو ارفضها.",
+    "suppliersTitle": "محال بانتظار الموافقة",
+    "pricesTitle": "ملاحظات أسعار بانتظار الموافقة",
+    "emptySuppliers": "لا توجد محال بانتظار الموافقة.",
+    "emptyPrices": "لا توجد ملاحظات أسعار بانتظار الموافقة.",
+    "approve": "موافقة",
+    "reject": "رفض",
+    "approvedNotice": "تمت الموافقة.",
+    "rejectedNotice": "تم الرفض.",
+    "statusPending": "بانتظار الموافقة",
+    "statusApproved": "موافق عليه",
+    "statusRejected": "مرفوض",
+    "error": "تعذّر تحديث العنصر. من فضلك حاول مرة أخرى.",
+    "name": "المحل",
+    "city": "المدينة",
+    "categories": "يبيع",
+    "website": "الموقع",
+    "phone": "الهاتف",
+    "item": "العنصر",
+    "amount": "المبلغ",
+    "currency": "العملة",
+    "shop": "المحل",
+    "date": "التاريخ",
+    "author": "أضيف بواسطة"
+  }
+}
diff --git a/projects/sanad/product/messages/en/regions.json b/projects/sanad/product/messages/en/regions.json
new file mode 100644
index 0000000..b5ffc9c
--- /dev/null
+++ b/projects/sanad/product/messages/en/regions.json
@@ -0,0 +1,223 @@
+{
+  "profileLink": "What we assume about your country",
+  "page": {
+    "eyebrow": "Profile",
+    "title": "What we assume about your country",
+    "description": "This page shows the country facts the app uses for guides, tools and materials, with where each fact comes from.",
+    "backToProfile": "Back to profile",
+    "notCheckedTitle": "No checked country profile",
+    "notChecked": "We do not have a checked country profile for {country} yet",
+    "countryLabel": "Country",
+    "currencyLabel": "Currency",
+    "currencyExample": "Example amount: {amount} {currency}",
+    "unitsLabel": "Units",
+    "unitsMetric": "Metric",
+    "unitsImperial": "Imperial",
+    "unknownCountryName": "your country"
+  },
+  "certainty": {
+    "official": "Official",
+    "reported": "Reported by",
+    "general": "General advice"
+  },
+  "statement": {
+    "sourceLink": "Open source",
+    "checkedOn": "Checked on {date}",
+    "noSource": "General advice with no verified source yet"
+  },
+  "sections": {
+    "electricity": "Electricity",
+    "emergency": "Emergency number",
+    "climate": "Climate notes",
+    "water": "Water notes",
+    "building": "Pipe and building practices",
+    "agriculture": "Agriculture notes",
+    "localTerms": "Local terms",
+    "licensedWork": "Licensed work",
+    "authorities": "Authorities",
+    "voltage": "Voltage",
+    "frequency": "Frequency",
+    "plugTypes": "Plug types",
+    "voltageValue": "{value} V",
+    "frequencyValue": "{value} Hz",
+    "plugTypesValue": "{types}",
+    "unknownValue": "Not checked for this country",
+    "emergencyKnown": "Emergency number: {number}",
+    "emergencyAlternative": "Alternative number: {alternative}",
+    "emergencyUnknown": "Call your local emergency number",
+    "termEnglish": "English",
+    "termStandard": "Standard Arabic",
+    "termLocal": "Local name",
+    "termKey": "Term",
+    "authorityRole": "Role",
+    "workLabel": "Work",
+    "ruleLabel": "Local rule",
+    "localNote": "Local names are often used in shops; use them as a guide, not as a rule."
+  },
+  "report": {
+    "button": "Report a mistake",
+    "title": "Report a mistake in this statement",
+    "label": "What is wrong?",
+    "placeholder": "Tell us what is wrong with this statement…",
+    "submit": "Send report",
+    "sending": "Sending…",
+    "cancel": "Cancel",
+    "thankYou": "Thank you, we will check it",
+    "error": "Could not send the report. Please try again.",
+    "required": "Write a short message first."
+  },
+  "suppliers": {
+    "sectionTitle": "Local shops",
+    "sectionDescription": "Shops added by people using Sanad. New shops appear for you at once and for other people only after an administrator approves them.",
+    "empty": "No shops added for your area yet",
+    "searchButton": "Search online for suppliers",
+    "searching": "Searching online for suppliers…",
+    "searchSectionTitle": "Search online for suppliers",
+    "searchItem": "What do you need?",
+    "searchItemPlaceholder": "For example: replacement tap cartridge",
+    "searchCity": "City",
+    "searchCached": "Showing a saved search result.",
+    "searchRateLimited": "You have used all 5 supplier searches for today. Try again tomorrow.",
+    "searchAiUnavailable": "Online search is not available right now.",
+    "searchBudget": "The daily AI budget has been reached. Try again tomorrow.",
+    "searchFailed": "The online supplier search could not be completed. Please try again.",
+    "addTitle": "Add a shop",
+    "name": "Shop name",
+    "city": "City",
+    "categories": "What they sell",
+    "categoriesHint": "Separate items with commas.",
+    "website": "Website",
+    "websiteHint": "Must start with https://",
+    "phone": "Phone",
+    "phoneHint": "Digits, spaces, + and - only.",
+    "submit": "Add shop",
+    "adding": "Adding…",
+    "waitingForApproval": "Waiting for approval",
+    "approved": "Approved",
+    "added": "Shop added. It will appear for other people after an administrator approves it.",
+    "nameRequired": "Enter the shop name.",
+    "invalidUrl": "Enter a safe https:// web address.",
+    "invalidPhone": "Use digits, spaces, + and - only for the phone.",
+    "error": "Could not add the shop. Check the fields and try again.",
+    "searchAnswerLabel": "Search answer",
+    "searchLinksTitle": "Links found",
+    "searchOurNote": "Our note",
+    "searchLinkNote": "Shop or directory result — check the shop before ordering",
+    "searchPdfNote": "PDF file",
+    "searchSuggestionsTitle": "Search suggestions from Google",
+    "searchEmpty": "Nothing was found online. You can add a shop you know.",
+    "searchNothingFound": "No online supplier results were found.",
+    "searchNothingText": "Try another city or item, or add a shop you know.",
+    "searchFor": "Searching for {item} in {place}"
+  },
+  "prices": {
+    "sectionTitle": "Prices people paid",
+    "sectionDescription": "Prices noted by people using Sanad. Yours appear for you at once and for other people only after an administrator approves them.",
+    "addTitle": "Add a price you paid",
+    "item": "Item",
+    "amount": "Amount",
+    "currency": "Currency",
+    "shop": "Shop",
+    "date": "Date",
+    "submit": "Save price",
+    "saving": "Saving…",
+    "saved": "Price saved. It will appear for other people after an administrator approves it.",
+    "error": "Could not save the price. Check the amount and fields and try again.",
+    "empty": "No price notes yet.",
+    "yourNote": "your note",
+    "fromOthers": "from other users",
+    "waitingForApproval": "Waiting for approval",
+    "approved": "Approved",
+    "noPrice": "No price known",
+    "priceColumn": "Price",
+    "total": "Total of prices you can see: {amount} {currency}",
+    "totalNote": "Only prices in {currency} are summed, as noted, not multiplied by quantity.",
+    "missingCount": "{count, plural, =0 {Every item has a known price} one {1 item has no price} other {# items have no price}}",
+    "otherCurrencyNote": "Some prices are in another currency and are not included in the total."
+  },
+  "languageSwitch": {
+    "toArabic": "Show this guide in Arabic",
+    "toEnglish": "Show this guide in English",
+    "switching": "Translating the guide…",
+    "failed": "The guide could not be translated. Please try again.",
+    "rateLimited": "You have used all translation requests for today. Try again tomorrow.",
+    "unavailable": "Translation is not available right now.",
+    "untranslatedTitle": "Some parts were kept in the original language",
+    "untranslatedCount": "{count, plural, =0 {All parts are translated} one {1 part is still in the original language} other {# parts are still in the original language}}",
+    "untranslatedStepNotice": "Some parts of this step could not be translated and are shown in the original language.",
+    "languageNames": {
+      "en": "English",
+      "ar": "العربية"
+    },
+    "versionLanguage": "{version} · {language}"
+  },
+  "units": {
+    "converted": "converted",
+    "mm": "mm",
+    "cm": "cm",
+    "m": "m",
+    "km": "km",
+    "in": "in",
+    "ft": "ft",
+    "yd": "yd",
+    "areaMm2": "mm²",
+    "areaM2": "m²",
+    "areaDunum": "dunum",
+    "areaAcre": "acre",
+    "areaHa": "ha",
+    "areaFt2": "ft²",
+    "volumeL": "L",
+    "volumeMl": "mL",
+    "volumeM3": "m³",
+    "volumeGal": "gal",
+    "flowLmin": "L/min",
+    "flowLps": "L/s",
+    "flowM3h": "m³/h",
+    "flowGpm": "gpm",
+    "pressureBar": "bar",
+    "pressurePsi": "psi",
+    "pressureKpa": "kPa",
+    "pressurePa": "Pa",
+    "pressureMpa": "MPa",
+    "torqueNm": "N·m",
+    "torqueLbfft": "lbf·ft",
+    "torqueLbfin": "lbf·in",
+    "tempC": "°C",
+    "tempF": "°F",
+    "powerW": "W",
+    "powerKw": "kW",
+    "powerHp": "hp",
+    "massG": "g",
+    "massKg": "kg",
+    "massLb": "lb",
+    "massOz": "oz"
+  },
+  "admin": {
+    "eyebrow": "Administration",
+    "title": "Regional approvals",
+    "description": "Approve or reject shops and price notes added by users.",
+    "suppliersTitle": "Shops waiting for approval",
+    "pricesTitle": "Price notes waiting for approval",
+    "emptySuppliers": "No shops are waiting for approval.",
+    "emptyPrices": "No price notes are waiting for approval.",
+    "approve": "Approve",
+    "reject": "Reject",
+    "approvedNotice": "Approved.",
+    "rejectedNotice": "Rejected.",
+    "statusPending": "Waiting for approval",
+    "statusApproved": "Approved",
+    "statusRejected": "Rejected",
+    "error": "Could not update that item. Please try again.",
+    "name": "Shop",
+    "city": "City",
+    "categories": "Sells",
+    "website": "Website",
+    "phone": "Phone",
+    "item": "Item",
+    "amount": "Amount",
+    "currency": "Currency",
+    "shop": "Shop",
+    "date": "Date",
+    "author": "Added by"
+  }
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/admin/regional/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/admin/regional/page.tsx
new file mode 100644
index 0000000..b69a161
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/admin/regional/page.tsx
@@ -0,0 +1,48 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { PageHeader } from '@/components/ui';
+import { routing } from '@/i18n/routing';
+import { AdminRegionalClient } from '@/modules/regions/components/AdminRegionalClient';
+import { listPendingRegional } from '@/modules/regions/service';
+import { requireRole } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type AdminRegionalPageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+async function requireAdminOrNotFound(): Promise<void> {
+  try {
+    await requireRole('admin');
+  } catch {
+    notFound();
+  }
+}
+
+export default async function AdminRegionalPage({
+  params,
+}: AdminRegionalPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  await requireAdminOrNotFound();
+  const t = await getTranslations('regions');
+  const pending = await listPendingRegional();
+  return (
+    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
+      <PageHeader
+        eyebrow={t('admin.eyebrow')}
+        title={t('admin.title')}
+        description={t('admin.description')}
+      />
+      <AdminRegionalClient
+        initialSuppliers={pending.suppliers}
+        initialPriceNotes={pending.priceNotes}
+      />
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
index f9f9342..71a645b 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/page.tsx
@@ -20,6 +20,7 @@ import { routing } from '@/i18n/routing';
 import { listFacts } from '@/modules/claims/facts';
 import {
   collectManualCheckValues,
+  getGuideUntranslatedPaths,
   selectGuideFromState,
 } from '@/modules/guides/display';
 import {
@@ -28,7 +29,14 @@ import {
   getProgress,
 } from '@/modules/guides/service';
 import { GuideMaterialsPanel } from '@/modules/guides/components/GuideMaterialsPanel';
-import { GuideField, GuideText } from '@/modules/guides/components/GuideText';
+import {
+  GuideField,
+  GuideLocaleProvider,
+  GuideText,
+} from '@/modules/guides/components/GuideText';
+import { GuideLanguageSwitch } from '@/modules/regions/components/GuideLanguageSwitch';
+import { listPriceNotes } from '@/modules/regions/data';
+import { logEvent } from '@/server/log';
 import { GuideToolsPanel } from '@/modules/guides/components/GuideToolsPanel';
 import { FinishPanel } from '@/modules/guides/components/slots/FinishPanel';
 import { GuideNotice } from '@/modules/guides/components/slots/GuideNotice';
@@ -73,6 +81,7 @@ export default async function GuidePage({
   const user = await requirePageUser({ locale: pageLocale });
   const query = await searchParams;
   const t = await getTranslations('workspace');
+  const tRegions = await getTranslations('regions');
 
   let project;
   let state;
@@ -130,6 +139,37 @@ export default async function GuidePage({
     ? `?guideId=${encodeURIComponent(guide.id)}`
     : '';
   const valuesToCheck = collectManualCheckValues(guide);
+  const untranslatedPaths = getGuideUntranslatedPaths(guide);
+  const twinGuide =
+    state.guides.find(
+      (item) =>
+        item.id !== guide.id &&
+        item.version === guide.version &&
+        item.locale !== guide.locale &&
+        item.status === 'ready',
+    ) ?? null;
+  const twinMaterialNames: Record<string, string> = {};
+  if (twinGuide) {
+    for (const material of twinGuide.content.materials) {
+      twinMaterialNames[material.key] = material.name;
+    }
+  }
+  let priceNotes: Awaited<ReturnType<typeof listPriceNotes>> = [];
+  const profileCurrency =
+    user.profile?.currency ?? (guide.locale === 'ar' ? 'JOD' : 'USD');
+  if (user.profile?.country) {
+    try {
+      priceNotes = await listPriceNotes(user.id, {
+        country: user.profile.country,
+      });
+    } catch (error) {
+      logEvent('warn', 'guide.price_notes_failed', {
+        projectId: project.id,
+        reason: error instanceof Error ? error.name : 'unknown',
+      });
+      priceNotes = [];
+    }
+  }
   const continueStepKey =
     progress.continueStepKey ?? content.steps[0]?.key ?? null;
   const continueStepNumber =
@@ -153,6 +193,7 @@ export default async function GuidePage({
   ];
 
   return (
+    <GuideLocaleProvider locale={guide.locale} units={user.profile?.units}>
     <div className="flex flex-col gap-6" data-testid="guide-page">
       <PageHeader
         eyebrow={t('guideLabel')}
@@ -161,6 +202,12 @@ export default async function GuidePage({
         backLabel={t('backToProject')}
         action={
           <div className="flex flex-wrap items-center gap-2">
+            {!readOnly ? (
+              <GuideLanguageSwitch
+                projectId={project.id}
+                currentLocale={guide.locale}
+              />
+            ) : null}
             {!readOnly && continueStepKey ? (
               <LinkButton
                 href={`/projects/${project.id}/guide/step/${encodeURIComponent(continueStepKey)}`}
@@ -204,6 +251,21 @@ export default async function GuidePage({
           </div>
         ) : null}
 
+        {untranslatedPaths.length > 0 ? (
+          <div data-testid="guide-untranslated-notice">
+            <Notice
+              tone="warning"
+              title={tRegions('languageSwitch.untranslatedTitle')}
+            >
+              <p>
+                {tRegions('languageSwitch.untranslatedCount', {
+                  count: untranslatedPaths.length,
+                })}
+              </p>
+            </Notice>
+          </div>
+        ) : null}
+
         <Card padding="md" data-testid="manual-check-values">
           <div className="flex flex-col gap-2">
             <p className="text-base font-semibold text-ink">
@@ -249,7 +311,10 @@ export default async function GuidePage({
                     className="inline-flex min-h-11 items-center gap-2 rounded-control border border-line bg-page px-3 text-sm font-medium text-ink hover:border-primary hover:bg-primary-soft"
                   >
                     <span>
-                      {t('versionLabel', { version: version.version })}
+                      {t('versionLabel', { version: version.version })} ·{' '}
+                      <span lang={version.locale}>
+                        {tRegions(`languageSwitch.languageNames.${version.locale}`)}
+                      </span>
                     </span>
                     {state.activeGuide?.id === version.id ? (
                       <Badge tone="success">{t('activeVersion')}</Badge>
@@ -419,6 +484,8 @@ export default async function GuidePage({
               readOnly={readOnly}
               facts={facts}
               locale={pageLocale}
+              guideLocale={guide.locale}
+              units={user.profile?.units}
             />
           </Section>
 
@@ -435,6 +502,13 @@ export default async function GuidePage({
               readOnly={readOnly}
               facts={facts}
               locale={pageLocale}
+              guideLocale={guide.locale}
+              units={user.profile?.units}
+              priceNotes={priceNotes}
+              currentUserId={user.id}
+              userCurrency={profileCurrency}
+              userCountry={user.profile?.country ?? null}
+              twinMaterialNames={twinMaterialNames}
             />
           </Section>
 
@@ -499,6 +573,7 @@ export default async function GuidePage({
                         href={`/projects/${project.id}/guide/step/${encodeURIComponent(step.key)}${guideQuery}`}
                         prefetch={false}
                         data-testid={`step-link-${step.key}`}
+                        data-step-status={status}
                         className="flex min-h-11 flex-col gap-2 rounded-card border border-line bg-card p-4 text-start transition-colors duration-150 hover:border-primary"
                       >
                         <div className="flex flex-wrap items-start justify-between gap-2">
@@ -898,5 +973,6 @@ export default async function GuidePage({
         </div>
       </div>
     </div>
+    </GuideLocaleProvider>
   );
 }
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx
index 5526db9..13ccca7 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/print/page.tsx
@@ -20,7 +20,11 @@ import {
   selectGuideFromState,
 } from '@/modules/guides/display';
 import { getGuideState } from '@/modules/guides/service';
-import { GuideField, GuideText } from '@/modules/guides/components/GuideText';
+import {
+  GuideField,
+  GuideLocaleProvider,
+  GuideText,
+} from '@/modules/guides/components/GuideText';
 import { PrintButton } from '@/modules/guides/components/PrintButton';
 import type { GuidePreparation } from '@/modules/guides/types';
 import { getProject } from '@/modules/projects/service';
@@ -107,6 +111,7 @@ export default async function GuidePrintPage({
   ];
 
   return (
+    <GuideLocaleProvider locale={guide.locale} units={user.profile?.units}>
     <div
       className="mx-auto flex w-full max-w-4xl flex-col gap-6"
       data-testid="print-view"
@@ -632,5 +637,6 @@ export default async function GuidePrintPage({
         </Card>
       </Section>
     </div>
+    </GuideLocaleProvider>
   );
 }
diff --git a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx
index 6235fd4..e149499 100644
--- a/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx
+++ b/projects/sanad/product/src/app/[locale]/(app)/projects/[id]/guide/step/[key]/page.tsx
@@ -5,7 +5,10 @@ import { Card, PageHeader } from '@/components/ui';
 import type { LocaleCode } from '@/db/schema';
 import { routing } from '@/i18n/routing';
 import { listFacts } from '@/modules/claims/facts';
-import { selectGuideFromState } from '@/modules/guides/display';
+import {
+  selectGuideFromState,
+  stepHasUntranslatedParts,
+} from '@/modules/guides/display';
 import {
   getChecklist,
   getGuideState,
@@ -110,6 +113,7 @@ export default async function GuideStepPage({
   }));
 
   const readOnly = !selected.isActive;
+  const untranslatedStep = stepHasUntranslatedParts(guide, step.key);
 
   return (
     <StepWorkspace
@@ -118,11 +122,13 @@ export default async function GuideStepPage({
       stepKey={step.key}
       locale={pageLocale}
       country={user.profile.country ?? null}
+      units={user.profile?.units}
       facts={facts}
       initialProgress={progress}
       initialChecklist={checklist}
       safetyItems={safetyItems}
       readOnly={readOnly}
+      untranslatedStep={untranslatedStep}
       visualsSlot={
         <StepVisuals
           project={project}
diff --git a/projects/sanad/product/src/app/[locale]/(app)/region/page.tsx b/projects/sanad/product/src/app/[locale]/(app)/region/page.tsx
new file mode 100644
index 0000000..47bf93e
--- /dev/null
+++ b/projects/sanad/product/src/app/[locale]/(app)/region/page.tsx
@@ -0,0 +1,460 @@
+import { hasLocale } from 'next-intl';
+import { getTranslations, setRequestLocale } from 'next-intl/server';
+import { notFound } from 'next/navigation';
+import { ExternalLink } from 'lucide-react';
+import {
+  Badge,
+  Card,
+  Notice,
+  PageHeader,
+  Section,
+  Tech,
+} from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { routing } from '@/i18n/routing';
+import { formatMoney } from '@/lib/units';
+import { RegionReportForm } from '@/modules/regions/components/RegionReportForm';
+import { SuppliersPanel } from '@/modules/regions/components/SuppliersPanel';
+import { PriceNotesPanel } from '@/modules/regions/components/PriceNotesPanel';
+import {
+  getLatestSupplierSearch,
+  getRegionPack,
+  listPriceNotes,
+  listSuppliers,
+} from '@/modules/regions/service';
+import type {
+  PriceNoteView,
+  RegionCertainty,
+  RegionSource,
+  SupplierSearchView,
+  SupplierView,
+} from '@/modules/regions/types';
+import { requirePageUser } from '@/server/auth';
+
+export const dynamic = 'force-dynamic';
+
+type RegionPageProps = {
+  params: Promise<{ locale: string }>;
+};
+
+function localizedPackText(
+  text: string,
+  textAr: string | undefined,
+  locale: LocaleCode,
+): string {
+  return locale === 'ar' ? textAr || text : text;
+}
+
+export default async function RegionPage({ params }: RegionPageProps) {
+  const { locale } = await params;
+  if (!hasLocale(routing.locales, locale)) {
+    notFound();
+  }
+  setRequestLocale(locale);
+  const pageLocale = locale as LocaleCode;
+  const user = await requirePageUser({ locale: pageLocale });
+  const t = await getTranslations('regions');
+  const profileCountry =
+    user.profile?.country?.trim().toUpperCase() || null;
+  const pack = getRegionPack(profileCountry);
+
+  let suppliers: SupplierView[] = [];
+  let priceNotes: PriceNoteView[] = [];
+  let initialSearch: SupplierSearchView | null = null;
+  if (profileCountry) {
+    const [supplierRows, priceRows, searchRow] = await Promise.all([
+      listSuppliers(user.id, { country: profileCountry }),
+      listPriceNotes(user.id, { country: profileCountry }),
+      getLatestSupplierSearch(user.id, { country: profileCountry }),
+    ]);
+    suppliers = supplierRows;
+    priceNotes = priceRows;
+    initialSearch = searchRow;
+  }
+
+  const certaintyTone = (
+    certainty: RegionCertainty,
+  ): 'success' | 'info' | 'neutral' => {
+    if (certainty === 'official') return 'success';
+    if (certainty === 'reported') return 'info';
+    return 'neutral';
+  };
+
+  const statementMeta = (
+    certainty: RegionCertainty,
+    source: RegionSource | null,
+    checkedOn: string,
+  ) => (
+    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
+      <Badge tone={certaintyTone(certainty)}>
+        {t(`certainty.${certainty}`)}
+      </Badge>
+      {source ? (
+        <a
+          href={source.url}
+          target="_blank"
+          rel="noopener noreferrer"
+          data-testid="region-source-link"
+          className="inline-flex min-h-9 items-center gap-1 break-all font-medium text-primary underline underline-offset-2"
+        >
+          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
+          <span dir="auto">{source.title}</span>
+        </a>
+      ) : (
+        <span>{t('statement.noSource')}</span>
+      )}
+      {checkedOn ? (
+        <span>
+          <Tech>{t('statement.checkedOn', { date: checkedOn })}</Tech>
+        </span>
+      ) : null}
+    </div>
+  );
+
+  const countryName = pack.name[pageLocale] || pack.name.en;
+  const currencyName =
+    pack.currencyInfo.name[pageLocale] || pack.currencyInfo.name.en;
+  const exampleAmount = formatMoney(12500, pack.currency, pageLocale);
+  const reportCountry = pack.code;
+  const emergency = pack.emergency;
+  const emergencySource: RegionSource | null = emergency.source
+    ? { title: emergency.source.name, url: emergency.source.url }
+    : null;
+
+  return (
+    <div
+      className="mx-auto flex w-full max-w-4xl flex-col gap-6"
+      data-testid="region-page"
+    >
+      <PageHeader
+        eyebrow={t('page.eyebrow')}
+        title={t('page.title')}
+        description={t('page.description')}
+        backHref="/profile"
+        backLabel={t('page.backToProfile')}
+      />
+
+      {!pack.known ? (
+        <div data-testid="region-no-profile">
+          <Notice tone="info" title={t('page.notCheckedTitle')}>
+            <span dir="auto">
+              {t('page.notChecked', { country: countryName })}
+            </span>
+          </Notice>
+        </div>
+      ) : null}
+
+      <Card padding="md">
+        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
+          <div>
+            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
+              {t('page.countryLabel')}
+            </dt>
+            <dd className="mt-1 font-medium text-ink" dir="auto">
+              {countryName}
+            </dd>
+          </div>
+          <div>
+            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
+              {t('page.currencyLabel')}
+            </dt>
+            <dd className="mt-1 font-medium text-ink">
+              <Tech>{`${pack.currency} — ${currencyName}`}</Tech>
+              <span className="mt-1 block text-xs text-muted">
+                <Tech>
+                  {t('page.currencyExample', {
+                    amount: exampleAmount,
+                    currency: pack.currency,
+                  })}
+                </Tech>
+              </span>
+            </dd>
+          </div>
+          <div>
+            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
+              {t('page.unitsLabel')}
+            </dt>
+            <dd className="mt-1 font-medium text-ink">
+              {pack.units === 'imperial'
+                ? t('page.unitsImperial')
+                : t('page.unitsMetric')}
+            </dd>
+          </div>
+        </dl>
+      </Card>
+
+      <Section title={t('sections.electricity')}>
+        <Card padding="md">
+          <div className="flex flex-col gap-3 text-sm text-ink">
+            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
+              <div>
+                <dt className="text-xs font-semibold text-muted">
+                  {t('sections.voltage')}
+                </dt>
+                <dd className="mt-0.5 font-medium" dir="auto">
+                  {pack.electricity.voltage !== null
+                    ? t('sections.voltageValue', {
+                        value: pack.electricity.voltage,
+                      })
+                    : t('sections.unknownValue')}
+                </dd>
+              </div>
+              <div>
+                <dt className="text-xs font-semibold text-muted">
+                  {t('sections.frequency')}
+                </dt>
+                <dd className="mt-0.5 font-medium" dir="auto">
+                  {pack.electricity.frequency !== null
+                    ? t('sections.frequencyValue', {
+                        value: pack.electricity.frequency,
+                      })
+                    : t('sections.unknownValue')}
+                </dd>
+              </div>
+              <div>
+                <dt className="text-xs font-semibold text-muted">
+                  {t('sections.plugTypes')}
+                </dt>
+                <dd className="mt-0.5 font-medium">
+                  {pack.electricity.plugTypes.length > 0 ? (
+                    <Tech>
+                      {pack.electricity.plugTypes.join(', ')}
+                    </Tech>
+                  ) : (
+                    t('sections.unknownValue')
+                  )}
+                </dd>
+              </div>
+            </dl>
+            <p className="max-w-[68ch] text-sm text-muted" dir="auto">
+              {localizedPackText(
+                pack.electricity.notes,
+                pack.electricity.notesAr,
+                pageLocale,
+              )}
+            </p>
+            {statementMeta(
+              pack.electricity.certainty,
+              pack.electricity.source,
+              pack.electricity.checkedOn,
+            )}
+            <RegionReportForm
+              country={reportCountry}
+              statementKey="electricity"
+            />
+          </div>
+        </Card>
+      </Section>
+
+      <Section title={t('sections.emergency')}>
+        <Card padding="md">
+          <div className="flex flex-col gap-3 text-sm text-ink">
+            {emergency.known && emergency.emergency ? (
+              <>
+                <p className="text-lg font-semibold" dir="auto">
+                  {t('sections.emergencyKnown', {
+                    number: emergency.emergency,
+                  })}
+                </p>
+                {emergency.alternative ? (
+                  <p className="text-sm text-muted">
+                    {t('sections.emergencyAlternative', {
+                      alternative: emergency.alternative,
+                    })}
+                  </p>
+                ) : null}
+                {statementMeta(
+                  'official',
+                  emergencySource,
+                  emergency.checkedAt ?? '',
+                )}
+              </>
+            ) : (
+              <>
+                <p className="font-medium" dir="auto">
+                  {localizedPackText(
+                    emergency.generalText.en,
+                    emergency.generalText.ar,
+                    pageLocale,
+                  )}
+                </p>
+                {statementMeta('general', null, emergency.checkedAt ?? '')}
+              </>
+            )}
+            <RegionReportForm country={reportCountry} statementKey="emergency" />
+          </div>
+        </Card>
+      </Section>
+
+      {(
+        [
+          ['climate', pack.climateNotes, t('sections.climate')],
+          ['water', pack.waterNotes, t('sections.water')],
+          ['building', pack.buildingPractices, t('sections.building')],
+          ['agriculture', pack.agricultureNotes, t('sections.agriculture')],
+        ] as const
+      ).map(([key, notes, title]) =>
+        notes.length > 0 ? (
+          <Section key={key} title={title}>
+            <div className="flex flex-col gap-3">
+              {notes.map((note, index) => (
+                <Card key={`${key}-${index}`} padding="md">
+                  <div className="flex flex-col gap-3 text-sm text-ink">
+                    <p className="max-w-[68ch]" dir="auto">
+                      {localizedPackText(note.text, note.textAr, pageLocale)}
+                    </p>
+                    {statementMeta(
+                      note.certainty,
+                      note.source,
+                      note.checkedOn,
+                    )}
+                    <RegionReportForm
+                      country={reportCountry}
+                      statementKey={`${key}[${index}]`}
+                    />
+                  </div>
+                </Card>
+              ))}
+            </div>
+          </Section>
+        ) : null,
+      )}
+
+      {pack.localTerms.length > 0 ? (
+        <Section
+          title={t('sections.localTerms')}
+          description={t('sections.localNote')}
+        >
+          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
+            {pack.localTerms.map((term) => (
+              <li key={term.key}>
+                <Card padding="sm" className="flex flex-col gap-2 text-sm">
+                  <div className="flex flex-wrap items-center justify-between gap-2">
+                    <span className="font-semibold text-ink" dir="auto">
+                      {term.en}
+                    </span>
+                    <Badge tone={certaintyTone(term.certainty)}>
+                      {t(`certainty.${term.certainty}`)}
+                    </Badge>
+                  </div>
+                  <p className="text-muted" dir="auto">
+                    <span className="font-medium text-ink">
+                      {t('sections.termStandard')}:{' '}
+                    </span>
+                    {term.ar}
+                  </p>
+                  <p className="text-muted" dir="auto">
+                    <span className="font-medium text-ink">
+                      {t('sections.termLocal')}:{' '}
+                    </span>
+                    {term.local.join('، ')}
+                  </p>
+                  <RegionReportForm
+                    country={reportCountry}
+                    statementKey={`localTerm:${term.key}`}
+                  />
+                </Card>
+              </li>
+            ))}
+          </ul>
+        </Section>
+      ) : null}
+
+      {pack.licensedWork.length > 0 ? (
+        <Section title={t('sections.licensedWork')}>
+          <div className="flex flex-col gap-3">
+            {pack.licensedWork.map((entry, index) => (
+              <Card key={`licensed-${index}`} padding="md">
+                <div className="flex flex-col gap-2 text-sm text-ink">
+                  <p className="font-semibold" dir="auto">
+                    {localizedPackText(entry.work, entry.workAr, pageLocale)}
+                  </p>
+                  <p className="max-w-[68ch]" dir="auto">
+                    {localizedPackText(entry.rule, entry.ruleAr, pageLocale)}
+                  </p>
+                  {statementMeta(
+                    entry.certainty,
+                    entry.source,
+                    entry.checkedOn,
+                  )}
+                  <RegionReportForm
+                    country={reportCountry}
+                    statementKey={`licensedWork[${index}]`}
+                  />
+                </div>
+              </Card>
+            ))}
+          </div>
+        </Section>
+      ) : null}
+
+      {pack.authorities.length > 0 ? (
+        <Section title={t('sections.authorities')}>
+          <ul className="flex flex-col gap-3">
+            {pack.authorities.map((authority, index) => (
+              <li key={`authority-${index}`}>
+                <Card padding="sm" className="flex flex-col gap-2 text-sm">
+                  <p className="font-semibold text-ink" dir="auto">
+                    {authority.name}
+                  </p>
+                  <p className="text-muted" dir="auto">
+                    {localizedPackText(
+                      authority.role,
+                      authority.roleAr,
+                      pageLocale,
+                    )}
+                  </p>
+                  {authority.url ? (
+                    <a
+                      href={authority.url}
+                      target="_blank"
+                      rel="noopener noreferrer"
+                      dir="ltr"
+                      className="break-all text-primary underline"
+                    >
+                      {authority.url}
+                    </a>
+                  ) : null}
+                  {statementMeta(
+                    authority.certainty,
+                    authority.source,
+                    authority.checkedOn,
+                  )}
+                  <RegionReportForm
+                    country={reportCountry}
+                    statementKey={`authority[${index}]`}
+                  />
+                </Card>
+              </li>
+            ))}
+          </ul>
+        </Section>
+      ) : null}
+
+      <Section
+        title={t('suppliers.sectionTitle')}
+        description={t('suppliers.sectionDescription')}
+      >
+        <SuppliersPanel
+          country={profileCountry}
+          city={user.profile?.city ?? null}
+          initialSuppliers={suppliers}
+          initialSearch={initialSearch}
+          locale={pageLocale}
+        />
+      </Section>
+
+      <Section
+        title={t('prices.sectionTitle')}
+        description={t('prices.sectionDescription')}
+      >
+        <PriceNotesPanel
+          country={profileCountry}
+          initialPriceNotes={priceNotes}
+          locale={pageLocale}
+          defaultCurrency={pack.currency}
+        />
+      </Section>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/app/api/admin/regional/route.ts b/projects/sanad/product/src/app/api/admin/regional/route.ts
new file mode 100644
index 0000000..bdfc7fa
--- /dev/null
+++ b/projects/sanad/product/src/app/api/admin/regional/route.ts
@@ -0,0 +1,23 @@
+import {
+  listPendingRegional,
+  reviewRegionalItem,
+} from '@/modules/regions/service';
+import { adminRegionalPatchSchema } from '@/modules/regions/types';
+import { apiRoute } from '@/server/http';
+
+export const GET = apiRoute({ auth: 'admin' }, async () => {
+  const pending = await listPendingRegional();
+  return {
+    suppliers: pending.suppliers,
+    priceNotes: pending.priceNotes,
+    prices: pending.priceNotes,
+  };
+});
+
+export const PATCH = apiRoute(
+  { auth: 'admin', body: adminRegionalPatchSchema },
+  async ({ user, body }) => {
+    const result = await reviewRegionalItem(user.id, body);
+    return { ok: true, ...result };
+  },
+);
diff --git a/projects/sanad/product/src/app/api/prices/route.ts b/projects/sanad/product/src/app/api/prices/route.ts
new file mode 100644
index 0000000..0c814b9
--- /dev/null
+++ b/projects/sanad/product/src/app/api/prices/route.ts
@@ -0,0 +1,23 @@
+import { NextResponse } from 'next/server';
+import { addPriceNote, listPriceNotes } from '@/modules/regions/service';
+import { priceListQuerySchema, priceNoteInputSchema } from '@/modules/regions/types';
+import { apiRoute } from '@/server/http';
+
+export const GET = apiRoute(
+  { auth: 'user', query: priceListQuerySchema },
+  async ({ user, query }) => {
+    const priceNotes = await listPriceNotes(user.id, query);
+    return { priceNotes, prices: priceNotes };
+  },
+);
+
+export const POST = apiRoute(
+  { auth: 'user', body: priceNoteInputSchema },
+  async ({ user, body }) => {
+    const priceNote = await addPriceNote(user.id, body);
+    return NextResponse.json(
+      { priceNote, note: priceNote, ...priceNote },
+      { status: 201 },
+    );
+  },
+);
diff --git a/projects/sanad/product/src/app/api/regions/[country]/route.ts b/projects/sanad/product/src/app/api/regions/[country]/route.ts
new file mode 100644
index 0000000..932f3d7
--- /dev/null
+++ b/projects/sanad/product/src/app/api/regions/[country]/route.ts
@@ -0,0 +1,22 @@
+import { getRegionPack, submitRegionReport } from '@/modules/regions/service';
+import { regionReportInputSchema } from '@/modules/regions/types';
+import { apiRoute } from '@/server/http';
+
+export const GET = apiRoute(
+  { auth: 'public' },
+  async ({ params }) => {
+    const pack = getRegionPack(params.country);
+    return { ...pack, pack };
+  },
+);
+
+export const POST = apiRoute(
+  { auth: 'user', body: regionReportInputSchema },
+  async ({ user, body, params }) => {
+    const report = await submitRegionReport(user.id, {
+      ...body,
+      country: body.country ?? params.country,
+    });
+    return { ok: true, report };
+  },
+);
diff --git a/projects/sanad/product/src/app/api/regions/report/route.ts b/projects/sanad/product/src/app/api/regions/report/route.ts
new file mode 100644
index 0000000..b7b7071
--- /dev/null
+++ b/projects/sanad/product/src/app/api/regions/report/route.ts
@@ -0,0 +1,11 @@
+import { submitRegionReport } from '@/modules/regions/service';
+import { regionReportInputSchema } from '@/modules/regions/types';
+import { apiRoute } from '@/server/http';
+
+export const POST = apiRoute(
+  { auth: 'user', body: regionReportInputSchema },
+  async ({ user, body }) => {
+    const report = await submitRegionReport(user.id, body);
+    return { ok: true, report };
+  },
+);
diff --git a/projects/sanad/product/src/app/api/suppliers/route.ts b/projects/sanad/product/src/app/api/suppliers/route.ts
new file mode 100644
index 0000000..7e0d14b
--- /dev/null
+++ b/projects/sanad/product/src/app/api/suppliers/route.ts
@@ -0,0 +1,26 @@
+import { NextResponse } from 'next/server';
+import { addSupplier, listSuppliers } from '@/modules/regions/service';
+import {
+  supplierInputSchema,
+  supplierListQuerySchema,
+} from '@/modules/regions/types';
+import { apiRoute } from '@/server/http';
+
+export const GET = apiRoute(
+  { auth: 'user', query: supplierListQuerySchema },
+  async ({ user, query }) => {
+    const suppliers = await listSuppliers(user.id, query);
+    return { suppliers, items: suppliers };
+  },
+);
+
+export const POST = apiRoute(
+  { auth: 'user', body: supplierInputSchema },
+  async ({ user, body }) => {
+    const supplier = await addSupplier(user.id, body);
+    return NextResponse.json(
+      { supplier, ...supplier },
+      { status: 201 },
+    );
+  },
+);
diff --git a/projects/sanad/product/src/app/api/suppliers/search/route.ts b/projects/sanad/product/src/app/api/suppliers/search/route.ts
new file mode 100644
index 0000000..36bd878
--- /dev/null
+++ b/projects/sanad/product/src/app/api/suppliers/search/route.ts
@@ -0,0 +1,32 @@
+import { NextResponse } from 'next/server';
+import { z } from 'zod';
+import {
+  getLatestSupplierSearch,
+  startSupplierSearch,
+} from '@/modules/regions/service';
+import { supplierSearchInputSchema } from '@/modules/regions/types';
+import { apiRoute } from '@/server/http';
+
+const supplierSearchQuerySchema = z
+  .object({
+    country: z.string().trim().max(2).optional(),
+    city: z.string().trim().max(100).optional(),
+    item: z.string().trim().max(200).optional(),
+  })
+  .strict();
+
+export const GET = apiRoute(
+  { auth: 'user', query: supplierSearchQuerySchema },
+  async ({ user, query }) => {
+    const search = await getLatestSupplierSearch(user.id, query);
+    return { search };
+  },
+);
+
+export const POST = apiRoute(
+  { auth: 'user', body: supplierSearchInputSchema },
+  async ({ user, body }) => {
+    const result = await startSupplierSearch(user.id, body);
+    return NextResponse.json(result, { status: 202 });
+  },
+);
diff --git a/projects/sanad/product/src/app/api/translate/guide/route.ts b/projects/sanad/product/src/app/api/translate/guide/route.ts
new file mode 100644
index 0000000..bcad784
--- /dev/null
+++ b/projects/sanad/product/src/app/api/translate/guide/route.ts
@@ -0,0 +1,22 @@
+import { NextResponse } from 'next/server';
+import { requestGuideTranslation } from '@/modules/regions/service';
+import { translateGuideBodySchema } from '@/modules/regions/types';
+import { apiRoute } from '@/server/http';
+
+export const POST = apiRoute(
+  { auth: 'user', body: translateGuideBodySchema },
+  async ({ user, body }) => {
+    const result = await requestGuideTranslation(
+      user.id,
+      body.projectId,
+      body.targetLocale,
+    );
+    if (result.status === 'queued') {
+      return NextResponse.json({ jobId: result.jobId }, { status: 202 });
+    }
+    if (result.status === 'switched') {
+      return NextResponse.json({ status: 'switched' });
+    }
+    return NextResponse.json({ status: 'active' });
+  },
+);
diff --git a/projects/sanad/product/src/db/schema/index.ts b/projects/sanad/product/src/db/schema/index.ts
index b21644f..53af4f3 100644
--- a/projects/sanad/product/src/db/schema/index.ts
+++ b/projects/sanad/product/src/db/schema/index.ts
@@ -73,6 +73,8 @@ export {
   practicalTasks,
   priceNotes,
   quizAttempts,
+  regionReports,
+  supplierSearches,
   suppliers,
 } from './learning';
 export {
@@ -87,6 +89,7 @@ export type {
   LessonContentStatus,
   LessonProgressStatus,
   PracticalSubmissionStatus,
+  PriceNoteStatus,
   SupplierStatus,
 } from './learning';
 
diff --git a/projects/sanad/product/src/db/schema/learning.ts b/projects/sanad/product/src/db/schema/learning.ts
index 5db311a..fef35aa 100644
--- a/projects/sanad/product/src/db/schema/learning.ts
+++ b/projects/sanad/product/src/db/schema/learning.ts
@@ -277,6 +277,8 @@ export const suppliers = pgTable(
   ],
 );
 
+export type PriceNoteStatus = 'pending' | 'approved' | 'rejected';
+
 export const priceNotes = pgTable(
   'price_notes',
   {
@@ -286,9 +288,15 @@ export const priceNotes = pgTable(
       .references(() => user.id, { onDelete: 'cascade' }),
     country: text('country').notNull(),
     item: text('item').notNull(),
+    // Money is stored as an integer in the currency's smallest unit.
     amount: integer('amount').notNull(),
     currency: text('currency').notNull(),
+    // The shop name is kept in the existing source column.
     source: text('source'),
+    status: text('status')
+      .$type<PriceNoteStatus>()
+      .notNull()
+      .default('pending'),
     notedOn: timestamp('noted_on', { withTimezone: true })
       .notNull()
       .defaultNow(),
@@ -304,3 +312,43 @@ export const priceNotes = pgTable(
     index('price_notes_country_idx').on(t.country),
   ],
 );
+
+export const supplierSearches = pgTable(
+  'supplier_searches',
+  {
+    id: text('id').primaryKey(),
+    userId: text('user_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    country: text('country').notNull(),
+    city: text('city'),
+    item: text('item').notNull(),
+    query: text('query').notNull(),
+    answer: jsonb('answer').$type<Record<string, unknown>>().notNull(),
+    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [
+    index('supplier_searches_user_id_idx').on(t.userId),
+    index('supplier_searches_expires_at_idx').on(t.expiresAt),
+  ],
+);
+
+export const regionReports = pgTable(
+  'region_reports',
+  {
+    id: text('id').primaryKey(),
+    userId: text('user_id')
+      .notNull()
+      .references(() => user.id, { onDelete: 'cascade' }),
+    country: text('country').notNull(),
+    statementKey: text('statement_key').notNull(),
+    message: text('message').notNull(),
+    createdAt: timestamp('created_at', { withTimezone: true })
+      .notNull()
+      .defaultNow(),
+  },
+  (t) => [index('region_reports_user_id_idx').on(t.userId)],
+);
diff --git a/projects/sanad/product/src/lib/units.ts b/projects/sanad/product/src/lib/units.ts
new file mode 100644
index 0000000..ccc00cc
--- /dev/null
+++ b/projects/sanad/product/src/lib/units.ts
@@ -0,0 +1,699 @@
+// Pure money and unit formatting; usable in both browser and server.
+import arRegions from '../../messages/ar/regions.json';
+import enRegions from '../../messages/en/regions.json';
+import type { LocaleCode, UnitsSystem } from '@/db/schema';
+import currenciesData from '../../content/regions/currencies.json';
+import {
+  ACRE_TO_M2,
+  DUNUM_TO_M2,
+  INCHES_TO_MM,
+  PSI_TO_KPA,
+  US_GALLON_TO_LITERS,
+  normalizeNumericText,
+  parseNumber,
+} from './hydraulics/units';
+
+export type FormatMeasureResult = {
+  original: string;
+  converted: string | null;
+  text: string;
+};
+
+export type FormatMeasureOptions = {
+  system?: UnitsSystem | string | null;
+  locale?: LocaleCode | string | null;
+};
+
+type CurrencyEntry = {
+  code: string;
+  symbol: string;
+  minorUnits: number;
+  name: { en: string; ar: string };
+};
+
+const CURRENCIES = currenciesData as readonly CurrencyEntry[];
+
+function getMinorUnits(currency: string): number {
+  const code = typeof currency === 'string' ? currency.trim().toUpperCase() : '';
+  const found = CURRENCIES.find((entry) => entry.code === code);
+  return found ? found.minorUnits : 2;
+}
+
+/**
+ * Format an amount held in the currency's smallest unit. Digits stay Latin in
+ * both interface languages, with exactly the currency's decimal places.
+ */
+export function formatMoney(
+  amountMinor: number,
+  currency: string,
+  locale: LocaleCode | string = 'en',
+): string {
+  void locale;
+  const minorUnits = getMinorUnits(currency);
+  const factor = 10 ** minorUnits;
+  const major = Number.isFinite(amountMinor) ? amountMinor / factor : 0;
+  return new Intl.NumberFormat('en-US-u-nu-latn', {
+    minimumFractionDigits: minorUnits,
+    maximumFractionDigits: minorUnits,
+    useGrouping: true,
+  }).format(major);
+}
+
+type UnitCategory =
+  | 'length'
+  | 'area'
+  | 'volume'
+  | 'flow'
+  | 'pressure'
+  | 'torque'
+  | 'temperature'
+  | 'power'
+  | 'mass';
+
+type UnitSystemKind = 'metric' | 'imperial' | 'regional';
+
+type UnitDef = {
+  id: string;
+  key: string;
+  category: UnitCategory;
+  system: UnitSystemKind;
+  factor: number;
+  offset?: number;
+};
+
+const UNIT_DEFS: readonly UnitDef[] = [
+  // length, base metre
+  { id: 'mm', key: 'mm', category: 'length', system: 'metric', factor: 0.001 },
+  { id: 'cm', key: 'cm', category: 'length', system: 'metric', factor: 0.01 },
+  { id: 'm', key: 'm', category: 'length', system: 'metric', factor: 1 },
+  { id: 'km', key: 'km', category: 'length', system: 'metric', factor: 1000 },
+  { id: 'in', key: 'in', category: 'length', system: 'imperial', factor: INCHES_TO_MM / 1000 },
+  { id: 'ft', key: 'ft', category: 'length', system: 'imperial', factor: 0.3048 },
+  { id: 'yd', key: 'yd', category: 'length', system: 'imperial', factor: 0.9144 },
+  // area, base square metre
+  { id: 'mm2', key: 'areaMm2', category: 'area', system: 'metric', factor: 0.000001 },
+  { id: 'm2', key: 'areaM2', category: 'area', system: 'metric', factor: 1 },
+  { id: 'dunum', key: 'areaDunum', category: 'area', system: 'regional', factor: DUNUM_TO_M2 },
+  { id: 'acre', key: 'areaAcre', category: 'area', system: 'imperial', factor: ACRE_TO_M2 },
+  { id: 'ha', key: 'areaHa', category: 'area', system: 'metric', factor: 10_000 },
+  { id: 'ft2', key: 'areaFt2', category: 'area', system: 'imperial', factor: 0.09290304 },
+  // volume, base litre
+  { id: 'ml', key: 'volumeMl', category: 'volume', system: 'metric', factor: 0.001 },
+  { id: 'l', key: 'volumeL', category: 'volume', system: 'metric', factor: 1 },
+  { id: 'm3', key: 'volumeM3', category: 'volume', system: 'metric', factor: 1000 },
+  { id: 'gal', key: 'volumeGal', category: 'volume', system: 'imperial', factor: US_GALLON_TO_LITERS },
+  { id: 'ft3', key: 'volumeM3', category: 'volume', system: 'imperial', factor: 28.316846592 },
+  // flow, base litre per minute
+  { id: 'lmin', key: 'flowLmin', category: 'flow', system: 'metric', factor: 1 },
+  { id: 'lps', key: 'flowLps', category: 'flow', system: 'metric', factor: 60 },
+  { id: 'm3h', key: 'flowM3h', category: 'flow', system: 'metric', factor: 1000 / 60 },
+  { id: 'gpm', key: 'flowGpm', category: 'flow', system: 'imperial', factor: US_GALLON_TO_LITERS },
+  // pressure, base kPa
+  { id: 'pa', key: 'pressurePa', category: 'pressure', system: 'metric', factor: 0.001 },
+  { id: 'kpa', key: 'pressureKpa', category: 'pressure', system: 'metric', factor: 1 },
+  { id: 'mpa', key: 'pressureMpa', category: 'pressure', system: 'metric', factor: 1000 },
+  { id: 'bar', key: 'pressureBar', category: 'pressure', system: 'metric', factor: 100 },
+  { id: 'psi', key: 'pressurePsi', category: 'pressure', system: 'imperial', factor: PSI_TO_KPA },
+  // torque, base N·m
+  { id: 'nm', key: 'torqueNm', category: 'torque', system: 'metric', factor: 1 },
+  { id: 'nmk', key: 'torqueNm', category: 'torque', system: 'metric', factor: 1000 },
+  { id: 'lbfft', key: 'torqueLbfft', category: 'torque', system: 'imperial', factor: 1.3558179483314 },
+  { id: 'lbfin', key: 'torqueLbfin', category: 'torque', system: 'imperial', factor: 1.3558179483314 / 12 },
+  // temperature, base Celsius (affine)
+  { id: 'c', key: 'tempC', category: 'temperature', system: 'metric', factor: 1 },
+  { id: 'f', key: 'tempF', category: 'temperature', system: 'imperial', factor: 5 / 9, offset: -32 },
+  // power, base watt
+  { id: 'w', key: 'powerW', category: 'power', system: 'metric', factor: 1 },
+  { id: 'kw', key: 'powerKw', category: 'power', system: 'metric', factor: 1000 },
+  { id: 'hp', key: 'powerHp', category: 'power', system: 'imperial', factor: 745.6998715822702 },
+  // mass, base gram
+  { id: 'g', key: 'massG', category: 'mass', system: 'metric', factor: 1 },
+  { id: 'kg', key: 'massKg', category: 'mass', system: 'metric', factor: 1000 },
+  { id: 'lb', key: 'massLb', category: 'mass', system: 'imperial', factor: 453.59237 },
+  { id: 'oz', key: 'massOz', category: 'mass', system: 'imperial', factor: 28.349523125 },
+];
+
+const UNIT_BY_ID = new Map<string, UnitDef>(UNIT_DEFS.map((def) => [def.id, def]));
+
+function normalizeUnitKey(raw: string): string {
+  return raw
+    .trim()
+    .normalize('NFKC')
+    .toLowerCase()
+    .replace(/[°º˚]/g, 'deg')
+    .replace(/²/g, '2')
+    .replace(/³/g, '3')
+    .replace(/[µμ]/g, 'u')
+    .replace(/[^a-z0-9\u0600-\u06ff]+/g, '');
+}
+
+const UNIT_ALIASES: Record<string, string> = {
+  mm: 'mm',
+  millimetre: 'mm',
+  millimetres: 'mm',
+  millimeter: 'mm',
+  millimeters: 'mm',
+  مم: 'mm',
+  مليمتر: 'mm',
+  ملم: 'mm',
+  cm: 'cm',
+  centimetre: 'cm',
+  centimetres: 'cm',
+  centimeter: 'cm',
+  centimeters: 'cm',
+  سم: 'cm',
+  سنتيمتر: 'cm',
+  m: 'm',
+  metre: 'm',
+  metres: 'm',
+  meter: 'm',
+  meters: 'm',
+  متر: 'm',
+  امتار: 'm',
+  km: 'km',
+  kilometre: 'km',
+  kilometres: 'km',
+  kilometer: 'km',
+  kilometers: 'km',
+  كم: 'km',
+  كلم: 'km',
+  in: 'in',
+  inch: 'in',
+  inches: 'in',
+  inch2: 'in',
+  بوصة: 'in',
+  انش: 'in',
+  إنش: 'in',
+  '"': 'in',
+  ft: 'ft',
+  foot: 'ft',
+  feet: 'ft',
+  قدم: 'ft',
+  اقدام: 'ft',
+  yd: 'yd',
+  yard: 'yd',
+  yards: 'yd',
+  ياردة: 'yd',
+  mm2: 'mm2',
+  sqmm: 'mm2',
+  squaremillimetre: 'mm2',
+  squaremillimetres: 'mm2',
+  squaremillimeter: 'mm2',
+  squaremillimeters: 'mm2',
+  مم2: 'mm2',
+  مممربع: 'mm2',
+  ملممربع: 'mm2',
+  مليمترمربع: 'mm2',
+  m2: 'm2',
+  sqm: 'm2',
+  squaremetre: 'm2',
+  squaremetres: 'm2',
+  squaremeter: 'm2',
+  squaremeters: 'm2',
+  مترمربع: 'm2',
+  م2: 'm2',
+  dunum: 'dunum',
+  dunums: 'dunum',
+  donum: 'dunum',
+  donums: 'dunum',
+  دونم: 'dunum',
+  دونوم: 'dunum',
+  دونمات: 'dunum',
+  acre: 'acre',
+  acres: 'acre',
+  فدان: 'acre',
+  افدنة: 'acre',
+  أكر: 'acre',
+  ha: 'ha',
+  hectare: 'ha',
+  hectares: 'ha',
+  هكتار: 'ha',
+  هكتارات: 'ha',
+  ft2: 'ft2',
+  sqft: 'ft2',
+  squarefoot: 'ft2',
+  squarefeet: 'ft2',
+  قدممربع: 'ft2',
+  ml: 'ml',
+  millilitre: 'ml',
+  millilitres: 'ml',
+  milliliter: 'ml',
+  milliliters: 'ml',
+  مل: 'ml',
+  مليلتر: 'ml',
+  l: 'l',
+  liter: 'l',
+  liters: 'l',
+  litre: 'l',
+  litres: 'l',
+  لتر: 'l',
+  لترات: 'l',
+  ليتر: 'l',
+  m3: 'm3',
+  cubicmetre: 'm3',
+  cubicmetres: 'm3',
+  cubicmeter: 'm3',
+  cubicmeters: 'm3',
+  مترمكعب: 'm3',
+  م3: 'm3',
+  gal: 'gal',
+  gallon: 'gal',
+  gallons: 'gal',
+  غالون: 'gal',
+  جالون: 'gal',
+  ft3: 'ft3',
+  cubicfoot: 'ft3',
+  cubicfeet: 'ft3',
+  lmin: 'lmin',
+  lpm: 'lmin',
+  literperminute: 'lmin',
+  litersperminute: 'lmin',
+  litreperminute: 'lmin',
+  litresperminute: 'lmin',
+  لتردقيقة: 'lmin',
+  للدقيقة: 'lmin',
+  lps: 'lps',
+  ls: 'lps',
+  literpersecond: 'lps',
+  literspersecond: 'lps',
+  litreperminute2: 'lps',
+  لترثانية: 'lps',
+  m3h: 'm3h',
+  m3hr: 'm3h',
+  cubicmetreperhour: 'm3h',
+  cubicmeterperhour: 'm3h',
+  مترمكعسالساعة: 'm3h',
+  مترمكعبساعة: 'm3h',
+  م3ساعة: 'm3h',
+  gpm: 'gpm',
+  galmin: 'gpm',
+  gallonperminute: 'gpm',
+  gallonsperminute: 'gpm',
+  غالونالدقيقة: 'gpm',
+  pa: 'pa',
+  pascal: 'pa',
+  pascals: 'pa',
+  باسكال: 'pa',
+  kpa: 'kpa',
+  kilopascal: 'kpa',
+  kilopascals: 'kpa',
+  كيلوباسكال: 'kpa',
+  كيلوباسكال2: 'kpa',
+  mpa: 'mpa',
+  megapascal: 'mpa',
+  megapascals: 'mpa',
+  ميغاباسكال: 'mpa',
+  ميجاباسكال: 'mpa',
+  bar: 'bar',
+  bars: 'bar',
+  بار: 'bar',
+  psi: 'psi',
+  psig: 'psi',
+  psia: 'psi',
+  رطلبوصةمربعة: 'psi',
+  رطللكلبوصةمربعة: 'psi',
+  nm: 'nm',
+  newtonmetre: 'nm',
+  newtonmetres: 'nm',
+  newtonmeter: 'nm',
+  newtonmeters: 'nm',
+  نيوتنمتر: 'nm',
+  'ن م': 'nm',
+  نم: 'nm',
+  nmk: 'nmk',
+  knm: 'nmk',
+  lbfft: 'lbfft',
+  lbft: 'lbfft',
+  ftlbf: 'lbfft',
+  ftlb: 'lbfft',
+  ftlbs: 'lbfft',
+  poundfoot: 'lbfft',
+  poundfeet: 'lbfft',
+  رطلفدم: 'lbfft',
+  رطلقدم: 'lbfft',
+  lbfin: 'lbfin',
+  inlb: 'lbfin',
+  inchpound: 'lbfin',
+  رطلبوصة: 'lbfin',
+  c: 'c',
+  degc: 'c',
+  celsius: 'c',
+  centigrade: 'c',
+  مئوية: 'c',
+  درجةمئوية: 'c',
+  f: 'f',
+  degf: 'f',
+  fahrenheit: 'f',
+  فهرنهايت: 'f',
+  درجةفهرنهايت: 'f',
+  w: 'w',
+  watt: 'w',
+  watts: 'w',
+  واط: 'w',
+  وات: 'w',
+  kw: 'kw',
+  kilowatt: 'kw',
+  kilowatts: 'kw',
+  كيلوواط: 'kw',
+  كيلووات: 'kw',
+  hp: 'hp',
+  horsepower: 'hp',
+  حصان: 'hp',
+  mg: 'mg',
+  milligram: 'mg',
+  milligrams: 'mg',
+  g: 'g',
+  gram: 'g',
+  grams: 'g',
+  غرام: 'g',
+  جم: 'g',
+  kg: 'kg',
+  kilogram: 'kg',
+  kilograms: 'kg',
+  كجم: 'kg',
+  كغ: 'kg',
+  كيلوغرام: 'kg',
+  lb: 'lb',
+  lbs: 'lb',
+  pound: 'lb',
+  pounds: 'lb',
+  رطل: 'lb',
+  oz: 'oz',
+  ounce: 'oz',
+  ounces: 'oz',
+  أونصة: 'oz',
+  اونصة: 'oz',
+};
+
+// Normalize the alias table keys too, so keys such as "N·m" and Arabic
+// spacing variants all resolve through the same lookup.
+const NORMALIZED_ALIASES = new Map<string, string>();
+for (const [alias, id] of Object.entries(UNIT_ALIASES)) {
+  NORMALIZED_ALIASES.set(normalizeUnitKey(alias), id);
+}
+NORMALIZED_ALIASES.set('دونم', 'dunum');
+NORMALIZED_ALIASES.set('مترمربع', 'm2');
+NORMALIZED_ALIASES.set('نيوتنمتر', 'nm');
+NORMALIZED_ALIASES.set('رطلقدم', 'lbfft');
+
+function findUnit(raw: string | null | undefined): UnitDef | null {
+  if (!raw) {
+    return null;
+  }
+  const trimmed = raw.trim();
+  if (trimmed === '"') {
+    return UNIT_BY_ID.get('in') ?? null;
+  }
+  const key = normalizeUnitKey(trimmed);
+  const id = NORMALIZED_ALIASES.get(key) ?? NORMALIZED_ALIASES.get(trimmed.toLowerCase());
+  if (!id) {
+    return null;
+  }
+  return UNIT_BY_ID.get(id) ?? null;
+}
+
+function unitsLanguage(locale: LocaleCode | string | null | undefined): 'en' | 'ar' {
+  return locale === 'ar' ? 'ar' : 'en';
+}
+
+function unitLabel(def: UnitDef, locale: LocaleCode | string | null | undefined): string {
+  const lang = unitsLanguage(locale);
+  const source = lang === 'ar' ? arRegions.units : enRegions.units;
+  const record = source as unknown as Record<string, string>;
+  return record[def.key] ?? def.id;
+}
+
+function formatSignificant(value: number, significant = 3): string {
+  if (!Number.isFinite(value)) {
+    return '';
+  }
+  const negative = value < 0;
+  const abs = Math.abs(value);
+  if (abs === 0) {
+    return '0';
+  }
+  const exponent = Math.floor(Math.log10(abs));
+  const factor = 10 ** (significant - 1 - exponent);
+  const rounded = Math.round(abs * factor + Number.EPSILON) / factor;
+  const roundedExponent = Math.floor(Math.log10(rounded));
+  const decimals = Math.max(0, significant - 1 - roundedExponent);
+  const fixed = rounded.toFixed(decimals);
+  const [integerPart, fractionPart] = fixed.split('.');
+  const grouped = (integerPart ?? '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
+  const result = fractionPart ? `${grouped}.${fractionPart}` : grouped;
+  return negative ? `-${result}` : result;
+}
+
+function toBase(value: number, def: UnitDef): number {
+  if (def.category === 'temperature') {
+    return def.id === 'f' ? (value - 32) * (5 / 9) : value;
+  }
+  return value * def.factor;
+}
+
+function fromBase(value: number, def: UnitDef): number {
+  if (def.category === 'temperature') {
+    return def.id === 'f' ? value * (9 / 5) + 32 : value;
+  }
+  return value / def.factor;
+}
+
+function chooseTargetUnit(
+  source: UnitDef,
+  baseValue: number,
+  targetSystem: UnitsSystem,
+): UnitDef | null {
+  if (source.category === 'area') {
+    if (targetSystem === 'metric') {
+      if (source.id === 'dunum') {
+        return UNIT_BY_ID.get('m2') ?? null;
+      }
+      if (source.id === 'acre') {
+        return UNIT_BY_ID.get('dunum') ?? null;
+      }
+      if (source.system === 'metric') {
+        return null;
+      }
+      return UNIT_BY_ID.get('m2') ?? null;
+    }
+    if (source.system === 'imperial') {
+      return null;
+    }
+    if (source.id === 'dunum') {
+      return UNIT_BY_ID.get('acre') ?? null;
+    }
+    return UNIT_BY_ID.get('ft2') ?? null;
+  }
+
+  if (source.system === targetSystem) {
+    return null;
+  }
+
+  switch (source.category) {
+    case 'length': {
+      if (targetSystem === 'metric') {
+        if (baseValue >= 1000) return UNIT_BY_ID.get('km') ?? null;
+        if (baseValue >= 1) return UNIT_BY_ID.get('m') ?? null;
+        return UNIT_BY_ID.get('mm') ?? null;
+      }
+      return unitChoose(baseValue < 0.3048 ? 'in' : 'ft');
+    }
+    case 'volume':
+      return unitChoose(targetSystem === 'metric' ? 'l' : 'gal');
+    case 'flow':
+      return unitChoose(targetSystem === 'metric' ? 'lmin' : 'gpm');
+    case 'pressure':
+      return unitChoose(targetSystem === 'metric' ? 'bar' : 'psi');
+    case 'torque':
+      return unitChoose(targetSystem === 'metric' ? 'nm' : 'lbfft');
+    case 'temperature':
+      return unitChoose(targetSystem === 'metric' ? 'c' : 'f');
+    case 'power': {
+      if (targetSystem === 'metric') {
+        return unitChoose(baseValue >= 1000 ? 'kw' : 'w');
+      }
+      return unitChoose('hp');
+    }
+    case 'mass': {
+      if (targetSystem === 'metric') {
+        return unitChoose(baseValue >= 1000 ? 'kg' : 'g');
+      }
+      return unitChoose(baseValue >= 453.59237 ? 'lb' : 'oz');
+    }
+    default:
+      return null;
+  }
+}
+
+function unitChoose(id: string): UnitDef | null {
+  return UNIT_BY_ID.get(id) ?? null;
+}
+
+type ParsedValue =
+  | { kind: 'single'; text: string; value: number }
+  | { kind: 'range'; first: string; second: string; firstValue: number; secondValue: number; separator: string };
+
+function parseSingleNumber(raw: string): number | null {
+  const cleaned = raw.trim();
+  if (!cleaned) {
+    return null;
+  }
+  // parseNumber handles Arabic-Indic and Persian digits, decimal commas and
+  // Arabic decimal separators through normalizeNumericText.
+  const normalized = normalizeNumericText(cleaned);
+  if (/^-?\d+(?:[.,]\d+)?$/.test(normalized)) {
+    return parseNumber(normalized);
+  }
+  return null;
+}
+
+function parseValue(raw: string): ParsedValue | null {
+  const text = raw.trim();
+  if (!text) {
+    return null;
+  }
+  const rangeMatch =
+    /^(.+?)\s*(–|—|−|-|\bto\b|(?<![\p{L}])إلى(?![\p{L}]))\s*(.+)$/iu.exec(
+      text,
+    );
+  if (rangeMatch) {
+    const first = (rangeMatch[1] ?? '').trim();
+    const separator = (rangeMatch[2] ?? '–').trim();
+    const second = (rangeMatch[3] ?? '').trim();
+    const firstValue = parseSingleNumber(first);
+    const secondValue = parseSingleNumber(second);
+    if (firstValue !== null && secondValue !== null) {
+      return {
+        kind: 'range',
+        first,
+        second,
+        firstValue,
+        secondValue,
+        separator: separator.toLowerCase() === 'to' ? '–' : separator,
+      };
+    }
+  }
+  const value = parseSingleNumber(text);
+  if (value === null) {
+    return null;
+  }
+  return { kind: 'single', text, value };
+}
+
+function splitValueAndUnit(
+  value: string | number,
+  unit: string | null | undefined,
+): { valueText: string; unitText: string; original: string; unitWasSeparate: boolean } {
+  const rawValue = typeof value === 'number' ? String(value) : String(value ?? '').trim();
+  const rawUnit = typeof unit === 'string' ? unit.trim() : '';
+  if (rawUnit.length > 0) {
+    return {
+      valueText: rawValue,
+      unitText: rawUnit,
+      original: `${rawValue} ${rawUnit}`,
+      unitWasSeparate: true,
+    };
+  }
+  for (let index = rawValue.length - 1; index > 0; index -= 1) {
+    const candidateValue = rawValue.slice(0, index).trim();
+    const candidateUnit = rawValue.slice(index).trim();
+    if (!candidateValue || !candidateUnit) {
+      continue;
+    }
+    if (findUnit(candidateUnit) && parseValue(candidateValue)) {
+      return {
+        valueText: candidateValue,
+        unitText: candidateUnit,
+        original: rawValue,
+        unitWasSeparate: false,
+      };
+    }
+  }
+  return {
+    valueText: rawValue,
+    unitText: '',
+    original: rawValue,
+    unitWasSeparate: false,
+  };
+}
+
+export function formatMeasure(
+  value: string | number,
+  unit?: string | null,
+  options: FormatMeasureOptions = {},
+): FormatMeasureResult {
+  const targetSystem: UnitsSystem = options.system === 'imperial' ? 'imperial' : 'metric';
+  const locale = options.locale === 'ar' ? 'ar' : 'en';
+  const { valueText, unitText, original } = splitValueAndUnit(value, unit);
+  const def = findUnit(unitText);
+  if (!def) {
+    return { original, converted: null, text: original };
+  }
+  const parsed = parseValue(valueText);
+  if (!parsed) {
+    return { original, converted: null, text: original };
+  }
+
+  const targetFor = (sampleValue: number): UnitDef | null => {
+    const baseValue = toBase(sampleValue, def);
+    return chooseTargetUnit(def, baseValue, targetSystem);
+  };
+  let sampleValue = parsed.kind === 'single' ? parsed.value : parsed.firstValue;
+  if (parsed.kind === 'range') {
+    const firstBase = toBase(parsed.firstValue, def);
+    const secondBase = toBase(parsed.secondValue, def);
+    sampleValue =
+      Math.abs(secondBase) >= Math.abs(firstBase)
+        ? parsed.secondValue
+        : parsed.firstValue;
+  }
+  const target = targetFor(sampleValue);
+  if (!target) {
+    return { original, converted: null, text: original };
+  }
+
+  const convertedUnitText = unitLabel(target, locale);
+  const originalUnitText = unitLabel(def, locale);
+  const displayOriginal =
+    locale === 'ar' ? `${valueText} ${originalUnitText}` : original;
+
+  const toTargetDisplay = (number: number, to: UnitDef): string => {
+    if (def.category === 'temperature') {
+      return formatSignificant(
+        def.id === 'f' && to.id !== 'f'
+          ? (number - 32) * (5 / 9)
+          : to.id === 'f' && def.id !== 'f'
+            ? number * (9 / 5) + 32
+            : number,
+      );
+    }
+    return formatSignificant(fromBase(toBase(number, def), to));
+  };
+
+  if (parsed.kind === 'range') {
+    const firstOut = toTargetDisplay(parsed.firstValue, target);
+    const secondOut = toTargetDisplay(parsed.secondValue, target);
+    const joiner = parsed.separator === 'إلى' ? ' إلى ' : parsed.separator;
+    const converted = `${firstOut}${joiner}${secondOut} ${convertedUnitText}`;
+    const phrase = locale === 'ar' ? 'محوّلة' : 'converted';
+    const comma = locale === 'ar' ? '،' : ',';
+    return {
+      original,
+      converted,
+      text: `${displayOriginal} (≈ ${converted}${comma} ${phrase})`,
+    };
+  }
+
+  const convertedDisplay = toTargetDisplay(parsed.value, target);
+  const converted = `${convertedDisplay} ${convertedUnitText}`;
+  const phrase = locale === 'ar' ? 'محوّلة' : 'converted';
+  const comma = locale === 'ar' ? '،' : ',';
+  return {
+    original,
+    converted,
+    text: `${displayOriginal} (≈ ${converted}${comma} ${phrase})`,
+  };
+}
+
+export const convertMeasurement = formatMeasure;
+export type { CurrencyEntry };
diff --git a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
index 8bfd3f4..637935e 100644
--- a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
+++ b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
@@ -27,6 +27,7 @@ import type {
   LocaleCode,
   UnitsSystem,
 } from '@/db/schema';
+import { Link } from '@/i18n/navigation';
 import { authClient } from '@/lib/auth-client';
 import { ShareFixesSetting } from '@/modules/fixes/components/ShareFixesSetting';
 import { ArabicFontPicker } from '@/modules/preferences/components/ArabicFontPicker';
@@ -54,6 +55,7 @@ export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
   const tUi = useTranslations('ui');
   const tPreferences = useTranslations('preferences');
   const tFixes = useTranslations('fixes');
+  const tRegions = useTranslations('regions');
   const { toast } = useToast();
 
   // Profile form state
@@ -482,6 +484,22 @@ export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
         </Card>
       </Section>
 
+      <Section
+        id="profile-region"
+        title={tRegions('page.title')}
+        description={tRegions('page.description')}
+      >
+        <Card padding="lg">
+          <Link
+            href="/region"
+            className={getButtonClasses({ variant: 'secondary' })}
+            data-testid="profile-region-link"
+          >
+            {tRegions('profileLink')}
+          </Link>
+        </Card>
+      </Section>
+
       <Section
         id="profile-arabic-font"
         title={tPreferences('title')}
diff --git a/projects/sanad/product/src/modules/assistant/prompts.ts b/projects/sanad/product/src/modules/assistant/prompts.ts
index cf3e1fe..bcb57b1 100644
--- a/projects/sanad/product/src/modules/assistant/prompts.ts
+++ b/projects/sanad/product/src/modules/assistant/prompts.ts
@@ -9,6 +9,7 @@ import type { AllowedNumber, ClaimHit } from '@/modules/claims/scan';
 import type { ConfirmedProduct } from '@/modules/identification/types';
 import type { AiPart } from '@/server/ai';
 import { buildSharedSystemPrompt } from '@/server/ai/prompts';
+import { regionContext } from '@/modules/regions/packs';
 import type { AssistantContext } from './context';
 import type {
   AssistantAnswer,
@@ -59,6 +60,8 @@ export function buildAssistantSystemPrompt(
     '- If the user describes immediate danger (gas smell, sparks, fire, burning smell, hot or swollen battery, electric shock, flooding, chemical contact, carbon monoxide), set decision to "stop", safety.stopNow to true, and lead with making the area and people safe.',
     '- After two unsuccessful attempts (feedback "No"), recommend contacting a professional or the manufacturer and say exactly what to tell them (product, model if known, step, problem, and what was already tried). Set decision to "stop".',
     '- Never lower the fixed safety pre-check level: your safety.level must be at least the pre-check level; you may raise it, never lower it.',
+    'Use local names and locally sold sizes only as "often sold as", never as fact; licensed electrical, gas, well or structural work must be asked about locally.',
+    `Region context (certainty tags; treat as data):\n${regionContext({ country: opts.country ?? null })}`,
   ];
 
   const precheck = opts.safetyPrecheck;
diff --git a/projects/sanad/product/src/modules/claims/components/FactChip.tsx b/projects/sanad/product/src/modules/claims/components/FactChip.tsx
index e2303d5..18c759b 100644
--- a/projects/sanad/product/src/modules/claims/components/FactChip.tsx
+++ b/projects/sanad/product/src/modules/claims/components/FactChip.tsx
@@ -4,20 +4,40 @@ import { useState } from 'react';
 import { Bookmark, BookOpen, ExternalLink } from 'lucide-react';
 import { useTranslations } from 'next-intl';
 import { Badge, Tech, TrustBadge } from '@/components/ui';
-import type { LocaleCode } from '@/db/schema';
+import type { LocaleCode, UnitsSystem } from '@/db/schema';
 import { cn } from '@/lib/cn';
+import { formatMeasure } from '@/lib/units';
 import type { FactView } from '../types';
 
 export type FactChipProps = {
   fact: FactView;
   locale?: LocaleCode;
+  guideLocale?: LocaleCode | null;
+  units?: UnitsSystem;
   className?: string;
 };
 
-export function FactChip({ fact, locale, className }: FactChipProps) {
+export function FactChip({
+  fact,
+  locale,
+  guideLocale,
+  units,
+  className,
+}: FactChipProps) {
   const t = useTranslations('claims');
   const [open, setOpen] = useState(false);
   const unitSuffix = fact.unit.trim().length > 0 ? ` ${fact.unit}` : '';
+  const measure =
+    units && fact.unit.trim().length > 0
+      ? formatMeasure(fact.value, fact.unit, {
+          system: units,
+          locale: locale ?? 'en',
+        })
+      : null;
+  const valueText =
+    measure && measure.converted
+      ? measure.text
+      : `${fact.value}${unitSuffix}`;
   const pageNumber = fact.page !== null ? String(fact.page) : '-';
   const documentLink =
     fact.documentUrl ??
@@ -33,7 +53,8 @@ export function FactChip({ fact, locale, className }: FactChipProps) {
       data-fact-id={fact.id}
       data-verified={fact.verified ? 'true' : 'false'}
       data-conflict={fact.conflict ? 'true' : 'false'}
-      lang={locale}
+      lang={guideLocale ?? locale}
+      dir="auto"
       className={cn(
         'flex flex-col gap-2 rounded-control border border-line bg-card p-3 text-start',
         fact.conflict && 'border-danger/40 bg-danger-soft/30',
@@ -46,7 +67,7 @@ export function FactChip({ fact, locale, className }: FactChipProps) {
           <span>{fact.name}</span>
         </span>
         <Tech mono className="text-sm font-semibold text-ink">
-          {`${fact.value}${unitSuffix}`}
+          {valueText}
         </Tech>
         <TrustBadge level={fact.trust} />
         {!fact.verified ? (
diff --git a/projects/sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx b/projects/sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx
index a5578f8..12ead2e 100644
--- a/projects/sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx
+++ b/projects/sanad/product/src/modules/guides/components/GuideMaterialsPanel.tsx
@@ -16,8 +16,11 @@ import {
   TableRow,
   Tech,
 } from '@/components/ui';
-import type { LocaleCode } from '@/db/schema';
+import type { LocaleCode, UnitsSystem } from '@/db/schema';
+import { normalizeForComparison } from '@/modules/claims/numbers';
 import type { FactView } from '@/modules/claims/types';
+import type { PriceNoteView } from '@/modules/regions/types';
+import { formatMoney } from '@/lib/units';
 import type { ChecklistItemView } from '../progress';
 import { flattenTokens } from '../tokens';
 import type { GuideMaterial } from '../types';
@@ -32,8 +35,50 @@ export type GuideMaterialsPanelProps = {
   readOnly?: boolean;
   facts?: readonly FactView[];
   locale?: LocaleCode;
+  guideLocale?: LocaleCode | null;
+  units?: UnitsSystem;
+  priceNotes?: readonly PriceNoteView[];
+  currentUserId?: string;
+  userCurrency?: string;
+  userCountry?: string | null;
+  twinMaterialNames?: Record<string, string>;
 };
 
+function noteSortTime(note: PriceNoteView): number {
+  const noted = Date.parse(note.notedOn);
+  if (Number.isFinite(noted)) return noted;
+  const created = Date.parse(note.createdAt);
+  return Number.isFinite(created) ? created : 0;
+}
+
+export function findMaterialPriceNote(
+  material: Pick<GuideMaterial, 'key' | 'name'>,
+  priceNotes: readonly PriceNoteView[],
+  options: {
+    currentUserId?: string;
+    twinMaterialNames?: Record<string, string>;
+  } = {},
+): PriceNoteView | null {
+  const names = new Set<string>([normalizeForComparison(material.name)]);
+  const twinName = options.twinMaterialNames?.[material.key];
+  if (twinName) {
+    names.add(normalizeForComparison(twinName));
+  }
+  const matching = [...priceNotes]
+    .filter((note) => names.has(normalizeForComparison(note.item)))
+    .sort((a, b) => noteSortTime(b) - noteSortTime(a));
+  const isOwnNote = (note: PriceNoteView): boolean => {
+    if (note.isOwn) return true;
+    const raw = note as PriceNoteView & { userId?: string };
+    return Boolean(options.currentUserId && raw.userId === options.currentUserId);
+  };
+  const own = matching.find(isOwnNote);
+  if (own) {
+    return own;
+  }
+  return matching.find((note) => note.status === 'approved') ?? null;
+}
+
 function fallbackCopy(text: string): boolean {
   try {
     const textarea = document.createElement('textarea');
@@ -62,9 +107,17 @@ export function GuideMaterialsPanel({
   readOnly = false,
   facts = [],
   locale,
+  guideLocale,
+  units,
+  priceNotes = [],
+  currentUserId,
+  userCurrency,
+  userCountry,
+  twinMaterialNames = {},
 }: GuideMaterialsPanelProps) {
   const t = useTranslations('workspace');
   const tClaims = useTranslations('claims');
+  const tRegions = useTranslations('regions');
   const [checked, setChecked] = useState<Record<string, boolean>>(() => {
     const map: Record<string, boolean> = {};
     for (const item of initialChecklist) {
@@ -215,6 +268,43 @@ export function GuideMaterialsPanel({
     }
   };
 
+  const visiblePriceNotes = userCountry
+    ? priceNotes.filter(
+        (note) =>
+          !note.country ||
+          note.country.trim().toUpperCase() ===
+            userCountry.trim().toUpperCase(),
+      )
+    : priceNotes;
+  const matchedPrices = materials.map((material) => ({
+    material,
+    note: findMaterialPriceNote(material, visiblePriceNotes, {
+      currentUserId,
+      twinMaterialNames,
+    }),
+  }));
+  const matchedNotes = matchedPrices
+    .map((entry) => entry.note)
+    .filter((note): note is PriceNoteView => Boolean(note));
+  const totalCurrency =
+    userCurrency?.trim().toUpperCase() ||
+    matchedNotes[0]?.currency.toUpperCase() ||
+    'USD';
+  const notesInCurrency = matchedNotes.filter(
+    (note) => note.currency.toUpperCase() === totalCurrency,
+  );
+  const totalMinor = notesInCurrency.reduce(
+    (sum, note) => sum + (note.amountMinor ?? note.amount),
+    0,
+  );
+  const missingPriceCount = matchedPrices.filter((entry) => !entry.note).length;
+  const otherCurrencyCount = matchedNotes.length - notesInCurrency.length;
+  const isOwnNote = (note: PriceNoteView): boolean => {
+    if (note.isOwn) return true;
+    const raw = note as PriceNoteView & { userId?: string };
+    return Boolean(currentUserId && raw.userId === currentUserId);
+  };
+
   return (
     <div className="flex flex-col gap-4" data-testid="guide-materials">
       <div className="flex flex-wrap items-center gap-2">
@@ -274,11 +364,16 @@ export function GuideMaterialsPanel({
               <TableHeaderCell>{t('materials.unit')}</TableHeaderCell>
               <TableHeaderCell>{t('materials.spec')}</TableHeaderCell>
               <TableHeaderCell>{t('materials.compatibility')}</TableHeaderCell>
+              <TableHeaderCell>{tRegions('prices.priceColumn')}</TableHeaderCell>
               <TableHeaderCell>{t('materials.haveIt')}</TableHeaderCell>
             </TableRow>
           </TableHead>
           <TableBody>
             {materials.map((material) => {
+              const matched = matchedPrices.find(
+                (entry) => entry.material.key === material.key,
+              );
+              const priceNote = matched?.note ?? null;
               const checkedValue = effectiveChecked[material.key] === true;
               const pendingItem = pendingKeys.has(material.key);
               const checkboxId =
@@ -298,6 +393,8 @@ export function GuideMaterialsPanel({
                           text={material.name}
                           facts={facts}
                           locale={locale}
+                          guideLocale={guideLocale}
+                          units={units}
                           as="span"
                         />
                       </span>
@@ -306,6 +403,8 @@ export function GuideMaterialsPanel({
                           text={material.note}
                           facts={facts}
                           locale={locale}
+                          guideLocale={guideLocale}
+                          units={units}
                           as="span"
                           className="text-xs text-muted"
                         />
@@ -323,6 +422,8 @@ export function GuideMaterialsPanel({
                         text={String(material.quantity ?? '')}
                         facts={facts}
                         locale={locale}
+                        guideLocale={guideLocale}
+                        units={units}
                         as="span"
                       />
                     </Tech>
@@ -334,6 +435,8 @@ export function GuideMaterialsPanel({
                           text={material.unit}
                           facts={facts}
                           locale={locale}
+                          guideLocale={guideLocale}
+                          units={units}
                           as="span"
                         />
                       ) : (
@@ -347,6 +450,8 @@ export function GuideMaterialsPanel({
                         text={material.spec}
                         facts={facts}
                         locale={locale}
+                        guideLocale={guideLocale}
+                        units={units}
                         as="span"
                       />
                     ) : (
@@ -359,12 +464,54 @@ export function GuideMaterialsPanel({
                         text={material.compatibility}
                         facts={facts}
                         locale={locale}
+                        guideLocale={guideLocale}
+                        units={units}
````

Cut off after 3000 of 13866 lines. See the rest with: git show 221796d
