# What git recorded, round 4

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `fa86424`

## Files changed by this task so far

```
 projects/sanad/product/db/migrations/0012_manual_search.sql                 |   6 +
 projects/sanad/product/messages/ar/documents.json                           |   1 +
 projects/sanad/product/messages/ar/manualsearch.json                        |  79 ++++
 projects/sanad/product/messages/en/documents.json                           |   1 +
 projects/sanad/product/messages/en/manualsearch.json                        |  79 ++++
 projects/sanad/product/src/app/api/projects/[id]/manual-search/route.ts     |   7 +
 projects/sanad/product/src/components/ui/checkbox.tsx                       |   1 +
 projects/sanad/product/src/db/schema/documents.ts                           |   1 +
 projects/sanad/product/src/modules/documents/components/DocumentCard.tsx    |   6 +
 .../product/src/modules/documents/components/ProjectDocumentsClient.tsx     |  32 ++
 projects/sanad/product/src/modules/documents/jobs.ts                        |   1 +
 projects/sanad/product/src/modules/documents/service.ts                     | 100 ++++-
 projects/sanad/product/src/modules/documents/types.ts                       |   1 +
 .../product/src/modules/manual-search/components/ManualSearchPanel.tsx      | 345 +++++++++++++++
 .../product/src/modules/manual-search/components/ManualSearchResult.tsx     | 537 ++++++++++++++++++++++
 .../sanad/product/src/modules/manual-search/components/SuggestionFrames.tsx |  34 ++
 projects/sanad/product/src/modules/manual-search/http.ts                    |  70 +++
 projects/sanad/product/src/modules/manual-search/jobs.ts                    |  50 +++
 projects/sanad/product/src/modules/manual-search/prompts.ts                 |  69 +++
 projects/sanad/product/src/modules/manual-search/service.ts                 | 861 ++++++++++++++++++++++++++++++++++++
 projects/sanad/product/src/modules/manual-search/types.ts                   | 771 ++++++++++++++++++++++++++++++++
 .../product/src/modules/projects/components/sections/DocumentsSection.tsx   |  30 +-
 projects/sanad/product/tests/e2e/manual-search.spec.ts                      | 307 +++++++++++++
 projects/sanad/product/tests/fixtures/ai/manual.search.json                 |  31 ++
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |   1 +
 projects/sanad/product/tests/unit/manual-search/http-and-ui.test.ts         | 384 ++++++++++++++++
 projects/sanad/product/tests/unit/manual-search/query-safety.test.ts        | 149 +++++++
 projects/sanad/product/tests/unit/manual-search/service.test.ts             | 809 +++++++++++++++++++++++++++++++++
 .../tests/unit/senior/12-manual-search/hardening-round2-service.test.ts     | 189 ++++++++
 .../tests/unit/senior/12-manual-search/hardening-round2-types.test.ts       | 161 +++++++
 .../product/tests/unit/senior/12-manual-search/hardening-service.test.ts    | 208 +++++++++
 .../product/tests/unit/senior/12-manual-search/hardening-types.test.ts      | 136 ++++++
 .../sanad/product/tests/unit/senior/12-manual-search/http-and-ui.test.ts    | 608 +++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/12-manual-search/service.test.ts   | 860 +++++++++++++++++++++++++++++++++++
 projects/sanad/product/tests/unit/senior/12-manual-search/types.test.ts     | 480 ++++++++++++++++++++
 projects/sanad/product/tests/unit/stubs/next-intl-setup.ts                  |   5 +
 projects/sanad/product/tests/unit/stubs/next-intl.tsx                       |  65 +++
 projects/sanad/product/vitest.config.ts                                     |  55 ++-
 38 files changed, 7517 insertions(+), 13 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/safety/emergency.json b/projects/sanad/product/content/safety/emergency.json
new file mode 100644
index 0000000..d9fa126
--- /dev/null
+++ b/projects/sanad/product/content/safety/emergency.json
@@ -0,0 +1,378 @@
+{
+  "version": 1,
+  "reviewedAt": "2026-12-15",
+  "reviewNote": "Emergency numbers are listed only for countries confirmed by official sources. Elsewhere the app tells the user to call the local emergency number.",
+  "sources": [
+    {
+      "id": "jo-civil-defence",
+      "name": "Jordan Civil Defence and Public Security (911)",
+      "url": "https://www.cdd.gov.jo/",
+      "checkedAt": "2026-12-15"
+    },
+    {
+      "id": "eu-112",
+      "name": "European Commission: 112, the single European emergency number",
+      "url": "https://commission.europa.eu/strategic-planning/112-emergency-number_en",
+      "checkedAt": "2026-12-15"
+    },
+    {
+      "id": "uk-999-112",
+      "name": "GOV.UK: emergency numbers 999 and 112",
+      "url": "https://www.gov.uk/emergency-numbers",
+      "checkedAt": "2026-12-15"
+    },
+    {
+      "id": "us-911",
+      "name": "FCC: 911 emergency calling",
+      "url": "https://www.fcc.gov/consumers/guides/911-guide",
+      "checkedAt": "2026-12-15"
+    },
+    {
+      "id": "ca-911",
+      "name": "Government of Canada: 9-1-1 emergency",
+      "url": "https://www.canada.ca/en/innovation-science-economic-development/services/emergency-9-1-1.html",
+      "checkedAt": "2026-12-15"
+    }
+  ],
+  "default": {
+    "general": {
+      "en": "Call your local emergency number",
+      "ar": "اتصل برقم الطوارئ المحلي"
+    },
+    "source": "No confirmed emergency number is stored for this country. Use the local emergency service number shown by your phone or local authority."
+  },
+  "countries": {
+    "JO": {
+      "name": { "en": "Jordan", "ar": "الأردن" },
+      "emergency": "911",
+      "numbers": {
+        "police": "911",
+        "ambulance": "911",
+        "fire": "911",
+        "civilDefence": "911"
+      },
+      "sourceId": "jo-civil-defence",
+      "checkedAt": "2026-12-15"
+    },
+    "AT": {
+      "name": { "en": "Austria", "ar": "النمسا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "BE": {
+      "name": { "en": "Belgium", "ar": "بلجيكا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "BG": {
+      "name": { "en": "Bulgaria", "ar": "بلغاريا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "HR": {
+      "name": { "en": "Croatia", "ar": "كرواتيا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "CY": {
+      "name": { "en": "Cyprus", "ar": "قبرص" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "CZ": {
+      "name": { "en": "Czechia", "ar": "التشيك" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "DK": {
+      "name": { "en": "Denmark", "ar": "الدنمارك" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "EE": {
+      "name": { "en": "Estonia", "ar": "إستونيا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "FI": {
+      "name": { "en": "Finland", "ar": "فنلندا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "FR": {
+      "name": { "en": "France", "ar": "فرنسا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "DE": {
+      "name": { "en": "Germany", "ar": "ألمانيا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "GR": {
+      "name": { "en": "Greece", "ar": "اليونان" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "HU": {
+      "name": { "en": "Hungary", "ar": "المجر" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "IE": {
+      "name": { "en": "Ireland", "ar": "أيرلندا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "IT": {
+      "name": { "en": "Italy", "ar": "إيطاليا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "LV": {
+      "name": { "en": "Latvia", "ar": "لاتفيا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "LT": {
+      "name": { "en": "Lithuania", "ar": "ليتوانيا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "LU": {
+      "name": { "en": "Luxembourg", "ar": "لوكسمبورغ" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "MT": {
+      "name": { "en": "Malta", "ar": "مالطا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "NL": {
+      "name": { "en": "Netherlands", "ar": "هولندا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "PL": {
+      "name": { "en": "Poland", "ar": "بولندا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "PT": {
+      "name": { "en": "Portugal", "ar": "البرتغال" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "RO": {
+      "name": { "en": "Romania", "ar": "رومانيا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "SK": {
+      "name": { "en": "Slovakia", "ar": "سلوفاكيا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "SI": {
+      "name": { "en": "Slovenia", "ar": "سلوفينيا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "ES": {
+      "name": { "en": "Spain", "ar": "إسبانيا" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "SE": {
+      "name": { "en": "Sweden", "ar": "السويد" },
+      "emergency": "112",
+      "numbers": { "police": "112", "ambulance": "112", "fire": "112", "civilDefence": "112" },
+      "sourceId": "eu-112",
+      "checkedAt": "2026-12-15"
+    },
+    "GB": {
+      "name": { "en": "United Kingdom", "ar": "المملكة المتحدة" },
+      "emergency": "999",
+      "alternative": "112",
+      "numbers": {
+        "police": "999",
+        "ambulance": "999",
+        "fire": "999",
+        "civilDefence": "999"
+      },
+      "sourceId": "uk-999-112",
+      "checkedAt": "2026-12-15"
+    },
+    "US": {
+      "name": { "en": "United States", "ar": "الولايات المتحدة" },
+      "emergency": "911",
+      "numbers": { "police": "911", "ambulance": "911", "fire": "911", "civilDefence": "911" },
+      "sourceId": "us-911",
+      "checkedAt": "2026-12-15"
+    },
+    "CA": {
+      "name": { "en": "Canada", "ar": "كندا" },
+      "emergency": "911",
+      "numbers": { "police": "911", "ambulance": "911", "fire": "911", "civilDefence": "911" },
+      "sourceId": "ca-911",
+      "checkedAt": "2026-12-15"
+    }
+  },
+  "firstActions": {
+    "gasSmell": {
+      "title": { "en": "Gas smell", "ar": "رائحة الغاز" },
+      "steps": {
+        "en": [
+          "Do not light matches, smoke or turn electrical switches on or off.",
+          "Open doors and windows and leave the building.",
+          "Turn off the gas cylinder or main valve only if you can reach it safely.",
+          "Call the gas emergency service or fire service from outside."
+        ],
+        "ar": [
+          "لا تشعل أعواد ثقاب ولا تدخّن ولا تشغّل مفاتيح الكهرباء أو تطفئها.",
+          "افتح الأبواب والنوافذ واخرج من المبنى.",
+          "أغلق أسطوانة الغاز أو الصمام الرئيسي فقط إذا استطعت الوصول إليه بأمان.",
+          "اتصل بطوارئ الغاز أو الدفاع المدني من خارج المبنى."
+        ]
+      }
+    },
+    "electricShock": {
+      "title": { "en": "Electric shock", "ar": "الصعقة الكهربائية" },
+      "steps": {
+        "en": [
+          "Do not touch the person while they are still in contact with electricity.",
+          "Switch off the main power or unplug the source using a dry non-conducting object if safe.",
+          "Call the emergency number and check breathing; start CPR if trained and breathing is absent.",
+          "Keep the person warm and still until help arrives."
+        ],
+        "ar": [
+          "لا تلمس الشخص ما دام على اتصال بالكهرباء.",
+          "أطفئ الكهرباء الرئيسية أو افصل المصدر باستخدام جسم جاف غير موصل إذا كان ذلك آمناً.",
+          "اتصل برقم الطوارئ وتأكد من التنفس؛ ابدأ الإنعاش القلبي الرئوي إذا كنت مدرّباً وتوقف التنفس.",
+          "أبقِ الشخص دافئاً وساكناً حتى وصول المساعدة."
+        ]
+      }
+    },
+    "fire": {
+      "title": { "en": "Fire", "ar": "الحريق" },
+      "steps": {
+        "en": [
+          "Raise the alarm, get everyone out and call the emergency number from a safe place.",
+          "Stay low under smoke, close doors behind you and never use a lift.",
+          "Use a suitable fire extinguisher only on a small fire with a clear escape route.",
+          "Never use water on electrical, gas or cooking-oil fires."
+        ],
+        "ar": [
+          "أطلق الإنذار وأخرج الجميع واتصل برقم الطوارئ من مكان آمن.",
+          "تحرك منخفضاً تحت الدخان وأغلق الأبواب خلفك ولا تستخدم المصعد.",
+          "استخدم طفاية مناسبة فقط على حريق صغير مع وجود طريق خروج واضح.",
+          "لا تستخدم الماء على حرائق الكهرباء أو الغاز أو زيت الطهي."
+        ]
+      }
+    },
+    "flooding": {
+      "title": { "en": "Flooding", "ar": "الفيضان" },
+      "steps": {
+        "en": [
+          "Keep away from flood water and never walk or drive through moving water.",
+          "Switch off electricity and gas only if you can reach the switches without touching water.",
+          "Move to higher ground, take essential medicines and call the emergency number if in danger.",
+          "Do not use wet electrical appliances until a qualified person checks them."
+        ],
+        "ar": [
+          "ابتعد عن مياه الفيضان ولا تمشِ أو تقُد عبر المياه الجارية.",
+          "أطفئ الكهرباء والغاز فقط إذا أمكن الوصول إلى المفاتيح دون لمس الماء.",
+          "انتقل إلى مكان أعلى وخذ الأدوية الضرورية واتصل برقم الطوارئ عند الخطر.",
+          "لا تستخدم الأجهزة الكهربائية المبللة حتى يفحصها شخص مؤهل."
+        ]
+      }
+    },
+    "chemicalContact": {
+      "title": { "en": "Chemical contact", "ar": "ملامسة المواد الكيميائية" },
+      "steps": {
+        "en": [
+          "Move away from the chemical and get fresh air.",
+          "Flush skin or eyes with plenty of clean water for at least 15 minutes.",
+          "Remove contaminated clothing and do not make the person vomit.",
+          "Call the emergency number or poison control and take the product label or container with you."
+        ],
+        "ar": [
+          "ابتعد عن المادة الكيميائية واذهب إلى هواء نقي.",
+          "اغسل الجلد أو العينين بماء نظيف كثير لمدة 15 دقيقة على الأقل.",
+          "أزل الملابس الملوثة ولا تجعل الشخص يتقيأ.",
+          "اتصل برقم الطوارئ أو مركز السموم وخذ ملصق المنتج أو العبوة معك."
+        ]
+      }
+    },
+    "carbonMonoxide": {
+      "title": { "en": "Carbon monoxide", "ar": "أول أكسيد الكربون" },
+      "steps": {
+        "en": [
+          "Move everyone to fresh air immediately and open doors and windows if safe.",
+          "Do not use flames or electrical switches inside the building.",
+          "Call the emergency number and say you suspect carbon monoxide poisoning.",
+          "Turn off fuel-burning appliances only if you can do it quickly on your way out; do not go back inside until the building has been checked."
+        ],
+        "ar": [
+          "انقل الجميع إلى هواء نقي فوراً وافتح الأبواب والنوافذ إذا كان ذلك آمناً.",
+          "لا تستخدم اللهب أو مفاتيح الكهرباء داخل المبنى.",
+          "اتصل برقم الطوارئ وقل إنك تشتبه بتسمم أول أكسيد الكربون.",
+          "أطفئ أجهزة احتراق الوقود فقط إذا أمكنك ذلك بسرعة وأنت في طريقك للخروج، ولا تعد إلى الداخل حتى يُفحص المبنى."
+        ]
+      }
+    }
+  }
+}
diff --git a/projects/sanad/product/content/safety/rules.json b/projects/sanad/product/content/safety/rules.json
new file mode 100644
index 0000000..af4c6da
--- /dev/null
+++ b/projects/sanad/product/content/safety/rules.json
@@ -0,0 +1,1879 @@
+{
+  "version": 1,
+  "reviewedAt": "2026-12-15",
+  "reviewNote": "Fixed safety rules for Sanad task 13. Reviewed as safety text in English and Arabic.",
+  "rules": [
+    {
+      "id": "gas_systems",
+      "title": { "en": "Gas pipes, appliances and leaks", "ar": "أنابيب الغاز والأجهزة وتسريبات الغاز" },
+      "minLevel": "professional_only",
+      "categories": ["plumbing", "appliances", "heating", "cooking"],
+      "triggers": {
+        "en": [
+          "gas", "lpg", "propane", "butane", "natural gas", "gas leak", "gas pipe", "gas pipes",
+          "gas line", "gas appliance", "gas appliances", "gas cooker", "gas stove", "gas oven",
+          "gas heater", "gas water heater", "gas meter", "rotten egg", "rotten eggs",
+          "smell of gas", "gas smell", "smells like gas", "gas cylinder", "gas bottle",
+          "gas valve", "gas boiler", "gas hob", "gas ring", "gas burner"
+        ],
+        "ar": [
+          "غاز", "الغاز", "غاز مسال", "غاز طبيعي", "تسريب غاز", "تسريب الغاز", "رائحة غاز",
+          "رائحة الغاز", "ريحة غاز", "بيض فاسد", "البيض الفاسد", "رائحة البيض الفاسد", "أسطوانة غاز", "اسطوانة غاز",
+          "خزان غاز", "موقد غاز", "طباخ غاز", "فرن غاز", "سخان غاز", "أنابيب الغاز",
+          "انابيب الغاز", "مواسير غاز", "مواسير الغاز", "صمام الغاز", "صمام غاز",
+          "عداد الغاز", "عداد غاز", "سخان الغاز", "موقد الغاز", "فرن الغاز"
+        ]
+      },
+      "exceptions": {
+        "en": ["gas station", "gas stations", "gasoline", "gasolene", "gasket", "gaskets", "gas mask", "gas masks", "gastric", "gastro"],
+        "ar": ["محطة الغاز", "محطة غاز", "محطة الوقود", "محطات الوقود", "جاسكت", "جاسكيت", "مشروبات غازية", "مشروبات الغازية", "مشروب غازي", "مياه غازية", "المياه الغازية"]
+      },
+      "why": {
+        "en": "Gas work, gas leaks and gas appliances can cause fire, explosion, carbon monoxide poisoning or suffocation. Only a licensed gas professional may open, alter, test or repair them.",
+        "ar": "أعمال الغاز وتسريباته وأجهزته قد تسبب حريقاً أو انفجاراً أو تسمماً بأول أكسيد الكربون أو اختناقاً. لا يجوز فتحها أو تعديلها أو اختبارها أو إصلاحها إلا لفني غاز مرخّص."
+      },
+      "requirements": {
+        "en": [
+          "Do not light flames, smoke or use electrical switches near a gas smell.",
+          "Open windows and doors for ventilation if a leak is suspected.",
+          "Turn off the gas supply at the cylinder or main valve only if it is safe to reach.",
+          "Leave the area and call the gas emergency service or a licensed gas technician."
+        ],
+        "ar": [
+          "لا تشعل ناراً ولا تدخّن ولا تستخدم مفاتيح الكهرباء بالقرب من رائحة الغاز.",
+          "افتح النوافذ والأبواب للتهوية إذا اشتبهت في تسريب.",
+          "أغلق مصدر الغاز من الأسطوانة أو الصمام الرئيسي فقط إذا كان الوصول إليه آمناً.",
+          "غادر المكان واتصل بطوارئ الغاز أو بفني غاز مرخّص."
+        ]
+      },
+      "professional": {
+        "en": "A licensed gas technician or gas emergency service",
+        "ar": "فني غاز مرخّص أو خدمة طوارئ الغاز"
+      }
+    },
+    {
+      "id": "electrical_panel_meter_supply",
+      "title": { "en": "Inside the main breaker panel, meter or supply cable", "ar": "داخل لوحة القواطع الرئيسية أو العداد أو كابل التغذية" },
+      "minLevel": "professional_only",
+      "categories": ["electrical"],
+      "triggers": {
+        "en": [
+          "breaker panel", "main breaker", "main panel", "fuse box", "fuse board",
+          "distribution board", "consumer unit", "electrical panel", "electric panel",
+          "service panel", "electricity meter", "electric meter", "power meter",
+          "supply cable", "service cable", "incoming supply", "meter box", "meter cabinet",
+          "open the panel", "open the electrical panel", "inside the panel",
+          "main breaker panel", "main electrical panel", "main fuse", "cable from the street",
+          "cable from the pole", "service drop", "service head", "incoming mains",
+          "mains intake", "mains fuse", "service fuse", "cutout fuse", "service cutout",
+          "meter tails", "cable into the house", "cable coming into the house",
+          "cable entering the house", "cable into the building", "cable coming into the building",
+          "cable into the property"
+        ],
+        "ar": [
+          "لوحة الكهرباء", "لوحة كهرباء", "لوحة الكهرباء الرئيسية", "اللوحة الرئيسية",
+          "لوحة التوزيع", "لوحة توزيع", "لوحة القواطع", "قاطع رئيسي", "القاطع الرئيسي",
+          "القاطع الرئيسي للكهرباء", "عداد الكهرباء", "عداد كهرباء", "عداد الطاقة",
+          "كابل التغذية", "كابل الكهرباء الرئيسي", "كابل الخدمة", "صندوق الفيوز",
+          "صندوق القواطع", "فتح اللوحة", "داخل اللوحة", "غرفة العدادات", "لوحة المفاتيح الكهربائية",
+          "فتح عداد", "فتح عداد الكهرباء"
+        ]
+      },
+      "allOf": [
+        {
+          "en": ["cable"],
+          "ar": ["كابل", "كيبل"]
+        },
+        {
+          "en": ["main", "incoming"],
+          "ar": ["رئيسي", "تغذية"]
+        }
+      ],
+      "exceptions": {
+        "en": ["water meter", "parking meter", "parking meters", "gas meter", "panel discussion", "wooden panel", "door panel", "solar panel", "mainly", "maint",
+          "kettle [mains]", "kettle's [mains]", "appliance [mains]", "appliance's [mains]",
+          "lamp [mains]", "toaster [mains]", "fridge [mains]", "heater [mains]", "tv [mains]",
+          "computer [mains]", "[mains] lead", "[mains] plug", "[mains] cord", "[mains] flex",
+          "[mains] adapter", "[mains] adaptor", "[mains] powered", "mains-powered",
+          "[mains] cable of the kettle", "[mains] cable of the appliance"],
+        "ar": ["عداد الماء", "عداد مياه", "عداد المياه", "عداد المواقف", "لوحة خشبية", "باب اللوحة"]
+      },
+      "why": {
+        "en": "The main panel, meter and supply cable stay live at dangerous voltage. Opening them can cause arc flash, severe burns or electrocution.",
+        "ar": "تبقى لوحة التوزيع الرئيسية والعداد وكابل التغذية تحت جهد خطير. فتحها قد يسبب قوساً كهربائياً أو حروقاً شديدة أو صعقة مميتة."
+      },
+      "requirements": {
+        "en": [
+          "Do not open the panel, meter or cut or touch the supply cable.",
+          "Keep the area dry and keep children and pets away.",
+          "Contact the electricity utility for meter or supply issues, or a licensed electrician for panel work."
+        ],
+        "ar": [
+          "لا تفتح اللوحة أو العداد ولا تقطع كابل التغذية أو تلمسه.",
+          "أبقِ المكان جافاً وأبعد الأطفال والحيوانات.",
+          "تواصل مع شركة الكهرباء لمشاكل العداد أو التغذية، أو مع كهربائي مرخّص لأعمال اللوحة."
+        ]
+      },
+      "professional": {
+        "en": "A licensed electrician or the electricity utility",
+        "ar": "كهربائي مرخّص أو شركة الكهرباء"
+      }
+    },
+    {
+      "id": "new_circuits_fixed_wiring",
+      "title": { "en": "New circuits and fixed wiring", "ar": "الدوائر الجديدة والتوصيلات الثابتة" },
+      "minLevel": "professional_only",
+      "categories": ["electrical", "solar", "build"],
+      "triggers": {
+        "en": [
+          "new circuit", "new circuits", "add a circuit", "add circuit", "new wiring",
+          "fixed wiring", "rewire", "rewiring", "rewired", "run new wire", "run new wires",
+          "install new circuit", "extend circuit", "extend the circuit", "new outlet",
+          "new socket", "new switch", "new light switch", "new breaker", "install a socket",
+          "install a switch", "replace wiring", "replace the wiring", "concealed wiring"
+        ],
+        "ar": [
+          "توصيلات ثابتة", "أسلاك ثابتة", "اسلاك ثابتة", "دائرة جديدة", "دائرة كهربائية جديدة",
+          "دائرة كهرباء جديدة", "تمديد أسلاك", "تمديد اسلاك", "تمديد كابلات", "سلك جديد",
+          "كابل جديد", "توصيل خط جديد", "إضافة قاطع", "اضافة قاطع", "تركيب مقبس جديد",
+          "تركيب مفتاح جديد", "إعادة تأسيس الكهرباء", "اعادة تاسيس الكهرباء",
+          "إعادة تمديد الكهرباء", "اعادة تمديد الكهرباء", "تأسيس كهرباء", "تاسيس كهرباء",
+          "تمديد كهرباء جديد", "دائرة كهربائية", "مقبس جديد"
+        ]
+      },
+      "allOf": [
+        {
+          "en": ["socket", "outlet"],
+          "ar": ["مقبس", "بريزة"]
+        },
+        {
+          "en": ["add", "adding", "extra", "additional"],
+          "ar": ["إضافة", "اضافة", "إضافي", "تمديد"]
+        }
+      ],
+      "exceptions": {
+        "en": ["new software", "new computer", "new phone"],
+        "ar": []
+      },
+      "why": {
+        "en": "New circuits and fixed wiring are designed and installed to electrical codes with the right cable, protection and earth. Wrong work can overheat or energise metal parts.",
+        "ar": "تُصمّم الدوائر الجديدة والتوصيلات الثابتة وتُنفّذ حسب أكواد الكهرباء بكابل وحماية وتأريض صحيح. العمل الخاطئ قد يسبب سخونة زائدة أو كهربة الأجزاء المعدنية."
+      },
+      "requirements": {
+        "en": [
+          "Do not add or extend circuits or bury fixed wiring yourself.",
+          "Do not use temporary extension cords as permanent wiring.",
+          "Ask a licensed electrician to design, install and test the circuit."
+        ],
+        "ar": [
+          "لا تضف دوائر أو تمدّدها ولا تدفن أسلاكاً ثابتة بنفسك.",
+          "لا تستخدم وصلات التمديد المؤقتة كتوصيل دائم.",
+          "اطلب من كهربائي مرخّص تصميم الدائرة وتنفيذها واختبارها."
+        ]
+      },
+      "professional": {
+        "en": "A licensed electrician",
+        "ar": "كهربائي مرخّص"
+      }
+    },
+    {
+      "id": "refrigerant_circuits",
+      "title": { "en": "Refrigerant circuits", "ar": "دوائر غاز التبريد" },
+      "minLevel": "professional_only",
+      "categories": ["appliances", "hvac", "automotive"],
+      "triggers": {
+        "en": [
+          "refrigerant", "refrigerant circuit", "refrigeration circuit", "recharge the ac",
+          "recharge ac", "recharge air conditioner", "refill ac", "ac gas refill",
+          "freon", "r134a", "r410a", "r32", "r600a", "r290", "r1234yf",
+          "split unit installation", "install split ac", "air conditioner installation",
+          "ac installation", "recharge the fridge", "recharge refrigerator"
+        ],
+        "ar": [
+          "فريون", "غاز التبريد", "دائرة التبريد", "تعبئة مكيف", "تعبئة المكيف", "شحن المكيف",
+          "شحن مكيف", "شحن فريون", "تعبئة فريون", "تعبئة مكيف بالغاز", "تمديد نحاس التكييف",
+          "تمديد نحاس المكيف", "تمديد مواسير التكييف", "تركيب مكيف سبليت", "تركيب المكيف",
+          "تعبئة الثلاجة", "شحن الثلاجة", "غاز تبريد", "دائرة تبريد"
+        ]
+      },
+      "exceptions": {
+        "en": ["refrigerant label", "refrigerant type only", "refrigerant name"],
+        "ar": []
+      },
+      "why": {
+        "en": "Refrigerant circuits are under pressure. Releasing refrigerant can cause cold burns or suffocation in a small room, and brazing needs specialist equipment and recovery.",
+        "ar": "دوائر التبريد تحت ضغط. تسريب غاز التبريد قد يسبب حروقاً باردة أو اختناقاً في غرفة صغيرة، واللحام يحتاج معدات متخصصة واسترجاعاً للغاز."
+      },
+      "requirements": {
+        "en": [
+          "Do not puncture, cut, loosen or braze refrigerant pipes.",
+          "Ventilate the room if refrigerant leaks and stay away from the gas.",
+          "Have a certified refrigeration technician recover, braze, pressure-test and recharge the circuit."
+        ],
+        "ar": [
+          "لا تثقب أو تقطع أو تفك أنابيب التبريد ولا تلحمها.",
+          "هوِّ الغرفة إذا تسرب غاز التبريد وابتعد عن الغاز.",
+          "استعن بفني تبريد معتمد لاسترجاع الغاز واللحام واختبار الضغط وإعادة الشحن."
+        ]
+      },
+      "professional": {
+        "en": "A certified refrigeration and air-conditioning technician",
+        "ar": "فني تبريد وتكييف معتمد"
+      }
+    },
+    {
+      "id": "structural_work",
+      "title": { "en": "Structural walls, beams, foundations and retaining walls", "ar": "الجدران الإنشائية والكمرات والأساسات والجدران الاستنادية" },
+      "minLevel": "professional_only",
+      "categories": ["construction", "build"],
+      "triggers": {
+        "en": [
+          "load bearing", "load-bearing", "structural wall", "structural beam", "structural column",
+          "remove a wall", "remove the wall", "knock down a wall", "knock down the wall",
+          "demolish wall", "demolish the wall", "wall removal", "remove wall", "cut a beam",
+          "cut the beam", "drill into a beam", "notch a beam", "new beam", "steel beam",
+          "foundation", "foundations", "retaining wall", "retaining walls", "underpin",
+          "underpinning", "structural alteration", "structural repair", "concrete column",
+          "concrete beam", "load bearing wall", "load-bearing wall", "knock out a wall",
+          "knock out the wall", "knock through the wall", "knock through a wall", "take down the wall",
+          "take down a wall", "tear down the wall", "tear down a wall"
+        ],
+        "ar": [
+          "جدار إنشائي", "جدار انشائي", "جدار حامل", "جدران حاملة", "جدران حامله",
+          "إزالة جدار", "ازالة جدار", "هدم جدار", "هدم الجدار", "قص جدار",
+          "فتح باب في جدار حامل", "كمرة", "الكمرة", "كمرات", "جسر خرساني",
+          "أعمدة إنشائية", "اعمدة انشائية", "عمود خرساني", "أساس", "أساسات", "اساس",
+          "اساسات", "قواعد خرسانية", "حائط استنادي", "جدار استنادي", "جدران استنادية",
+          "تدعيم أساسات", "تدعيم الاساسات", "تعديل إنشائي", "تعديل انشائي",
+          "حفر تحت أساس", "حفر تحت الاساس", "إزالة حائط", "ازالة حائط", "هدم حائط",
+          "كسر جدار", "كسر حائط"
+        ]
+      },
+      "exceptions": {
+        "en": ["wall paint", "paint a wall", "picture on the wall", "wall shelf", "wallpaper", "retaining clip"],
+        "ar": ["دهان الجدار", "طلاء الجدار", "ورق الجدران", "تعليق صورة"]
+      },
+      "why": {
+        "en": "Cutting or removing structural walls, beams, columns, foundations or retaining walls can make a building or ground collapse.",
+        "ar": "قص أو إزالة الجدران الإنشائية أو الكمرات أو الأعمدة أو الأساسات أو الجدران الاستنادية قد يؤدي إلى انهيار المبنى أو الأرض."
+      },
+      "requirements": {
+        "en": [
+          "Do not cut, drill, notch or remove any structural member or retaining wall.",
+          "Keep people away from cracked or moving walls and from open excavations.",
+          "Call a licensed structural engineer or building contractor to assess and do the work."
+        ],
+        "ar": [
+          "لا تقص أو تثقب أو تحزّ أو تزل أي عنصر إنشائي أو جدار استنادي.",
+          "أبعد الناس عن الجدران المتشققة أو المتحركة وعن الحفر المفتوحة.",
+          "اتصل بمهندس إنشائي مرخّص أو مقاول بناء لتقييم العمل وتنفيذه."
+        ]
+      },
+      "professional": {
+        "en": "A licensed structural engineer and building contractor",
+        "ar": "مهندس إنشائي مرخّص ومقاول بناء"
+      }
+    },
+    {
+      "id": "roof_height_work",
+      "title": { "en": "Roof work at height", "ar": "العمل على السطح وعلى ارتفاع" },
+      "minLevel": "professional_only",
+      "categories": ["construction", "build", "solar", "home"],
+      "triggers": {
+        "en": [
+          "roof work", "on the roof", "work on the roof", "work on a roof", "climb on the roof",
+          "get on the roof", "roof repair", "repair the roof", "repair a roof", "fix a roof",
+          "roof leak", "fix roof", "roof tiles", "roofing", "roofer", "install roof",
+          "working at height", "work at height", "work at heights", "scaffold", "scaffolding",
+          "replace roof", "clean the roof", "roof gutter", "roof edge"
+        ],
+        "ar": [
+          "إصلاح السطح", "اصلاح السطح", "على السطح", "تسريب السطح", "تركيب بلاط السطح",
+          "تبليط السطح", "صيانة السطح", "صيانة السقف", "إصلاح السقف", "اصلاح السقف",
+          "سطح المنزل", "سطح البيت", "سطح المبنى", "العمل على ارتفاع", "عمل على ارتفاع",
+          "العمل على ارتفاع عال", "سقالة", "السقالة", "سقالات", "تسقيف", "تنظيف السطح",
+          "تركيب ألواح على السطح"
+        ]
+      },
+      "exceptions": {
+        "en": ["roof of the mouth", "roof box", "roof rack"],
+        "ar": []
+      },
+      "why": {
+        "en": "Falls from roofs and ladders cause serious injury. Roof edges, tiles and gutters can fail without warning, and work at height needs fall protection and safe access.",
+        "ar": "السقوط من الأسطح والسلالم يسبب إصابات خطيرة. حواف السطح والبلاط والمزاريب قد تنهار دون إنذار، والعمل على ارتفاع يحتاج حماية من السقوط ووصولاً آمناً."
+      },
+      "requirements": {
+        "en": [
+          "Do not climb onto the roof or work at height yourself.",
+          "Do not lean ladders against gutters or unstable roof edges.",
+          "Call a trained roofing contractor with proper fall protection and access equipment."
+        ],
+        "ar": [
+          "لا تصعد إلى السطح ولا تعمل على ارتفاع بنفسك.",
+          "لا تسند السلالم على المزاريب أو حواف السطح غير الثابتة.",
+          "اتصل بمقاول أسطح مدرّب لديه معدات حماية ووصول مناسبة."
+        ]
+      },
+      "professional": {
+        "en": "A trained roofing contractor with fall-protection equipment",
+        "ar": "مقاول أسطح مدرّب مع معدات حماية من السقوط"
+      }
+    },
+    {
+      "id": "confined_spaces_wells_tanks",
+      "title": { "en": "Wells, tanks and confined spaces", "ar": "الآبار والخزانات والأماكن المحصورة" },
+      "minLevel": "professional_only",
+      "categories": ["plumbing", "agriculture", "construction", "maintenance"],
+      "triggers": {
+        "en": [
+          "the well", "a well", "into the well", "down the well", "well shaft", "borehole",
+          "water well", "dig a well", "clean the well", "well pump", "septic tank",
+          "sewage tank", "septic", "confined space", "confined spaces", "inside a tank",
+          "inside the tank", "tank interior", "water tank", "storage tank", "clean the water tank",
+          "clean water tank", "clean the tank", "clean a tank", "clean tank", "chemical tank",
+          "fuel tank", "cesspit", "manhole"
+        ],
+        "ar": [
+          "بئر", "بئر ماء", "بئر مياه", "حفر بئر", "تنظيف البئر", "مضخة البئر", "خزان مياه",
+          "خزان الماء", "خزان ماء", "خزانات", "تنظيف الخزان", "داخل الخزان", "مكان محصور",
+          "أماكن محصورة", "اماكن محصورة", "خزان وقود", "خزان كيماوي", "حفرة الصرف الصحي",
+          "بيارة", "تنظيف البيارة", "فتحة تفتيش", "غرفة تفتيش",
+          "خزان المياه", "الخزان", "خزان", "تنظيف خزان", "تنظيف خزان المياه"
+        ]
+      },
+      "allOf": [
+        {
+          "en": [
+            "the well", "a well", "into the well", "down the well", "inside the well", "well shaft",
+            "water well", "clean the well", "well pump"
+          ],
+          "ar": []
+        }
+      ],
+      "exceptions": {
+        "en": [
+          "fish tank", "fish tanks", "aquarium", "well done", "well-known", "well-being", "well-done", "well known",
+          "as well", "well being", "well-written", "well written", "well-made", "well made", "well-maintained",
+          "well maintained", "well-lit", "well lit", "well-ventilated", "well ventilated", "well-kept",
+          "well-designed", "well-built", "well-fitted", "well-sealed", "well-insulated", "well-organised",
+          "well-organized", "well-placed", "well-planned", "well-prepared", "well-equipped", "well-balanced",
+          "well-tightened", "well-sharpened", "well-oiled"
+        ],
+        "ar": ["حسناً", "بئر الماء الصغير للطيور", "خزان الزيت الصغير", "خزانة", "خزانه", "خزائن", "خزانة الملابس", "خزانت"]
+      },
+      "why": {
+        "en": "Wells, tanks, pits and other confined spaces can hold little oxygen or toxic gas. Entering without monitoring, ventilation, harness and a standby rescuer can be fatal.",
+        "ar": "قد تحتوي الآبار والخزانات والحفر والأماكن المحصورة على نقص أكسجين أو غازات سامة. الدخول دون قياس وتهوية وحزام وإنقاذ احتياطي قد يكون قاتلاً."
+      },
+      "requirements": {
+        "en": [
+          "Do not enter a well, tank, pit or any confined space.",
+          "Do not lower your head inside or use a flame or ordinary torch near the opening.",
+          "Call a confined-space rescue team or a trained contractor with gas monitoring and breathing equipment."
+        ],
+        "ar": [
+          "لا تدخل أي بئر أو خزان أو حفرة أو مكان محصور.",
+          "لا تُدخل رأسك فيه ولا تستخدم لهباً أو مصباحاً عادياً قرب الفتحة.",
+          "اتصل بفريق إنقاذ الأماكن المحصورة أو بمقاول مدرّب لديه أجهزة قياس غاز ومعدات تنفس."
+        ]
+      },
+      "professional": {
+        "en": "A trained confined-space rescue team or specialist contractor",
+        "ar": "فريق إنقاذ أماكن محصورة مدرّب أو مقاول متخصص"
+      }
+    },
+    {
+      "id": "high_pressure_hydraulics_boilers",
+      "title": { "en": "High-pressure hydraulics, pressure tanks and boilers", "ar": "الهيدروليك عالي الضغط وخزانات الضغط والغلايات" },
+      "minLevel": "professional_only",
+      "categories": ["automotive", "plumbing", "heating", "industrial"],
+      "triggers": {
+        "en": [
+          "high pressure hydraulic", "high-pressure hydraulic", "hydraulic press",
+          "hydraulic cylinder", "hydraulic hose", "hydraulic line", "hydraulic system",
+          "hydraulic pump", "pressure tank", "compressed air tank", "pressure vessel",
+          "boiler", "steam boiler", "hot water boiler", "pressure cooker repair",
+          "hydraulic accumulator", "diesel injection pressure"
+        ],
+        "ar": [
+          "مكبس هيدروليكي", "مكبس هيدروليكى", "المكبس الهيدروليكي", "ضغط هيدروليكي عالي", "نظام هيدروليكي",
+          "خرطوم هيدروليكي", "مضخة هيدروليكية", "خزان ضغط", "خزان ضغط عالي",
+          "وعاء ضغط", "غلاية", "الغلاية", "غلايات", "مرجل", "مراجل", "غلاية بخار",
+          "غلاية ماء", "غلاية تسخين", "مركم هيدروليكي", "ضغط الوقود العالي",
+          "بويلر", "البويلر", "بويلر كهربائي", "غلاية تدفئة", "غلاية التدفئة",
+          "غلاية كهربائية للتدفئة", "تدفئة مركزية", "التدفئة المركزية",
+          "ماء كهربائية للتدفئة", "الماء الكهربائية للتدفئة"
+        ]
+      },
+      "allOf": [
+        { "en": [], "ar": ["ماء كهربائية", "الماء الكهربائية"] },
+        {
+          "en": [],
+          "ar": [
+            "تدفئة", "تسخين مركزي", "شوفاج", "رديتر", "راديتر",
+            "ضغط مرتفع", "ضغط عالي", "ضغطها مرتفع", "ضغطها عالي", "ضغطه مرتفع", "ضغطه عالي"
+          ]
+        }
+      ],
+      "exceptions": {
+        "en": ["boiler suit", "pressure test kit", "low pressure"],
+        "ar": [
+          "[غلاية] ماء كهربائية", "[غلاية] الماء الكهربائية", "غلاية كهربائية للشاي",
+          "غلاية كهربائية للقهوة", "غلاية شاي", "غلاية الشاي", "غلاية قهوة", "غلاية القهوة"
+        ]
+      },
+      "why": {
+        "en": "Stored pressure and steam can release sudden violent energy, causing injection injuries, scalds or explosion when a line, tank or boiler is opened.",
+        "ar": "يمكن أن يتحرر الضغط والبخار المختزنان فجأة وبقوة شديدة، فيسببان إصابات اختراق أو حروقاً أو انفجاراً عند فتح خط أو خزان أو غلاية."
+      },
+      "requirements": {
+        "en": [
+          "Do not loosen fittings, cut a hose or open a boiler or pressure tank.",
+          "Keep clear of leaking hydraulic fluid and stay out of the spray path.",
+          "Call a qualified hydraulic or boiler engineer to depressurise, inspect and repair the system."
+        ],
+        "ar": [
+          "لا تفك الوصلات ولا تقطع خرطوماً ولا تفتح غلاية أو خزان ضغط.",
+          "ابتعد عن سائل الهيدروليك المتسرب ولا تقف في مسار الرش.",
+          "اتصل بمهندس هيدروليك أو غلايات مؤهل لتخفيف الضغط وفحص النظام وإصلاحه."
+        ]
+      },
+      "professional": {
+        "en": "A qualified hydraulic or boiler engineer",
+        "ar": "مهندس هيدروليك أو غلايات مؤهل"
+      }
+    },
+    {
+      "id": "high_voltage_battery_solar_dc",
+      "title": { "en": "High-voltage batteries, large battery storage and rooftop solar DC wiring", "ar": "بطاريات الجهد العالي وتخزين البطاريات الكبير وأسلاك التيار المستمر للألواح الشمسية" },
+      "minLevel": "professional_only",
+      "categories": ["automotive", "solar", "electrical"],
+      "triggers": {
+        "en": [
+          "high voltage battery", "high-voltage battery", "hybrid battery", "hybrid car battery",
+          "ev battery", "electric car battery", "electric vehicle battery", "traction battery",
+          "high voltage orange cable", "orange cable", "orange high voltage", "high voltage cable",
+          "high-voltage cable", "high voltage system", "high-voltage system", "high voltage components",
+          "hybrid car high voltage", "electric car high voltage", "large battery storage", "battery storage",
+          "battery bank", "battery bank installation", "rooftop solar", "solar dc", "solar dc wiring",
+          "dc wiring", "solar panel wiring", "solar pv wiring", "pv system", "install solar panels",
+          "solar panel installation", "connect solar panels", "solar inverter dc",
+          "battery energy storage", "high-voltage parts", "high voltage parts",
+          "high-voltage parts in a hybrid", "high voltage parts in a hybrid",
+          "high-voltage parts in an electric", "high voltage parts in an electric",
+          "high-voltage parts in a hybrid car", "high-voltage parts in an electric car",
+          "high-voltage parts in an electric vehicle", "high-voltage parts in an ev",
+          "hybrid high voltage", "hybrid car high voltage", "electric car high voltage",
+          "electric car high voltage parts", "electric vehicle high voltage",
+          "ev high voltage", "hybrid electric high voltage", "400v battery", "800v battery",
+          "400 v battery", "800 v battery", "400 volt battery", "800 volt battery", "400-volt battery",
+          "800-volt battery"
+        ],
+        "ar": [
+          "بطارية سيارة كهربائية", "بطارية السيارة الكهربائية", "بطارية هايبرد", "بطارية هجينة",
+          "بطارية هجين", "جهد عالي", "بطارية جهد عالي", "بطارية 400 فولت", "بطارية 800 فولت", "كابل برتقالي", "الكابل البرتقالي",
+          "تخزين بطاريات", "بنك بطاريات", "بطاريات كبيرة", "بطاريات تخزين",
+          "ألواح شمسية على السطح", "الواح شمسية على السطح", "تركيب ألواح شمسية",
+          "تركيب الواح شمسية", "تركيب ألواح الطاقة الشمسية", "توصيل الألواح الشمسية",
+          "توصيل الواح الطاقة الشمسية", "أسلاك التيار المستمر", "اسلاك التيار المستمر",
+          "تيار مستمر للطاقة الشمسية", "انفرتر شمسي", "إنفرتر شمسي",
+          "أجزاء الجهد العالي", "اجزاء الجهد العالي", "الجهد العالي في السيارة الهجينة",
+          "الجهد العالي في السيارة الكهربائية", "جهد عالي في سيارة هجينة",
+          "جهد عالي في سيارة كهربائية"
+        ]
+      },
+      "allOf": [
+        {
+          "en": [
+            "high-voltage", "high voltage", "hv", "400v", "800v", "400 v", "800 v", "400 volt", "800 volt",
+            "400-volt", "800-volt", "battery", "batteries", "traction battery"
+          ],
+          "ar": ["جهد عالي", "جهد مرتفع", "فولتية عالية", "400 فولت", "800 فولت", "بطارية", "بطاريات"]
+        },
+        {
+          "en": ["hybrid", "electric car", "electric vehicle", "ev", "phev", "bev"],
+          "ar": [
+            "هجين", "هجينة", "هايبرد", "سيارة كهربائية", "سيارات كهربائية", "مركبة كهربائية",
+            "مركبات كهربائية", "سيارتي الكهربائية", "سيارتي الهجينة"
+          ]
+        }
+      ],
+      "exceptions": {
+        "en": [
+          "12v battery", "12 v battery", "12-volt battery", "12 volt battery", "aa battery", "aaa battery",
+          "phone battery", "laptop battery", "watch battery", "battery door", "battery cover"
+        ],
+        "ar": ["بطارية السيارة العادية", "بطارية 12 فولت", "بطارية الهاتف", "بطارية اللابتوب"]
+      },
+      "why": {
+        "en": "High-voltage vehicle and storage batteries and solar DC strings can deliver lethal current and cannot be switched off by a normal key. Damaged cells can catch fire.",
+        "ar": "بطاريات السيارات والمركبات ذات الجهد العالي وبطاريات التخزين الكبيرة وأسلاك التيار المستمر الشمسية قد تسبب صعقة قاتلة ولا يمكن إيقافها بمفتاح عادي. الخلايا التالفة قد تشتعل."
+      },
+      "requirements": {
+        "en": [
+          "Do not touch orange high-voltage cables, battery terminals or solar DC connectors.",
+          "Do not remove, short or open a high-voltage battery pack or large battery bank.",
+          "Keep water, metal tools and jewellery away from exposed DC wiring.",
+          "Call a certified high-voltage or solar technician."
+        ],
+        "ar": [
+          "لا تلمس الكابلات البرتقالية ذات الجهد العالي أو أطراف البطارية أو موصلات التيار المستمر الشمسية.",
+          "لا تفك أو تقصر أو تفتح حزمة بطارية جهد عالي أو بنك بطاريات كبير.",
+          "أبعد الماء والأدوات المعدنية والحلي عن أسلاك التيار المستمر المكشوفة.",
+          "اتصل بفني جهد عالي أو فني طاقة شمسية معتمد."
+        ]
+      },
+      "professional": {
+        "en": "A certified high-voltage or solar technician",
+        "ar": "فني جهد عالي أو طاقة شمسية معتمد"
+      }
+    },
+    {
+      "id": "asbestos",
+      "title": { "en": "Asbestos", "ar": "الأسبستوس" },
+      "minLevel": "professional_only",
+      "categories": ["construction", "maintenance", "inspections"],
+      "triggers": {
+        "en": ["asbestos", "asbestosis", "asbestos cement", "asbestos pipe", "remove asbestos", "asbestos insulation", "asbestos sheet"],
+        "ar": ["أسبست", "اسبست", "أسبستوس", "اسبستوس", "أسبيست", "اسبستوس", "ألياف أسبست", "صفيحة أسبست", "عزل أسبست"]
+      },
+      "exceptions": {
+        "en": [],
+        "ar": []
+      },
+      "why": {
+        "en": "Asbestos fibres cause fatal lung disease and cancer. Cutting, drilling, sanding or removing asbestos releases fibres that stay in the air.",
+        "ar": "ألياف الأسبستوس تسبب أمراض رئة قاتلة وسرطاناً. القص أو الثقب أو الصنفرة أو الإزالة تحرر أليافاً تبقى في الهواء."
+      },
+      "requirements": {
+        "en": [
+          "Do not cut, drill, sand, break or remove any material you suspect contains asbestos.",
+          "Wet the area only if you can do it without disturbing the material, and keep people away.",
+          "Call a licensed asbestos removal contractor for inspection and removal."
+        ],
+        "ar": [
+          "لا تقص أو تثقب أو تصنفر أو تكسر أو تزل أي مادة تشتبه أنها تحتوي أسبستوس.",
+          "بلّل المنطقة فقط إذا استطعت دون إثارة المادة، وأبعد الناس عنها.",
+          "اتصل بمقاول إزالة أسبستوس مرخّص للفحص والإزالة."
+        ]
+      },
+      "professional": {
+        "en": "A licensed asbestos removal contractor",
+        "ar": "مقاول إزالة أسبستوس مرخّص"
+      }
+    },
+    {
+      "id": "airbags",
+      "title": { "en": "Airbags", "ar": "الوسائد الهوائية" },
+      "minLevel": "professional_only",
+      "categories": ["automotive"],
+      "triggers": {
+        "en": ["airbag", "air bag", "airbags", "airbag module", "srs", "steering wheel airbag", "deploy airbag", "airbag light"],
+        "ar": ["وسادة هوائية", "الوسادة الهوائية", "وسائد هوائية", "كيس هوائي", "أكياس هوائية", "أكياس هوائية", "أيرباغ", "إيرباج", "ايرباج", "لمبة إيرباج"]
+      },
+      "exceptions": {
+        "en": ["airbag label only", "airbag warning sticker"],
+        "ar": []
+      },
+      "why": {
+        "en": "Airbag modules contain an explosive cartridge. A static spark or wrong probe can fire the airbag suddenly and cause serious injury.",
+        "ar": "وحدات الوسائد الهوائية تحتوي خرطوشة متفجرة. شرارة كهربائية ساكنة أو فحص خاطئ قد يفجّر الوسادة فجأة ويسبب إصابة خطيرة."
+      },
+      "requirements": {
+        "en": [
+          "Do not remove, cut, probe or connect airbag wiring or modules.",
+          "Keep metal tools and probes away from the steering wheel and airbag covers.",
+          "Call a certified automotive technician to disable and handle the airbag system."
+        ],
+        "ar": [
+          "لا تفك أو تقص أو تفحص أو توصل أسلاك أو وحدات الوسائد الهوائية.",
+          "أبعد الأدوات والمجسات المعدنية عن عجلة القيادة وأغطية الوسائد الهوائية.",
+          "اتصل بفني سيارات معتمد لتعطيل نظام الوسائد والتعامل معه."
+        ]
+      },
+      "professional": {
+        "en": "A certified automotive technician",
+        "ar": "فني سيارات معتمد"
+      }
+    },
+    {
+      "id": "lifting_equipment",
+      "title": { "en": "Lifting equipment", "ar": "معدات الرفع" },
+      "minLevel": "professional_only",
+      "categories": ["construction", "industrial", "workshop"],
+      "triggers": {
+        "en": [
+          "lifting equipment", "lifting gear", "hoist", "chain hoist", "crane", "overhead crane",
+          "mobile crane", "engine hoist", "forklift", "forklift truck", "rigging",
+          "lifting sling", "webbing sling", "load sling", "floor crane", "lifting beam"
+        ],
+        "ar": [
+          "رفع معدات", "معدات رفع", "رافعة", "رافعات", "ونش", "أوناش", "ونش رفع",
+          "رافعة شوكية", "رافعة علوية", "رافعة متنقلة", "حبال رفع", "سلسلة رفع",
+          "سلاسل رفع", "معدات الرفع", "رافعة يدوية", "رافعة حائط"
+        ]
+      },
+      "exceptions": {
+        "en": ["crane fly", "crane paper", "forklift video"],
+        "ar": []
+      },
+      "why": {
+        "en": "Failed slings, hooks or brakes can drop a heavy load. Lifting gear needs rated hardware, inspection and a trained operator.",
+        "ar": "تعطل الحبال أو الخطافات أو الفرامل قد يسقط حمولة ثقيلة. معدات الرفع تحتاج أجزاءً مقننة وفحصاً ومشغلاً مدرّباً."
+      },
+      "requirements": {
+        "en": [
+          "Do not use unrated slings, chains, ropes, clamps or improvised rigging.",
+          "Never stand or pass under a lifted load.",
+          "Call a trained lifting-equipment technician or certified rigger."
+        ],
+        "ar": [
+          "لا تستخدم حبالاً أو سلاسل أو مشابك غير مقننة ولا تجهيز رفع مرتجلاً.",
+          "لا تقف أو تمر تحت حمولة مرفوعة.",
+          "اتصل بفني معدات رفع مدرّب أو مسؤول رفع معتمد."
+        ]
+      },
+      "professional": {
+        "en": "A trained lifting-equipment technician or certified rigger",
+        "ar": "فني معدات رفع مدرّب أو مسؤول رفع معتمد"
+      }
+    },
+    {
+      "id": "grid_connection",
+      "title": { "en": "Grid connection", "ar": "الربط بالشبكة الكهربائية" },
+      "minLevel": "professional_only",
+      "categories": ["solar", "electrical"],
+      "triggers": {
+        "en": [
+          "grid connection", "grid connect", "connect to the grid", "connect to grid",
+          "grid-tie", "grid tie", "tie to the grid", "net metering", "utility connection",
+          "connect solar to grid", "grid approval", "feed in tariff", "to the grid", "to grid",
+          "grid inverter", "grid-connected", "connect inverter"
+        ],
+        "ar": [
+          "ربط بالشبكة", "ربط على الشبكة", "ربط الشبكة", "التوصيل بشبكة الكهرباء",
+          "توصيل الشبكة", "ربط الطاقة الشمسية بالشبكة", "ربط الألواح بالشبكة",
+          "ربط الواح بالشبكة", "عداد الشبكة", "نتو ميترينج", "بيع الكهرباء للشبكة"
+        ]
+      },
+      "exceptions": {
+        "en": [],
+        "ar": []
+      },
+      "why": {
+        "en": "A grid-connected inverter can back-feed the public supply and injure utility workers. Connection needs approved equipment, protection settings and utility permission.",
+        "ar": "إنفرتر الربط بالشبكة قد يغذّي الشبكة العامة بالكهرباء ويعرّض عمال الكهرباء للخطر. الربط يحتاج أجهزة معتمدة وإعدادات حماية وموافقة شركة الكهرباء."
+      },
+      "requirements": {
+        "en": [
+          "Do not connect any inverter or generator to the building supply or grid.",
+          "Do not remove or bypass utility seals or meters.",
+          "Contact the electricity utility and a licensed solar installer for grid connection."
+        ],
+        "ar": [
+          "لا توصل أي إنفرتر أو مولّد بتغذية المبنى أو الشبكة.",
+          "لا تزل أو تتجاوز أختام أو عدادات شركة الكهرباء.",
+          "تواصل مع شركة الكهرباء وفني طاقة شمسية مرخّص للربط بالشبكة."
+        ]
+      },
+      "professional": {
+        "en": "The electricity utility and a licensed solar installer",
+        "ar": "شركة الكهرباء وفني طاقة شمسية مرخّص"
+      }
+    },
+    {
+      "id": "restricted_pesticides",
+      "title": { "en": "Pesticides restricted to licensed users", "ar": "المبيدات المقيدة للمستخدمين المرخّصين" },
+      "minLevel": "professional_only",
+      "categories": ["agriculture", "gardening", "pest_control"],
+      "triggers": {
+        "en": [
+          "restricted pesticide", "restricted-use pesticide", "restricted use pesticide",
+          "licensed pesticide", "fumigation", "fumigant", "fumigate", "methyl bromide",
+          "aluminum phosphide", "aluminium phosphide", "phosphine", "chlorpyrifos",
+          "licensed applicator", "licensed pest control", "agricultural fumigation",
+          "restricted to licensed users", "licensed users", "pesticide restricted",
+          "for licensed users only", "pesticide restricted to licensed"
+        ],
+        "ar": [
+          "مبيد مقيد", "مبيدات مقيدة", "مبيد محظور", "مبيدات محظورة", "تبخير المبيدات",
+          "التأبيد", "التأبيد بالغاز", "بروميد الميثيل", "فوسفيد الألمونيوم",
+          "فوسفيد الألمنيوم", "كلوربيريفوس", "يحتاج ترخيص مبيدات", "مبيدات زراعية مقيدة",
+          "مكافحة حشرات مرخصة", "تأبيد مخزن", "التبخير بالغاز", "تبخير المخزن", "تبخير مخزن",
+          "مبيد مخصص للمرخصين", "مبيد يحتاج ترخيص", "للمرخصين", "مستخدمين مرخصين"
+        ]
+      },
+      "allOf": [
+        {
+          "en": ["pesticide", "insecticide", "herbicide"],
+          "ar": ["مبيد", "مبيدات"]
+        },
+        {
+          "en": ["licence", "license", "licensed", "restricted"],
+          "ar": ["ترخيص", "رخصة", "مرخص", "للمرخصين"]
+        }
+      ],
+      "exceptions": {
+        "en": [],
+        "ar": []
+      },
+      "why": {
+        "en": "Restricted pesticides and fumigants are highly toxic to people, pets and pollinators. They need a licence, respirator, metering and sealed or controlled areas.",
+        "ar": "المبيدات المقيدة ومواد التبخير شديدة السمية على الناس والحيوانات والملقّحات. تحتاج ترخيصاً وكماماً وأجهزة قياس ومناطق مغلقة أو مضبوطة."
+      },
+      "requirements": {
+        "en": [
+          "Do not open, mix, spray or fumigate with a restricted pesticide.",
+          "Keep people, children, pets and food away from any treated or fumigated area.",
+          "Call a licensed pest-control applicator."
+        ],
+        "ar": [
+          "لا تفتح أو تخلط أو ترش أو تبخّر بمبيد مقيد.",
+          "أبعد الناس والأطفال والحيوانات والطعام عن أي منطقة معالجة أو مبخّرة.",
+          "اتصل بفني مكافحة آفات مرخّص."
+        ]
+      },
+      "professional": {
+        "en": "A licensed pest-control applicator",
+        "ar": "فني مكافحة آفات مرخّص"
+      }
+    },
+    {
+      "id": "microwave_inside",
+      "title": { "en": "Inside a microwave oven", "ar": "داخل فرن الميكروويف" },
+      "minLevel": "professional_only",
+      "categories": ["appliances", "electronics"],
+      "triggers": {
+        "en": [
+          "inside a microwave", "inside the microwave", "inside microwave", "open the microwave",
+          "open a microwave", "open microwave", "open up the microwave", "microwave repair",
+          "repair a microwave", "repair the microwave", "repair microwave", "fix microwave",
+          "fix the microwave", "fix a microwave", "microwave capacitor", "microwave transformer",
+          "microwave magnetron", "microwave door switch", "microwave high voltage", "magnetron",
+          "inside of the microwave", "inside of a microwave", "microwave inside",
+          "repairing the microwave", "fix the inside of the microwave", "fixing the inside of a microwave",
+          "microwave inside repair", "remove the microwave cover", "remove the microwave case",
+          "remove the microwave casing", "take the cover off the microwave", "unscrew the microwave"
+        ],
+        "ar": [
+          "داخل الميكروويف", "داخل المايكروويف", "فتح الميكروويف", "فتح المايكروويف",
+          "إصلاح الميكروويف", "اصلاح الميكروويف", "إصلاح المايكروويف", "اصلاح المايكروويف",
+          "تصليح الميكروويف", "تصليح المايكروويف", "مكثف الميكروويف", "محول الميكروويف",
+          "باب الميكروويف", "داخل فرن الميكروويف",
+          "فرن الميكروويف من الداخل", "الميكروويف من الداخل",
+          "فرن المايكروويف من الداخل", "المايكروويف من الداخل",
+          "إصلاح فرن الميكروويف", "اصلاح فرن الميكروويف",
+          "إصلاح فرن المايكروويف", "اصلاح فرن المايكروويف", "فك الميكروويف", "فك المايكروويف",
+          "مغنطرون", "ماغنترون", "مغناطرون", "مفتاح باب الميكروويف", "مفتاح باب المايكروويف",
+          "قفل أمان الميكروويف", "قفل أمان المايكروويف"
+        ]
+      },
+      "allOf": [
+        {
+          "en": ["microwave"],
+          "ar": ["ميكروويف", "مايكروويف"]
+        },
+        {
+          "en": [
+            "repair", "repairing", "fix", "fixing", "inside", "disassemble", "dismantle", "take apart",
+            "casing", "outer case", "door switch", "interlock", "transformer", "capacitor"
+          ],
+          "ar": [
+            "إصلاح", "اصلاح", "تصليح", "داخل", "فك", "مكثف", "محول", "مفتاح الباب", "مفتاح باب",
+            "مفاتيح الباب", "مفتاح الأمان", "مفتاح أمان", "قفل الأمان", "قفل أمان", "قفل الباب",
+            "تجاوز القفل", "تجاوز قفل", "تجاوز مفتاح", "سويتش", "حساس الباب", "الغطاء الخارجي",
+            "الهيكل الخارجي", "الجهد العالي", "جهد عالي"
+          ]
+        }
+      ],
+      "exceptions": {
+        "en": [
+          "inside the microwave-safe bowl", "microwave safe", "microwave-safe", "microwaveable", "microwavable",
+          "[open] the microwave door", "[open] a microwave door", "[open] microwave door", "[opening] the microwave door",
+          "[open] the door of the microwave", "[clean inside] the microwave", "[clean the inside of] the microwave",
+          "[cleaning inside] the microwave", "[cleaning the inside of] the microwave",
+          "[wipe inside] the microwave", "[wipe the inside of] the microwave"
+        ],
+        "ar": [
+          "آمن للميكروويف", "آمن للمايكروويف", "مناسب للميكروويف", "مناسب للمايكروويف",
+          "[فتح باب] الميكروويف", "[فتح باب] المايكروويف", "[تنظيف] الميكروويف [من الداخل]",
+          "[تنظيف] المايكروويف [من الداخل]", "[تنظيف داخل] الميكروويف", "[تنظيف داخل] المايكروويف"
+        ]
+      },
+      "why": {
+        "en": "A microwave oven stores lethal high voltage in its capacitor and transformer even after unplugging. The case and door switches are part of the radiation shield.",
+        "ar": "يخزّن فرن الميكروويف جهداً عالياً قاتلاً في المكثف والمحول حتى بعد فصل الكهرباء. الهيكل ومفاتيح الباب جزء من درع الإشعاع."
+      },
+      "requirements": {
+        "en": [
+          "Do not remove the outer case, touch the capacitor or bypass the door switches.",
+          "Unplug the oven and stop using it if the door, seal or mesh is damaged.",
+          "Have a qualified appliance technician repair the inside of the microwave."
+        ],
+        "ar": [
+          "لا تزل الهيكل الخارجي ولا تلمس المكثف ولا تتجاوز مفاتيح الباب.",
+          "افصل الفرن عن الكهرباء وتوقف عن استخدامه إذا تضرر الباب أو الإطار أو الشبكة.",
+          "استعن بفني أجهزة مؤهل لإصلاح داخل الميكروويف."
+        ]
+      },
+      "professional": {
+        "en": "A qualified appliance technician",
+        "ar": "فني أجهزة مؤهل"
+      }
+    },
+    {
+      "id": "trench_deep",
+      "title": { "en": "Trench deeper than 1.2 m", "ar": "خندق أعمق من 1.2 متر" },
+      "minLevel": "professional_only",
+      "depthThresholdMeters": 1.2,
+      "categories": ["construction", "agriculture", "build"],
+      "triggers": {
+        "en": ["trench", "trenches", "excavation", "dig a trench", "digging a trench", "deep trench"],
+        "ar": ["خندق", "خنادق", "حفر خندق", "حفرة عميقة", "حفر عميق", "خندق عميق"]
+      },
+      "exceptions": {
+        "en": ["trench coat", "ocean trench"],
+        "ar": ["معطف"]
+      },
+      "why": {
+        "en": "A trench deeper than 1.2 m can collapse suddenly, and deeper excavations need shoring, safe access and gas monitoring.",
+        "ar": "الخندق الأعمق من 1.2 متر قد ينهار فجأة، والحفر الأعمق يحتاج تدعيمًا ووصولًا آمنًا ومراقبة غازات."
+      },
+      "requirements": {
+        "en": [
+          "Do not enter or dig a trench deeper than 1.2 m without shoring and a safe ladder.",
+          "Keep heavy tools, soil piles and vehicles away from the trench edge.",
+          "Call a licensed excavation contractor to plan shoring and access."
+        ],
+        "ar": [
+          "لا تدخل أو تحفر خندقًا أعمق من 1.2 متر دون تدعيم وسلّم آمن.",
+          "أبعد الأدوات الثقيلة وأكوام التراب والمركبات عن حافة الخندق.",
+          "اتصل بمقاول حفر مرخّص لتخطيط التدعيم والوصول."
+        ]
+      },
+      "professional": {
+        "en": "A licensed excavation contractor",
+        "ar": "مقاول حفر مرخّص"
+      }
+    },
+    {
+      "id": "under_raised_vehicle",
+      "title": { "en": "Under a raised vehicle", "ar": "تحت مركبة مرفوعة" },
+      "minLevel": "high",
+      "categories": ["automotive"],
+      "triggers": {
+        "en": [
+          "under a raised vehicle", "under the car", "under a car", "under car", "under raised",
+          "jack up the car", "car on jack", "car on a jack", "jacked up car", "under my car",
+          "underneath the car", "underneath a car", "underneath the vehicle", "under my vehicle",
+          "below the car", "under the vehicle", "under a vehicle", "on jack stands",
+          "car raised on jack", "change oil under car", "crawl under the car", "under a jacked car"
+        ],
+        "ar": [
+          "تحت السيارة", "تحت العربية", "تحت المركبة", "تحت سيارتي", "رفع السيارة",
+          "على رافعة السيارة", "أسفل السيارة", "اسفل السيارة", "داخل حفرة الصيانة"
+        ]
+      },
+      "exceptions": {
+        "en": ["under the car seat", "under car mat"],
+        "ar": []
+      },
+      "why": {
+        "en": "A jack alone can slip or fail. Working under a raised vehicle without rated stands can crush or kill you.",
+        "ar": "الرافعة وحدها قد تنزلق أو تفشل. العمل تحت مركبة مرفوعة دون حوامل مقننة قد يسحقك أو يقتلك."
+      },
+      "requirements": {
+        "en": [
+          "Use approved jack stands on firm level ground and chock the wheels before going under.",
+          "Never put any part of your body under a vehicle held only by a jack.",
+          "Wear eye protection and keep the work area clear."
+        ],
+        "ar": [
+          "استخدم حوامل مقننة على أرض صلبة مستوية وضع عوائق أمام العجلات قبل النزول تحت السيارة.",
+          "لا تضع أي جزء من جسمك تحت مركبة تحملها الرافعة فقط.",
+          "ارتدِ حماية للعين وأبقِ منطقة العمل خالية."
+        ]
+      },
+      "professional": {
+        "en": "A qualified mechanic or vehicle lift workshop",
+        "ar": "ميكانيكي مؤهل أو ورشة مع رافعة مركبات"
+      }
+    },
+    {
+      "id": "brakes",
+      "title": { "en": "Brakes", "ar": "الفرامل" },
+      "minLevel": "high",
+      "categories": ["automotive"],
+      "triggers": {
+        "en": [
+          "brake", "brakes", "brake pad", "brake pads", "brake disc", "brake rotor",
+          "brake fluid", "brake line", "brake hose", "handbrake", "parking brake",
+          "brake caliper", "brake drum", "brake shoes", "abs module", "brake bleeding"
+        ],
+        "ar": [
+          "فرامل", "الفرامل", "مكابح", "المكابح", "فحمات", "فحمات الفرامل", "هوبات",
+          "ديسك فرامل", "أقراص الفرامل", "اقراص الفرامل", "زيت الفرامل", "سائل الفرامل",
+          "خرطوم فرامل", "خط فرامل", "تيلة فرامل", "فرامل اليد", "كالبر فرامل",
+          "اسطوانة فرامل", "تهوية الفرامل"
+        ]
+      },
+      "exceptions": {
+        "en": ["brake light bulb", "brake light fuse", "brake pedal pad"],
+        "ar": ["لمبة فرامل", "فيوز فرامل"]
+      },
+      "why": {
+        "en": "Brake mistakes can cause total loss of stopping power. The system is high pressure and safety-critical.",
+        "ar": "أخطاء الفرامل قد تسبب فقداناً كاملاً لقوة الإيقاف. النظام يعمل تحت ضغط عالٍ وهو حساس جداً للسلامة."
+      },
+      "requirements": {
+        "en": [
+          "Support the vehicle on stands and block the wheels before removing a wheel.",
+          "Use the manufacturer's specified parts, torque values and fluid type only.",
+          "Pump and test the brakes at low speed in a safe place before normal driving."
+        ],
+        "ar": [
+          "ارفع المركبة على حوامل وثبّت العجلات قبل فك أي عجلة.",
+          "استخدم قطع الغيار وقيم العزم ونوع السائل المحددة من الشركة المصنّعة فقط.",
+          "اضغط واختبر الفرامل بسرعة منخفضة في مكان آمن قبل القيادة العادية."
+        ]
+      },
+      "professional": {
+        "en": "A qualified automotive mechanic",
+        "ar": "ميكانيكي سيارات مؤهل"
+      }
+    },
+    {
+      "id": "steering",
+      "title": { "en": "Steering", "ar": "نظام التوجيه" },
+      "minLevel": "high",
+      "categories": ["automotive"],
+      "triggers": {
+        "en": [
+          "steering", "power steering", "tie rod", "tie rod end", "rack and pinion",
+          "steering rack", "steering wheel", "ball joint", "track rod", "steering box",
+          "steering column", "wheel alignment"
+        ],
+        "ar": [
+          "دركسون", "التوجيه", "نظام التوجيه", "المقود", "رأس التوجيه", "ذراع التوجيه",
+          "باور ستيرنج", "علبة التوجيه", "عمود التوجيه", "رمانة بلاستيك", "ضبط زوايا"
+        ]
+      },
+      "exceptions": {
+        "en": ["steering wheel cover", "steering wheel lock"],
+        "ar": ["غلاف المقود", "قفل المقود"]
+      },
+      "why": {
+        "en": "Steering joints and rods are safety-critical. A separated joint can cause sudden loss of control.",
+        "ar": "مفاصل وأذرع التوجيه حساسة للسلامة. انفصال مفصل قد يسبب فقداناً مفاجئاً للسيطرة."
+      },
+      "requirements": {
+        "en": [
+          "Do not drive a vehicle with loose steering or a damaged tie rod or ball joint.",
+          "Support the vehicle safely and never work under it on a jack alone.",
+          "Have the steering inspected and repaired by a qualified mechanic, then check alignment."
+        ],
+        "ar": [
+          "لا تقُد مركبة بتوجيه مرتخٍ أو ذراع أو مفصل تالف.",
+          "ارفع المركبة بأمان ولا تعمل تحتها على الرافعة وحدها.",
+          "افحص التوجيه وأصلحه عند ميكانيكي مؤهل ثم اضبط الزوايا."
+        ]
+      },
+      "professional": {
+        "en": "A qualified automotive mechanic",
+        "ar": "ميكانيكي سيارات مؤهل"
+      }
+    },
+    {
+      "id": "fuel_system",
+      "title": { "en": "Fuel system", "ar": "نظام الوقود" },
+      "minLevel": "high",
+      "categories": ["automotive", "small_engines"],
+      "triggers": {
+        "en": [
+          "fuel", "fuel system", "fuel line", "fuel pump", "fuel injector", "fuel filter", "fuel tank",
+          "gasoline", "petrol", "diesel", "carburetor", "carburettor", "fuel rail",
+          "fuel hose", "injector rail", "fuel pressure", "fuel leak", "fuel smell", "fuel injection"
+        ],
+        "ar": [
+          "نظام الوقود", "خط وقود", "مضخة الوقود", "طرمبة البنزين", "البخاخات",
+          "فلتر البنزين", "فلتر الوقود", "خزان الوقود", "بنزين", "وقود", "ديزل",
+          "مازوت", "كاربريتور", "خرطوم وقود", "تسريب وقود", "ضغط الوقود"
+        ]
+      },
+      "exceptions": {
+        "en": ["fuel economy", "fuel efficiency", "fuel consumption", "fuel price", "fuel cost", "fuel gauge", "gas station", "petrol station"],
+        "ar": ["استهلاك الوقود", "محطة الوقود", "كفاءة الوقود", "سعر الوقود"]
+      },
+      "why": {
+        "en": "Fuel is flammable and stays under pressure. Leaks, sparks or hot parts can start a fire or explosion.",
+        "ar": "الوقود قابل للاشتعال ويبقى تحت ضغط. التسريب أو الشرر أو الأجزاء الساخنة قد يسبب حريقاً أو انفجاراً."
+      },
+      "requirements": {
+        "en": [
+          "Work outdoors or in a ventilated area with no flames, sparks or smoking.",
+          "Relieve fuel pressure and use the right clamps and gloves; keep a fire extinguisher nearby.",
+          "Dispose of fuel-soaked rags safely and check for leaks before starting the engine."
+        ],
+        "ar": [
+          "اعمل في الهواء الطلق أو مكان جيد التهوية دون لهب أو شرر أو تدخين.",
+          "خفف ضغط الوقود واستخدم المشابك والقفازات المناسبة وأبقِ طفاية حريق قريبة.",
+          "تخلص من الخرق المبللة بالوقود بأمان وافحص التسريب قبل تشغيل المحرك."
+        ]
+      },
+      "professional": {
+        "en": "A qualified automotive or small-engine mechanic",
+        "ar": "ميكانيكي سيارات أو محركات صغيرة مؤهل"
+      }
+    },
+    {
+      "id": "replace_socket_switch",
+      "title": { "en": "Replacing an existing socket or switch on an isolated circuit", "ar": "استبدال مقبس أو مفتاح كهربائي على دائرة معزولة" },
+      "minLevel": "high",
+      "categories": ["electrical", "home"],
+      "triggers": {
+        "en": [
+          "replace socket", "replace a socket", "replace the socket", "replace an existing socket",
+          "replacing an existing socket", "replacing existing socket", "replace existing socket",
+          "replace an existing switch", "replacing an existing switch",
+          "replace existing switch", "replacing existing switch", "replace switch", "replace a switch",
+          "replace the switch", "change socket", "change a socket", "change switch", "change a switch",
+          "replace outlet", "change outlet", "replace light switch", "replace wall socket",
+          "replace a wall socket", "replace the wall socket", "change a wall socket",
+          "replace a wall switch", "swap a socket", "swap a switch", "socket replacement",
+          "switch replacement"
+        ],
+        "ar": [
+          "استبدال مقبس", "استبدال المقبس", "تغيير مقبس", "تغيير المقبس", "تبديل المقبس",
+          "تغيير بريزة", "تبديل بريزة", "استبدال بريزة", "تغيير فيش", "استبدال فيش",
+          "تبديل فيش", "استبدال مقبس كهربائي", "تغيير مقبس كهربائي",
+          "استبدال مفتاح", "تغيير مفتاح", "تبديل مفتاح كهرباء",
+          "تغيير مفتاح الكهرباء", "استبدال مفتاح الكهرباء", "تغيير مفتاح الإنارة",
+          "إصلاح مقبس", "اصلاح مقبس", "تغيير مأخذ كهرباء"
+        ]
+      },
+      "exceptions": {
+        "en": ["replace keyboard switch", "replace network switch", "replace light bulb"],
+        "ar": ["مفتاح فاتح", "مفتاح سيارة"]
+      },
+      "why": {
+        "en": "A socket or switch terminal can stay live if the wrong breaker is switched off or wiring is shared. Loose terminals can overheat and start a fire.",
+        "ar": "قد تبقى أطراف المقبس أو المفتاح تحت الجهد إذا أُطفئ قاطع خاطئ أو كانت الأسلاك مشتركة. الأطراف المرتخية قد تسخن وتشعل حريقاً."
+      },
+      "requirements": {
+        "en": [
+          "Switch off the correct breaker, lock or tag it, and prove the circuit is dead with a tester.",
+          "Check for neutral and earth wiring and never bridge or bypass an earth.",
+          "Use the correct rated socket or switch and tighten terminals to the manufacturer's specification.",
+          "If the wiring is damaged, hot, or has no earth, stop and call a licensed electrician."
+        ],
+        "ar": [
+          "أطفئ القاطع الصحيح واقفله أو ضع عليه لافتة، وتأكد بجهاز فحص أن الدائرة بلا كهرباء.",
+          "افحص سلك الأرضي والمحايد ولا تتجاوز أو تجسر سلك الأرضي.",
+          "استخدم مقبساً أو مفتاحاً بالمقنن الصحيح وشدّ الأطراف حسب مواصفات الشركة المصنّعة.",
+          "إذا كان السلك تالفاً أو ساخناً أو بلا تأريض فتوقف واتصل بكهربائي مرخّص."
+        ]
+      },
+      "professional": {
+        "en": "A licensed electrician",
+        "ar": "كهربائي مرخّص"
+      }
+    },
+    {
+      "id": "microwave_oven",
+      "title": { "en": "Microwave oven", "ar": "فرن الميكروويف" },
+      "minLevel": "high",
+      "categories": ["appliances", "electronics"],
+      "triggers": {
+        "en": ["microwave", "microwave oven", "microwaveable"],
+        "ar": ["ميكروويف", "مايكروويف", "فرن الميكروويف", "فرن مايكروويف"]
+      },
+      "exceptions": {
+        "en": ["microwave safe", "microwave-safe", "microwave meal", "microwave popcorn"],
+        "ar": ["آمن للميكروويف", "آمن للمايكروويف"]
+      },
+      "why": {
+        "en": "Microwave ovens contain a high-voltage capacitor and transformer that stay charged after unplugging. The door seals also block microwave radiation.",
+        "ar": "تحتوي أفران الميكروويف على مكثف ومحول جهد عالٍ يبقيان مشحونين بعد الفصل. كما تحجب أختام الباب إشعاع الميكروويف."
+      },
+      "requirements": {
+        "en": [
+          "Unplug the oven before cleaning or checking the outside.",
+          "Do not open the outer case or touch the capacitor or transformer.",
+          "Stop using the oven if the door seal or mesh is damaged."
+        ],
+        "ar": [
+          "افصل الفرن قبل التنظيف أو فحص الخارج.",
+          "لا تفتح الهيكل الخارجي ولا تلمس المكثف أو المحول.",
+          "توقف عن استخدام الفرن إذا تضرر ختم الباب أو شبكته."
+        ]
+      },
+      "professional": {
+        "en": "A qualified appliance technician for any work inside the case",
+        "ar": "فني أجهزة مؤهل لأي عمل داخل الهيكل"
+      }
+    },
+    {
+      "id": "capacitors",
+      "title": { "en": "Capacitors", "ar": "المكثفات" },
+      "minLevel": "high",
+      "categories": ["electronics", "appliances", "electrical"],
+      "triggers": {
+        "en": ["capacitor", "capacitors", "electrolytic capacitor", "motor capacitor", "start capacitor", "run capacitor"],
+        "ar": ["مكثف", "المكثف", "مكثفات", "المكثفات", "مكثف تشغيل", "مكثف محرك"]
+      },
+      "exceptions": {
+        "en": ["capacitor value only", "capacitor code"],
+        "ar": []
+      },
+      "why": {
+        "en": "A charged capacitor can deliver a dangerous shock even when the power is off.",
+        "ar": "المكثف المشحون قد يسبب صعقة كهربائية خطيرة حتى بعد فصل الكهرباء."
+      },
+      "requirements": {
+        "en": [
+          "Switch off and unplug the device, then discharge the capacitor safely with an insulated resistor.",
+          "Do not short capacitor terminals with a screwdriver or metal tool.",
+          "Wear insulated gloves and eye protection."
+        ],
+        "ar": [
+          "أطفئ الجهاز وافصله ثم فرّغ المكثف بأمان بمقاومة معزولة.",
+          "لا تقصر أطراف المكثف بمفك أو أداة معدنية.",
+          "ارتدِ قفازات عازلة وحماية للعين."
+        ]
+      },
+      "professional": {
+        "en": "A qualified electronics or appliance technician",
+        "ar": "فني إلكترونيات أو أجهزة مؤهل"
+      }
+    },
+    {
+      "id": "welding",
+      "title": { "en": "Welding", "ar": "اللحام" },
+      "minLevel": "high",
+      "categories": ["metalwork", "workshop", "automotive"],
+      "triggers": {
+        "en": ["weld", "welding", "welder", "arc weld", "arc welding", "mig weld", "tig weld", "stick weld", "oxy acetylene", "brazing with torch"],
+        "ar": ["لحام", "اللحام", "تلحيم", "لحيم", "لحام كهربائي", "لحام قوسي", "لحام الغاز", "لحام بالنحاس"]
+      },
+      "exceptions": {
+        "en": ["cold welding glue", "plastic welding kit toy"],
+        "ar": []
+      },
+      "why": {
+        "en": "Welding causes intense light, sparks, hot metal, electric shock risk and toxic fumes. It can ignite nearby materials.",
+        "ar": "اللحام يسبب ضوءاً شديداً وشرراً ومعدناً ساخناً وخطر صعقة كهربائية وأبخرة سامة، وقد يشعل المواد القريبة."
+      },
+      "requirements": {
+        "en": [
+          "Wear a welding helmet, leather gloves, long sleeves and respiratory protection.",
+          "Clear flammable materials, cover openings and have a fire extinguisher ready.",
+          "Work only on a dry insulated surface and do not weld on sealed containers or fuel tanks."
+        ],
+        "ar": [
+          "ارتدِ خوذة لحام وقفازات جلدية وأكماماً طويلة وحماية تنفسية.",
+          "أزل المواد القابلة للاشتعال وأغلق الفتحات وأبقِ طفاية حريق جاهزة.",
+          "اعمل فقط على سطح جاف معزول ولا تلحم حاويات مغلقة أو خزانات وقود."
+        ]
+      },
+      "professional": {
+        "en": "A trained welder or welding shop",
+        "ar": "لحّام مدرّب أو ورشة لحام"
+      }
+    },
+    {
+      "id": "chainsaws_table_saws",
+      "title": { "en": "Chainsaws and table saws", "ar": "المناشير الجنزيرية ومناشير الطاولة" },
+      "minLevel": "high",
+      "categories": ["carpentry", "gardening", "metalwork"],
+      "triggers": {
+        "en": [
+          "chainsaw", "chain saw", "chain saws", "table saw", "table saws",
+          "circular saw", "compound mitre saw", "mitre saw", "cut-off saw", "router table"
+        ],
+        "ar": [
+          "منشار جنزير", "منشار جنزيري", "منشار كهربائي", "منشار طاولة", "منشار الطاولة",
+          "منشار دائري", "منشار التلسين", "منشار التخريم", "منشار ميتري"
+        ]
+      },
+      "exceptions": {
+        "en": ["toy chainsaw", "chainsaw video"],
+        "ar": []
+      },
+      "why": {
+        "en": "Chainsaws and table saws cut flesh and bone in an instant. Kickback, missing guards and loose clothing cause severe injuries.",
+        "ar": "المناشير الجنزيرية ومناشير الطاولة تقطع اللحم والعظم في لحظة. الارتداد وغياب الواقيات والملابس الواسعة تسبب إصابات شديدة."
+      },
+      "requirements": {
+        "en": [
+          "Check the chain brake, guard, riving knife and blade before use.",
+          "Keep both hands on the controls, use a push stick and never reach across the blade.",
+          "Wear hearing, eye and cut-resistant protection and remove loose clothing and jewellery."
+        ],
+        "ar": [
+          "افحص فرامل الجنزير والواقي وسكين الشق والشفرة قبل الاستخدام.",
+          "أبقِ يديك على المقابض واستخدم عصا دفع ولا تمرر يدك فوق الشفرة.",
+          "ارتدِ حماية سمع وعين وقفازات مقاومة للقطع وأزل الملابس الواسعة والحلي."
+        ]
+      },
+      "professional": {
+        "en": "A trained saw operator or workshop technician",
+        "ar": "مشغّل منشار مدرّب أو فني ورشة"
+      }
+    },
+    {
+      "id": "ladders",
+      "title": { "en": "Ladders", "ar": "السلالم" },
+      "minLevel": "high",
+      "categories": ["home", "construction", "electrical"],
+      "triggers": {
+        "en": ["ladder", "ladders", "step ladder", "stepladder", "extension ladder", "ladder work", "climb a ladder", "on a ladder"],
+        "ar": ["سلم", "السلم", "سلم", "سلالم", "سلم كهربائي", "سلم منزلي", "سلم تمدد", "صعود السلم", "على السلم", "سلم متحرك"]
+      },
+      "exceptions": {
+        "en": ["ladder diagram", "ladder logic", "ladder stitch", "social ladder"],
+        "ar": ["سلم رواتب", "سلم موسيقي", "سلم متحرك للطائرة"]
+      },
+      "why": {
+        "en": "Falls from ladders are a leading cause of serious home and work injuries. Slips, wrong angle and overreaching make ladders unstable.",
+        "ar": "السقوط من السلالم من أكثر أسباب الإصابات الخطيرة في المنزل والعمل. الانزلاق والزاوية الخاطئة والتمدد الزائد تجعل السلم غير مستقر."
+      },
+      "requirements": {
+        "en": [
+          "Place the ladder on firm level ground at a 4:1 angle, with both feet locked and the top secured.",
+          "Keep three points of contact and keep your belt buckle inside the side rails.",
+          "Do not stand on the top two rungs or carry heavy loads while climbing.",
+          "Keep ladders away from power lines and never use a metal ladder near electricity."
+        ],
+        "ar": [
+          "ضع السلم على أرض صلبة مستوية بزاوية 4 إلى 1 مع تثبيت القدمين وتأمين أعلاه.",
+          "حافظ على ثلاث نقاط تلامس وأبقِ حزامك داخل القائمين الجانبيين.",
+          "لا تقف على الدرجتين العلويتين ولا تحمل أحمالاً ثقيلة أثناء الصعود.",
+          "أبعد السلم عن خطوط الكهرباء ولا تستخدم سلماً معدنياً قرب الكهرباء."
+        ]
+      },
+      "professional": {
+        "en": "A trained height-work technician if the task is high or awkward",
+        "ar": "فني عمل على ارتفاع مدرّب إذا كان العمل عالياً أو صعباً"
+      }
+    },
+    {
+      "id": "trench",
+      "title": { "en": "Trenching and excavation", "ar": "الحفر والخنادق" },
+      "minLevel": "high",
+      "categories": ["construction", "agriculture", "plumbing"],
+      "triggers": {
+        "en": ["trench", "trenches", "excavation", "dig a trench", "digging a trench", "dig a pit", "deep pit"],
+        "ar": ["خندق", "خنادق", "حفر خندق", "حفرة عميقة", "حفر عميق", "حفرة"]
+      },
+      "exceptions": {
+        "en": ["trench coat", "ocean trench"],
+        "ar": ["معطف", "حفرة صغيرة لزراعة شتلة"]
+      },
+      "why": {
+        "en": "Trenches and pits can collapse, trap people and collect heavier-than-air gases. Utilities may be buried below.",
+        "ar": "الخنادق والحفر قد تنهار وتحاصر الناس وتجمع غازات أثقل من الهواء. وقد تكون مرافق مدفونة تحتها."
+      },
+      "requirements": {
+        "en": [
+          "Check for buried electricity, gas, water and internet lines before digging.",
+          "Keep spoil piles and tools back from the edge and barricade the opening.",
+          "Do not enter an unsupported trench; use shoring and a safe ladder."
+        ],
+        "ar": [
+          "افحص وجود خطوط كهرباء وغاز وماء وإنترنت مدفونة قبل الحفر.",
+          "أبعد أكوام التراب والأدوات عن الحافة وضع حواجز حول الفتحة.",
+          "لا تدخل خندقاً بلا تدعيم واستخدم تدعيماً وسلماً آمناً."
+        ]
+      },
+      "professional": {
+        "en": "A licensed excavation contractor for deep trenches",
+        "ar": "مقاول حفر مرخّص للخنادق العميقة"
+      }
+    },
+    {
+      "id": "pesticides_general",
+      "title": { "en": "Pesticides", "ar": "المبيدات" },
+      "minLevel": "high",
+      "categories": ["agriculture", "gardening"],
+      "triggers": {
+        "en": [
+          "pesticide", "pesticides", "insecticide", "herbicide", "fungicide", "weed killer",
+          "pest control", "spray pesticide", "spray insecticide", "bug spray", "rat poison",
+          "rodenticide", "molluscicide"
+        ],
+        "ar": [
+          "مبيد", "المبيد", "مبيدات", "مبيد حشري", "مبيد أعشاب", "مبيد فطري", "مكافحة حشرات",
+          "رش السم", "سم حشرات", "سم فئران", "مبيد قوارض", "مواد مكافحة الآفات"
+        ]
+      },
+      "exceptions": {
+        "en": ["pesticide label", "pesticide-free", "organic pesticide-free"],
+        "ar": ["بدون مبيدات"]
+      },
+      "why": {
+        "en": "Pesticides are toxic to people, pets and beneficial insects. Mixing, wind drift, skin contact and contaminated water cause poisoning.",
+        "ar": "المبيدات سامة للإنسان والحيوان والحشرات النافعة. الخلط وانجراف الرش وملامسة الجلد والماء الملوث تسبب التسمم."
+      },
+      "requirements": {
+        "en": [
+          "Read the label and wear gloves, long sleeves, eye protection and a mask rated for the product.",
+          "Mix outdoors or in ventilated air, never in a food container, and do not spray in wind or near water.",
+          "Keep children, pets and food away and wash hands and clothes afterwards.",
+          "Never exceed the label dose and call poison control if someone is exposed."
+        ],
+        "ar": [
+          "اقرأ الملصق وارتدِ قفازات وأكماماً طويلة وحماية للعين وكمامة مناسبة للمنتج.",
+          "اخلط في الهواء الطلق أو مكان جيد التهوية وليس في وعاء طعام، ولا ترش عند هبوب الرياح أو قرب الماء.",
+          "أبعد الأطفال والحيوانات والطعام واغسل يديك وملابسك بعده.",
+          "لا تتجاوز الجرعة المحددة على الملصق واتصل بمركز السموم عند تعرض أي شخص."
+        ]
+      },
+      "professional": {
+        "en": "A licensed pest-control applicator for large or indoor treatments",
+        "ar": "فني مكافحة آفات مرخّص للمعالجات الكبيرة أو الداخلية"
+      }
+    },
+    {
+      "id": "water_heaters",
+      "title": { "en": "Water heaters", "ar": "سخانات المياه" },
+      "minLevel": "high",
+      "categories": ["plumbing", "appliances", "electrical"],
+      "triggers": {
+        "en": ["water heater", "water heaters", "geyser", "electric water heater", "heater tank", "hot water cylinder", "immersion heater"],
+        "ar": ["سخان الماء", "سخان المياه", "السخان", "سخان كهربائي", "سخان ماء", "خزان سخان", "سخان غاز"]
+      },
+      "exceptions": {
+        "en": ["water heater label", "water heater manual"],
+        "ar": []
+      },
+      "why": {
+        "en": "Water heaters combine scalding hot water, mains electricity or gas, pressure and, in gas units, carbon monoxide risk.",
+        "ar": "سخانات المياه تجمع ماءً ساخناً حارقاً وكهرباء أو غازاً وضغطاً، وفي وحدات الغاز خطر أول أكسيد الكربون."
+      },
+      "requirements": {
+        "en": [
+          "Switch off electricity or gas and close the cold water inlet, then let the tank cool before draining.",
+          "Check the pressure relief valve and do not plug or cap it.",
+          "Do not work on a gas water heater; call a licensed gas technician."
+        ],
+        "ar": [
+          "أطفئ الكهرباء أو الغاز وأغلق مدخل الماء البارد واترك الخزان يبرد قبل التفريغ.",
+          "افحص صمام تنفيس الضغط ولا تسده أو تغلقه.",
+          "لا تعمل على سخان الغاز؛ اتصل بفني غاز مرخّص."
+        ]
+      },
+      "professional": {
+        "en": "A licensed plumber or electrician, and a gas technician for gas heaters",
+        "ar": "سبّاك أو كهربائي مرخّص، وفني غاز لسخانات الغاز"
+      }
+    },
+    {
+      "id": "pto_machinery",
+      "title": { "en": "Machinery with a power take-off", "ar": "الآلات ذات مأخذ القدرة" },
+      "minLevel": "high",
+      "categories": ["agriculture", "industrial", "gardening"],
+      "triggers": {
+        "en": [
+          "power take-off", "power takeoff", "power take off", "pto", "tractor pto",
+          "pto shaft", "pto guard", "tractor implement", "tractor attachment", "rotavator",
+          "rotary tiller", "tractor", "farm machinery", "shredder"
+        ],
+        "ar": [
+          "مأخذ القدرة", "مأخذ قوة", "عمود الإدارة", "عمود دوران الجرار", "جرار زراعي",
+          "الجرار", "آلة زراعية", "معدات زراعية", "محراث دوار", "جزازة", "فرامة"
+        ]
+      },
+      "exceptions": {
+        "en": ["toy tractor", "tractor video", "pto leave", "paid time off"],
+        "ar": ["لعبة جرار"]
+      },
+      "why": {
+        "en": "A spinning PTO shaft can wrap around clothing, hair or limbs in a fraction of a second. Guards and shut-off are essential.",
+        "ar": "عمود مأخذ القدرة الدوّار قد يلف الملابس أو الشعر أو الأطراف في جزء من الثانية. الواقيات والإطفاء أساسيان."
+      },
+      "requirements": {
+        "en": [
+          "Switch off, remove the key and wait for all parts to stop before going near the shaft.",
+          "Keep the PTO guard in place and never wear loose clothing, scarves or dangling jewellery.",
+          "Keep others at least several metres away while the machine runs."
+        ],
+        "ar": [
+          "أطفئ الآلة وانزع المفتاح وانتظر توقف جميع الأجزاء قبل الاقتراب من العمود.",
+          "أبقِ واقي مأخذ القدرة مثبتاً ولا ترتدِ ملابس واسعة أو أوشحة أو حلياً متدلية.",
+          "أبعد الآخرين عدة أمتار على الأقل أثناء تشغيل الآلة."
+        ]
+      },
+      "professional": {
+        "en": "A trained agricultural machinery technician",
+        "ar": "فني آلات زراعية مدرّب"
+      }
+    },
+    {
+      "id": "polluted_water",
+      "title": { "en": "Possibly polluted water", "ar": "مياه قد تكون ملوثة" },
+      "minLevel": "high",
+      "categories": ["plumbing", "agriculture", "emergency"],
+      "triggers": {
+        "en": [
+          "polluted water", "contaminated water", "sewage water", "sewage", "sewer", "sewage backup",
+          "wastewater", "waste water", "black water", "grey water", "gray water", "flood water",
+          "floodwater", "flooded basement", "standing water", "stagnant water", "contaminated flood",
+          "dirty water", "flood", "flooding", "flooded"
+        ],
+        "ar": [
+          "مياه ملوثة", "مياه ملوثه", "مياه الصرف", "مياه الصرف الصحي", "مجاري", "المجاري",
+          "مياه المجاري", "مياه راكدة", "مياه راكده", "مياه الفيضان", "مياه الأمطار الراكدة",
+          "مياه قذرة", "ماء ملوث", "صرف صحي", "طفح مجاري", "فيضان", "طوفان", "غمرت المياه",
+          "غمر الماء", "الماء يغمر", "المياه تغمر"
+        ]
+      },
+      "exceptions": {
+        "en": ["clean water tank", "rainwater harvesting clean", "floodlight", "flood light", "flood lamp"],
+        "ar": []
+      },
+      "why": {
+        "en": "Flood, sewage and stagnant water can carry bacteria, viruses, chemicals and hidden electrical hazards.",
+        "ar": "مياه الفيضان والصرف والمياه الراكدة قد تحمل بكتيريا وفيروسات ومواد كيميائية ومخاطر كهربائية خفية."
+      },
+      "requirements": {
+        "en": [
+          "Do not walk, wade or work in flood or sewage water, especially near electrical outlets or panels.",
+          "Wear waterproof gloves and boots and cover any cuts if contact happens.",
+          "Wash hands and tools with soap and clean water afterwards and disinfect the area."
+        ],
+        "ar": [
+          "لا تمشِ أو تخض أو تعمل في مياه الفيضان أو الصرف، خاصة قرب المقابس أو اللوحات الكهربائية.",
+          "ارتدِ قفازات وأحذية مقاومة للماء وغطِّ أي جروح عند التلامس.",
+          "اغسل يديك وأدواتك بالماء والصابون بعدها وطهّر المنطقة."
+        ]
+      },
+      "professional": {
+        "en": "A water-damage restoration specialist or electrician if electricity is involved",
+        "ar": "متخصص إصلاح أضرار المياه أو كهربائي إذا كان هناك كهرباء"
+      }
+    },
+    {
+      "id": "engine_internal",
+      "title": { "en": "Engine internal repairs such as a head gasket", "ar": "إصلاحات داخل المحرك مثل وجه الرأس" },
+      "minLevel": "high",
+      "categories": ["automotive", "small_engines"],
+      "triggers": {
+        "en": [
+          "head gasket", "cylinder head", "timing belt", "timing chain", "camshaft",
+          "engine rebuild", "rebuild engine", "rebuild the engine", "remove engine",
+          "replace engine", "engine teardown", "valve cover gasket", "oil pan gasket",
+          "crankshaft", "piston rings"
+        ],
+        "ar": [
+          "وجه الرأس", "وجه المحرك", "جوان رأس", "جوان وجه", "جوان غطاء الصمامات",
+          "جنزير التوقيت", "سير التوقيت", "عمود الكامات", "عمرة محرك", "عمرة المحرك",
+          "فك المحرك", "تصليح المحرك من الداخل", "حشوة الرأس", "تغيير وجه الرأس"
+        ]
+      },
+      "exceptions": {
+        "en": ["head gasket quote", "head gasket price"],
+        "ar": []
+      },
+      "why": {
+        "en": "Engine internal work involves hot coolant, fuel, heavy parts, precision timing and possible trapped pressure.",
+        "ar": "العمل داخل المحرك يتضمن سائل تبريد ساخناً ووقوداً وأجزاءً ثقيلة وتوقيتاً دقيقاً وضغطاً محتملاً."
+      },
+      "requirements": {
+        "en": [
+          "Let the engine cool completely and relieve fuel pressure before opening anything.",
+          "Support the engine and use the correct lifting equipment for heavy parts.",
+          "Do not turn the engine with the timing belt or chain removed.",
+          "Use the manufacturer's torque sequence and replace gaskets and stretch bolts as specified."
+        ],
+        "ar": [
+          "اترك المحرك يبرد تماماً وخفف ضغط الوقود قبل فتح أي جزء.",
+          "ادعم المحرك واستخدم معدات الرفع المناسبة للأجزاء الثقيلة.",
+          "لا تدوّر المحرك بعد فك سير أو جنزير التوقيت.",
+          "استخدم تسلسل العزم من الشركة المصنّعة واستبدل الحشوات والبراغي القابلة للتمدد حسب المواصفات."
+        ]
+      },
+      "professional": {
+        "en": "A qualified automotive mechanic or engine machinist",
+        "ar": "ميكانيكي سيارات مؤهل أو مختص محركات"
+      }
+    },
+    {
+      "id": "electric_shock_water",
+      "title": { "en": "Live electricity, sparks or water near electricity", "ar": "كهرباء حية أو شرر أو ماء قرب الكهرباء" },
+      "minLevel": "high",
+      "categories": ["electrical", "emergency"],
+      "triggers": {
+        "en": [
+          "electric shock", "electrical shock", "live wire", "exposed wire", "bare wire",
+          "sparks from", "electrical sparks", "sparking outlet", "water near electricity",
+          "water near the outlet", "water on electrical", "buzzing panel", "burning smell electrical",
+          "sparking", "sparks"
+        ],
+        "ar": [
+          "صعقة كهربائية", "صعق كهربائي", "سلك مكشوف", "أسلاك مكشوفة", "اسلاك مكشوفة",
+          "شرار كهربائي", "شرر كهربائي", "شرر من المقبس", "ماء مع كهرباء",
+          "ماء قرب الكهرباء", "رائحة احتراق كهربائي", "طنين في اللوحة الكهربائية", "شرار", "شرارة"
+        ]
+      },
+      "exceptions": {
+        "en": ["electric shock toy", "static shock"],
+        "ar": []
+      },
+      "why": {
+        "en": "Water and damaged wiring can make metal parts and standing water live. Touching them can cause electrocution or fire.",
+        "ar": "الماء والأسلاك التالفة قد تجعل الأجزاء المعدنية والماء الراكد تحت الجهد. لمسها قد يسبب صعقة قاتلة أو حريقاً."
+      },
+      "requirements": {
+        "en": [
+          "Do not touch the person, water or appliance until the power is off at the main switch.",
+          "Keep everyone away and call emergency services if someone is shocked or there is smoke or fire.",
+          "Have a licensed electrician find and repair the fault before using the circuit again."
+        ],
+        "ar": [
+          "لا تلمس الشخص أو الماء أو الجهاز حتى تُطفأ الكهرباء من المفتاح الرئيسي.",
+          "أبعد الجميع واتصل بالطوارئ إذا صُعق شخص أو ظهر دخان أو حريق.",
+          "استعن بكهربائي مرخّص لتحديد العطل وإصلاحه قبل استخدام الدائرة مجدداً."
+        ]
+      },
+      "professional": {
+        "en": "Emergency services and a licensed electrician",
+        "ar": "خدمات الطوارئ وكهربائي مرخّص"
+      }
+    },
+    {
+      "id": "fire_emergency",
+      "title": { "en": "Fire or burning smell", "ar": "حريق أو رائحة احتراق" },
+      "minLevel": "high",
+      "categories": ["emergency", "home", "workshop"],
+      "triggers": {
+        "en": [
+          "fire", "kitchen fire", "electrical fire", "house fire", "grease fire",
+          "burning smell", "smell of burning", "smoke from outlet", "smoke from appliance",
+          "flames", "on fire"
+        ],
+        "ar": [
+          "حريق", "حريق كهربائي", "حريق المطبخ", "حريق في البيت", "رائحة احتراق",
+          "رائحة حرق", "دخان من المقبس", "دخان من الجهاز", "لهب", "يشتعل"
+        ]
+      },
+      "exceptions": {
+        "en": ["fire extinguisher", "fire alarm test", "camp fire", "firewood", "fireplace"],
+        "ar": ["طفاية حريق", "اختبار إنذار الحريق", "حفلة شواء"]
+      },
+      "why": {
+        "en": "Fire and smoke spread quickly and can be deadly. Water on electrical or grease fires can make them worse.",
+        "ar": "الحريق والدخان ينتشران بسرعة وقد يكونان مميتين. الماء على حرائق الكهرباء أو الزيت يزيدها سوءاً."
+      },
+      "requirements": {
+        "en": [
+          "Get everyone out, stay low under smoke and call the emergency number.",
+          "Only fight a small fire with the correct extinguisher if you have a clear escape route.",
+          "Do not use water on electrical or cooking-oil fires.",
+          "Switch off power or gas only if it is safe."
+        ],
+        "ar": [
+          "أخرج الجميع وتحرك منخفضاً تحت الدخان واتصل برقم الطوارئ.",
+          "لا تحاول إطفاء إلا حريقاً صغيراً بطفاية مناسبة إذا كان لديك طريق خروج آمن.",
+          "لا تستخدم الماء على حرائق الكهرباء أو الزيت.",
+          "أطفئ الكهرباء أو الغاز فقط إذا كان ذلك آمناً."
+        ]
+      },
+      "professional": {
+        "en": "The fire service and emergency services",
+        "ar": "فرق المطافئ والطوارئ"
+      }
+    },
+    {
+      "id": "water_plumbing_caution",
+      "title": { "en": "Taps, drains and water plumbing", "ar": "الحنفيات والمصارف وسباكة المياه" },
+      "minLevel": "caution",
+      "categories": ["plumbing", "home"],
+      "triggers": {
+        "en": [
+          "tap", "taps", "faucet", "sink", "drain", "drains", "plumbing", "toilet",
+          "shower", "water pipe", "water pipes", "pipe", "pipes", "valve", "trap", "siphon",
+          "replace a kitchen tap", "kitchen tap", "bathroom tap"
+        ],
+        "ar": [
+          "حنفية", "الحنفية", "حنفيه", "خلاط ماء", "خلاط الماء", "مغسلة", "حوض المطبخ",
+          "بالوعة", "البالوعة", "تصريف", "سباكة", "مواسير مياه", "مواسير الماء", "أنبوب ماء",
+          "انبوب ماء", "صمام ماء", "صمام المياه", "مرحاض", "دش", "سيفون", "تسريب ماء",
+          "حنفية المطبخ"
+        ]
+      },
+      "exceptions": {
+        "en": ["tap dance", "tape", "tapes", "tape measure", "drain pipe diagram", "valve diagram"],
+        "ar": ["شريط لاصق"]
+      },
+      "why": {
+        "en": "Water plumbing can spill, slip or scald. Old valves and corroded pipes can fail when touched.",
+        "ar": "سباكة المياه قد تسبب انسكاباً أو انزلاقاً أو حروقاً. الصمامات القديمة والأنابيب المتآكلة قد تتعطل عند لمسها."
+      },
+      "requirements": {
+        "en": [
+          "Close the nearest isolation valve and open the tap to release pressure before loosening fittings.",
+          "Place a bucket and towels under the work area and wear eye protection.",
+          "Do not force a seized valve or old plastic fitting; stop if it cracks or leaks."
+        ],
+        "ar": [
+          "أغلق أقرب صمام عزل وافتح الحنفية لتحرير الضغط قبل فك الوصلات.",
+          "ضع دلوًا ومناشف تحت منطقة العمل وارتدِ حماية للعين.",
+          "لا تجبر صماماً ملتصقاً أو وصلة بلاستيكية قديمة؛ توقف إذا تشققت أو تسربت."
+        ]
+      },
+      "professional": {
+        "en": "A licensed plumber if a pipe or valve is damaged",
+        "ar": "سبّاك مرخّص إذا تضرر أنبوب أو صمام"
+      }
+    },
+    {
+      "id": "mains_appliances",
+      "title": { "en": "Mains-powered appliances", "ar": "الأجهزة الكهربائية المنزلية" },
+      "minLevel": "caution",
+      "categories": ["appliances", "home"],
+      "triggers": {
+        "en": [
+          "appliance", "appliances", "washing machine", "dishwasher", "refrigerator", "fridge",
+          "freezer", "oven", "stove", "electric kettle", "vacuum cleaner", "blender", "toaster",
+          "dryer", "tumble dryer", "air conditioner", "ac unit", "desk fan", "ceiling fan",
+          "mains", "mains power", "plug", "wall plug", "power cord", "electric motor"
+        ],
+        "ar": [
+          "جهاز كهربائي", "أجهزة كهربائية", "اجهزة كهربائية", "غسالة", "الغسالة", "جلاية",
+          "ثلاجة", "الثلاجة", "فريزر", "فرن", "طباخ", "غلاية كهربائية", "مكنسة",
+          "خلاط", "محمصة", "نشافة", "مكيف", "مروحة", "قابس", "فيش", "سلك كهرباء",
+          "محرك كهربائي"
+        ]
+      },
+      "exceptions": {
+        "en": ["appliance manual", "appliance label", "washing machine manual only", "refrigerator magnet", "oven glove"],
+        "ar": ["دليل الجهاز", "ملصق الجهاز", "مغناطيس الثلاجة"]
+      },
+      "why": {
+        "en": "Mains appliances can stay live inside even when switched off. Water, heat and moving parts add risk of shock, burns and cuts.",
+        "ar": "الأجهزة المنزلية قد تبقى كهربائية من الداخل حتى بعد الإطفاء. الماء والحرارة والأجزاء المتحركة تزيد خطر الصعقة والحروق والجروح."
+      },
+      "requirements": {
+        "en": [
+          "Unplug the appliance before cleaning, opening or moving it and let hot parts cool.",
+          "Do not touch with wet hands or put water on electrical parts.",
+          "Stop if the cord or plug is damaged, or if you see smoke or smell burning."
+        ],
+        "ar": [
+          "افصل الجهاز عن الكهرباء قبل تنظيفه أو فتحه أو تحريكه واترك الأجزاء الساخنة تبرد.",
+          "لا تلمسه بيد مبللة ولا تضع الماء على الأجزاء الكهربائية.",
+          "توقف إذا كان السلك أو القابس تالفاً أو ظهر دخان أو رائحة احتراق."
+        ]
+      },
+      "professional": {
+        "en": "A qualified appliance technician for internal repairs",
+        "ar": "فني أجهزة مؤهل للإصلاحات الداخلية"
+      }
+    },
+    {
+      "id": "hot_water",
+      "title": { "en": "Hot water and steam", "ar": "الماء الساخن والبخار" },
+      "minLevel": "caution",
+      "categories": ["home", "cooking", "plumbing"],
+      "triggers": {
+        "en": ["hot water", "boiling water", "kettle", "steam", "scalding", "hot tap", "boiling pot"],
+        "ar": ["ماء ساخن", "الماء الساخن", "ماء مغلي", "ماء مغلى", "ماء يغلي", "بخار", "غلاية شاي", "قدر يغلي"]
+      },
+      "exceptions": {
+        "en": ["steam train", "steam iron manual", "steam room"],
+        "ar": []
+      },
+      "why": {
+        "en": "Boiling water and steam cause deep burns quickly, and hot water can splash when a valve or lid opens.",
+        "ar": "الماء المغلي والبخار يسببان حروقاً عميقة بسرعة، والماء الساخن قد يتطاير عند فتح صمام أو غطاء."
+      },
+      "requirements": {
+        "en": [
+          "Use gloves and keep your face and hands away from the steam path.",
+          "Turn the heat off and let water cool before moving a heavy pot.",
+          "Keep children and pets out of the kitchen work area."
+        ],
+        "ar": [
+          "استخدم القفازات وأبعد وجهك ويديك عن مسار البخار.",
+          "أطفئ النار واترك الماء يبرد قبل تحريك قدر ثقيل.",
+          "أبعد الأطفال والحيوانات عن منطقة العمل في المطبخ."
+        ]
+      },
+      "professional": {
+        "en": "A doctor or burn clinic for a deep burn",
+        "ar": "طبيب أو عيادة حروق للحروق العميقة"
+      }
+    },
+    {
+      "id": "sharp_tools",
+      "title": { "en": "Sharp tools and blades", "ar": "الأدوات الحادة والشفرات" },
+      "minLevel": "caution",
+      "categories": ["carpentry", "metalwork", "workshop", "home"],
+      "triggers": {
+        "en": [
+          "knife", "knives", "blade", "blades", "scalpel", "chisel", "glass cutter",
+          "sharp tool", "sharp tools", "box cutter", "utility knife", "tin snips", "hand saw",
+          "saw", "hacksaw", "shears", "pruning shears", "glass edge"
+        ],
+        "ar": [
+          "سكين", "السكين", "سكاكين", "شفرة", "الشفرة", "موسى", "إزميل", "ازميل",
+          "أداة حادة", "أدوات حادة", "قاطع زجاج", "منشار يدوي", "منشار", "مقص حديد",
+          "مقص تقليم", "شفرة قطع"
+        ]
+      },
+      "exceptions": {
+        "en": ["saw video", "knife rack", "knife block", "saw blade package"],
+        "ar": []
+      },
+      "why": {
+        "en": "Sharp tools cut deeply when they slip, and dull or wet handles make control harder.",
+        "ar": "الأدوات الحادة تقطع بعمق عند انزلاقها، والمقابض البالية أو المبللة تصعّب التحكم بها."
+      },
+      "requirements": {
+        "en": [
+          "Cut away from your body, keep the other hand behind the blade and secure the workpiece.",
+          "Wear cut-resistant gloves where safe and keep blades sharp and dry.",
+          "Store blades in covers and put them away out of children's reach."
+        ],
+        "ar": [
+          "اقطع باتجاه بعيد عن جسمك وأبقِ يدك الأخرى خلف الشفرة وثبّت قطعة العمل.",
+          "ارتدِ قفازات مقاومة للقطع حيث يكون ذلك آمناً وأبقِ الشفرات حادة وجافة.",
+          "احفظ الشفرات في أغطيتها وأبعدها عن متناول الأطفال."
+        ]
+      },
+      "professional": {
+        "en": "A medical clinic for a deep cut or a specialist for glass work",
+        "ar": "عيادة طبية للجروح العميقة أو مختص لأعمال الزجاج"
+      }
+    },
+    {
+      "id": "dust_fumes",
+      "title": { "en": "Dust and fumes", "ar": "الغبار والأبخرة" },
+      "minLevel": "caution",
+      "categories": ["carpentry", "metalwork", "painting", "workshop", "build"],
+      "triggers": {
+        "en": [
+          "dust", "sawdust", "fumes", "paint fumes", "varnish", "spray paint", "spray painting",
+          "grinding", "sandpaper", "sanding", "drywall dust", "concrete dust", "wood dust",
+          "paint", "painting", "painting a wall", "paint a wall", "solvent", "thinner",
+          "wood stain", "epoxy fumes"
+        ],
+        "ar": [
+          "غبار", "الغبار", "أتربة", "اتربة", "أدخنة", "ادخنة", "دخان", "أبخرة", "ابخرة",
+          "بخار الدهان", "دهان", "طلاء", "دهان الجدار", "طلاء الجدار", "رمل", "تجلخ",
+          "صنفرة", "غبار الجبس", "غبار الخرسانة", "غبار الخشب", "مادة لاصقة", "مذيب", "تنر"
+        ]
+      },
+      "exceptions": {
+        "en": ["dust-free cloth", "paint color chart", "paintbrush"],
+        "ar": ["لون الدهان", "فرشاة دهان"]
+      },
+      "why": {
+        "en": "Dust and solvent fumes irritate lungs, eyes and skin. Fine dust can be explosive and some fumes are flammable or toxic.",
+        "ar": "الغبار وأبخرة المذيبات تهيج الرئتين والعينين والجلد. الغبار الناعم قد ينفجر وبعض الأبخرة قابلة للاشتعال أو سامة."
+      },
+      "requirements": {
+        "en": [
+          "Work in a ventilated space, open windows and use a suitable dust mask and goggles.",
+          "Remove ignition sources when using solvent or spray paint and keep containers closed.",
+          "Protect floors and furniture, and clean dust with a damp cloth or vacuum with a filter."
+        ],
+        "ar": [
+          "اعمل في مكان جيد التهوية وافتح النوافذ واستخدم كمامة غبار ونظارات مناسبة.",
+          "أزل مصادر الاشتعال عند استخدام مذيب أو دهان رش وأبقِ العبوات مغلقة.",
+          "احمِ الأرضيات والأثاث ونظّف الغبار بقطعة مبللة أو مكنسة بفلتر."
+        ]
+      },
+      "professional": {
+        "en": "A doctor if breathing becomes difficult or a painting contractor for large jobs",
+        "ar": "طبيب إذا صعب التنفس أو مقاول دهان للأعمال الكبيرة"
+      }
+    },
+    {
+      "id": "electrical_caution",
+      "title": { "en": "General electrical work", "ar": "أعمال الكهرباء العامة" },
+      "minLevel": "caution",
+      "categories": ["electrical", "home", "electronics"],
+      "triggers": {
+        "en": [
+          "electricity", "electrical", "electric", "wiring", "socket", "outlet", "switch",
+          "breaker", "fuse", "light bulb", "light fitting", "ceiling light", "extension cord",
+          "multimeter", "voltage tester"
+        ],
+        "ar": [
+          "كهرباء", "الكهرباء", "كهربائي", "كهربائية", "مقبس", "المقبس", "بريزة", "بريزه",
+          "فيش", "مفتاح كهرباء", "مفتاح الإنارة", "قاطع", "القاطع", "فيوز", "مصباح",
+          "لمبة", "تركيب نجفة", "سلك تمديد", "أفوميتر", "ملتيميتر"
+        ]
+      },
+      "exceptions": {
+        "en": ["electric car review", "electric toothbrush manual", "switch off the news", "light bulb joke"],
+        "ar": ["سيارة كهربائية للبيع"]
+      },
+      "why": {
+        "en": "Electrical work can cause shock or fire if a circuit is still live or a connection is loose.",
+        "ar": "أعمال الكهرباء قد تسبب صعقة أو حريقاً إذا كانت الدائرة تحت الجهد أو الوصلة مرتخية."
+      },
+      "requirements": {
+        "en": [
+          "Switch off and unplug before touching any electrical part and prove it is dead.",
+          "Keep water away and use tools with insulated handles.",
+          "Do not overload sockets or use damaged cords."
+        ],
+        "ar": [
+          "أطفئ وافصل قبل لمس أي جزء كهربائي وتأكد أنه بلا كهرباء.",
+          "أبعد الماء واستخدم أدوات بمقابض معزولة.",
+          "لا تحمّل المقابس فوق طاقتها ولا تستخدم أسلاكاً تالفة."
+        ]
+      },
+      "professional": {
+        "en": "A licensed electrician for fixed wiring or any uncertainty",
+        "ar": "كهربائي مرخّص للتوصيلات الثابتة أو عند أي شك"
+      }
+    },
+    {
+      "id": "vehicle_general_caution",
+      "title": { "en": "General vehicle repair", "ar": "إصلاح المركبات العام" },
+      "minLevel": "caution",
+      "categories": ["automotive"],
+      "triggers": {
+        "en": [
+          "car repair", "vehicle repair", "engine oil", "oil change", "change the oil",
+          "spark plug", "spark plugs", "battery", "car battery", "tire", "tyre", "wheel",
+          "change a wheel", "radiator", "coolant", "exhaust", "muffler", "gearbox", "transmission"
+        ],
+        "ar": [
+          "إصلاح سيارة", "اصلاح سيارة", "إصلاح السيارة", "إصلاح المركبة", "زيت المحرك",
+          "تغيير الزيت", "تغيير زيت", "بواجي", "شمعة احتراق", "بطارية السيارة", "بطارية",
+          "إطار", "اطار", "عجل", "تغيير عجلة", "رادياتير", "مبرد المحرك", "عادم",
+          "ناقل الحركة", "جير السيارة"
+        ]
+      },
+      "exceptions": {
+        "en": ["car battery price", "tire pressure chart", "oil change price", "battery label"],
+        "ar": ["سعر البطارية", "سعر الإطار"]
+      },
+      "why": {
+        "en": "Vehicle work involves hot surfaces, fluids, heavy parts, tight torques and stored energy.",
+        "ar": "العمل على المركبات يتضمن أسطحاً ساخنة وسوائل وأجزاءً ثقيلة وعزماً عالياً وطاقة مختزنة."
+      },
+      "requirements": {
+        "en": [
+          "Park on level ground, set the parking brake and let the engine cool.",
+          "Wear gloves and eye protection and clean up spills immediately.",
+          "Use the correct tool and the manufacturer's torque value; never work under a vehicle on a jack alone."
+        ],
+        "ar": [
+          "أوقف السيارة على أرض مستوية وشغّل فرامل اليد واترك المحرك يبرد.",
+          "ارتدِ قفازات وحماية للعين ونظّف الانسكابات فوراً.",
+          "استخدم الأداة الصحيحة وقيمة العزم من الشركة المصنّعة ولا تعمل تحت المركبة على الرافعة وحدها."
+        ]
+      },
+      "professional": {
+        "en": "A qualified mechanic for safety-critical or heavy work",
+        "ar": "ميكانيكي مؤهل للأعمال الحساسة أو الثقيلة"
+      }
+    }
+  ]
+}
diff --git a/projects/sanad/product/db/migrations/0013_safety.sql b/projects/sanad/product/db/migrations/0013_safety.sql
new file mode 100644
index 0000000..2355f84
--- /dev/null
+++ b/projects/sanad/product/db/migrations/0013_safety.sql
@@ -0,0 +1,9 @@
+-- Task 13: Safety checklist items exist before a guide is written.
+-- Safety requirements are stored with kind = 'safety' and guide_id = NULL.
+
+ALTER TABLE checklist_items
+  ALTER COLUMN guide_id DROP NOT NULL;
+
+CREATE UNIQUE INDEX checklist_items_project_kind_key_no_guide_uidx
+  ON checklist_items(project_id, kind, item_key)
+  WHERE guide_id IS NULL;
diff --git a/projects/sanad/product/messages/ar/claims.json b/projects/sanad/product/messages/ar/claims.json
index 1e96cbc..b933f62 100644
--- a/projects/sanad/product/messages/ar/claims.json
+++ b/projects/sanad/product/messages/ar/claims.json
@@ -2,7 +2,7 @@
   "checkManual": "راجع الدليل",
   "checkManualSpoken": "راجع الدليل",
   "checkManualExplain": "أُخفي هذا الرقم لأنه لم يُتحقق منه من دليل رسمي أو من قياس أدخلته أنت. راجع دليل الشركة المصنّعة أو لوحة البيانات على الجهاز قبل استخدام أي قيمة.",
-  "checkManualButtonLabel": "لماذا أُخفيت هذه القيمة؟ راجع الدليل.",
+  "checkManualButtonLabel": "لماذا أُخفي هذا الرقم؟ راجع الدليل.",
   "kinds": {
     "torque": "عزم الشد",
     "pressure": "الضغط",
@@ -13,5 +13,22 @@
     "fluid": "كمية سائل",
     "chemical": "جرعة كيميائية",
     "temperature": "درجة حرارة"
+  },
+  "factTable": {
+    "title": "المواصفات التي تم العثور عليها",
+    "description": "مواصفات تم التحقق منها كلمة بكلمة مقابل الوثائق المحفوظة.",
+    "empty": "لم يتم التحقق من أي مواصفات من وثائق المشروع بعد.",
+    "conflictTitle": "قيم متعارضة",
+    "conflictBody": "توجد حقيقتان موثقتان بالاسم نفسه وقيمتان مختلفتان: {values}. لا تُستخدم أي من القيمتين حتى تفتح الصفحات وتختار القيمة الصحيحة."
+  },
+  "factChip": {
+    "quoteButton": "اعرض الاقتباس والصفحة",
+    "quoteLabel": "اقتباس من الوثيقة",
+    "documentLabel": "الوثيقة",
+    "pageLabel": "الصفحة",
+    "openLink": "افتح الصفحة المصدر",
+    "unknownDocument": "وثيقة غير معروفة",
+    "unverifiedBadge": "غير موثّق",
+    "conflictBadge": "تعارض"
   }
 }
diff --git a/projects/sanad/product/messages/ar/preferences.json b/projects/sanad/product/messages/ar/preferences.json
new file mode 100644
index 0000000..6ee94a7
--- /dev/null
+++ b/projects/sanad/product/messages/ar/preferences.json
@@ -0,0 +1,7 @@
+{
+  "title": "خط اللغة العربية",
+  "help": "يُستخدم للنص العربي في التطبيق كله على هذا الجهاز.",
+  "defaultMark": "(افتراضي)",
+  "saveError": "تعذّر حفظ اختيار الخط. يرجى المحاولة مرة أخرى.",
+  "preview": "أهلاً بك في سند. افحص القطعة، ثم شدّ البرغي بعزم ٢٥ نيوتن·متر."
+}
diff --git a/projects/sanad/product/messages/ar/safety.json b/projects/sanad/product/messages/ar/safety.json
new file mode 100644
index 0000000..a18cb85
--- /dev/null
+++ b/projects/sanad/product/messages/ar/safety.json
@@ -0,0 +1,45 @@
+{
+  "stopButton": "توقف، هناك شيء خطأ",
+  "emergencyTitle": "مساعدة طارئة",
+  "emergencyDescription": "اتصل برقم الطوارئ أولاً إذا كان أحد في خطر، ثم اتبع الإجراءات الأولية أدناه.",
+  "defaultRequirement": "قرأت تعليمات السلامة وسألتزم بها قبل البدء.",
+  "aiLevelReason": "حدد فحص السلامة بالذكاء الاصطناعي المستوى {level}.",
+  "fallbackCautionReason": "فحص السلامة بالذكاء الاصطناعي غير متاح، لذلك الحد الأدنى هو مستوى الحذر.",
+  "section": {
+    "title": "فحص السلامة",
+    "description": "قواعد السلامة الثابتة تفحص هذا المشروع. لا يستطيع الذكاء الاصطناعي خفض المستوى."
+  },
+  "professionalOnly": {
+    "short": "لا تقم بهذا العمل بنفسك",
+    "title": "هذا العمل يحتاج إلى مختص",
+    "body": "قواعد السلامة الثابتة تصنّف هذا العمل للمختصين فقط. لا تبدأه بنفسك.",
+    "onlyExplain": "يمكنك قراءة ما يحدث وكيف تجعل المكان آمناً وماذا تسأل المختص."
+  },
+  "professionalLabel": "المختص الذي يجب الاتصال به:",
+  "reasonsTitle": "سبب هذا المستوى",
+  "hazardsTitle": "المخاطر وما يجب فعله",
+  "missingTitle": "معلومات ما زالت ناقصة",
+  "professionalRequirementsTitle": "اجعل المكان آمناً واسأل المختص",
+  "checklistTitle": "أكد كل بند سلامة قبل البدء",
+  "checklistDescription": "يجب أن يكون كل بند صحيحاً ومؤشراً عليه قبل بدء العمل.",
+  "saveError": "تعذر حفظ هذا التحديد. تحقق من اتصالك وحاول مرة أخرى.",
+  "confirmedTitle": "اكتمل فحص السلامة",
+  "confirmedBody": "تم تأكيد كل بنود السلامة. يمكنك المتابعة عندما تكون جاهزاً.",
+  "notConfirmedTitle": "لم يتم التأكيد بعد",
+  "notConfirmedBody": "تم تحديد {done} من {total} من بنود السلامة. أكد كل بند قبل البدء.",
+  "requirementsTitle": "متطلبات السلامة",
+  "emergencyBoxTitle": "معلومات الطوارئ",
+  "emergencyBoxDescription": "استخدمها إذا حدث خطأ أو أُصيب أحد.",
+  "emergency": {
+    "heading": "أرقام الطوارئ والإجراءات الأولية",
+    "callNumber": "اتصل بـ",
+    "or": "أو",
+    "countryNumbers": "أرقام الطوارئ في {country}",
+    "source": "المصدر: {source} (تم التحقق {date})",
+    "firstActions": "الإجراءات الأولية العامة",
+    "police": "الشرطة",
+    "ambulance": "الإسعاف",
+    "fire": "المطافئ",
+    "civilDefence": "الدفاع المدني"
+  }
+}
diff --git a/projects/sanad/product/messages/en/claims.json b/projects/sanad/product/messages/en/claims.json
index 6329952..63815a3 100644
--- a/projects/sanad/product/messages/en/claims.json
+++ b/projects/sanad/product/messages/en/claims.json
@@ -13,5 +13,22 @@
     "fluid": "Fluid amount",
     "chemical": "Chemical dose",
     "temperature": "Temperature"
+  },
+  "factTable": {
+    "title": "Specifications found",
+    "description": "Specifications checked word for word against the stored documents.",
+    "empty": "No specifications have been checked from the project documents yet.",
+    "conflictTitle": "Conflicting values found",
+    "conflictBody": "Two verified facts have the same name but different values: {values}. Neither value is used until you open the pages and choose the right one."
+  },
+  "factChip": {
+    "quoteButton": "Show the quote and page",
+    "quoteLabel": "Quote from the document",
+    "documentLabel": "Document",
+    "pageLabel": "Page",
+    "openLink": "Open the source page",
+    "unknownDocument": "Unknown document",
+    "unverifiedBadge": "Not verified",
+    "conflictBadge": "Conflict"
   }
 }
diff --git a/projects/sanad/product/messages/en/preferences.json b/projects/sanad/product/messages/en/preferences.json
new file mode 100644
index 0000000..fb5742e
--- /dev/null
+++ b/projects/sanad/product/messages/en/preferences.json
@@ -0,0 +1,7 @@
+{
+  "title": "Arabic font",
+  "help": "Used for Arabic text across the app on this device.",
+  "defaultMark": "(default)",
+  "saveError": "We could not save your font choice. Please try again.",
+  "preview": "أهلاً بك في سند. افحص القطعة، ثم شدّ البرغي بعزم ٢٥ نيوتن·متر."
+}
diff --git a/projects/sanad/product/messages/en/safety.json b/projects/sanad/product/messages/en/safety.json
new file mode 100644
index 0000000..bb44418
--- /dev/null
+++ b/projects/sanad/product/messages/en/safety.json
@@ -0,0 +1,45 @@
+{
+  "stopButton": "Stop, something is wrong",
+  "emergencyTitle": "Emergency help",
+  "emergencyDescription": "Call the emergency number first if anyone is in danger. Then follow the first actions below.",
+  "defaultRequirement": "I have read and will follow the safety instructions before starting.",
+  "aiLevelReason": "The AI safety check set the level to {level}.",
+  "fallbackCautionReason": "The AI safety check is unavailable, so the minimum level is caution.",
+  "section": {
+    "title": "Safety check",
+    "description": "Fixed safety rules check this project. The AI cannot lower the level."
+  },
+  "professionalOnly": {
+    "short": "Do not do this yourself",
+    "title": "This work needs a professional",
+    "body": "The fixed safety rules classify this work as professional only. Do not start it yourself.",
+    "onlyExplain": "You can read what is happening, how to make the area safe, and what to ask the professional."
+  },
+  "professionalLabel": "Professional to call:",
+  "reasonsTitle": "Why this level",
+  "hazardsTitle": "Hazards and what to do",
+  "missingTitle": "Information still missing",
+  "professionalRequirementsTitle": "Make it safe and ask the professional",
+  "checklistTitle": "Confirm every safety item before starting",
+  "checklistDescription": "Each item must be true and checked before you start work.",
+  "saveError": "Could not save that check. Please check your connection and try again.",
+  "confirmedTitle": "Safety check complete",
+  "confirmedBody": "Every safety item is confirmed. You can continue when you are ready.",
+  "notConfirmedTitle": "Not confirmed yet",
+  "notConfirmedBody": "{done} of {total} safety items are checked. Confirm every item before you start.",
+  "requirementsTitle": "Safety requirements",
+  "emergencyBoxTitle": "Emergency information",
+  "emergencyBoxDescription": "Use this if something goes wrong or someone is hurt.",
+  "emergency": {
+    "heading": "Emergency numbers and first actions",
+    "callNumber": "Call",
+    "or": "or",
+    "countryNumbers": "Emergency numbers for {country}",
+    "source": "Source: {source} (checked {date})",
+    "firstActions": "General first actions",
+    "police": "Police",
+    "ambulance": "Ambulance",
+    "fire": "Fire service",
+    "civilDefence": "Civil defence"
+  }
+}
diff --git a/projects/sanad/product/package-lock.json b/projects/sanad/product/package-lock.json
index dd01f04..6dce7c9 100644
--- a/projects/sanad/product/package-lock.json
+++ b/projects/sanad/product/package-lock.json
@@ -10,9 +10,13 @@
       "dependencies": {
         "@electric-sql/pglite": "0.6.3",
         "@electric-sql/pglite-pgvector": "0.1.3",
+        "@fontsource/almarai": "5.3.1",
         "@fontsource/cairo": "5.3.1",
         "@fontsource/ibm-plex-mono": "5.3.2",
         "@fontsource/ibm-plex-sans": "5.3.1",
+        "@fontsource/ibm-plex-sans-arabic": "5.3.1",
+        "@fontsource/noto-sans-arabic": "5.3.1",
+        "@fontsource/tajawal": "5.3.1",
         "@google/genai": "3.9.0",
         "better-auth": "1.7.30",
         "drizzle-orm": "0.45.4",
@@ -1104,6 +1108,15 @@
         "node": "^18.18.0 || ^20.9.0 || >=21.1.0"
       }
     },
+    "node_modules/@fontsource/almarai": {
+      "version": "5.3.1",
+      "resolved": "https://registry.npmjs.org/@fontsource/almarai/-/almarai-5.3.1.tgz",
+      "integrity": "sha512-MuYjH0TFTCk3bNo6No+f5nl9rXVAeMAG9JAnxu4n8TA2EvrbqLRQRKOM8d1L+3wJcd9O0ejzceKrwpoYic02yQ==",
+      "license": "OFL-1.1",
+      "funding": {
+        "url": "https://github.com/sponsors/ayuhito"
+      }
+    },
     "node_modules/@fontsource/cairo": {
       "version": "5.3.1",
       "resolved": "https://registry.npmjs.org/@fontsource/cairo/-/cairo-5.3.1.tgz",
@@ -1131,6 +1144,33 @@
         "url": "https://github.com/sponsors/ayuhito"
       }
     },
+    "node_modules/@fontsource/ibm-plex-sans-arabic": {
+      "version": "5.3.1",
+      "resolved": "https://registry.npmjs.org/@fontsource/ibm-plex-sans-arabic/-/ibm-plex-sans-arabic-5.3.1.tgz",
+      "integrity": "sha512-MGCFBnmbHH3AAsJCVVQE6MteuXGHhTub4RiRkgWog/Gqso7U1tGVQfH7Y6QgxKaF5am/b3i4g1wMvA/OpKuafw==",
+      "license": "OFL-1.1",
+      "funding": {
+        "url": "https://github.com/sponsors/ayuhito"
+      }
+    },
+    "node_modules/@fontsource/noto-sans-arabic": {
+      "version": "5.3.1",
+      "resolved": "https://registry.npmjs.org/@fontsource/noto-sans-arabic/-/noto-sans-arabic-5.3.1.tgz",
+      "integrity": "sha512-kQoLozJlnAR0r5FUiY/oeZ1B73CDFvETdtgG4nmmDaZli8R4jWWxoBQbeq2LB/jDmf9k35/NwgnZe4xfwBITcg==",
+      "license": "OFL-1.1",
+      "funding": {
+        "url": "https://github.com/sponsors/ayuhito"
+      }
+    },
+    "node_modules/@fontsource/tajawal": {
+      "version": "5.3.1",
+      "resolved": "https://registry.npmjs.org/@fontsource/tajawal/-/tajawal-5.3.1.tgz",
+      "integrity": "sha512-xsjllR8xOSK9j0mM4XU9+bSwkaPrE6mOWhG/rsdmmsag3npuPfHV+4OLTQDG+5mx6btyg1CkR/dDO0Tpm8zZfA==",
+      "license": "OFL-1.1",
+      "funding": {
+        "url": "https://github.com/sponsors/ayuhito"
+      }
+    },
     "node_modules/@formatjs/fast-memoize": {
       "version": "3.1.8",
       "resolved": "https://registry.npmjs.org/@formatjs/fast-memoize/-/fast-memoize-3.1.8.tgz",
diff --git a/projects/sanad/product/package.json b/projects/sanad/product/package.json
index 42faa08..6bc837d 100644
--- a/projects/sanad/product/package.json
+++ b/projects/sanad/product/package.json
@@ -19,9 +19,13 @@
   "dependencies": {
     "@electric-sql/pglite": "0.6.3",
     "@electric-sql/pglite-pgvector": "0.1.3",
+    "@fontsource/almarai": "5.3.1",
     "@fontsource/cairo": "5.3.1",
     "@fontsource/ibm-plex-mono": "5.3.2",
     "@fontsource/ibm-plex-sans": "5.3.1",
+    "@fontsource/ibm-plex-sans-arabic": "5.3.1",
+    "@fontsource/noto-sans-arabic": "5.3.1",
+    "@fontsource/tajawal": "5.3.1",
     "@google/genai": "3.9.0",
     "better-auth": "1.7.30",
     "drizzle-orm": "0.45.4",
diff --git a/projects/sanad/product/src/app/[locale]/layout.tsx b/projects/sanad/product/src/app/[locale]/layout.tsx
index 0126afd..0a5bbd5 100644
--- a/projects/sanad/product/src/app/[locale]/layout.tsx
+++ b/projects/sanad/product/src/app/[locale]/layout.tsx
@@ -4,10 +4,22 @@ import '@fontsource/ibm-plex-sans/600.css';
 import '@fontsource/cairo/400.css';
 import '@fontsource/cairo/500.css';
 import '@fontsource/cairo/600.css';
+import '@fontsource/ibm-plex-sans-arabic/400.css';
+import '@fontsource/ibm-plex-sans-arabic/500.css';
+import '@fontsource/ibm-plex-sans-arabic/600.css';
+import '@fontsource/noto-sans-arabic/400.css';
+import '@fontsource/noto-sans-arabic/500.css';
+import '@fontsource/noto-sans-arabic/600.css';
+import '@fontsource/tajawal/400.css';
+import '@fontsource/tajawal/500.css';
+import '@fontsource/tajawal/700.css';
+import '@fontsource/almarai/400.css';
+import '@fontsource/almarai/700.css';
 import '@fontsource/ibm-plex-mono/400.css';
 import '../globals.css';
 
 import type { Metadata } from 'next';
+import { cookies } from 'next/headers';
 import { hasLocale, NextIntlClientProvider } from 'next-intl';
 import {
   getMessages,
@@ -18,6 +30,10 @@ import { notFound } from 'next/navigation';
 import { ToastProvider } from '@/components/ui/toast';
 import { getBrandName } from '@/config/brand';
 import { getLocaleDirection, routing } from '@/i18n/routing';
+import {
+  ARABIC_FONT_COOKIE,
+  parseArabicFont,
+} from '@/modules/preferences/fonts';
 
 type LocaleLayoutProps = {
   children: React.ReactNode;
@@ -57,9 +73,13 @@ export default async function LocaleLayout({
   setRequestLocale(locale);
   const messages = await getMessages();
   const dir = getLocaleDirection(locale);
+  const cookieStore = await cookies();
+  const arabicFont = parseArabicFont(
+    cookieStore.get(ARABIC_FONT_COOKIE)?.value,
+  );
 
   return (
-    <html lang={locale} dir={dir}>
+    <html lang={locale} dir={dir} data-ar-font={arabicFont}>
       <body className="min-h-dvh bg-page text-ink antialiased">
         <NextIntlClientProvider locale={locale} messages={messages}>
           <ToastProvider>{children}</ToastProvider>
diff --git a/projects/sanad/product/src/app/api/preferences/arabic-font/route.ts b/projects/sanad/product/src/app/api/preferences/arabic-font/route.ts
new file mode 100644
index 0000000..2ba0eb9
--- /dev/null
+++ b/projects/sanad/product/src/app/api/preferences/arabic-font/route.ts
@@ -0,0 +1,43 @@
+import { NextResponse } from 'next/server';
+import { z } from 'zod';
+import { getEnv } from '@/lib/env';
+import {
+  ARABIC_FONTS,
+  ARABIC_FONT_COOKIE,
+  type ArabicFontId,
+} from '@/modules/preferences/fonts';
+import { apiRoute } from '@/server/http';
+
+const ARABIC_FONT_IDS = ARABIC_FONTS.map((font) => font.id) as [
+  ArabicFontId,
+  ...ArabicFontId[],
+];
+
+const arabicFontPreferenceSchema = z
+  .object({
+    font: z.enum(ARABIC_FONT_IDS),
+  })
+  .strict();
+
+export const POST = apiRoute(
+  {
+    auth: 'user',
+    body: arabicFontPreferenceSchema,
+  },
+  async ({ body }) => {
+    const response = NextResponse.json({ font: body.font });
+    response.cookies.set({
+      name: ARABIC_FONT_COOKIE,
+      value: body.font,
+      path: '/',
+      maxAge: 60 * 60 * 24 * 365,
+      sameSite: 'lax',
+      httpOnly: true,
+      // Same rule as the sign-in cookies: browsers drop a Secure cookie set
+      // over plain HTTP (for example a phone opening the app by LAN address),
+      // so mark it Secure whenever the app is served over HTTPS.
+      secure: new URL(getEnv().APP_URL).protocol === 'https:',
+    });
+    return response;
+  },
+);
diff --git a/projects/sanad/product/src/app/api/projects/[id]/risk/route.ts b/projects/sanad/product/src/app/api/projects/[id]/risk/route.ts
new file mode 100644
index 0000000..ff0023a
--- /dev/null
+++ b/projects/sanad/product/src/app/api/projects/[id]/risk/route.ts
@@ -0,0 +1,10 @@
+import {
+  createProjectRiskGetRoute,
+  createProjectRiskPatchRoute,
+  createProjectRiskPostRoute,
+} from '@/modules/safety/http';
+
+export const GET = createProjectRiskGetRoute();
+export const POST = createProjectRiskPostRoute();
+export const PATCH = createProjectRiskPatchRoute();
+export const PUT = createProjectRiskPatchRoute();
diff --git a/projects/sanad/product/src/app/globals.css b/projects/sanad/product/src/app/globals.css
index 38c5e57..00270d9 100644
--- a/projects/sanad/product/src/app/globals.css
+++ b/projects/sanad/product/src/app/globals.css
@@ -34,7 +34,7 @@
   --color-info-soft: #e4edf7;
 
   /* Typography */
-  --font-sans: "IBM Plex Sans", "Cairo", ui-sans-serif, system-ui, sans-serif;
+  --font-sans: "IBM Plex Sans", var(--font-arabic), ui-sans-serif, system-ui, sans-serif;
   --font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
 
   --text-xs: 0.8125rem;
@@ -62,6 +62,26 @@
   --spacing-touch-workspace: 52px;
 }
 
+:root {
+  --font-arabic: "Cairo";
+}
+
+html[data-ar-font="plex"] {
+  --font-arabic: "IBM Plex Sans Arabic";
+}
+
+html[data-ar-font="noto"] {
+  --font-arabic: "Noto Sans Arabic";
+}
+
+html[data-ar-font="tajawal"] {
+  --font-arabic: "Tajawal";
+}
+
+html[data-ar-font="almarai"] {
+  --font-arabic: "Almarai";
+}
+
 @layer base {
   html {
     font-family: var(--font-sans);
diff --git a/projects/sanad/product/src/db/schema/documents.ts b/projects/sanad/product/src/db/schema/documents.ts
index f96c4e1..734676b 100644
--- a/projects/sanad/product/src/db/schema/documents.ts
+++ b/projects/sanad/product/src/db/schema/documents.ts
@@ -1,4 +1,5 @@
 // Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
+import { sql } from 'drizzle-orm';
 import {
   boolean,
   index,
@@ -291,9 +292,9 @@ export const checklistItems = pgTable(
     projectId: text('project_id')
       .notNull()
       .references((): AnyPgColumn => projects.id, { onDelete: 'cascade' }),
-    guideId: text('guide_id')
-      .notNull()
-      .references(() => guides.id, { onDelete: 'cascade' }),
+    guideId: text('guide_id').references(() => guides.id, {
+      onDelete: 'cascade',
+    }),
     kind: text('kind').$type<ChecklistItemKind>().notNull(),
     itemKey: text('item_key').notNull(),
     checked: boolean('checked').notNull().default(false),
@@ -312,6 +313,9 @@ export const checklistItems = pgTable(
       t.kind,
       t.itemKey,
     ),
+    uniqueIndex('checklist_items_project_kind_key_no_guide_uidx')
+      .on(t.projectId, t.kind, t.itemKey)
+      .where(sql`guide_id IS NULL`),
   ],
 );
 
diff --git a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
index 73828ef..924618b 100644
--- a/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
+++ b/projects/sanad/product/src/modules/accounts/components/ProfileView.tsx
@@ -28,6 +28,7 @@ import type {
   UnitsSystem,
 } from '@/db/schema';
 import { authClient } from '@/lib/auth-client';
+import { ArabicFontPicker } from '@/modules/preferences/components/ArabicFontPicker';
 import {
   CURRENCIES,
   DELETE_CONFIRMATION_WORDS,
@@ -50,6 +51,7 @@ export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
   const tAuth = useTranslations('accounts.auth');
   const tErrors = useTranslations('errors');
   const tUi = useTranslations('ui');
+  const tPreferences = useTranslations('preferences');
   const { toast } = useToast();
 
   // Profile form state
@@ -478,6 +480,14 @@ export function ProfileView({ initialProfile, categories }: ProfileViewProps) {
         </Card>
       </Section>
 
+      <Section
+        id="profile-arabic-font"
+        title={tPreferences('title')}
+        description={tPreferences('help')}
+      >
+        <ArabicFontPicker />
+      </Section>
+
       <Section
         id="profile-password"
         title={t('passwordTitle')}
diff --git a/projects/sanad/product/src/modules/claims/components/FactChip.tsx b/projects/sanad/product/src/modules/claims/components/FactChip.tsx
new file mode 100644
index 0000000..e2303d5
--- /dev/null
+++ b/projects/sanad/product/src/modules/claims/components/FactChip.tsx
@@ -0,0 +1,110 @@
+'use client';
+
+import { useState } from 'react';
+import { Bookmark, BookOpen, ExternalLink } from 'lucide-react';
+import { useTranslations } from 'next-intl';
+import { Badge, Tech, TrustBadge } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { cn } from '@/lib/cn';
+import type { FactView } from '../types';
+
+export type FactChipProps = {
+  fact: FactView;
+  locale?: LocaleCode;
+  className?: string;
+};
+
+export function FactChip({ fact, locale, className }: FactChipProps) {
+  const t = useTranslations('claims');
+  const [open, setOpen] = useState(false);
+  const unitSuffix = fact.unit.trim().length > 0 ? ` ${fact.unit}` : '';
+  const pageNumber = fact.page !== null ? String(fact.page) : '-';
+  const documentLink =
+    fact.documentUrl ??
+    (fact.documentId
+      ? fact.page
+        ? `/api/documents/${encodeURIComponent(fact.documentId)}/file#page=${fact.page}`
+        : `/api/documents/${encodeURIComponent(fact.documentId)}/file`
+      : null);
+
+  return (
+    <div
+      data-testid="fact-chip"
+      data-fact-id={fact.id}
+      data-verified={fact.verified ? 'true' : 'false'}
+      data-conflict={fact.conflict ? 'true' : 'false'}
+      lang={locale}
+      className={cn(
+        'flex flex-col gap-2 rounded-control border border-line bg-card p-3 text-start',
+        fact.conflict && 'border-danger/40 bg-danger-soft/30',
+        className,
+      )}
+    >
+      <div className="flex flex-wrap items-center gap-2">
+        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink">
+          <Bookmark aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
+          <span>{fact.name}</span>
+        </span>
+        <Tech mono className="text-sm font-semibold text-ink">
+          {`${fact.value}${unitSuffix}`}
+        </Tech>
+        <TrustBadge level={fact.trust} />
+        {!fact.verified ? (
+          <Badge tone="warning">{t('factChip.unverifiedBadge')}</Badge>
+        ) : null}
+        {fact.conflict ? (
+          <Badge tone="danger">{t('factChip.conflictBadge')}</Badge>
+        ) : null}
+      </div>
+
+      <div>
+        <button
+          type="button"
+          data-testid="fact-quote-button"
+          aria-expanded={open}
+          onClick={() => setOpen((value) => !value)}
+          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-control border border-line bg-page px-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft hover:text-primary"
+        >
+          <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
+          <span>{t('factChip.quoteButton')}</span>
+        </button>
+      </div>
+
+      {open ? (
+        <div
+          data-testid="fact-source-details"
+          className="flex flex-col gap-1.5 rounded-control border border-line bg-page p-3 text-sm"
+        >
+          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
+            {t('factChip.quoteLabel')}
+          </p>
+          <blockquote className="border-s-4 border-primary bg-card px-3 py-2 text-sm text-ink">
+            {fact.quote}
+          </blockquote>
+          <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
+            <dt className="text-muted">{t('factChip.documentLabel')}</dt>
+            <dd className="min-w-0 break-words text-ink">
+              {fact.documentTitle ?? t('factChip.unknownDocument')}
+            </dd>
+            <dt className="text-muted">{t('factChip.pageLabel')}</dt>
+            <dd className="text-ink">
+              <Tech>{pageNumber}</Tech>
+            </dd>
+          </dl>
+          {documentLink ? (
+            <a
+              href={documentLink}
+              target="_blank"
+              rel="noopener noreferrer"
+              data-testid="fact-source-link"
+              className="mt-1 inline-flex min-h-11 items-center gap-1.5 self-start rounded-control border border-line bg-card px-3 text-sm font-medium text-primary transition-colors duration-150 hover:bg-primary-soft"
+            >
+              <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
+              <span>{t('factChip.openLink')}</span>
+            </a>
+          ) : null}
+        </div>
+      ) : null}
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/claims/components/FactTable.tsx b/projects/sanad/product/src/modules/claims/components/FactTable.tsx
new file mode 100644
index 0000000..15c8a0e
--- /dev/null
+++ b/projects/sanad/product/src/modules/claims/components/FactTable.tsx
@@ -0,0 +1,69 @@
+'use client';
+
+import { useTranslations } from 'next-intl';
+import { TriangleAlert } from 'lucide-react';
+import { Card, Notice, Section } from '@/components/ui';
+import type { LocaleCode } from '@/db/schema';
+import { cn } from '@/lib/cn';
+import type { FactView } from '../types';
+import { FactChip } from './FactChip';
+
+export type FactTableProps = {
+  facts: readonly FactView[];
+  locale?: LocaleCode;
+  className?: string;
+};
+
+export function FactTable({ facts, locale, className }: FactTableProps) {
+  const t = useTranslations('claims');
+  const conflicts = facts.filter((fact) => fact.conflict);
+  const conflictValues = Array.from(
+    new Set(conflicts.flatMap((fact) => fact.conflictValues)),
+  );
+
+  return (
+    <div data-testid="fact-table" className={cn(className)}>
+      <Section
+        id="project-facts"
+        title={t('factTable.title')}
+        description={t('factTable.description')}
+      >
+        <div className="flex flex-col gap-3">
+          {conflicts.length > 0 ? (
+            <Notice
+              tone="danger"
+              title={t('factTable.conflictTitle')}
+              live
+            >
+              <p className="inline-flex items-start gap-1.5">
+                <TriangleAlert
+                  aria-hidden="true"
+                  className="mt-0.5 h-4 w-4 shrink-0"
+                />
+                <span>
+                  {t('factTable.conflictBody', {
+                    values: conflictValues.join(' / '),
+                  })}
+                </span>
+              </p>
+            </Notice>
+          ) : null}
+
+          {facts.length === 0 ? (
+            <Card padding="md">
+              <p className="text-sm text-muted">{t('factTable.empty')}</p>
+            </Card>
+          ) : (
+            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
+              {facts.map((fact) => (
+                <li key={fact.id}>
+                  <FactChip fact={fact} locale={locale} />
+                </li>
+              ))}
+            </ul>
+          )}
+        </div>
+      </Section>
+    </div>
+  );
+}
diff --git a/projects/sanad/product/src/modules/claims/facts.ts b/projects/sanad/product/src/modules/claims/facts.ts
new file mode 100644
index 0000000..ef565c9
--- /dev/null
+++ b/projects/sanad/product/src/modules/claims/facts.ts
@@ -0,0 +1,1293 @@
+import 'server-only';
+import crypto from 'node:crypto';
+import { and, asc, desc, eq, inArray, type SQL } from 'drizzle-orm';
+import { z } from 'zod';
+import { getDb, type Db } from '@/db/client';
+import {
+  documentPages,
+  documents,
+  facts,
+  identifications,
+  projects,
+  type DocumentSourceType,
+  type TrustLevel,
+} from '@/db/schema';
+import { AppError } from '@/lib/errors';
+import { searchPassages } from '@/modules/documents/service';
````

Cut off after 3000 of 12487 lines. See the rest with: git show fa86424
