# What git recorded, round 2

Made by git, not by the worker, so it can be checked against LOGBOOK.md.

Commit: `c7947bc`

## Files changed by this task so far

```
 projects/sanad/product/content/academy/courses.json                         | 2970 +++++++++++++++++++++++++++++++++++
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json |  167 ++
 .../content/academy/lessons/agriculture/agri-drip-irrigation-basics.en.json |  167 ++
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.ar.json |  151 ++
 .../content/academy/lessons/agriculture/agri-soil-texture-hand-test.en.json |  151 ++
 .../product/content/academy/lessons/appliances/appl-rating-plate.ar.json    |  143 ++
 .../product/content/academy/lessons/appliances/appl-rating-plate.en.json    |  143 ++
 .../product/content/academy/lessons/appliances/appl-safe-isolation.ar.json  |  147 ++
 .../product/content/academy/lessons/appliances/appl-safe-isolation.en.json  |  147 ++
 .../product/content/academy/lessons/automotive/auto-main-car-parts.ar.json  |  158 ++
 .../product/content/academy/lessons/automotive/auto-main-car-parts.en.json  |  158 ++
 .../product/content/academy/lessons/automotive/auto-workshop-safety.ar.json |  148 ++
 .../product/content/academy/lessons/automotive/auto-workshop-safety.en.json |  148 ++
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.ar.json    |  138 ++
 .../content/academy/lessons/electrical/elec-breaker-panel-basics.en.json    |  138 ++
 .../content/academy/lessons/electrical/elec-hazards-and-limits.ar.json      |  143 ++
 .../content/academy/lessons/electrical/elec-hazards-and-limits.en.json      |  143 ++
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.ar.json  |  151 ++
 .../product/content/academy/lessons/plumbing/plumb-home-water-flow.en.json  |  151 ++
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.ar.json   |  146 ++
 .../product/content/academy/lessons/plumbing/plumb-pipe-materials.en.json   |  146 ++
 projects/sanad/product/db/migrations/0009_academy.sql                       |    8 +
 projects/sanad/product/messages/ar/academy.json                             |  131 ++
 projects/sanad/product/messages/en/academy.json                             |  131 ++
 projects/sanad/product/src/app/[locale]/(app)/academy/[category]/page.tsx   |   48 +
 .../sanad/product/src/app/[locale]/(app)/academy/course/[slug]/page.tsx     |  177 +++
 .../sanad/product/src/app/[locale]/(app)/academy/lesson/[slug]/page.tsx     |   69 +
 projects/sanad/product/src/app/[locale]/(app)/academy/page.tsx              |  261 +++
 projects/sanad/product/src/app/api/lessons/[id]/progress/route.ts           |   17 +
 projects/sanad/product/src/app/api/lessons/[id]/quiz/route.ts               |   44 +
 projects/sanad/product/src/config/nav.ts                                    |    2 +-
 projects/sanad/product/src/db/schema/learning.ts                            |    6 +
 projects/sanad/product/src/db/seed.ts                                       |    3 +
 projects/sanad/product/src/modules/academy/components/CourseCard.tsx        |  164 ++
 projects/sanad/product/src/modules/academy/components/FieldMap.tsx          |  111 ++
 projects/sanad/product/src/modules/academy/components/GoodToKnow.tsx        |  111 ++
 projects/sanad/product/src/modules/academy/components/LessonBody.tsx        |  389 +++++
 projects/sanad/product/src/modules/academy/components/LessonReader.tsx      |  442 ++++++
 projects/sanad/product/src/modules/academy/components/ProgressBar.tsx       |   48 +
 projects/sanad/product/src/modules/academy/components/Quiz.tsx              |  383 +++++
 projects/sanad/product/src/modules/academy/loader.ts                        |  422 +++++
 projects/sanad/product/src/modules/academy/quiz.ts                          |  183 +++
 projects/sanad/product/src/modules/academy/service.ts                       | 1423 +++++++++++++++++
 projects/sanad/product/src/modules/academy/types.ts                         |  527 +++++++
 projects/sanad/product/src/modules/academy/user-data.ts                     |    8 +-
 projects/sanad/product/tests/e2e/academy.spec.ts                            |  146 ++
 projects/sanad/product/tests/unit/academy/content.test.ts                   |  314 ++++
 projects/sanad/product/tests/unit/academy/service.test.ts                   |  605 +++++++
 projects/sanad/product/tests/unit/accounts/account-lifecycle.test.ts        |   35 +-
 projects/sanad/product/tests/unit/db/migrations.test.ts                     |    1 +
 50 files changed, 12159 insertions(+), 4 deletions(-)
```

## Exact changes in this round

````diff
diff --git a/projects/sanad/product/content/academy/courses.json b/projects/sanad/product/content/academy/courses.json
new file mode 100644
index 0000000..89b6737
--- /dev/null
+++ b/projects/sanad/product/content/academy/courses.json
@@ -0,0 +1,2970 @@
+{
+  "version": 1,
+  "categories": [
+    {
+      "slug": "automotive",
+      "levels": [
+        {
+          "level": 1,
+          "modules": [
+            {
+              "slug": "auto-l1-basics",
+              "title": {
+                "en": "Safety and How a Car Works",
+                "ar": "السلامة وكيف تعمل السيارة"
+              },
+              "summary": {
+                "en": "Work safely around a parked car, recognise its main assemblies, and read basic dashboard warnings.",
+                "ar": "العمل بأمان حول السيارة المتوقفة، والتعرف على أجزائها الرئيسية، وفهم إشارات التحذير الأساسية في لوحة العدادات."
+              },
+              "lessons": [
+                {
+                  "slug": "auto-workshop-safety",
+                  "title": {
+                    "en": "Workshop Safety Around Vehicles",
+                    "ar": "سلامة العمل حول السيارات"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Prepare a level, well-ventilated work area before touching a vehicle",
+                      "ar": "تجهيز مكان عمل مستوٍ وجيد التهوية قبل البدء بأي فحص للسيارة"
+                    },
+                    {
+                      "en": "Explain why wheel chocks and axle stands are essential whenever lifting a car",
+                      "ar": "توضيح أهمية مصدات العجلات وحوامل المحور عند رفع السيارة"
+                    },
+                    {
+                      "en": "Recognise hot surfaces, moving belts, and chemical hazards under the bonnet",
+                      "ar": "تمييز الأسطح الساخنة والسيور المتحركة ومخاطر السوائل أسفل غطاء المحرك"
+                    }
+                  ],
+                  "requires": [],
+                  "minutes": 12
+                },
+                {
+                  "slug": "auto-main-car-parts",
+                  "title": {
+                    "en": "The Main Parts of a Car and What They Do",
+                    "ar": "الأجزاء الرئيسية في السيارة ووظيفة كل منها"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Locate the main under-bonnet components safely on a cold engine",
+                      "ar": "تحديد مواقع المكونات الرئيسية أسفل غطاء المحرك بأمان عندما يكون المحرك باردًا"
+                    },
+                    {
+                      "en": "Describe how the engine, drivetrain, brakes, steering, and electrical system work together",
+                      "ar": "وصف كيفية تكامل عمل المحرك ونظام نقل الحركة والمكابح والتوجيه والنظام الكهربائي"
+                    },
+                    {
+                      "en": "Distinguish routine check points from assemblies that require specialist equipment",
+                      "ar": "التمييز بين نقاط الفحص الدورية والأنظمة التي تتطلب معدات متخصصة"
+                    }
+                  ],
+                  "requires": ["auto-workshop-safety"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "auto-dashboard-warning-lights",
+                  "title": {
+                    "en": "Reading Dashboard Warning Lights",
+                    "ar": "فهم إشارات التحذير في لوحة العدادات"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Tell the difference between red stop-now warnings and amber service alerts",
+                      "ar": "التمييز بين التحذيرات الحمراء التي تستوجب التوقف الفوري والتنبيهات الصفراء للصيانة"
+                    },
+                    {
+                      "en": "Decide when to pull over safely versus when to schedule an inspection",
+                      "ar": "تحديد متى يجب التوقف الآمن فورًا ومتى يكفي حجز موعد للفحص"
+                    }
+                  ],
+                  "requires": ["auto-main-car-parts"],
+                  "minutes": 12
+                }
+              ]
+            },
+            {
+              "slug": "auto-l1-routine-checks",
+              "title": {
+                "en": "Everyday Owner Checks",
+                "ar": "الفحوصات اليومية لمالك السيارة"
+              },
+              "summary": {
+                "en": "Inspect fluids, tyres, wipers, and exterior lights using the vehicle handbook.",
+                "ar": "فحص السوائل والإطارات والمساحات والأنوار الخارجية بالاعتماد على كتيّب السيارة."
+              },
+              "lessons": [
+                {
+                  "slug": "auto-fluid-level-checks",
+                  "title": {
+                    "en": "Checking Oil, Coolant, and Washer Fluid",
+                    "ar": "فحص مستوى الزيت وسائل التبريد وماء المساحات"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Read dipsticks and translucent reservoirs accurately on level ground",
+                      "ar": "قراءة مقياس الزيت والخزانات الشفافة بدقة على أرض مستوية"
+                    },
+                    {
+                      "en": "Match replacement fluids to the exact specification in the owner manual",
+                      "ar": "مطابقة السوائل البديلة مع المواصفة المذكورة في كتيّب المالك"
+                    }
+                  ],
+                  "requires": ["auto-main-car-parts"],
+                  "minutes": 14
+                },
+                {
+                  "slug": "auto-tyre-inspection",
+                  "title": {
+                    "en": "Reading Tyre Condition and Wear Patterns",
+                    "ar": "فحص حالة الإطارات وأنماط التآكل"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Spot uneven tread wear, sidewall cracks, and embedded objects early",
+                      "ar": "اكتشاف التآكل غير المتساوي وتشققات الجدار الجانبي والأجسام العالقة مبكرًا"
+                    },
+                    {
+                      "en": "Find the recommended pressure placard on the vehicle door pillar or fuel flap",
+                      "ar": "إيجاد ملصق ضغط الإطارات الموصى به على قائم الباب أو غطاء الوقود"
+                    }
+                  ],
+                  "requires": ["auto-workshop-safety"],
+                  "minutes": 12
+                },
+                {
+                  "slug": "auto-lights-and-wipers",
+                  "title": {
+                    "en": "Checking Exterior Lights and Wiper Blades",
+                    "ar": "فحص الأنوار الخارجية وشفرات المساحات"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Perform a complete walk-around check of headlights, indicators, and brake lights",
+                      "ar": "تنفيذ فحص شامل للمصابيح الأمامية والإشارات وأضواء المكابح"
+                    },
+                    {
+                      "en": "Identify streaking wiper blades and safe replacement clip styles",
+                      "ar": "تمييز شفرات المساحات التالفة وأنواع مشابك التثبيت الآمنة"
+                    }
+                  ],
+                  "requires": ["auto-main-car-parts"],
+                  "minutes": 10
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 2,
+          "modules": [
+            {
+              "slug": "auto-l2-basic-servicing",
+              "title": {
+                "en": "Scheduled Maintenance Basics",
+                "ar": "أساسيات الصيانة الدورية"
+              },
+              "summary": {
+                "en": "Replace air and cabin filters, plan an oil service cleanly, and care for the battery.",
+                "ar": "تبديل فلاتر الهواء والمقصورة، والتخطيط لتغيير الزيت بنظافة، والعناية بالبطارية."
+              },
+              "lessons": [
+                {
+                  "slug": "auto-air-cabin-filters",
+                  "title": {
+                    "en": "Replacing Engine Air and Cabin Filters",
+                    "ar": "تبديل فلتر هواء المحرك وفلتر المقصورة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain how clogged filters affect airflow, comfort, and fuel economy",
+                      "ar": "توضيح أثر انسداد الفلاتر على تدفق الهواء والراحة واستهلاك الوقود"
+                    },
+                    {
+                      "en": "Fit a replacement filter in the correct airflow direction and reseal the housing",
+                      "ar": "تركيب الفلتر الجديد باتجاه التدفق الصحيح وإحكام إغلاق غطائه"
+                    }
+                  ],
+                  "requires": ["auto-fluid-level-checks"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "auto-oil-service-principles",
+                  "title": {
+                    "en": "Oil and Filter Service Principles",
+                    "ar": "مبادئ تغيير زيت المحرك والفلتر"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Prepare drain pans, new crush washers, and manual specifications before draining oil",
+                      "ar": "تجهيز حوض التصريف والحشية الجديدة ومواصفات الكتيّب قبل تفريغ الزيت"
+                    },
+                    {
+                      "en": "Store and dispose of used oil and filters responsibly",
+                      "ar": "تخزين الزيت المستعمل والفلتر القديم والتخلص منهما بطريقة مسؤولة"
+                    }
+                  ],
+                  "requires": ["auto-workshop-safety", "auto-fluid-level-checks"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "auto-battery-care",
+                  "title": {
+                    "en": "Battery Inspection and Safe Jump-Starting",
+                    "ar": "فحص البطارية والتشغيل الآمن بكابلات الاشتراك"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Inspect battery terminals, hold-down clamps, and case condition safely",
+                      "ar": "فحص أقطاب البطارية ومثبتها وحالة جسمها بأمان"
+                    },
+                    {
+                      "en": "Follow the correct connection and disconnection sequence for jump leads",
+                      "ar": "اتباع التسلسل الصحيح لتوصيل وفصل كابلات الاشتراك"
+                    }
+                  ],
+                  "requires": ["auto-workshop-safety", "auto-main-car-parts"],
+                  "minutes": 15
+                }
+              ]
+            },
+            {
+              "slug": "auto-l2-brakes-cooling",
+              "title": {
+                "en": "Brakes, Wheels, and Cooling Essentials",
+                "ar": "أساسيات المكابح والعجلات ونظام التبريد"
+              },
+              "summary": {
+                "en": "Understand safe wheel changing, brake wear inspection, and cooling system health.",
+                "ar": "فهم تبديل العجلات بأمان، وفحص تآكل المكابح، وسلامة نظام التبريد."
+              },
+              "lessons": [
+                {
+                  "slug": "auto-wheel-change-safety",
+                  "title": {
+                    "en": "Safe Wheel Removal and Refitting",
+                    "ar": "فك وتركيب العجلة بأمان"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Locate manufacturer-approved jacking points and support the car properly",
+                      "ar": "تحديد نقاط الرفع المعتمدة من الشركة المصنّعة وتدعيم السيارة بشكل سليم"
+                    },
+                    {
+                      "en": "Tighten wheel fasteners in a star pattern and verify using a torque wrench and manual spec",
+                      "ar": "شدّ براغي العجلة بنمط نجمي والتحقق منها بمفتاح العزم وفق مواصفة الكتيّب"
+                    }
+                  ],
+                  "requires": ["auto-workshop-safety", "auto-tyre-inspection"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "auto-brake-wear-inspection",
+                  "title": {
+                    "en": "Inspecting Brake Pads, Discs, and Hoses",
+                    "ar": "فحص تيل المكابح والأقراص والخراطيم"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Identify worn pads, scored discs, and cracked flexible brake hoses visually",
+                      "ar": "تمييز تآكل التيل وتخدد الأقراص وتشقق خراطيم المكابح المرنة بالفحص البصري"
+                    },
+                    {
+                      "en": "Recognise spongy pedal or fluid leak symptoms that require stopping immediately",
+                      "ar": "التعرف على أعراض الدواسة الإسفنجية أو تسرب السائل التي تستوجب التوقف فورًا"
+                    }
+                  ],
+                  "requires": ["auto-wheel-change-safety"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "auto-cooling-system-health",
+                  "title": {
+                    "en": "How the Cooling System Prevents Overheating",
+                    "ar": "كيف يمنع نظام التبريد ارتفاع حرارة المحرك"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Trace coolant circulation through the radiator, thermostat, pump, and heater core",
+                      "ar": "تتبع دورة سائل التبريد عبر المبرد والثرموستات والمضخة ومبادل التدفئة"
+                    },
+                    {
+                      "en": "Spot swollen hoses, crusty seepage marks, and thermostat failure symptoms",
+                      "ar": "رصد انتفاخ الخراطيم وآثار التهريب وأعراض عطل الثرموستات"
+                    }
+                  ],
+                  "requires": ["auto-fluid-level-checks"],
+                  "minutes": 15
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 3,
+          "modules": [
+            {
+              "slug": "auto-l3-fault-diagnosis",
+              "title": {
+                "en": "Structured Automotive Fault Diagnosis",
+                "ar": "التشخيص المنهجي لأعطال السيارات"
+              },
+              "summary": {
+                "en": "Read OBD trouble codes in context, separate fuel and ignition issues, and diagnose charging faults.",
+                "ar": "قراءة رموز الأعطال في سياقها، والتمييز بين أعطال الوقود والإشعال، وتشخيص أعطال الشحن."
+              },
+              "lessons": [
+                {
+                  "slug": "auto-obd-codes-context",
+                  "title": {
+                    "en": "Using Trouble Codes Without Guessing Parts",
+                    "ar": "استخدام رموز الأعطال دون تبديل عشوائي للقطع"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain why a fault code points to a circuit or symptom rather than a guaranteed bad part",
+                      "ar": "توضيح سبب دلالة رمز العطل على دائرة أو عرض وليس بالضرورة قطعة تالفة"
+                    },
+                    {
+                      "en": "Combine live data, visual checks, and service procedures before ordering components",
+                      "ar": "الجمع بين البيانات الحية والفحص البصري وإجراءات الصيانة قبل طلب القطع"
+                    }
+                  ],
+                  "requires": ["auto-dashboard-warning-lights", "auto-battery-care"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "auto-starting-charging-faults",
+                  "title": {
+                    "en": "Diagnosing No-Crank and Charging Problems",
+                    "ar": "تشخيص أعطال عدم الدوران ونظام الشحن"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Separate weak battery, poor earth strap, starter, and alternator symptoms logically",
+                      "ar": "الفصل المنطقي بين أعراض ضعف البطارية وسوء التأريض وبادئ التشغيل والمولد"
+                    },
+                    {
+                      "en": "Check belt tension, cable corrosion, and fuse integrity before replacing assemblies",
+                      "ar": "فحص شد السير وتآكل الكابلات وسلامة الفيوزات قبل استبدال الوحدات"
+                    }
+                  ],
+                  "requires": ["auto-battery-care"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "auto-misfire-intake-leaks",
+                  "title": {
+                    "en": "Understanding Engine Misfires and Air Leaks",
+                    "ar": "فهم تقطيع المحرك وتسربات الهواء"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Describe how air, fuel, compression, and spark interact in each cylinder",
+                      "ar": "وصف تفاعل الهواء والوقود والانضغاط والشرارة داخل كل أسطوانة"
+                    },
+                    {
+                      "en": "Spot split intake boots, loose vacuum hoses, and fouled ignition components",
+                      "ar": "اكتشاف تشقق خراطيم السحب وانفلات أنابيب التخلخل وتلف مكونات الإشعال"
+                    }
+                  ],
+                  "requires": ["auto-air-cabin-filters", "auto-obd-codes-context"],
+                  "minutes": 20
+                }
+              ]
+            },
+            {
+              "slug": "auto-l3-chassis-drivetrain",
+              "title": {
+                "en": "Suspension, Steering, and Braking Systems",
+                "ar": "أنظمة التعليق والتوجيه والمكابح"
+              },
+              "summary": {
+                "en": "Diagnose suspension noises, understand steering geometry, and recognise hydraulic brake service boundaries.",
+                "ar": "تشخيص أصوات نظام التعليق، وفهم هندسة التوجيه، ومعرفة حدود صيانة المكابح الهيدروليكية."
+              },
+              "lessons": [
+                {
+                  "slug": "auto-suspension-wear-signs",
+                  "title": {
+                    "en": "Diagnosing Clunks, Bounces, and Worn Bushings",
+                    "ar": "تشخيص أصوات الطقطقة والاهتزاز وتآكل الجلب"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Match common road noises to shock absorbers, drop links, bushings, and ball joints",
+                      "ar": "ربط أصوات الطريق الشائعة بممتصات الصدمات وأعمدة التوازن والجلب والمفاصل الكروية"
+                    },
+                    {
+                      "en": "Explain why compressed coil springs pose a severe injury hazard without specialist presses",
+                      "ar": "توضيح خطورة نوابض التعليق المضغوطة دون مكابس متخصصة"
+                    }
+                  ],
+                  "requires": ["auto-wheel-change-safety"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "auto-steering-alignment-basics",
+                  "title": {
+                    "en": "Steering Feel and Wheel Alignment",
+                    "ar": "إحساس التوجيه وميزان العجلات"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Connect pulling, off-centre steering, and edge tyre wear to alignment angles",
+                      "ar": "ربط انحراف السيارة وميلان المقود وتآكل حواف الإطارات بزوايا الميزان"
+                    },
+                    {
+                      "en": "Know which worn parts must be replaced before a workshop alignment can hold",
+                      "ar": "معرفة القطع المتآكلة التي يجب تبديلها قبل إجراء ميزان العجلات في الورشة"
+                    }
+                  ],
+                  "requires": ["auto-tyre-inspection", "auto-suspension-wear-signs"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "auto-brake-hydraulics-overview",
+                  "title": {
+                    "en": "Brake Hydraulics, ABS, and Fluid Service",
+                    "ar": "النظام الهيدروليكي للمكابح ومانع الانغلاق وسائل المكابح"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain why brake fluid absorbs moisture over time and needs periodic renewal",
+                      "ar": "توضيح سبب امتصاص سائل المكابح للرطوبة مع الوقت وحاجته للتبديل الدوري"
+                    },
+                    {
+                      "en": "Understand how ABS wheel speed sensors work and when specialist bleeding tools are needed",
+                      "ar": "فهم عمل حساسات سرعة العجلات في مانع الانغلاق ومتى يلزم استخدام أدوات تنفيس متخصصة"
+                    }
+                  ],
+                  "requires": ["auto-brake-wear-inspection"],
+                  "minutes": 18
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 4,
+          "modules": [
+            {
+              "slug": "auto-l4-service-documentation",
+              "title": {
+                "en": "Workshop Standards and Service Documentation",
+                "ar": "معايير الورش وتوثيق الصيانة"
+              },
+              "summary": {
+                "en": "Work strictly from factory service manuals, wiring diagrams, and verifiable inspection records.",
+                "ar": "العمل بدقة وفق كتيّبات الصيانة المصنعية ومخططات التوصيل وسجلات الفحص الموثّقة."
+              },
+              "lessons": [
+                {
+                  "slug": "auto-reading-factory-manuals",
+                  "title": {
+                    "en": "Navigating Factory Service Procedures and Specs",
+                    "ar": "قراءة إجراءات ومواصفات كتيّبات الصيانة المصنعية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Verify vehicle identification codes, engine variants, and build dates before selecting a procedure",
+                      "ar": "التحقق من رقم الهيكل وطراز المحرك وتاريخ الصنع قبل اختيار إجراء الصيانة"
+                    },
+                    {
+                      "en": "Follow tightening sequences, one-time-use fastener notices, and clearance tables accurately",
+                      "ar": "اتباع تسلسل الشد وتنبيهات البراغي أحادية الاستخدام وجداول الخلوص بدقة"
+                    }
+                  ],
+                  "requires": ["auto-obd-codes-context"],
+                  "minutes": 20
+                },
+                {
+                  "slug": "auto-wiring-diagram-reading",
+                  "title": {
+                    "en": "Reading Automotive Wiring Diagrams",
+                    "ar": "قراءة المخططات الكهربائية للسيارات"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Trace power feeds, relays, connectors, and earth points across schematic pages",
+                      "ar": "تتبع خطوط التغذية والمرحلات والفيش ونقاط التأريض عبر صفحات المخطط"
+                    },
+                    {
+                      "en": "Plan non-destructive connector checks without damaging terminal pins",
+                      "ar": "التخطيط لفحص الوصلات دون إتلاف دبابيس المقابس"
+                    }
+                  ],
+                  "requires": ["auto-starting-charging-faults"],
+                  "minutes": 22
+                },
+                {
+                  "slug": "auto-inspection-records",
+                  "title": {
+                    "en": "Building Reliable Maintenance and Fault Histories",
+                    "ar": "بناء سجلات صيانة وأعطال موثوقة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Record parts, measurements, and test results so recurring issues are solved faster",
+                      "ar": "تدوين القطع والقياسات ونتائج الفحوصات لتسريع حل الأعطال المتكررة"
+                    },
+                    {
+                      "en": "Prepare clear hand-off notes when referring complex faults to a specialist workshop",
+                      "ar": "إعداد ملاحظات تسليم واضحة عند إحالة الأعطال المعقدة إلى ورشة متخصصة"
+                    }
+                  ],
+                  "requires": ["auto-reading-factory-manuals"],
+                  "minutes": 15
+                }
+              ]
+            },
+            {
+              "slug": "auto-l4-modern-safety-limits",
+              "title": {
+                "en": "High-Risk and Modern Vehicle Systems",
+                "ar": "الأنظمة الحديثة وعالية الخطورة في السيارات"
+              },
+              "summary": {
+                "en": "Recognise specialist training boundaries for hybrid high-voltage, airbags, and refrigerant systems.",
+                "ar": "معرفة حدود التدريب المختص لأنظمة السيارات الهجينة عالية الجهد والوسائد الهوائية وغاز التكييف."
+              },
+              "lessons": [
+                {
+                  "slug": "auto-hybrid-ev-boundaries",
+                  "title": {
+                    "en": "Hybrid and Electric Vehicle High-Voltage Boundaries",
+                    "ar": "حدود السلامة في السيارات الهجينة والكهربائية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Identify high-voltage orange cabling and components that must never be opened without certification",
+                      "ar": "تمييز الكابلات البرتقالية عالية الجهد والمكونات التي يمنع فتحها دون تأهيل معتمد"
+                    },
+                    {
+                      "en": "Understand safe owner-level checks versus accredited high-voltage technician work",
+                      "ar": "التفريق بين الفحوصات الآمنة للمالك والأعمال المقتصرة على فني الجهد العالي المعتمد"
+                    }
+                  ],
+                  "requires": ["auto-workshop-safety", "auto-wiring-diagram-reading"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "auto-srs-airbag-caution",
+                  "title": {
+                    "en": "Supplemental Restraint and Airbag Safety",
+                    "ar": "السلامة مع أنظمة الوسائد الهوائية وأحزمة الشد المسبق"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Recognise yellow SRS wiring and pyrotechnic inflator hazards during interior work",
+                      "ar": "تمييز أسلاك الوسائد الهوائية الصفراء ومخاطر وحدات النفخ أثناء الأعمال الداخلية"
+                    },
+                    {
+                      "en": "Explain why SRS faults require manufacturer procedures and trained technicians",
+                      "ar": "توضيح سبب تطلب أعطال الوسائد الهوائية إجراءات الشركة المصنّعة وفنيين مدرّبين"
+                    }
+                  ],
+                  "requires": ["auto-reading-factory-manuals"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "auto-ac-refrigerant-rules",
+                  "title": {
+                    "en": "Vehicle Air Conditioning and Refrigerant Rules",
+                    "ar": "تكييف السيارة وقواعد التعامل مع غاز التبريد"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Understand why pressurised refrigerant circuits must never be vented to the air",
+                      "ar": "فهم سبب منع تفريغ دوائر غاز التبريد المضغوطة في الهواء"
+                    },
+                    {
+                      "en": "Separate safe cabin-filter and airflow checks from licensed A/C recovery service",
+                      "ar": "الفصل بين فحص فلتر المقصورة وتدفق الهواء وبين خدمة سحب وتعبئة الغاز المرخّصة"
+                    }
+                  ],
+                  "requires": ["auto-air-cabin-filters"],
+                  "minutes": 15
+                }
+              ]
+            }
+          ]
+        }
+      ]
+    },
+    {
+      "slug": "plumbing",
+      "levels": [
+        {
+          "level": 1,
+          "modules": [
+            {
+              "slug": "plumb-l1-home-water",
+              "title": {
+                "en": "Home Water Supply, Drainage, and Pipes",
+                "ar": "شبكة المياه والصرف والأنابيب المنزلية"
+              },
+              "summary": {
+                "en": "Trace how clean water enters and waste water leaves a home, shut off valves confidently, and identify common pipe materials.",
+                "ar": "تتبع مسار دخول المياه النظيفة وخروج مياه الصرف في المنزل، وإغلاق المحابس بثقة، وتمييز مواد الأنابيب الشائعة."
+              },
+              "lessons": [
+                {
+                  "slug": "plumb-home-water-flow",
+                  "title": {
+                    "en": "How Water Reaches and Leaves a Home, and Where to Shut It Off",
+                    "ar": "كيف تصل المياه إلى المنزل وتغادره، وأين تغلق المحابس"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Trace the path from the main supply and roof tank to taps, and from drains out to the sewer",
+                      "ar": "تتبع مسار المياه من الخط الرئيسي والخزان إلى الصنابير، ومن المصارف إلى شبكة الصرف"
+                    },
+                    {
+                      "en": "Locate and test fixture shut-off valves and the main isolation valve before an emergency",
+                      "ar": "تحديد مواقع محابس الإغلاق الفرعية والمحبس الرئيسي والتحقق من عملها قبل الطوارئ"
+                    },
+                    {
+                      "en": "Explain the role of water traps in blocking drain odours",
+                      "ar": "توضيح دور السيفونات في منع ارتداد روائح الصرف الصحي"
+                    }
+                  ],
+                  "requires": [],
+                  "minutes": 12
+                },
+                {
+                  "slug": "plumb-pipe-materials",
+                  "title": {
+                    "en": "Recognising Common Pipe Materials",
+                    "ar": "تمييز مواد الأنابيب الشائعة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Distinguish PPR, PEX, PVC, copper, and galvanised steel pipes by look and use",
+                      "ar": "التمييز بين أنابيب البولي بروبلين الحراري وPEX وPVC والنحاس والحديد المجلفن حسب الشكل والاستخدام"
+                    },
+                    {
+                      "en": "Match supply pipes versus drainage pipes to their typical joining methods",
+                      "ar": "ربط أنابيب التغذية وأنابيب الصرف بطرق الوصل المناسبة لكل نوع"
+                    },
+                    {
+                      "en": "Recognise ageing or corroded pipes that need careful handling or replacement",
+                      "ar": "التعرف على الأنابيب القديمة أو المتآكلة التي تتطلب تعاملاً حذرًا أو استبدالاً"
+                    }
+                  ],
+                  "requires": ["plumb-home-water-flow"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "plumb-basic-hand-tools",
+                  "title": {
+                    "en": "Essential Plumbing Hand Tools and Seals",
+                    "ar": "الأدوات اليدوية الأساسية ومواد العزل في السباكة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Choose the right spanner or adjustable pliers without crushing chrome or brass fittings",
+                      "ar": "اختيار المفتاح أو الكماشة المناسبة دون إتلاف الوصلات النحاسية أو المطلية بالكروم"
+                    },
+                    {
+                      "en": "Explain when thread tape is used versus when rubber washers create the seal",
+                      "ar": "توضيح متى يُستخدم شريط التفلون ومتى تعتمد الوصلة على الحشية المطاطية للإحكام"
+                    }
+                  ],
+                  "requires": ["plumb-home-water-flow"],
+                  "minutes": 12
+                }
+              ]
+            },
+            {
+              "slug": "plumb-l1-everyday-care",
+              "title": {
+                "en": "Simple Fixture Care and Leak Checks",
+                "ar": "العناية البسيطة بالخلاطات وفحص التسربات"
+              },
+              "summary": {
+                "en": "Clean aerators, clear sink traps, and spot hidden leaks around fixtures.",
+                "ar": "تنظيف مصفيات الصنابير، وتسليك سيفونات الأحواض، واكتشاف التسربات الخفية حول التركيبات."
+              },
+              "lessons": [
+                {
+                  "slug": "plumb-aerator-cleaning",
+                  "title": {
+                    "en": "Restoring Low Tap Flow by Cleaning Aerators",
+                    "ar": "استعادة تدفق الصنبور الضعيف بتنظيف المصفاة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Unscrew a tap aerator without scratching the spout finish",
+                      "ar": "فك مصفاة الصنبور دون خدش الطلاء الخارجي"
+                    },
+                    {
+                      "en": "Reassemble the screen and sealing washer in the right order",
+                      "ar": "إعادة تركيب الشبكة والحشية المطاطية بالترتيب الصحيح"
+                    }
+                  ],
+                  "requires": ["plumb-basic-hand-tools"],
+                  "minutes": 10
+                },
+                {
+                  "slug": "plumb-clearing-sink-trap",
+                  "title": {
+                    "en": "Clearing a Slow Sink Trap Safely",
+                    "ar": "تنظيف سيفون الحوض البطيء بأمان"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Remove, rinse, and refit a P-trap cleanly using a bucket and hand-tight nuts",
+                      "ar": "فك السيفون وشطفه وإعادة تركيبه بنظافة باستخدام دلو وشد الصواميل يدويًا"
+                    },
+                    {
+                      "en": "Explain why caustic drain chemicals can harm pipes, seals, and skin",
+                      "ar": "توضيح أضرار المواد الكيميائية الكاوية لتسليك المجاري على الأنابيب والحشيات والجلد"
+                    }
+                  ],
+                  "requires": ["plumb-home-water-flow"],
+                  "minutes": 14
+                },
+                {
+                  "slug": "plumb-finding-hidden-leaks",
+                  "title": {
+                    "en": "Checking for Silent Leaks with the Water Meter",
+                    "ar": "كشف التسربات الصامتة باستخدام عداد المياه"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Use the water meter leak indicator when every tap is closed",
+                      "ar": "استخدام مؤشر التسرب في عداد المياه عند إغلاق جميع الصنابير"
+                    },
+                    {
+                      "en": "Test toilet cisterns and flexible hoses for slow unseen drips",
+                      "ar": "فحص صناديق طرد المراحيض وخراطيم التغذية المرنة لاكتشاف التسرب البطيء"
+                    }
+                  ],
+                  "requires": ["plumb-home-water-flow"],
+                  "minutes": 12
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 2,
+          "modules": [
+            {
+              "slug": "plumb-l2-faucets-toilets",
+              "title": {
+                "en": "Servicing Mixers, Hoses, and Cisterns",
+                "ar": "صيانة الخلاطات والخراطيم وصناديق الطرد"
+              },
+              "summary": {
+                "en": "Repair dripping taps, swap worn flexible hoses, and service toilet fill and flush valves.",
+                "ar": "إصلاح الصنابير المقطّرة، وتبديل الخراطيم المرنة التالفة، وصيانة صمامات التعبئة والطرد في المرحاض."
+              },
+              "lessons": [
+                {
+                  "slug": "plumb-mixer-cartridges",
+                  "title": {
+                    "en": "Replacing Washers and Ceramic Mixer Cartridges",
+                    "ar": "تبديل الجوانات وقلوب الخلاطات السيراميكية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Isolate both hot and cold feeds and release residual pressure before opening a mixer",
+                      "ar": "إغلاق خطي البارد والساخن وتفريغ الضغط المتبقي قبل فك الخلاط"
+                    },
+                    {
+                      "en": "Match an old cartridge or washer accurately by taking it to the supplier",
+                      "ar": "مطابقة القلب أو الحشية القديمة بدقة بأخذها كنموذج عند الشراء"
+                    }
+                  ],
+                  "requires": ["plumb-basic-hand-tools", "plumb-aerator-cleaning"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "plumb-flexible-hoses",
+                  "title": {
+                    "en": "Inspecting and Replacing Braided Supply Hoses",
+                    "ar": "فحص واستبدال خراطيم التغذية المجدولة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Spot frayed braiding, rust spots, and kinked hoses before they burst",
+                      "ar": "اكتشاف تآكل الجديلة المعدنية والصدأ والتواء الخرطوم قبل انفجاره"
+                    },
+                    {
+                      "en": "Tighten compression and swivel fittings without twisting the hose body",
+                      "ar": "شدّ الوصلات دون ليّ جسم الخرطوم أو الضغط المفرط على الحشية"
+                    }
+                  ],
+                  "requires": ["plumb-pipe-materials", "plumb-basic-hand-tools"],
+                  "minutes": 14
+                },
+                {
+                  "slug": "plumb-toilet-cistern-repair",
+                  "title": {
+                    "en": "Fixing a Running Toilet Cistern",
+                    "ar": "إصلاح تسرب صندوق طرد المرحاض"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Distinguish an overflowing fill valve from a leaking flush seal",
+                      "ar": "التمييز بين عطل صمام التعبئة الذي يفيض وبين تلف جلدة صمام الطرد"
+                    },
+                    {
+                      "en": "Adjust float height and test shut-off cleanly after refitting",
+                      "ar": "ضبط ارتفاع العوامة واختبار الإغلاق السليم بعد إعادة التركيب"
+                    }
+                  ],
+                  "requires": ["plumb-finding-hidden-leaks"],
+                  "minutes": 16
+                }
+              ]
+            },
+            {
+              "slug": "plumb-l2-valves-tanks",
+              "title": {
+                "en": "Shut-Off Valves, Roof Tanks, and Traps",
+                "ar": "المحابس وخزانات السطح والسيفونات"
+              },
+              "summary": {
+                "en": "Maintain angle valves, roof tank float valves, and kitchen drain assemblies.",
+                "ar": "صيانة محابس الزاوية وعوامات خزانات السطح ومجموعات تصريف المطبخ."
+              },
+              "lessons": [
+                {
+                  "slug": "plumb-angle-valves",
+                  "title": {
+                    "en": "Understanding Quarter-Turn and Multi-Turn Valves",
+                    "ar": "فهم المحابس ربع الدورة والمحابس متعددة الدورات"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Compare reliability and maintenance of ball valves versus washer-style stop valves",
+                      "ar": "المقارنة بين اعتمادية المحابس الكروية ومحابس الجلدة التقليدية"
+                    },
+                    {
+                      "en": "Plan a clean valve replacement after shutting off the main supply",
+                      "ar": "التخطيط لاستبدال المحبس بأمان بعد إغلاق المحبس الرئيسي"
+                    }
+                  ],
+                  "requires": ["plumb-home-water-flow", "plumb-pipe-materials"],
+                  "minutes": 14
+                },
+                {
+                  "slug": "plumb-roof-tank-float",
+                  "title": {
+                    "en": "Inspecting Roof Water Tanks and Float Valves",
+                    "ar": "فحص خزانات المياه العلوية وصمامات العوامة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Check tank lids, overflow pipes, and mechanical float arms for leaks or debris",
+                      "ar": "فحص أغطية الخزان وأنبوب الفائض وذراع العوامة للتأكد من خلوها من التسرب والأوساخ"
+                    },
+                    {
+                      "en": "Keep roof work safe and shut off the inlet before adjusting or replacing a float valve",
+                      "ar": "الالتزام بسلامة العمل على السطح وإغلاق خط التغذية قبل ضبط أو تبديل العوامة"
+                    }
+                  ],
+                  "requires": ["plumb-home-water-flow"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "plumb-kitchen-drain-seals",
+                  "title": {
+                    "en": "Aligning Sink Strainers and Appliance Drain Spigots",
+                    "ar": "ضبط مصافي المجلى ووصلات تصريف الغسالات"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Fit slip-joint washers with the bevel facing the correct side",
+                      "ar": "تركيب الحشيات المخروطية بالاتجاه الصحيح لمنع التنقيط"
+                    },
+                    {
+                      "en": "Route dishwasher or washer drain hoses with a high loop to prevent backflow",
+                      "ar": "توجيه خرطوم تصريف الغسالة بارتفاع مناسب لمنع ارتداد مياه المجلى"
+                    }
+                  ],
+                  "requires": ["plumb-clearing-sink-trap"],
+                  "minutes": 15
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 3,
+          "modules": [
+            {
+              "slug": "plumb-l3-pipe-joining",
+              "title": {
+                "en": "Pipe Joining and Pressure Balancing",
+                "ar": "توصيل الأنابيب وموازنة الضغط"
+              },
+              "summary": {
+                "en": "Understand PPR fusion, PVC solvent joints, booster pumps, and diagnosing pressure problems.",
+                "ar": "فهم لحام الأنابيب الحرارية، ووصلات الغراء، ومضخات الضغط، وتشخيص مشاكل ضغط المياه."
+              },
+              "lessons": [
+                {
+                  "slug": "plumb-ppr-and-pvc-joints",
+                  "title": {
+                    "en": "Principles of PPR Heat Fusion and PVC Solvent Welding",
+                    "ar": "مبادئ اللحام الحراري للأنابيب والوصل بالغراء"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain why square cuts, clean surfaces, and alignment matter before joining",
+                      "ar": "توضيح أهمية القص العمودي ونظافة الأسطح والاستقامة قبل الوصل"
+                    },
+                    {
+                      "en": "Recognise poor joints that narrow the bore or weep under line pressure",
+                      "ar": "تمييز الوصلات الرديئة التي تضيق المجرى الداخلي أو ترشح تحت الضغط"
+                    }
+                  ],
+                  "requires": ["plumb-pipe-materials"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "plumb-pressure-and-pumps",
+                  "title": {
+                    "en": "Diagnosing Weak Pressure and Domestic Booster Pumps",
+                    "ar": "تشخيص ضعف الضغط ومضخات التقوية المنزلية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Tell whether low flow is local to one tap or across the whole home",
+                      "ar": "تحديد ما إذا كان ضعف التدفق محصورًا في صنبور واحد أم شاملاً للمنزل"
+                    },
+                    {
+                      "en": "Understand what a check valve, pressure switch, and expansion vessel do",
+                      "ar": "فهم وظيفة صمام عدم الرجوع ومفتاح الضغط وخزان التمدد"
+                    }
+                  ],
+                  "requires": ["plumb-aerator-cleaning", "plumb-roof-tank-float"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "plumb-drain-slope-venting",
+                  "title": {
+                    "en": "Drain Slopes, Venting, and Preventing Gurgling",
+                    "ar": "ميول الصرف والتهوية ومنع أصوات القرقرة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain why drain pipes need gentle steady fall rather than flat or overly steep runs",
+                      "ar": "توضيح سبب حاجة أنابيب الصرف لميل منتظم ومعتدل بدلاً من الاستواء أو الانحدار الشديد"
+                    },
+                    {
+                      "en": "Understand how vent stacks protect water traps from being siphoned dry",
+                      "ar": "فهم كيفية حماية أنابيب التهوية للسيفونات من تفريغ مائها"
+                    }
+                  ],
+                  "requires": ["plumb-home-water-flow", "plumb-clearing-sink-trap"],
+                  "minutes": 18
+                }
+              ]
+            },
+            {
+              "slug": "plumb-l3-hot-water-filters",
+              "title": {
+                "en": "Water Heaters and Filtration Basics",
+                "ar": "سخانات المياه وفلاتر التنقية"
+              },
+              "summary": {
+                "en": "Understand electric and solar water heater safety devices and household drinking-water filters.",
+                "ar": "فهم أجهزة الأمان في السخانات الكهربائية والشمسية وفلاتر مياه الشرب المنزلية."
+              },
+              "lessons": [
+                {
+                  "slug": "plumb-water-heater-safety",
+                  "title": {
+                    "en": "Water Heater Safety Valves and Isolation Rules",
+                    "ar": "صمامات الأمان وقواعد العزل في سخانات المياه"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain the purpose of the temperature and pressure relief valve and check valve",
+                      "ar": "توضيح وظيفة صمام تصريف الضغط والحرارة وصمام عدم الرجوع"
+                    },
+                    {
+                      "en": "State the boundaries where gas water heaters or electrical elements require licensed specialists",
+                      "ar": "تحديد الحالات التي تتطلب فنيًا مرخّصًا في سخانات الغاز أو العناصر الكهربائية"
+                    }
+                  ],
+                  "requires": ["plumb-angle-valves"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "plumb-anode-sediment-care",
+                  "title": {
+                    "en": "How Scale and Corrosion Affect Storage Water Heaters",
+                    "ar": "تأثير التكلس والتآكل على سخانات المياه الخزانية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Describe how hard water deposits build up and how sacrificial anode rods protect the tank",
+                      "ar": "وصف تراكم التكلسات في المياه العسرة ودور قضيب المغنيسيوم في حماية الخزان"
+                    },
+                    {
+                      "en": "Recognise rumbling noises, rust-tinted hot water, and weeping tank seams",
+                      "ar": "تمييز أصوات الغليان وتغير لون الماء الساخن ورشح جسم الخزان"
+                    }
+                  ],
+                  "requires": ["plumb-water-heater-safety"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "plumb-drinking-filters",
+                  "title": {
+                    "en": "Maintaining Multi-Stage Household Water Filters",
+                    "ar": "صيانة فلاتر مياه الشرب المنزلية متعددة المراحل"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Identify sediment, carbon, and membrane stages and their replacement signs",
+                      "ar": "تمييز مراحل الفلتر القطني والكربوني والغشاء وعلامات حاجتها للتبديل"
+                    },
+                    {
+                      "en": "Sanitise filter housings, lubricate O-rings with food-grade grease, and flush new cartridges",
+                      "ar": "تنظيف أوعية الفلاتر وتشحيم الحلقات بمادة آمنة للغذاء وشطف الشمعات الجديدة"
+                    }
+                  ],
+                  "requires": ["plumb-angle-valves"],
+                  "minutes": 15
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 4,
+          "modules": [
+            {
+              "slug": "plumb-l4-layout-testing",
+              "title": {
+                "en": "System Planning and Pressure Testing",
+                "ar": "تخطيط الشبكات واختبار الضغط"
+              },
+              "summary": {
+                "en": "Plan wet-room pipe routes cleanly, prevent backflow, and verify new lines before closing walls.",
+                "ar": "تخطيط مسارات الأنابيب في الغرف الرطبة، ومنع الارتداد العكسي، واختبار الخطوط قبل إغلاق الجدران."
+              },
+              "lessons": [
+                {
+                  "slug": "plumb-wet-room-planning",
+                  "title": {
+                    "en": "Planning Accessible Pipe Runs and Isolation Zones",
+                    "ar": "تخطيط مسارات الأنابيب ومناطق العزل القابلة للصيانة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Group isolation valves and manifolds so future repairs disrupt only one area",
+                      "ar": "تجميع محابس العزل والمشعبات بحيث يقتصر الإغلاق مستقبلاً على منطقة واحدة"
+                    },
+                    {
+                      "en": "Document buried pipe routes with photos and measurements before tiling",
+                      "ar": "توثيق مسارات الأنابيب المخفية بالصور والقياسات قبل أعمال البلاط"
+                    }
+                  ],
+                  "requires": ["plumb-ppr-and-pvc-joints", "plumb-drain-slope-venting"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "plumb-backflow-hygiene",
+                  "title": {
+                    "en": "Preventing Cross-Connections and Backflow",
+                    "ar": "منع التوصيل العكسي وتلوث مياه الشرب"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain how siphonage can pull dirty water back into clean supply lines",
+                      "ar": "توضيح كيف يمكن للسحب العكسي إدخال مياه ملوثة إلى خطوط مياه الشرب"
+                    },
+                    {
+                      "en": "Recognise air gaps and non-return valves that protect potable water",
+                      "ar": "تمييز الفجوات الهوائية وصمامات عدم الرجوع التي تحمي مياه الشرب"
+                    }
+                  ],
+                  "requires": ["plumb-pressure-and-pumps"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "plumb-commissioning-checks",
+                  "title": {
+                    "en": "Pre-Handover Inspection and Leak Testing",
+                    "ar": "الفحص النهائي واختبار التسرب قبل التسليم"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Follow a structured check of pressure stability, hot-cold orientation, and drain flow",
+                      "ar": "اتباع فحص منظم لثبات الضغط واتجاه الساخن والبارد وانسيابية الصرف"
+                    },
+                    {
+                      "en": "Record valve maps and fixture part numbers for the property owner",
+                      "ar": "إعداد خريطة للمحابس وأرقام قطع التركيبات لمالك المنزل"
+                    }
+                  ],
+                  "requires": ["plumb-wet-room-planning"],
+                  "minutes": 16
+                }
+              ]
+            },
+            {
+              "slug": "plumb-l4-gas-heating-boundaries",
+              "title": {
+                "en": "Gas, Heating, and Regulatory Boundaries",
+                "ar": "حدود أعمال الغاز والتدفئة والأنظمة المرخّصة"
+              },
+              "summary": {
+                "en": "Know legal and safety boundaries around gas piping, boilers, and main sewer connections.",
+                "ar": "معرفة الحدود القانونية وحدود السلامة لتمديدات الغاز والغلايات ووصلات الصرف الرئيسية."
+              },
+              "lessons": [
+                {
+                  "slug": "plumb-gas-safety-boundaries",
+                  "title": {
+                    "en": "Gas Lines and Appliances: Recognition and Emergency Action",
+                    "ar": "خطوط وأجهزة الغاز: التعرف عليها والتصرف الطارئ"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Identify gas isolation valves and explain why gas pipework is strictly licensed work",
+                      "ar": "تمييز محابس الغاز وتوضيح سبب قصر أعمال تمديدات الغاز على الفنيين المرخّصين"
+                    },
+                    {
+                      "en": "Follow immediate ventilation, ignition-avoidance, and evacuation steps if gas is smelled",
+                      "ar": "اتباع خطوات التهوية الفورية وتجنب الشرر والإخلاء عند شم رائحة الغاز"
+                    }
+                  ],
+                  "requires": ["plumb-water-heater-safety"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "plumb-central-heating-overview",
+                  "title": {
+                    "en": "How Hydronic Central Heating Loops Work",
+                    "ar": "كيف تعمل دوائر التدفئة المركزية المائية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Understand the roles of the boiler, circulator pump, expansion tank, and radiator valves",
+                      "ar": "فهم دور الغلاية ومضخة التدوير وخزان التمدد ومحابس المشعات"
+                    },
+                    {
+                      "en": "Separate safe radiator bleeding from sealed boiler servicing",
+                      "ar": "الفصل بين تنفيس هواء المشعات بأمان وبين صيانة الغلاية المغلقة"
+                    }
+                  ],
+                  "requires": ["plumb-water-heater-safety", "plumb-pressure-and-pumps"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "plumb-main-drain-specialist",
+                  "title": {
+                    "en": "When Drain Blockages Need Specialist Equipment",
+                    "ar": "متى تتطلب انسدادات الصرف معدات متخصصة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Recognise main-line blockage signs affecting multiple fixtures at once",
+                      "ar": "التعرف على علامات انسداد الخط الرئيسي التي تؤثر في عدة مصارف معًا"
+                    },
+                    {
+                      "en": "Know when camera inspection or mechanical clearing by a professional is the right call",
+                      "ar": "معرفة متى يكون الفحص بالكاميرا أو التسليك الميكانيكي المختص هو الخيار الصحيح"
+                    }
+                  ],
+                  "requires": ["plumb-drain-slope-venting"],
+                  "minutes": 14
+                }
+              ]
+            }
+          ]
+        }
+      ]
+    },
+    {
+      "slug": "appliances",
+      "levels": [
+        {
+          "level": 1,
+          "modules": [
+            {
+              "slug": "appl-l1-foundations",
+              "title": {
+                "en": "Safe Preparation and Appliance Identification",
+                "ar": "التجهيز الآمن وتحديد بيانات الجهاز"
+              },
+              "summary": {
+                "en": "Isolate appliances safely before inspection, read rating plates accurately, and spot common wear items.",
+                "ar": "عزل الأجهزة بأمان قبل الفحص، وقراءة لوحة البيانات بدقة، وتمييز القطع الاستهلاكية الشائعة."
+              },
+              "lessons": [
+                {
+                  "slug": "appl-safe-isolation",
+                  "title": {
+                    "en": "Unplugging and Checking Safely Before Opening an Appliance",
+                    "ar": "فصل الكهرباء والتحقق الآمن قبل فتح أي جهاز منزلي"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Disconnect power, water, and gas feeds properly before any inspection",
+                      "ar": "فصل الكهرباء والمياه وتأمين الغاز بشكل صحيح قبل أي فحص"
+                    },
+                    {
+                      "en": "Allow stored heat, water, and internal energy to dissipate safely",
+                      "ar": "إتاحة الوقت الكافي لتبدد الحرارة والمياه والطاقة المخزنة بأمان"
+                    },
+                    {
+                      "en": "Identify appliances such as microwaves and gas units that should never be opened by beginners",
+                      "ar": "تمييز الأجهزة كالميكروويف وأجهزة الغاز التي يُمنع فتحها من غير المختصين"
+                    }
+                  ],
+                  "requires": [],
+                  "minutes": 12
+                },
+                {
+                  "slug": "appl-rating-plate",
+                  "title": {
+                    "en": "Reading an Appliance Rating Plate",
+                    "ar": "قراءة لوحة بيانات الجهاز المنزلي"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Find the rating plate on washers, fridges, ovens, and small kitchen appliances",
+                      "ar": "إيجاد لوحة البيانات في الغسالات والثلاجات والأفران وأجهزة المطبخ الصغيرة"
+                    },
+                    {
+                      "en": "Tell apart model number, product revision code, and serial number when ordering manuals or parts",
+                      "ar": "التمييز بين رقم الطراز ورمز الإصدار والرقم التسلسلي عند البحث عن الكتيّب أو قطع الغيار"
+                    },
+                    {
+                      "en": "Recognise key safety and electrical compliance symbols on the plate",
+                      "ar": "التعرف على رموز السلامة والمطابقة الكهربائية الأساسية على اللوحة"
+                    }
+                  ],
+                  "requires": ["appl-safe-isolation"],
+                  "minutes": 12
+                },
+                {
+                  "slug": "appl-common-wear-parts",
+                  "title": {
+                    "en": "Filters, Seals, and Belts: What Wears Out First",
+                    "ar": "الفلاتر والجلد والسيور: أكثر القطع تعرضًا للاستهلاك"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Recognise user-serviceable maintenance parts across common household appliances",
+                      "ar": "التعرف على قطع الصيانة القابلة للتبديل في الأجهزة المنزلية الشائعة"
+                    },
+                    {
+                      "en": "Record symptoms and photos before taking anything apart",
+                      "ar": "توثيق الأعراض والتقاط صور واضحة قبل فك أي جزء"
+                    }
+                  ],
+                  "requires": ["appl-safe-isolation", "appl-rating-plate"],
+                  "minutes": 14
+                }
+              ]
+            },
+            {
+              "slug": "appl-l1-preventive-care",
+              "title": {
+                "en": "Routine Cleaning That Prevents Breakdowns",
+                "ar": "التنظيف الدوري لمنع الأعطال"
+              },
+              "summary": {
+                "en": "Keep laundry filters, fridge seals and coils, and small kitchen appliances clean and efficient.",
+                "ar": "الحفاظ على نظافة فلاتر الغسالات وجلد وملفات الثلاجات وأجهزة المطبخ الصغيرة لعملها بكفاءة."
+              },
+              "lessons": [
+                {
+                  "slug": "appl-washer-filter-care",
+                  "title": {
+                    "en": "Cleaning Washing Machine Coin Traps and Inlet Screens",
+                    "ar": "تنظيف مصفاة الغسالة وشبكة مدخل المياه"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Drain residual water neatly before opening the lower service filter",
+                      "ar": "تفريغ المياه المتبقية بنظافة قبل فتح غطاء المصفاة السفلي"
+                    },
+                    {
+                      "en": "Check the rubber sealing ring before refitting so the cap does not drip",
+                      "ar": "فحص الحلقة المطاطية قبل إعادة التركيب لمنع التسرب"
+                    }
+                  ],
+                  "requires": ["appl-safe-isolation"],
+                  "minutes": 14
+                },
+                {
+                  "slug": "appl-fridge-airflow-seals",
+                  "title": {
+                    "en": "Checking Fridge Door Gaskets and Condenser Airflow",
+                    "ar": "فحص جلدة باب الثلاجة وتهوية ملف المكثف"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Test door seal contact around the whole frame with a simple paper check",
+                      "ar": "اختبار إحكام جلدة الباب حول الإطار بالكامل باختبار الورقة البسيط"
+                    },
+                    {
+                      "en": "Clear dust from external vents after unplugging to reduce compressor strain",
+                      "ar": "تنظيف الغبار عن فتحات التهوية الخارجية بعد فصل الكهرباء لتخفيف الحمل على الضاغط"
+                    }
+                  ],
+                  "requires": ["appl-safe-isolation"],
+                  "minutes": 14
+                },
+                {
+                  "slug": "appl-descaling-small-appliances",
+                  "title": {
+                    "en": "Safe Descaling for Kettles and Coffee Makers",
+                    "ar": "إزالة التكلسات بأمان من الغلايات وصانعات القهوة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Recognise how hard-water scale slows heating and triggers premature shut-off",
+                      "ar": "فهم كيف تبطئ التكلسات التسخين وتسبب فصل الجهاز مبكرًا"
+                    },
+                    {
+                      "en": "Follow manufacturer descaling guidance and keep electrical bases completely dry",
+                      "ar": "اتباع إرشادات الشركة المصنّعة لإزالة التكلس مع إبقاء القواعد الكهربائية جافة تمامًا"
+                    }
+                  ],
+                  "requires": ["appl-safe-isolation"],
+                  "minutes": 10
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 2,
+          "modules": [
+            {
+              "slug": "appl-l2-laundry-dishwashers",
+              "title": {
+                "en": "Washers, Dryers, and Dishwashers",
+                "ar": "الغسالات والنشافات وغسالات الصحون"
+              },
+              "summary": {
+                "en": "Diagnose drain, fill, levelling, and spray-arm faults on water-using appliances.",
+                "ar": "تشخيص أعطال التصريف والتعبئة والاتزان وأذرع الرش في الأجهزة المعتمدة على المياه."
+              },
+              "lessons": [
+                {
+                  "slug": "appl-washer-drain-troubleshooting",
+                  "title": {
+                    "en": "Why a Washing Machine Stops With Water Inside",
+                    "ar": "لماذا تتوقف الغسالة والمياه ما زالت بداخلها"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Check the hose route, standpipe height, coin trap, and impeller movement in order",
+                      "ar": "فحص مسار الخرطوم وارتفاع الصرف والمصفاة وحركة ريشة المضخة بالترتيب"
+                    },
+                    {
+                      "en": "Use the model error-code chart from the manual instead of guessing",
+                      "ar": "استخدام جدول رموز الأعطال الخاص بالطراز من الكتيّب بدلاً من التخمين"
+                    }
+                  ],
+                  "requires": ["appl-washer-filter-care", "appl-rating-plate"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "appl-levelling-vibration",
+                  "title": {
+                    "en": "Levelling Appliances and Diagnosing Heavy Vibration",
+                    "ar": "موازنة الأجهزة وتشخيص الاهتزاز الشديد"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Adjust feet and lock nuts so the appliance sits solidly on all four corners",
+                      "ar": "ضبط الأرجل وصواميل التثبيت حتى يستقر الجهاز بثبات على الزوايا الأربع"
+                    },
+                    {
+                      "en": "Tell apart unbalanced loads, transit bolts, and worn drum suspension",
+                      "ar": "التمييز بين عدم توازن الحمولة وبراغي النقل وتآكل مساعدات الحوض"
+                    }
+                  ],
+                  "requires": ["appl-common-wear-parts"],
+                  "minutes": 14
+                },
+                {
+                  "slug": "appl-dishwasher-wash-quality",
+                  "title": {
+                    "en": "Fixing Poor Cleaning in a Dishwasher",
+                    "ar": "حل مشاكل ضعف التنظيف في غسالة الصحون"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Clean sump filters, blocked spray arm nozzles, and door seals systematically",
+                      "ar": "تنظيف فلاتر القاع وفتحات أذرع الرش وجلد الباب بشكل منظم"
+                    },
+                    {
+                      "en": "Check water hardness salt, rinse aid, and inlet supply flow",
+                      "ar": "التحقق من ملح تليين المياه ومساعد الشطف وتدفق مياه التغذية"
+                    }
+                  ],
+                  "requires": ["appl-safe-isolation"],
+                  "minutes": 15
+                }
+              ]
+            },
+            {
+              "slug": "appl-l2-cooling-air",
+              "title": {
+                "en": "Refrigerators, Vacuums, and Air Conditioners",
+                "ar": "الثلاجات والمكانس والمكيفات"
+              },
+              "summary": {
+                "en": "Clear condensate drains, restore airflow in vacuums and split AC indoor units, and recognise sealed-system faults.",
+                "ar": "تسليك مصارف التكثيف، واستعادة تدفق الهواء في المكانس ووحدات التكييف الداخلية، وتمييز أعطال الدائرة المغلقة."
+              },
+              "lessons": [
+                {
+                  "slug": "appl-fridge-defrost-drain",
+                  "title": {
+                    "en": "Clearing Water Pooling Under Fridge Drawers",
+                    "ar": "معالجة تجمع المياه أسفل أدراج الثلاجة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Locate the defrost drain channel and clear gentle blockages without puncturing liners",
+                      "ar": "تحديد مجرى تصريف إذابة الثلج وتسليكه بلطف دون ثقب البطانة"
+                    },
+                    {
+                      "en": "Check temperature settings and door closure to prevent excess frost",
+                      "ar": "مراجعة ضبط الحرارة وإغلاق الباب لمنع تكون الصقيع الزائد"
+                    }
+                  ],
+                  "requires": ["appl-fridge-airflow-seals"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "appl-ac-filter-drain-care",
+                  "title": {
+                    "en": "Cleaning Split AC Filters and Checking Condensate Drip",
+                    "ar": "تنظيف فلاتر المكيف المنفصل وفحص تصريف التكثيف"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Remove, rinse, and dry indoor mesh filters completely before reinstalling",
+                      "ar": "فك الفلاتر الشبكية الداخلية وغسلها وتجفيفها تمامًا قبل إعادتها"
+                    },
+                    {
+                      "en": "Spot blocked condensate drain hoses while leaving refrigerant and outdoor high-work to technicians",
+                      "ar": "اكتشاف انسداد خرطوم التكثيف مع ترك غاز التبريد والعمل المرتفع للفنيين"
+                    }
+                  ],
+                  "requires": ["appl-safe-isolation"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "appl-vacuum-suction-care",
+                  "title": {
+                    "en": "Restoring Suction and Clearing Vacuum Blockages",
+                    "ar": "استعادة قوة الشفط وإزالة انسدادات المكنسة الكهربائية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Trace airflow from floor head through hose, wand, bin seals, and pre-motor filter",
+                      "ar": "تتبع مسار الهواء من الفرشاة عبر الخرطوم والأختام وفلتر ما قبل المحرك"
+                    },
+                    {
+                      "en": "Clear tangled brush rollers safely with the plug visibly disconnected",
+                      "ar": "تنظيف فرشاة الدوران العالقة بأمان بعد التأكد البصري من فصل القابس"
+                    }
+                  ],
+                  "requires": ["appl-safe-isolation", "appl-common-wear-parts"],
+                  "minutes": 12
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 3,
+          "modules": [
+            {
+              "slug": "appl-l3-systematic-diagnostics",
+              "title": {
+                "en": "Systematic Appliance Fault Analysis",
+                "ar": "التحليل المنهجي لأعطال الأجهزة المنزلية"
+              },
+              "summary": {
+                "en": "Use symptom trees, mechanical checks, and service manuals to narrow faults accurately.",
+                "ar": "استخدام شجرة الأعراض والفحوصات الميكانيكية وكتيّبات الصيانة لحصر الأعطال بدقة."
+              },
+              "lessons": [
+                {
+                  "slug": "appl-symptom-to-subsystem",
+                  "title": {
+                    "en": "Mapping Symptoms to Subsystems Before Opening Panels",
+                    "ar": "ربط الأعراض بالأنظمة الفرعية قبل فك الأغطية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Break any appliance into power, control, water or airflow, mechanical drive, and heating or cooling",
+                      "ar": "تقسيم أي جهاز إلى طاقة وتحكم ومياه أو هواء وحركة ميكانيكية وتسخين أو تبريد"
+                    },
+                    {
+                      "en": "Use non-invasive observations such as cycle stage, sounds, and error codes to narrow the cause",
+                      "ar": "استخدام الملاحظات غير التدخلية كمرحلة الدورة والأصوات ورموز الخطأ لحصر السبب"
+                    }
+                  ],
+                  "requires": ["appl-washer-drain-troubleshooting", "appl-rating-plate"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "appl-door-locks-switches",
+                  "title": {
+                    "en": "How Safety Interlocks and Door Switches Work",
+                    "ar": "كيف تعمل أقفال الأمان ومفاتيح الأبواب"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain why washers, dryers, and dishwashers refuse to start when an interlock fails",
+                      "ar": "توضيح سبب امتناع الغسالات والنشافات عن البدء عند تعطل قفل الأمان"
+                    },
+                    {
+                      "en": "Never bypass a safety switch and always replace faulty latches with exact manufacturer parts",
+                      "ar": "عدم تجاوز أي مفتاح أمان واستبدال الأقفال التالفة بقطع مطابقة من الشركة المصنّعة"
+                    }
+                  ],
+                  "requires": ["appl-symptom-to-subsystem"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "appl-drive-belts-bearings",
+                  "title": {
+                    "en": "Diagnosing Belts, Pulleys, and Noisy Bearings",
+                    "ar": "تشخيص السيور والبكرات وأصوات الرولمان"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Distinguish a slipped or worn drive belt from worn drum bearings",
+                      "ar": "التمييز بين انزلاق أو تآكل سير الحركة وبين تلف رولمان الحوض"
+                    },
+                    {
+                      "en": "Weigh repair effort, parts cost, and appliance age before starting major teardown",
+                      "ar": "تقييم جهد الإصلاح وتكلفة القطع وعمر الجهاز قبل بدء الفك الكبير"
+                    }
+                  ],
+                  "requires": ["appl-levelling-vibration"],
+                  "minutes": 18
+                }
+              ]
+            },
+            {
+              "slug": "appl-l3-heating-cooling-limits",
+              "title": {
+                "en": "Heating Elements, Sensors, and Safety Cut-Outs",
+                "ar": "عناصر التسخين والحساسات وقواطع الأمان الحرارية"
+              },
+              "summary": {
+                "en": "Understand how thermostats and thermal fuses protect appliances and why root causes matter.",
+                "ar": "فهم كيفية حماية الثرموستات والفيوز الحراري للأجهزة وأهمية معالجة السبب الجذري للعطل."
+              },
+              "lessons": [
+                {
+                  "slug": "appl-thermal-safety-devices",
+                  "title": {
+                    "en": "Thermostats, NTC Sensors, and Thermal Fuses Explained",
+                    "ar": "شرح الثرموستات وحساسات الحرارة والفيوز الحراري"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain the difference between a regulating thermostat and a one-time thermal cut-out",
+                      "ar": "توضيح الفرق بين منظم الحرارة والفيوز الحراري القاطع لمرة واحدة"
+                    },
+                    {
+                      "en": "Understand why replacing a blown thermal fuse without clearing lint or airflow faults is unsafe",
+                      "ar": "فهم سبب خطورة تبديل الفيوز الحراري دون معالجة انسداد الوبر أو ضعف التهوية"
+                    }
+                  ],
+                  "requires": ["appl-symptom-to-subsystem"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "appl-dryer-lint-fire-prevention",
+                  "title": {
+                    "en": "Preventing Tumble Dryer Overheating and Lint Fires",
+                    "ar": "الوقاية من ارتفاع حرارة النشافات وحرائق الوبر"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Inspect lint screens, condenser boxes, and exhaust duct routes thoroughly",
+                      "ar": "فحص مصافي الوبر ووحدات المكثف ومسارات التهوية بدقة"
+                    },
+                    {
+                      "en": "Recognise burning smells or unusually hot cabinets as immediate stop signs",
+                      "ar": "تمييز رائحة الاحتراق أو سخونة الهيكل غير المعتادة كعلامات توقف فوري"
+                    }
+                  ],
+                  "requires": ["appl-thermal-safety-devices"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "appl-sealed-cooling-diagnosis",
+                  "title": {
+                    "en": "Recognising Sealed Refrigeration Faults Early",
+                    "ar": "تمييز أعطال دائرة التبريد المغلقة مبكرًا"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Separate airflow, gasket, and defrost issues from compressor or refrigerant loss",
+                      "ar": "الفصل بين مشاكل التهوية والجلدة وإذابة الثلج وبين أعطال الضاغط أو تسرب الغاز"
+                    },
+                    {
+                      "en": "Know when a certified refrigeration technician is required",
+                      "ar": "معرفة متى يلزم الاستعانة بفني تبريد وتكييف معتمد"
+                    }
+                  ],
+                  "requires": ["appl-fridge-defrost-drain", "appl-ac-filter-drain-care"],
+                  "minutes": 16
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 4,
+          "modules": [
+            {
+              "slug": "appl-l4-service-parts-manuals",
+              "title": {
+                "en": "Exploded Parts Diagrams and Repair Economics",
+                "ar": "مخططات القطع التفصيلية واقتصاديات الإصلاح"
+              },
+              "summary": {
+                "en": "Read exploded parts drawings, verify genuine replacements, and document post-repair safety checks.",
+                "ar": "قراءة الرسومات التفصيلية للقطع، والتحقق من مطابقة البدائل، وتوثيق فحوصات السلامة بعد الإصلاح."
+              },
+              "lessons": [
+                {
+                  "slug": "appl-exploded-diagrams",
+                  "title": {
+                    "en": "Reading Exploded Parts Diagrams and Part Numbers",
+                    "ar": "قراءة المخططات التفصيلية وأرقام قطع الغيار"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Use the exact revision code from the rating plate to open the matching exploded view",
+                      "ar": "استخدام رمز الإصدار الدقيق من لوحة البيانات لفتح المخطط التفصيلي المطابق"
+                    },
+                    {
+                      "en": "Confirm sub-assembly compatibility and required single-use seals before ordering",
+                      "ar": "التأكد من توافق التجميعات الفرعية والحشيات اللازمة قبل طلب القطع"
+                    }
+                  ],
+                  "requires": ["appl-rating-plate", "appl-symptom-to-subsystem"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "appl-repair-vs-replace",
+                  "title": {
+                    "en": "Making Sound Repair-or-Replace Decisions",
+                    "ar": "اتخاذ قرار سليم بين الإصلاح والاستبدال"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Compare parts availability, expected remaining life, safety, and energy efficiency",
+                      "ar": "مقارنة توفر القطع والعمر المتبقي والسلامة وكفاءة استهلاك الطاقة"
+                    },
+                    {
+                      "en": "Plan responsible recycling when an appliance reaches end of life",
+                      "ar": "التخطيط للتخلص الآمن وإعادة التدوير عند انتهاء عمر الجهاز"
+                    }
+                  ],
+                  "requires": ["appl-exploded-diagrams"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "appl-post-repair-verification",
+                  "title": {
+                    "en": "Post-Repair Leak, Stability, and Functional Checks",
+                    "ar": "فحوصات ما بعد الإصلاح للتسرب والثبات والأداء"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Run an attended first test cycle while checking hoses, seals, and cabinet stability",
+                      "ar": "تشغيل دورة اختبار أولى تحت المراقبة مع فحص الخراطيم والأختام وثبات الهيكل"
+                    },
+                    {
+                      "en": "Keep a repair log with part numbers and dates for future reference",
+                      "ar": "حفظ سجل إصلاح بأرقام القطع والتواريخ للرجوع إليه لاحقًا"
+                    }
+                  ],
+                  "requires": ["appl-exploded-diagrams"],
+                  "minutes": 15
+                }
+              ]
+            },
+            {
+              "slug": "appl-l4-high-risk-appliances",
+              "title": {
+                "en": "High-Risk Appliances and Specialist Hand-Off",
+                "ar": "الأجهزة عالية الخطورة والإحالة للمختصين"
+              },
+              "summary": {
+                "en": "Understand why microwaves, gas cookers, and inverter power boards belong to qualified technicians.",
+                "ar": "فهم سبب قصر صيانة الميكروويف وأفران الغاز ولوحات القدرة العاكسة على الفنيين المؤهلين."
+              },
+              "lessons": [
+                {
+                  "slug": "appl-microwave-hazards",
+                  "title": {
+                    "en": "Why Microwave Ovens Are Specialist-Only Inside",
+                    "ar": "لماذا تقتصر الصيانة الداخلية للميكروويف على المختصين"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain stored-charge hazards inside microwave cabinets even after unplugging",
+                      "ar": "توضيح خطر الشحنة الكهربائية المخزنة داخل الميكروويف حتى بعد فصله من المقبس"
+                    },
+                    {
+                      "en": "Know safe external checks such as turntable couplers, door mesh cleanliness, and cord condition",
+                      "ar": "معرفة الفحوصات الخارجية الآمنة كالصحن الدوار ونظافة الباب وسلامة السلك"
+                    }
+                  ],
+                  "requires": ["appl-safe-isolation"],
+                  "minutes": 14
+                },
+                {
+                  "slug": "appl-gas-cooker-boundaries",
+                  "title": {
+                    "en": "Gas Ovens and Cooktops: Care Versus Licensed Repair",
+                    "ar": "أفران ومواقد الغاز: العناية اليومية مقابل الصيانة المرخّصة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Keep burner caps dry and aligned without tampering with gas jets or valves",
+                      "ar": "الحفاظ على جفاف وانتظام أغطية الشعلات دون العبث بفوهات أو صمامات الغاز"
+                    },
+                    {
+                      "en": "Recognise yellow smoky flames, ignition delays, or gas odours as reasons to call a licensed technician",
+                      "ar": "تمييز اللهب الأصفر المدخن أو تأخر الاشتعال أو رائحة الغاز كأسباب فورية للاستعانة بفني مرخّص"
+                    }
+                  ],
+                  "requires": ["appl-safe-isolation"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "appl-electronic-boards-hand-off",
+                  "title": {
+                    "en": "Control Boards and Preparing a Specialist Service Call",
+                    "ar": "لوحات التحكم الإلكترونية وتجهيز طلب الصيانة المختصة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Understand why live board probing and inverter testing require specialist training and instruments",
+                      "ar": "فهم سبب تطلب فحص اللوحات الحية ووحدات الإنفرتر تدريبًا وأجهزة متخصصة"
+                    },
+                    {
+                      "en": "Gather the rating plate, error code, and symptom timeline so a technician can diagnose efficiently",
+                      "ar": "تجهيز بيانات اللوحة ورمز العطل وتسلسل الأعراض لتمكين الفني من التشخيص السريع"
+                    }
+                  ],
+                  "requires": ["appl-rating-plate", "appl-symptom-to-subsystem"],
+                  "minutes": 14
+                }
+              ]
+            }
+          ]
+        }
+      ]
+    },
+    {
+      "slug": "electrical",
+      "levels": [
+        {
+          "level": 1,
+          "modules": [
+            {
+              "slug": "elec-l1-safety-foundations",
+              "title": {
+                "en": "Electrical Safety and Understanding Your Supply",
+                "ar": "السلامة الكهربائية وفهم التغذية المنزلية"
+              },
+              "summary": {
+                "en": "Understand how electricity harms the body, when to stop immediately, and what the breaker panel does from the outside.",
+                "ar": "فهم تأثير الكهرباء على الجسم، ومتى يجب التوقف فورًا، ووظيفة لوحة القواطع دون العمل بداخلها."
+              },
+              "lessons": [
+                {
+                  "slug": "elec-hazards-and-limits",
+                  "title": {
+                    "en": "What Electricity Can Do to You and When to Stop",
+                    "ar": "ما الذي يمكن أن تفعله الكهرباء بك ومتى تتوقف فورًا"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Describe how electric shock, burns, and electrical fires happen in ordinary homes",
+                      "ar": "وصف كيفية حدوث الصدمة الكهربائية والحروق والحرائق الكهربائية في المنازل"
+                    },
+                    {
+                      "en": "Explain why water, damaged cords, and hidden wires sharply increase danger",
+                      "ar": "توضيح سبب تضاعف الخطر مع الماء والأسلاك التالفة والتمديدات المخفية"
+                    },
+                    {
+                      "en": "Recognise clear stop signs that always require a licensed electrician",
+                      "ar": "تمييز علامات التوقف الواضحة التي تستدعي دائمًا كهربائيًا مرخّصًا"
+                    }
+                  ],
+                  "requires": [],
+                  "minutes": 12
+                },
+                {
+                  "slug": "elec-breaker-panel-basics",
+                  "title": {
+                    "en": "What the Breaker Panel Does (No Work Inside It)",
+                    "ar": "وظيفة لوحة القواطع الكهربائية (دون العمل بداخلها)"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Identify the main switch, circuit breakers, and residual current device from the outside cover",
+                      "ar": "تمييز القاطع الرئيسي وقواطع الدوائر وقاطع التسريب الأرضي من الواجهة الخارجية للوحة"
+                    },
+                    {
+                      "en": "Understand why breakers trip and how to label household circuits safely",
+                      "ar": "فهم سبب فصل القواطع وكيفية ترقيم وتسمية الدوائر المنزلية بأمان"
+                    },
+                    {
+                      "en": "Follow the strict rule never to remove the panel cover or force a repeatedly tripping breaker",
+                      "ar": "الالتزام بالقاعدة الصارمة بعدم فتح غطاء اللوحة أو إجبار قاطع متكرر الفصل على البقاء مرفوعًا"
+                    }
+                  ],
+                  "requires": ["elec-hazards-and-limits"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "elec-cords-plugs-overloads",
+                  "title": {
+                    "en": "Safe Use of Extension Leads, Plugs, and Wall Sockets",
+                    "ar": "الاستخدام الآمن للوصلات والمقابس والقوابس"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Spot overheated plugs, loose sockets, and daisy-chained extension leads before they cause a fire",
+                      "ar": "اكتشاف سخونة القوابس وارتخاء المقابس وتوصيل الوصلات ببعضها قبل التسبب بحريق"
+                    },
+                    {
+                      "en": "Keep high-heat appliances plugged directly into sound wall outlets",
+                      "ar": "توصيل الأجهزة الحرارية مباشرة في مقابس جدارية سليمة"
+                    }
+                  ],
+                  "requires": ["elec-hazards-and-limits"],
+                  "minutes": 12
+                }
+              ]
+            },
+            {
+              "slug": "elec-l1-home-circuits",
+              "title": {
+                "en": "How Household Circuits Are Organised",
+                "ar": "كيف تُنظَّم الدوائر الكهربائية المنزلية"
+              },
+              "summary": {
+                "en": "Understand live, neutral, and earth concepts, safe lamp bulb changes, and wet-area precautions.",
+                "ar": "فهم مفهومي الفاز والمحايد والتأريض، وتبديل المصابيح بأمان، واحتياطات الأماكن الرطبة."
+              },
+              "lessons": [
+                {
+                  "slug": "elec-live-neutral-earth",
+                  "title": {
+                    "en": "Live, Neutral, and Earth: What Each Path Does",
+                    "ar": "الحار والمحايد والتأريض: وظيفة كل خط"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain the basic purpose of live, neutral, and protective earth conductors in plain language",
+                      "ar": "شرح الوظيفة الأساسية لخطوط الحار والمحايد والتأريض الوقائي بلغة مبسطة"
+                    },
+                    {
+                      "en": "Understand why earthing and residual current protection work together to prevent fatal shocks",
+                      "ar": "فهم كيفية تكامل التأريض وقاطع التسريب الأرضي لمنع الصدمات القاتلة"
+                    }
+                  ],
+                  "requires": ["elec-breaker-panel-basics"],
+                  "minutes": 14
+                },
+                {
+                  "slug": "elec-bulb-replacement-safety",
+                  "title": {
+                    "en": "Choosing and Replacing Light Bulbs Safely",
+                    "ar": "اختيار وتبديل المصابيح الكهربائية بأمان"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Turn off power, let old bulbs cool, and match base type and fixture limits",
+                      "ar": "فصل التغذية وترك المصباح القديم يبرد ومطابقة نوع القاعدة وحدود وحدة الإنارة"
+                    },
+                    {
+                      "en": "Understand LED brightness and colour warmth labels without guesswork",
+                      "ar": "فهم ملصقات سطوع مصابيح الليد ودرجة لون الإضاءة بوضوح"
+                    }
+                  ],
+                  "requires": ["elec-hazards-and-limits"],
+                  "minutes": 10
+                },
+                {
+                  "slug": "elec-wet-area-safety",
+                  "title": {
+                    "en": "Electricity Around Bathrooms, Kitchens, and Outdoors",
+                    "ar": "السلامة الكهربائية في الحمامات والمطابخ والأماكن الخارجية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain why moisture lowers skin resistance and makes bathroom and outdoor faults far more dangerous",
+                      "ar": "توضيح سبب تقليل الرطوبة لمقاومة الجلد ومضاعفة خطورة الأعطال في الحمامات والخارج"
+                    },
+                    {
+                      "en": "Recognise weatherproof enclosures and know why wet-area wiring belongs to licensed electricians",
+                      "ar": "تمييز الأغطية المقاومة للعوامل الجوية ومعرفة أن تمديدات الأماكن الرطبة تقتصر على المرخّصين"
+                    }
+                  ],
+                  "requires": ["elec-hazards-and-limits", "elec-live-neutral-earth"],
+                  "minutes": 12
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 2,
+          "modules": [
+            {
+              "slug": "elec-l2-isolation-testing",
+              "title": {
+                "en": "Safe Isolation and Testing Concepts",
+                "ar": "مفاهيم العزل الآمن والفحص"
+              },
+              "summary": {
+                "en": "Understand lock-off habits, prove-test-prove thinking, and safe low-voltage battery circuits.",
+                "ar": "فهم عادات منع إعادة التشغيل، ومبدأ التحقق قبل وبعد الفحص، ودوائر البطاريات منخفضة الجهد."
+              },
+              "lessons": [
+                {
+                  "slug": "elec-prove-dead-principles",
+                  "title": {
+                    "en": "Why You Never Rely on a Wall Switch Alone",
+                    "ar": "لماذا لا يكفي الاعتماد على مفتاح الحائط وحده"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain why a wall switch may leave live conductors inside a box",
+                      "ar": "توضيح سبب احتمال بقاء أسلاك مكهربة داخل العلبة حتى مع إطفاء المفتاح"
+                    },
+                    {
+                      "en": "Describe the prove-test-prove principle used by trained technicians to verify dead circuits",
+                      "ar": "وصف مبدأ اختبار جهاز الفحص قبل وبعد القياس الذي يعتمده الفنيون للتأكد من انقطاع الكهرباء"
+                    }
+                  ],
+                  "requires": ["elec-breaker-panel-basics", "elec-live-neutral-earth"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "elec-rcd-test-button",
+                  "title": {
+                    "en": "Testing Your Residual Current Device Regularly",
+                    "ar": "اختبار قاطع التسريب الأرضي بشكل دوري"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Use the external test button safely to check mechanical tripping",
+                      "ar": "استخدام زر الاختبار الخارجي بأمان للتحقق من فصل القاطع ميكانيكيًا"
+                    },
+                    {
+                      "en": "Know what to do if the test button fails to trip the device",
+                      "ar": "معرفة الإجراء اللازم إذا لم يفصل القاطع عند الضغط على زر الاختبار"
+                    }
+                  ],
+                  "requires": ["elec-breaker-panel-basics"],
+                  "minutes": 12
+                },
+                {
+                  "slug": "elec-low-voltage-basics",
+                  "title": {
+                    "en": "Battery-Powered and Extra-Low-Voltage Devices",
+                    "ar": "الأجهزة العاملة بالبطاريات والجهد المنخفض جدًا"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Distinguish isolated battery or plug-in adapter devices from mains wiring",
+                      "ar": "التمييز بين الأجهزة العاملة بالبطارية أو المحول المعزول وبين تمديدات الكهرباء الرئيسية"
+                    },
+                    {
+                      "en": "Respect battery short-circuit heat hazards and damaged power adapters",
+                      "ar": "الانتباه لمخاطر حرارة قصر البطاريات والمحولات التالفة"
+                    }
+                  ],
+                  "requires": ["elec-cords-plugs-overloads"],
+                  "minutes": 14
+                }
+              ]
+            },
+            {
+              "slug": "elec-l2-fault-triage",
+              "title": {
+                "en": "Safe Fault Triage at Home",
+                "ar": "الفرز الآمن للأعطال الكهربائية المنزلية"
+              },
+              "summary": {
+                "en": "Narrow down which unplugged appliance causes a breaker trip without touching wiring.",
+                "ar": "تحديد الجهاز المسبب لفصل القاطع عبر فصل القوابس دون لمس أي أسلاك."
+              },
+              "lessons": [
+                {
+                  "slug": "elec-tripped-breaker-triage",
+                  "title": {
+                    "en": "Tracing a Tripped Circuit by Unplugging Loads",
+                    "ar": "تحديد سبب فصل القاطع بفصل الأجهزة الموصلة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Separate a faulty plug-in appliance from a fixed-wiring problem safely",
+                      "ar": "الفصل بأمان بين عطل جهاز موصل بالقابس وبين مشكلة في التمديدات الثابتة"
+                    },
+                    {
+                      "en": "Stop and call a licensed electrician if a breaker trips with nothing plugged in",
+                      "ar": "التوقف واستدعاء كهربائي مرخّص إذا فصل القاطع مع عدم توصيل أي جهاز"
+                    }
+                  ],
+                  "requires": ["elec-breaker-panel-basics"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "elec-recognising-wiring-warning-signs",
+                  "title": {
+                    "en": "Spotting Early Signs of Loose or Ageing Wiring",
+                    "ar": "رصد العلامات المبكرة لارتخاء أو تقادم التمديدات"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Identify flickering lights, warm faceplates, buzzing sounds, and scorch marks",
+                      "ar": "تمييز وميض المصابيح وسخونة المفاتيح وأصوات الأزيز وعلامات الاحتراق"
+                    },
+                    {
+                      "en": "Document symptoms accurately when reporting them to an electrician",
+                      "ar": "توثيق الأعراض بدقة عند الإبلاغ عنها للكهربائي"
+                    }
+                  ],
+                  "requires": ["elec-hazards-and-limits", "elec-cords-plugs-overloads"],
+                  "minutes": 14
+                },
+                {
+                  "slug": "elec-surge-and-outage-care",
+                  "title": {
+                    "en": "Protecting Equipment During Power Outages",
+                    "ar": "حماية الأجهزة أثناء انقطاع وعودة التيار"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Unplug sensitive electronics during unstable supply or grid restoration",
+                      "ar": "فصل الأجهزة الإلكترونية الحساسة عند عدم استقرار التيار أو عودته"
+                    },
+                    {
+                      "en": "Understand what plug-in surge protectors can and cannot protect against",
+                      "ar": "فهم ما تستطيع واقيات التموج الكهربائي حمايته وما لا تستطيع حمايته"
+                    }
+                  ],
+                  "requires": ["elec-cords-plugs-overloads"],
+                  "minutes": 12
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 3,
+          "modules": [
+            {
+              "slug": "elec-l3-circuit-understanding",
+              "title": {
+                "en": "Understanding Circuit Design and Protection",
+                "ar": "فهم تصميم الدوائر وأجهزة الحماية"
+              },
+              "summary": {
+                "en": "Learn how circuit sizing, protective devices, and lighting switching schemes are planned for safety.",
+                "ar": "تعلم كيفية تخطيط سعة الدوائر وأجهزة الحماية ومخططات مفاتيح الإنارة لضمان السلامة."
+              },
+              "lessons": [
+                {
+                  "slug": "elec-overload-vs-short-vs-earth",
+                  "title": {
+                    "en": "Overload, Short Circuit, and Earth Fault Compared",
+                    "ar": "المقارنة بين الحمل الزائد وقصر الدائرة والتسريب الأرضي"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Distinguish thermal overload trips from sudden short-circuit and earth-leakage trips",
+                      "ar": "التمييز بين فصل الحمل الزائد وفصل القصر المفاجئ وفصل التسريب الأرضي"
+                    },
+                    {
+                      "en": "Understand why each fault needs a different protective response and licensed investigation",
+                      "ar": "فهم سبب حاجة كل نوع عطل إلى استجابة حماية مختلفة وفحص من مختص مرخّص"
+                    }
+                  ],
+                  "requires": ["elec-tripped-breaker-triage", "elec-live-neutral-earth"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "elec-lighting-switching-concepts",
+                  "title": {
+                    "en": "How One-Way, Two-Way, and Dimmer Circuits Work",
+                    "ar": "كيف تعمل دوائر المفاتيح العادية والمزدوجة ومخفتات الإضاءة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Understand conceptually how two switches control one stairwell or hallway light",
+                      "ar": "فهم المبدأ النظري لتحكم مفتاحين في مصباح واحد في الدرج أو الممر"
+                    },
+                    {
+                      "en": "Recognise LED compatibility requirements for dimmers and smart switches",
+                      "ar": "معرفة متطلبات توافق مصابيح الليد مع مخفتات الإضاءة والمفاتيح الذكية"
+                    }
+                  ],
+                  "requires": ["elec-bulb-replacement-safety", "elec-prove-dead-principles"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "elec-earthing-bonding-overview",
+                  "title": {
+                    "en": "Earthing and Equipotential Bonding Explained",
+                    "ar": "شرح التأريض والربط متساوي الجهد"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain why metal appliance casings and metallic pipes are bonded to earth",
+                      "ar": "توضيح سبب ربط الهياكل المعدنية للأجهزة والأنابيب المعدنية بالتأريض"
+                    },
+                    {
+                      "en": "Understand why earthing verification requires specialist test instruments and licensed electricians",
+                      "ar": "فهم سبب تطلب فحص التأريض أجهزة اختبار متخصصة وكهربائيًا مرخّصًا"
+                    }
+                  ],
+                  "requires": ["elec-live-neutral-earth", "elec-wet-area-safety"],
+                  "minutes": 18
+                }
+              ]
+            },
+            {
+              "slug": "elec-l3-planning-diagnostics",
+              "title": {
+                "en": "Planning Renovations and Interpreting Inspections",
+                "ar": "تخطيط التجديدات وفهم تقارير الفحص الكهربائي"
+              },
+              "summary": {
+                "en": "Plan socket placement, lighting zones, and structured fault reports for licensed tradespeople.",
+                "ar": "تخطيط توزيع المقابس ومناطق الإنارة وإعداد تقارير الأعطال المنظمة للفنيين المرخّصين."
+              },
+              "lessons": [
+                {
+                  "slug": "elec-room-layout-planning",
+                  "title": {
+                    "en": "Planning Sockets and Lighting Before Renovating",
+                    "ar": "تخطيط المقابس والإنارة قبل أعمال التجديد"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Map furniture, fixed appliances, and switch reach before a licensed electrician quotes the work",
+                      "ar": "تحديد مواقع الأثاث والأجهزة الثابتة والمفاتيح قبل تسعير العمل من الكهربائي المرخّص"
+                    },
+                    {
+                      "en": "Plan dedicated circuits for heavy kitchen and laundry loads to avoid extension leads",
+                      "ar": "التخطيط لدوائر مستقلة لأحمال المطبخ والغسيل لتجنب الوصلات الكهربائية"
+                    }
+                  ],
+                  "requires": ["elec-cords-plugs-overloads", "elec-overload-vs-short-vs-earth"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "elec-cable-zones-drilling",
+                  "title": {
+                    "en": "Avoiding Hidden Cables Before Drilling Into Walls",
+                    "ar": "تجنب الأسلاك المخفية قبل الحفر في الجدران"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Recognise typical vertical and horizontal cable routes around switches and sockets",
+                      "ar": "معرفة المسارات الشائعة الرأسية والأفقية للأسلاك حول المفاتيح والمقابس"
+                    },
+                    {
+                      "en": "Use a wall detector and visual checks, and stop immediately if uncertain",
+                      "ar": "استخدام كاشف الجدران والفحص البصري والتوقف فورًا عند الشك"
+                    }
+                  ],
+                  "requires": ["elec-hazards-and-limits"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "elec-reading-inspection-reports",
+                  "title": {
+                    "en": "Understanding an Electrician's Safety Inspection Report",
+                    "ar": "فهم تقرير الفحص الكهربائي للسلامة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Distinguish immediate danger observations from recommended improvements",
+                      "ar": "التمييز بين ملاحظات الخطر الفوري والتوصيات التحسينية"
+                    },
+                    {
+                      "en": "Ask clear follow-up questions about circuit protection, earthing, and compliance",
+                      "ar": "طرح أسئلة واضحة حول حماية الدوائر والتأريض والمطابقة"
+                    }
+                  ],
+                  "requires": ["elec-earthing-bonding-overview"],
+                  "minutes": 16
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 4,
+          "modules": [
+            {
+              "slug": "elec-l4-standards-licensing",
+              "title": {
+                "en": "Electrical Codes, Permits, and Licensed Pathways",
+                "ar": "الكود الكهربائي والتراخيص ومسار التأهيل المهني"
+              },
+              "summary": {
+                "en": "Understand why electrical installation work is regulated, how national codes work, and what licensed training covers.",
+                "ar": "فهم سبب تنظيم أعمال التمديدات الكهربائية، وكيفية عمل الكود الوطني، وما يشمله التدريب المرخّص."
+              },
+              "lessons": [
+                {
+                  "slug": "elec-why-licensing-exists",
+                  "title": {
+                    "en": "Why Fixed Electrical Work Requires Formal Licensing",
+                    "ar": "لماذا تتطلب التمديدات الكهربائية الثابتة ترخيصًا رسميًا"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain how hidden wiring errors create delayed fire and shock hazards",
+                      "ar": "توضيح كيف تتسبب أخطاء التمديدات المخفية في مخاطر حريق وصدمة مؤجلة"
+                    },
+                    {
+                      "en": "Understand the role of national wiring regulations, utility approvals, and supervised apprenticeships",
+                      "ar": "فهم دور لوائح التمديدات الوطنية وموافقات شركات الكهرباء والتدريب العملي الخاضع للإشراف"
+                    }
+                  ],
+                  "requires": ["elec-reading-inspection-reports"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "elec-distribution-upgrade-planning",
+                  "title": {
+                    "en": "Planning a Service or Panel Upgrade With an Electrician",
+                    "ar": "التخطيط لتحديث لوحة التوزيع مع كهربائي مرخّص"
+                  },
+                  "objectives": [
+                    {
+                      "en": "List existing and planned major loads such as EV chargers, solar inverters, or heat pumps",
+                      "ar": "حصر الأحمال الكبرى الحالية والمخطط لها كشواحن السيارات أو الطاقة الشمسية"
+                    },
+                    {
+                      "en": "Verify that upgrades include labelled circuits, RCD protection, and signed test records",
+                      "ar": "التأكد من اشتمال التحديث على ترقيم الدوائر وحماية التسريب الأرضي وسجلات فحص موقّعة"
+                    }
+                  ],
+                  "requires": ["elec-room-layout-planning", "elec-why-licensing-exists"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "elec-three-phase-awareness",
+                  "title": {
+                    "en": "Single-Phase and Three-Phase Supply Awareness",
+                    "ar": "التعرف على التغذية أحادية الطور وثلاثية الطور"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Understand where three-phase power is used in workshops, farms, and larger buildings",
+                      "ar": "فهم أماكن استخدام التغذية ثلاثية الطور في الورش والمزارع والمباني الكبيرة"
+                    },
+                    {
+                      "en": "Recognise the heightened arc and shock risks that keep three-phase work strictly for licensed professionals",
+                      "ar": "إدراك مخاطر القوس الكهربائي والصدمة المضاعفة التي تجعل أعمال ثلاثي الطور حصرًا على المرخّصين"
+                    }
+                  ],
+                  "requires": ["elec-why-licensing-exists"],
+                  "minutes": 16
+                }
+              ]
+            },
+            {
+              "slug": "elec-l4-backup-renewables-safety",
+              "title": {
+                "en": "Generators, Solar Interconnections, and Emergency Safety",
+                "ar": "المولدات وربط الطاقة الشمسية وسلامة الطوارئ"
+              },
+              "summary": {
+                "en": "Understand backfeed hazards, transfer switches, and safe emergency response around electrical systems.",
+                "ar": "فهم مخاطر التغذية العكسية ومفاتيح التحويل والتصرف الآمن في حالات الطوارئ الكهربائية."
+              },
+              "lessons": [
+                {
+                  "slug": "elec-generator-backfeed-danger",
+                  "title": {
+                    "en": "Generator Safety and Why Backfeeding Kills",
+                    "ar": "سلامة المولدات وخطورة التغذية العكسية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Explain why plugging a generator into a wall socket endangers utility workers and household wiring",
+                      "ar": "توضيح سبب خطورة توصيل المولد بمقبس جداري على عمال الشبكة وتمديدات المنزل"
+                    },
+                    {
+                      "en": "Understand approved transfer switches and outdoor exhaust placement against carbon monoxide",
+                      "ar": "فهم دور مفتاح التحويل المعتمد ووضع المولد خارجيًا لتفادي أول أكسيد الكربون"
+                    }
+                  ],
+                  "requires": ["elec-breaker-panel-basics", "elec-why-licensing-exists"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "elec-solar-inverter-shutdown",
+                  "title": {
+                    "en": "Understanding Solar Isolators and Multiple Power Sources",
+                    "ar": "فهم قواطع الطاقة الشمسية وتعدد مصادر التغذية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Recognise that solar arrays and batteries remain live in daylight even when the grid is off",
+                      "ar": "إدراك أن الألواح الشمسية والبطاريات تبقى مكهربة نهارًا حتى عند انقطاع الشبكة"
+                    },
+                    {
+                      "en": "Know where emergency shutdown switches and warning labels must be displayed",
+                      "ar": "معرفة أماكن مفاتيح الإيقاف الطارئ وملصقات التحذير الواجب وجودها"
+                    }
+                  ],
+                  "requires": ["elec-distribution-upgrade-planning"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "elec-emergency-response-plan",
+                  "title": {
+                    "en": "Responding Safely to Electrical Fires and Shocks",
+                    "ar": "التصرف الآمن عند الحرائق والصدمات الكهربائية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "State why you must never touch a shocked person while the circuit is live or pour water on an electrical fire",
+                      "ar": "توضيح سبب منع لمس المصاب أثناء اتصال التيار أو سكب الماء على حريق كهربائي"
+                    },
+                    {
+                      "en": "Prepare a household emergency plan with clear main-switch access and emergency numbers",
+                      "ar": "إعداد خطة طوارئ منزلية بمسار واضح للقاطع الرئيسي وأرقام الطوارئ"
+                    }
+                  ],
+                  "requires": ["elec-hazards-and-limits", "elec-breaker-panel-basics"],
+                  "minutes": 14
+                }
+              ]
+            }
+          ]
+        }
+      ]
+    },
+    {
+      "slug": "agriculture",
+      "levels": [
+        {
+          "level": 1,
+          "modules": [
+            {
+              "slug": "agri-l1-soil-water",
+              "title": {
+                "en": "Soil Foundations and Drip Irrigation",
+                "ar": "أساسيات التربة والري بالتنقيط"
+              },
+              "summary": {
+                "en": "Judge soil texture by hand, understand every part of a drip irrigation line, and read early plant water signs.",
+                "ar": "تقييم قوام التربة باختبار اليد، وفهم مكونات شبكة الري بالتنقيط، وقراءة علامات العطش المبكرة على النبات."
+              },
+              "lessons": [
+                {
+                  "slug": "agri-soil-texture-hand-test",
+                  "title": {
+                    "en": "Testing Soil Texture by Hand",
+                    "ar": "فحص قوام التربة باختبار اليد"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Distinguish sandy, loamy, and clay soils using the moist feel and ribbon test",
+                      "ar": "التمييز بين التربة الرملية والطينية والمزيجة باستخدام اختبار الرطوبة والشريط"
+                    },
+                    {
+                      "en": "Explain how soil texture controls water infiltration, drainage, and root aeration",
+                      "ar": "توضيح تأثير قوام التربة على نفاذ المياه وتصريفها وتهوية الجذور"
+                    },
+                    {
+                      "en": "Choose practical organic improvements without over-working wet soil",
+                      "ar": "اختيار طرق تحسين التربة بالمادة العضوية دون حراثة التربة المبللة"
+                    }
+                  ],
+                  "requires": [],
+                  "minutes": 12
+                },
+                {
+                  "slug": "agri-drip-irrigation-basics",
+                  "title": {
+                    "en": "How a Drip Irrigation System Is Put Together",
+                    "ar": "كيف تُركَّب شبكة الري بالتنقيط ومكوناتها"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Follow water in order from source and valve through filter, mainline, manifold, lateral, and emitter",
+                      "ar": "تتبع مسار المياه بالترتيب من المصدر والمحبس عبر الفلتر والخط الرئيسي والفرعي والأنابيب والنقاطات"
+                    },
+                    {
+                      "en": "Explain why filtration and pressure regulation protect emitters from clogging and uneven flow",
+                      "ar": "توضيح دور الفلترة وتنظيم الضغط في حماية النقاطات من الانسداد وتفاوت التدفق"
+                    },
+                    {
+                      "en": "Inspect a drip line for leaks, detached fittings, and blocked emitters",
+                      "ar": "فحص خطوط التنقيط لاكتشاف التسربات والوصلات المفكوكة والنقاطات المسدودة"
+                    }
+                  ],
+                  "requires": ["agri-soil-texture-hand-test"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "agri-crop-water-signs",
+                  "title": {
+                    "en": "Reading Soil Moisture and Plant Water Stress",
+                    "ar": "قراءة رطوبة التربة وعلامات الإجهاد المائي للنبات"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Check moisture at root depth rather than judging only the dry soil crust",
+                      "ar": "فحص الرطوبة عند عمق الجذور بدلاً من الحكم على السطح الجاف فقط"
+                    },
+                    {
+                      "en": "Tell apart temporary midday droop from true drought stress or waterlogging",
+                      "ar": "التمييز بين الذبول المؤقت وقت الظهيرة وبين العطش الحقيقي أو تغدق الجذور"
+                    }
+                  ],
+                  "requires": ["agri-soil-texture-hand-test"],
+                  "minutes": 12
+                }
+              ]
+            },
+            {
+              "slug": "agri-l1-crop-basics",
+              "title": {
+                "en": "Seedbeds, Planting, and Farm Tool Safety",
+                "ar": "تحضير الأرض والزراعة وسلامة الأدوات الزراعية"
+              },
+              "summary": {
+                "en": "Prepare planting beds cleanly, transplant seedlings carefully, and use hand tools safely.",
+                "ar": "تجهيز أحواض الزراعة، وزراعة الأشتال بعناية، واستخدام الأدوات الزراعية اليدوية بأمان."
+              },
+              "lessons": [
+                {
+                  "slug": "agri-seedbed-preparation",
+                  "title": {
+                    "en": "Preparing Level, Crumbly Planting Beds",
+                    "ar": "تحضير أحواض ومصاطب زراعة متوازنة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Clear weeds, loosen compacted layers gently, and incorporate mature compost",
+                      "ar": "إزالة الأعشاب وتفكيك الطبقات المضغوطة بلطف ودمج السماد العضوي المتحلل"
+                    },
+                    {
+                      "en": "Shape raised beds or furrows suited to your soil and slope",
+                      "ar": "تشكيل المصاطب أو الخطوط بما يناسب طبيعة التربة وميل الأرض"
+                    }
+                  ],
+                  "requires": ["agri-soil-texture-hand-test"],
+                  "minutes": 14
+                },
+                {
+                  "slug": "agri-transplanting-seedlings",
+                  "title": {
+                    "en": "Hardening Off and Transplanting Seedlings",
+                    "ar": "أقلمة وزراعة الأشتال بنجاح"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Acclimatise nursery seedlings gradually to outdoor sun and wind",
+                      "ar": "تعويد أشتال المشتل تدريجيًا على الشمس والرياح الخارجية"
+                    },
+                    {
+                      "en": "Set seedlings at the right depth, firm the root zone, and water in promptly",
+                      "ar": "غرس الأشتال بالعمق الصحيح وتثبيت التربة حول الجذور وسقايتها فورًا"
+                    }
+                  ],
+                  "requires": ["agri-seedbed-preparation", "agri-crop-water-signs"],
+                  "minutes": 14
+                },
+                {
+                  "slug": "agri-hand-tool-safety",
+                  "title": {
+                    "en": "Using and Maintaining Farm Hand Tools Safely",
+                    "ar": "استخدام وصيانة الأدوات الزراعية اليدوية بأمان"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Carry, swing, and store hoes, pruners, and shovels without injuring yourself or others",
+                      "ar": "حمل واستخدام وتخزين الفؤوس والمقصات والمجارف دون التسبب بإصابات"
+                    },
+                    {
+                      "en": "Clean and sanitise pruning blades between plants to limit disease spread",
+                      "ar": "تنظيف وتعقيم شفرات التقليم بين النباتات للحد من انتقال الأمراض"
+                    }
+                  ],
+                  "requires": [],
+                  "minutes": 10
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 2,
+          "modules": [
+            {
+              "slug": "agri-l2-irrigation-operations",
+              "title": {
+                "en": "Running and Maintaining Drip Networks",
+                "ar": "تشغيل وصيانة شبكات الري بالتنقيط"
+              },
+              "summary": {
+                "en": "Flush filters and lines, group crops into irrigation zones, and choose mulches that conserve water.",
+                "ar": "غسل الفلاتر والخطوط، وتقسيم المحاصيل إلى مناطق ري، واختيار التغطية لحفظ الرطوبة."
+              },
+              "lessons": [
+                {
+                  "slug": "agri-filter-flushing-care",
+                  "title": {
+                    "en": "Cleaning Screen and Disc Filters and Flushing Laterals",
+                    "ar": "تنظيف الفلاتر الشبكية والقرصية وغسل خطوط التنقيط"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Shut off flow, release line pressure, and rinse filter cartridges without tearing screens",
+                      "ar": "إغلاق التدفق وتفريغ الضغط وشطف الفلاتر دون تمزيق الشبكة"
+                    },
+                    {
+                      "en": "Open lateral line ends periodically to flush out fine silt before it blocks emitters",
+                      "ar": "فتح نهايات الخطوط الفرعية دوريًا لطرد الطمي الناعم قبل انسداد النقاطات"
+                    }
+                  ],
+                  "requires": ["agri-drip-irrigation-basics"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "agri-hydrozoning-scheduling",
+                  "title": {
+                    "en": "Grouping Crops Into Irrigation Zones",
+                    "ar": "تقسيم المحاصيل إلى مناطق ري متجانسة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Separate deep-rooted trees from shallow vegetables on independent control valves",
+                      "ar": "فصل الأشجار عميقة الجذور عن الخضار سطحية الجذور على محابس مستقلة"
+                    },
+                    {
+                      "en": "Adjust irrigation timing for season, weather, and growth stage",
+                      "ar": "تعديل مواعيد الري تبعًا للموسم والطقس ومرحلة نمو المحصول"
+                    }
+                  ],
+                  "requires": ["agri-drip-irrigation-basics", "agri-crop-water-signs"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "agri-mulching-moisture",
+                  "title": {
+                    "en": "Reducing Evaporation With Organic and Plastic Mulch",
+                    "ar": "تقليل التبخر بالتغطية العضوية والبلاستيكية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Compare straw, compost, and plastic mulch for cooling soil, suppressing weeds, and saving water",
+                      "ar": "مقارنة القش والكمبوست والملش البلاستيكي في تبريد التربة ومكافحة الأعشاب وتوفير المياه"
+                    },
+                    {
+                      "en": "Keep mulch slightly away from tender stems to prevent collar rot",
+                      "ar": "إبعاد التغطية قليلاً عن سيقان النباتات الغضة لمنع تعفن الساق"
+                    }
+                  ],
+                  "requires": ["agri-seedbed-preparation"],
+                  "minutes": 14
+                }
+              ]
+            },
+            {
+              "slug": "agri-l2-plant-health",
+              "title": {
+                "en": "Compost, Soil Fertility, and Gentle Pest Control",
+                "ar": "الكمبوست وخصوبة التربة والمكافحة الآمنة للآفات"
+              },
+              "summary": {
+                "en": "Make balanced compost, scout crops regularly for pests, and apply integrated pest management.",
+                "ar": "إنتاج كمبوست متوازن، وتفقد المحاصيل بانتظام لرصد الآفات، وتطبيق المكافحة المتكاملة."
+              },
+              "lessons": [
+                {
+                  "slug": "agri-composting-fundamentals",
+                  "title": {
+                    "en": "Building Balanced Farm Compost Piles",
+                    "ar": "إعداد أكوام كمبوست زراعي متوازن"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Balance carbon-rich dry browns with nitrogen-rich green materials, moisture, and air",
+                      "ar": "موازنة المواد الجافة الغنية بالكربون مع المواد الخضراء الغنية بالنيتروجين والرطوبة والهواء"
+                    },
+                    {
+                      "en": "Recognise mature, earthy-smelling compost ready for the field",
+                      "ar": "تمييز الكمبوست الناضج ذي الرائحة الترابية الجاهز للاستخدام"
+                    }
+                  ],
+                  "requires": ["agri-soil-texture-hand-test"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "agri-scouting-pests-diseases",
+                  "title": {
+                    "en": "Weekly Crop Scouting and Symptom Observation",
+                    "ar": "التفقد الأسبوعي للمحاصيل وملاحظة الأعراض"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Inspect leaf undersides, new shoots, and stem bases before problems spread",
+                      "ar": "فحص السطح السفلي للأوراق والنموات الحديثة وقواعد السيقان قبل انتشار المشكلة"
+                    },
+                    {
+                      "en": "Distinguish insect feeding, fungal spots, nutrient deficiencies, and sunscald",
+                      "ar": "التمييز بين تغذية الحشرات والبقع الفطرية ونقص العناصر ولفحة الشمس"
+                    }
+                  ],
+                  "requires": ["agri-crop-water-signs"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "agri-ipm-principles",
+                  "title": {
+                    "en": "Integrated Pest Management Before Chemicals",
+                    "ar": "المكافحة المتكاملة للآفات قبل اللجوء للمبيدات"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Use crop rotation, sanitation, physical nets, and beneficial insects as first lines of defence",
+                      "ar": "استخدام الدورة الزراعية والنظافة والشباك والحشرات النافعة كخطوط دفاع أولى"
+                    },
+                    {
+                      "en": "Follow product labels, protective gear, and local agronomy guidance whenever treatments are needed",
+                      "ar": "الالتزام بملصقات المنتجات ومعدات الوقاية وإرشادات المهندس الزراعي عند الحاجة لأي معاملة"
+                    }
+                  ],
+                  "requires": ["agri-scouting-pests-diseases"],
+                  "minutes": 16
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 3,
+          "modules": [
+            {
+              "slug": "agri-l3-water-infrastructure",
+              "title": {
+                "en": "Farm Water Storage, Pumps, and Salinity",
+                "ar": "تخزين المياه والمضخات والملوحة الزراعية"
+              },
+              "summary": {
+                "en": "Plan water storage and pump setups, manage salt buildup, and protect greenhouses from heat stress.",
+                "ar": "تخطيط تخزين المياه والمضخات، وإدارة تراكم الأملاح، وحماية البيوت المحمية من الإجهاد الحراري."
+              },
+              "lessons": [
+                {
+                  "slug": "agri-water-storage-pumps",
+                  "title": {
+                    "en": "Planning Farm Tanks, Ponds, and Pump Intake Protection",
+                    "ar": "تخطيط خزانات وبرك المزرعة وحماية سحب المضخات"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Position suction screens, foot valves, and shade covers to reduce algae and pump wear",
+                      "ar": "تحديد مواقع مصافي السحب وصمامات القدم والتظليل لتقليل الطحالب وتآكل المضخة"
+                    },
+                    {
+                      "en": "Keep pump electrical installations protected and serviced by qualified electricians",
+                      "ar": "حماية التوصيلات الكهربائية للمضخات وإسناد صيانتها لكهربائي مؤهل"
+                    }
+                  ],
+                  "requires": ["agri-filter-flushing-care"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "agri-salinity-drainage",
+                  "title": {
+                    "en": "Recognising Soil Salinity and Drainage Problems",
+                    "ar": "تمييز ملوحة التربة ومشاكل الصرف الزراعي"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Spot white salt crusts, scorched leaf margins, and slow-draining low spots",
+                      "ar": "رصد القشور الملحية البيضاء واحتراق حواف الأوراق والمناطق المنخفضة بطيئة الصرف"
+                    },
+                    {
+                      "en": "Understand why lab water and soil tests guide leaching and crop selection",
+                      "ar": "فهم أهمية تحاليل المياه والتربة المخبرية في توجيه غسل الأملاح واختيار المحاصيل"
+                    }
+                  ],
+                  "requires": ["agri-soil-texture-hand-test", "agri-hydrozoning-scheduling"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "agri-greenhouse-climate",
+                  "title": {
+                    "en": "Ventilation, Shading, and Humidity in Greenhouses",
+                    "ar": "التهوية والتظليل والرطوبة في البيوت المحمية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Manage side vents, shade nets, and morning watering to reduce fungal pressure",
+                      "ar": "إدارة فتحات التهوية وشباك التظليل والري الصباحي لتقليل الأمراض الفطرية"
+                    },
+                    {
+                      "en": "Prevent sudden heat spikes during bright midday periods",
+                      "ar": "منع الارتفاع المفاجئ للحرارة خلال ساعات الذروة المشمسة"
+                    }
+                  ],
+                  "requires": ["agri-scouting-pests-diseases"],
+                  "minutes": 16
+                }
+              ]
+            },
+            {
+              "slug": "agri-l3-orchards-fertigation",
+              "title": {
+                "en": "Orchard Pruning and Fertigation Principles",
+                "ar": "تقليم الأشجار المثمرة ومبادئ التسميد عبر الري"
+              },
+              "summary": {
+                "en": "Prune young and mature fruit trees thoughtfully and understand safe nutrient delivery through drip systems.",
+                "ar": "تقليم الأشجار المثمرة بوعي وفهم أساسيات إيصال المغذيات بأمان عبر شبكات التنقيط."
+              },
+              "lessons": [
+                {
+                  "slug": "agri-orchard-pruning-basics",
+                  "title": {
+                    "en": "Making Clean Pruning Cuts for Healthy Tree Structure",
+                    "ar": "تنفيذ قصات تقليم نظيفة لبناء هيكل شجرة صحي"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Remove dead, diseased, and crossing branches first to open light and airflow",
+                      "ar": "إزالة الأفرع اليابسة والمريضة والمتشابكة أولاً لفتح الضوء والتهوية"
+                    },
+                    {
+                      "en": "Cut just outside the branch collar rather than leaving long stubs or flush wounds",
+                      "ar": "القص خارج طوق الفرع مباشرة دون ترك أعقاب طويلة أو جروح غائرة"
+                    }
+                  ],
+                  "requires": ["agri-hand-tool-safety"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "agri-fertigation-concepts",
+                  "title": {
+                    "en": "How Fertigation Works and Backflow Protection",
+                    "ar": "آلية التسميد عبر الري وحماية مصدر المياه من الارتداد"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Understand why soluble nutrients are injected after pre-wetting and flushed with clean water afterwards",
+                      "ar": "فهم سبب حقن المغذيات الذائبة بعد الترطيب المبدئي ثم الغسل بماء نظيف"
+                    },
+                    {
+                      "en": "Explain why a backflow preventer is mandatory whenever injecting into a shared water supply",
+                      "ar": "توضيح إلزامية صمام منع الارتداد عند الحقن في مصدر مياه مشترك"
+                    }
+                  ],
+                  "requires": ["agri-drip-irrigation-basics", "agri-filter-flushing-care"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "agri-crop-rotation-planning",
+                  "title": {
+                    "en": "Designing Multi-Season Crop Rotations",
+                    "ar": "تصميم الدورات الزراعية متعددة المواسم"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Rotate plant families to break soil-borne pest cycles and balance nutrient demand",
+                      "ar": "تبديل العائلات النباتية لكسر دورة آفات التربة وموازنة استهلاك العناصر"
+                    },
+                    {
+                      "en": "Include legumes or cover crops to protect bare soil between cash crops",
+                      "ar": "إدخال البقوليات أو محاصيل التغطية لحماية التربة المكشوفة بين المواسم"
+                    }
+                  ],
+                  "requires": ["agri-composting-fundamentals", "agri-ipm-principles"],
+                  "minutes": 16
+                }
+              ]
+            }
+          ]
+        },
+        {
+          "level": 4,
+          "modules": [
+            {
+              "slug": "agri-l4-farm-planning",
+              "title": {
+                "en": "Whole-Farm Layout and Water Budgeting",
+                "ar": "تخطيط المزرعة الشامل وميزانية المياه"
+              },
+              "summary": {
+                "en": "Map plots, slopes, and windbreaks, plan seasonal water budgets, and evaluate irrigation designs.",
+                "ar": "رسم مخططات القطع والميول ومصدات الرياح، وإعداد ميزانيات المياه الموسمية، وتقييم تصاميم الري."
+              },
+              "lessons": [
+                {
+                  "slug": "agri-site-mapping-layout",
+                  "title": {
+                    "en": "Mapping Land Slope, Access, Water, and Windbreaks",
+                    "ar": "تخطيط ميول الأرض والطرق ومصادر المياه ومصدات الرياح"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Lay out plots, service tracks, and water mainlines so maintenance stays efficient",
+                      "ar": "توزيع القطع وطرق الخدمة والخطوط الرئيسية لتسهيل الصيانة اليومية"
+                    },
+                    {
+                      "en": "Use windbreaks and contour rows to reduce soil erosion and wind stress",
+                      "ar": "استخدام مصدات الرياح والخطوط الكنتورية للحد من انجراف التربة وإجهاد الرياح"
+                    }
+                  ],
+                  "requires": ["agri-water-storage-pumps", "agri-crop-rotation-planning"],
+                  "minutes": 20
+                },
+                {
+                  "slug": "agri-water-budget-planning",
+                  "title": {
+                    "en": "Balancing Crop Area With Available Water Supply",
+                    "ar": "موازنة المساحة المزروعة مع الموارد المائية المتاحة"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Match planted area to peak-summer water supply rather than spring abundance",
+                      "ar": "مواءمة المساحة المزروعة مع توفر المياه في ذروة الصيف لا في وفرة الربيع"
+                    },
+                    {
+                      "en": "Plan buffer storage and drought-priority zones for perennial orchards",
+                      "ar": "تخطيط خزانات احتياطية وأولويات الري للبساتين الدائمة في فترات الشح"
+                    }
+                  ],
+                  "requires": ["agri-hydrozoning-scheduling", "agri-water-storage-pumps"],
+                  "minutes": 18
+                },
+                {
+                  "slug": "agri-irrigation-uniformity-audit",
+                  "title": {
+                    "en": "Checking Distribution Uniformity Across a Block",
+                    "ar": "فحص انتظام توزيع المياه عبر قطاع الري"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Use simple catch-can comparisons along a lateral to spot uneven emitter output",
+                      "ar": "استخدام مقارنة الأكواب على طول الخط الفرعي لرصد تفاوت تدفق النقاطات"
+                    },
+                    {
+                      "en": "Diagnose whether uneven delivery comes from clogging, elevation change, or undersized lines",
+                      "ar": "تحديد ما إذا كان التفاوت ناتجًا عن انسداد أو فرق ارتفاع أو ضيق قطر الخط"
+                    }
+                  ],
+                  "requires": ["agri-filter-flushing-care", "agri-water-budget-planning"],
+                  "minutes": 18
+                }
+              ]
+            },
+            {
+              "slug": "agri-l4-records-safety",
+              "title": {
+                "en": "Farm Records, Harvest Handling, and Machinery Safety",
+                "ar": "سجلات المزرعة وتداول المحصول وسلامة الآلات"
+              },
+              "summary": {
+                "en": "Track costs and yields clearly, reduce post-harvest losses, and respect heavy machinery safety boundaries.",
+                "ar": "تتبع التكاليف والإنتاج بوضوح، وتقليل الفاقد بعد الحصاد، والالتزام بحدود سلامة الآلات الثقيلة."
+              },
+              "lessons": [
+                {
+                  "slug": "agri-farm-records-margins",
+                  "title": {
+                    "en": "Keeping Plot Logs, Input Costs, and Yield Records",
+                    "ar": "إدارة سجلات القطع وتكاليف المدخلات والإنتاجية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Track planting dates, irrigation changes, inputs, and harvest weights per block",
+                      "ar": "توثيق مواعيد الزراعة وتعديلات الري والمدخلات وأوزان الحصاد لكل قطعة"
+                    },
+                    {
+                      "en": "Compare seasonal margins to decide which crops justify water and labour",
+                      "ar": "مقارنة الهوامش الموسمية لتحديد المحاصيل الأكثر جدوى للمياه والعمل"
+                    }
+                  ],
+                  "requires": ["agri-site-mapping-layout"],
+                  "minutes": 16
+                },
+                {
+                  "slug": "agri-post-harvest-handling",
+                  "title": {
+                    "en": "Cutting Post-Harvest Losses Through Shade and Gentle Handling",
+                    "ar": "تقليل فاقد ما بعد الحصاد بالتظليل والتداول اللطيف"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Harvest in cooler morning hours and move produce quickly out of direct sun",
+                      "ar": "الحصاد في ساعات الصباح الباردة ونقل المحصول سريعًا بعيدًا عن الشمس المباشرة"
+                    },
+                    {
+                      "en": "Sort damaged produce early and use clean, ventilated crates",
+                      "ar": "فرز الثمار المتضررة مبكرًا واستخدام صناديق نظيفة وجيدة التهوية"
+                    }
+                  ],
+                  "requires": ["agri-farm-records-margins"],
+                  "minutes": 15
+                },
+                {
+                  "slug": "agri-machinery-chemical-boundaries",
+                  "title": {
+                    "en": "Tractor, PTO, and Agrichemical Safety Boundaries",
+                    "ar": "حدود السلامة مع الجرارات وعمود الإدارة والمواد الزراعية"
+                  },
+                  "objectives": [
+                    {
+                      "en": "Recognise rollover and power-take-off entanglement hazards and the need for formal operator training",
+                      "ar": "إدراك مخاطر انقلاب الجرارات والتفاف عمود الإدارة وأهمية التدريب الرسمي للمشغل"
+                    },
+                    {
+                      "en": "Store plant-protection products locked, labelled, and away from water sources and living areas",
+                      "ar": "تخزين منتجات وقاية النبات في مكان مقفل ومرقم بعيدًا عن مصادر المياه والسكن"
+                    }
+                  ],
+                  "requires": ["agri-hand-tool-safety", "agri-ipm-principles"],
+                  "minutes": 16
+                }
+              ]
+            }
+          ]
+        }
+      ]
+    }
+  ]
+}
diff --git a/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
new file mode 100644
index 0000000..cddf1a0
--- /dev/null
+++ b/projects/sanad/product/content/academy/lessons/agriculture/agri-drip-irrigation-basics.ar.json
@@ -0,0 +1,167 @@
+{
+  "minutes": 15,
+  "intro": "يوصل نظام الري بالتنقيط قطرات ماء بطيئة ومنتظمة مباشرة إلى التربة حول جذور النباتات بدلاً من رش الأوراق والممرات الجافة بينها. هذه الفكرة البسيطة تقلل التبخر وتحد من نمو الأعشاب الضارة وتساعد المحاصيل على الازدهار حتى مع شح المياه. وسواء كنت تروي حوض خضار منزليًا أو بستانًا كاملاً، فإن كل شبكة تنقيط تُبنى بالتسلسل المنطقي نفسه.",
+  "blocks": [
+    {
+      "type": "text",
+      "heading": "وحدة التحكم الرئيسية: حيث تبدأ المياه النظيفة والمنظمة",
+      "body": "تتبع مسار الماء من مصدره—كخزان المزرعة أو الصنبور أو المضخة—إلى مجموعة التحكم الرئيسية. يبدأ النظام بمحبس إغلاق للتحكم بفتح وإيقاف القطاع بسلاسة، يليه صمام منع ارتداد كلما كانت الشبكة موصولة بخط مياه شرب منزلي.\n\nبعد المحبس مباشرة يأتي عنصر الاعتمادية الأهم في التنقيط: الفلتر (غالبًا فلتر شبكي دقيق أو فلتر أقراص). وبما أن فتحات النقاطات دقيقة جدًا، فإن ذرات الرمل أو الصدأ أو الطحالب تسدها سريعًا إذا أُهمل الفلتر. يلي الفلتر منظم الضغط عندما يكون ضغط المصدر أعلى مما تتحمله وصلات التنقيط، مما يحفظ انتظام التدفق ويمنع انفلات الأنابيب من الوصلات."
+    },
+    {
+      "type": "text",
+      "heading": "خطوط التوزيع: الخط الرئيسي والمشعب والخطوط الفرعية والنقاطات",
+      "body": "تغادر المياه النظيفة والمنظمة وحدة التحكم عبر الخط الرئيسي—وهو عادة أنبوب PVC صلب أو بولي إيثيلين أسود سميك—لينقل المياه إلى منطقة الزراعة. وعند طرف القطعة المزروعة يغذي الخط الرئيسي مشعبًا (خطًا فرعيًا جامعًا) يوزّع المياه على صفوف الزراعة.\n\nوتتفرع من المشعب عبر وصلات صغيرة أو محابس فرعية أنابيب التنقيط المرنة السوداء (الخطوط الفرعية) الممتدة بمحاذاة كل صف نباتي. وعلى طول كل خط توجد النقاطات—إما مدمجة داخل الأنبوب على مسافات منتظمة أو مثبّتة خارجيًا بجانب كل شجرة—لتطلق الماء ببطء فوق منطقة الجذور. وفي نهاية كل خط فرعي يوضع سدّاد قابل للفك أو مشبك طي يحفظ الماء أثناء الري ويُفتح بسهولة لغسل الطمي المتجمع."
+    },
+    {
+      "type": "diagram",
+      "heading": "تسلسل المكونات في شبكة الري بالتنقيط",
+      "spec": {
````

Cut off after 3000 of 12534 lines. See the rest with: git show c7947bc
